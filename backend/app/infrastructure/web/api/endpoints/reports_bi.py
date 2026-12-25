from datetime import datetime, timedelta, timezone
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.bi_engine import aggregate_bi_rows
from app.core.database import get_db
from app.infrastructure.database.models.bi_report import SavedBiReport
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.contacts import Customer
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user

router = APIRouter()


class BiRunPayload(BaseModel):
    data_source: str = "sales"  # sales | products | expenses | customers
    group_by: str = "payment_method"
    metric: str = "sum_total"  # sum_total | count | avg_ticket | sum_discount | stock_value | stock_units
    chart_type: str = "bar"
    date_range: str = "30d"  # 7d | 30d | 90d | year | all


class BiReportCreatePayload(BiRunPayload):
    name: str = Field(..., min_length=2, max_length=140)
    description: Optional[str] = None


def _resolve_since(date_range: str) -> Optional[datetime]:
    now = datetime.now(timezone.utc)
    if date_range == "7d":
        return now - timedelta(days=7)
    if date_range == "30d":
        return now - timedelta(days=30)
    if date_range == "90d":
        return now - timedelta(days=90)
    if date_range == "year":
        return now - timedelta(days=365)
    return None


@router.get("/")
async def list_saved_reports(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(SavedBiReport)
            .where(SavedBiReport.business_id == business_id)
            .order_by(desc(SavedBiReport.created_at))
        )
    ).scalars().all()
    return [
        {
            "id": str(r.id),
            "name": r.name,
            "description": r.description,
            "data_source": r.data_source,
            "group_by": r.group_by,
            "metric": r.metric,
            "chart_type": r.chart_type,
            "date_range": r.date_range,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_saved_report(
    payload: BiReportCreatePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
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
    )
    db.add(rep)
    await db.commit()
    await db.refresh(rep)
    return {
        "id": str(rep.id),
        "name": rep.name,
        "description": rep.description,
        "data_source": rep.data_source,
        "group_by": rep.group_by,
        "metric": rep.metric,
        "chart_type": rep.chart_type,
        "date_range": rep.date_range,
    }


@router.delete("/{report_id}")
async def delete_saved_report(
    report_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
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


@router.post("/run")
async def run_bi_report(
    payload: BiRunPayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    since = _resolve_since(payload.date_range)
    records: list[dict[str, Any]] = []

    if payload.data_source == "sales":
        stmt = (
            select(Sale)
            .options(selectinload(Sale.details).selectinload(SaleDetail.product))
            .where(Sale.business_id == business_id)
        )
        if since:
            stmt = stmt.where(Sale.created_at >= since)
        sales = (await db.execute(stmt)).scalars().all()

        custs = (await db.execute(select(Customer).where(Customer.business_id == business_id))).scalars().all()
        cust_map = {str(c.id): c.name for c in custs}
        cats = (await db.execute(select(Category).where(Category.business_id == business_id))).scalars().all()
        cat_map = {str(c.id): c.name for c in cats}
        brands = (await db.execute(select(Brand).where(Brand.business_id == business_id))).scalars().all()
        brand_map = {str(b.id): b.name for b in brands}
        users = (await db.execute(select(User))).scalars().all()
        user_map = {str(u.id): f"{u.first_name} {u.last_name}".strip() or u.email for u in users}

        if payload.group_by in ("category", "brand", "product"):
            for s in sales:
                for d in s.details or []:
                    prod = d.product
                    records.append(
                        {
                            "category": cat_map.get(str(prod.category_id), "Sin categoría") if prod and prod.category_id else "Sin categoría",
                            "brand": brand_map.get(str(prod.brand_id), "Sin marca") if prod and prod.brand_id else "Sin marca",
                            "product": prod.name if prod else "Producto",
                            "value": float(d.total or 0),
                            "secondary": float(d.discount or 0),
                        }
                    )
        else:
            for s in sales:
                dt_iso = s.created_at.isoformat() if s.created_at else ""
                records.append(
                    {
                        "payment_method": (s.payment_method or "OTRO").upper(),
                        "status": (s.payment_status or "PAID").upper(),
                        "customer": cust_map.get(str(s.customer_id), "Consumidor Final") if s.customer_id else "Consumidor Final",
                        "seller": user_map.get(str(s.user_id), "Sistema") if s.user_id else "Sistema",
                        "day": dt_iso[:10] if dt_iso else "Sin fecha",
                        "month": dt_iso[:7] if dt_iso else "Sin mes",
                        "value": float(s.total or 0),
                        "secondary": float(s.discount or 0),
                    }
                )

    elif payload.data_source == "products":
        prods = (await db.execute(select(Product).where(Product.business_id == business_id, Product.is_active == True))).scalars().all()
        cats = (await db.execute(select(Category).where(Category.business_id == business_id))).scalars().all()
        cat_map = {str(c.id): c.name for c in cats}
        brands = (await db.execute(select(Brand).where(Brand.business_id == business_id))).scalars().all()
        brand_map = {str(b.id): b.name for b in brands}
        for p in prods:
            qty = float(p.current_stock or 0)
            val = qty * float(p.selling_price or 0) if payload.metric != "stock_units" else qty
            records.append(
                {
                    "category": cat_map.get(str(p.category_id), "Sin categoría") if p.category_id else "Sin categoría",
                    "brand": brand_map.get(str(p.brand_id), "Sin marca") if p.brand_id else "Sin marca",
                    "status": "Agotado" if qty <= 0 else ("Stock Bajo" if qty <= float(p.min_stock or 0) else "Saludable"),
                    "value": round(val, 2),
                    "secondary": qty,
                }
            )

    elif payload.data_source == "expenses":
        stmt = select(Expense).where(Expense.business_id == business_id)
        if since:
            stmt = stmt.where(Expense.created_at >= since)
        exps = (await db.execute(stmt)).scalars().all()
        for e in exps:
            dt_iso = e.created_at.isoformat() if e.created_at else ""
            records.append(
                {
                    "category": getattr(e, "category", None) or "General",
                    "payment_method": (getattr(e, "payment_method", None) or "EFECTIVO").upper(),
                    "day": dt_iso[:10] if dt_iso else "Sin fecha",
                    "month": dt_iso[:7] if dt_iso else "Sin mes",
                    "value": float(e.amount or 0),
                    "secondary": 0.0,
                }
            )

    elif payload.data_source == "customers":
        custs = (await db.execute(select(Customer).where(Customer.business_id == business_id))).scalars().all()
        for c in custs:
            records.append(
                {
                    "city": c.city or "Sin ciudad",
                    "price_list": c.price_list_id or "Tarifa Default",
                    "status": "Con Puntos" if int(c.loyalty_points or 0) > 0 else "Sin Puntos",
                    "value": float(c.loyalty_points or 0),
                    "secondary": 1.0,
                }
            )

    result = aggregate_bi_rows(records, payload.group_by, payload.metric)
    return {
        "data_source": payload.data_source,
        "group_by": payload.group_by,
        "metric": payload.metric,
        "chart_type": payload.chart_type,
        "date_range": payload.date_range,
        **result,
    }
