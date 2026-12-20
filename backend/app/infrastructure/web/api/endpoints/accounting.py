from __future__ import annotations

from datetime import date, datetime
from typing import Any, Dict, List, Optional, Tuple
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.fiscal import ElectronicDocument
from app.infrastructure.database.models.purchase import Purchase
from app.infrastructure.database.models.sale import Sale
from app.infrastructure.database.models.user import User
from app.infrastructure.services.accounting_export import (
    build_accounting_export_rows,
    rows_to_csv_bom,
)
from app.infrastructure.web.api.deps import get_current_business_id, require_access

router = APIRouter()


def _parse_date_only(raw: Optional[str], fallback: Optional[date] = None) -> Optional[date]:
    if not raw:
        return fallback
    text = str(raw).strip()
    if len(text) >= 10:
        try:
            return date.fromisoformat(text[:10])
        except ValueError:
            return fallback
    return fallback


def _in_range(d: Optional[date], start_d: date, end_d: date) -> bool:
    if d is None:
        return False
    return start_d <= d <= end_d


async def _collect_period_records(
    db: AsyncSession,
    business_id: uuid.UUID,
    start_d: date,
    end_d: date,
) -> Dict[str, Any]:
    biz = await db.get(Business, business_id)
    biz_name = biz.name if biz else "Sede"

    sales_q = (
        await db.execute(
            select(Sale)
            .options(selectinload(Sale.customer))
            .where(Sale.business_id == business_id)
        )
    ).scalars().all()

    edocs_q = (
        await db.execute(
            select(ElectronicDocument).where(ElectronicDocument.business_id == business_id)
        )
    ).scalars().all()
    edoc_by_sale = {d.sale_id: d for d in edocs_q if d.sale_id}

    purchases_q = (
        await db.execute(
            select(Purchase)
            .options(selectinload(Purchase.supplier))
            .where(
                Purchase.business_id == business_id,
                Purchase.purchase_date >= start_d,
                Purchase.purchase_date <= end_d,
            )
        )
    ).scalars().all()

    expenses_q = (
        await db.execute(
            select(Expense)
            .options(selectinload(Expense.supplier))
            .where(
                Expense.business_id == business_id,
                Expense.expense_date >= start_d,
                Expense.expense_date <= end_d,
            )
        )
    ).scalars().all()

    sales_rows: List[Dict[str, Any]] = []
    by_payment: Dict[str, float] = {}
    sales_subtotal = 0.0
    sales_tax = 0.0
    sales_discount = 0.0
    sales_total = 0.0
    dian_accepted = 0
    dian_credit_notes = 0

    for s in sales_q:
        s_date = _parse_date_only(s.sale_date, s.created_at.date() if s.created_at else None)
        if not _in_range(s_date, start_d, end_d):
            continue
        edoc = edoc_by_sale.get(s.id)
        if edoc and edoc.status == "ACCEPTED":
            if edoc.doc_type == "CREDIT_NOTE":
                dian_credit_notes += 1
            else:
                dian_accepted += 1
        sub = float(s.subtotal or 0)
        tx = float(s.tax or 0)
        disc = float(s.discount or 0)
        tot = float(s.total or 0)
        if sub == 0 and tot > 0:
            sub = max(0.0, tot - tx)
        sales_subtotal += sub
        sales_tax += tx
        sales_discount += disc
        sales_total += tot
        pm = (s.payment_method or "OTRO").upper()
        by_payment[pm] = round(by_payment.get(pm, 0.0) + tot, 2)

        sales_rows.append({
            "document_number": (edoc.full_number if edoc else None) or s.invoice_number or str(s.id)[:8].upper(),
            "date": s_date.isoformat() if s_date else "",
            "third_party_id": (s.customer.document_id if s.customer and s.customer.document_id else "222222222222"),
            "third_party_name": (s.customer.name if s.customer else "Consumidor Final"),
            "subtotal": sub,
            "tax": tx,
            "discount": disc,
            "total": tot,
            "payment_method": pm,
            "status": s.payment_status or "PAID",
            "cufe": (edoc.cufe if edoc and edoc.cufe else ""),
            "notes": s.notes or "",
        })

    purchase_rows: List[Dict[str, Any]] = []
    purchases_total = 0.0
    purchases_tax = 0.0
    for p in purchases_q:
        tot = float(p.total or 0)
        tx = float(p.tax or 0)
        purchases_total += tot
        purchases_tax += tx
        purchase_rows.append({
            "document_number": p.invoice_number or f"CP-{str(p.id)[:6].upper()}",
            "date": p.purchase_date.isoformat() if p.purchase_date else "",
            "third_party_id": (p.supplier.document_id if p.supplier and p.supplier.document_id else "N/A"),
            "third_party_name": (p.supplier.company_name if p.supplier else "Proveedor General"),
            "subtotal": float(p.subtotal or max(0.0, tot - tx)),
            "tax": tx,
            "discount": float(p.discount or 0),
            "total": tot,
            "payment_method": (p.payment_method or "TRANSFER").upper(),
            "status": p.payment_status or "PAID",
            "notes": p.notes or "",
        })

    expense_rows: List[Dict[str, Any]] = []
    expenses_total = 0.0
    for e in expenses_q:
        amt = float(e.amount or 0)
        expenses_total += amt
        expense_rows.append({
            "document_number": f"GS-{str(e.id)[:6].upper()}",
            "date": e.expense_date.isoformat() if e.expense_date else "",
            "third_party_id": (e.supplier.document_id if e.supplier and e.supplier.document_id else "N/A"),
            "third_party_name": (e.supplier.company_name if e.supplier else "Gasto Operativo"),
            "category": e.category or "OTROS",
            "description": e.description or "",
            "total": amt,
            "payment_method": (e.payment_method or "TRANSFER").upper(),
        })

    sales_rows.sort(key=lambda x: x["date"])
    purchase_rows.sort(key=lambda x: x["date"])
    expense_rows.sort(key=lambda x: x["date"])

    return {
        "business_name": biz_name,
        "period": {"start_date": start_d.isoformat(), "end_date": end_d.isoformat()},
        "summary": {
            "sales_count": len(sales_rows),
            "sales_subtotal": round(sales_subtotal, 2),
            "sales_tax": round(sales_tax, 2),
            "sales_discount": round(sales_discount, 2),
            "sales_total": round(sales_total, 2),
            "purchases_count": len(purchase_rows),
            "purchases_total": round(purchases_total, 2),
            "purchases_tax": round(purchases_tax, 2),
            "expenses_count": len(expense_rows),
            "expenses_total": round(expenses_total, 2),
            "net_iva_balance": round(sales_tax - purchases_tax, 2),
            "net_operating_result": round(sales_subtotal - purchases_total - expenses_total, 2),
            "dian_accepted_count": dian_accepted,
            "dian_credit_notes_count": dian_credit_notes,
            "by_payment_method": by_payment,
        },
        "sales_rows": sales_rows,
        "purchase_rows": purchase_rows,
        "expense_rows": expense_rows,
    }


def _default_dates(start_date: Optional[str], end_date: Optional[str]) -> Tuple[date, date]:
    today = datetime.now().date()
    first_of_month = today.replace(day=1)
    s = _parse_date_only(start_date, first_of_month) or first_of_month
    e = _parse_date_only(end_date, today) or today
    if s > e:
        raise HTTPException(status_code=400, detail="La fecha inicial no puede ser mayor que la fecha final.")
    return s, e


@router.get("/summary")
async def get_accounting_summary(
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("accounting_bridge", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    """Resumen tributario y contable del período para el dueño y su contador."""
    s, e = _default_dates(start_date, end_date)
    data = await _collect_period_records(db, business_id, s, e)
    return {
        "business_name": data["business_name"],
        "period": data["period"],
        "summary": data["summary"],
        "available_formats": [
            {"id": "standard", "label": "Libro Contable Estándar", "desc": "Ventas, compras, gastos, IVA y CUFE"},
            {"id": "siigo", "label": "Compatible Siigo Nube", "desc": "Plantilla de comprobantes FV / FC / CE"},
            {"id": "alegra", "label": "Compatible Alegra", "desc": "Facturas de venta, proveedor y gastos"},
            {"id": "world_office", "label": "Compatible World Office", "desc": "Estructura tabular FV / FC / EG"},
        ],
    }


@router.get("/export")
async def export_accounting_book(
    format: str = Query(default="standard"),
    file_type: str = Query(default="csv"),
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("accounting_bridge", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    """Exporta libros contables en formato CSV (UTF-8 BOM) o JSON estructurado para Excel (.xlsx)."""
    s, e = _default_dates(start_date, end_date)
    data = await _collect_period_records(db, business_id, s, e)
    try:
        headers, rows = build_accounting_export_rows(
            fmt=format,
            business_name=data["business_name"],
            sales_rows=data["sales_rows"],
            expense_rows=data["expense_rows"],
            purchase_rows=data["purchase_rows"],
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    if file_type.lower() == "json":
        return {
            "business_name": data["business_name"],
            "format": format.lower(),
            "period": data["period"],
            "summary": data["summary"],
            "headers": headers,
            "rows": rows,
            "sales_rows": data["sales_rows"],
            "purchase_rows": data["purchase_rows"],
            "expense_rows": data["expense_rows"],
        }

    csv_bytes = rows_to_csv_bom(headers, rows)
    filename = f"contabilidad_{format.lower()}_{s.isoformat()}_{e.isoformat()}.csv"
    return Response(
        content=csv_bytes,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
