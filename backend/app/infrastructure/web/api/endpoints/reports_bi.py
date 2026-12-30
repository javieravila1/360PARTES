"""
Endpoints del Constructor BI Enterprise de 360PARTES:
- Catálogo vivo de fuentes PostgreSQL, dimensiones, métricas y plantillas
- Ejecución avanzada multi-métrica (hasta 4), tabla dinámica (Pivot), filtros y detalle drill-down
- CRUD completo de reportes y tableros visuales guardados (incluyendo layout drag-and-drop en filters JSONB)
"""

import time
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.bi_engine import (
    parse_iso_date_bound,
    resolve_bi_since,
    run_advanced_bi_aggregation,
)
from app.core.database import get_db
from app.infrastructure.database.models.bi_report import SavedBiReport
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.purchase import Purchase
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import get_current_business_id, require_access

router = APIRouter()


# ==============================================================================
# Catálogo semántico BI (Fuentes, Dimensiones, Métricas, Columnas de Detalle)
# ==============================================================================

BI_SOURCES_CATALOG: dict[str, dict[str, Any]] = {
    "sales": {
        "key": "sales",
        "label": "Ventas y Facturación",
        "description": "Facturas POS, ingresos netos, descuentos, impuestos, margen estimado y volumen por vendedor o categoría.",
        "date_label": "Fecha de venta",
        "dimensions": [
            {"key": "category", "label": "Categoría de Producto"},
            {"key": "brand", "label": "Marca"},
            {"key": "product", "label": "Producto / Referencia"},
            {"key": "payment_method", "label": "Método de Pago"},
            {"key": "customer", "label": "Cliente"},
            {"key": "seller", "label": "Vendedor / Cajero"},
            {"key": "status", "label": "Estado de Pago"},
            {"key": "day", "label": "Día"},
            {"key": "month", "label": "Mes"},
        ],
        "metrics": [
            {"key": "total", "label": "Valor vendido", "default_agg": "sum", "format": "money"},
            {"key": "profit", "label": "Utilidad estimada", "default_agg": "sum", "format": "money"},
            {"key": "discount", "label": "Descuentos", "default_agg": "sum", "format": "money"},
            {"key": "tax", "label": "Impuestos (IVA)", "default_agg": "sum", "format": "money"},
            {"key": "subtotal", "label": "Subtotal base", "default_agg": "sum", "format": "money"},
            {"key": "items_qty", "label": "Unidades vendidas", "default_agg": "sum", "format": "number"},
            {"key": "count", "label": "Cantidad de registros", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "folio", "label": "Folio", "format": "text"},
            {"key": "day", "label": "Fecha", "format": "text"},
            {"key": "customer", "label": "Cliente", "format": "text"},
            {"key": "seller", "label": "Vendedor", "format": "text"},
            {"key": "payment_method", "label": "Pago", "format": "text"},
            {"key": "status", "label": "Estado", "format": "text"},
            {"key": "product", "label": "Producto", "format": "text"},
            {"key": "category", "label": "Categoría", "format": "text"},
            {"key": "items_qty", "label": "Cant.", "format": "number"},
            {"key": "discount", "label": "Desc.", "format": "money"},
            {"key": "total", "label": "Total", "format": "money"},
            {"key": "profit", "label": "Utilidad", "format": "money"},
        ],
    },
    "products": {
        "key": "products",
        "label": "Inventario y Productos",
        "description": "Existencias actuales, valoración comercial a precio de venta, capital invertido a costo y alertas de agotados.",
        "date_label": "Fecha de registro",
        "dimensions": [
            {"key": "category", "label": "Categoría"},
            {"key": "brand", "label": "Marca"},
            {"key": "status", "label": "Estado de Stock"},
            {"key": "product", "label": "Producto"},
        ],
        "metrics": [
            {"key": "stock_value", "label": "Valor venta en stock", "default_agg": "sum", "format": "money"},
            {"key": "cost_value", "label": "Capital invertido (costo)", "default_agg": "sum", "format": "money"},
            {"key": "potential_profit", "label": "Utilidad potencial", "default_agg": "sum", "format": "money"},
            {"key": "current_stock", "label": "Unidades en stock", "default_agg": "sum", "format": "number"},
            {"key": "selling_price", "label": "Precio promedio", "default_agg": "avg", "format": "money"},
            {"key": "count", "label": "Cantidad de referencias", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "sku", "label": "SKU", "format": "text"},
            {"key": "product", "label": "Producto", "format": "text"},
            {"key": "category", "label": "Categoría", "format": "text"},
            {"key": "brand", "label": "Marca", "format": "text"},
            {"key": "status", "label": "Estado", "format": "text"},
            {"key": "current_stock", "label": "Stock", "format": "number"},
            {"key": "cost_price", "label": "Costo", "format": "money"},
            {"key": "selling_price", "label": "Precio", "format": "money"},
            {"key": "stock_value", "label": "Valor Stock", "format": "money"},
        ],
    },
    "purchases": {
        "key": "purchases",
        "label": "Compras a Proveedores",
        "description": "Órdenes de compra, facturas de proveedores, descuentos, IVA descontable y estado de pago.",
        "date_label": "Fecha de compra",
        "dimensions": [
            {"key": "supplier", "label": "Proveedor"},
            {"key": "payment_method", "label": "Método de Pago"},
            {"key": "status", "label": "Estado de Pago"},
            {"key": "day", "label": "Día"},
            {"key": "month", "label": "Mes"},
        ],
        "metrics": [
            {"key": "total", "label": "Total comprado", "default_agg": "sum", "format": "money"},
            {"key": "subtotal", "label": "Subtotal base", "default_agg": "sum", "format": "money"},
            {"key": "tax", "label": "IVA descontable", "default_agg": "sum", "format": "money"},
            {"key": "discount", "label": "Descuentos", "default_agg": "sum", "format": "money"},
            {"key": "count", "label": "Cantidad de compras", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "invoice_number", "label": "Factura", "format": "text"},
            {"key": "day", "label": "Fecha", "format": "text"},
            {"key": "supplier", "label": "Proveedor", "format": "text"},
            {"key": "payment_method", "label": "Pago", "format": "text"},
            {"key": "status", "label": "Estado", "format": "text"},
            {"key": "subtotal", "label": "Subtotal", "format": "money"},
            {"key": "tax", "label": "IVA", "format": "money"},
            {"key": "total", "label": "Total", "format": "money"},
        ],
    },
    "expenses": {
        "key": "expenses",
        "label": "Gastos Operativos",
        "description": "Egresos de caja, arriendo, nómina, servicios y gastos clasificados por categoría y medio de pago.",
        "date_label": "Fecha del gasto",
        "dimensions": [
            {"key": "category", "label": "Categoría de Gasto"},
            {"key": "payment_method", "label": "Método de Pago"},
            {"key": "day", "label": "Día"},
            {"key": "month", "label": "Mes"},
        ],
        "metrics": [
            {"key": "amount", "label": "Total gastado", "default_agg": "sum", "format": "money"},
            {"key": "count", "label": "Cantidad de egresos", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "day", "label": "Fecha", "format": "text"},
            {"key": "category", "label": "Categoría", "format": "text"},
            {"key": "description", "label": "Concepto", "format": "text"},
            {"key": "payment_method", "label": "Pago", "format": "text"},
            {"key": "amount", "label": "Monto", "format": "money"},
        ],
    },
    "debts": {
        "key": "debts",
        "label": "Créditos y Cartera",
        "description": "Cuentas por cobrar a clientes y por pagar a proveedores: monto original, abonado y saldo pendiente.",
        "date_label": "Fecha de vencimiento",
        "dimensions": [
            {"key": "debt_type", "label": "Tipo (Por Cobrar / Pagar)"},
            {"key": "contact_name", "label": "Contacto / Tercero"},
            {"key": "status", "label": "Estado"},
            {"key": "month", "label": "Mes"},
        ],
        "metrics": [
            {"key": "balance", "label": "Saldo pendiente", "default_agg": "sum", "format": "money"},
            {"key": "total_amount", "label": "Monto original", "default_agg": "sum", "format": "money"},
            {"key": "paid_amount", "label": "Total abonado", "default_agg": "sum", "format": "money"},
            {"key": "count", "label": "Cantidad de obligaciones", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "debt_type", "label": "Tipo", "format": "text"},
            {"key": "contact_name", "label": "Tercero", "format": "text"},
            {"key": "concept", "label": "Concepto", "format": "text"},
            {"key": "status", "label": "Estado", "format": "text"},
            {"key": "due_date", "label": "Vence", "format": "text"},
            {"key": "total_amount", "label": "Original", "format": "money"},
            {"key": "paid_amount", "label": "Abonado", "format": "money"},
            {"key": "balance", "label": "Saldo", "format": "money"},
        ],
    },
    "customers": {
        "key": "customers",
        "label": "Clientes y Fidelización",
        "description": "Directorio de clientes, ciudades, tarifas asignadas, cupos de crédito y puntos de lealtad.",
        "date_label": "Fecha de registro",
        "dimensions": [
            {"key": "city", "label": "Ciudad"},
            {"key": "price_list", "label": "Lista de Precios"},
            {"key": "status", "label": "Estado de Puntos"},
        ],
        "metrics": [
            {"key": "loyalty_points", "label": "Puntos acumulados", "default_agg": "sum", "format": "number"},
            {"key": "credit_limit", "label": "Cupo de crédito", "default_agg": "sum", "format": "money"},
            {"key": "count", "label": "Cantidad de clientes", "default_agg": "count", "format": "number"},
        ],
        "detail_columns": [
            {"key": "name", "label": "Cliente", "format": "text"},
            {"key": "document_number", "label": "Documento", "format": "text"},
            {"key": "phone", "label": "Teléfono", "format": "text"},
            {"key": "city", "label": "Ciudad", "format": "text"},
            {"key": "price_list", "label": "Tarifa", "format": "text"},
            {"key": "credit_limit", "label": "Cupo Crédito", "format": "money"},
            {"key": "loyalty_points", "label": "Puntos", "format": "number"},
        ],
    },
}


class BiMetricSpec(BaseModel):
    key: str
    agg: str = "sum"  # sum | avg | count | min | max


class BiFilterCondition(BaseModel):
    field: str
    operator: str = "contains"  # contains | equals | neq | gt | gte | lt | lte
    value: Any = ""


class BiRunPayload(BaseModel):
    data_source: str = "sales"
    group_by: str = "category"
    pivot_by: Optional[str] = None
    metric: str = "sum_total"  # compatibilidad clásica
    metrics: Optional[list[BiMetricSpec]] = None
    chart_type: str = "bar"
    date_range: str = "30d"  # 7d | 30d | 90d | year | all | custom
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    filters: Optional[list[BiFilterCondition]] = None
    sort_by: Optional[str] = None
    sort_dir: str = "desc"
    top_n: int = 10


class BiReportSavePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=140)
    description: Optional[str] = None
    data_source: str = "sales"
    group_by: str = "category"
    metric: str = "total"
    chart_type: str = "bar"
    date_range: str = "30d"
    config: Optional[dict[str, Any]] = None  # Guarda metrics, pivot_by, palette, top_n, filters, mode y canvas_widgets!


def _serialize_saved_report(r: SavedBiReport) -> dict[str, Any]:
    return {
        "id": str(r.id),
        "name": r.name,
        "description": r.description,
        "data_source": r.data_source,
        "group_by": r.group_by,
        "metric": r.metric,
        "chart_type": r.chart_type,
        "date_range": r.date_range,
        "config": r.filters or {},
        "created_at": r.created_at.isoformat() if r.created_at else None,
        "updated_at": r.updated_at.isoformat() if r.updated_at else None,
    }


@router.get("/schema")
async def get_bi_schema(
    _user: User = Depends(require_access(module_key="bi_builder")),
):
    return {
        "sources": list(BI_SOURCES_CATALOG.values()),
    }


@router.get("/")
async def list_saved_reports(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="bi_builder")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(SavedBiReport)
            .where(SavedBiReport.business_id == business_id)
            .order_by(desc(SavedBiReport.updated_at), desc(SavedBiReport.created_at))
        )
    ).scalars().all()
    return [_serialize_saved_report(r) for r in rows]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_saved_report(
    payload: BiReportSavePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access(module_key="bi_builder")),
    db: AsyncSession = Depends(get_db),
):
    rep = SavedBiReport(
        business_id=business_id,
        owner_id=current_user.owner_id or current_user.id,
        name=payload.name.strip(),
        description=(payload.description or "").strip() or None,
        data_source=payload.data_source,
        group_by=payload.group_by,
        metric=payload.metric,
        chart_type=payload.chart_type,
        date_range=payload.date_range,
        filters=payload.config or {},
    )
    db.add(rep)
    await db.commit()
    await db.refresh(rep)
    return _serialize_saved_report(rep)


@router.put("/{report_id}")
async def update_saved_report(
    report_id: uuid.UUID,
    payload: BiReportSavePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="bi_builder")),
    db: AsyncSession = Depends(get_db),
):
    rep = (
        await db.execute(
            select(SavedBiReport).where(
                SavedBiReport.id == report_id,
                SavedBiReport.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not rep:
        raise HTTPException(status_code=404, detail="Reporte no encontrado.")

    rep.name = payload.name.strip()
    rep.description = (payload.description or "").strip() or None
    rep.data_source = payload.data_source
    rep.group_by = payload.group_by
    rep.metric = payload.metric
    rep.chart_type = payload.chart_type
    rep.date_range = payload.date_range
    if payload.config is not None:
        rep.filters = payload.config
    await db.commit()
    await db.refresh(rep)
    return _serialize_saved_report(rep)


@router.delete("/{report_id}")
async def delete_saved_report(
    report_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="bi_builder")),
    db: AsyncSession = Depends(get_db),
):
    rep = (
        await db.execute(
            select(SavedBiReport).where(
                SavedBiReport.id == report_id,
                SavedBiReport.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not rep:
        raise HTTPException(status_code=404, detail="Reporte no encontrado.")
    await db.delete(rep)
    await db.commit()
    return {"status": "deleted"}


def _resolve_metrics_for_source(source_key: str, payload: BiRunPayload) -> list[dict[str, Any]]:
    source_meta = BI_SOURCES_CATALOG.get(source_key) or BI_SOURCES_CATALOG["sales"]
    catalog_by_key = {m["key"]: m for m in source_meta["metrics"]}

    resolved: list[dict[str, Any]] = []
    if payload.metrics:
        for spec in payload.metrics[:4]:
            meta = catalog_by_key.get(spec.key)
            if meta:
                resolved.append(
                    {
                        "key": meta["key"],
                        "label": meta["label"],
                        "agg": spec.agg or meta["default_agg"],
                        "format": meta["format"],
                    }
                )
    if resolved:
        return resolved

    # Mapeo de compatibilidad desde `metric` clásico
    legacy_map = {
        "sum_total": ("total" if "total" in catalog_by_key else source_meta["metrics"][0]["key"], "sum"),
        "avg_ticket": ("total" if "total" in catalog_by_key else source_meta["metrics"][0]["key"], "avg"),
        "sum_discount": ("discount" if "discount" in catalog_by_key else source_meta["metrics"][0]["key"], "sum"),
        "stock_value": ("stock_value" if "stock_value" in catalog_by_key else source_meta["metrics"][0]["key"], "sum"),
        "stock_units": ("current_stock" if "current_stock" in catalog_by_key else source_meta["metrics"][0]["key"], "sum"),
        "count": ("count", "count"),
    }
    mk, ma = legacy_map.get(payload.metric, (source_meta["metrics"][0]["key"], source_meta["metrics"][0]["default_agg"]))
    meta = catalog_by_key.get(mk) or source_meta["metrics"][0]
    return [
        {
            "key": meta["key"],
            "label": meta["label"],
            "agg": ma,
            "format": meta["format"],
        }
    ]


@router.post("/run")
async def run_bi_report(
    payload: BiRunPayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="bi_builder")),
    db: AsyncSession = Depends(get_db),
):
    t0 = time.perf_counter()
    source_key = payload.data_source if payload.data_source in BI_SOURCES_CATALOG else "sales"
    source_meta = BI_SOURCES_CATALOG[source_key]

    date_from = parse_iso_date_bound(payload.date_from, end_of_day=False)
    date_to = parse_iso_date_bound(payload.date_to, end_of_day=True)
    if not date_from and payload.date_range not in ("all", "custom"):
        date_from = resolve_bi_since(payload.date_range)

    records: list[dict[str, Any]] = []

    if source_key == "sales":
        stmt = (
            select(Sale)
            .options(selectinload(Sale.details).selectinload(SaleDetail.product))
            .where(Sale.business_id == business_id)
            .order_by(desc(Sale.created_at))
        )
        if date_from:
            stmt = stmt.where(Sale.created_at >= date_from)
        if date_to:
            stmt = stmt.where(Sale.created_at <= date_to)
        sales = (await db.execute(stmt)).scalars().all()

        custs = (await db.execute(select(Customer).where(Customer.business_id == business_id))).scalars().all()
        cust_map = {str(c.id): c.name for c in custs}
        cats = (await db.execute(select(Category).where(Category.business_id == business_id))).scalars().all()
        cat_map = {str(c.id): c.name for c in cats}
        brands = (await db.execute(select(Brand).where(Brand.business_id == business_id))).scalars().all()
        brand_map = {str(b.id): b.name for b in brands}
        users = (await db.execute(select(User))).scalars().all()
        user_map = {str(u.id): f"{u.first_name} {u.last_name}".strip() or u.email for u in users}

        needs_line_level = (
            payload.group_by in ("category", "brand", "product")
            or payload.pivot_by in ("category", "brand", "product")
            or any(f.field in ("category", "brand", "product") for f in (payload.filters or []))
        )

        for s in sales:
            dt_iso = s.created_at.isoformat() if s.created_at else ""
            day_str = dt_iso[:10] if dt_iso else "Sin fecha"
            month_str = dt_iso[:7] if dt_iso else "Sin mes"
            cust_name = cust_map.get(str(s.customer_id), "Consumidor Final") if s.customer_id else "Consumidor Final"
            seller_name = user_map.get(str(s.user_id), "Sistema") if s.user_id else "Sistema"
            pm = (s.payment_method or "OTRO").upper()
            st = (s.payment_status or "PAID").upper()
            folio = getattr(s, "invoice_number", None) or str(s.id)[:8].upper()

            if needs_line_level and (s.details or []):
                for d in s.details:
                    prod = d.product
                    qty = float(d.quantity or 0)
                    line_total = float(d.total or 0)
                    unit_cost = float(getattr(prod, "cost_price", 0) or 0) if prod else 0.0
                    line_profit = round(line_total - (unit_cost * qty), 2)
                    records.append(
                        {
                            "folio": folio,
                            "day": day_str,
                            "month": month_str,
                            "customer": cust_name,
                            "seller": seller_name,
                            "payment_method": pm,
                            "status": st,
                            "category": cat_map.get(str(prod.category_id), "Sin categoría") if prod and prod.category_id else "Sin categoría",
                            "brand": brand_map.get(str(prod.brand_id), "Sin marca") if prod and prod.brand_id else "Sin marca",
                            "product": prod.name if prod else "Producto",
                            "items_qty": qty,
                            "subtotal": float(getattr(d, "subtotal", line_total) or line_total),
                            "discount": float(d.discount or 0),
                            "tax": 0.0,
                            "total": line_total,
                            "profit": line_profit,
                        }
                    )
            else:
                details = s.details or []
                total_qty = sum(float(d.quantity or 0) for d in details)
                total_cost = sum(
                    float(d.quantity or 0) * float(getattr(d.product, "cost_price", 0) or 0)
                    for d in details
                    if d.product
                )
                sale_total = float(s.total or 0)
                first_prod = details[0].product if details and details[0].product else None
                records.append(
                    {
                        "folio": folio,
                        "day": day_str,
                        "month": month_str,
                        "customer": cust_name,
                        "seller": seller_name,
                        "payment_method": pm,
                        "status": st,
                        "category": cat_map.get(str(first_prod.category_id), "Múltiples") if first_prod and first_prod.category_id else "General",
                        "brand": brand_map.get(str(first_prod.brand_id), "Múltiples") if first_prod and first_prod.brand_id else "General",
                        "product": first_prod.name if len(details) == 1 and first_prod else f"{len(details)} ítems",
                        "items_qty": total_qty,
                        "subtotal": float(getattr(s, "subtotal", sale_total) or sale_total),
                        "discount": float(s.discount or 0),
                        "tax": float(getattr(s, "tax", 0) or 0),
                        "total": sale_total,
                        "profit": round(sale_total - total_cost, 2),
                    }
                )

    elif source_key == "products":
        prods = (
            await db.execute(
                select(Product)
                .where(Product.business_id == business_id, Product.is_active == True)
                .order_by(Product.name.asc())
            )
        ).scalars().all()
        cats = (await db.execute(select(Category).where(Category.business_id == business_id))).scalars().all()
        cat_map = {str(c.id): c.name for c in cats}
        brands = (await db.execute(select(Brand).where(Brand.business_id == business_id))).scalars().all()
        brand_map = {str(b.id): b.name for b in brands}
        for p in prods:
            qty = float(p.current_stock or 0)
            sell_p = float(p.selling_price or 0)
            cost_p = float(getattr(p, "cost_price", 0) or 0)
            stock_val = round(qty * sell_p, 2)
            cost_val = round(qty * cost_p, 2)
            records.append(
                {
                    "sku": p.sku or "—",
                    "product": p.name,
                    "category": cat_map.get(str(p.category_id), "Sin categoría") if p.category_id else "Sin categoría",
                    "brand": brand_map.get(str(p.brand_id), "Sin marca") if p.brand_id else "Sin marca",
                    "status": "Agotado" if qty <= 0 else ("Stock Bajo" if qty <= float(p.min_stock or 0) else "Saludable"),
                    "current_stock": qty,
                    "cost_price": cost_p,
                    "selling_price": sell_p,
                    "stock_value": stock_val,
                    "cost_value": cost_val,
                    "potential_profit": round(stock_val - cost_val, 2),
                }
            )

    elif source_key == "purchases":
        stmt = (
            select(Purchase)
            .where(Purchase.business_id == business_id)
            .order_by(desc(Purchase.purchase_date))
        )
        if date_from:
            stmt = stmt.where(Purchase.purchase_date >= date_from.date())
        if date_to:
            stmt = stmt.where(Purchase.purchase_date <= date_to.date())
        purchases = (await db.execute(stmt)).scalars().all()
        sups = (await db.execute(select(Supplier).where(Supplier.business_id == business_id))).scalars().all()
        sup_map = {str(sp.id): sp.name for sp in sups}
        for pr in purchases:
            d_str = pr.purchase_date.isoformat() if pr.purchase_date else "Sin fecha"
            records.append(
                {
                    "invoice_number": pr.invoice_number or str(pr.id)[:8].upper(),
                    "day": d_str,
                    "month": d_str[:7] if len(d_str) >= 7 else "Sin mes",
                    "supplier": sup_map.get(str(pr.supplier_id), "Proveedor General") if pr.supplier_id else "Proveedor General",
                    "payment_method": (pr.payment_method or "OTRO").upper(),
                    "status": (pr.payment_status or "PAID").upper(),
                    "subtotal": float(pr.subtotal or 0),
                    "discount": float(pr.discount or 0),
                    "tax": float(pr.tax or 0),
                    "total": float(pr.total or 0),
                }
            )

    elif source_key == "expenses":
        stmt = select(Expense).where(Expense.business_id == business_id).order_by(desc(Expense.created_at))
        if date_from:
            stmt = stmt.where(Expense.created_at >= date_from)
        if date_to:
            stmt = stmt.where(Expense.created_at <= date_to)
        exps = (await db.execute(stmt)).scalars().all()
        for e in exps:
            dt_iso = e.created_at.isoformat() if e.created_at else ""
            records.append(
                {
                    "day": dt_iso[:10] if dt_iso else "Sin fecha",
                    "month": dt_iso[:7] if dt_iso else "Sin mes",
                    "category": getattr(e, "category", None) or "General",
                    "description": getattr(e, "description", None) or "Gasto operativo",
                    "payment_method": (getattr(e, "payment_method", None) or "EFECTIVO").upper(),
                    "amount": float(e.amount or 0),
                }
            )

    elif source_key == "debts":
        stmt = select(Debt).where(Debt.business_id == business_id).order_by(desc(Debt.created_at))
        debts = (await db.execute(stmt)).scalars().all()
        for db_row in debts:
            due_s = db_row.due_date.isoformat() if db_row.due_date else (db_row.created_at.isoformat()[:10] if db_row.created_at else "Sin fecha")
            if date_from and db_row.created_at and db_row.created_at < date_from:
                continue
            if date_to and db_row.created_at and db_row.created_at > date_to:
                continue
            records.append(
                {
                    "debt_type": "Por Cobrar" if (db_row.debt_type or "").upper() == "RECEIVABLE" else "Por Pagar",
                    "contact_name": db_row.contact_name or "Sin contacto",
                    "concept": db_row.concept or "Crédito",
                    "status": (db_row.status or "PENDING").upper(),
                    "due_date": due_s,
                    "month": due_s[:7] if len(due_s) >= 7 else "Sin mes",
                    "total_amount": float(db_row.total_amount or 0),
                    "paid_amount": float(db_row.paid_amount or 0),
                    "balance": float(db_row.balance or 0),
                }
            )

    elif source_key == "customers":
        custs = (
            await db.execute(select(Customer).where(Customer.business_id == business_id).order_by(Customer.name.asc()))
        ).scalars().all()
        for c in custs:
            records.append(
                {
                    "name": c.name,
                    "document_number": getattr(c, "document_number", None) or "—",
                    "phone": getattr(c, "phone", None) or "—",
                    "city": c.city or "Sin ciudad",
                    "price_list": c.price_list_id or "Tarifa Default",
                    "status": "Con Puntos" if int(c.loyalty_points or 0) > 0 else "Sin Puntos",
                    "credit_limit": float(getattr(c, "credit_limit", 0) or 0),
                    "loyalty_points": float(c.loyalty_points or 0),
                }
            )

    resolved_metrics = _resolve_metrics_for_source(source_key, payload)
    raw_filters = [f.model_dump() for f in (payload.filters or [])]

    result = run_advanced_bi_aggregation(
        records,
        group_by=payload.group_by,
        metrics=resolved_metrics,
        pivot_by=payload.pivot_by,
        filters=raw_filters,
        sort_by=payload.sort_by,
        sort_dir=payload.sort_dir,
        top_n=payload.top_n,
        detail_columns=source_meta["detail_columns"],
    )

    elapsed_ms = max(1, int((time.perf_counter() - t0) * 1000))
    return {
        "data_source": source_key,
        "source_label": source_meta["label"],
        "group_by": payload.group_by,
        "metric": resolved_metrics[0]["key"],
        "chart_type": payload.chart_type,
        "date_range": payload.date_range,
        "elapsed_ms": elapsed_ms,
        **result,
    }
