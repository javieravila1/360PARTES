import copy
from typing import Optional
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.tenant_config import TenantConfig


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
    {"key": "staff", "label": "Encargados (Solo Consulta)", "category": "Equipo", "description": "Creación y gestión de cuentas de ayudantes de solo consulta", "default": True},
    {"key": "consolidated_report", "label": "Informe General Consolidado", "category": "Reportes", "description": "Reporte consolidado multi-negocio con exportación Excel/PDF", "default": True},
    {"key": "backups", "label": "Copias de Seguridad (.dump)", "category": "Sistema", "description": "Generación y descarga manual de respaldos de base de datos", "default": True},
    {"key": "spare_parts_fields", "label": "Campos de Repuestos (OEM/Modelo)", "category": "Personalización", "description": "Campos especializados de repuestos automotrices/moto", "default": True},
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
]

INDUSTRY_PRESETS = [
    {
        "key": "REPUESTOS",
        "label": "Repuestos Automotrices / Motos",
        "primary_color": "#4F46E5",
        "accent_color": "#10B981",
        "item_label_singular": "Repuesto",
        "item_label_plural": "Repuestos",
        "business_label_singular": "Negocio",
        "business_label_plural": "Negocios",
        "spare_parts_fields": True,
    },
    {
        "key": "GENERAL",
        "label": "Comercio General / Multi-Inventario",
        "primary_color": "#2563EB",
        "accent_color": "#10B981",
        "item_label_singular": "Producto",
        "item_label_plural": "Productos",
        "business_label_singular": "Sucursal",
        "business_label_plural": "Sucursales",
        "spare_parts_fields": False,
    },
    {
        "key": "FERRETERIA",
        "label": "Ferretería y Construcción",
        "primary_color": "#EA580C",
        "accent_color": "#0EA5E9",
        "item_label_singular": "Artículo",
        "item_label_plural": "Artículos",
        "business_label_singular": "Bodega",
        "business_label_plural": "Bodegas",
        "spare_parts_fields": False,
    },
    {
        "key": "FARMACIA",
        "label": "Droguería / Farmacia",
        "primary_color": "#059669",
        "accent_color": "#0284C7",
        "item_label_singular": "Medicamento",
        "item_label_plural": "Medicamentos",
        "business_label_singular": "Sede",
        "business_label_plural": "Sedes",
        "spare_parts_fields": False,
    },
    {
        "key": "MODA",
        "label": "Ropa, Calzado y Moda",
        "primary_color": "#9333EA",
        "accent_color": "#EC4899",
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
        "accent_color": "#6366F1",
        "item_label_singular": "Equipo",
        "item_label_plural": "Equipos",
        "business_label_singular": "Punto",
        "business_label_plural": "Puntos",
        "spare_parts_fields": False,
    },
]


def default_modules() -> dict[str, bool]:
    return {m["key"]: bool(m["default"]) for m in MODULES_CATALOG}


def default_permissions() -> dict[str, dict[str, bool]]:
    out: dict[str, dict[str, bool]] = {}
    for res in PERMISSIONS_CATALOG:
        out[res["resource"]] = {a["key"]: True for a in res["actions"]}
    return out


def default_branding() -> dict:
    return {
        "brand_name": "360PARTES",
        "brand_subtitle": "Gestión comercial",
        "logo_url": None,
        "primary_color": "#4F46E5",
        "accent_color": "#10B981",
        "industry_type": "REPUESTOS",
        "item_label_singular": "Producto",
        "item_label_plural": "Productos",
        "business_label_singular": "Negocio",
        "business_label_plural": "Negocios",
    }


def merge_modules(raw: Optional[dict]) -> dict[str, bool]:
    merged = default_modules()
    if isinstance(raw, dict):
        for k, v in raw.items():
            if k in merged:
                merged[k] = bool(v)
    return merged


def merge_permissions(raw: Optional[dict]) -> dict[str, dict[str, bool]]:
    merged = default_permissions()
    if isinstance(raw, dict):
        for res_key, actions_map in raw.items():
            if res_key in merged and isinstance(actions_map, dict):
                for act_key, allowed in actions_map.items():
                    if act_key in merged[res_key]:
                        merged[res_key][act_key] = bool(allowed)
    return merged


def serialize_tenant_config(cfg: Optional[TenantConfig]) -> dict:
    if not cfg:
        return {
            "branding": default_branding(),
            "enabled_modules": default_modules(),
            "permissions_matrix": default_permissions(),
            "max_businesses": None,
            "max_staff": None,
        }
    return {
        "branding": {
            "brand_name": cfg.brand_name or "360PARTES",
            "brand_subtitle": cfg.brand_subtitle or "Gestión comercial",
            "logo_url": cfg.logo_url,
            "primary_color": cfg.primary_color or "#4F46E5",
            "accent_color": cfg.accent_color or "#10B981",
            "industry_type": cfg.industry_type or "REPUESTOS",
            "item_label_singular": cfg.item_label_singular or "Producto",
            "item_label_plural": cfg.item_label_plural or "Productos",
            "business_label_singular": cfg.business_label_singular or "Negocio",
            "business_label_plural": cfg.business_label_plural or "Negocios",
        },
        "enabled_modules": merge_modules(cfg.enabled_modules),
        "permissions_matrix": merge_permissions(cfg.permissions_matrix),
        "max_businesses": cfg.max_businesses,
        "max_staff": cfg.max_staff,
    }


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

    # Verificar si el propio usuario es OWNER o tiene TenantConfig propio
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

    # Si es EMPLOYEE o ADMIN, buscar el OWNER de alguno de sus negocios activos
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
        return {
            "branding": default_branding(),
            "enabled_modules": default_modules(),
            "permissions_matrix": default_permissions(),
            "max_businesses": None,
            "max_staff": None,
        }

    owner_id = await resolve_owner_id_for_user(db, user, business_id=business_id)
    if not owner_id:
        return serialize_tenant_config(None)

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    return serialize_tenant_config(cfg)


def check_module_enabled(config: dict, module_key: str) -> bool:
    return bool(config.get("enabled_modules", {}).get(module_key, True))


def check_permission_allowed(config: dict, resource: str, action: str) -> bool:
    return bool(config.get("permissions_matrix", {}).get(resource, {}).get(action, True))
