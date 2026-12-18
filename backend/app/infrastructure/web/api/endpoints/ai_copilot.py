from datetime import datetime, timedelta, timezone
import json
from typing import Any, List, Optional
import uuid

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import select, func, or_, delete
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
from app.infrastructure.database.models.ai_memory import AIMemory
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


async def _build_live_business_brief(db: AsyncSession, businesses: list[Business]) -> str:
    """Resumen vivo compacto de todos los negocios del dueño para contexto inmediato."""
    if not businesses:
        return "Sin negocios activos."
    biz_ids = [b.id for b in businesses]
    since_30d = datetime.now(timezone.utc) - timedelta(days=30)

    prod_rows = (
        await db.execute(
            select(
                Product.business_id,
                func.count(Product.id),
                func.coalesce(func.sum(Product.current_stock), 0),
                func.count(Product.id).filter(Product.current_stock <= Product.min_stock),
            )
            .where(Product.business_id.in_(biz_ids))
            .group_by(Product.business_id)
        )
    ).all()
    prod_map = {r[0]: (int(r[1] or 0), float(r[2] or 0), int(r[3] or 0)) for r in prod_rows}

    sales_rows = (
        await db.execute(
            select(
                Sale.business_id,
                func.count(Sale.id),
                func.coalesce(func.sum(Sale.total), 0),
            )
            .where(Sale.business_id.in_(biz_ids), Sale.created_at >= since_30d)
            .group_by(Sale.business_id)
        )
    ).all()
    sales_map = {r[0]: (int(r[1] or 0), float(r[2] or 0)) for r in sales_rows}

    lines = []
    for b in businesses[:25]:
        p_cnt, u_cnt, low_cnt = prod_map.get(b.id, (0, 0.0, 0))
        s_cnt, s_rev = sales_map.get(b.id, (0, 0.0))
        lines.append(
            f"- {b.name} ({b.currency or 'COP'}): {p_cnt} ítems ({u_cnt:g} unid., {low_cnt} bajo stock) | 30d: {s_cnt} ventas (${s_rev:,.0f})"
        )
    return "\n".join(lines)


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
                "description": "Lista los negocios accesibles con conteo de productos, stock total y moneda.",
                "parameters": {"type": "object", "properties": {}},
            },
        })

        tools.append({
            "type": "function",
            "function": {
                "name": "compare_businesses_performance",
                "description": "Compara el rendimiento de TODOS los negocios del dueño lado a lado (ventas, ingresos, gastos, balance neto, valor del inventario y alertas de stock) en los últimos N días.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "days": {"type": "integer", "description": "Ventana de días (ej. 7, 30, 90). Por defecto 30."},
                    },
                },
            },
        })

        tools.append({
            "type": "function",
            "function": {
                "name": "save_business_memory",
                "description": "Guarda un hecho, regla de negocio, margen objetivo, proveedor preferido o preferencia que el dueño mencionó para recordarlo en futuras conversaciones.",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "fact": {"type": "string", "description": "Hecho o regla concreta a recordar (claro y conciso)."},
                        "category": {
                            "type": "string",
                            "enum": ["pricing_rule", "supplier_note", "preference", "goal", "business_context"],
                            "description": "Categoría del aprendizaje.",
                        },
                        "business": {"type": "string", "description": "Nombre del negocio al que aplica (opcional; omitir si es global)."},
                    },
                    "required": ["fact"],
                },
            },
        })

        tools.append({
            "type": "function",
            "function": {
                "name": "list_business_memories",
                "description": "Lista todos los hechos y reglas de negocio que el Copiloto ha aprendido para este dueño.",
                "parameters": {"type": "object", "properties": {}},
            },
        })

        if has_mod("inventory") or has_mod("availability"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "search_inventory",
                    "description": "Busca productos en el inventario por nombre, SKU, código de barras, marca o categoría.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {"type": "string", "description": "Texto a buscar (nombre, SKU, marca o categoría)."},
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "only_in_stock": {"type": "boolean", "description": "Solo productos con stock > 0."},
                            "limit": {"type": "integer", "description": "Cantidad máxima (1-25)."},
                        },
                    },
                },
            })
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_low_stock_alerts",
                    "description": "Obtiene productos agotados o con stock bajo (<= min_stock o umbral dado).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "threshold": {"type": "number", "description": "Umbral máximo de stock opcional."},
                            "limit": {"type": "integer", "description": "Máximo de resultados (1-25)."},
                        },
                    },
                },
            })
            tools.append({
                "type": "function",
                "function": {
                    "name": "find_stock_transfer_opportunities",
                    "description": "Analiza TODOS los negocios para detectar productos agotados o con stock bajo en una sede que tienen excedente disponible en otra sede del mismo dueño, sugiriendo traslados internos.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "query": {"type": "string", "description": "Filtro opcional por nombre/SKU de producto."},
                            "limit": {"type": "integer", "description": "Máximo de oportunidades a devolver (1-20)."},
                        },
                    },
                },
            })
            tools.append({
                "type": "function",
                "function": {
                    "name": "analyze_inventory_health",
                    "description": "Evalúa la salud financiera del inventario: valorización a costo y venta, margen potencial e inventario estancado (productos con stock sin ninguna venta en los últimos N días).",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "days": {"type": "integer", "description": "Días sin ventas para considerar producto estancado (por defecto 30)."},
                        },
                    },
                },
            })

        if has_mod("pos") or has_mod("dashboard"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_sales_summary",
                    "description": "Obtiene resumen de ventas (total vendido, cantidad, ticket promedio y top productos) en los últimos N días.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "days": {"type": "integer", "description": "Días hacia atrás (1, 7, 30, etc.)."},
                        },
                    },
                },
            })

        if has_mod("debts") or has_mod("purchases_expenses"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "get_debts_and_expenses_summary",
                    "description": "Resume cuentas por cobrar, cuentas por pagar y gastos recientes.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string", "description": "Nombre o ID del negocio (opcional)."},
                            "days": {"type": "integer", "description": "Días para filtrar gastos (por defecto 30)."},
                        },
                    },
                },
            })

        if has_mod("customers") or has_mod("suppliers"):
            tools.append({
                "type": "function",
                "function": {
                    "name": "search_contacts",
                    "description": "Busca clientes o proveedores por nombre o teléfono.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "contact_type": {"type": "string", "enum": ["customer", "supplier"]},
                            "query": {"type": "string"},
                            "business": {"type": "string"},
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
                    "description": "Crea un producto nuevo en un negocio con precio de venta, costo y stock inicial.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "business": {"type": "string"},
                            "name": {"type": "string"},
                            "selling_price": {"type": "number"},
                            "cost_price": {"type": "number"},
                            "current_stock": {"type": "number"},
                            "min_stock": {"type": "number"},
                            "sku": {"type": "string"},
                            "description": {"type": "string"},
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
                            "product_id": {"type": "string"},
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
                    "description": "Suma o resta unidades al stock de un producto existente y sincroniza lotes automáticamente.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "product_id": {"type": "string"},
                            "delta": {"type": "number"},
                            "reason": {"type": "string"},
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
                            "name": {"type": "string"},
                            "business": {"type": "string"},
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
                            "business": {"type": "string"},
                            "description": {"type": "string"},
                            "amount": {"type": "number"},
                            "category": {"type": "string"},
                            "payment_method": {"type": "string"},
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
                            "business": {"type": "string"},
                            "name": {"type": "string"},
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
    owner_id: uuid.UUID,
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

    if tool_name == "compare_businesses_performance":
        days = max(1, min(365, int(args.get("days") or 30)))
        since = datetime.now(timezone.utc) - timedelta(days=days)
        ranking = []
        for b in businesses:
            s_row = (
                await db.execute(
                    select(func.count(Sale.id), func.coalesce(func.sum(Sale.total), 0))
                    .where(Sale.business_id == b.id, Sale.created_at >= since)
                )
            ).first()
            e_row = (
                await db.execute(
                    select(func.coalesce(func.sum(Expense.amount), 0))
                    .where(Expense.business_id == b.id, Expense.created_at >= since)
                )
            ).scalar() or 0
            p_row = (
                await db.execute(
                    select(
                        func.count(Product.id),
                        func.coalesce(func.sum(Product.current_stock * Product.selling_price), 0),
                        func.count(Product.id).filter(Product.current_stock <= Product.min_stock),
                    ).where(Product.business_id == b.id)
                )
            ).first()
            rev = float(s_row[1] or 0) if s_row else 0.0
            exp = float(e_row or 0)
            ranking.append({
                "business_name": b.name,
                "currency": b.currency or "COP",
                "sales_count": int(s_row[0] or 0) if s_row else 0,
                "revenue": round(rev, 2),
                "expenses": round(exp, 2),
                "net_flow": round(rev - exp, 2),
                "products_count": int(p_row[0] or 0) if p_row else 0,
                "inventory_retail_value": round(float(p_row[1] or 0), 2) if p_row else 0.0,
                "low_stock_alerts": int(p_row[2] or 0) if p_row else 0,
            })
        ranking.sort(key=lambda x: x["revenue"], reverse=True)
        return {"days": days, "businesses_ranking": ranking}, f"Comparó {len(ranking)} negocios ({days}d)"

    if tool_name == "find_stock_transfer_opportunities":
        q = (args.get("query") or "").strip().lower()
        limit = max(1, min(20, int(args.get("limit") or 12)))
        prods = (
            await db.execute(select(Product).where(Product.business_id.in_(allowed_biz_ids)))
        ).scalars().all()

        by_key: dict[str, list[Product]] = {}
        for p in prods:
            norm = (p.name or "").strip().lower()
            if q and q not in norm and q not in (p.sku or "").lower():
                continue
            by_key.setdefault(norm, []).append(p)

        opportunities = []
        for norm_name, group in by_key.items():
            if len(group) < 2:
                continue
            needy = [p for p in group if float(p.current_stock or 0) <= float(p.min_stock or 2)]
            donors = [p for p in group if float(p.current_stock or 0) > max(float(p.min_stock or 2) + 2, 4)]
            if not needy or not donors:
                continue
            donors.sort(key=lambda x: float(x.current_stock or 0), reverse=True)
            best_donor = donors[0]
            for target in needy:
                if target.business_id == best_donor.business_id:
                    continue
                surplus = max(1, int(float(best_donor.current_stock or 0) - max(float(best_donor.min_stock or 2), 2)))
                suggested = min(surplus, max(2, int(float(target.min_stock or 5) - float(target.current_stock or 0) + 2)))
                opportunities.append({
                    "product_name": target.name,
                    "from_business": biz_map[best_donor.business_id].name,
                    "from_stock": float(best_donor.current_stock or 0),
                    "to_business": biz_map[target.business_id].name,
                    "to_stock": float(target.current_stock or 0),
                    "suggested_transfer_qty": suggested,
                })
        opportunities.sort(key=lambda x: (x["to_stock"], -x["from_stock"]))
        return {
            "total_opportunities": len(opportunities),
            "opportunities": opportunities[:limit],
        }, f"Detectó {len(opportunities)} oportunidades de traslado"

    if tool_name == "analyze_inventory_health":
        days = max(7, min(365, int(args.get("days") or 30)))
        since = datetime.now(timezone.utc) - timedelta(days=days)
        target_biz = _resolve_target_business(businesses, args.get("business"), default_biz_id if args.get("business") else None)
        biz_ids = [target_biz.id] if target_biz else allowed_biz_ids

        prods = (
            await db.execute(select(Product).where(Product.business_id.in_(biz_ids)))
        ).scalars().all()

        sold_ids = set(
            (
                await db.execute(
                    select(SaleDetail.product_id)
                    .join(Sale, Sale.id == SaleDetail.sale_id)
                    .where(Sale.business_id.in_(biz_ids), Sale.created_at >= since)
                    .distinct()
                )
            ).scalars().all()
        )

        total_cost_val = 0.0
        total_retail_val = 0.0
        dead_stock = []
        for p in prods:
            st = float(p.current_stock or 0)
            cp = float(p.cost_price or 0)
            sp = float(p.selling_price or 0)
            total_cost_val += st * cp
            total_retail_val += st * sp
            if st > 0 and p.id not in sold_ids:
                dead_stock.append({
                    "business": biz_map[p.business_id].name if p.business_id in biz_map else "",
                    "name": p.name,
                    "stock": st,
                    "tied_up_retail_value": round(st * sp, 2),
                })

        dead_stock.sort(key=lambda x: x["tied_up_retail_value"], reverse=True)
        result = {
            "scope": target_biz.name if target_biz else "Todos los negocios",
            "days_analyzed": days,
            "total_products": len(prods),
            "inventory_retail_value": round(total_retail_val, 2),
            "dead_stock_count": len(dead_stock),
            "top_dead_stock": dead_stock[:10],
        }
        if not hide_costs:
            result["inventory_cost_value"] = round(total_cost_val, 2)
            result["potential_gross_profit"] = round(total_retail_val - total_cost_val, 2)
            result["avg_margin_pct"] = round(((total_retail_val - total_cost_val) / total_retail_val) * 100, 1) if total_retail_val > 0 else 0.0
        return result, f"Analizó salud de inventario ({len(dead_stock)} sin rotación)"

    if tool_name == "save_business_memory":
        fact = (args.get("fact") or "").strip()
        if not fact:
            return {"error": "El hecho a recordar no puede estar vacío"}, "Memoria vacía"
        cat = (args.get("category") or "business_context").strip()
        target_biz = _resolve_target_business(businesses, args.get("business"), None) if args.get("business") else None
        # Evitar duplicados exactos
        existing = (
            await db.execute(
                select(AIMemory).where(
                    AIMemory.owner_id == owner_id,
                    func.lower(AIMemory.fact) == fact.lower(),
                )
            )
        ).scalar_one_or_none()
        if existing:
            return {"status": "already_saved", "id": str(existing.id), "fact": existing.fact}, "Ya estaba en memoria"
        mem = AIMemory(
            owner_id=owner_id,
            business_id=target_biz.id if target_biz else None,
            category=cat,
            fact=fact,
            source="auto_learned",
        )
        db.add(mem)
        await db.commit()
        return {"status": "saved", "id": str(mem.id), "fact": fact, "category": cat}, f"Aprendió y guardó en memoria ({cat})"

    if tool_name == "list_business_memories":
        mems = (
            await db.execute(
                select(AIMemory).where(AIMemory.owner_id == owner_id).order_by(AIMemory.created_at.desc()).limit(30)
            )
        ).scalars().all()
        return {
            "count": len(mems),
            "memories": [
                {
                    "id": str(m.id),
                    "category": m.category,
                    "business": biz_map[m.business_id].name if m.business_id in biz_map else "Global",
                    "fact": m.fact,
                }
                for m in mems
            ],
        }, f"Consultó memoria ({len(mems)} recuerdos)"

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
                select(func.count(Sale.id), func.coalesce(func.sum(Sale.total), 0))
                .where(Sale.business_id.in_(biz_ids), Sale.created_at >= since)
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
                .limit(6)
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
            return {"error": "Indica en qué negocio deseas crear el producto."}, "Faltó especificar negocio"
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


@router.get("/memories")
async def list_memories(
    current_user: User = Depends(get_current_user),
    _access: User = Depends(require_access("ai_copilot", "ai_copilot", "view")),
    db: AsyncSession = Depends(get_db),
):
    owner_id = (await resolve_owner_id_for_user(db, current_user)) or current_user.id
    rows = (
        await db.execute(
            select(AIMemory).where(AIMemory.owner_id == owner_id).order_by(AIMemory.created_at.desc()).limit(50)
        )
    ).scalars().all()
    return [
        {
            "id": str(m.id),
            "category": m.category,
            "fact": m.fact,
            "business_id": str(m.business_id) if m.business_id else None,
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in rows
    ]


@router.delete("/memories/{memory_id}")
async def delete_memory(
    memory_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    _access: User = Depends(require_access("ai_copilot", "ai_copilot", "view")),
    db: AsyncSession = Depends(get_db),
):
    owner_id = (await resolve_owner_id_for_user(db, current_user)) or current_user.id
    await db.execute(delete(AIMemory).where(AIMemory.id == memory_id, AIMemory.owner_id == owner_id))
    await db.commit()
    return {"status": "ok"}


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

    owner_id = (await resolve_owner_id_for_user(db, current_user)) or current_user.id
    memories_count = (
        await db.execute(select(func.count(AIMemory.id)).where(AIMemory.owner_id == owner_id))
    ).scalar() or 0

    visible = bool(is_superadmin or (module_on and can_view and ai_sub.get("is_active", False)))
    return {
        "visible": visible,
        "provider_configured": bool(api_key),
        "model": model,
        "module_enabled": module_on,
        "memories_count": int(memories_count),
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

    owner_id = (await resolve_owner_id_for_user(db, current_user)) or current_user.id
    owner_cfg_row: Optional[TenantConfig] = None
    now_month = datetime.now(timezone.utc).strftime("%Y-%m")
    if not is_superadmin:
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
    # Soporte BYOK por tenant (cifrado en TenantConfig)
    if owner_cfg_row and owner_cfg_row.ai_custom_api_key_encrypted:
        from app.core.secrets import decrypt_secret
        custom_key = (decrypt_secret(owner_cfg_row.ai_custom_api_key_encrypted) or "").strip()
        if custom_key:
            api_key = custom_key
    ai_cfg = (config.get("settings") or {}).get("ai") or {}
    if ai_cfg.get("model"):
        model = str(ai_cfg["model"]).strip()

    if not api_key:
        return {
            "reply": "El Copiloto IA aún no tiene configurada la API Key de Groq. Configúrala en Panel SuperAdmin o en Ajustes → IA (BYOK).",
            "actions_executed": [],
            "needs_api_key": True,
            "usage": config.get("ai_subscription", {}),
        }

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

    # Inyectar fotografía viva de TODOS los negocios + memoria persistente aprendida
    live_brief = await _build_live_business_brief(db, businesses)
    memories = (
        await db.execute(
            select(AIMemory).where(AIMemory.owner_id == owner_id).order_by(AIMemory.created_at.desc()).limit(25)
        )
    ).scalars().all()
    memories_block = (
        "\n".join(f"- [{m.category.upper()}] {m.fact}" for m in memories)
        if memories
        else "Aún no hay reglas guardadas; aprende automáticamente cuando el dueño comparta criterios, márgenes, proveedores o preferencias."
    )

    custom_ai_instructions = (ai_cfg.get("system_instructions") or "").strip()
    custom_ai_block = (
        f"\nINSTRUCCIONES PERSONALIZADAS DEL NEGOCIO ({ai_cfg.get('tone') or 'directo'}):\n{custom_ai_instructions}\n"
        if custom_ai_instructions
        else ""
    )

    system_prompt = (
        f"Eres el Director Operativo IA (Copiloto) integrado en {brand_name}.\n"
        f"Usuario: {current_user.first_name} {current_user.last_name} ({'SuperAdmin' if is_superadmin else 'Propietario/Equipo'}).\n"
        f"Sede actualmente abierta: {active_biz.name if active_biz else 'Vista Global Multi-Negocio'}.\n\n"
        f"{custom_ai_block}"
        f"ESTADO EN VIVO DE LOS NEGOCIOS ({len(businesses)} sedes):\n{live_brief}\n\n"
        f"MEMORIA PERSISTENTE APRENDIDA DE ESTE DUEÑO:\n{memories_block}\n\n"
        "ESTILO Y COMPORTAMIENTO ESTRICTO (ANTI-RESPUESTAS GENÉRICAS):\n"
        "1. CERO relleno robótico: NO digas '¡Claro!', 'Con mucho gusto', 'Como asistente de IA', ni 'Espero haberte ayudado'. Ve directo al dato y al diagnóstico.\n"
        "2. Piensa como un Director de Operaciones multi-sede: relaciona los datos entre negocios (detecta sedes líderes, alertas críticas, inventario estancado y traslados internos posibles).\n"
        "3. Usa siempre las herramientas reales antes de afirmar cifras exactas, precios o stock. Nunca inventes números.\n"
        "4. APRENDIZAJE CONTINUO: cuando el dueño mencione una regla de negocio, margen objetivo, proveedor clave, preferencia de reporte o meta (ej. 'recuerda que...', 'mi margen mínimo es...', 'prefiero...'), llama automáticamente a `save_business_memory` y confírmalo brevemente.\n"
        "5. Cuando ejecutes una modificación (crear producto, cambiar precio, ajustar stock, registrar gasto), indica con precisión qué valor había antes y cuál quedó después.\n"
        "6. Cierra con 1 recomendación concreta o siguiente acción útil basada en los datos reales (solo cuando aporte valor real, nunca repetitiva)."
    )

    llm_messages: list[dict[str, Any]] = [{"role": "system", "content": system_prompt}]
    for m in payload.messages[-16:]:
        llm_messages.append({"role": m.role, "content": m.content})

    actions_executed: list[dict[str, str]] = []
    final_reply = ""

    async with httpx.AsyncClient(timeout=45.0) as client:
        for _turn in range(6):
            req_body: dict[str, Any] = {
                "model": model,
                "messages": llm_messages,
                "temperature": 0.25,
                "max_tokens": 1200,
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
                final_reply = (msg.get("content") or "").strip() or "Operación completada."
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
                        t_name, parsed_args, db, current_user, owner_id, businesses, default_biz_id, hide_costs
                    )
                actions_executed.append({"tool": t_name, "summary": summary})
                llm_messages.append({
                    "role": "tool",
                    "tool_call_id": tc.get("id") or f"call_{uuid.uuid4().hex[:8]}",
                    "name": t_name,
                    "content": json.dumps(tool_result, ensure_ascii=False, default=str),
                })
        else:
            final_reply = "Ejecuté las consultas y acciones solicitadas."

    if owner_cfg_row is not None:
        owner_cfg_row.ai_usage_month = now_month
        owner_cfg_row.ai_messages_used_this_month = int(owner_cfg_row.ai_messages_used_this_month or 0) + 1
        await db.commit()

    refreshed_cfg = await get_effective_tenant_config(db, current_user)
    new_mem_count = (
        await db.execute(select(func.count(AIMemory.id)).where(AIMemory.owner_id == owner_id))
    ).scalar() or 0
    return {
        "reply": final_reply,
        "actions_executed": actions_executed,
        "needs_api_key": False,
        "memories_count": int(new_mem_count),
        "usage": refreshed_cfg.get("ai_subscription", {}),
    }
