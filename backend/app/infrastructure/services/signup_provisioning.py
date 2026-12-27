from __future__ import annotations

from datetime import datetime, timedelta, timezone
import logging
import re
from typing import Any, Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.billing import TERMS_OF_SERVICE_VERSION, infer_renewal_days
from app.core.email import send_welcome_credentials_email
from app.core.password_policy import (
    PRIVACY_POLICY_VERSION,
    generate_temp_password,
    record_password_history,
)
from app.core.permissions import INDUSTRY_PRESETS, merge_modules, merge_permissions
from app.core.security import get_password_hash
from app.core.subdomains import ROOT_DOMAIN
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.saas_platform import (
    Notification,
    SaasBillingEvent,
    SaasPlan,
    SaasSignupIntent,
)
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal

_logger = logging.getLogger("360partes.signup_provisioning")


async def _load_support_and_wompi_settings(db: AsyncSession) -> dict[str, str]:
    rows = (
        await db.execute(
            select(SystemSetting).where(
                SystemSetting.key.in_(["saas_wompi_url", "saas_whatsapp"])
            )
        )
    ).scalars().all()
    return {r.key: (r.value or "").strip() for r in rows}


async def complete_signup_intent(
    db: AsyncSession,
    intent: SaasSignupIntent,
    *,
    wompi_tx_id: str,
    amount_cop: int,
    raw_payload: Optional[dict[str, Any]] = None,
    existing_billing_event: Optional[SaasBillingEvent] = None,
) -> dict[str, Any]:
    """
    Aprovisiona atómicamente Owner + TenantConfig + Sede inicial al confirmarse un pago Wompi
    aprobado para una solicitud de registro (`SaasSignupIntent`) y envía las credenciales por correo.
    Es idempotente: si el intent ya fue completado, retorna su estado actual sin duplicar nada.
    """
    if intent.status == "COMPLETED" and intent.owner_id:
        return {
            "status": "already_completed",
            "owner_id": str(intent.owner_id),
            "intent_id": str(intent.id),
            "email_sent": bool(intent.email_sent),
        }

    now = datetime.now(timezone.utc)
    normalized_email = (intent.email or "").strip().lower()

    # Verificar si ya existe un usuario con ese correo (evitar colisión por carrera)
    existing_user = (
        await db.execute(select(User).where(func.lower(User.email) == normalized_email))
    ).scalar_one_or_none()
    if existing_user:
        intent.status = "COMPLETED"
        intent.owner_id = existing_user.id
        intent.wompi_tx_id = wompi_tx_id
        intent.completed_at = now
        await db.commit()
        return {
            "status": "already_completed",
            "owner_id": str(existing_user.id),
            "intent_id": str(intent.id),
            "email_sent": bool(intent.email_sent),
        }

    plan: Optional[SaasPlan] = None
    if intent.plan_id:
        plan = await db.get(SaasPlan, intent.plan_id)
    if plan is None:
        plan = (
            await db.execute(
                select(SaasPlan).where(func.upper(SaasPlan.code) == (intent.plan_code or "").upper())
            )
        ).scalar_one_or_none()

    # Asegurar slug único por si alguien más lo tomó mientras se completaba el pago
    final_slug = (intent.slug or "negocio").strip().lower()
    dup_slug = (
        await db.execute(select(TenantConfig.id).where(TenantConfig.slug == final_slug))
    ).scalar_one_or_none()
    if dup_slug:
        final_slug = f"{final_slug[:42]}-{str(intent.id)[:4]}"
        intent.slug = final_slug

    settings_map = await _load_support_and_wompi_settings(db)
    fallback_wompi = settings_map.get("saas_wompi_url", "")
    support_whatsapp = settings_map.get("saas_whatsapp") or "573103690094"

    temp_password = generate_temp_password(14)
    pwd_hash = get_password_hash(temp_password)

    owner = User(
        email=normalized_email,
        hashed_password=pwd_hash,
        first_name=(intent.first_name or "").strip(),
        last_name=(intent.last_name or "").strip(),
        phone=(intent.phone or "").strip(),
        is_active=True,
        global_role=UserRoleGlobal.USER,
        must_change_password=True,
        privacy_policy_accepted_at=now,
        privacy_policy_version=f"{PRIVACY_POLICY_VERSION}|TOS:{TERMS_OF_SERVICE_VERSION}",
    )
    db.add(owner)
    await db.flush()
    await record_password_history(db, owner.id, pwd_hash)

    industry_key = (intent.industry_type or "REPUESTOS").strip().upper()
    ind_preset = next((i for i in INDUSTRY_PRESETS if i["key"] == industry_key), None)
    if not ind_preset:
        industry_key = "GENERAL"
        ind_preset = next((i for i in INDUSTRY_PRESETS if i["key"] == "GENERAL"), {})

    custom_b = intent.branding_customization if isinstance(intent.branding_customization, dict) else {}
    raw_primary = custom_b.get("primary_color") or intent.primary_color or "#1D4ED8"
    color_clean = str(raw_primary).strip()
    if not re.match(r"^#[0-9a-fA-F]{6}$", color_clean):
        color_clean = "#1D4ED8"

    def _pick_hex(key: str, default: str) -> str:
        val = str(custom_b.get(key) or "").strip()
        return val if re.match(r"^#[0-9a-fA-F]{6}$", val) else default

    custom_subtitle = str(custom_b.get("brand_subtitle") or "").strip()
    resolved_subtitle = (
        custom_subtitle
        or (f"Gestión comercial · {intent.city.strip()}" if intent.city and intent.city.strip() else "Gestión comercial en la nube")
    )
    resolved_logo = str(custom_b.get("logo_url") or "").strip() or None
    login_cfg: dict[str, Any] = {
        "layout": custom_b.get("login_layout") if custom_b.get("login_layout") in ("split", "split_reversed", "centered") else "split",
        "theme": custom_b.get("login_theme") if custom_b.get("login_theme") in ("light", "dark", "brand") else "light",
    }
    if custom_b.get("login_headline"):
        login_cfg["headline"] = str(custom_b["login_headline"]).strip()[:160]

    plan_mods = plan.enabled_modules if (plan and isinstance(plan.enabled_modules, dict)) else {}
    plan_perms = plan.permissions_matrix if (plan and isinstance(plan.permissions_matrix, dict)) else {}
    monthly_price = int(float(plan.monthly_price or 0)) if plan else int(intent.expected_amount_cop or 0)
    payment_url = ((plan.payment_url or "").strip() if plan else "") or fallback_wompi or None

    days_granted = infer_renewal_days(
        amount_cop=int(amount_cop or 0),
        monthly_price_cop=monthly_price,
        explicit_days=365 if intent.billing_cycle == "ANNUAL" else 30,
        billing_cycle=intent.billing_cycle or "MONTHLY",
    )
    plan_expires_at = now + timedelta(days=days_granted)

    ai_limit = int(plan.ai_monthly_limit or 0) if plan else 0
    ai_enabled = bool(plan_mods.get("ai_copilot")) and ai_limit > 0

    cfg = TenantConfig(
        owner_id=owner.id,
        slug=final_slug,
        plan_id=plan.id if plan else None,
        billing_model="SAAS_SUBSCRIPTION",
        billing_cycle=intent.billing_cycle or "MONTHLY",
        plan_status="active",
        plan_expires_at=plan_expires_at,
        plan_grace_days=5,
        plan_monthly_price=monthly_price,
        billing_payment_url=payment_url,
        billing_notes=f"Alta autoservicio pagada Wompi ({wompi_tx_id}) · {intent.plan_name} ({intent.billing_cycle})",
        brand_name=(intent.brand_name or "Mi Negocio").strip(),
        brand_subtitle=resolved_subtitle,
        logo_url=resolved_logo,
        primary_color=color_clean,
        accent_color=_pick_hex("accent_color", ind_preset.get("accent_color", "#D97706")),
        sidebar_color=_pick_hex("sidebar_color", ind_preset.get("sidebar_color", "#111827")),
        background_color=_pick_hex("background_color", "#F4F5F7"),
        surface_color=_pick_hex("surface_color", "#FFFFFF"),
        dark_background_color=_pick_hex("dark_background_color", "#0B0F17"),
        dark_surface_color=_pick_hex("dark_surface_color", "#131A26"),
        theme_mode=custom_b.get("theme_mode") if custom_b.get("theme_mode") in ("system", "light", "dark") else "system",
        font_family=custom_b.get("font_family") if custom_b.get("font_family") in ("albert", "inter", "jakarta", "dm", "ibm", "outfit", "space", "lora") else "albert",
        sidebar_icon_style=custom_b.get("sidebar_icon_style") if custom_b.get("sidebar_icon_style") in ("minimal", "filled", "badges", "stickers") else "filled",
        border_radius=custom_b.get("border_radius") if custom_b.get("border_radius") in ("sharp", "md", "rounded") else "md",
        login_config=login_cfg,
        industry_type=industry_key,
        item_label_singular=str(custom_b.get("item_label_singular") or "").strip() or ind_preset.get("item_label_singular", "Producto"),
        item_label_plural=str(custom_b.get("item_label_plural") or "").strip() or ind_preset.get("item_label_plural", "Productos"),
        business_label_singular=ind_preset.get("business_label_singular", "Sede"),
        business_label_plural=ind_preset.get("business_label_plural", "Sedes"),
        enabled_modules=merge_modules(plan_mods),
        permissions_matrix=merge_permissions(plan_perms),
        max_businesses=plan.max_businesses if (plan and plan.max_businesses and plan.max_businesses > 0) else None,
        max_staff=plan.max_staff if (plan and plan.max_staff and plan.max_staff > 0) else None,
        ai_subscription_status="active" if ai_enabled else "inactive",
        ai_subscription_expires_at=plan_expires_at if ai_enabled else None,
        ai_monthly_message_limit=ai_limit if ai_enabled else 0,
    )
    db.add(cfg)

    biz = Business(
        name=(intent.initial_business_name or "Sede Principal").strip(),
        currency=(intent.currency or "COP").strip().upper()[:8],
        formatted_address=intent.city.strip() if intent.city and intent.city.strip() else None,
        is_active=True,
    )
    db.add(biz)
    await db.flush()
    db.add(BusinessUser(user_id=owner.id, business_id=biz.id, role=BusinessRole.OWNER))

    if existing_billing_event is not None:
        existing_billing_event.owner_id = owner.id
        existing_billing_event.status = "APPLIED"
        existing_billing_event.days_added = days_granted
        existing_billing_event.new_expires_at = plan_expires_at
        existing_billing_event.notes = f"Alta autoservicio Wompi ({wompi_tx_id}) · +{days_granted} días"
    else:
        dup_ev = (
            await db.execute(
                select(SaasBillingEvent).where(SaasBillingEvent.external_tx_id == wompi_tx_id)
            )
        ).scalar_one_or_none()
        if dup_ev:
            dup_ev.owner_id = owner.id
            dup_ev.status = "APPLIED"
            dup_ev.days_added = days_granted
            dup_ev.new_expires_at = plan_expires_at
        else:
            db.add(
                SaasBillingEvent(
                    owner_id=owner.id,
                    provider="WOMPI",
                    external_tx_id=wompi_tx_id,
                    reference=intent.reference,
                    payer_email=normalized_email,
                    scope="CORE",
                    days_added=days_granted,
                    amount_cop=int(amount_cop or 0),
                    status="APPLIED",
                    new_expires_at=plan_expires_at,
                    notes=f"Alta autoservicio pagada Wompi ({wompi_tx_id}) · +{days_granted} días",
                    raw_payload=raw_payload or {},
                )
            )

    db.add(
        Notification(
            user_id=owner.id,
            business_id=biz.id,
            category="BILLING",
            severity="success",
            title=f"¡Suscripción activa · Bienvenido a 360PARTES!",
            message=(
                f"Recibimos tu pago de ${int(amount_cop or 0):,} COP. Tu plan {intent.plan_name} "
                f"quedó activo por {days_granted} días hasta el {plan_expires_at.strftime('%Y-%m-%d')}."
            ),
            link_url="/mi-plan",
        )
    )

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
                title=f"Nueva suscripción pagada · {cfg.brand_name}",
                message=(
                    f"{owner.first_name} {owner.last_name} ({normalized_email} · {owner.phone}) "
                    f"pagó ${int(amount_cop or 0):,} COP por {intent.plan_name} ({intent.billing_cycle}) "
                    f"y se activó automáticamente en {final_slug}.{ROOT_DOMAIN}."
                ),
                link_url="/superadmin",
                payload={
                    "owner_id": str(owner.id),
                    "wompi_tx_id": wompi_tx_id,
                    "amount_cop": int(amount_cop or 0),
                    "slug": final_slug,
                },
            )
        )

    intent.status = "COMPLETED"
    intent.owner_id = owner.id
    intent.wompi_tx_id = wompi_tx_id
    intent.completed_at = now
    await db.commit()

    access_url = f"https://{final_slug}.{ROOT_DOMAIN}/login"
    mail_res = await send_welcome_credentials_email(
        to_email=normalized_email,
        owner_name=f"{owner.first_name} {owner.last_name}".strip(),
        brand_name=cfg.brand_name,
        plan_name=intent.plan_name,
        access_url=access_url,
        temporary_password=temp_password,
        plan_status_label=f"Suscripción Activa (pago Wompi confirmado · {days_granted} días)",
        expires_label=plan_expires_at.strftime("%Y-%m-%d"),
        support_whatsapp=support_whatsapp,
        primary_color=color_clean,
        logo_url=resolved_logo,
    )

    intent.email_sent = bool(mail_res.get("sent"))
    await db.commit()

    _logger.info(
        "Signup intent completed via Wompi: intent=%s email=%s slug=%s tx=%s email_sent=%s",
        intent.id,
        normalized_email,
        final_slug,
        wompi_tx_id,
        intent.email_sent,
    )

    return {
        "status": "completed",
        "owner_id": str(owner.id),
        "intent_id": str(intent.id),
        "slug": final_slug,
        "access_url": access_url,
        "email_sent": bool(intent.email_sent),
        "days_granted": days_granted,
        "expires_at": plan_expires_at.isoformat(),
    }
