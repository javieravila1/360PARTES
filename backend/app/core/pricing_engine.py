"""
Motor puro de Listas de Precios y Reglas por Volumen (sin dependencias de BD).
Permite definir tarifas por tipo de cliente (Público, Taller, Mayorista, VIP),
precios fijos por producto y descuentos automáticos por cantidad mínima.
"""

from typing import Any, Optional

DEFAULT_PRICE_LISTS: list[dict[str, Any]] = [
    {
        "id": "public",
        "name": "Público General",
        "description": "Precio estándar de lista",
        "discount_pct": 0.0,
        "markup_pct": 0.0,
        "min_qty": 1,
        "is_default": True,
        "active": True,
    },
    {
        "id": "workshop",
        "name": "Taller / Técnico",
        "description": "Tarifa preferencial para talleres aliados",
        "discount_pct": 10.0,
        "markup_pct": 0.0,
        "min_qty": 1,
        "is_default": False,
        "active": True,
    },
    {
        "id": "wholesale",
        "name": "Mayorista (x6+)",
        "description": "Aplica automáticamente desde 6 unidades o seleccionando tarifa mayorista",
        "discount_pct": 18.0,
        "markup_pct": 0.0,
        "min_qty": 6,
        "is_default": False,
        "active": True,
    },
]


def normalize_price_lists(raw: Optional[list[dict[str, Any]]]) -> list[dict[str, Any]]:
    if not isinstance(raw, list) or len(raw) == 0:
        return [dict(item) for item in DEFAULT_PRICE_LISTS]

    cleaned: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    for idx, item in enumerate(raw):
        if not isinstance(item, dict):
            continue
        pid = str(item.get("id") or f"list_{idx + 1}").strip().lower().replace(" ", "_")
        if not pid or pid in seen_ids:
            continue
        seen_ids.add(pid)
        name = str(item.get("name") or f"Lista {idx + 1}").strip()[:60]
        try:
            discount_pct = max(0.0, min(95.0, float(item.get("discount_pct") or 0.0)))
        except (TypeError, ValueError):
            discount_pct = 0.0
        try:
            markup_pct = max(0.0, min(300.0, float(item.get("markup_pct") or 0.0)))
        except (TypeError, ValueError):
            markup_pct = 0.0
        try:
            min_qty = max(1, int(item.get("min_qty") or 1))
        except (TypeError, ValueError):
            min_qty = 1

        cleaned.append(
            {
                "id": pid,
                "name": name,
                "description": str(item.get("description") or "").strip()[:160],
                "discount_pct": round(discount_pct, 2),
                "markup_pct": round(markup_pct, 2),
                "min_qty": min_qty,
                "is_default": bool(item.get("is_default", False)),
                "active": bool(item.get("active", True)),
            }
        )

    if not cleaned:
        return [dict(item) for item in DEFAULT_PRICE_LISTS]
    if not any(x["is_default"] for x in cleaned):
        cleaned[0]["is_default"] = True
    return cleaned


def _calc_price_for_list(
    base_price: float,
    plist: dict[str, Any],
    product_overrides: Optional[dict[str, Any]] = None,
) -> float:
    pid = plist["id"]
    if isinstance(product_overrides, dict) and pid in product_overrides:
        try:
            ov = float(product_overrides[pid])
            if ov > 0:
                return round(ov, 2)
        except (TypeError, ValueError):
            pass

    price = float(base_price or 0.0)
    markup = float(plist.get("markup_pct") or 0.0)
    discount = float(plist.get("discount_pct") or 0.0)
    if markup > 0:
        price = price * (1.0 + markup / 100.0)
    if discount > 0:
        price = price * (1.0 - discount / 100.0)
    return round(max(0.0, price), 2)


def resolve_unit_price(
    base_price: float,
    price_lists: Optional[list[dict[str, Any]]] = None,
    selected_list_id: Optional[str] = None,
    qty: float = 1.0,
    product_overrides: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """
    Calcula el precio unitario efectivo para un producto considerando:
    1. La lista de precios seleccionada (o la default si no se eligió una).
    2. Precios fijos por producto (`product_overrides[list_id]`).
    3. Escala automática por volumen: si existe otra lista activa con `min_qty > 1`
       y `qty >= min_qty` que otorgue un precio menor, se aplica automáticamente.
    """
    lists = [x for x in normalize_price_lists(price_lists) if x.get("active", True)]
    if not lists:
        return {
            "unit_price": round(max(0.0, float(base_price or 0.0)), 2),
            "applied_list_id": "public",
            "applied_list_name": "Público General",
            "is_volume_tier": False,
        }

    chosen = next((x for x in lists if x["id"] == selected_list_id), None)
    if not chosen:
        chosen = next((x for x in lists if x.get("is_default")), lists[0])

    best_price = _calc_price_for_list(base_price, chosen, product_overrides)
    best_list = chosen
    is_volume = False

    # Evaluar listas por volumen (min_qty > 1) que mejoren el precio al alcanzar la cantidad
    for candidate in lists:
        c_min = int(candidate.get("min_qty") or 1)
        if c_min > 1 and float(qty or 1) >= c_min:
            cand_price = _calc_price_for_list(base_price, candidate, product_overrides)
            if cand_price < best_price:
                best_price = cand_price
                best_list = candidate
                is_volume = True

    return {
        "unit_price": best_price,
        "applied_list_id": best_list["id"],
        "applied_list_name": best_list["name"],
        "is_volume_tier": is_volume,
    }
