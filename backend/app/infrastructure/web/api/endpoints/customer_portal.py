from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import html as _html
import secrets
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response
from jose import JWTError, jwt
from pydantic import BaseModel, Field
from sqlalchemy import desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.database import get_db
from app.core.email import render_premium_email_shell, send_branded_html_email
from app.core.permissions import check_module_enabled, serialize_tenant_config
from app.core.rate_limit import check_rate_limit, reset_rate_limit
from app.core.subdomains import extract_subdomain_from_host
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.commercial_doc import CommercialDocument
from app.infrastructure.database.models.contacts import Customer
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.fiscal import ElectronicDocument
from app.infrastructure.database.models.payments import PaymentGatewayConfig, PaymentLink
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.tenant_config import TenantConfig

router = APIRouter()

PORTAL_TOKEN_SCOPE = "customer_portal"


def _hash_otp(pin: str) -> str:
    return hashlib.sha256(f"portal-otp:{pin}".encode("utf-8")).hexdigest()


def _create_portal_jwt(customer_id: str, business_id: str, owner_id: str) -> str:
    exp = datetime.now(timezone.utc) + timedelta(hours=24)
    return jwt.encode(
        {
            "sub": customer_id,
            "scope": PORTAL_TOKEN_SCOPE,
            "bid": business_id,
            "oid": owner_id,
            "exp": exp,
        },
        settings.JWT_SECRET,
        algorithm="HS256",
    )


def _decode_portal_jwt(authorization: Optional[str]) -> dict[str, str]:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sesión del portal de clientes requerida.")
    token = authorization[7:].strip()
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    except JWTError:
        raise HTTPException(status_code=401, detail="Tu sesión expiró. Ingresa nuevamente.")
    if payload.get("scope") != PORTAL_TOKEN_SCOPE:
        raise HTTPException(status_code=403, detail="Token no válido para el portal de clientes.")
    return {
        "customer_id": str(payload["sub"]),
        "business_id": str(payload["bid"]),
        "owner_id": str(payload["oid"]),
    }


async def _resolve_portal_tenant(
    db: AsyncSession,
    slug: Optional[str],
    host: Optional[str],
) -> tuple[TenantConfig, list[uuid.UUID]]:
    resolved = (slug or "").strip().lower() or extract_subdomain_from_host(host)
    if not resolved:
        raise HTTPException(status_code=404, detail="Comercio no identificado para el portal B2B.")
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.slug == resolved))
    ).scalar_one_or_none()
    if not cfg:
        try:
            oid = uuid.UUID(resolved)
            cfg = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))
            ).scalar_one_or_none()
        except ValueError:
            cfg = None
    if not cfg:
        raise HTTPException(status_code=404, detail="Comercio no encontrado.")

    serialized_cfg = serialize_tenant_config(cfg)
    if not check_module_enabled(serialized_cfg, "customer_portal"):
        raise HTTPException(
            status_code=403,
            detail="El Portal de Clientes B2B no está habilitado para este negocio.",
        )

    bu_rows = (
        await db.execute(
            select(BusinessUser.business_id).where(
                BusinessUser.user_id == cfg.owner_id,
                BusinessUser.role == BusinessRole.OWNER,
            )
        )
    ).scalars().all()
    return cfg, list(bu_rows)


class PortalOtpRequest(BaseModel):
    slug: Optional[str] = None
    identifier: str = Field(..., min_length=3, max_length=160)  # Email o Documento/NIT


class PortalOtpVerify(BaseModel):
    slug: Optional[str] = None
    identifier: str = Field(..., min_length=3, max_length=160)
    pin: str = Field(..., min_length=6, max_length=6)


@router.get("/info")
async def get_portal_branding(
    slug: Optional[str] = None,
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    cfg, _bids = await _resolve_portal_tenant(db, slug, host)
    s = serialize_tenant_config(cfg)
    return {
        "slug": cfg.slug,
        "branding": s["branding"],
    }


def _portal_client_ip(request: Request) -> str:
    return (
        request.headers.get("cf-connecting-ip")
        or (request.headers.get("x-forwarded-for") or "").split(",")[0].strip()
        or (request.client.host if request.client else "unknown")
    )


MAX_PORTAL_OTP_ATTEMPTS = 5


@router.post("/request-otp")
async def request_portal_otp(
    request: Request,
    payload: PortalOtpRequest,
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    ip = _portal_client_ip(request)
    ident = payload.identifier.strip()
    ok_ip, retry_ip = check_rate_limit("portal_otp_req_ip", ip, max_requests=10, window_seconds=900)
    ok_id, retry_id = check_rate_limit(
        "portal_otp_req_id", f"{payload.slug or host or ''}:{ident.lower()}", max_requests=4, window_seconds=900
    )
    if not ok_ip or not ok_id:
        retry = max(retry_ip, retry_id)
        raise HTTPException(
            status_code=429,
            detail=f"Demasiadas solicitudes de código. Intenta nuevamente en {max(1, retry // 60)} minuto(s).",
        )

    cfg, biz_ids = await _resolve_portal_tenant(db, payload.slug, host)
    generic_msg = "Si el cliente está registrado con correo, enviamos un PIN de 6 dígitos."
    if not biz_ids:
        return {"ok": True, "message": generic_msg}

    cust = (
        await db.execute(
            select(Customer)
            .where(
                Customer.business_id.in_(biz_ids),
                Customer.is_active == True,
                or_(
                    func.lower(Customer.email) == ident.lower(),
                    func.upper(Customer.document_id) == ident.upper(),
                ),
            )
            .limit(1)
        )
    ).scalar_one_or_none()

    if not cust or not cust.email:
        return {"ok": True, "message": generic_msg}

    pin = "".join(str(secrets.randbelow(10)) for _ in range(6))
    attrs = dict(cust.custom_attributes or {})
    attrs["_portal_otp"] = {
        "hash": _hash_otp(pin),
        "expires_at": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat(),
        "attempts": 0,
    }
    cust.custom_attributes = attrs
    await db.commit()

    brand_name = cfg.brand_name or "360PARTES"
    safe_cust = _html.escape(cust.name or "Cliente")
    primary = cfg.primary_color or "#0F4C81"
    body_html = f"""
      <p style="margin:0 0 14px;">Hola <strong style="color:#0B1F3A;">{safe_cust}</strong>,</p>
      <p style="margin:0 0 18px;color:#475569;">
        Usa este código de acceso de un solo uso para consultar tus facturas electrónicas, XML DIAN, puntos acumulados, órdenes y saldos pendientes:
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 20px;">
        <tr>
          <td align="center" style="background-color:#F4F8FF;border:1px solid #C8DBFA;border-radius:16px;padding:22px 16px;">
            <div style="font-size:10.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#64748B;margin-bottom:8px;">
              CÓDIGO DE ACCESO B2B
            </div>
            <div style="font-family:Consolas,'Liberation Mono',Menlo,monospace;font-size:34px;font-weight:800;letter-spacing:10px;color:{_html.escape(primary)};line-height:1.1;">
              {pin}
            </div>
            <div style="font-size:12px;color:#64748B;margin-top:10px;">
              Válido durante <strong>15 minutos</strong> · Máximo 5 intentos
            </div>
          </td>
        </tr>
      </table>
      <p style="margin:0;font-size:12.5px;color:#64748B;">
        Si no solicitaste entrar al portal de clientes, puedes ignorar este correo de forma segura.
      </p>
    """
    html = render_premium_email_shell(
        badge="Portal B2B",
        title="Tu código de acceso",
        subtitle=f"Acceso seguro al portal de clientes de {brand_name}.",
        preheader=f"Tu código de acceso al portal de {brand_name} es {pin}.",
        body_html=body_html,
        brand_name=brand_name,
        primary_color=primary,
        logo_url=cfg.logo_url,
    )
    await send_branded_html_email(
        to_email=cust.email,
        subject=f"{brand_name} · Tu código de acceso ({pin})",
        html_content=html,
        plain_text=f"Tu código de acceso al portal de clientes de {brand_name} es: {pin}",
        brand_name=brand_name,
        tenant_smtp_config=cfg.smtp_config,
        raise_on_error=False,
    )
    return {
        "ok": True,
        "message": generic_msg,
    }


@router.post("/verify-otp")
async def verify_portal_otp(
    request: Request,
    payload: PortalOtpVerify,
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    ip = _portal_client_ip(request)
    ident = payload.identifier.strip()
    ok_ip, _ = check_rate_limit("portal_otp_verify_ip", ip, max_requests=20, window_seconds=900)
    if not ok_ip:
        raise HTTPException(status_code=429, detail="Demasiados intentos de verificación. Intenta más tarde.")

    cfg, biz_ids = await _resolve_portal_tenant(db, payload.slug, host)
    cust = (
        await db.execute(
            select(Customer)
            .where(
                Customer.business_id.in_(biz_ids),
                Customer.is_active == True,
                or_(
                    func.lower(Customer.email) == ident.lower(),
                    func.upper(Customer.document_id) == ident.upper(),
                ),
            )
            .limit(1)
        )
    ).scalar_one_or_none()

    if not cust:
        raise HTTPException(status_code=401, detail="Código o cliente inválido.")

    attrs = dict(cust.custom_attributes or {})
    otp_meta = attrs.get("_portal_otp") if isinstance(attrs.get("_portal_otp"), dict) else None
    if not otp_meta:
        raise HTTPException(status_code=401, detail="Solicita un nuevo código de acceso.")

    exp_str = otp_meta.get("expires_at")
    try:
        exp_dt = datetime.fromisoformat(exp_str)
    except Exception:
        raise HTTPException(status_code=401, detail="Código expirado. Solicita uno nuevo.")

    if datetime.now(timezone.utc) > exp_dt:
        attrs.pop("_portal_otp", None)
        cust.custom_attributes = attrs
        await db.commit()
        raise HTTPException(status_code=401, detail="El código expiró. Solicita uno nuevo.")

    expected_hash = str(otp_meta.get("hash") or "")
    provided_hash = _hash_otp(payload.pin.strip())
    if not expected_hash or not hmac.compare_digest(expected_hash, provided_hash):
        attempts = int(otp_meta.get("attempts") or 0) + 1
        if attempts >= MAX_PORTAL_OTP_ATTEMPTS:
            attrs.pop("_portal_otp", None)
            cust.custom_attributes = attrs
            await db.commit()
            raise HTTPException(
                status_code=429,
                detail="Código bloqueado por demasiados intentos fallidos. Solicita un nuevo PIN.",
            )
        otp_meta["attempts"] = attempts
        attrs["_portal_otp"] = otp_meta
        cust.custom_attributes = attrs
        await db.commit()
        raise HTTPException(status_code=401, detail="Código incorrecto.")

    attrs.pop("_portal_otp", None)
    cust.custom_attributes = attrs
    await db.commit()
    reset_rate_limit("portal_otp_req_id", f"{payload.slug or host or ''}:{ident.lower()}")

    token = _create_portal_jwt(str(cust.id), str(cust.business_id), str(cfg.owner_id))
    return {"access_token": token, "token_type": "bearer"}


@router.get("/me")
async def get_portal_account_summary(
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    ctx = _decode_portal_jwt(authorization)
    cid = uuid.UUID(ctx["customer_id"])
    bid = uuid.UUID(ctx["business_id"])
    oid = uuid.UUID(ctx["owner_id"])

    cust = (await db.execute(select(Customer).where(Customer.id == cid))).scalar_one_or_none()
    if not cust:
        raise HTTPException(status_code=404, detail="Cliente no encontrado.")
    biz = (await db.execute(select(Business).where(Business.id == bid))).scalar_one_or_none()
    cfg = (await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))).scalar_one_or_none()
    serialized = serialize_tenant_config(cfg)

    sales = (
        await db.execute(
            select(Sale)
            .options(selectinload(Sale.details).selectinload(SaleDetail.product))
            .where(Sale.business_id == bid, Sale.customer_id == cid)
            .order_by(desc(Sale.created_at))
            .limit(50)
        )
    ).scalars().all()

    sale_ids = [s.id for s in sales]
    fiscal_map: dict[str, ElectronicDocument] = {}
    if sale_ids:
        fdocs = (
            await db.execute(
                select(ElectronicDocument).where(ElectronicDocument.sale_id.in_(sale_ids))
            )
        ).scalars().all()
        for fd in fdocs:
            if fd.sale_id:
                fiscal_map[str(fd.sale_id)] = fd

    orders = (
        await db.execute(
            select(CommercialDocument)
            .where(CommercialDocument.business_id == bid, CommercialDocument.customer_id == cid)
            .order_by(desc(CommercialDocument.created_at))
            .limit(40)
        )
    ).scalars().all()

    debts = (
        await db.execute(
            select(Debt)
            .where(
                Debt.business_id == bid,
                Debt.debt_type == "RECEIVABLE",
                Debt.status != "PAID",
                func.lower(Debt.contact_name) == (cust.name or "").strip().lower(),
            )
            .order_by(desc(Debt.created_at))
        )
    ).scalars().all()

    has_gw = (
        await db.execute(
            select(PaymentGatewayConfig.id)
            .where(PaymentGatewayConfig.owner_id == oid, PaymentGatewayConfig.is_active == True)
            .limit(1)
        )
    ).scalar_one_or_none() is not None

    return {
        "branding": serialized["branding"],
        "settings": serialized.get("settings") or {},
        "business": {
            "id": str(biz.id) if biz else None,
            "name": biz.name if biz else serialized["branding"]["brand_name"],
            "phone": biz.phone if biz else None,
            "address": biz.address if biz else None,
            "currency": biz.currency if biz else "COP",
        },
        "customer": {
            "id": str(cust.id),
            "name": cust.name,
            "document_id": cust.document_id,
            "email": cust.email,
            "phone": cust.phone,
            "loyalty_points": int(cust.loyalty_points or 0),
            "price_list_id": cust.price_list_id,
            "credit_limit": float(cust.credit_limit) if cust.credit_limit is not None else None,
        },
        "can_pay_online": has_gw,
        "invoices": [
            {
                "id": str(s.id),
                "invoice_number": s.invoice_number or f"#{str(s.id)[:8].upper()}",
                "date": s.sale_date or (s.created_at.isoformat() if s.created_at else None),
                "subtotal": float(s.subtotal or 0),
                "discount": float(s.discount or 0),
                "tax": float(s.tax or 0),
                "total": float(s.total or 0),
                "payment_method": s.payment_method,
                "payment_status": s.payment_status,
                "items": [
                    {
                        "name": d.product.name if d.product else "Artículo",
                        "quantity": float(d.quantity or 1),
                        "unit_price": float(d.unit_price or 0),
                        "total": float(d.total or 0),
                    }
                    for d in (s.details or [])
                ],
                "fiscal": (
                    {
                        "full_number": fiscal_map[str(s.id)].full_number,
                        "cufe": fiscal_map[str(s.id)].cufe,
                        "status": fiscal_map[str(s.id)].status,
                        "has_xml": bool(fiscal_map[str(s.id)].xml_content),
                        "pdf_url": fiscal_map[str(s.id)].pdf_url,
                    }
                    if str(s.id) in fiscal_map
                    else None
                ),
            }
            for s in sales
        ],
        "orders": [
            {
                "id": str(o.id),
                "doc_type": o.doc_type,
                "doc_number": o.doc_number,
                "status": o.status,
                "total": float(o.total or 0),
                "valid_until": o.valid_until.isoformat() if o.valid_until else None,
                "warranty_days": o.warranty_days,
                "notes": o.notes,
                "created_at": o.created_at.isoformat() if o.created_at else None,
            }
            for o in orders
        ],
        "debts": [
            {
                "id": str(d.id),
                "concept": d.concept,
                "total_amount": float(d.total_amount or 0),
                "paid_amount": float(d.paid_amount or 0),
                "balance": float(d.balance if d.balance is not None else float(d.total_amount or 0) - float(d.paid_amount or 0)),
                "due_date": d.due_date.isoformat() if d.due_date else None,
                "status": d.status,
            }
            for d in debts
        ],
    }


@router.get("/invoices/{sale_id}/xml")
async def download_portal_invoice_xml(
    sale_id: uuid.UUID,
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    ctx = _decode_portal_jwt(authorization)
    cid = uuid.UUID(ctx["customer_id"])
    bid = uuid.UUID(ctx["business_id"])

    sale = (
        await db.execute(
            select(Sale).where(Sale.id == sale_id, Sale.business_id == bid, Sale.customer_id == cid)
        )
    ).scalar_one_or_none()
    if not sale:
        raise HTTPException(status_code=404, detail="Factura no encontrada.")

    fdoc = (
        await db.execute(
            select(ElectronicDocument).where(ElectronicDocument.sale_id == sale.id)
        )
    ).scalar_one_or_none()
    if not fdoc or not fdoc.xml_content:
        raise HTTPException(status_code=404, detail="Esta venta no cuenta con XML electrónico DIAN.")

    return Response(
        content=fdoc.xml_content,
        media_type="application/xml",
        headers={"Content-Disposition": f'attachment; filename="{fdoc.full_number}.xml"'},
    )


@router.post("/debts/{debt_id}/pay-link")
async def create_portal_debt_pay_link(
    debt_id: uuid.UUID,
    authorization: Optional[str] = Header(default=None, alias="Authorization"),
    db: AsyncSession = Depends(get_db),
):
    ctx = _decode_portal_jwt(authorization)
    cid = uuid.UUID(ctx["customer_id"])
    bid = uuid.UUID(ctx["business_id"])
    oid = uuid.UUID(ctx["owner_id"])

    cust = (await db.execute(select(Customer).where(Customer.id == cid))).scalar_one_or_none()
    debt = (
        await db.execute(
            select(Debt).where(Debt.id == debt_id, Debt.business_id == bid, Debt.debt_type == "RECEIVABLE")
        )
    ).scalar_one_or_none()
    if not cust or not debt:
        raise HTTPException(status_code=404, detail="Saldo pendiente no encontrado.")
    if (debt.contact_name or "").strip().lower() != (cust.name or "").strip().lower():
        raise HTTPException(status_code=403, detail="Este saldo no pertenece a tu cuenta.")

    balance = round(float(debt.balance if debt.balance is not None else float(debt.total_amount or 0) - float(debt.paid_amount or 0)), 2)
    if balance <= 0:
        raise HTTPException(status_code=400, detail="Esta cuenta ya está pagada.")

    gw = (
        await db.execute(
            select(PaymentGatewayConfig)
            .where(PaymentGatewayConfig.owner_id == oid, PaymentGatewayConfig.is_active == True)
            .order_by(PaymentGatewayConfig.is_default.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=400, detail="El comercio no tiene pasarela de pagos en línea activa.")

    biz = (await db.execute(select(Business).where(Business.id == bid))).scalar_one_or_none()
    code = f"B2B-{secrets.token_hex(4).upper()}"
    link = PaymentLink(
        code=code,
        owner_id=oid,
        business_id=bid,
        gateway_config_id=gw.id,
        link_type="CUSTOMER_DEBT",
        title=f"Abono cartera · {debt.concept}",
        description=f"Pago desde Portal B2B por {cust.name}",
        customer_id=cust.id,
        debt_id=debt.id,
        payer_name=cust.name,
        payer_email=cust.email,
        payer_phone=cust.phone,
        payer_document=cust.document_id,
        subtotal=balance,
        discount=0.0,
        tax=0.0,
        total=balance,
        currency=(biz.currency if biz else None) or "COP",
        provider=gw.provider,
        status="ACTIVE",
        expires_at=datetime.now(timezone.utc) + timedelta(hours=12),
    )
    db.add(link)
    await db.commit()
    return {"code": code, "checkout_path": f"/pay/{code}", "amount": balance}
