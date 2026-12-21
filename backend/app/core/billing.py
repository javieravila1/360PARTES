from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Optional

ADDON_MODULES = frozenset({
    "online_payments",
    "electronic_invoicing",
    "accounting_bridge",
    "geo_maps",
    "ai_copilot",
})

TERMS_OF_SERVICE_VERSION = "2026.1"
PRE_EXPIRY_WARNING_DAYS = 5


def _ensure_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _evaluate_window(
    raw_status: Optional[str],
    expires_at: Optional[datetime],
    grace_days: int,
    now: datetime,
) -> Dict[str, Any]:
    status_norm = (raw_status or "active").strip().lower()
    exp = _ensure_utc(expires_at)
    grace = max(0, int(grace_days or 0))

    if status_norm == "suspended":
        return {
            "effective_status": "suspended",
            "days_remaining": 0,
            "grace_days_left": 0,
            "locked": True,
            "warning": True,
            "expires_at": exp.isoformat() if exp else None,
        }

    if status_norm == "inactive":
        return {
            "effective_status": "inactive",
            "days_remaining": None,
            "grace_days_left": 0,
            "locked": False,
            "warning": False,
            "expires_at": exp.isoformat() if exp else None,
        }

    if exp is None:
        return {
            "effective_status": status_norm,
            "days_remaining": None,
            "grace_days_left": grace,
            "locked": False,
            "warning": False,
            "expires_at": None,
        }

    delta = exp - now
    days_remaining = int(delta.total_seconds() // 86400) + (1 if delta.total_seconds() > 0 else 0)

    if now <= exp:
        expiring_soon = delta <= timedelta(days=PRE_EXPIRY_WARNING_DAYS)
        return {
            "effective_status": "expiring_soon" if expiring_soon else status_norm,
            "days_remaining": max(0, days_remaining),
            "grace_days_left": grace,
            "locked": False,
            "warning": expiring_soon,
            "expires_at": exp.isoformat(),
        }

    grace_deadline = exp + timedelta(days=grace)
    if now <= grace_deadline:
        grace_delta = grace_deadline - now
        grace_left = max(1, int(grace_delta.total_seconds() // 86400) + 1)
        return {
            "effective_status": "grace",
            "days_remaining": 0,
            "grace_days_left": grace_left,
            "locked": False,
            "warning": True,
            "expires_at": exp.isoformat(),
        }

    return {
        "effective_status": "suspended",
        "days_remaining": 0,
        "grace_days_left": 0,
        "locked": True,
        "warning": True,
        "expires_at": exp.isoformat(),
    }


def compute_billing_summary(
    cfg: Any,
    now: Optional[datetime] = None,
) -> Dict[str, Any]:
    """
    Evalúa el estado comercial del tenant diferenciando:
    - LIFETIME_CORE: núcleo base perpetuo (nunca se bloquea) + add-ons por suscripción independiente.
    - SAAS_SUBSCRIPTION: suscripción SaaS completa con aviso 5 días antes, gracia y bloqueo suave.
    """
    ref_now = _ensure_utc(now) or datetime.now(timezone.utc)
    if cfg is None:
        return {
            "billing_model": "SAAS_SUBSCRIPTION",
            "billing_cycle": "MONTHLY",
            "is_lifetime_core": False,
            "core_status": "active",
            "core_expires_at": None,
            "core_days_remaining": None,
            "core_grace_days_left": 5,
            "core_locked": False,
            "core_warning": False,
            "plan_monthly_price": 0,
            "addons_status": "inactive",
            "addons_expires_at": None,
            "addons_days_remaining": None,
            "addons_grace_days_left": 5,
            "addons_locked": False,
            "addons_warning": False,
            "addons_monthly_price": 0,
            "plan_grace_days": 5,
            "payment_url": None,
            "billing_notes": None,
        }

    model = (getattr(cfg, "billing_model", None) or "SAAS_SUBSCRIPTION").strip().upper()
    if model not in {"LIFETIME_CORE", "SAAS_SUBSCRIPTION"}:
        model = "SAAS_SUBSCRIPTION"
    is_lifetime = model == "LIFETIME_CORE"
    grace_days = int(getattr(cfg, "plan_grace_days", 5) or 5)

    if is_lifetime:
        core_eval = {
            "effective_status": "lifetime",
            "days_remaining": None,
            "grace_days_left": grace_days,
            "locked": False,
            "warning": False,
            "expires_at": None,
        }
        addons_raw = getattr(cfg, "addons_status", None) or "inactive"
        addons_exp = getattr(cfg, "addons_expires_at", None)
        addons_eval = _evaluate_window(addons_raw, addons_exp, grace_days, ref_now)
        # En LIFETIME_CORE, si addons_status == 'suspended' o venció + gracia, se bloquean SOLO los add-ons
        addons_locked = bool(addons_eval["locked"])
    else:
        core_eval = _evaluate_window(
            getattr(cfg, "plan_status", None) or "active",
            getattr(cfg, "plan_expires_at", None),
            grace_days,
            ref_now,
        )
        addons_eval = {
            "effective_status": core_eval["effective_status"],
            "days_remaining": core_eval["days_remaining"],
            "grace_days_left": core_eval["grace_days_left"],
            "locked": core_eval["locked"],
            "warning": core_eval["warning"],
            "expires_at": core_eval["expires_at"],
        }
        addons_locked = bool(core_eval["locked"])

    return {
        "billing_model": model,
        "billing_cycle": (getattr(cfg, "billing_cycle", None) or "MONTHLY").upper(),
        "is_lifetime_core": is_lifetime,
        "core_status": core_eval["effective_status"],
        "core_expires_at": core_eval["expires_at"],
        "core_days_remaining": core_eval["days_remaining"],
        "core_grace_days_left": core_eval["grace_days_left"],
        "core_locked": bool(core_eval["locked"]),
        "core_warning": bool(core_eval["warning"]),
        "plan_monthly_price": int(getattr(cfg, "plan_monthly_price", 0) or 0),
        "addons_status": addons_eval["effective_status"],
        "addons_expires_at": addons_eval["expires_at"],
        "addons_days_remaining": addons_eval["days_remaining"],
        "addons_grace_days_left": addons_eval["grace_days_left"],
        "addons_locked": addons_locked,
        "addons_warning": bool(addons_eval["warning"]),
        "addons_monthly_price": int(getattr(cfg, "addons_monthly_price", 0) or 0),
        "plan_grace_days": grace_days,
        "payment_url": getattr(cfg, "billing_payment_url", None),
        "billing_notes": getattr(cfg, "billing_notes", None),
    }


def is_module_blocked_by_billing(cfg: Any, module_key: str, now: Optional[datetime] = None) -> bool:
    """Devuelve True si el módulo está suspendido por vencimiento de suscripción."""
    summary = compute_billing_summary(cfg, now=now)
    if summary["is_lifetime_core"]:
        if module_key in ADDON_MODULES:
            return bool(summary["addons_locked"])
        return False
    return bool(summary["core_locked"])
