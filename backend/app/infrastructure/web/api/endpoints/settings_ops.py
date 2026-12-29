from datetime import datetime, timedelta, timezone
from typing import Any, Optional
import re
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy import select, desc, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import (
    get_effective_tenant_config,
    merge_modules,
    merge_permissions,
    sanitize_staff_modules,
    sanitize_staff_permissions,
    serialize_tenant_config,
)
from app.core.email import render_premium_email_shell, send_branded_html_email
from app.core.pricing_engine import normalize_price_lists
from app.core.secrets import encrypt_secret
from app.core.settings_resolver import INDUSTRY_CUSTOM_FIELD_PRESETS, sanitize_smtp_config
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.document_sequence import DocumentSequence
from app.infrastructure.database.models.saas_platform import CustomRoleTemplate, Notification, SaasPlan
from app.infrastructure.database.models.staff_config import StaffConfig
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.web.api.deps import (
    get_current_business_id,
    get_current_user,
    require_owner_or_admin,
    require_superadmin,
)

router = APIRouter()


class TenantOperationalSettingsUpdate(BaseModel):
    slug: Optional[str] = None
    localization_config: Optional[dict[str, Any]] = None
    tax_config: Optional[dict[str, Any]] = None
    receipt_config: Optional[dict[str, Any]] = None
    inventory_rules: Optional[dict[str, Any]] = None
    catalogs_config: Optional[dict[str, Any]] = None
    custom_fields_schema: Optional[list[dict[str, Any]]] = None
    customer_custom_fields_schema: Optional[list[dict[str, Any]]] = None
    sale_custom_fields_schema: Optional[list[dict[str, Any]]] = None
    barcode_label_config: Optional[dict[str, Any]] = None
    price_lists_config: Optional[list[dict[str, Any]]] = None
    public_catalog_config: Optional[dict[str, Any]] = None
    workspace_customization: Optional[dict[str, Any]] = None
    automations_config: Optional[dict[str, Any]] = None
    pipeline_stages_config: Optional[list[dict[str, Any]]] = None
    pos_ui_config: Optional[dict[str, Any]] = None
    loyalty_config: Optional[dict[str, Any]] = None
    smtp_config: Optional[dict[str, Any]] = None
    smtp_password: Optional[str] = None
    clear_smtp_password: Optional[bool] = False
    notifications_config: Optional[dict[str, Any]] = None
    ai_config: Optional[dict[str, Any]] = None
    maps_config: Optional[dict[str, Any]] = None
    ai_custom_api_key: Optional[str] = None
    maps_api_key: Optional[str] = None


class BusinessSettingsUpdate(BaseModel):
    settings: Optional[dict[str, Any]] = None
    logo: Optional[str] = None
    document_id: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    department: Optional[str] = None
    country: Optional[str] = None
    country_iso2: Optional[str] = None
    city_dane_code: Optional[str] = None
    postal_code: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    formatted_address: Optional[str] = None
    coverage_radius_km: Optional[float] = None
    opening_hours: Optional[dict[str, Any]] = None
    currency: Optional[str] = None


class SequenceUpdatePayload(BaseModel):
    doc_type: str = "SALE"
    prefix: str = "FAC-"
    current_number: int = 0
    range_from: Optional[int] = None
    range_to: Optional[int] = None
    padding: int = Field(default=5, ge=1, le=10)
    resolution_number: Optional[str] = None
    is_active: bool = True


class RoleTemplatePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = None
    enabled_modules: dict[str, bool] = Field(default_factory=dict)
    permissions_matrix: dict[str, dict[str, bool]] = Field(default_factory=dict)
    sync_assigned_staff: bool = True
    staff_ids: Optional[list[uuid.UUID]] = None


class RoleTemplateAssignPayload(BaseModel):
    staff_ids: list[uuid.UUID] = Field(default_factory=list)
    replace_existing: bool = True


class SaasPlanPayload(BaseModel):
    code: str = Field(..., min_length=2, max_length=40)
    name: str = Field(..., min_length=2, max_length=120)
    description: Optional[str] = None
    monthly_price: float = 0.0
    currency: str = "COP"
    max_businesses: Optional[int] = None
    max_staff: Optional[int] = None
    max_products: Optional[int] = None
    max_storage_mb: Optional[int] = None
    ai_monthly_limit: Optional[int] = 0
    payment_url: Optional[str] = None
    enabled_modules: dict[str, bool] = Field(default_factory=dict)
    permissions_matrix: dict[str, dict[str, bool]] = Field(default_factory=dict)
    is_active: bool = True


class AssignPlanPayload(BaseModel):
    months: int = Field(default=1, ge=0, le=120)
    grace_days: int = Field(default=5, ge=0, le=60)
    status: str = "active"


from app.core.subdomains import RESERVED_SUBDOMAINS, extract_subdomain_from_host as _extract_subdomain_from_host


@router.get("/public/branding")
async def get_public_branding(
    slug: Optional[str] = Query(default=None),
    owner_id: Optional[str] = Query(default=None),
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve la identidad visual pública y diseño de pantalla de Login para:
    - Subdominio propio del cliente (<slug>.360partes.cloud)
    - Enlace directo (?slug=... o ?owner_id=...)
    - Dominio raíz (360partes.cloud): aplica la personalización del SuperAdmin si existe, o base 360PARTES.
    """
    cfg = None
    resolved_slug = (slug or "").strip().lower() or _extract_subdomain_from_host(host)

    if resolved_slug:
        cfg = (
            await db.execute(select(TenantConfig).where(TenantConfig.slug == resolved_slug))
        ).scalar_one_or_none()
        # Permitir también pasar UUID del dueño como slug/tenant para vista previa sin subdominio
        if not cfg:
            try:
                oid = uuid.UUID(resolved_slug)
                cfg = (
                    await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))
                ).scalar_one_or_none()
            except ValueError:
                pass

    if not cfg and owner_id:
        try:
            oid = uuid.UUID(owner_id.strip())
            cfg = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))
            ).scalar_one_or_none()
        except ValueError:
            pass

    if not cfg and not resolved_slug and not owner_id:
        # Dominio raíz: usar configuración visual del SuperAdmin si personalizó su portal
        sa_user = (
            await db.execute(
                select(User).where(User.global_role == UserRoleGlobal.SUPERADMIN).limit(1)
            )
        ).scalar_one_or_none()
        if sa_user:
            cfg = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == sa_user.id))
            ).scalar_one_or_none()

    if not cfg:
        fallback = serialize_tenant_config(None)["branding"]
        return {
            "found": False,
            "branding": fallback,
        }

    serialized = serialize_tenant_config(cfg)
    return {
        "found": True,
        "slug": cfg.slug,
        "branding": serialized["branding"],
    }


@router.get("/public/manifest.webmanifest")
async def get_public_pwa_manifest(
    slug: Optional[str] = Query(default=None),
    host: Optional[str] = Header(default=None, alias="Host"),
    x_forwarded_host: Optional[str] = Header(default=None, alias="X-Forwarded-Host"),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve un manifest.webmanifest dinámico White-Label por subdominio (<slug>.360partes.cloud),
    permitiendo que cada empresa instale la PWA con su nombre comercial, logo y colores propios.
    """
    effective_host = x_forwarded_host or host
    resolved_slug = (slug or "").strip().lower() or _extract_subdomain_from_host(effective_host)

    cfg = None
    if resolved_slug:
        cfg = (
            await db.execute(select(TenantConfig).where(TenantConfig.slug == resolved_slug))
        ).scalar_one_or_none()

    b = serialize_tenant_config(cfg)["branding"]
    brand_name = (b.get("brand_name") or "360PARTES").strip()
    subtitle = (b.get("brand_subtitle") or "ERP, Inventario y POS").strip()
    theme_color = b.get("primary_color") or "#0f4c81"
    bg_color = b.get("dark_background_color") or "#060a13"
    logo_url = b.get("logo_url")

    icons = [
        {"src": "/favicon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
        {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
    ]
    if logo_url and (logo_url.startswith("/") or logo_url.startswith("https://")):
        icons = [
            {"src": logo_url, "sizes": "192x192", "type": "image/png", "purpose": "any"},
            {"src": logo_url, "sizes": "512x512", "type": "image/png", "purpose": "any"},
        ] + icons

    manifest = {
        "id": f"/{resolved_slug}" if resolved_slug else "/",
        "name": f"{brand_name} — {subtitle}",
        "short_name": brand_name[:20],
        "description": f"Portal comercial {brand_name} con inventario, punto de venta POS offline y facturación electrónica.",
        "start_url": "/?source=pwa",
        "scope": "/",
        "display": "standalone",
        "display_override": ["window-controls-overlay", "standalone"],
        "orientation": "any",
        "background_color": bg_color,
        "theme_color": theme_color,
        "lang": "es-CO",
        "categories": ["business", "finance", "productivity"],
        "icons": icons,
        "shortcuts": [
            {"name": "Mis Negocios", "short_name": "Negocios", "url": "/businesses"},
            {"name": "Punto de Venta", "short_name": "POS", "url": "/sales"},
            {"name": "Inventario", "short_name": "Inventario", "url": "/inventory"},
        ],
    }
    return JSONResponse(
        content=manifest,
        media_type="application/manifest+json",
        headers={"Cache-Control": "no-cache, max-age=0"},
    )


@router.get("/effective")
async def get_effective_settings(
    x_business_id: Optional[str] = Header(default=None, alias="X-Business-ID"),
    business_id: Optional[uuid.UUID] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Devuelve la configuración efectiva resuelta (País -> Dueño -> Sede) y presets de industria."""
    bid = business_id
    if not bid and x_business_id:
        try:
            bid = uuid.UUID(x_business_id)
        except ValueError:
            bid = None
    cfg = await get_effective_tenant_config(db, current_user, business_id=bid)
    return {
        "tenant_config": cfg,
        "industry_custom_field_presets": INDUSTRY_CUSTOM_FIELD_PRESETS,
    }


@router.put("/tenant")
async def update_tenant_operational_settings(
    payload: TenantOperationalSettingsUpdate,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza parámetros operativos, fiscales, tickets, catálogos, campos dinámicos, alertas e IA del dueño."""
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(
            owner_id=current_user.id,
            enabled_modules=merge_modules(None),
            permissions_matrix=merge_permissions(None),
        )
        db.add(cfg)

    data = payload.model_dump(exclude_unset=True)

    if "slug" in data:
        raw_slug = (data["slug"] or "").strip().lower()
        if raw_slug:
            if raw_slug in RESERVED_SUBDOMAINS:
                raise HTTPException(
                    status_code=400,
                    detail="Ese subdominio está reservado por el sistema. Elige otro nombre.",
                )
            if not re.match(r"^[a-z0-9][a-z0-9\-]{1,48}[a-z0-9]$", raw_slug):
                raise HTTPException(
                    status_code=400,
                    detail="El subdominio debe tener entre 3 y 50 caracteres en minúscula, números o guiones (ej. automax)",
                )
            dup = (
                await db.execute(
                    select(TenantConfig).where(
                        TenantConfig.slug == raw_slug,
                        TenantConfig.owner_id != current_user.id,
                    )
                )
            ).scalar_one_or_none()
            if dup:
                raise HTTPException(status_code=400, detail="Ese identificador (slug) ya está en uso")
            cfg.slug = raw_slug
        else:
            cfg.slug = None

    for json_field in (
        "localization_config",
        "tax_config",
        "receipt_config",
        "inventory_rules",
        "catalogs_config",
        "custom_fields_schema",
        "customer_custom_fields_schema",
        "sale_custom_fields_schema",
        "barcode_label_config",
        "public_catalog_config",
        "workspace_customization",
        "automations_config",
        "pipeline_stages_config",
        "pos_ui_config",
        "loyalty_config",
        "notifications_config",
        "ai_config",
        "maps_config",
    ):
        if json_field in data and data[json_field] is not None:
            setattr(cfg, json_field, data[json_field])

    if "price_lists_config" in data and data["price_lists_config"] is not None:
        cfg.price_lists_config = normalize_price_lists(data["price_lists_config"])

    if "smtp_config" in data or "smtp_password" in data or data.get("clear_smtp_password"):
        existing_smtp = dict(cfg.smtp_config or {})
        incoming_smtp = data.get("smtp_config") or {}
        if isinstance(incoming_smtp, dict):
            for k in ("enabled", "host", "port", "username", "from_email", "from_name", "use_tls"):
                if k in incoming_smtp:
                    existing_smtp[k] = incoming_smtp[k]
        if data.get("clear_smtp_password"):
            existing_smtp.pop("password_encrypted", None)
        elif data.get("smtp_password") and str(data["smtp_password"]).strip():
            existing_smtp["password_encrypted"] = encrypt_secret(str(data["smtp_password"]).strip())
        cfg.smtp_config = existing_smtp

    if "ai_custom_api_key" in data:
        cfg.ai_custom_api_key_encrypted = encrypt_secret(data["ai_custom_api_key"])
    if "maps_api_key" in data:
        cfg.maps_api_key_encrypted = encrypt_secret(data["maps_api_key"])

    await db.commit()
    await db.refresh(cfg)
    return {
        "status": "ok",
        "tenant_config": serialize_tenant_config(cfg),
    }


class SmtpTestPayload(BaseModel):
    to_email: Optional[str] = None


@router.post("/smtp/test")
async def test_custom_smtp(
    payload: SmtpTestPayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Envía un correo de prueba usando el SMTP corporativo configurado por el dueño."""
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    target_email = (payload.to_email or current_user.email or "").strip()
    if not target_email or "@" not in target_email:
        raise HTTPException(status_code=400, detail="Indica un correo de destino válido.")

    import html as _html
    brand_name = (cfg.brand_name if cfg else None) or "360PARTES"
    primary = (cfg.primary_color if cfg else None) or "#0F4C81"
    logo_url = cfg.logo_url if cfg else None
    body_html = f"""
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:18px;">
        <tr>
          <td style="background-color:#ECFDF5;border:1px solid #A7F3D0;border-radius:14px;padding:16px 18px;color:#065F46;font-size:14px;font-weight:600;">
            &#10003; Conexión SMTP verificada correctamente
          </td>
        </tr>
      </table>
      <p style="margin:0 0 14px;color:#334155;">
        Todos los correos automáticos de <strong style="color:#0F172A;">{_html.escape(brand_name)}</strong> ya están listos para enviarse desde esta configuración:
      </p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;">
        <tr>
          <td style="padding:14px 18px;font-size:13px;color:#475569;line-height:1.7;">
            • Códigos de recuperación de contraseña (PIN)<br/>
            • Códigos OTP de acceso al Portal de Clientes B2B<br/>
            • Reportes automáticos de cierre diario y alertas
          </td>
        </tr>
      </table>
    """
    html = render_premium_email_shell(
        badge="Verificación SMTP",
        title="Correo corporativo conectado",
        subtitle=f"Prueba de envío exitosa para {brand_name}.",
        preheader=f"Tu servidor SMTP corporativo para {brand_name} fue verificado con éxito.",
        body_html=body_html,
        brand_name=brand_name,
        primary_color=primary,
        logo_url=logo_url,
    )
    try:
        res = await send_branded_html_email(
            to_email=target_email,
            subject=f"{brand_name} · Verificación de correo corporativo SMTP",
            html_content=html,
            plain_text=f"Prueba de correo corporativo de {brand_name} verificada con éxito.",
            brand_name=brand_name,
            tenant_smtp_config=cfg.smtp_config if cfg else None,
            raise_on_error=True,
        )
        return {
            "ok": True,
            "sent_to": target_email,
            "is_custom_smtp": res.get("is_custom_smtp", False),
            "smtp": sanitize_smtp_config(cfg.smtp_config if cfg else None),
            "message": f"Correo de prueba enviado a {target_email}.",
        }
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


class ApprovalPinVerifyPayload(BaseModel):
    pin: str = Field(..., min_length=4, max_length=12)


@router.post("/verify-approval-pin")
async def verify_approval_pin(
    payload: ApprovalPinVerifyPayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Verifica el PIN del supervisor/dueño para aprobar gastos altos, descuentos o devoluciones fuera de plazo."""
    from passlib.context import CryptContext
    from app.core.permissions import resolve_owner_id_for_user

    owner_id = await resolve_owner_id_for_user(db, current_user) or current_user.id
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    pol = getattr(cfg, "employee_permissions_policy", None) if cfg else None
    rules = pol.get("operational_rules") if isinstance(pol, dict) else None
    pin_hash = rules.get("supervisor_pin_hash") if isinstance(rules, dict) else None

    if not pin_hash:
        raise HTTPException(
            status_code=400,
            detail="No hay PIN de supervisor configurado aún. Configúralo en Mi Plan / Permisos de Empleados o Reglas de Aprobación.",
        )

    pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
    if not pwd_ctx.verify(payload.pin.strip(), pin_hash):
        raise HTTPException(status_code=403, detail="PIN de supervisor incorrecto.")
    return {"verified": True}


class ApprovalPinSetPayload(BaseModel):
    pin: str = Field(..., min_length=4, max_length=12)


@router.put("/approval-pin")
async def set_approval_pin(
    payload: ApprovalPinSetPayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Permite al dueño establecer o actualizar el PIN de aprobación (4-12 dígitos) directamente desde Configuración."""
    from passlib.context import CryptContext

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(
            owner_id=current_user.id,
            enabled_modules=merge_modules(None),
            permissions_matrix=merge_permissions(None),
        )
        db.add(cfg)

    pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
    pol = dict(cfg.employee_permissions_policy or {})
    op_rules = dict(pol.get("operational_rules") or {})
    op_rules["supervisor_pin_hash"] = pwd_ctx.hash(payload.pin.strip())
    pol["operational_rules"] = op_rules
    cfg.employee_permissions_policy = pol
    await db.commit()
    return {"status": "ok", "has_supervisor_pin": True}


@router.put("/business/{business_id}")
async def update_business_settings(
    business_id: uuid.UUID,
    payload: BusinessSettingsUpdate,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Permite sobrescribir configuración operativa, fiscal y georreferenciación por sede."""
    biz = (await db.execute(select(Business).where(Business.id == business_id))).scalar_one_or_none()
    if not biz:
        raise HTTPException(status_code=404, detail="Negocio no encontrado")

    if current_user.global_role != UserRoleGlobal.SUPERADMIN:
        bu = (
            await db.execute(
                select(BusinessUser).where(
                    BusinessUser.business_id == business_id,
                    BusinessUser.user_id == current_user.id,
                    BusinessUser.role == BusinessRole.OWNER,
                )
            )
        ).scalar_one_or_none()
        if not bu:
            raise HTTPException(status_code=403, detail="Solo el dueño puede configurar esta sede")

    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(biz, k, v)

    await db.commit()
    await db.refresh(biz)
    effective = await get_effective_tenant_config(db, current_user, business_id=business_id)
    return {
        "status": "ok",
        "business": {
            "id": str(biz.id),
            "name": biz.name,
            "document_id": biz.document_id,
            "phone": biz.phone,
            "email": biz.email,
            "address": biz.address,
            "city": biz.city,
            "department": biz.department,
            "country": biz.country,
            "country_iso2": biz.country_iso2,
            "city_dane_code": biz.city_dane_code,
            "latitude": float(biz.latitude) if biz.latitude is not None else None,
            "longitude": float(biz.longitude) if biz.longitude is not None else None,
            "formatted_address": biz.formatted_address,
            "coverage_radius_km": float(biz.coverage_radius_km) if biz.coverage_radius_km is not None else None,
            "opening_hours": biz.opening_hours,
            "currency": biz.currency,
            "settings": biz.settings or {},
        },
        "effective_config": effective,
    }


@router.get("/sequences")
async def list_sequences(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(DocumentSequence)
            .where(DocumentSequence.business_id == business_id)
            .order_by(DocumentSequence.doc_type)
        )
    ).scalars().all()
    return [
        {
            "id": str(r.id),
            "doc_type": r.doc_type,
            "prefix": r.prefix,
            "current_number": r.current_number,
            "range_from": r.range_from,
            "range_to": r.range_to,
            "padding": r.padding,
            "resolution_number": r.resolution_number,
            "is_active": r.is_active,
        }
        for r in rows
    ]


@router.put("/sequences")
async def upsert_sequence(
    payload: SequenceUpdatePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    dtype = payload.doc_type.strip().upper()
    seq = (
        await db.execute(
            select(DocumentSequence).where(
                DocumentSequence.business_id == business_id,
                DocumentSequence.doc_type == dtype,
            )
        )
    ).scalar_one_or_none()
    if not seq:
        seq = DocumentSequence(business_id=business_id, doc_type=dtype)
        db.add(seq)

    seq.prefix = payload.prefix.strip()
    seq.current_number = max(0, int(payload.current_number))
    seq.range_from = payload.range_from
    seq.range_to = payload.range_to
    seq.padding = payload.padding
    seq.resolution_number = payload.resolution_number
    seq.is_active = payload.is_active

    await db.commit()
    await db.refresh(seq)
    return {
        "id": str(seq.id),
        "doc_type": seq.doc_type,
        "prefix": seq.prefix,
        "current_number": seq.current_number,
        "range_from": seq.range_from,
        "range_to": seq.range_to,
        "padding": seq.padding,
        "resolution_number": seq.resolution_number,
        "is_active": seq.is_active,
    }


# ==================== PLANTILLAS DE ROL REUTILIZABLES (FASE 3 · CRUD + ASIGNACIÓN) ====================

async def _get_owner_employee_ids(db: AsyncSession, owner: User) -> set[uuid.UUID]:
    if owner.global_role == UserRoleGlobal.SUPERADMIN:
        biz_ids = (
            await db.execute(select(Business.id).where(Business.is_active == True))
        ).scalars().all()
    else:
        biz_ids = (
            await db.execute(
                select(Business.id)
                .join(BusinessUser, Business.id == BusinessUser.business_id)
                .where(
                    BusinessUser.user_id == owner.id,
                    BusinessUser.role == BusinessRole.OWNER,
                    Business.is_active == True,
                )
            )
        ).scalars().all()
    if not biz_ids:
        return set()
    emp_ids = (
        await db.execute(
            select(BusinessUser.user_id)
            .where(
                BusinessUser.business_id.in_(list(biz_ids)),
                BusinessUser.role == BusinessRole.EMPLOYEE,
                BusinessUser.user_id != owner.id,
            )
            .distinct()
        )
    ).scalars().all()
    return set(emp_ids)


def _serialize_role_template(
    tpl: CustomRoleTemplate,
    owner_cfg: dict,
    assigned_staff_ids: list[str],
) -> dict:
    return {
        "id": str(tpl.id),
        "name": tpl.name,
        "description": tpl.description,
        "enabled_modules": sanitize_staff_modules(tpl.enabled_modules, owner_cfg),
        "permissions_matrix": sanitize_staff_permissions(tpl.permissions_matrix, owner_cfg),
        "assigned_staff_ids": assigned_staff_ids,
        "assigned_count": len(assigned_staff_ids),
        "created_at": tpl.created_at.isoformat() if tpl.created_at else None,
        "updated_at": tpl.updated_at.isoformat() if tpl.updated_at else None,
    }


@router.get("/role-templates")
async def list_role_templates(
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    owner_cfg = await get_effective_tenant_config(db, current_user)
    rows = (
        await db.execute(
            select(CustomRoleTemplate)
            .where(CustomRoleTemplate.owner_id == current_user.id, CustomRoleTemplate.is_active == True)
            .order_by(CustomRoleTemplate.name)
        )
    ).scalars().all()

    assigned_rows = (
        await db.execute(
            select(StaffConfig.user_id, StaffConfig.role_template_id).where(
                StaffConfig.owner_id == current_user.id,
                StaffConfig.role_template_id.is_not(None),
            )
        )
    ).all()
    by_tpl: dict[uuid.UUID, list[str]] = {}
    for uid, tid in assigned_rows:
        if tid:
            by_tpl.setdefault(tid, []).append(str(uid))

    return [_serialize_role_template(r, owner_cfg, by_tpl.get(r.id, [])) for r in rows]


@router.post("/role-templates", status_code=status.HTTP_201_CREATED)
async def create_role_template(
    payload: RoleTemplatePayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    owner_cfg = await get_effective_tenant_config(db, current_user)
    clean_mods = sanitize_staff_modules(payload.enabled_modules, owner_cfg)
    clean_perms = sanitize_staff_permissions(payload.permissions_matrix, owner_cfg)

    tpl = CustomRoleTemplate(
        owner_id=current_user.id,
        name=payload.name.strip(),
        description=payload.description.strip() if payload.description else None,
        enabled_modules=clean_mods,
        permissions_matrix=clean_perms,
        is_active=True,
    )
    db.add(tpl)
    await db.flush()

    assigned_ids: list[str] = []
    if payload.staff_ids:
        valid_emp_ids = await _get_owner_employee_ids(db, current_user)
        target_ids = [sid for sid in dict.fromkeys(payload.staff_ids) if sid in valid_emp_ids]
        if target_ids:
            existing_cfgs = (
                await db.execute(select(StaffConfig).where(StaffConfig.user_id.in_(target_ids)))
            ).scalars().all()
            cfg_by_uid = {c.user_id: c for c in existing_cfgs}
            for sid in target_ids:
                sc = cfg_by_uid.get(sid)
                if not sc:
                    sc = StaffConfig(user_id=sid, owner_id=current_user.id)
                    db.add(sc)
                sc.role_template_id = tpl.id
                sc.enabled_modules = dict(clean_mods)
                sc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}
                assigned_ids.append(str(sid))

    await db.commit()
    await db.refresh(tpl)
    return _serialize_role_template(tpl, owner_cfg, assigned_ids)


@router.put("/role-templates/{template_id}")
async def update_role_template(
    template_id: uuid.UUID,
    payload: RoleTemplatePayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    tpl = (
        await db.execute(
            select(CustomRoleTemplate).where(
                CustomRoleTemplate.id == template_id,
                CustomRoleTemplate.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not tpl:
        raise HTTPException(status_code=404, detail="Plantilla de rol no encontrada")

    owner_cfg = await get_effective_tenant_config(db, current_user)
    clean_mods = sanitize_staff_modules(payload.enabled_modules, owner_cfg)
    clean_perms = sanitize_staff_permissions(payload.permissions_matrix, owner_cfg)

    tpl.name = payload.name.strip()
    tpl.description = payload.description.strip() if payload.description else None
    tpl.enabled_modules = clean_mods
    tpl.permissions_matrix = clean_perms

    assigned_cfgs = (
        await db.execute(
            select(StaffConfig).where(
                StaffConfig.owner_id == current_user.id,
                StaffConfig.role_template_id == tpl.id,
            )
        )
    ).scalars().all()

    synced_count = 0
    if payload.sync_assigned_staff and assigned_cfgs:
        for sc in assigned_cfgs:
            sc.enabled_modules = dict(clean_mods)
            sc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}
            synced_count += 1

    await db.commit()
    await db.refresh(tpl)
    result = _serialize_role_template(tpl, owner_cfg, [str(sc.user_id) for sc in assigned_cfgs])
    result["synced_staff_count"] = synced_count
    return result


@router.post("/role-templates/{template_id}/assign")
async def assign_role_template_to_staff(
    template_id: uuid.UUID,
    payload: RoleTemplateAssignPayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    tpl = (
        await db.execute(
            select(CustomRoleTemplate).where(
                CustomRoleTemplate.id == template_id,
                CustomRoleTemplate.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not tpl:
        raise HTTPException(status_code=404, detail="Plantilla de rol no encontrada")

    owner_cfg = await get_effective_tenant_config(db, current_user)
    clean_mods = sanitize_staff_modules(tpl.enabled_modules, owner_cfg)
    clean_perms = sanitize_staff_permissions(tpl.permissions_matrix, owner_cfg)

    valid_emp_ids = await _get_owner_employee_ids(db, current_user)
    requested_ids = list(dict.fromkeys(payload.staff_ids or []))
    invalid_ids = [str(sid) for sid in requested_ids if sid not in valid_emp_ids]
    if invalid_ids:
        raise HTTPException(
            status_code=403,
            detail="Uno o más empleados seleccionados no pertenecen a tus negocios activos",
        )
    target_set = set(requested_ids)

    existing_assigned = (
        await db.execute(
            select(StaffConfig).where(
                StaffConfig.owner_id == current_user.id,
                StaffConfig.role_template_id == tpl.id,
            )
        )
    ).scalars().all()
    if payload.replace_existing:
        for sc in existing_assigned:
            if sc.user_id not in target_set:
                sc.role_template_id = None

    if requested_ids:
        target_cfgs = (
            await db.execute(select(StaffConfig).where(StaffConfig.user_id.in_(requested_ids)))
        ).scalars().all()
        cfg_by_uid = {sc.user_id: sc for sc in target_cfgs}
        for sid in requested_ids:
            sc = cfg_by_uid.get(sid)
            if not sc:
                sc = StaffConfig(user_id=sid, owner_id=current_user.id)
                db.add(sc)
            sc.role_template_id = tpl.id
            sc.enabled_modules = dict(clean_mods)
            sc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}

    await db.commit()

    final_ids = (
        await db.execute(
            select(StaffConfig.user_id).where(
                StaffConfig.owner_id == current_user.id,
                StaffConfig.role_template_id == tpl.id,
            )
        )
    ).scalars().all()
    str_ids = [str(uid) for uid in final_ids]
    return {
        "status": "ok",
        "template_id": str(tpl.id),
        "assigned_staff_ids": str_ids,
        "assigned_count": len(str_ids),
    }


@router.delete("/role-templates/{template_id}")
async def delete_role_template(
    template_id: uuid.UUID,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    tpl = (
        await db.execute(
            select(CustomRoleTemplate).where(
                CustomRoleTemplate.id == template_id,
                CustomRoleTemplate.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not tpl:
        raise HTTPException(status_code=404, detail="Plantilla de rol no encontrada")

    assigned_cfgs = (
        await db.execute(
            select(StaffConfig).where(
                StaffConfig.owner_id == current_user.id,
                StaffConfig.role_template_id == tpl.id,
            )
        )
    ).scalars().all()
    for sc in assigned_cfgs:
        sc.role_template_id = None

    await db.delete(tpl)
    await db.commit()
    return {"status": "ok", "detached_staff": len(assigned_cfgs)}


# ==================== PLANES SAAS REUTILIZABLES (SUPERADMIN · FASE 3) ====================

@router.get("/plans")
async def list_saas_plans(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    rows = (await db.execute(select(SaasPlan).order_by(SaasPlan.monthly_price.asc()))).scalars().all()
    return [
        {
            "id": str(p.id),
            "code": p.code,
            "name": p.name,
            "description": p.description,
            "monthly_price": float(p.monthly_price or 0),
            "currency": p.currency,
            "max_businesses": p.max_businesses,
            "max_staff": p.max_staff,
            "max_products": p.max_products,
            "max_storage_mb": p.max_storage_mb,
            "ai_monthly_limit": p.ai_monthly_limit,
            "payment_url": p.payment_url,
            "enabled_modules": p.enabled_modules or {},
            "permissions_matrix": p.permissions_matrix or {},
            "is_active": p.is_active,
        }
        for p in rows
    ]


@router.post("/plans", status_code=status.HTTP_201_CREATED)
async def create_saas_plan(
    payload: SaasPlanPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    code = payload.code.strip().upper()
    dup = (await db.execute(select(SaasPlan).where(SaasPlan.code == code))).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail="Ya existe un plan con ese código")
    plan = SaasPlan(
        code=code,
        name=payload.name.strip(),
        description=payload.description,
        monthly_price=payload.monthly_price,
        currency=payload.currency.upper(),
        max_businesses=payload.max_businesses,
        max_staff=payload.max_staff,
        max_products=payload.max_products,
        max_storage_mb=payload.max_storage_mb,
        ai_monthly_limit=payload.ai_monthly_limit,
        payment_url=(payload.payment_url or "").strip() or None,
        enabled_modules=merge_modules(payload.enabled_modules) if payload.enabled_modules else merge_modules(None),
        permissions_matrix=merge_permissions(payload.permissions_matrix) if payload.permissions_matrix else merge_permissions(None),
        is_active=payload.is_active,
    )
    db.add(plan)
    await db.commit()
    await db.refresh(plan)
    return {"id": str(plan.id), "code": plan.code, "name": plan.name}


@router.put("/plans/{plan_id}")
async def update_saas_plan(
    plan_id: uuid.UUID,
    payload: SaasPlanPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    plan = (await db.execute(select(SaasPlan).where(SaasPlan.id == plan_id))).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan SaaS no encontrado")
    plan.name = payload.name.strip()
    plan.description = payload.description
    plan.monthly_price = payload.monthly_price
    plan.currency = payload.currency.upper()
    plan.max_businesses = payload.max_businesses
    plan.max_staff = payload.max_staff
    plan.max_products = payload.max_products
    plan.max_storage_mb = payload.max_storage_mb
    plan.ai_monthly_limit = payload.ai_monthly_limit
    plan.payment_url = (payload.payment_url or "").strip() or None
    if payload.enabled_modules:
        plan.enabled_modules = merge_modules(payload.enabled_modules)
    if payload.permissions_matrix:
        plan.permissions_matrix = merge_permissions(payload.permissions_matrix)
    plan.is_active = payload.is_active
    await db.commit()
    return {"status": "ok", "id": str(plan.id)}


@router.delete("/plans/{plan_id}")
async def delete_saas_plan(
    plan_id: uuid.UUID,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    plan = (await db.execute(select(SaasPlan).where(SaasPlan.id == plan_id))).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan SaaS no encontrado")
    await db.delete(plan)
    await db.commit()
    return {"status": "ok"}


@router.post("/plans/{plan_id}/assign/{owner_id}")
async def assign_saas_plan_to_owner(
    plan_id: uuid.UUID,
    owner_id: uuid.UUID,
    payload: AssignPlanPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    plan = (await db.execute(select(SaasPlan).where(SaasPlan.id == plan_id))).scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Plan no encontrado")
    cfg = (await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(owner_id=owner_id)
        db.add(cfg)

    cfg.plan_id = plan.id
    cfg.plan_status = payload.status
    cfg.plan_grace_days = payload.grace_days
    cfg.plan_monthly_price = int(plan.monthly_price or 0)
    if plan.payment_url:
        cfg.billing_payment_url = plan.payment_url
    cfg.max_businesses = plan.max_businesses
    cfg.max_staff = plan.max_staff
    cfg.enabled_modules = merge_modules(plan.enabled_modules)
    cfg.permissions_matrix = merge_permissions(plan.permissions_matrix)
    if payload.months > 0:
        cfg.plan_expires_at = datetime.now(timezone.utc) + timedelta(days=30 * payload.months)
    if plan.ai_monthly_limit and plan.ai_monthly_limit > 0:
        cfg.ai_monthly_message_limit = plan.ai_monthly_limit
        cfg.ai_subscription_status = "active"
        if payload.months > 0:
            cfg.ai_subscription_expires_at = cfg.plan_expires_at

    await db.commit()
    return {"status": "ok", "plan_name": plan.name, "expires_at": cfg.plan_expires_at.isoformat() if cfg.plan_expires_at else None}


# ==================== CENTRO DE NOTIFICACIONES (FASE 3) ====================

@router.get("/notifications")
async def list_notifications(
    unread_only: bool = Query(default=False),
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Notification).where(Notification.user_id == current_user.id)
    if unread_only:
        stmt = stmt.where(Notification.is_read == False)
    stmt = stmt.order_by(desc(Notification.created_at)).limit(limit)
    rows = (await db.execute(stmt)).scalars().all()
    unread_count = len(
        (
            await db.execute(
                select(Notification.id).where(
                    Notification.user_id == current_user.id,
                    Notification.is_read == False,
                )
            )
        ).scalars().all()
    )
    return {
        "unread_count": unread_count,
        "items": [
            {
                "id": str(n.id),
                "business_id": str(n.business_id) if n.business_id else None,
                "category": n.category,
                "severity": n.severity,
                "title": n.title,
                "message": n.message,
                "link_url": n.link_url,
                "payload": n.payload or {},
                "is_read": n.is_read,
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in rows
        ],
    }


@router.post("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    n = (
        await db.execute(
            select(Notification).where(
                Notification.id == notification_id,
                Notification.user_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not n:
        raise HTTPException(status_code=404, detail="Notificación no encontrada")
    n.is_read = True
    n.read_at = datetime.now(timezone.utc)
    await db.commit()
    return {"status": "ok"}


@router.post("/notifications/read-all")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db.execute(
        update(Notification)
        .where(Notification.user_id == current_user.id, Notification.is_read == False)
        .values(is_read=True, read_at=datetime.now(timezone.utc))
    )
    await db.commit()
    return {"status": "ok"}


@router.get("/billing-payment-info")
async def get_tenant_billing_payment_info(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Devuelve el resumen de suscripción/licencia del dueño y los canales de pago configurados por 360PARTES."""
    from app.infrastructure.database.models.system_setting import SystemSetting

    eff = await get_effective_tenant_config(db, current_user)
    keys = ("saas_wompi_url", "saas_bre_b_key", "saas_whatsapp", "saas_bank_instructions")
    rows = (
        await db.execute(select(SystemSetting).where(SystemSetting.key.in_(keys)))
    ).scalars().all()
    kv = {r.key: r.value for r in rows}
    billing = eff.get("billing") or {}
    return {
        "billing": billing,
        "payment_channels": {
            "wompi_url": billing.get("payment_url") or kv.get("saas_wompi_url", ""),
            "bre_b_key": kv.get("saas_bre_b_key", ""),
            "whatsapp": kv.get("saas_whatsapp", "573103690094"),
            "bank_instructions": kv.get("saas_bank_instructions", ""),
        },
    }


class ClientErrorReport(BaseModel):
    path: str = Field(default="/", max_length=300)
    error_type: str = Field(default="ReactRenderError", max_length=120)
    message: str = Field(default="", max_length=1000)
    stack_trace: Optional[str] = Field(default=None, max_length=4000)


@router.post("/client-error")
async def report_frontend_client_error(
    payload: ClientErrorReport,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Recibe reportes automáticos del ErrorBoundary de React para alertar al SuperAdmin."""
    from app.infrastructure.database.models.saas_platform import ErrorLog

    db.add(
        ErrorLog(
            source="FRONTEND",
            method="UI",
            path=(payload.path or "/")[:300],
            status_code=500,
            error_type=(payload.error_type or "ReactError")[:120],
            message=(payload.message or "Error de interfaz")[:1000],
            stack_trace=(payload.stack_trace or "")[:4000] or None,
            user_email=current_user.email,
        )
    )
    superadmins = (
        await db.execute(
            select(User.id).where(
                User.global_role == UserRoleGlobal.SUPERADMIN,
                User.is_active == True,
            )
        )
    ).scalars().all()
    for sa_id in superadmins:
        db.add(
            Notification(
                user_id=sa_id,
                category="SYSTEM",
                severity="error",
                title=f"Crash UI en {payload.path}"[:155],
                message=f"[{current_user.email}] {payload.error_type}: {payload.message}"[:500],
                link_url="/superadmin?tab=plans",
                payload={"source": "FRONTEND", "path": payload.path, "user_email": current_user.email},
            )
        )
    await db.commit()
    return {"status": "recorded"}
