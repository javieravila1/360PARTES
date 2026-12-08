from datetime import datetime, timedelta, timezone
import json
from typing import Any, List, Optional
import uuid

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import compute_diff, serialize_orm_instance
from app.core.config import settings
from app.core.database import get_db
from app.core.permissions import (
    check_module_enabled,
    check_permission_allowed,
    get_effective_tenant_config,
    is_user_employee,
    resolve_owner_id_for_user,
)
from app.infrastructure.database.models.audit import AuditLog
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.inventory import InventoryMovement, ProductBatch
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.web.api.deps import get_current_user, require_access

router = APIRouter()

GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions"


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str = Field(..., min_length=1, max_length=4000)


class CopilotChatRequest(BaseModel):
    messages: List[ChatMessage] = Field(..., min_length=1, max_length=24)
    business_id: Optional[str] = None


async def _get_groq_runtime_config(db: AsyncSession) -> tuple[str, str]:
    rows = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key.in_(["groq_api_key", "groq_model"]))
        )
    ).scalars().all()
    kv = {r.key: r.value for r in rows}
    api_key = (kv.get("groq_api_key") or settings.GROQ_API_KEY or "").strip()
    model = (kv.get("groq_model") or settings.GROQ_MODEL or "llama-3.3-70b-versatile").strip()
    return api_key, model


async def _get_accessible_businesses(db: AsyncSession, user: User) -> list[Business]:
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        return (
            await db.execute(select(Business).where(Business.is_active == True).order_by(Business.name))
        ).scalars().all()
    return (
        await db.execute(
            select(Business)
            .join(BusinessUser, Business.id == BusinessUser.business_id)
            .where(BusinessUser.user_id == user.id, Business.is_active == True)
            .order_by(Business.name)
        )
    ).scalars().all()


def _resolve_target_business(
    businesses: list[Business],
    requested_id_or_name: Optional[str],
    default_biz_id: Optional[uuid.UUID],
) -> Optional[Business]:
    if not businesses:
        return None
    if requested_id_or_name:
        needle = requested_id_or_name.strip().lower()
        for b in businesses:
            if str(b.id).lower() == needle or (b.name or "").strip().lower() == needle:
                return b
        for b in businesses:
            if needle in (b.name or "").strip().lower():
                return b
    if default_biz_id:
        for b in businesses:
            if b.id == default_biz_id:
                return b
    if len(businesses) == 1:
        return businesses[0]
    return None


def _build_allowed_tools(config: dict, is_superadmin: bool) -> list[dict]:
    def has_mod(k: str) -> bool:
        return is_superadmin or check_module_enabled(config, k)

    def has_perm(r: str, a: str) -> bool:
        return is_superadmin or check_permission_allowed(config, r, a)

    can_query = has_perm("ai_copilot", "query")
    can_exec = has_perm("ai_copilot", "execute_actions")

    tools: list[dict] = []

    if can_query:
        tools.append({
            "type": "function",
            "function": {
                "name": "list_businesses",
                "description": "Lista los negocios o sucursales accesibles con su conteo de productos y stock total.",
                "parameters": {"type": "object", "properties": {}},
            },
        })

        if has_mod("inventory") or has_mod("availability"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "search_inventory",
                    "description": "Busca productos en el inventario por nombre, SKU, código de barras, marca o categoría. Puede filtrar por negocio o consultar todos.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {"type": "string", "description": "Texto a buscar (nombre, SKU, marca o categoría). Vacío para listar los primeros productos."},
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional; si se omite usa el negocio activo o todos)."},
                            "only_in_stock": {"type": "boolean", "description": "Si es true, solo devuelve productos con stock > 0."},
                            "limit": {"type": "integer", "description": "Cantidad máxima de resultados (1-25)."},
                        },
                    },
                },
            })
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_low_stock_alerts",
                    "description": "Obtiene productos agotados o con stock bajo (menor o igual al stock mínimo o umbral dado).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "threshold": {"type": "number", "description": "Umbral máximo de stock opcional (por defecto usa min_stock del producto)."},
                            "limit": {"type": "integer", "description": "Máximo de resultados (1-25)."},
                        },
                    },
                },
            })

        if has_mod("pos") or has_mod("dashboard"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_sales_summary",
                    "description": "Obtiene resumen de ventas (total vendido, cantidad de ventas, ticket promedio y productos más vendidos) en los últimos N días.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "days": {"type": "integer", "description": "Número de días hacia atrás (1 = hoy, 7 = última semana, 30 = último mes)."},
                        },
                    },
                },
            })

        if has_mod("debts") or has_mod("purchases_expenses"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_debts_and_expenses_summary",
                    "description": "Resume cuentas por cobrar, cuentas por pagar y gastos recientes del negocio.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "days": {"type": "integer", "description": "Días para filtrar gastos recientes (por defecto 30)."},
                        },
                    },
                },
            })

        if has_mod("customers") or has_mod("suppliers"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "search_contacts",
                    "description": "Busca clientes o proveedores por nombre, teléfono o documento.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "contact_type": {"type": "string", "enum": ["customer", "supplier"], "description": "Tipo de contacto a buscar."},
                            "query": {"type": "string", "description": "Texto a buscar."},
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                        },
                        "required": ["contact_type"],
                    },
                },
            })

    if can_exec:
        if has_mod("inventory") and has_perm("products", "create"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "create_product",
                    "description": "Crea un nuevo producto en un negocio con su precio de venta, costo opcional y stock inicial.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio."},
                            "name": {"type": "string", "description": "Nombre del producto."},
                            "selling_price": {"type": "number", "description": "Precio de venta."},
                            "cost_price": {"type": "number", "description": "Precio de costo (por defecto 0)."},
                            "current_stock": {"type": "number", "description": "Stock inicial (por defecto 0)."},
                            "min_stock": {"type": "number", "description": "Stock mínimo para alertas (por defecto 5)."},
                            "sku": {"type": "string", "description": "Código SKU opcional."},
                            "description": {"type": "string", "description": "Descripción opcional."},
                        },
                        "required": ["name", "selling_price"],
                    },
                },
            })

        if has_mod("inventory") and has_perm("products", "edit"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "update_product",
                    "description": "Actualiza precio de venta, costo, nombre, SKU o stock mínimo de un producto existente.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "product_id": {"type": "string", "description": "UUID exacto del producto obtenido de search_inventory."},
                            "name": {"type": "string"},
                            "selling_price": {"type": "number"},
                            "cost_price": {"type": "number"},
                            "min_stock": {"type": "number"},
                            "sku": {"type": "string"},
                        },
                        "required": ["product_id"],
                    },
                },
            })

        if has_mod("inventory") and has_perm("products", "adjust_stock"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "adjust_product_stock",
                    "description": "Suma o resta unidades al stock de un producto existente y sincroniza sus lotes automáticamente.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "product_id": {"type": "string", "description": "UUID exacto del producto."},
                            "delta": {"type": "number", "description": "Cantidad a sumar (positivo) o restar (negativo)."},
                            "reason": {"type": "string", "description": "Motivo del ajuste de inventario."},
                        },
                        "required": ["product_id", "delta"],
                    },
                },
            })

        if (has_mod("brands") and has_perm("brands", "create")) or (has_mod("categories") and has_perm("categories", "create")):
            tools.append({
                "type": "function",
                "function": {
                    "name": "create_brand_or_category",
                    "description": "Crea una nueva marca o categoría dentro de un negocio.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "kind": {"type": "string", "enum": ["brand", "category"]},
                            "name": {"type": "string", "description": "Nombre de la marca o categoría."},
                            "business": {"type": "string", "description": "Nombre o ID del negocio."},
                        },
                        "required": ["kind", "name"],
                    },
                },
            })

        if has_mod("purchases_expenses") and has_perm("expenses", "create"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "register_expense",
                    "description": "Registra un gasto operativo en un negocio.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio."},
                            "description": {"type": "string", "description": "Concepto o descripción del gasto."},
                            "amount": {"type": "number", "description": "Valor monetario del gasto (> 0)."},
                            "category": {"type": "string", "description": "Categoría (ej. Arriendo, Servicios, Nómina, Varios)."},
                            "payment_method": {"type": "string", "description": "Método de pago (EFECTIVO, TRANSFERENCIA, TARJETA)."},
                        },
                        "required": ["description", "amount"],
                    },
                },
            })

        if has_mod("customers") and has_perm("customers", "create"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "create_customer",
                    "description": "Registra un cliente nuevo en un negocio.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio."},
                            "name": {"type": "string", "description": "Nombre completo del cliente."},
                            "phone": {"type": "string"},
                            "email": {"type": "string"},
                            "document_number": {"type": "string"},
                        },
                        "required": ["name"],
                    },
                },
            })

    return tools


async def _log_ai_mutation(
    db: AsyncSession,
    user: User,
    business_id: Optional[uuid.UUID],
    entity: str,
    entity_id: str,
    summary: str,
    before: Optional[dict],
    after: Optional[dict],
):
    db.add(
        AuditLog(
            business_id=business_id,
            user_id=user.id,
            action="AI_ACTION",
            entity=entity,
            entity_id=entity_id,
            details={
                "summary": f"[Copiloto IA] {summary}",
                "method": "AI_TOOL",
                "path": "/api/v1/ai/chat",
                "before": before,
                "after": after,
                "changes": compute_diff(before, after),
            },
        )
    )


async def _execute_tool(
    tool_name: str,
    args: dict[str, Any],
    db: AsyncSession,
    user: User,
    businesses: list[Business],
    default_biz_id: Optional[uuid.UUID],
    hide_costs: bool,
) -> tuple[dict[str, Any], str]:
    biz_map = {b.id: b for b in businesses}
    allowed_biz_ids = list(biz_map.keys())

    if tool_name == "list_businesses":
        out = []
        for b in businesses:
            st = (
                await db.execute(
                    select(func.count(Product.id), func.coalesce(func.sum(Product.current_stock), 0))
                    .where(Product.business_id == b.id)
                )
            ).first()
            out.append({
                "id": str(b.id),
                "name": b.name,
                "currency": b.currency or "COP",
                "products_count": int(st[0] or 0) if st else 0,
                "total_stock": float(st[1] or 0) if st else 0.0,
            })
        return {"businesses": out}, f"Consultó {len(out)} negocio(s)"

    if tool_name == "search_inventory":
        q = (args.get("query") or "").strip()
        only_stock = bool(args.get("only_in_stock", False))
        limit = max(1, min(25, int(args.get("limit") or 12)))
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids

        stmt = (
            select(Product, Brand.name.label("brand_name"), Category.name.label("category_name"))
            .outerjoin(Brand, Brand.id == Product.brand_id)
            .outerjoin(Category, Category.id == Product.category_id)
            .where(Product.business_id.in_(biz_ids))
        )
        if q:
            like = f"%{q}%"
            stmt = stmt.where(
                or_(
                    Product.name.ilike(like),
                    Product.sku.ilike(like),
                    Product.barcode.ilike(like),
                    Brand.name.ilike(like),
                    Category.name.ilike(like),
                )
            )
        if only_stock:
            stmt = stmt.where(Product.current_stock > 0)
        stmt = stmt.order_by(Product.current_stock.desc(), Product.name.asc()).limit(limit)
        rows = (await db.execute(stmt)).all()
        items = []
        for p, brand_name, cat_name in rows:
            item = {
                "id": str(p.id),
                "business_id": str(p.business_id),
                "business_name": biz_map[p.business_id].name if p.business_id in biz_map else "",
                "name": p.name,
                "sku": p.sku,
                "brand": brand_name,
                "category": cat_name,
                "current_stock": float(p.current_stock or 0),
                "min_stock": float(p.min_stock or 0),
                "selling_price": float(p.selling_price or 0),
            }
            if not hide_costs:
                item["cost_price"] = float(p.cost_price or 0)
            items.append(item)
        return {"count": len(items), "items": items}, f"Buscó inventario ({len(items)} resultados)"

    if tool_name == "get_low_stock_alerts":
        limit = max(1, min(25, int(args.get("limit") or 15)))
        threshold = args.get("threshold")
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids

        stmt = select(Product).where(Product.business_id.in_(biz_ids))
        if threshold is not None:
            stmt = stmt.where(Product.current_stock <= float(threshold))
        else:
            stmt = stmt.where(Product.current_stock <= Product.min_stock)
        stmt = stmt.order_by(Product.current_stock.asc()).limit(limit)
        prods = (await db.execute(stmt)).scalars().all()
        items = [
            {
                "id": str(p.id),
                "business_name": biz_map[p.business_id].name if p.business_id in biz_map else "",
                "name": p.name,
                "sku": p.sku,
                "current_stock": float(p.current_stock or 0),
                "min_stock": float(p.min_stock or 0),
                "selling_price": float(p.selling_price or 0),
            }
            for p in prods
        ]
        return {"count": len(items), "alerts": items}, f"Revisó alertas de stock bajo ({len(items)})"

    if tool_name == "get_sales_summary":
        days = max(1, min(365, int(args.get("days") or 30)))
        since = datetime.now(timezone.utc) - timedelta(days=days)
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids

        summary_row = (
            await db.execute(
                select(
                    func.count(Sale.id),
                    func.coalesce(func.sum(Sale.total), 0),
                ).where(
                    Sale.business_id.in_(biz_ids),
                    Sale.created_at >= since,
                )
            )
        ).first()
        sales_count = int(summary_row[0] or 0) if summary_row else 0
        sales_total = float(summary_row[1] or 0) if summary_row else 0.0

        top_rows = (
            await db.execute(
                select(
                    Product.name,
                    func.coalesce(func.sum(SaleDetail.quantity), 0).label("qty"),
                    func.coalesce(func.sum(SaleDetail.subtotal), 0).label("rev"),
                )
                .join(Sale, Sale.id == SaleDetail.sale_id)
                .join(Product, Product.id == SaleDetail.product_id)
                .where(Sale.business_id.in_(biz_ids), Sale.created_at >= since)
                .group_by(Product.name)
                .order_by(func.sum(SaleDetail.subtotal).desc())
                .limit(5)
            )
        ).all()

        return {
            "days": days,
            "scope": target_biz.name if target_biz else "Todos los negocios",
            "sales_count": sales_count,
            "total_revenue": sales_total,
            "average_ticket": round(sales_total / sales_count, 2) if sales_count else 0.0,
            "top_products": [
                {"name": r[0], "units_sold": float(r[1] or 0), "revenue": float(r[2] or 0)}
                for r in top_rows
            ],
        }, f"Consultó ventas de últimos {days} días"

    if tool_name == "get_debts_and_expenses_summary":
        days = max(1, min(365, int(args.get("days") or 30)))
        since = datetime.now(timezone.utc) - timedelta(days=days)
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids

        debts = (
            await db.execute(
                select(Debt).where(Debt.business_id.in_(biz_ids), Debt.status != "PAID")
            )
        ).scalars().all()
        receivable = sum(float((d.total_amount or 0) - (d.paid_amount or 0)) for d in debts if (d.type or "").upper() == "RECEIVABLE")
        payable = sum(float((d.total_amount or 0) - (d.paid_amount or 0)) for d in debts if (d.type or "").upper() == "PAYABLE")

        exp_row = (
            await db.execute(
                select(func.count(Expense.id), func.coalesce(func.sum(Expense.amount), 0))
                .where(Expense.business_id.in_(biz_ids), Expense.created_at >= since)
            )
        ).first()
        return {
            "scope": target_biz.name if target_biz else "Todos los negocios",
            "pending_debts_count": len(debts),
            "total_receivable": round(receivable, 2),
            "total_payable": round(payable, 2),
            "expenses_last_days": days,
            "expenses_count": int(exp_row[0] or 0) if exp_row else 0,
            "expenses_total": float(exp_row[1] or 0) if exp_row else 0.0,
        }, "Consultó créditos y gastos"

    if tool_name == "search_contacts":
        ctype = (args.get("contact_type") or "customer").lower()
        q = (args.get("query") or "").strip()
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids
        model = Customer if ctype == "customer" else Supplier
        stmt = select(model).where(model.business_id.in_(biz_ids))
        if q:
            like = f"%{q}%"
            stmt = stmt.where(or_(model.name.ilike(like), model.phone.ilike(like)))
        rows = (await db.execute(stmt.limit(15))).scalars().all()
        return {
            "type": ctype,
            "items": [
                {
                    "id": str(r.id),
                    "business_name": biz_map[r.business_id].name if r.business_id in biz_map else "",
                    "name": r.name,
                    "phone": r.phone,
                    "email": getattr(r, "email", None),
                }
                for r in rows
            ],
        }, f"Buscó {ctype}s ({len(rows)})"

    if tool_name == "create_product":
        biz = _resolve_target_business(businesses, args.get("business"), default_biz_id)
        if not biz:
            return {"error": "Indica exactamente en qué negocio deseas crear el producto."}, "Faltó especificar negocio"
        name = (args.get("name") or "").strip()
        if not name:
            return {"error": "El nombre del producto es obligatorio."}, "Nombre faltante"
        sell = float(args.get("selling_price") or 0)
        cost = float(args.get("cost_price") or 0)
        stock = max(0.0, float(args.get("current_stock") or 0))
        min_stock = max(0.0, float(args.get("min_stock") if args.get("min_stock") is not None else 5))
        prod = Product(
            business_id=biz.id,
            name=name,
            sku=(args.get("sku") or "").strip() or None,
            description=(args.get("description") or "").strip() or None,
            cost_price=cost,
            selling_price=sell,
            current_stock=stock,
            min_stock=min_stock,
        )
        db.add(prod)
        await db.flush()
        if stock > 0:
            db.add(
                ProductBatch(
                    business_id=biz.id,
                    product_id=prod.id,
                    current_stock=stock,
                    cost_price=cost,
                    selling_price=sell,
                )
            )
        after = serialize_orm_instance(prod)
        await _log_ai_mutation(db, user, biz.id, "Product", str(prod.id), f'Creó producto "{name}"', None, after)
        await db.commit()
        return {"status": "created", "product": after, "business_name": biz.name}, f'Creó producto "{name}" en {biz.name}'

    if tool_name == "update_product":
        try:
            pid = uuid.UUID(str(args.get("product_id")))
        except ValueError:
            return {"error": "product_id inválido"}, "ID inválido"
        prod = await db.get(Product, pid)
        if not prod or prod.business_id not in biz_map:
            return {"error": "Producto no encontrado o sin acceso"}, "Producto no encontrado"
        before = serialize_orm_instance(prod)
        if args.get("name"):
            prod.name = str(args["name"]).strip()
        if args.get("selling_price") is not None:
            prod.selling_price = float(args["selling_price"])
        if args.get("cost_price") is not None:
            prod.cost_price = float(args["cost_price"])
        if args.get("min_stock") is not None:
            prod.min_stock = float(args["min_stock"])
        if args.get("sku") is not None:
            prod.sku = str(args["sku"]).strip() or None
        await db.flush()
        after = serialize_orm_instance(prod)
        await _log_ai_mutation(db, user, prod.business_id, "Product", str(prod.id), f'Actualizó producto "{prod.name}"', before, after)
        await db.commit()
        return {"status": "updated", "product": after}, f'Actualizó "{prod.name}"'

    if tool_name == "adjust_product_stock":
        try:
            pid = uuid.UUID(str(args.get("product_id")))
        except ValueError:
            return {"error": "product_id inválido"}, "ID inválido"
        prod = await db.get(Product, pid)
        if not prod or prod.business_id not in biz_map:
            return {"error": "Producto no encontrado o sin acceso"}, "Producto no encontrado"
        delta = float(args.get("delta") or 0)
        if delta == 0:
            return {"error": "La cantidad a ajustar no puede ser 0"}, "Ajuste en cero"
        before = serialize_orm_instance(prod)
        prev_stock = float(prod.current_stock or 0)
        new_stock = max(0.0, prev_stock + delta)
        prod.current_stock = new_stock

        # Mantener lotes sincronizados para evitar bloqueos en POS
        batches = (
            await db.execute(
                select(ProductBatch)
                .where(ProductBatch.product_id == prod.id)
                .order_by(ProductBatch.created_at.desc())
            )
        ).scalars().all()
        if delta > 0:
            if batches:
                batches[0].current_stock = float(batches[0].current_stock or 0) + delta
            else:
                db.add(
                    ProductBatch(
                        business_id=prod.business_id,
                        product_id=prod.id,
                        current_stock=new_stock,
                        cost_price=float(prod.cost_price or 0),
                        selling_price=float(prod.selling_price or 0),
                    )
                )
        else:
            to_deduct = abs(delta)
            for b in reversed(batches):
                b_stock = float(b.current_stock or 0)
                if b_stock <= 0:
                    continue
                take = min(b_stock, to_deduct)
                b.current_stock = b_stock - take
                to_deduct -= take
                if to_deduct <= 0:
                    break

        db.add(
            InventoryMovement(
                business_id=prod.business_id,
                product_id=prod.id,
                user_id=user.id,
                movement_type="ENTRADA_AJUSTE_IA" if delta > 0 else "SALIDA_AJUSTE_IA",
                quantity=abs(delta),
                previous_stock=prev_stock,
                new_stock=new_stock,
                reason=(args.get("reason") or "Ajuste ejecutado por Copiloto IA").strip(),
            )
        )
        await db.flush()
        after = serialize_orm_instance(prod)
        await _log_ai_mutation(db, user, prod.business_id, "Product", str(prod.id), f'Ajustó stock de "{prod.name}" ({prev_stock} -> {new_stock})', before, after)
        await db.commit()
        return {"status": "adjusted", "product_name": prod.name, "previous_stock": prev_stock, "new_stock": new_stock}, f'Ajustó stock "{prod.name}" ({prev_stock:g} → {new_stock:g})'

    if tool_name == "create_brand_or_category":
        biz = _resolve_target_business(businesses, args.get("business"), default_biz_id)
        if not biz:
            return {"error": "Indica en qué negocio deseas crear la marca o categoría."}, "Faltó negocio"
        kind = (args.get("kind") or "").lower()
        name = (args.get("name") or "").strip()
        if not name:
            return {"error": "El nombre es obligatorio."}, "Nombre faltante"
        obj = Brand(business_id=biz.id, name=name) if kind == "brand" else Category(business_id=biz.id, name=name)
        db.add(obj)
        await db.flush()
        after = serialize_orm_instance(obj)
        entity_label = "Brand" if kind == "brand" else "Category"
        es_label = "marca" if kind == "brand" else "categoría"
        await _log_ai_mutation(db, user, biz.id, entity_label, str(obj.id), f'Creó {es_label} "{name}"', None, after)
        await db.commit()
        return {"status": "created", "kind": kind, "item": after, "business_name": biz.name}, f'Creó {es_label} "{name}" en {biz.name}'

    if tool_name == "register_expense":
        biz = _resolve_target_business(businesses, args.get("business"), default_biz_id)
        if not biz:
            return {"error": "Indica en qué negocio registrar el gasto."}, "Faltó negocio"
        desc = (args.get("description") or "").strip()
        amount = float(args.get("amount") or 0)
        if not desc or amount <= 0:
            return {"error": "Descripción y monto mayor a 0 son obligatorios."}, "Datos incompletos"
        exp = Expense(
            business_id=biz.id,
            user_id=user.id,
            description=desc,
            amount=amount,
            category=(args.get("category") or "Varios").strip(),
            payment_method=(args.get("payment_method") or "EFECTIVO").strip().upper(),
        )
        db.add(exp)
        await db.flush()
        after = serialize_orm_instance(exp)
        await _log_ai_mutation(db, user, biz.id, "Expense", str(exp.id), f'Registró gasto "{desc}" por {amount}', None, after)
        await db.commit()
        return {"status": "created", "expense": after, "business_name": biz.name}, f'Registró gasto "{desc}" (${amount:,.0f})'

    if tool_name == "create_customer":
        biz = _resolve_target_business(businesses, args.get("business"), default_biz_id)
        if not biz:
            return {"error": "Indica en qué negocio registrar el cliente."}, "Faltó negocio"
        name = (args.get("name") or "").strip()
        if not name:
            return {"error": "El nombre del cliente es obligatorio."}, "Nombre faltante"
        cust = Customer(
            business_id=biz.id,
            name=name,
            phone=(args.get("phone") or "").strip() or None,
            email=(args.get("email") or "").strip() or None,
            document_number=(args.get("document_number") or "").strip() or None,
        )
        db.add(cust)
        await db.flush()
        after = serialize_orm_instance(cust)
        await _log_ai_mutation(db, user, biz.id, "Customer", str(cust.id), f'Creó cliente "{name}"', None, after)
        await db.commit()
        return {"status": "created", "customer": after, "business_name": biz.name}, f'Creó cliente "{name}"'

    return {"error": f"Herramienta desconocida: {tool_name}"}, tool_name


@router.get("/status")
async def get_ai_copilot_status(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    api_key, model = await _get_groq_runtime_config(db)
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    config = await get_effective_tenant_config(db, current_user)
    ai_sub = config.get("ai_subscription", {})
    module_on = is_superadmin or bool(config.get("enabled_modules", {}).get("ai_copilot", False))
    can_view = is_superadmin or check_permission_allowed(config, "ai_copilot", "view")
    can_query = is_superadmin or check_permission_allowed(config, "ai_copilot", "query")
    can_exec = is_superadmin or check_permission_allowed(config, "ai_copilot", "execute_actions")

    visible = bool(is_superadmin or (module_on and can_view and ai_sub.get("is_active", False)))
    return {
        "visible": visible,
        "provider_configured": bool(api_key),
        "model": model,
        "module_enabled": module_on,
        "permissions": {
            "view": can_view,
            "query": can_query,
            "execute_actions": can_exec,
        },
        "subscription": ai_sub,
    }


@router.post("/chat")
async def chat_with_copilot(
    request: Request,
    payload: CopilotChatRequest,
    current_user: User = Depends(get_current_user),
    _access: User = Depends(require_access("ai_copilot", "ai_copilot", "view")),
    db: AsyncSession = Depends(get_db),
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    config = await get_effective_tenant_config(db, current_user)

    if not is_superadmin and not check_permission_allowed(config, "ai_copilot", "query"):
        raise HTTPException(status_code=403, detail="Tu cuenta no tiene permiso para consultar datos con el Copiloto IA")

    # Verificar cupo mensual del dueño
    owner_cfg_row: Optional[TenantConfig] = None
    now_month = datetime.now(timezone.utc).strftime("%Y-%m")
    if not is_superadmin:
        owner_id = await resolve_owner_id_for_user(db, current_user)
        if owner_id:
            owner_cfg_row = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
            ).scalar_one_or_none()
        if owner_cfg_row:
            if owner_cfg_row.ai_usage_month != now_month:
                owner_cfg_row.ai_usage_month = now_month
                owner_cfg_row.ai_messages_used_this_month = 0
            limit = owner_cfg_row.ai_monthly_message_limit
            if limit and limit > 0 and owner_cfg_row.ai_messages_used_this_month >= limit:
                raise HTTPException(
                    status_code=429,
                    detail=f"Has alcanzado el límite mensual de {limit} consultas de tu suscripción de Copiloto IA.",
                )

    api_key, model = await _get_groq_runtime_config(db)
    if not api_key:
        return {
            "reply": "El Copiloto IA aún no tiene configurada la API Key de Groq. Pídele al SuperAdmin que la ingrese en Panel SuperAdmin → Copiloto IA (Groq) o en el archivo .env del servidor.",
            "actions_executed": [],
            "needs_api_key": True,
            "usage": config.get("ai_subscription", {}),
        }

    # Resolver negocio activo por defecto si viene en body o header
    raw_biz = payload.business_id or request.headers.get("X-Business-ID") or request.headers.get("x-business-id")
    default_biz_id: Optional[uuid.UUID] = None
    if raw_biz:
        try:
            default_biz_id = uuid.UUID(raw_biz)
        except ValueError:
            default_biz_id = None

    businesses = await _get_accessible_businesses(db, current_user)
    active_biz = next((b for b in businesses if b.id == default_biz_id), None)
    hide_costs = await is_user_employee(db, current_user) and not check_permission_allowed(config, "products", "edit")
    tools = _build_allowed_tools(config, is_superadmin)
    brand_name = config.get("branding", {}).get("brand_name") or "360PARTES"

    biz_names_str = ", ".join(b.name for b in businesses[:20]) or "Ninguno"
    system_prompt = (
        f"Eres el Copiloto IA oficial integrado en {brand_name}. "
        f"Usuario actual: {current_user.first_name} {current_user.last_name} ({'SuperAdmin' if is_superadmin else 'Usuario'}). "
        f"Negocio activo seleccionado: {active_biz.name if active_biz else 'Vista global (sin negocio fijo)'}. "
        f"Negocios accesibles ({len(businesses)}): {biz_names_str}. "
        "REGLAS ESTRICTAS:\n"
        "1. Responde siempre en español claro, directo y profesional.\n"
        "2. Usa SIEMPRE las herramientas disponibles para consultar datos reales de la base de datos antes de responder cifras, precios, stock o ventas. Nunca inventes números ni productos.\n"
        "3. Si el usuario pide modificar, crear o ajustar registros y tienes la herramienta habilitada, primero busca el registro si necesitas su UUID, ejecuta la acción y confirma exactamente qué cambió.\n"
        "4. Si el usuario pide algo para lo cual no tienes herramienta habilitada (por permisos o módulos), indícale amablemente que su plan o permisos no incluyen esa acción.\n"
        "5. Formatea precios en pesos/moneda con separadores de miles legibles y usa listas cortas y claras."
    )

    llm_messages: list[dict[str, Any]] = [{"role": "system", "content": system_prompt}]
    for m in payload.messages[-16:]:
        llm_messages.append({"role": m.role, "content": m.content})

    actions_executed: list[dict[str, str]] = []
    final_reply = ""

    async with httpx.AsyncClient(timeout=45.0) as client:
        for _turn in range(5):
            req_body: dict[str, Any] = {
                "model": model,
                "messages": llm_messages,
                "temperature": 0.2,
                "max_tokens": 1024,
            }
            if tools:
                req_body["tools"] = tools
                req_body["tool_choice"] = "auto"

            try:
                resp = await client.post(
                    GROQ_CHAT_URL,
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json=req_body,
                )
            except httpx.RequestError as exc:
                raise HTTPException(status_code=502, detail=f"No se pudo conectar con Groq: {exc}")

            if resp.status_code == 401:
                raise HTTPException(status_code=502, detail="La API Key de Groq es inválida o fue revocada.")
            if resp.status_code >= 400:
                detail = resp.text[:300]
                raise HTTPException(status_code=502, detail=f"Error de Groq ({resp.status_code}): {detail}")

            data = resp.json()
            choice = (data.get("choices") or [{}])[0]
            msg = choice.get("message") or {}
            tool_calls = msg.get("tool_calls") or []

            if not tool_calls:
                final_reply = (msg.get("content") or "").strip() or "Listo, operación completada."
                break

            llm_messages.append({
                "role": "assistant",
                "content": msg.get("content") or "",
                "tool_calls": tool_calls,
            })

            allowed_tool_names = {t["function"]["name"] for t in tools}
            for tc in tool_calls:
                fn = tc.get("function") or {}
                t_name = fn.get("name") or ""
                raw_args = fn.get("arguments") or "{}"
                try:
                    parsed_args = json.loads(raw_args) if isinstance(raw_args, str) else (raw_args or {})
                except json.JSONDecodeError:
                    parsed_args = {}

                if t_name not in allowed_tool_names:
                    tool_result = {"error": "No tienes permisos para ejecutar esta herramienta."}
                    summary = f"Bloqueado ({t_name})"
                else:
                    tool_result, summary = await _execute_tool(
                        t_name, parsed_args, db, current_user, businesses, default_biz_id, hide_costs
                    )
                actions_executed.append({"tool": t_name, "summary": summary})
                llm_messages.append({
                    "role": "tool",
                    "tool_call_id": tc.get("id") or f"call_{uuid.uuid4().hex[:8]}",
                    "name": t_name,
                    "content": json.dumps(tool_result, ensure_ascii=False, default=str),
                })
        else:
            final_reply = "Ejecuté las acciones solicitadas. ¿Deseas que revise algún detalle adicional?"

    # Incrementar contador mensual
    if owner_cfg_row is not None:
        owner_cfg_row.ai_usage_month = now_month
        owner_cfg_row.ai_messages_used_this_month = int(owner_cfg_row.ai_messages_used_this_month or 0) + 1
        await db.commit()

    refreshed_cfg = await get_effective_tenant_config(db, current_user)
    return {
        "reply": final_reply,
        "actions_executed": actions_executed,
        "needs_api_key": False,
        "usage": refreshed_cfg.get("ai_subscription", {}),
    }
