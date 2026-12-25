"""
Motor puro de Cupones Promocionales y Programa de Puntos de Fidelización.
Sin dependencias de base de datos para permitir pruebas unitarias rápidas.
"""

from datetime import datetime, timezone
from typing import Any, Optional

DEFAULT_LOYALTY_CONFIG: dict[str, Any] = {
    "enabled": False,
    "points_per_step": 1,
    "currency_step": 1000.0,  # Ej. 1 punto por cada $1.000
    "point_redemption_value": 50.0,  # Ej. cada punto equivale a $50 al canjear
    "min_points_to_redeem": 20,
    "max_redemption_pct": 50.0,  # Máximo 50% del valor de la venta pagable con puntos
}

DEFAULT_PIPELINE_STAGES: list[dict[str, Any]] = [
    {"key": "DRAFT", "label": "Borrador / Cotización", "color": "#64748B", "notify_whatsapp": False},
    {"key": "APPROVED", "label": "Aprobada", "color": "#0284C7", "notify_whatsapp": True},
    {"key": "IN_PROGRESS", "label": "En Alistamiento / Proceso", "color": "#D97706", "notify_whatsapp": True},
    {"key": "READY", "label": "Lista para Entrega", "color": "#7C3AED", "notify_whatsapp": True},
    {"key": "DELIVERED", "label": "Entregada", "color": "#059669", "notify_whatsapp": True},
    {"key": "CONVERTED", "label": "Facturada (POS)", "color": "#10B981", "notify_whatsapp": False},
]

DEFAULT_POS_UI_CONFIG: dict[str, Any] = {
    "mode": "classic",  # classic | touch | scanner
    "favorite_product_ids": [],
    "shortcuts_enabled": True,
    "auto_focus_scanner": True,
    "show_shortcuts_bar": True,
}


def evaluate_coupon(
    coupon: Optional[dict[str, Any]],
    subtotal: float,
    now_utc: Optional[datetime] = None,
    for_catalog: bool = False,
) -> dict[str, Any]:
    if not coupon or not isinstance(coupon, dict):
        return {"valid": False, "discount_amount": 0.0, "reason": "Cupón no encontrado."}

    if not coupon.get("is_active", True):
        return {"valid": False, "discount_amount": 0.0, "reason": "Este cupón está inactivo."}

    if for_catalog and not coupon.get("applies_to_catalog", True):
        return {"valid": False, "discount_amount": 0.0, "reason": "Este cupón solo aplica en tienda física (POS)."}

    now = now_utc or datetime.now(timezone.utc)
    expires_at = coupon.get("expires_at")
    if isinstance(expires_at, str) and expires_at.strip():
        try:
            expires_at = datetime.fromisoformat(expires_at.replace("Z", "+00:00"))
        except ValueError:
            expires_at = None
    if isinstance(expires_at, datetime):
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if now > expires_at:
            return {"valid": False, "discount_amount": 0.0, "reason": "Este cupón ya venció."}

    max_uses = coupon.get("max_uses")
    uses_count = int(coupon.get("uses_count") or 0)
    if max_uses is not None and int(max_uses) > 0 and uses_count >= int(max_uses):
        return {"valid": False, "discount_amount": 0.0, "reason": "Este cupón alcanzó su límite máximo de usos."}

    sub = max(0.0, float(subtotal or 0.0))
    min_purchase = max(0.0, float(coupon.get("min_purchase_amount") or 0.0))
    if sub < min_purchase:
        return {
            "valid": False,
            "discount_amount": 0.0,
            "reason": f"Compra mínima requerida para este cupón: ${min_purchase:,.0f}.",
        }

    dtype = str(coupon.get("discount_type") or "PERCENT").upper()
    dval = max(0.0, float(coupon.get("discount_value") or 0.0))
    if dtype == "PERCENT":
        pct = min(100.0, dval)
        discount_amount = round(sub * (pct / 100.0), 2)
    else:
        discount_amount = round(min(sub, dval), 2)

    return {
        "valid": True,
        "discount_amount": discount_amount,
        "code": str(coupon.get("code") or "").upper(),
        "discount_type": dtype,
        "discount_value": dval,
        "reason": "",
    }


def calculate_loyalty_earned(total_paid: float, loyalty_config: Optional[dict[str, Any]]) -> int:
    cfg = {**DEFAULT_LOYALTY_CONFIG, **(loyalty_config or {})}
    if not cfg.get("enabled"):
        return 0
    step = max(1.0, float(cfg.get("currency_step") or 1000.0))
    pts_per_step = max(0, int(cfg.get("points_per_step") or 1))
    total = max(0.0, float(total_paid or 0.0))
    return int(total // step) * pts_per_step


def calculate_loyalty_redemption(
    points_requested: int,
    available_points: int,
    subtotal: float,
    loyalty_config: Optional[dict[str, Any]],
) -> dict[str, Any]:
    cfg = {**DEFAULT_LOYALTY_CONFIG, **(loyalty_config or {})}
    if not cfg.get("enabled"):
        return {"valid": False, "points_used": 0, "discount_amount": 0.0, "reason": "Programa de puntos desactivado."}

    req = max(0, int(points_requested or 0))
    avail = max(0, int(available_points or 0))
    min_pts = max(1, int(cfg.get("min_points_to_redeem") or 1))
    if req < min_pts:
        return {
            "valid": False,
            "points_used": 0,
            "discount_amount": 0.0,
            "reason": f"Debes canjear al menos {min_pts} puntos.",
        }
    if req > avail:
        return {
            "valid": False,
            "points_used": 0,
            "discount_amount": 0.0,
            "reason": f"El cliente solo tiene {avail} puntos disponibles.",
        }

    pt_value = max(0.0, float(cfg.get("point_redemption_value") or 0.0))
    max_pct = max(0.0, min(100.0, float(cfg.get("max_redemption_pct") or 50.0)))
    max_money = round(max(0.0, float(subtotal or 0.0)) * (max_pct / 100.0), 2)
    raw_money = round(req * pt_value, 2)
    applied_money = min(raw_money, max_money)
    effective_points = int(applied_money // pt_value) if pt_value > 0 else 0

    return {
        "valid": effective_points > 0,
        "points_used": effective_points,
        "discount_amount": round(effective_points * pt_value, 2),
        "reason": "" if effective_points > 0 else "No se pudo aplicar el canje de puntos.",
    }
