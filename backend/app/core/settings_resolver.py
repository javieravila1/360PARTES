from copy import deepcopy
from typing import Any, Optional

DEFAULT_LOCALIZATION = {
    "country_iso2": "CO",
    "currency": "COP",
    "currency_symbol": "$",
    "locale": "es-CO",
    "timezone": "America/Bogota",
    "decimal_places": 0,
}

DEFAULT_TAX_CONFIG = {
    "enabled": False,
    "name": "IVA",
    "rate": 19.0,
    "default_rate": 19.0,
    "included_in_price": True,
    "prices_include_tax": True,
}

DEFAULT_RECEIPT_CONFIG = {
    "paper_width": "80mm",  # 58mm | 80mm | A4
    "show_logo": True,
    "show_document_id": True,
    "show_address": True,
    "show_phone": True,
    "show_seller": True,
    "show_sku": False,
    "show_tax_breakdown": True,
    "show_qr": True,
    "qr_with_logo": True,
    "qr_style": "rounded",
    "header_text": "",
    "footer_text": "¡Gracias por su compra!",
    "warranty_policy": "",
}

DEFAULT_INVENTORY_RULES = {
    "allow_negative_stock": False,
    "default_low_stock_threshold": 5,
    "lot_deduction_strategy": "FIFO",  # FIFO | FEFO | MANUAL
    "block_sale_below_cost": False,
    "enforce_min_price": False,
    "max_discount_pct_staff": 100.0,
    "default_target_margin_pct": 30.0,
    "default_credit_days": 30,
    "default_credit_limit": None,
}

DEFAULT_PAYMENT_METHODS = [
    {"code": "CASH", "label": "Efectivo", "channel": "CASH", "affects_cash_drawer": True, "commission_pct": 0.0, "active": True},
    {"code": "TRANSFER", "label": "Transferencia / Banco", "channel": "BANK", "affects_cash_drawer": False, "commission_pct": 0.0, "active": True},
    {"code": "CARD", "label": "Tarjeta / Datáfono", "channel": "CARD", "affects_cash_drawer": False, "commission_pct": 0.0, "active": True},
    {"code": "NEQUI", "label": "Nequi / Billetera", "channel": "WALLET", "affects_cash_drawer": False, "commission_pct": 0.0, "active": True},
    {"code": "CREDIT", "label": "Crédito / Fiado", "channel": "CREDIT", "affects_cash_drawer": False, "commission_pct": 0.0, "active": True},
    {"code": "ONLINE", "label": "Pago en Línea (Link/QR)", "channel": "ONLINE", "affects_cash_drawer": False, "commission_pct": 0.0, "active": True},
]

DEFAULT_EXPENSE_CATEGORIES = [
    {"code": "SERVICIOS", "label": "Servicios (Luz, Agua, Internet)", "active": True},
    {"code": "NOMINA", "label": "Nómina / Empleados", "active": True},
    {"code": "ARRIENDO", "label": "Arriendo / Local", "active": True},
    {"code": "PROVEEDORES", "label": "Fletes y Logística", "active": True},
    {"code": "MANTENIMIENTO", "label": "Mantenimiento y Adecuaciones", "active": True},
    {"code": "IMPUESTOS", "label": "Impuestos y Tasas", "active": True},
    {"code": "OTROS", "label": "Otros Gastos", "active": True},
]

DEFAULT_UNIT_MEASURES = [
    {"code": "UN", "label": "Unidad", "dian_code": "70", "allow_decimals": False, "active": True},
    {"code": "PAR", "label": "Par", "dian_code": "70", "allow_decimals": False, "active": True},
    {"code": "KIT", "label": "Kit / Juego", "dian_code": "70", "allow_decimals": False, "active": True},
    {"code": "CAJA", "label": "Caja", "dian_code": "70", "allow_decimals": False, "active": True},
    {"code": "LT", "label": "Litro", "dian_code": "414", "allow_decimals": True, "active": True},
    {"code": "MT", "label": "Metro", "dian_code": "MTR", "allow_decimals": True, "active": True},
    {"code": "KG", "label": "Kilogramo", "dian_code": "KGM", "allow_decimals": True, "active": True},
]

DEFAULT_CATALOGS_CONFIG = {
    "payment_methods": DEFAULT_PAYMENT_METHODS,
    "expense_categories": DEFAULT_EXPENSE_CATEGORIES,
    "unit_measures": DEFAULT_UNIT_MEASURES,
}

DEFAULT_NOTIFICATIONS_CONFIG = {
    "low_stock_alert": True,
    "debt_due_days_before": 3,
    "large_sale_alert_amount": None,
    "notify_online_payment": True,
    "notify_returns": True,
    "notify_fiscal_errors": True,
    "email_notifications": False,
    "whatsapp_webhook_url": "",
}

DEFAULT_AI_CONFIG = {
    "system_instructions": "",
    "require_confirmation_for_writes": True,
    "use_custom_api_key": False,
}

DEFAULT_MAPS_CONFIG = {
    "provider": "osm",  # osm | mapbox | google
    "default_zoom": 13,
}

INDUSTRY_CUSTOM_FIELD_PRESETS: dict[str, list[dict[str, Any]]] = {
    "REPUESTOS": [
        {"key": "oem", "label": "Código OEM", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": False},
        {"key": "part_model", "label": "Modelo compatible", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": False},
        {"key": "engine_displacement", "label": "Cilindraje", "type": "text", "required": False, "searchable": True, "show_in_table": False, "show_in_receipt": False},
    ],
    "FARMACIA": [
        {"key": "invima", "label": "Registro INVIMA", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": False},
        {"key": "active_ingredient", "label": "Principio activo", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": False},
        {"key": "expiration_date", "label": "Fecha de vencimiento", "type": "date", "required": False, "searchable": False, "show_in_table": True, "show_in_receipt": True},
        {"key": "requires_prescription", "label": "Requiere fórmula", "type": "boolean", "required": False, "searchable": False, "show_in_table": False, "show_in_receipt": False},
    ],
    "MODA": [
        {"key": "size", "label": "Talla", "type": "select", "options": ["XS", "S", "M", "L", "XL", "XXL", "Única"], "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": True},
        {"key": "color", "label": "Color", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": True},
        {"key": "season", "label": "Colección / Temporada", "type": "text", "required": False, "searchable": False, "show_in_table": False, "show_in_receipt": False},
    ],
    "TECNOLOGIA": [
        {"key": "serial_imei", "label": "Serial / IMEI", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": True},
        {"key": "warranty_months", "label": "Garantía (meses)", "type": "number", "required": False, "searchable": False, "show_in_table": True, "show_in_receipt": True},
    ],
    "FERRETERIA": [
        {"key": "material", "label": "Material", "type": "text", "required": False, "searchable": True, "show_in_table": False, "show_in_receipt": False},
        {"key": "dimensions", "label": "Dimensiones / Calibre", "type": "text", "required": False, "searchable": True, "show_in_table": True, "show_in_receipt": False},
    ],
    "GENERAL": [],
}


def deep_merge_dict(base: dict[str, Any], override: Optional[dict[str, Any]]) -> dict[str, Any]:
    out = deepcopy(base)
    if not override or not isinstance(override, dict):
        return out
    for k, v in override.items():
        if v is None:
            continue
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge_dict(out[k], v)
        else:
            out[k] = deepcopy(v)
    return out


def default_operational_settings(industry_type: str = "REPUESTOS") -> dict[str, Any]:
    return {
        "localization": deepcopy(DEFAULT_LOCALIZATION),
        "tax": deepcopy(DEFAULT_TAX_CONFIG),
        "receipt": deepcopy(DEFAULT_RECEIPT_CONFIG),
        "inventory_rules": deepcopy(DEFAULT_INVENTORY_RULES),
        "catalogs": deepcopy(DEFAULT_CATALOGS_CONFIG),
        "custom_fields_schema": deepcopy(INDUSTRY_CUSTOM_FIELD_PRESETS.get(industry_type, [])),
        "notifications": deepcopy(DEFAULT_NOTIFICATIONS_CONFIG),
        "ai_config": deepcopy(DEFAULT_AI_CONFIG),
        "maps": deepcopy(DEFAULT_MAPS_CONFIG),
    }


def resolve_effective_settings(
    country_defaults: Optional[dict[str, Any]] = None,
    tenant_cfg: Any = None,
    business_settings: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """
    Resuelve la configuración operativa efectiva siguiendo la jerarquía:
    Defaults del sistema -> País -> TenantConfig (Dueño) -> Business.settings (Sede).
    """
    industry = getattr(tenant_cfg, "industry_type", None) or "REPUESTOS"
    effective = default_operational_settings(industry)

    if country_defaults:
        effective = deep_merge_dict(effective, country_defaults)

    if tenant_cfg is not None:
        tenant_layer = {
            "localization": getattr(tenant_cfg, "localization_config", None) or {},
            "tax": getattr(tenant_cfg, "tax_config", None) or {},
            "receipt": getattr(tenant_cfg, "receipt_config", None) or {},
            "inventory_rules": getattr(tenant_cfg, "inventory_rules", None) or {},
            "catalogs": getattr(tenant_cfg, "catalogs_config", None) or {},
            "notifications": getattr(tenant_cfg, "notifications_config", None) or {},
            "ai_config": getattr(tenant_cfg, "ai_config", None) or {},
            "maps": getattr(tenant_cfg, "maps_config", None) or {},
        }
        effective = deep_merge_dict(effective, tenant_layer)
        schema = getattr(tenant_cfg, "custom_fields_schema", None)
        if isinstance(schema, list):
            effective["custom_fields_schema"] = deepcopy(schema)

    if business_settings and isinstance(business_settings, dict):
        effective = deep_merge_dict(effective, business_settings)

    return effective
