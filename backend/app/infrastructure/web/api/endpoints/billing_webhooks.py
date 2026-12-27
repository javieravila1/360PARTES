from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.billing import (
    ADDON_MODULE_LABELS,
    _ensure_utc,
    infer_renewal_days,
    parse_saas_reference,
    verify_wompi_event_signature,
)
from app.core.database import get_db
from app.core.secrets import decrypt_secret
from app.infrastructure.database.models.saas_platform import (
    Notification,
    SaasBillingEvent,
    SaasSignupIntent,
)
from app.infrastructure.services.signup_provisioning import complete_signup_intent
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal

router = APIRouter()


async def _get_wompi_events_secret(db: AsyncSession) -> str:
    row = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key == "saas_wompi_events_secret")
        )
    ).scalar_one_or_none()
    if not row or not row.value:
        return ""
    return decrypt_secret(row.value) or ""


@router.post("/webhooks/wompi")
async def wompi_saas_subscription_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Webhook oficial de Wompi Colombia para renovar automáticamente suscripciones SaaS
    o Add-ons de 360PARTES al aprobarse un pago (tanto con link fijo como con referencia).
    """
    try:
        payload: Dict[str, Any] = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Payload JSON inválido.")

    events_secret = await _get_wompi_events_secret(db)
    if not events_secret:
        raise HTTPException(
            status_code=400,
            detail="El secreto de eventos de Wompi SaaS aún no está configurado en SuperAdmin > Planes SaaS.",
        )

    header_checksum = request.headers.get("x-event-checksum") or request.headers.get("X-Event-Checksum")
    if not verify_wompi_event_signature(payload, events_secret, header_checksum=header_checksum):
        raise HTTPException(status_code=401, detail="Firma criptográfica de evento Wompi inválida.")

    event_type = str(payload.get("event") or "").strip().lower()
    data = payload.get("data") if isinstance(payload.get("data"), dict) else {}
    tx = data.get("transaction") if isinstance(data.get("transaction"), dict) else {}

    tx_id = str(tx.get("id") or "").strip()
    tx_status = str(tx.get("status") or "").strip().upper()
    tx_reference = str(tx.get("reference") or "").strip()
    payer_email = str(tx.get("customer_email") or "").strip().lower()
    amount_in_cents = int(tx.get("amount_in_cents") or 0)
    amount_cop = amount_in_cents // 100

    # Solo procesamos transacciones aprobadas; otros estados devuelven 200 para evitar reintentos infinitos
    if event_type != "transaction.updated" or tx_status != "APPROVED":
        return {
            "status": "ignored",
            "reason": f"event={event_type}, tx_status={tx_status}",
        }

    if not tx_id:
        raise HTTPException(status_code=400, detail="Transacción Wompi sin ID.")

    # Idempotencia estricta: un reintento de Wompi nunca renueva dos veces
    existing_evt = (
        await db.execute(
            select(SaasBillingEvent).where(SaasBillingEvent.external_tx_id == tx_id)
        )
    ).scalar_one_or_none()
    if existing_evt:
        return {
            "status": "already_processed",
            "event_id": str(existing_evt.id),
            "event_status": existing_evt.status,
        }

    # 0. Verificar si el pago corresponde a una solicitud de registro autoservicio (SaasSignupIntent)
    signup_intent: Optional[SaasSignupIntent] = None
    now_utc = datetime.now(timezone.utc)
    if tx_reference and tx_reference.upper().startswith("SIGNUP:"):
        signup_intent = (
            await db.execute(
                select(SaasSignupIntent).where(
                    SaasSignupIntent.reference == tx_reference,
                    SaasSignupIntent.status == "PENDING_PAYMENT",
                )
            )
        ).scalar_one_or_none()

    if signup_intent is None and payer_email:
        # Solo asociar por correo si aún no existe un dueño registrado con ese correo
        existing_owner_check = (
            await db.execute(
                select(User.id).where(
                    func.lower(User.email) == payer_email,
                    User.global_role != UserRoleGlobal.SUPERADMIN,
                )
            )
        ).scalar_one_or_none()
        if existing_owner_check is None:
            candidate = (
                await db.execute(
                    select(SaasSignupIntent)
                    .where(
                        SaasSignupIntent.status == "PENDING_PAYMENT",
                        func.lower(SaasSignupIntent.email) == payer_email,
                        SaasSignupIntent.expires_at >= now_utc,
                    )
                    .order_by(SaasSignupIntent.created_at.desc())
                )
            ).scalars().first()
            if candidate and amount_cop >= int(candidate.expected_amount_cop * 0.95):
                signup_intent = candidate

    if signup_intent is not None:
        result = await complete_signup_intent(
            db,
            signup_intent,
            wompi_tx_id=tx_id,
            amount_cop=amount_cop,
            raw_payload=tx,
        )
        return {"status": "signup_completed", **result}

    # 1. Identificar dueño: primero por referencia estructurada SAAS:<uuid>:<scope>:<days>, luego por correo
    parsed_ref = parse_saas_reference(tx_reference)
    owner: Optional[User] = None
    if parsed_ref.get("owner_id"):
        try:
            owner_uuid = uuid.UUID(parsed_ref["owner_id"])
            owner = (
                await db.execute(select(User).where(User.id == owner_uuid))
            ).scalar_one_or_none()
        except ValueError:
            owner = None

    if owner is None and payer_email:
        owner = (
            await db.execute(
                select(User).where(
                    func.lower(User.email) == payer_email,
                    User.global_role != UserRoleGlobal.SUPERADMIN,
                )
            )
        ).scalar_one_or_none()

    # Listar superadmins para avisarles del pago recibido
    superadmins = (
        await db.execute(
            select(User).where(User.global_role == UserRoleGlobal.SUPERADMIN, User.is_active == True)
        )
    ).scalars().all()

    if owner is None:
        ev = SaasBillingEvent(
            owner_id=None,
            provider="WOMPI",
            external_tx_id=tx_id,
            reference=tx_reference or None,
            payer_email=payer_email or None,
            scope=parsed_ref.get("scope") or "CORE",
            days_added=0,
            amount_cop=amount_cop,
            status="UNMATCHED",
            notes=(
                "Pago Wompi aprobado pero el correo del pagador no coincide con ningún dueño registrado. "
                "Concilia y aplica los días desde SuperAdmin > Planes SaaS."
            ),
            raw_payload=tx,
        )
        db.add(ev)
        for sa in superadmins:
            db.add(
                Notification(
                    user_id=sa.id,
                    category="BILLING",
                    severity="warning",
                    title="Pago Wompi SaaS pendiente de asignar",
                    message=(
                        f"Se recibió un pago aprobado por ${amount_cop:,} COP (correo: {payer_email or 'sin correo'}, "
                        f"ref: {tx_reference or tx_id}), pero no coincide con ningún dueño."
                    ),
                    link_url="/superadmin?tab=plans",
                    payload={"wompi_tx_id": tx_id, "amount_cop": amount_cop, "payer_email": payer_email},
                )
            )
        await db.commit()
        return {"status": "unmatched", "event_id": str(ev.id)}

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner.id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(owner_id=owner.id)
        db.add(cfg)

    is_lifetime = (cfg.billing_model or "SAAS_SUBSCRIPTION").strip().upper() == "LIFETIME_CORE"
    scope = parsed_ref.get("scope") or ("ADDONS" if is_lifetime else "CORE")
    now = datetime.now(timezone.utc)

    # Validar si un cliente LIFETIME_CORE pagó sin tener aún módulos Add-on habilitados
    enabled_mods = cfg.enabled_modules if isinstance(cfg.enabled_modules, dict) else {}
    active_addons = [
        label for key, label in ADDON_MODULE_LABELS.items() if bool(enabled_mods.get(key))
    ]
    if scope == "ADDONS" and not active_addons:
        ev = SaasBillingEvent(
            owner_id=owner.id,
            provider="WOMPI",
            external_tx_id=tx_id,
            reference=tx_reference or None,
            payer_email=payer_email or owner.email,
            scope="ADDONS",
            days_added=0,
            amount_cop=amount_cop,
            status="UNMATCHED",
            notes=(
                f"Pago aprobado por ${amount_cop:,} COP de {owner.email} (LIFETIME_CORE), "
                "pero aún no tiene módulos Add-on habilitados. Actívalos en Dueños y aplica la renovación."
            ),
            raw_payload=tx,
        )
        db.add(ev)
        for sa in superadmins:
            db.add(
                Notification(
                    user_id=sa.id,
                    category="BILLING",
                    severity="warning",
                    title=f"Pago Add-on recibido de {owner.first_name} (activar módulos)",
                    message=(
                        f"{owner.email} pagó ${amount_cop:,} COP en Wompi (tx {tx_id}). "
                        "Habilita sus nuevos módulos en Dueños y Tenants y renueva sus Add-ons."
                    ),
                    link_url="/superadmin?tab=plans",
                    payload={"wompi_tx_id": tx_id, "owner_id": str(owner.id), "amount_cop": amount_cop},
                )
            )
        await db.commit()
        return {"status": "needs_addon_activation", "event_id": str(ev.id)}

    monthly_ref_price = (
        int(cfg.addons_monthly_price or 0)
        if scope == "ADDONS"
        else int(cfg.plan_monthly_price or 0)
    )
    days_to_add = infer_renewal_days(
        amount_cop=amount_cop,
        monthly_price_cop=monthly_ref_price,
        explicit_days=parsed_ref.get("days"),
        billing_cycle=cfg.billing_cycle or "MONTHLY",
    )

    if scope == "ADDONS":
        cur_exp = _ensure_utc(cfg.addons_expires_at)
        base_dt = cur_exp if (cur_exp and cur_exp > now) else now
        new_exp = base_dt + timedelta(days=days_to_add)
        cfg.addons_status = "active"
        cfg.addons_expires_at = new_exp
        owner_title = "Pago confirmado · Módulos adicionales renovados"
        owner_msg = (
            f"Recibimos tu pago automático por ${amount_cop:,} COP. Tus módulos adicionales "
            f"({', '.join(active_addons)}) quedaron activos por {days_to_add} días hasta el {new_exp.strftime('%Y-%m-%d')}."
        )
    else:
        cur_exp = _ensure_utc(cfg.plan_expires_at)
        base_dt = cur_exp if (cur_exp and cur_exp > now) else now
        new_exp = base_dt + timedelta(days=days_to_add)
        cfg.plan_status = "active"
        cfg.plan_expires_at = new_exp
        owner_title = "Pago confirmado · Suscripción 360PARTES renovada"
        owner_msg = (
            f"Recibimos tu pago automático por ${amount_cop:,} COP. Tu suscripción SaaS "
            f"quedó renovada por {days_to_add} días hasta el {new_exp.strftime('%Y-%m-%d')}."
        )

    ev = SaasBillingEvent(
        owner_id=owner.id,
        provider="WOMPI",
        external_tx_id=tx_id,
        reference=tx_reference or None,
        payer_email=payer_email or owner.email,
        scope=scope,
        days_added=days_to_add,
        amount_cop=amount_cop,
        status="APPLIED",
        new_expires_at=new_exp,
        notes=f"Renovación automática Wompi ({tx_id}) · +{days_to_add} días",
        raw_payload=tx,
    )
    db.add(ev)

    db.add(
        Notification(
            user_id=owner.id,
            category="BILLING",
            severity="success",
            title=owner_title,
            message=owner_msg,
            link_url="/my-system",
            payload={
                "scope": scope,
                "days": days_to_add,
                "amount_cop": amount_cop,
                "wompi_tx_id": tx_id,
                "expires_at": new_exp.isoformat(),
            },
        )
    )

    for sa in superadmins:
        db.add(
            Notification(
                user_id=sa.id,
                category="BILLING",
                severity="success",
                title=f"Renovación automática Wompi · {owner.first_name} {owner.last_name}".strip(),
                message=(
                    f"{owner.email} pagó ${amount_cop:,} COP (Wompi {tx_id}). "
                    f"Se extendió {scope} +{days_to_add} días hasta el {new_exp.strftime('%Y-%m-%d')}."
                ),
                link_url="/superadmin?tab=plans",
                payload={"wompi_tx_id": tx_id, "owner_id": str(owner.id), "amount_cop": amount_cop},
            )
        )

    await db.commit()
    return {
        "status": "applied",
        "event_id": str(ev.id),
        "owner_id": str(owner.id),
        "scope": scope,
        "days_added": days_to_add,
        "new_expires_at": new_exp.isoformat(),
    }
