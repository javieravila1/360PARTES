from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
import secrets
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import desc, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import (
    get_effective_tenant_config,
    is_user_employee,
    resolve_owner_id_for_user,
    serialize_tenant_config,
)
from app.core.secrets import decrypt_secret, encrypt_secret, mask_secret
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.payments import (
    PaymentGatewayConfig,
    PaymentLink,
    PaymentTransaction,
    StockReservation,
)
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.services.payment_fulfillment import (
    fulfill_approved_payment,
    release_expired_reservations,
)
from app.infrastructure.services.payments import (
    CheckoutRequest,
    get_payment_adapter,
)
from app.infrastructure.web.api.deps import (
    get_current_business_id,
    get_current_user,
    require_access,
)

router = APIRouter()


def _serialize_gateway(gw: PaymentGatewayConfig) -> Dict[str, Any]:
    return {
        "id": str(gw.id),
        "owner_id": str(gw.owner_id),
        "business_id": str(gw.business_id) if gw.business_id else None,
        "provider": gw.provider,
        "display_name": gw.display_name,
        "environment": gw.environment,
        "public_key": gw.public_key,
        "has_secret_key": bool(gw.secret_key_encrypted),
        "secret_key_masked": mask_secret(decrypt_secret(gw.secret_key_encrypted)) if gw.secret_key_encrypted else None,
        "has_webhook_secret": bool(gw.webhook_secret_encrypted),
        "has_integrity_secret": bool(gw.integrity_secret_encrypted),
        "enabled_methods": gw.enabled_methods or [],
        "extra_config": gw.extra_config or {},
        "is_default": gw.is_default,
        "is_active": gw.is_active,
        "webhook_url": f"/api/v1/payments/webhooks/{gw.provider.lower()}/{gw.id}",
    }


def _runtime_gateway_config(gw: PaymentGatewayConfig) -> Dict[str, Any]:
    return {
        "environment": gw.environment,
        "public_key": gw.public_key or "",
        "secret_key": decrypt_secret(gw.secret_key_encrypted) or "",
        "webhook_secret": decrypt_secret(gw.webhook_secret_encrypted) or "",
        "integrity_secret": decrypt_secret(gw.integrity_secret_encrypted) or "",
        "extra_config": gw.extra_config or {},
    }


def _serialize_link(lk: PaymentLink) -> Dict[str, Any]:
    return {
        "id": str(lk.id),
        "code": lk.code,
        "business_id": str(lk.business_id),
        "link_type": lk.link_type,
        "title": lk.title,
        "description": lk.description,
        "items_snapshot": lk.items_snapshot or [],
        "customer_id": str(lk.customer_id) if lk.customer_id else None,
        "supplier_id": str(lk.supplier_id) if lk.supplier_id else None,
        "debt_id": str(lk.debt_id) if lk.debt_id else None,
        "payer_name": lk.payer_name,
        "payer_email": lk.payer_email,
        "payer_phone": lk.payer_phone,
        "payer_document": lk.payer_document,
        "subtotal": float(lk.subtotal or 0),
        "discount": float(lk.discount or 0),
        "tax": float(lk.tax or 0),
        "total": float(lk.total or 0),
        "currency": lk.currency,
        "provider": lk.provider,
        "provider_reference": lk.provider_reference,
        "provider_checkout_url": lk.provider_checkout_url,
        "public_pay_path": f"/pay/{lk.code}",
        "qr_code_data": lk.qr_code_data,
        "status": lk.status,
        "reserve_stock": lk.reserve_stock,
        "max_uses": lk.max_uses,
        "uses_count": lk.uses_count,
        "expires_at": lk.expires_at.isoformat() if lk.expires_at else None,
        "paid_at": lk.paid_at.isoformat() if lk.paid_at else None,
        "sale_id": str(lk.sale_id) if lk.sale_id else None,
        "purchase_id": str(lk.purchase_id) if lk.purchase_id else None,
        "created_at": lk.created_at.isoformat() if lk.created_at else None,
    }


# ---------------------------------------------------------------------------
# 1. Pasarelas Omnicanales (Wompi, Mercado Pago, Stripe, Manual QR)
# ---------------------------------------------------------------------------

class GatewayConfigIn(BaseModel):
    provider: str
    display_name: str = "Pasarela Principal"
    owner_id: Optional[uuid.UUID] = None
    business_id: Optional[uuid.UUID] = None
    environment: str = "SANDBOX"
    public_key: Optional[str] = None
    secret_key: Optional[str] = None
    webhook_secret: Optional[str] = None
    integrity_secret: Optional[str] = None
    enabled_methods: List[str] = Field(default_factory=lambda: ["CARD", "PSE", "NEQUI", "BANCOLOMBIA_QR", "BRE_B"])
    extra_config: Dict[str, Any] = Field(default_factory=dict)
    is_default: bool = False
    is_active: bool = True


@router.get("/gateways")
async def list_gateways(
    business_id: Optional[uuid.UUID] = None,
    current_user: User = Depends(require_access("online_payments")),
    db: AsyncSession = Depends(get_db),
):
    owner_id = await resolve_owner_id_for_user(db, current_user)
    stmt = select(PaymentGatewayConfig).where(PaymentGatewayConfig.owner_id == owner_id)
    if business_id:
        stmt = stmt.where(
            or_(PaymentGatewayConfig.business_id == business_id, PaymentGatewayConfig.business_id.is_(None))
        )
    stmt = stmt.order_by(PaymentGatewayConfig.is_default.desc(), PaymentGatewayConfig.created_at.desc())
    rows = (await db.execute(stmt)).scalars().all()
    return [_serialize_gateway(g) for g in rows]


@router.post("/gateways")
async def create_or_update_gateway(
    payload: GatewayConfigIn,
    current_user: User = Depends(require_access("online_payments")),
    db: AsyncSession = Depends(get_db),
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    if is_user_employee(current_user) and not is_superadmin:
        raise HTTPException(status_code=403, detail="Solo el dueño o el SuperAdmin pueden configurar pasarelas de pago.")
    provider = payload.provider.strip().upper()
    if provider not in {"WOMPI", "MERCADOPAGO", "STRIPE", "MANUAL_QR"}:
        raise HTTPException(status_code=400, detail="Pasarela no soportada. Usa WOMPI, MERCADOPAGO, STRIPE o MANUAL_QR.")

    owner_id = payload.owner_id if (is_superadmin and payload.owner_id) else current_user.id
    if payload.is_default:
        others = (
            await db.execute(select(PaymentGatewayConfig).where(PaymentGatewayConfig.owner_id == owner_id))
        ).scalars().all()
        for o in others:
            o.is_default = False

    gw = PaymentGatewayConfig(
        owner_id=owner_id,
        business_id=payload.business_id,
        provider=provider,
        display_name=payload.display_name,
        environment=payload.environment.upper(),
        public_key=payload.public_key,
        secret_key_encrypted=encrypt_secret(payload.secret_key) if payload.secret_key else None,
        webhook_secret_encrypted=encrypt_secret(payload.webhook_secret) if payload.webhook_secret else None,
        integrity_secret_encrypted=encrypt_secret(payload.integrity_secret) if payload.integrity_secret else None,
        enabled_methods=payload.enabled_methods,
        extra_config=payload.extra_config,
        is_default=payload.is_default,
        is_active=payload.is_active,
    )
    db.add(gw)
    await db.commit()
    await db.refresh(gw)
    return _serialize_gateway(gw)


@router.post("/gateways/{gateway_id}/test")
async def test_payment_gateway(
    gateway_id: uuid.UUID,
    request: Request,
    current_user: User = Depends(require_access("online_payments")),
    db: AsyncSession = Depends(get_db),
):
    """Prueba conectividad en vivo con Wompi, Mercado Pago o Stripe y devuelve la URL oficial del Webhook."""
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    if is_user_employee(current_user) and not is_superadmin:
        raise HTTPException(status_code=403, detail="Solo el dueño o el SuperAdmin pueden probar pasarelas de pago.")
    stmt = select(PaymentGatewayConfig).where(PaymentGatewayConfig.id == gateway_id)
    if not is_superadmin:
        stmt = stmt.where(PaymentGatewayConfig.owner_id == current_user.id)
    gw = (await db.execute(stmt)).scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=404, detail="Pasarela no encontrada")

    provider = (gw.provider or "").upper()
    env = (gw.environment or "SANDBOX").upper()
    secret = decrypt_secret(gw.secret_key_encrypted) if gw.secret_key_encrypted else ""
    has_webhook_secret = bool(gw.webhook_secret_encrypted)
    has_integrity_secret = bool(gw.integrity_secret_encrypted)
    scheme = request.headers.get("x-forwarded-proto") or request.url.scheme or "https"
    host = request.headers.get("host") or "360partes.cloud"
    webhook_url = f"{scheme}://{host}/api/v1/payments/webhooks/{provider.lower()}/{gw.id}"

    import httpx

    if provider == "MANUAL_QR":
        return {
            "ok": True,
            "provider": provider,
            "environment": env,
            "webhook_url": webhook_url,
            "message": "Pasarela QR Manual activa. No requiere llaves externas.",
        }

    try:
        async with httpx.AsyncClient(timeout=12.0) as client:
            if provider == "WOMPI":
                if not gw.public_key:
                    raise ValueError("Falta configurar la Llave Pública (pub_test_... o pub_prod_...) de Wompi.")
                base = "https://production.wompi.co/v1" if env == "PRODUCTION" else "https://sandbox.wompi.co/v1"
                r = await client.get(f"{base}/merchants/{gw.public_key.strip()}")
                if r.status_code != 200:
                    raise ValueError(f"Wompi rechazó la llave pública (HTTP {r.status_code}). Verifica ambiente {env}.")
                merchant = (r.json().get("data") or {}).get("name") or "Comercio Wompi"
                warnings = []
                if not has_integrity_secret:
                    warnings.append("Falta Secreto de Integridad")
                if not has_webhook_secret:
                    warnings.append("Falta Secreto de Eventos (Webhooks)")
                return {
                    "ok": True,
                    "provider": provider,
                    "environment": env,
                    "merchant_name": merchant,
                    "webhook_url": webhook_url,
                    "warnings": warnings,
                    "message": f"Conectado correctamente con Wompi ({env}) · {merchant}.",
                }

            if provider == "MERCADOPAGO":
                if not secret:
                    raise ValueError("Falta Access Token privado de Mercado Pago.")
                r = await client.get(
                    "https://api.mercadopago.com/users/me",
                    headers={"Authorization": f"Bearer {secret}"},
                )
                if r.status_code != 200:
                    raise ValueError(f"Mercado Pago rechazó el Access Token (HTTP {r.status_code}).")
                nick = r.json().get("nickname") or r.json().get("email") or "Cuenta Mercado Pago"
                return {
                    "ok": True,
                    "provider": provider,
                    "environment": env,
                    "merchant_name": nick,
                    "webhook_url": webhook_url,
                    "warnings": [] if has_webhook_secret else ["Configura el secreto de Webhook para validar firmas"],
                    "message": f"Conectado correctamente con Mercado Pago ({nick}).",
                }

            if provider == "STRIPE":
                if not secret:
                    raise ValueError("Falta Secret Key (sk_test_... o sk_live_...) de Stripe.")
                r = await client.get(
                    "https://api.stripe.com/v1/account",
                    headers={"Authorization": f"Bearer {secret}"},
                )
                if r.status_code != 200:
                    raise ValueError(f"Stripe rechazó la Secret Key (HTTP {r.status_code}).")
                acct = r.json().get("email") or r.json().get("id") or "Cuenta Stripe"
                return {
                    "ok": True,
                    "provider": provider,
                    "environment": env,
                    "merchant_name": acct,
                    "webhook_url": webhook_url,
                    "warnings": [] if has_webhook_secret else ["Configura Signing Secret (whsec_...) en Webhooks"],
                    "message": f"Conectado correctamente con Stripe ({acct}).",
                }
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"No se pudo conectar con {provider}: {exc}")

    raise HTTPException(status_code=400, detail=f"Pasarela no soportada: {provider}")


@router.put("/gateways/{gateway_id}")
async def update_gateway(
    gateway_id: uuid.UUID,
    payload: GatewayConfigIn,
    current_user: User = Depends(require_access("online_payments")),
    db: AsyncSession = Depends(get_db),
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    if is_user_employee(current_user) and not is_superadmin:
        raise HTTPException(status_code=403, detail="Solo el dueño o el SuperAdmin pueden modificar pasarelas.")
    stmt = select(PaymentGatewayConfig).where(PaymentGatewayConfig.id == gateway_id)
    if not is_superadmin:
        stmt = stmt.where(PaymentGatewayConfig.owner_id == current_user.id)
    q = await db.execute(stmt)
    gw = q.scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=404, detail="Pasarela no encontrada")

    if payload.is_default:
        others = (
            await db.execute(select(PaymentGatewayConfig).where(PaymentGatewayConfig.owner_id == gw.owner_id))
        ).scalars().all()
        for o in others:
            o.is_default = False

    gw.display_name = payload.display_name
    gw.business_id = payload.business_id
    gw.environment = payload.environment.upper()
    if payload.public_key is not None:
        gw.public_key = payload.public_key
    if payload.secret_key:
        gw.secret_key_encrypted = encrypt_secret(payload.secret_key)
    if payload.webhook_secret:
        gw.webhook_secret_encrypted = encrypt_secret(payload.webhook_secret)
    if payload.integrity_secret:
        gw.integrity_secret_encrypted = encrypt_secret(payload.integrity_secret)
    gw.enabled_methods = payload.enabled_methods
    gw.extra_config = payload.extra_config
    gw.is_default = payload.is_default
    gw.is_active = payload.is_active
    await db.commit()
    await db.refresh(gw)
    return _serialize_gateway(gw)


@router.delete("/gateways/{gateway_id}")
async def delete_gateway(
    gateway_id: uuid.UUID,
    current_user: User = Depends(require_access("online_payments")),
    db: AsyncSession = Depends(get_db),
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    if is_user_employee(current_user) and not is_superadmin:
        raise HTTPException(status_code=403, detail="Solo el dueño o el SuperAdmin pueden eliminar pasarelas.")
    stmt = select(PaymentGatewayConfig).where(PaymentGatewayConfig.id == gateway_id)
    if not is_superadmin:
        stmt = stmt.where(PaymentGatewayConfig.owner_id == current_user.id)
    q = await db.execute(stmt)
    gw = q.scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=404, detail="Pasarela no encontrada")
    await db.delete(gw)
    await db.commit()
    return {"deleted": True}


# ---------------------------------------------------------------------------
# 2. Links de Pago y QR (Ventas, Cartera, Compras a Proveedores)
# ---------------------------------------------------------------------------

class PaymentLinkItemIn(BaseModel):
    product_id: Optional[uuid.UUID] = None
    name: str
    quantity: float = 1
    unit_price: float = 0
    unit_cost: Optional[float] = None
    discount: float = 0


class PaymentLinkCreateIn(BaseModel):
    link_type: str = "SALE_CART"  # SALE_CART | SINGLE_PRODUCT | CUSTOMER_DEBT | SUPPLIER_PURCHASE
    title: str
    description: Optional[str] = None
    items: List[PaymentLinkItemIn] = Field(default_factory=list)
    gateway_config_id: Optional[uuid.UUID] = None
    provider: Optional[str] = None
    customer_id: Optional[uuid.UUID] = None
    supplier_id: Optional[uuid.UUID] = None
    debt_id: Optional[uuid.UUID] = None
    payer_name: Optional[str] = None
    payer_email: Optional[str] = None
    payer_phone: Optional[str] = None
    payer_document: Optional[str] = None
    subtotal: Optional[float] = None
    discount: float = 0
    tax: Optional[float] = None
    total: Optional[float] = None
    currency: Optional[str] = None
    reserve_stock: bool = True
    expires_in_minutes: int = 60
    max_uses: int = 1
    base_public_url: Optional[str] = None


@router.get("/links")
async def list_payment_links(
    business_id: uuid.UUID = Depends(get_current_business_id),
    status_filter: Optional[str] = None,
    _perm: User = Depends(require_access("online_payments", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    await release_expired_reservations(db)
    stmt = select(PaymentLink).where(PaymentLink.business_id == business_id)
    if status_filter:
        stmt = stmt.where(PaymentLink.status == status_filter.upper())
    stmt = stmt.order_by(desc(PaymentLink.created_at)).limit(100)
    rows = (await db.execute(stmt)).scalars().all()
    await db.commit()
    return [_serialize_link(r) for r in rows]


@router.post("/links")
async def create_payment_link(
    payload: PaymentLinkCreateIn,
    request: Request,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("online_payments", "sales", "create")),
    db: AsyncSession = Depends(get_db),
):
    owner_id = await resolve_owner_id_for_user(db, current_user)
    effective = await get_effective_tenant_config(db, current_user, business_id=business_id)
    ops = effective.get("settings") or {}
    loc_cfg = ops.get("localization") or {}
    tax_cfg = ops.get("tax") or {}

    currency = (payload.currency or loc_cfg.get("currency") or "COP").upper()
    items_snapshot = [
        {
            "product_id": str(it.product_id) if it.product_id else None,
            "name": it.name,
            "quantity": float(it.quantity),
            "unit_price": float(it.unit_price),
            "unit_cost": float(it.unit_cost) if it.unit_cost is not None else float(it.unit_price),
            "discount": float(it.discount or 0),
        }
        for it in payload.items
    ]

    calc_subtotal = (
        float(payload.subtotal)
        if payload.subtotal is not None
        else sum(max(0.0, it["quantity"] * it["unit_price"] - it["discount"]) for it in items_snapshot)
    )
    discount = max(0.0, float(payload.discount or 0))
    net_base = max(0.0, calc_subtotal - discount)

    if payload.tax is not None:
        tax = float(payload.tax)
        total = float(payload.total) if payload.total is not None else round(net_base + tax, 2)
    elif payload.total is not None:
        total = float(payload.total)
        tax = 0.0
    else:
        if bool(tax_cfg.get("enabled", False)):
            rate = float(tax_cfg.get("default_rate", 19.0)) / 100.0
            if bool(tax_cfg.get("prices_include_tax", True)):
                base_ex = net_base / (1.0 + rate) if rate > 0 else net_base
                tax = round(net_base - base_ex, 2)
                total = round(net_base, 2)
            else:
                tax = round(net_base * rate, 2)
                total = round(net_base + tax, 2)
        else:
            tax = 0.0
            total = round(net_base, 2)

    if total <= 0:
        raise HTTPException(status_code=400, detail="El monto del link de pago debe ser mayor a cero.")

    # Resolver pasarela activa
    gw: Optional[PaymentGatewayConfig] = None
    if payload.gateway_config_id:
        gw = (
            await db.execute(
                select(PaymentGatewayConfig).where(
                    PaymentGatewayConfig.id == payload.gateway_config_id,
                    PaymentGatewayConfig.owner_id == owner_id,
                )
            )
        ).scalar_one_or_none()
    if not gw:
        gw_stmt = select(PaymentGatewayConfig).where(
            PaymentGatewayConfig.owner_id == owner_id,
            PaymentGatewayConfig.is_active == True,
            or_(PaymentGatewayConfig.business_id == business_id, PaymentGatewayConfig.business_id.is_(None)),
        )
        if payload.provider:
            gw_stmt = gw_stmt.where(PaymentGatewayConfig.provider == payload.provider.upper())
        gw_stmt = gw_stmt.order_by(PaymentGatewayConfig.is_default.desc(), PaymentGatewayConfig.created_at.desc())
        gw = (await db.execute(gw_stmt)).scalars().first()

    provider = (gw.provider if gw else (payload.provider or "MANUAL_QR")).upper()
    code = f"PAY-{secrets.token_hex(4).upper()}"
    origin = (payload.base_public_url or str(request.base_url)).rstrip("/")
    public_url = f"{origin}/pay/{code}"
    webhook_url = f"{origin}/api/v1/payments/webhooks/{provider.lower()}/{gw.id}" if gw else None

    adapter = get_payment_adapter(provider)
    checkout = await adapter.create_checkout(
        CheckoutRequest(
            reference=code,
            title=payload.title,
            description=payload.description or payload.title,
            amount=total,
            currency=currency,
            payer_email=payload.payer_email,
            payer_name=payload.payer_name,
            payer_phone=payload.payer_phone,
            redirect_url=public_url,
            webhook_url=webhook_url,
            items=items_snapshot,
        ),
        _runtime_gateway_config(gw) if gw else {"environment": "SANDBOX"},
    )

    expires_at = datetime.now(timezone.utc) + timedelta(minutes=max(5, payload.expires_in_minutes))
    link = PaymentLink(
        code=code,
        owner_id=owner_id,
        business_id=business_id,
        created_by_user_id=current_user.id,
        gateway_config_id=gw.id if gw else None,
        link_type=payload.link_type.upper(),
        title=payload.title,
        description=payload.description,
        items_snapshot=items_snapshot,
        customer_id=payload.customer_id,
        supplier_id=payload.supplier_id,
        debt_id=payload.debt_id,
        payer_name=payload.payer_name,
        payer_email=payload.payer_email,
        payer_phone=payload.payer_phone,
        payer_document=payload.payer_document,
        subtotal=calc_subtotal,
        discount=discount,
        tax=tax,
        total=total,
        currency=currency,
        provider=provider,
        provider_reference=checkout.provider_reference,
        provider_checkout_url=checkout.checkout_url,
        qr_code_data=checkout.qr_code_data or public_url,
        status="ACTIVE",
        reserve_stock=payload.reserve_stock,
        max_uses=max(1, payload.max_uses),
        expires_at=expires_at,
    )
    db.add(link)
    await db.flush()

    # Crear reservas temporales de stock si aplica
    if payload.reserve_stock and link.link_type in ("SALE_CART", "SINGLE_PRODUCT"):
        for it in items_snapshot:
            if it.get("product_id"):
                db.add(
                    StockReservation(
                        payment_link_id=link.id,
                        business_id=business_id,
                        product_id=uuid.UUID(it["product_id"]),
                        quantity=float(it["quantity"]),
                        status="ACTIVE",
                        expires_at=expires_at,
                    )
                )

    await db.commit()
    await db.refresh(link)
    return _serialize_link(link)


@router.post("/links/{link_id}/cancel")
async def cancel_payment_link(
    link_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("online_payments", "sales", "edit")),
    db: AsyncSession = Depends(get_db),
):
    q = await db.execute(
        select(PaymentLink).where(PaymentLink.id == link_id, PaymentLink.business_id == business_id)
    )
    link = q.scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=404, detail="Link de pago no encontrado")
    if link.status == "PAID":
        raise HTTPException(status_code=400, detail="No puedes cancelar un link que ya fue pagado.")
    link.status = "CANCELLED"
    res_q = await db.execute(
        select(StockReservation).where(
            StockReservation.payment_link_id == link.id,
            StockReservation.status == "ACTIVE",
        )
    )
    for r in res_q.scalars().all():
        r.status = "RELEASED"
    await db.commit()
    return _serialize_link(link)


class ConfirmManualPaymentIn(BaseModel):
    payment_method_type: str = "QR_BRE_B"
    external_reference: Optional[str] = None


@router.post("/links/{link_id}/confirm-manual")
async def confirm_manual_payment(
    link_id: uuid.UUID,
    payload: ConfirmManualPaymentIn,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("online_payments", "sales", "create")),
    db: AsyncSession = Depends(get_db),
):
    """Confirma manualmente un pago QR/Bre-B/Transferencia o prueba Sandbox, generando automáticamente la Venta o Compra."""
    q = await db.execute(
        select(PaymentLink).where(PaymentLink.id == link_id, PaymentLink.business_id == business_id)
    )
    link = q.scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=404, detail="Link de pago no encontrado")
    if link.status == "CANCELLED":
        raise HTTPException(status_code=400, detail="Este link fue cancelado.")

    idem_key = f"MANUAL:{link.code}:{payload.external_reference or 'CONFIRM'}"
    existing_tx = (
        await db.execute(select(PaymentTransaction).where(PaymentTransaction.idempotency_key == idem_key))
    ).scalar_one_or_none()
    if existing_tx and existing_tx.status == "APPROVED":
        return {"ok": True, "already_fulfilled": True, "link": _serialize_link(link)}

    direction = (
        "OUTBOUND_PURCHASE"
        if link.link_type == "SUPPLIER_PURCHASE"
        else ("INBOUND_DEBT" if link.link_type == "CUSTOMER_DEBT" else "INBOUND_SALE")
    )
    tx = PaymentTransaction(
        business_id=business_id,
        payment_link_id=link.id,
        gateway_config_id=link.gateway_config_id,
        provider=link.provider,
        provider_tx_id=payload.external_reference or f"MAN-{secrets.token_hex(4).upper()}",
        idempotency_key=idem_key,
        direction=direction,
        payment_method_type=payload.payment_method_type.upper(),
        amount=float(link.total),
        currency=link.currency,
        status="APPROVED",
        raw_payload={"confirmed_by": str(current_user.id), "method": payload.payment_method_type},
    )
    db.add(tx)
    await db.flush()

    fulfill_res = await fulfill_approved_payment(db, link, tx, actor_user_id=current_user.id)
    await db.commit()
    await db.refresh(link)

    # Disparo automático de factura electrónica si aplica (sin bloquear el pago)
    fiscal_result = None
    if fulfill_res.get("sale_id") and not fulfill_res.get("already_fulfilled"):
        try:
            from app.infrastructure.services.fiscal.service import maybe_auto_emit_for_sale

            fiscal_result = await maybe_auto_emit_for_sale(db, business_id, uuid.UUID(fulfill_res["sale_id"]))
        except Exception:
            fiscal_result = None

    return {"ok": True, "fulfillment": fulfill_res, "fiscal": fiscal_result, "link": _serialize_link(link)}


@router.get("/transactions")
async def list_transactions(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("online_payments", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(PaymentTransaction)
            .where(PaymentTransaction.business_id == business_id)
            .order_by(desc(PaymentTransaction.created_at))
            .limit(150)
        )
    ).scalars().all()
    return [
        {
            "id": str(t.id),
            "payment_link_id": str(t.payment_link_id) if t.payment_link_id else None,
            "provider": t.provider,
            "provider_tx_id": t.provider_tx_id,
            "direction": t.direction,
            "payment_method_type": t.payment_method_type,
            "amount": float(t.amount or 0),
            "currency": t.currency,
            "status": t.status,
            "sale_id": str(t.sale_id) if t.sale_id else None,
            "purchase_id": str(t.purchase_id) if t.purchase_id else None,
            "debt_id": str(t.debt_id) if t.debt_id else None,
            "paid_at": t.paid_at.isoformat() if t.paid_at else None,
            "created_at": t.created_at.isoformat() if t.created_at else None,
        }
        for t in rows
    ]


# ---------------------------------------------------------------------------
# 3. Checkout Público White-Label (Sin login) — /pay/:code
# ---------------------------------------------------------------------------

@router.get("/public/{code}")
async def get_public_payment_link(code: str, db: AsyncSession = Depends(get_db)):
    await release_expired_reservations(db)
    q = await db.execute(select(PaymentLink).where(PaymentLink.code == code.strip().upper()))
    link = q.scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=404, detail="Enlace de pago no encontrado.")

    biz = (await db.execute(select(Business).where(Business.id == link.business_id))).scalar_one_or_none()
    tc = (await db.execute(select(TenantConfig).where(TenantConfig.owner_id == link.owner_id))).scalar_one_or_none()
    gw = (
        (await db.execute(select(PaymentGatewayConfig).where(PaymentGatewayConfig.id == link.gateway_config_id))).scalar_one_or_none()
        if link.gateway_config_id
        else None
    )

    branding = (serialize_tenant_config(tc) or {}).get("branding", {}) if tc else {}
    await db.commit()
    return {
        "code": link.code,
        "link_type": link.link_type,
        "title": link.title,
        "description": link.description,
        "items": link.items_snapshot or [],
        "subtotal": float(link.subtotal or 0),
        "discount": float(link.discount or 0),
        "tax": float(link.tax or 0),
        "total": float(link.total or 0),
        "currency": link.currency,
        "provider": link.provider,
        "provider_checkout_url": link.provider_checkout_url,
        "qr_code_data": link.qr_code_data,
        "status": link.status,
        "expires_at": link.expires_at.isoformat() if link.expires_at else None,
        "paid_at": link.paid_at.isoformat() if link.paid_at else None,
        "enabled_methods": (gw.enabled_methods if gw else ["QR", "BRE_B", "NEQUI", "PSE", "CARD"]),
        "manual_instructions": (gw.extra_config or {}).get("instructions") if gw else None,
        "bre_b_key": (gw.extra_config or {}).get("bre_b_key") if gw else None,
        "business": {
            "name": biz.name if biz else "Comercio",
            "logo": biz.logo if biz else None,
            "phone": biz.phone if biz else None,
            "address": biz.address if biz else None,
            "tax_id": biz.document_id if biz else None,
        },
        "branding": {
            "brand_name": branding.get("brand_name") or (biz.name if biz else "Comercio"),
            "brand_subtitle": branding.get("brand_subtitle") or "Pago seguro en línea",
            "logo_url": branding.get("logo_url"),
            "primary_color": branding.get("primary_color") or "#1B4F72",
            "accent_color": branding.get("accent_color") or "#D97706",
        },
    }


# ---------------------------------------------------------------------------
# 4. Webhooks Criptográficamente Verificados e Idempotentes
# ---------------------------------------------------------------------------

@router.post("/webhooks/{provider}/{config_id}")
async def handle_payment_webhook(
    provider: str,
    config_id: uuid.UUID,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    raw_body = await request.body()
    try:
        payload = json.loads(raw_body.decode("utf-8")) if raw_body else {}
    except Exception:
        raise HTTPException(status_code=400, detail="Payload JSON inválido.")

    gw = (
        await db.execute(select(PaymentGatewayConfig).where(PaymentGatewayConfig.id == config_id))
    ).scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=404, detail="Configuración de pasarela no encontrada.")

    adapter = get_payment_adapter(provider.upper())
    rt_cfg = _runtime_gateway_config(gw)
    headers = {k: v for k, v in request.headers.items()}
    if not adapter.verify_webhook(raw_body, headers, payload, rt_cfg):
        raise HTTPException(status_code=401, detail="Firma criptográfica de webhook inválida.")

    event = adapter.parse_webhook(payload, rt_cfg)
    if not event.reference:
        return {"received": True, "ignored": "Sin referencia de pago."}

    # Buscar el PaymentLink por código o referencia
    link = (
        await db.execute(
            select(PaymentLink).where(
                or_(PaymentLink.code == event.reference, PaymentLink.provider_reference == event.reference)
            )
        )
    ).scalar_one_or_none()
    if not link:
        return {"received": True, "ignored": f"Referencia {event.reference} no asociada a ningún link."}

    idem_key = f"{event.provider}:{event.provider_tx_id or event.reference}:{event.status}"
    existing = (
        await db.execute(select(PaymentTransaction).where(PaymentTransaction.idempotency_key == idem_key))
    ).scalar_one_or_none()
    if existing:
        return {"received": True, "idempotent_duplicate": True, "status": existing.status}

    direction = (
        "OUTBOUND_PURCHASE"
        if link.link_type == "SUPPLIER_PURCHASE"
        else ("INBOUND_DEBT" if link.link_type == "CUSTOMER_DEBT" else "INBOUND_SALE")
    )
    tx = PaymentTransaction(
        business_id=link.business_id,
        payment_link_id=link.id,
        gateway_config_id=gw.id,
        provider=event.provider,
        provider_tx_id=event.provider_tx_id,
        idempotency_key=idem_key,
        direction=direction,
        payment_method_type=event.payment_method_type,
        amount=event.amount or float(link.total),
        currency=event.currency or link.currency,
        status=event.status,
        raw_payload=event.raw_payload,
    )
    db.add(tx)
    await db.flush()

    fulfill_res = None
    if event.status == "APPROVED":
        fulfill_res = await fulfill_approved_payment(db, link, tx)
    elif event.status in ("DECLINED", "EXPIRED", "VOIDED"):
        # Liberar reservas de stock si expiró/rechazó
        res_q = await db.execute(
            select(StockReservation).where(
                StockReservation.payment_link_id == link.id,
                StockReservation.status == "ACTIVE",
            )
        )
        for r in res_q.scalars().all():
            r.status = "RELEASED"

    await db.commit()

    # Auto-emisión fiscal si la venta fue creada
    if fulfill_res and fulfill_res.get("sale_id") and not fulfill_res.get("already_fulfilled"):
        try:
            from app.infrastructure.services.fiscal.service import maybe_auto_emit_for_sale

            await maybe_auto_emit_for_sale(db, link.business_id, uuid.UUID(fulfill_res["sale_id"]))
        except Exception:
            pass

    return {"received": True, "status": event.status, "fulfillment": fulfill_res}
