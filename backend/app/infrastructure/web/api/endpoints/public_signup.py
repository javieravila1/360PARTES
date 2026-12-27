from __future__ import annotations

from datetime import datetime, timedelta, timezone
import logging
import re
from typing import Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.billing import TERMS_OF_SERVICE_VERSION, infer_renewal_days
from app.core.database import get_db
from app.core.email import send_welcome_credentials_email
from app.core.password_policy import (
    PRIVACY_POLICY_VERSION,
    generate_temp_password,
    record_password_history,
)
from app.core.permissions import (
    INDUSTRY_PRESETS,
    MODULES_CATALOG,
    merge_modules,
    merge_permissions,
)
from app.core.rate_limit import check_rate_limit
from app.core.security import get_password_hash
from app.core.subdomains import (
    RESERVED_SUBDOMAINS,
    normalize_tenant_slug as _normalize_slug,
    validate_tenant_slug as _validate_slug_syntax,
)
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.saas_platform import (
    Notification,
    SaasBillingEvent,
    SaasPlan,
)
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal

router = APIRouter()
_logger = logging.getLogger("360partes.public_signup")

SELF_SERVE_TRIAL_DAYS = 14
ANNUAL_MONTHS_CHARGED = 10  # 2 meses gratis pagando anual
ROOT_PUBLIC_DOMAIN = "360partes.cloud"

_MODULE_LABEL_MAP: dict[str, str] = {
    m["key"]: m["label"] for m in MODULES_CATALOG
}


def _client_ip(request: Request) -> str:
    return (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-real-ip")
        or (request.client.host if request.client else "unknown")
    )


async def _load_platform_billing_settings(db: AsyncSession) -> dict[str, str]:
    rows = (
        await db.execute(
            select(SystemSetting).where(
                SystemSetting.key.in_(
                    ["saas_wompi_url", "saas_whatsapp", "saas_bre_b_key", "saas_bank_instructions"]
                )
            )
        )
    ).scalars().all()
    return {r.key: (r.value or "").strip() for r in rows}


def _serialize_public_plan(plan: SaasPlan, fallback_wompi_url: str) -> dict[str, Any]:
    monthly = int(float(plan.monthly_price or 0))
    annual = monthly * ANNUAL_MONTHS_CHARGED
    enabled_mods = plan.enabled_modules if isinstance(plan.enabled_modules, dict) else {}
    mod_keys = [k for k, v in enabled_mods.items() if bool(v)]
    mod_labels = [_MODULE_LABEL_MAP.get(k, k) for k in mod_keys]
    return {
        "id": str(plan.id),
        "code": plan.code,
        "name": plan.name,
        "description": plan.description or "",
        "monthly_price": monthly,
        "annual_price": annual,
        "currency": plan.currency or "COP",
        "max_businesses": plan.max_businesses,
        "max_staff": plan.max_staff,
        "max_products": plan.max_products,
        "ai_monthly_limit": plan.ai_monthly_limit or 0,
        "payment_url": (plan.payment_url or "").strip() or fallback_wompi_url or None,
        "module_keys": mod_keys,
        "module_labels": mod_labels,
    }


@router.get("/plans")
async def list_public_signup_plans(
    db: AsyncSession = Depends(get_db),
):
    """Catálogo público de planes SaaS activos, industrias y opciones de suscripción."""
    settings_map = await _load_platform_billing_settings(db)
    fallback_wompi = settings_map.get("saas_wompi_url", "")
    plans = (
        await db.execute(
            select(SaasPlan)
            .where(SaasPlan.is_active == True)
            .order_by(SaasPlan.monthly_price.asc(), SaasPlan.name.asc())
        )
    ).scalars().all()

    return {
        "trial_days": SELF_SERVE_TRIAL_DAYS,
        "annual_months_charged": ANNUAL_MONTHS_CHARGED,
        "wompi_url": fallback_wompi or None,
        "support_whatsapp": settings_map.get("saas_whatsapp") or "573103690094",
        "root_domain": ROOT_PUBLIC_DOMAIN,
        "plans": [_serialize_public_plan(p, fallback_wompi) for p in plans],
        "industries": [
            {
                "key": ind["key"],
                "label": ind["label"],
                "primary_color": ind.get("primary_color", "#1D4ED8"),
                "item_singular": ind.get("item_label_singular", "Producto"),
                "item_plural": ind.get("item_label_plural", "Productos"),
                "business_singular": ind.get("business_label_singular", "Sede"),
                "business_plural": ind.get("business_label_plural", "Sedes"),
            }
            for ind in INDUSTRY_PRESETS
        ],
    }


@router.get("/check-slug")
async def check_public_slug_availability(
    request: Request,
    slug: str = Query(..., min_length=2, max_length=60),
    db: AsyncSession = Depends(get_db),
):
    """Verifica en tiempo real si un subdominio <slug>.360partes.cloud está disponible."""
    ip = _client_ip(request)
    allowed, retry = check_rate_limit("public_check_slug", ip, max_requests=40, window_seconds=60)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Demasiadas consultas de subdominio. Espera unos segundos.",
            headers={"Retry-After": str(retry)},
        )

    clean = _normalize_slug(slug)
    err = _validate_slug_syntax(clean)
    if err:
        return {"slug": clean, "available": False, "reason": err}

    exists = (
        await db.execute(select(TenantConfig.id).where(TenantConfig.slug == clean))
    ).scalar_one_or_none()
    if exists:
        return {
            "slug": clean,
            "available": False,
            "reason": f"El subdominio '{clean}.{ROOT_PUBLIC_DOMAIN}' ya está en uso.",
        }

    return {
        "slug": clean,
        "available": True,
        "url": f"https://{clean}.{ROOT_PUBLIC_DOMAIN}",
    }


class SelfServeRegisterPayload(BaseModel):
    plan_code: str = Field(..., min_length=2, max_length=40)
    billing_cycle: str = Field(default="MONTHLY", pattern="^(MONTHLY|ANNUAL)$")
    first_name: str = Field(..., min_length=2, max_length=80)
    last_name: str = Field(..., min_length=2, max_length=80)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30)
    brand_name: str = Field(..., min_length=2, max_length=120)
    initial_business_name: str = Field(..., min_length=2, max_length=120)
    slug: str = Field(..., min_length=3, max_length=50)
    industry_type: str = Field(default="REPUESTOS", max_length=40)
    currency: str = Field(default="COP", max_length=8)
    city: Optional[str] = Field(default=None, max_length=100)
    primary_color: Optional[str] = Field(default="#1D4ED8", max_length=20)
    wompi_reference: Optional[str] = Field(default=None, max_length=120)
    accept_terms: bool = False
    accept_privacy: bool = False


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def self_serve_register_owner(
    payload: SelfServeRegisterPayload,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Registro autoservicio completo para nuevos dueños:
    1) Valida plan activo, correo único, subdominio disponible y términos aceptados.
    2) Crea cuenta Owner + TenantConfig con los módulos/límites del plan + Sede inicial.
    3) Concilia automáticamente si ya existe un pago Wompi aprobado en las últimas 48h con ese correo/ref;
       de lo contrario otorga acceso inmediato en prueba gratuita (14 días).
    4) Genera contraseña temporal segura y la envía al correo registrado.
    """
    ip = _client_ip(request)
    normalized_email = payload.email.strip().lower()

    allowed_ip, retry_ip = check_rate_limit("self_serve_register_ip", ip, max_requests=5, window_seconds=3600)
    if not allowed_ip:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Has realizado demasiados intentos de registro desde esta red. Intenta más tarde.",
            headers={"Retry-After": str(retry_ip)},
        )
    allowed_mail, retry_mail = check_rate_limit("self_serve_register_email", normalized_email, max_requests=3, window_seconds=3600)
    if not allowed_mail:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Ya se intentó registrar este correo recientemente. Revisa tu bandeja o intenta más tarde.",
            headers={"Retry-After": str(retry_mail)},
        )

    if not payload.accept_terms or not payload.accept_privacy:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes aceptar los Términos de Servicio SaaS y la Política de Tratamiento de Datos (Ley 1581).",
        )

    plan = (
        await db.execute(
            select(SaasPlan).where(
                func.upper(SaasPlan.code) == payload.plan_code.strip().upper(),
                SaasPlan.is_active == True,
            )
        )
    ).scalar_one_or_none()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El plan seleccionado no está disponible. Elige un plan activo.",
        )

    clean_slug = _normalize_slug(payload.slug)
    slug_err = _validate_slug_syntax(clean_slug)
    if slug_err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=slug_err)

    dup_email = (
        await db.execute(select(User.id).where(func.lower(User.email) == normalized_email))
    ).scalar_one_or_none()
    if dup_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta registrada con ese correo electrónico. Inicia sesión o recupera tu contraseña.",
        )

    dup_slug = (
        await db.execute(select(TenantConfig.id).where(TenantConfig.slug == clean_slug))
    ).scalar_one_or_none()
    if dup_slug:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"El subdominio '{clean_slug}.{ROOT_PUBLIC_DOMAIN}' ya fue tomado. Elige otro.",
        )

    settings_map = await _load_platform_billing_settings(db)
    fallback_wompi = settings_map.get("saas_wompi_url", "")
    support_whatsapp = settings_map.get("saas_whatsapp") or "573103690094"

    now = datetime.now(timezone.utc)
    temp_password = generate_temp_password(14)
    pwd_hash = get_password_hash(temp_password)

    owner = User(
        email=normalized_email,
        hashed_password=pwd_hash,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        phone=payload.phone.strip(),
        is_active=True,
        global_role=UserRoleGlobal.USER,
        must_change_password=True,
        privacy_policy_accepted_at=now,
        privacy_policy_version=f"{PRIVACY_POLICY_VERSION}|TOS:{TERMS_OF_SERVICE_VERSION}",
    )
    db.add(owner)
    await db.flush()
    await record_password_history(db, owner.id, pwd_hash)

    # Resolver terminología según industria elegida
    industry_key = (payload.industry_type or "REPUESTOS").strip().upper()
    ind_preset = next((i for i in INDUSTRY_PRESETS if i["key"] == industry_key), None)
    if not ind_preset:
        industry_key = "GENERAL"
        ind_preset = next((i for i in INDUSTRY_PRESETS if i["key"] == "GENERAL"), {})

    color_clean = (payload.primary_color or "#1D4ED8").strip()
    if not re.match(r"^#[0-9a-fA-F]{6}$", color_clean):
        color_clean = "#1D4ED8"

    plan_mods = plan.enabled_modules if isinstance(plan.enabled_modules, dict) else {}
    plan_perms = plan.permissions_matrix if isinstance(plan.permissions_matrix, dict) else {}
    monthly_price = int(float(plan.monthly_price or 0))
    payment_url = (plan.payment_url or "").strip() or fallback_wompi or None

    # Buscar si ya llegó un pago Wompi aprobado sin asignar en las últimas 48h para este correo/referencia
    cutoff = now - timedelta(hours=48)
    unmatched_evt = None
    wompi_ref_clean = (payload.wompi_reference or "").strip()
    if wompi_ref_clean:
        unmatched_evt = (
            await db.execute(
                select(SaasBillingEvent)
                .where(
                    SaasBillingEvent.status == "UNMATCHED",
                    SaasBillingEvent.created_at >= cutoff,
                    (SaasBillingEvent.external_tx_id == wompi_ref_clean)
                    | (SaasBillingEvent.reference == wompi_ref_clean),
                )
                .order_by(SaasBillingEvent.created_at.desc())
            )
        ).scalars().first()

    if unmatched_evt is None:
        unmatched_evt = (
            await db.execute(
                select(SaasBillingEvent)
                .where(
                    SaasBillingEvent.status == "UNMATCHED",
                    func.lower(SaasBillingEvent.payer_email) == normalized_email,
                    SaasBillingEvent.created_at >= cutoff,
                )
                .order_by(SaasBillingEvent.created_at.desc())
            )
        ).scalars().first()

    if unmatched_evt is not None:
        days_granted = infer_renewal_days(
            amount_cop=int(unmatched_evt.amount_cop or 0),
            monthly_price_cop=monthly_price,
            explicit_days=None,
            billing_cycle=payload.billing_cycle,
        )
        plan_status = "active"
        plan_expires_at = now + timedelta(days=days_granted)
        status_label = f"Suscripción Activa (pago Wompi confirmado · {days_granted} días)"
        unmatched_evt.owner_id = owner.id
        unmatched_evt.status = "APPLIED"
        unmatched_evt.days_added = days_granted
        unmatched_evt.new_expires_at = plan_expires_at
        unmatched_evt.notes = f"Conciliado automáticamente durante registro autoservicio de {normalized_email}."
    else:
        plan_status = "trial"
        plan_expires_at = now + timedelta(days=SELF_SERVE_TRIAL_DAYS)
        status_label = f"Prueba Gratuita Activa ({SELF_SERVE_TRIAL_DAYS} días sin compromiso)"

    ai_limit = int(plan.ai_monthly_limit or 0)
    ai_enabled = bool(plan_mods.get("ai_copilot")) and ai_limit > 0

    cfg = TenantConfig(
        owner_id=owner.id,
        slug=clean_slug,
        plan_id=plan.id,
        billing_model="SAAS_SUBSCRIPTION",
        billing_cycle=payload.billing_cycle,
        plan_status=plan_status,
        plan_expires_at=plan_expires_at,
        plan_grace_days=5,
        plan_monthly_price=monthly_price,
        billing_payment_url=payment_url,
        billing_notes=(
            f"Registro autoservicio · Plan {plan.name} ({payload.billing_cycle})"
            + (f" · Ref Wompi: {wompi_ref_clean}" if wompi_ref_clean else "")
        ),
        brand_name=payload.brand_name.strip(),
        brand_subtitle=f"Gestión comercial · {payload.city.strip()}" if payload.city and payload.city.strip() else "Gestión comercial en la nube",
        primary_color=color_clean,
        industry_type=industry_key,
        item_label_singular=ind_preset.get("item_label_singular", "Producto"),
        item_label_plural=ind_preset.get("item_label_plural", "Productos"),
        business_label_singular=ind_preset.get("business_label_singular", "Sede"),
        business_label_plural=ind_preset.get("business_label_plural", "Sedes"),
        enabled_modules=merge_modules(plan_mods),
        permissions_matrix=merge_permissions(plan_perms),
        max_businesses=plan.max_businesses if plan.max_businesses and plan.max_businesses > 0 else None,
        max_staff=plan.max_staff if plan.max_staff and plan.max_staff > 0 else None,
        ai_subscription_status="active" if (ai_enabled and plan_status == "active") else ("trial" if ai_enabled else "inactive"),
        ai_subscription_expires_at=plan_expires_at if ai_enabled else None,
        ai_monthly_message_limit=ai_limit if ai_enabled else 0,
    )
    db.add(cfg)

    biz = Business(
        name=payload.initial_business_name.strip(),
        currency=(payload.currency or plan.currency or "COP").strip().upper()[:8],
        formatted_address=payload.city.strip() if payload.city and payload.city.strip() else None,
        is_active=True,
    )
    db.add(biz)
    await db.flush()
    db.add(BusinessUser(user_id=owner.id, business_id=biz.id, role=BusinessRole.OWNER))

    # Notificación de bienvenida al dueño
    db.add(
        Notification(
            user_id=owner.id,
            business_id=biz.id,
            category="SYSTEM",
            severity="success",
            title=f"¡Bienvenido a 360PARTES, {owner.first_name}!",
            message=(
                f"Tu espacio '{cfg.brand_name}' ({clean_slug}.{ROOT_PUBLIC_DOMAIN}) fue creado con el {plan.name}. "
                "Ya puedes cargar tus productos, personalizar tu marca o conectar tu facturación."
            ),
            link_url="/mi-plan",
        )
    )

    # Notificar en tiempo real a todos los SuperAdmins
    superadmins = (
        await db.execute(
            select(User.id).where(User.global_role == UserRoleGlobal.SUPERADMIN, User.is_active == True)
        )
    ).scalars().all()
    for sa_id in superadmins:
        db.add(
            Notification(
                user_id=sa_id,
                category="BILLING",
                severity="success",
                title=f"Nuevo registro autoservicio · {cfg.brand_name}",
                message=(
                    f"{owner.first_name} {owner.last_name} ({normalized_email} · {owner.phone}) "
                    f"se registró en {plan.name} ({payload.billing_cycle}) — estado: {plan_status.upper()} — "
                    f"subdominio: {clean_slug}.{ROOT_PUBLIC_DOMAIN}."
                ),
                link_url="/superadmin",
                payload={
                    "owner_id": str(owner.id),
                    "plan_code": plan.code,
                    "plan_status": plan_status,
                    "slug": clean_slug,
                },
            )
        )

    await db.commit()

    access_url = f"https://{clean_slug}.{ROOT_PUBLIC_DOMAIN}/login"
    expires_label = plan_expires_at.strftime("%Y-%m-%d")

    mail_res = await send_welcome_credentials_email(
        to_email=normalized_email,
        owner_name=f"{owner.first_name} {owner.last_name}".strip(),
        brand_name=cfg.brand_name,
        plan_name=plan.name,
        access_url=access_url,
        temporary_password=temp_password,
        plan_status_label=status_label,
        expires_label=expires_label,
        support_whatsapp=support_whatsapp,
        primary_color=color_clean,
    )

    _logger.info(
        "Self-serve owner registered: email=%s slug=%s plan=%s status=%s email_sent=%s",
        normalized_email,
        clean_slug,
        plan.code,
        plan_status,
        mail_res.get("sent"),
    )

    return {
        "ok": True,
        "owner_id": str(owner.id),
        "email": normalized_email,
        "brand_name": cfg.brand_name,
        "slug": clean_slug,
        "access_url": access_url,
        "plan_code": plan.code,
        "plan_name": plan.name,
        "billing_cycle": payload.billing_cycle,
        "plan_status": plan_status,
        "plan_expires_at": plan_expires_at.isoformat(),
        "payment_url": payment_url,
        "email_sent": bool(mail_res.get("sent")),
        "support_whatsapp": support_whatsapp,
        "message": (
            "¡Cuenta creada con éxito! Hemos enviado tus credenciales de acceso a tu correo electrónico."
            if mail_res.get("sent")
            else "Cuenta creada con éxito. No pudimos enviar el correo automáticamente; contáctanos por WhatsApp para recibir tu clave temporal."
        ),
    }
