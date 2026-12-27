from datetime import datetime, timezone
from typing import Optional
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.staff_config import StaffConfig
from app.core.settings_resolver import resolve_effective_settings
from app.core.secrets import mask_secret
from app.core.billing import ADDON_MODULES, compute_billing_summary


MODULES_CATALOG = [
    {"key": "dashboard", "label": "Dashboard y Estadísticas", "category": "Principal", "description": "Panel principal con métricas financieras, gráficos y alertas", "default": True},
    {"key": "pos", "label": "Punto de Venta (Ventas)", "category": "Principal", "description": "Carrito de ventas, facturación, cobro e historial de ventas", "default": True},
    {"key": "inventory", "label": "Inventario y Productos", "category": "Inventario", "description": "Gestión de catálogo de productos, precios, imágenes y stock", "default": True},
    {"key": "batches", "label": "Control por Lotes", "category": "Inventario", "description": "Manejo de lotes diferenciados por costo y precio de venta", "default": True},
    {"key": "categories", "label": "Categorías", "category": "Inventario", "description": "Clasificación de productos por categorías", "default": True},
    {"key": "brands", "label": "Marcas", "category": "Inventario", "description": "Gestión de marcas del catálogo", "default": True},
    {"key": "availability", "label": "Disponibilidad Global", "category": "Inventario", "description": "Consulta consolidada de stock en tiempo real entre negocios", "default": True},
    {"key": "purchases_expenses", "label": "Compras, Caja y Gastos", "category": "Gestión", "description": "Registro de gastos generales, sesiones de caja y compras", "default": True},
    {"key": "debts", "label": "Créditos y Deudas", "category": "Gestión", "description": "Cuentas por pagar a proveedores y por cobrar a clientes", "default": True},
    {"key": "customers", "label": "Clientes", "category": "Gestión", "description": "Directorio y gestión de clientes", "default": True},
    {"key": "suppliers", "label": "Proveedores", "category": "Gestión", "description": "Directorio y gestión de proveedores", "default": True},
    {"key": "returns", "label": "Devoluciones", "category": "Gestión", "description": "Reversión parcial o total de ventas con retorno al stock", "default": True},
    {"key": "staff", "label": "Encargados y Permisos", "category": "Equipo", "description": "Creación y parametrización de módulos y permisos para encargados", "default": True},
    {"key": "consolidated_report", "label": "Informe General Consolidado", "category": "Reportes", "description": "Reporte consolidado multi-negocio con exportación Excel/PDF", "default": True},
    {"key": "backups", "label": "Respaldos Propios (.sql / .zip)", "category": "Sistema", "description": "Descarga aislada de tus propias tablas e información en formato SQL PostgreSQL o Excel/CSV + JSON", "default": True},
    {"key": "spare_parts_fields", "label": "Campos de Repuestos (OEM/Modelo)", "category": "Personalización", "description": "Campos especializados de repuestos automotrices/moto", "default": True},
    {"key": "online_payments", "label": "Pasarelas y Links de Pago Online", "category": "Pagos y Comercio", "description": "Cobro omnicanal (Wompi, Mercado Pago, Stripe, PSE, Nequi, Bre-B) y auto-registro de ventas/compras", "default": False},
    {"key": "electronic_invoicing", "label": "Facturación Electrónica (DIAN / Factus)", "category": "Gobierno y Fiscal", "description": "Emisión de facturas electrónicas, notas crédito y documentos soporte (DIAN Directo UBL 2.1 o Factus API)", "default": False},
    {"key": "accounting_bridge", "label": "Puente Contable (Siigo / Alegra / World Office)", "category": "Gobierno y Fiscal", "description": "Resumen de IVA/utilidad y exportación de libros contables en Excel/CSV compatibles con software contable", "default": False},
    {"key": "geo_maps", "label": "Georreferenciación y Mapa de Sedes", "category": "Operación", "description": "Centralización de países, ciudades DANE, ubicación exacta de sedes y stock por cercanía", "default": False},
    {"key": "bi_builder", "label": "Constructor Visual de Reportes BI", "category": "Reportes", "description": "Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel", "default": False},
    {"key": "commercial_docs", "label": "Cotizaciones, Órdenes y Garantías", "category": "Pagos y Comercio", "description": "Pipeline Kanban de cotizaciones, órdenes de servicio, remisiones y garantías con conversión 1 clic a POS", "default": False},
    {"key": "customer_portal", "label": "Portal de Clientes B2B (/mi-cuenta)", "category": "Pagos y Comercio", "description": "Portal de autogestión para clientes frecuentes: facturas, XML DIAN, puntos, órdenes y pago de saldos", "default": False},
    {"key": "ai_copilot", "label": "Copiloto IA (Suscripción Mensual)", "category": "Inteligencia Artificial", "description": "Asistente IA flotante con Groq para consultar y operar el sistema en lenguaje natural", "default": False},
]

PERMISSIONS_CATALOG = [
    {"resource": "products", "label": "Productos / Inventario", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
        {"key": "adjust_stock", "label": "+ Stock"},
    ]},
    {"resource": "sales", "label": "Ventas y Devoluciones", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Vender"},
        {"key": "edit_price", "label": "Editar precio"},
        {"key": "delete", "label": "Anular"},
        {"key": "return", "label": "Devolver"},
    ]},
    {"resource": "categories", "label": "Categorías", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "brands", "label": "Marcas", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "expenses", "label": "Gastos y Caja", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "debts", "label": "Créditos / Deudas", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
        {"key": "pay", "label": "Abonar"},
    ]},
    {"resource": "customers", "label": "Clientes", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "suppliers", "label": "Proveedores", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "businesses", "label": "Negocios / Sucursales", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "staff", "label": "Encargados", "actions": [
        {"key": "view", "label": "Ver"},
        {"key": "create", "label": "Crear"},
        {"key": "edit", "label": "Editar"},
        {"key": "delete", "label": "Eliminar"},
    ]},
    {"resource": "reports", "label": "Dashboard y Reportes", "actions": [
        {"key": "view_dashboard", "label": "Dashboard"},
        {"key": "view_consolidated", "label": "Consolidado"},
        {"key": "export", "label": "Exportar"},
    ]},
    {"resource": "system", "label": "Sistema", "actions": [
        {"key": "backup", "label": "Backup BD"},
    ]},
    {"resource": "ai_copilot", "label": "Copiloto IA", "actions": [
        {"key": "view", "label": "Ver asistente"},
        {"key": "query", "label": "Consultar datos"},
        {"key": "execute_actions", "label": "Manipular registros"},
    ]},
]

INDUSTRY_PRESETS = [
    {
        "key": "REPUESTOS",
        "label": "Repuestos Automotrices / Motos",
        "primary_color": "#0F4C81",
        "accent_color": "#D97706",
        "sidebar_color": "#111827",
        "item_label_singular": "Repuesto",
        "item_label_plural": "Repuestos",
        "business_label_singular": "Negocio",
        "business_label_plural": "Negocios",
        "spare_parts_fields": True,
    },
    {
        "key": "GENERAL",
        "label": "Comercio General / Multi-Inventario",
        "primary_color": "#1D4ED8",
        "accent_color": "#059669",
        "sidebar_color": "#0F172A",
        "item_label_singular": "Producto",
        "item_label_plural": "Productos",
        "business_label_singular": "Sucursal",
        "business_label_plural": "Sucursales",
        "spare_parts_fields": False,
    },
    {
        "key": "FERRETERIA",
        "label": "Ferretería y Construcción",
        "primary_color": "#C2410C",
        "accent_color": "#0284C7",
        "sidebar_color": "#1C1917",
        "item_label_singular": "Artículo",
        "item_label_plural": "Artículos",
        "business_label_singular": "Bodega",
        "business_label_plural": "Bodegas",
        "spare_parts_fields": False,
    },
    {
        "key": "FARMACIA",
        "label": "Droguería / Farmacia",
        "primary_color": "#047857",
        "accent_color": "#0369A1",
        "sidebar_color": "#06281E",
        "item_label_singular": "Medicamento",
        "item_label_plural": "Medicamentos",
        "business_label_singular": "Sede",
        "business_label_plural": "Sedes",
        "spare_parts_fields": False,
    },
    {
        "key": "MODA",
        "label": "Ropa, Calzado y Moda",
        "primary_color": "#9D174D",
        "accent_color": "#D97706",
        "sidebar_color": "#18181B",
        "item_label_singular": "Prenda",
        "item_label_plural": "Prendas",
        "business_label_singular": "Tienda",
        "business_label_plural": "Tiendas",
        "spare_parts_fields": False,
    },
    {
        "key": "TECNOLOGIA",
        "label": "Tecnología y Electrónica",
        "primary_color": "#0F766E",
        "accent_color": "#2563EB",
        "sidebar_color": "#0B1320",
        "item_label_singular": "Equipo",
        "item_label_plural": "Equipos",
        "business_label_singular": "Punto",
        "business_label_plural": "Puntos",
        "spare_parts_fields": False,
    },
]

THEME_PRESETS = [
    {
        "key": "industrial_steel",
        "label": "Acero Industrial (Base)",
        "primary_color": "#0F4C81",
        "accent_color": "#D97706",
        "background_color": "#F4F5F7",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#111827",
        "text_color": "#0F172A",
        "dark_background_color": "#0B0F17",
        "dark_surface_color": "#131A26",
        "dark_text_color": "#F1F5F9",
    },
    {
        "key": "graphite_amber",
        "label": "Grafito & Ámbar",
        "primary_color": "#B45309",
        "accent_color": "#0F766E",
        "background_color": "#F5F5F4",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#1C1917",
        "text_color": "#1C1917",
        "dark_background_color": "#0C0A09",
        "dark_surface_color": "#1C1917",
        "dark_text_color": "#FAFAF9",
    },
    {
        "key": "emerald_precision",
        "label": "Esmeralda Precisión",
        "primary_color": "#047857",
        "accent_color": "#0284C7",
        "background_color": "#F3F6F5",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#0D241E",
        "text_color": "#0F172A",
        "dark_background_color": "#071310",
        "dark_surface_color": "#0F221D",
        "dark_text_color": "#ECFDF5",
    },
    {
        "key": "crimson_motors",
        "label": "Rojo Automotriz",
        "primary_color": "#B91C1C",
        "accent_color": "#0F4C81",
        "background_color": "#F6F6F7",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#18181B",
        "text_color": "#18181B",
        "dark_background_color": "#09090B",
        "dark_surface_color": "#18181B",
        "dark_text_color": "#FAFAFA",
    },
    {
        "key": "cobalt_executive",
        "label": "Cobalto Ejecutivo",
        "primary_color": "#1D4ED8",
        "accent_color": "#0891B2",
        "background_color": "#F1F5F9",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#0F172A",
        "text_color": "#0F172A",
        "dark_background_color": "#020617",
        "dark_surface_color": "#0F172A",
        "dark_text_color": "#F8FAFC",
    },
]

# Módulos que requieren entrar a un negocio específico (no son solo consulta global)
IN_BUSINESS_MODULE_KEYS = {
    "dashboard",
    "pos",
    "inventory",
    "batches",
    "categories",
    "brands",
    "purchases_expenses",
    "debts",
    "customers",
    "suppliers",
    "returns",
    "accounting_bridge",
}

STAFF_ROLE_PRESETS = [
    {
        "key": "accountant_readonly",
        "label": "Contador · Solo Lectura (Gratis)",
        "description": "Usuario gratuito de solo lectura para tu contador: consulta ventas, compras, gastos, impuestos, facturas DIAN y exporta libros contables (Siigo / Alegra / World Office).",
        "is_free_accountant": True,
        "enabled_modules": {
            "dashboard": True,
            "pos": True,
            "purchases_expenses": True,
            "returns": True,
            "customers": True,
            "suppliers": True,
            "electronic_invoicing": True,
            "accounting_bridge": True,
        },
        "permissions_matrix": {
            "sales": {"view": True},
            "purchases": {"view": True},
            "expenses": {"view": True},
            "customers": {"view": True},
            "suppliers": {"view": True},
            "reports": {"view": True},
        },
    },
    {
        "key": "readonly_availability",
        "label": "Solo Consulta de Stock",
        "description": "Únicamente consulta disponibilidad y precios de venta entre negocios.",
        "enabled_modules": {"availability": True},
        "permissions_matrix": {},
    },
    {
        "key": "cashier_pos",
        "label": "Cajero / Punto de Venta",
        "description": "Vende en POS, consulta disponibilidad y gestiona clientes.",
        "enabled_modules": {"availability": True, "pos": True, "customers": True, "inventory": True},
        "permissions_matrix": {
            "products": {"view": True},
            "sales": {"view": True, "create": True},
            "customers": {"view": True, "create": True},
        },
    },
    {
        "key": "warehouse_inventory",
        "label": "Bodeguero / Inventario",
        "description": "Gestiona productos, lotes, entradas de stock, marcas y categorías.",
        "enabled_modules": {"availability": True, "inventory": True, "batches": True, "categories": True, "brands": True},
        "permissions_matrix": {
            "products": {"view": True, "create": True, "edit": True, "adjust_stock": True},
            "categories": {"view": True, "create": True, "edit": True},
            "brands": {"view": True, "create": True, "edit": True},
        },
    },
    {
        "key": "store_manager",
        "label": "Administrador de Sucursal",
        "description": "Opera ventas, inventario, clientes, gastos, créditos y dashboard.",
        "enabled_modules": {
            "dashboard": True, "pos": True, "inventory": True, "batches": True,
            "categories": True, "brands": True, "availability": True,
            "purchases_expenses": True, "debts": True, "customers": True,
            "suppliers": True, "returns": True,
        },
        "permissions_matrix": {
            "products": {"view": True, "create": True, "edit": True, "adjust_stock": True},
            "sales": {"view": True, "create": True, "edit_price": True, "return": True},
            "categories": {"view": True, "create": True, "edit": True},
            "brands": {"view": True, "create": True, "edit": True},
            "expenses": {"view": True, "create": True, "edit": True},
            "debts": {"view": True, "create": True, "edit": True, "pay": True},
            "customers": {"view": True, "create": True, "edit": True},
            "suppliers": {"view": True, "create": True, "edit": True},
            "reports": {"view_dashboard": True},
        },
    },
]


def default_modules(include_all: bool = False) -> dict[str, bool]:
    if include_all:
        return {m["key"]: True for m in MODULES_CATALOG}
    return {m["key"]: bool(m["default"]) for m in MODULES_CATALOG}


def default_permissions(all_true: bool = True) -> dict[str, dict[str, bool]]:
    out: dict[str, dict[str, bool]] = {}
    for res in PERMISSIONS_CATALOG:
        if all_true:
            out[res["resource"]] = {a["key"]: True for a in res["actions"]}
        else:
            out[res["resource"]] = {a["key"]: False for a in res["actions"]}
    return out


def default_staff_modules() -> dict[str, bool]:
    mods = {m["key"]: False for m in MODULES_CATALOG}
    mods["availability"] = True
    return mods


def default_staff_permissions() -> dict[str, dict[str, bool]]:
    return default_permissions(all_true=False)


def default_login_config() -> dict:
    return {
        "layout": "split",  # split | split_reversed | centered
        "theme": "light",  # light | dark | brand
        "background_style": "photo",  # photo | gradient | solid
        "background_image_url": None,
        "badge_text": "Operación Multi-Sucursal",
        "headline": "Control preciso de tus inventarios, ventas y equipos.",
        "description": "Centraliza múltiples sedes en una plataforma única: trazabilidad por lotes, pagos online omnicanales, facturación DIAN o Factus y auditoría completa.",
        "form_title": "Iniciar sesión",
        "form_subtitle": "Ingresa tus credenciales corporativas para operar tus sedes.",
        "button_text": "Ingresar a la plataforma",
        "show_feature_cards": True,
    }


def merge_login_config(raw: Optional[dict]) -> dict:
    cfg = default_login_config()
    if not isinstance(raw, dict):
        return cfg

    valid_layouts = {"split", "split_reversed", "centered"}
    valid_themes = {"light", "dark", "brand"}
    valid_bgs = {"photo", "gradient", "solid"}

    if raw.get("layout") in valid_layouts:
        cfg["layout"] = raw["layout"]
    if raw.get("theme") in valid_themes:
        cfg["theme"] = raw["theme"]
    if raw.get("background_style") in valid_bgs:
        cfg["background_style"] = raw["background_style"]

    if "background_image_url" in raw:
        val = raw.get("background_image_url")
        cfg["background_image_url"] = val.strip() if isinstance(val, str) and val.strip() else None

    for text_key, max_len in (
        ("badge_text", 60),
        ("headline", 140),
        ("description", 320),
        ("form_title", 60),
        ("form_subtitle", 160),
        ("button_text", 50),
    ):
        if text_key in raw and isinstance(raw[text_key], str):
            cleaned = raw[text_key].strip()
            if cleaned:
                cfg[text_key] = cleaned[:max_len]

    if "show_feature_cards" in raw:
        cfg["show_feature_cards"] = bool(raw["show_feature_cards"])

    return cfg


DEFAULT_DASHBOARD_WIDGETS = {
    "kpis": True,
    "quick_actions": True,
    "sales_chart": True,
    "top_products": True,
    "low_stock": True,
    "recent_sales": True,
}

VALID_FONT_FAMILIES = {"albert", "inter", "jakarta", "dm", "ibm", "outfit", "space", "lora"}
VALID_SIDEBAR_ICON_STYLES = {"minimal", "filled", "badges", "stickers"}
VALID_SIDEBAR_ICON_SIZES = {"sm", "md", "lg", "xl"}
VALID_UI_DENSITIES = {"compact", "standard", "comfortable"}

DEFAULT_EMPLOYEE_OPERATIONAL_RULES = {
    "hide_costs_and_margins": False,
    "max_discount_pct": 100.0,
    "require_supervisor_pin_cancel": False,
    "require_supervisor_pin_discount": False,
    "work_schedule_enabled": False,
    "work_schedule_start": "07:00",
    "work_schedule_end": "20:00",
    "work_schedule_days": [1, 2, 3, 4, 5, 6],  # ISO 1=Lun .. 7=Dom
    "work_schedule_timezone": "America/Bogota",
}


def merge_dashboard_widgets(raw: Optional[dict]) -> dict[str, bool]:
    out = dict(DEFAULT_DASHBOARD_WIDGETS)
    if isinstance(raw, dict):
        for k in out:
            if k in raw:
                out[k] = bool(raw[k])
    return out


def merge_employee_operational_rules(raw: Optional[dict], include_hash: bool = False) -> dict:
    out = dict(DEFAULT_EMPLOYEE_OPERATIONAL_RULES)
    src = raw if isinstance(raw, dict) else {}
    out["hide_costs_and_margins"] = bool(src.get("hide_costs_and_margins", False))
    try:
        disc = float(src.get("max_discount_pct", 100.0))
        out["max_discount_pct"] = max(0.0, min(100.0, disc))
    except (TypeError, ValueError):
        out["max_discount_pct"] = 100.0
    out["require_supervisor_pin_cancel"] = bool(src.get("require_supervisor_pin_cancel", False))
    out["require_supervisor_pin_discount"] = bool(src.get("require_supervisor_pin_discount", False))
    out["work_schedule_enabled"] = bool(src.get("work_schedule_enabled", False))

    for time_key, fallback in (("work_schedule_start", "07:00"), ("work_schedule_end", "20:00")):
        val = str(src.get(time_key) or fallback).strip()
        if len(val) == 5 and val[2] == ":" and val[:2].isdigit() and val[3:].isdigit():
            hh, mm = int(val[:2]), int(val[3:])
            if 0 <= hh <= 23 and 0 <= mm <= 59:
                out[time_key] = f"{hh:02d}:{mm:02d}"

    raw_days = src.get("work_schedule_days")
    if isinstance(raw_days, list):
        clean_days = sorted({int(d) for d in raw_days if isinstance(d, (int, float)) and 1 <= int(d) <= 7})
        if clean_days:
            out["work_schedule_days"] = clean_days

    tz_val = str(src.get("work_schedule_timezone") or "America/Bogota").strip()
    if tz_val:
        out["work_schedule_timezone"] = tz_val

    pin_hash = src.get("supervisor_pin_hash")
    out["has_supervisor_pin"] = bool(pin_hash)
    if include_hash and pin_hash:
        out["supervisor_pin_hash"] = pin_hash
    return out


def is_within_work_schedule(rules: Optional[dict], now_utc: Optional[datetime] = None) -> tuple[bool, str]:
    """
    Verifica si la hora actual cae dentro del horario laboral configurado para empleados.
    Soporta turnos normales (ej. 07:00-20:00) y turnos nocturnos (ej. 22:00-06:00).
    """
    merged = merge_employee_operational_rules(rules)
    if not merged["work_schedule_enabled"]:
        return True, ""

    from datetime import timedelta
    from zoneinfo import ZoneInfo

    try:
        tz = ZoneInfo(merged["work_schedule_timezone"])
    except Exception:
        try:
            tz = ZoneInfo("America/Bogota")
        except Exception:
            tz = timezone(timedelta(hours=-5))

    current = (now_utc or datetime.now(timezone.utc)).astimezone(tz)
    iso_day = current.isoweekday()
    allowed_days = merged["work_schedule_days"]
    start_s = merged["work_schedule_start"]
    end_s = merged["work_schedule_end"]

    if iso_day not in allowed_days:
        return False, f"Acceso para empleados restringido hoy. Horario permitido: {start_s} - {end_s}."

    cur_min = current.hour * 60 + current.minute
    sh, sm = int(start_s[:2]), int(start_s[3:])
    eh, em = int(end_s[:2]), int(end_s[3:])
    start_min = sh * 60 + sm
    end_min = eh * 60 + em

    if start_min <= end_min:
        allowed = start_min <= cur_min <= end_min
    else:
        # Turno nocturno que cruza medianoche
        allowed = cur_min >= start_min or cur_min <= end_min

    if not allowed:
        return False, f"Acceso restringido fuera del horario laboral permitido ({start_s} - {end_s})."
    return True, ""


def default_branding() -> dict:
    return {
        "brand_name": "360PARTES",
        "brand_subtitle": "Gestión comercial",
        "logo_url": None,
        "primary_color": "#0F4C81",
        "accent_color": "#D97706",
        "background_color": "#F4F5F7",
        "surface_color": "#FFFFFF",
        "sidebar_color": "#111827",
        "text_color": "#0F172A",
        "dark_background_color": "#0B0F17",
        "dark_surface_color": "#131A26",
        "dark_text_color": "#F1F5F9",
        "contrast_level": "standard",
        "font_scale": "md",
        "font_family": "albert",
        "sidebar_icon_style": "filled",
        "sidebar_icon_size": "md",
        "ui_density": "standard",
        "border_radius": "md",
        "theme_mode": "system",
        "industry_type": "REPUESTOS",
        "item_label_singular": "Producto",
        "item_label_plural": "Productos",
        "business_label_singular": "Negocio",
        "business_label_plural": "Negocios",
        "dashboard_widgets": dict(DEFAULT_DASHBOARD_WIDGETS),
        "login_config": default_login_config(),
    }


def merge_modules(raw: Optional[dict], base: Optional[dict] = None) -> dict[str, bool]:
    merged = dict(base) if base is not None else default_modules()
    if isinstance(raw, dict):
        for k, v in raw.items():
            if k in merged:
                merged[k] = bool(v)
    return merged


def merge_permissions(raw: Optional[dict], base: Optional[dict] = None) -> dict[str, dict[str, bool]]:
    merged = (
        {rk: dict(rv) for rk, rv in base.items()}
        if base is not None
        else default_permissions(all_true=True)
    )
    if isinstance(raw, dict):
        for res_key, actions_map in raw.items():
            if res_key in merged and isinstance(actions_map, dict):
                for act_key, allowed in actions_map.items():
                    if act_key in merged[res_key]:
                        merged[res_key][act_key] = bool(allowed)
    return merged


def merge_staff_modules(raw: Optional[dict]) -> dict[str, bool]:
    return merge_modules(raw, base=default_staff_modules())


def merge_staff_permissions(raw: Optional[dict]) -> dict[str, dict[str, bool]]:
    return merge_permissions(raw, base=default_staff_permissions())


def intersect_modules(owner_mods: dict[str, bool], staff_mods: dict[str, bool]) -> dict[str, bool]:
    # Un encargado nunca puede habilitar un módulo que su dueño no tiene habilitado
    return {
        k: bool(owner_mods.get(k, False)) and bool(staff_mods.get(k, False))
        for k in default_modules(include_all=True).keys()
    }


def intersect_permissions(
    owner_perms: dict[str, dict[str, bool]],
    staff_perms: dict[str, dict[str, bool]],
) -> dict[str, dict[str, bool]]:
    out: dict[str, dict[str, bool]] = {}
    for res in PERMISSIONS_CATALOG:
        rk = res["resource"]
        o_map = owner_perms.get(rk, {})
        s_map = staff_perms.get(rk, {})
        out[rk] = {
            a["key"]: bool(o_map.get(a["key"], False)) and bool(s_map.get(a["key"], False))
            for a in res["actions"]
        }
    return out


OWNER_ONLY_MODULES = {"staff", "backups", "consolidated_report"}
OWNER_ONLY_RESOURCES = {"businesses", "staff", "system"}


def sanitize_staff_modules(raw_mods: Optional[dict], owner_cfg: dict) -> dict[str, bool]:
    merged = merge_staff_modules(raw_mods)
    for k in OWNER_ONLY_MODULES:
        merged[k] = False
    return intersect_modules(owner_cfg.get("enabled_modules", {}), merged)


def sanitize_staff_permissions(
    raw_perms: Optional[dict], owner_cfg: dict
) -> dict[str, dict[str, bool]]:
    merged = merge_staff_permissions(raw_perms)
    for rk in OWNER_ONLY_RESOURCES:
        if rk in merged:
            merged[rk] = {ak: False for ak in merged[rk]}
    return intersect_permissions(owner_cfg.get("permissions_matrix", {}), merged)


def is_readonly_accountant_permissions(perms_matrix: Optional[dict]) -> bool:
    """Devuelve True si el perfil únicamente tiene permisos de lectura (view/export) y ningún permiso de escritura."""
    if not isinstance(perms_matrix, dict) or not perms_matrix:
        return False
    has_any_view = False
    for _res, actions in perms_matrix.items():
        if not isinstance(actions, dict):
            continue
        for action_key, allowed in actions.items():
            if not allowed:
                continue
            if action_key in ("view", "export"):
                has_any_view = True
            else:
                return False
    return has_any_view


def has_in_business_modules(enabled_modules: dict[str, bool]) -> bool:
    return any(bool(enabled_modules.get(k, False)) for k in IN_BUSINESS_MODULE_KEYS)


def serialize_ai_subscription(cfg: Optional[TenantConfig], is_superadmin: bool = False) -> dict:
    if is_superadmin:
        return {
            "status": "active",
            "is_active": True,
            "expires_at": None,
            "monthly_limit": None,
            "used_this_month": 0,
            "remaining": None,
        }
    if not cfg:
        return {
            "status": "inactive",
            "is_active": False,
            "expires_at": None,
            "monthly_limit": 500,
            "used_this_month": 0,
            "remaining": 0,
        }
    now = datetime.now(timezone.utc)
    status_val = (cfg.ai_subscription_status or "inactive").lower()
    expires = cfg.ai_subscription_expires_at
    if expires and expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)

    is_valid_status = status_val in ("active", "trial")
    not_expired = (expires is None) or (expires >= now)
    is_active = is_valid_status and not_expired
    effective_status = "expired" if (is_valid_status and not not_expired) else status_val

    current_month = now.strftime("%Y-%m")
    used = cfg.ai_messages_used_this_month if cfg.ai_usage_month == current_month else 0
    limit = cfg.ai_monthly_message_limit
    remaining = None if (limit is None or limit <= 0) else max(0, int(limit) - int(used))

    return {
        "status": effective_status,
        "is_active": is_active,
        "expires_at": expires.isoformat() if expires else None,
        "monthly_limit": limit,
        "used_this_month": int(used),
        "remaining": remaining,
    }


def serialize_tenant_config(
    cfg: Optional[TenantConfig],
    country_defaults: Optional[dict] = None,
    business_settings: Optional[dict] = None,
) -> dict:
    operational = resolve_effective_settings(
        country_defaults=country_defaults,
        tenant_cfg=cfg,
        business_settings=business_settings,
    )
    if not cfg:
        return {
            "branding": default_branding(),
            "employee_rules": merge_employee_operational_rules(None),
            "enabled_modules": default_modules(),
            "permissions_matrix": default_permissions(),
            "max_businesses": None,
            "max_staff": None,
            "slug": None,
            "plan_id": None,
            "plan_status": "active",
            "plan_expires_at": None,
            "plan_grace_days": 5,
            "billing": compute_billing_summary(None),
            "settings": operational,
            "has_custom_ai_key": False,
            "masked_custom_ai_key": "",
            "has_custom_maps_key": False,
            "ai_subscription": serialize_ai_subscription(None),
        }
    return {
        "branding": {
            "brand_name": cfg.brand_name or "360PARTES",
            "brand_subtitle": cfg.brand_subtitle or "Gestión comercial",
            "logo_url": cfg.logo_url,
            "primary_color": cfg.primary_color or "#0F4C81",
            "accent_color": cfg.accent_color or "#D97706",
            "background_color": getattr(cfg, "background_color", None) or "#F4F5F7",
            "surface_color": getattr(cfg, "surface_color", None) or "#FFFFFF",
            "sidebar_color": getattr(cfg, "sidebar_color", None) or "#111827",
            "text_color": getattr(cfg, "text_color", None) or "#0F172A",
            "dark_background_color": getattr(cfg, "dark_background_color", None) or "#0B0F17",
            "dark_surface_color": getattr(cfg, "dark_surface_color", None) or "#131A26",
            "dark_text_color": getattr(cfg, "dark_text_color", None) or "#F1F5F9",
            "contrast_level": getattr(cfg, "contrast_level", None) or "standard",
            "font_scale": getattr(cfg, "font_scale", None) or "md",
            "font_family": getattr(cfg, "font_family", None) or "albert",
            "sidebar_icon_style": getattr(cfg, "sidebar_icon_style", None) or "filled",
            "sidebar_icon_size": getattr(cfg, "sidebar_icon_size", None) or "md",
            "ui_density": getattr(cfg, "ui_density", None) or "standard",
            "border_radius": getattr(cfg, "border_radius", None) or "md",
            "theme_mode": getattr(cfg, "theme_mode", None) or "system",
            "industry_type": cfg.industry_type or "REPUESTOS",
            "item_label_singular": cfg.item_label_singular or "Producto",
            "item_label_plural": cfg.item_label_plural or "Productos",
            "business_label_singular": cfg.business_label_singular or "Negocio",
            "business_label_plural": cfg.business_label_plural or "Negocios",
            "dashboard_widgets": merge_dashboard_widgets(getattr(cfg, "dashboard_widgets", None)),
            "login_config": merge_login_config(getattr(cfg, "login_config", None)),
        },
        "employee_rules": merge_employee_operational_rules(
            (getattr(cfg, "employee_permissions_policy", None) or {}).get("operational_rules")
        ),
        "enabled_modules": merge_modules(cfg.enabled_modules),
        "permissions_matrix": merge_permissions(cfg.permissions_matrix),
        "max_businesses": cfg.max_businesses,
        "max_staff": cfg.max_staff,
        "slug": getattr(cfg, "slug", None),
        "plan_id": str(cfg.plan_id) if getattr(cfg, "plan_id", None) else None,
        "plan_status": getattr(cfg, "plan_status", None) or "active",
        "plan_expires_at": cfg.plan_expires_at.isoformat() if getattr(cfg, "plan_expires_at", None) else None,
        "plan_grace_days": getattr(cfg, "plan_grace_days", 5) or 5,
        "billing": compute_billing_summary(cfg),
        "settings": operational,
        "has_custom_ai_key": bool(getattr(cfg, "ai_custom_api_key_encrypted", None)),
        "masked_custom_ai_key": mask_secret(getattr(cfg, "ai_custom_api_key_encrypted", None)),
        "has_custom_maps_key": bool(getattr(cfg, "maps_api_key_encrypted", None)),
        "ai_subscription": serialize_ai_subscription(cfg),
    }


async def is_user_employee(
    db: AsyncSession,
    user: User,
    business_id: Optional[uuid.UUID] = None,
) -> bool:
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        return False
    if business_id:
        role = (
            await db.execute(
                select(BusinessUser.role).where(
                    BusinessUser.user_id == user.id,
                    BusinessUser.business_id == business_id,
                )
            )
        ).scalar_one_or_none()
        return role == BusinessRole.EMPLOYEE

    roles = (
        await db.execute(
            select(BusinessUser.role)
            .join(Business, Business.id == BusinessUser.business_id)
            .where(BusinessUser.user_id == user.id, Business.is_active == True)
        )
    ).scalars().all()
    if not roles:
        roles = (
            await db.execute(select(BusinessUser.role).where(BusinessUser.user_id == user.id))
        ).scalars().all()
    return bool(roles) and all(r == BusinessRole.EMPLOYEE for r in roles)


async def resolve_owner_id_for_user(
    db: AsyncSession,
    user: User,
    business_id: Optional[uuid.UUID] = None,
) -> Optional[uuid.UUID]:
    """Encuentra el owner_id cuyo TenantConfig rige al usuario/negocio actual."""
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        if business_id:
            stmt = select(BusinessUser.user_id).where(
                BusinessUser.business_id == business_id,
                BusinessUser.role == BusinessRole.OWNER,
            )
            return (await db.execute(stmt)).scalars().first()
        return None

    if business_id:
        stmt = select(BusinessUser.user_id).where(
            BusinessUser.business_id == business_id,
            BusinessUser.role == BusinessRole.OWNER,
        )
        owner_id = (await db.execute(stmt)).scalars().first()
        if owner_id:
            return owner_id

    own_cfg = (
        await db.execute(select(TenantConfig.owner_id).where(TenantConfig.owner_id == user.id))
    ).scalar_one_or_none()
    if own_cfg:
        return user.id

    own_biz = (
        await db.execute(
            select(BusinessUser.business_id).where(
                BusinessUser.user_id == user.id,
                BusinessUser.role == BusinessRole.OWNER,
            )
        )
    ).scalars().first()
    if own_biz:
        return user.id

    user_biz_ids = (
        await db.execute(
            select(BusinessUser.business_id)
            .join(Business, Business.id == BusinessUser.business_id)
            .where(BusinessUser.user_id == user.id, Business.is_active == True)
        )
    ).scalars().all()
    if user_biz_ids:
        owner_id = (
            await db.execute(
                select(BusinessUser.user_id).where(
                    BusinessUser.business_id.in_(user_biz_ids),
                    BusinessUser.role == BusinessRole.OWNER,
                )
            )
        ).scalars().first()
        if owner_id:
            return owner_id

    return user.id


async def get_effective_tenant_config(
    db: AsyncSession,
    user: User,
    business_id: Optional[uuid.UUID] = None,
) -> dict:
    if user.global_role == UserRoleGlobal.SUPERADMIN and business_id is None:
        sa_cfg = (
            await db.execute(select(TenantConfig).where(TenantConfig.owner_id == user.id))
        ).scalar_one_or_none()
        serialized = serialize_tenant_config(sa_cfg)
        serialized["enabled_modules"] = default_modules(include_all=True)
        serialized["permissions_matrix"] = default_permissions(all_true=True)
        serialized["max_businesses"] = None
        serialized["max_staff"] = None
        serialized["billing"] = compute_billing_summary(None)
        serialized["ai_subscription"] = serialize_ai_subscription(None, is_superadmin=True)
        return serialized

    business_settings = None
    country_defaults = None
    if business_id:
        biz_obj = (
            await db.execute(select(Business).where(Business.id == business_id))
        ).scalar_one_or_none()
        if biz_obj:
            business_settings = getattr(biz_obj, "settings", None)
            if biz_obj.currency:
                country_defaults = {"localization": {"currency": biz_obj.currency}}
            if getattr(biz_obj, "country_iso2", None):
                from app.infrastructure.database.models.geo import Country
                c_obj = (
                    await db.execute(select(Country).where(Country.iso2 == biz_obj.country_iso2))
                ).scalar_one_or_none()
                if c_obj:
                    country_defaults = {
                        "localization": {
                            "country_iso2": c_obj.iso2,
                            "currency": biz_obj.currency or c_obj.default_currency,
                            "currency_symbol": c_obj.currency_symbol,
                            "locale": c_obj.default_locale,
                            "timezone": c_obj.default_timezone,
                        },
                        "tax": {
                            "name": c_obj.default_tax_name,
                            "rate": float(c_obj.default_tax_rate or 0),
                        },
                    }

    owner_id = await resolve_owner_id_for_user(db, user, business_id=business_id)
    if not owner_id:
        return serialize_tenant_config(None, country_defaults=country_defaults, business_settings=business_settings)

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    serialized = serialize_tenant_config(cfg, country_defaults=country_defaults, business_settings=business_settings)

    # Si el usuario actual es EMPLOYEE, aplicar tope opcional de política de empleados del dueño
    # y luego intersectar con la configuración individual del encargado (el dueño nunca se ve restringido)
    if await is_user_employee(db, user, business_id=business_id):
        emp_policy = getattr(cfg, "employee_permissions_policy", None) if cfg else None
        if isinstance(emp_policy, dict) and emp_policy.get("enforce_ceiling"):
            pol_mods = merge_staff_modules(emp_policy.get("default_modules"))
            pol_perms = merge_staff_permissions(emp_policy.get("default_permissions"))
            serialized["enabled_modules"] = intersect_modules(serialized["enabled_modules"], pol_mods)
            serialized["permissions_matrix"] = intersect_permissions(serialized["permissions_matrix"], pol_perms)

        staff_cfg = (
            await db.execute(select(StaffConfig).where(StaffConfig.user_id == user.id))
        ).scalar_one_or_none()
        staff_mods = merge_staff_modules(staff_cfg.enabled_modules if staff_cfg else None)
        staff_perms = merge_staff_permissions(staff_cfg.permissions_matrix if staff_cfg else None)
        serialized["enabled_modules"] = intersect_modules(serialized["enabled_modules"], staff_mods)
        serialized["permissions_matrix"] = intersect_permissions(serialized["permissions_matrix"], staff_perms)

    return serialized


def check_module_enabled(config: dict, module_key: str) -> bool:
    billing = config.get("billing") or {}
    if billing.get("is_lifetime_core"):
        if module_key in ADDON_MODULES and billing.get("addons_locked"):
            return False
    elif billing.get("core_locked"):
        return False

    if module_key == "ai_copilot":
        return bool(config.get("enabled_modules", {}).get("ai_copilot", False)) and bool(
            config.get("ai_subscription", {}).get("is_active", False)
        )
    return bool(config.get("enabled_modules", {}).get(module_key, True))


def check_permission_allowed(config: dict, resource: str, action: str) -> bool:
    return bool(config.get("permissions_matrix", {}).get(resource, {}).get(action, True))
