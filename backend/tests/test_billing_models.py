from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from app.core.billing import compute_billing_summary, is_module_blocked_by_billing


def _make_cfg(**kwargs):
    defaults = {
        "billing_model": "SAAS_SUBSCRIPTION",
        "billing_cycle": "MONTHLY",
        "plan_status": "active",
        "plan_expires_at": None,
        "plan_grace_days": 5,
        "plan_monthly_price": 149000,
        "addons_status": "inactive",
        "addons_expires_at": None,
        "addons_monthly_price": 0,
        "billing_payment_url": None,
        "billing_notes": None,
    }
    defaults.update(kwargs)
    return SimpleNamespace(**defaults)


def test_lifetime_core_never_locks_base_modules_even_when_addons_expire():
    now = datetime(2026, 12, 21, 12, 0, tzinfo=timezone.utc)
    cfg = _make_cfg(
        billing_model="LIFETIME_CORE",
        plan_status="suspended",  # Incluso si alguien tocara plan_status, core sigue perpetuo
        addons_status="active",
        addons_expires_at=now - timedelta(days=10),  # Vencido hace 10 días (> 5 días de gracia)
        plan_grace_days=5,
        addons_monthly_price=79000,
    )
    summary = compute_billing_summary(cfg, now=now)
    assert summary["is_lifetime_core"] is True
    assert summary["core_status"] == "lifetime"
    assert summary["core_locked"] is False
    assert summary["addons_status"] == "suspended"
    assert summary["addons_locked"] is True

    # Núcleo base (hasta commit 1a97bd6) NUNCA se bloquea
    assert is_module_blocked_by_billing(cfg, "pos", now=now) is False
    assert is_module_blocked_by_billing(cfg, "inventory", now=now) is False
    assert is_module_blocked_by_billing(cfg, "dashboard", now=now) is False

    # Solo módulos Add-on nuevos se suspenden al vencer
    assert is_module_blocked_by_billing(cfg, "electronic_invoicing", now=now) is True
    assert is_module_blocked_by_billing(cfg, "online_payments", now=now) is True
    assert is_module_blocked_by_billing(cfg, "accounting_bridge", now=now) is True


def test_saas_subscription_lifecycle_warning_grace_and_soft_lock():
    now = datetime(2026, 12, 21, 12, 0, tzinfo=timezone.utc)

    # 1. Activo normal (20 días restantes)
    cfg_ok = _make_cfg(plan_expires_at=now + timedelta(days=20))
    s_ok = compute_billing_summary(cfg_ok, now=now)
    assert s_ok["core_status"] == "active"
    assert s_ok["core_warning"] is False
    assert s_ok["core_locked"] is False

    # 2. Aviso 5 días antes (3 días restantes)
    cfg_warn = _make_cfg(plan_expires_at=now + timedelta(days=3))
    s_warn = compute_billing_summary(cfg_warn, now=now)
    assert s_warn["core_status"] == "expiring_soon"
    assert s_warn["core_warning"] is True
    assert s_warn["core_locked"] is False

    # 3. En período de gracia (venció hace 2 días, gracia 5 días)
    cfg_grace = _make_cfg(plan_expires_at=now - timedelta(days=2), plan_grace_days=5)
    s_grace = compute_billing_summary(cfg_grace, now=now)
    assert s_grace["core_status"] == "grace"
    assert s_grace["core_warning"] is True
    assert s_grace["core_locked"] is False
    assert s_grace["core_grace_days_left"] >= 3

    # 4. Vencido tras gracia -> bloqueo suave de todo el servicio SaaS
    cfg_locked = _make_cfg(plan_expires_at=now - timedelta(days=8), plan_grace_days=5)
    s_locked = compute_billing_summary(cfg_locked, now=now)
    assert s_locked["core_status"] == "suspended"
    assert s_locked["core_locked"] is True
    assert is_module_blocked_by_billing(cfg_locked, "pos", now=now) is True
    assert is_module_blocked_by_billing(cfg_locked, "electronic_invoicing", now=now) is True


def test_system_setting_and_notification_models_instantiate_for_billing():
    import uuid
    from app.infrastructure.database.models.system_setting import SystemSetting
    from app.infrastructure.database.models.saas_platform import Notification

    s = SystemSetting(key="saas_wompi_url", value="https://checkout.wompi.co/l/test")
    assert s.key == "saas_wompi_url"
    assert s.value == "https://checkout.wompi.co/l/test"

    n = Notification(
        user_id=uuid.uuid4(),
        category="BILLING",
        severity="info",
        title="Renovación confirmada",
        message="Activa por 30 días",
        link_url="/my-system",
        payload={"scope": "ADDONS", "days": 30},
    )
    assert n.category == "BILLING"


def test_wompi_webhook_signature_verification_and_reference_parsing():
    import hashlib
    from app.core.billing import (
        verify_wompi_event_signature,
        parse_saas_reference,
        infer_renewal_days,
    )

    secret = "prod_events_secret_360partes_test"
    ts = 1797881234
    tx_id = "12345-67890-wompi"
    tx_status = "APPROVED"
    amount_cents = 14900000  # $149.000 COP
    raw_sig = f"{tx_id}{tx_status}{amount_cents}{ts}{secret}"
    checksum = hashlib.sha256(raw_sig.encode("utf-8")).hexdigest()

    payload = {
        "event": "transaction.updated",
        "timestamp": ts,
        "data": {
            "transaction": {
                "id": tx_id,
                "status": tx_status,
                "amount_in_cents": amount_cents,
                "customer_email": "cliente@empresa.com",
            }
        },
        "signature": {
            "properties": [
                "transaction.id",
                "transaction.status",
                "transaction.amount_in_cents",
            ],
            "checksum": checksum,
        },
    }

    assert verify_wompi_event_signature(payload, secret) is True
    assert verify_wompi_event_signature(payload, "wrong_secret") is False

    # Tampered amount must fail signature verification
    tampered = {**payload, "data": {"transaction": {**payload["data"]["transaction"], "amount_in_cents": 100}}}
    assert verify_wompi_event_signature(tampered, secret) is False

    # Reference parsing
    uid = "11111111-2222-3333-4444-555555555555"
    assert parse_saas_reference(f"SAAS:{uid}:CORE:30") == {
        "owner_id": uid,
        "scope": "CORE",
        "days": 30,
    }
    assert parse_saas_reference(f"SAAS-{uid}-ADDONS-365") == {
        "owner_id": uid,
        "scope": "ADDONS",
        "days": 365,
    }
    assert parse_saas_reference("RANDOM-REF-123") == {}

    # Days inference (annual vs monthly)
    assert infer_renewal_days(149000, 149000) == 30
    assert infer_renewal_days(1490000, 149000) == 365
    assert infer_renewal_days(89000, 89000, explicit_days=90) == 90
