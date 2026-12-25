from copy import deepcopy
from typing import Any, Optional

from app.core.pricing_engine import DEFAULT_PRICE_LISTS, normalize_price_lists
from app.core.promotions_engine import (
    DEFAULT_LOYALTY_CONFIG,
    DEFAULT_PIPELINE_STAGES,
    DEFAULT_POS_UI_CONFIG,
)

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
    "template_style": "classic",  # classic | modern | compact | editorial
    "show_logo": True,
    "logo_alignment": "center",  # left | center | right
    "header_color": "",  # vacío = usa primary_color de la marca
    "show_document_id": True,
    "show_customer_doc": True,
    "show_address": True,
    "show_phone": True,
    "show_seller": True,
    "show_sku": False,
    "show_tax_breakdown": True,
    "show_qr": True,
    "qr_with_logo": True,
    "qr_style": "rounded",
    "show_watermark": False,
    "watermark_text": "PAGADO",
    "header_text": "",
    "footer_text": "¡Gracias por su compra!",
    "warranty_policy": "",
    "social_footer": "",
    "show_signature": False,
    "signature_image_url": "",
    "signature_label": "Firma Autorizada",
    "stamp_image_url": "",
}

DEFAULT_PUBLIC_CATALOG_CONFIG = {
    "enabled": False,
    "catalog_theme": "modern",  # classic | modern | compact | editorial
    "title": "",
    "subtitle": "Explora nuestro catálogo actualizado y haz tu pedido directo.",
    "hero_banner_url": "",
    "show_prices": True,
    "show_stock": True,
    "show_out_of_stock": False,
    "whatsapp_number": "",
    "allow_online_checkout": True,
    "branch_id": None,
    "primary_cta_label": "Pedir por WhatsApp",
    "welcome_message": "Hola {empresa}, quiero hacer el siguiente pedido desde tu catálogo en línea:",
}

DEFAULT_PURCHASE_STAGES = [
    {"key": "ORDERED", "label": "Pedido", "color": "#64748B"},
    {"key": "IN_TRANSIT", "label": "En Tránsito", "color": "#0284C7"},
    {"key": "RECEIVED", "label": "Recibido en Bodega", "color": "#D97706"},
    {"key": "PAID", "label": "Pagado", "color": "#059669"},
]

DEFAULT_RETURN_STAGES = [
    {"key": "RECEIVED", "label": "Recibida", "color": "#64748B"},
    {"key": "IN_REVIEW", "label": "En Revisión", "color": "#D97706"},
    {"key": "APPROVED", "label": "Aprobada", "color": "#0284C7"},
    {"key": "REFUNDED", "label": "Reembolsada", "color": "#059669"},
]

DEFAULT_FORM_RULES = {
    "products": {
        "sku": {"visible": True, "required": False, "order": 1},
        "image": {"visible": True, "required": False, "order": 2},
        "cost_price": {"visible": True, "required": False, "order": 3},
        "brand": {"visible": True, "required": True, "order": 4},
        "category": {"visible": True, "required": True, "order": 5},
    },
    "customers": {
        "document_id": {"visible": True, "required": False, "order": 1},
        "email": {"visible": True, "required": False, "order": 2},
        "phone": {"visible": True, "required": False, "order": 3},
        "address": {"visible": True, "required": False, "order": 4},
        "city": {"visible": True, "required": False, "order": 5},
    },
    "sales": {
        "require_customer": False,
        "require_customer_doc": False,
        "show_notes": True,
        "show_discount_input": True,
    },
}

DEFAULT_WORKSPACE_CUSTOMIZATION = {
    "nav_labels": {},
    "hidden_nav_keys": [],
    "nav_order": [],
    "pinned_shortcuts": [],
    "table_columns": {},
    "form_rules": deepcopy(DEFAULT_FORM_RULES),
    "process_workflows": {
        "purchase_stages": deepcopy(DEFAULT_PURCHASE_STAGES),
        "return_stages": deepcopy(DEFAULT_RETURN_STAGES),
    },
}

DEFAULT_AUTOMATIONS_CONFIG = {
    "daily_closing_enabled": False,
    "daily_closing_hour": "20:00",
    "daily_closing_email": "",
    "low_stock_auto_email": False,
    "low_stock_recipient_email": "",
    "debt_reminder_auto_enabled": False,
    "debt_reminder_days_before": 3,
    "high_discount_alert_enabled": True,
    "high_discount_threshold_pct": 20.0,
    "sale_void_alert_enabled": True,
}

DEFAULT_SMTP_CONFIG = {
    "enabled": False,
    "host": "",
    "port": 465,
    "username": "",
    "from_email": "",
    "from_name": "",
    "use_tls": True,
    "has_password": False,
}


def sanitize_smtp_config(raw: Optional[dict[str, Any]]) -> dict[str, Any]:
    out = deepcopy(DEFAULT_SMTP_CONFIG)
    if not isinstance(raw, dict):
        return out
    out["enabled"] = bool(raw.get("enabled", False))
    out["host"] = str(raw.get("host") or "").strip()
    try:
        out["port"] = max(1, min(65535, int(raw.get("port") or 465)))
    except (TypeError, ValueError):
        out["port"] = 465
    out["username"] = str(raw.get("username") or "").strip()
    out["from_email"] = str(raw.get("from_email") or "").strip()
    out["from_name"] = str(raw.get("from_name") or "").strip()
    out["use_tls"] = bool(raw.get("use_tls", True))
    out["has_password"] = bool(raw.get("password_encrypted"))
    return out

DEFAULT_BARCODE_LABEL_CONFIG = {
    "size": "50x25mm",  # 40x20mm | 50x25mm | 60x40mm
    "show_name": True,
    "show_sku": True,
    "show_price": True,
    "show_brand": False,
    "show_logo": False,
    "price_prefix": "$",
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
    "approval_rules": {
        "expense_pin_threshold": 0.0,
        "discount_pin_threshold_pct": 100.0,
        "return_max_days_without_pin": 0,
    },
}


def evaluate_approval_requirement(
    approval_rules: Optional[dict[str, Any]],
    action_type: str,
    amount: float = 0.0,
    discount_pct: float = 0.0,
    days_elapsed: int = 0,
) -> tuple[bool, str]:
    """Evalúa si una operación requiere PIN de aprobación del supervisor/dueño."""
    rules = approval_rules if isinstance(approval_rules, dict) else {}
    if action_type == "expense":
        threshold = float(rules.get("expense_pin_threshold") or 0)
        if threshold > 0 and float(amount or 0) >= threshold:
            return True, f"El monto supera el umbral de aprobación (${threshold:,.0f}). Ingresa el PIN del supervisor."
    elif action_type == "discount":
        max_pct = float(rules.get("discount_pin_threshold_pct") or 100)
        if 0 < max_pct < 100 and float(discount_pct or 0) > max_pct:
            return True, f"El descuento ({discount_pct:.1f}%) supera el límite sin PIN ({max_pct:.0f}%)."
    elif action_type == "return":
        max_days = int(rules.get("return_max_days_without_pin") or 0)
        if max_days > 0 and int(days_elapsed or 0) > max_days:
            return True, f"Han pasado {days_elapsed} días desde la venta (máximo sin PIN: {max_days} días)."
    return False, ""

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
    "message_templates": {
        "whatsapp_sale_receipt": "Hola {cliente}, gracias por tu compra en {empresa} ({sede}). Comprobante #{factura} por {total}. ¡Gracias por preferirnos!",
        "whatsapp_payment_link": "Hola {cliente}, te compartimos el link de pago seguro de {empresa} para el pedido #{factura} por {total}: {link_pago}",
        "whatsapp_debt_reminder": "Hola {cliente}, te saludamos desde {empresa}. Te recordamos tu saldo pendiente de {saldo}. Quedamos atentos para ayudarte.",
        "email_brand_footer": "Enviado automáticamente desde el portal comercial de {empresa}.",
        "email_use_brand_colors": True,
    },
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
        "customer_custom_fields_schema": [],
        "sale_custom_fields_schema": [],
        "barcode_label": deepcopy(DEFAULT_BARCODE_LABEL_CONFIG),
        "price_lists": deepcopy(DEFAULT_PRICE_LISTS),
        "public_catalog": deepcopy(DEFAULT_PUBLIC_CATALOG_CONFIG),
        "workspace_customization": deepcopy(DEFAULT_WORKSPACE_CUSTOMIZATION),
        "automations": deepcopy(DEFAULT_AUTOMATIONS_CONFIG),
        "smtp": deepcopy(DEFAULT_SMTP_CONFIG),
        "pipeline_stages": deepcopy(DEFAULT_PIPELINE_STAGES),
        "pos_ui": deepcopy(DEFAULT_POS_UI_CONFIG),
        "loyalty": deepcopy(DEFAULT_LOYALTY_CONFIG),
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
            "barcode_label": getattr(tenant_cfg, "barcode_label_config", None) or {},
            "public_catalog": getattr(tenant_cfg, "public_catalog_config", None) or {},
            "workspace_customization": getattr(tenant_cfg, "workspace_customization", None) or {},
            "automations": getattr(tenant_cfg, "automations_config", None) or {},
            "pos_ui": getattr(tenant_cfg, "pos_ui_config", None) or {},
            "loyalty": getattr(tenant_cfg, "loyalty_config", None) or {},
            "notifications": getattr(tenant_cfg, "notifications_config", None) or {},
            "ai_config": getattr(tenant_cfg, "ai_config", None) or {},
            "maps": getattr(tenant_cfg, "maps_config", None) or {},
        }
        effective = deep_merge_dict(effective, tenant_layer)
        effective["smtp"] = sanitize_smtp_config(getattr(tenant_cfg, "smtp_config", None))
        raw_price_lists = getattr(tenant_cfg, "price_lists_config", None)
        if isinstance(raw_price_lists, list) and len(raw_price_lists) > 0:
            effective["price_lists"] = normalize_price_lists(raw_price_lists)
        raw_stages = getattr(tenant_cfg, "pipeline_stages_config", None)
        if isinstance(raw_stages, list) and len(raw_stages) > 0:
            effective["pipeline_stages"] = deepcopy(raw_stages)
        schema = getattr(tenant_cfg, "custom_fields_schema", None)
        if isinstance(schema, list):
            effective["custom_fields_schema"] = deepcopy(schema)
        cust_schema = getattr(tenant_cfg, "customer_custom_fields_schema", None)
        if isinstance(cust_schema, list):
            effective["customer_custom_fields_schema"] = deepcopy(cust_schema)
        sale_schema = getattr(tenant_cfg, "sale_custom_fields_schema", None)
        if isinstance(sale_schema, list):
            effective["sale_custom_fields_schema"] = deepcopy(sale_schema)

    if business_settings and isinstance(business_settings, dict):
        effective = deep_merge_dict(effective, business_settings)

    return effective
