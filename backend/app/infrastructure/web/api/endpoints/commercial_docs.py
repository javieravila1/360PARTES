from datetime import date, datetime, timezone
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.webhooks_engine import dispatch_tenant_webhooks
from app.infrastructure.database.models.commercial_doc import CommercialDocument
from app.infrastructure.database.models.inventory import InventoryMovement
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import get_current_business_id, require_access

router = APIRouter()

DOC_PREFIXES = {
    "QUOTE": "COT",
    "WORK_ORDER": "OT",
    "DELIVERY_NOTE": "REM",
    "WARRANTY": "GAR",
}


class CommercialDocItemIn(BaseModel):
    product_id: Optional[str] = None
    name: str
    sku: Optional[str] = None
    quantity: float = Field(..., gt=0)
    unit_price: float = Field(default=0.0, ge=0)
    total: Optional[float] = None


class CommercialDocCreate(BaseModel):
    doc_type: str = "QUOTE"
    status: str = "DRAFT"
    customer_id: Optional[uuid.UUID] = None
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_document: Optional[str] = None
    items: list[CommercialDocItemIn] = Field(default_factory=list)
    discount: float = 0.0
    tax: float = 0.0
    valid_until: Optional[date] = None
    warranty_days: Optional[int] = None
    notes: Optional[str] = None
    terms_and_conditions: Optional[str] = None
    custom_attributes: Optional[dict[str, Any]] = None


class CommercialDocUpdate(BaseModel):
    status: Optional[str] = None
    customer_id: Optional[uuid.UUID] = None
    customer_name: Optional[str] = None
    customer_phone: Optional[str] = None
    customer_document: Optional[str] = None
    items: Optional[list[CommercialDocItemIn]] = None
    discount: Optional[float] = None
    tax: Optional[float] = None
    valid_until: Optional[date] = None
    warranty_days: Optional[int] = None
    notes: Optional[str] = None
    terms_and_conditions: Optional[str] = None
    custom_attributes: Optional[dict[str, Any]] = None


class ConvertToSalePayload(BaseModel):
    payment_method: str = "EFECTIVO"
    payment_status: str = "PAID"


def _serialize_doc(d: CommercialDocument) -> dict[str, Any]:
    return {
        "id": str(d.id),
        "business_id": str(d.business_id),
        "doc_type": d.doc_type,
        "doc_number": d.doc_number,
        "status": d.status,
        "customer_id": str(d.customer_id) if d.customer_id else None,
        "customer_name": d.customer_name,
        "customer_phone": d.customer_phone,
        "customer_document": d.customer_document,
        "items": d.items or [],
        "subtotal": float(d.subtotal or 0),
        "discount": float(d.discount or 0),
        "tax": float(d.tax or 0),
        "total": float(d.total or 0),
        "valid_until": d.valid_until.isoformat() if d.valid_until else None,
        "warranty_days": d.warranty_days,
        "notes": d.notes,
        "terms_and_conditions": d.terms_and_conditions,
        "custom_attributes": d.custom_attributes or {},
        "converted_sale_id": str(d.converted_sale_id) if d.converted_sale_id else None,
        "created_at": d.created_at.isoformat() if d.created_at else None,
        "updated_at": d.updated_at.isoformat() if d.updated_at else None,
    }


@router.get("/")
async def list_commercial_docs(
    doc_type: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    q: Optional[str] = Query(default=None),
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="commercial_docs")),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(CommercialDocument).where(CommercialDocument.business_id == business_id)
    if doc_type:
        stmt = stmt.where(CommercialDocument.doc_type == doc_type.strip().upper())
    if status_filter:
        stmt = stmt.where(CommercialDocument.status == status_filter.strip().upper())
    rows = (await db.execute(stmt.order_by(desc(CommercialDocument.created_at)).limit(250))).scalars().all()

    term = (q or "").strip().lower()
    out = []
    for d in rows:
        if term:
            haystack = f"{d.doc_number} {d.customer_name or ''} {d.notes or ''}".lower()
            if term not in haystack:
                continue
        out.append(_serialize_doc(d))
    return out


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_commercial_doc(
    payload: CommercialDocCreate,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access(module_key="commercial_docs")),
    db: AsyncSession = Depends(get_db),
):
    dtype = payload.doc_type.strip().upper()
    if dtype not in DOC_PREFIXES:
        raise HTTPException(status_code=400, detail="Tipo de documento no soportado.")

    count_q = await db.execute(
        select(func.count(CommercialDocument.id)).where(
            CommercialDocument.business_id == business_id,
            CommercialDocument.doc_type == dtype,
        )
    )
    next_seq = int(count_q.scalar() or 0) + 1
    doc_number = f"{DOC_PREFIXES[dtype]}-{next_seq:04d}"

    normalized_items = []
    subtotal = 0.0
    for it in payload.items:
        line_total = round(float(it.quantity) * float(it.unit_price), 2)
        subtotal += line_total
        normalized_items.append(
            {
                "product_id": it.product_id,
                "name": it.name,
                "sku": it.sku,
                "quantity": float(it.quantity),
                "unit_price": float(it.unit_price),
                "total": line_total,
            }
        )

    discount = max(0.0, float(payload.discount or 0))
    tax = max(0.0, float(payload.tax or 0))
    total = round(max(0.0, subtotal - discount + tax), 2)

    doc = CommercialDocument(
        business_id=business_id,
        owner_id=current_user.owner_id or current_user.id,
        created_by_user_id=current_user.id,
        customer_id=payload.customer_id,
        doc_type=dtype,
        doc_number=doc_number,
        status=(payload.status or "DRAFT").strip().upper(),
        customer_name=(payload.customer_name or "").strip() or None,
        customer_phone=(payload.customer_phone or "").strip() or None,
        customer_document=(payload.customer_document or "").strip() or None,
        items=normalized_items,
        subtotal=round(subtotal, 2),
        discount=discount,
        tax=tax,
        total=total,
        valid_until=payload.valid_until,
        warranty_days=payload.warranty_days,
        notes=payload.notes,
        terms_and_conditions=payload.terms_and_conditions,
        custom_attributes=payload.custom_attributes or {},
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return _serialize_doc(doc)


@router.put("/{doc_id}")
async def update_commercial_doc(
    doc_id: uuid.UUID,
    payload: CommercialDocUpdate,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="commercial_docs")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(CommercialDocument).where(
                CommercialDocument.id == doc_id,
                CommercialDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Documento comercial no encontrado.")

    data = payload.model_dump(exclude_unset=True)
    if "items" in data and data["items"] is not None:
        normalized_items = []
        subtotal = 0.0
        for it in payload.items or []:
            line_total = round(float(it.quantity) * float(it.unit_price), 2)
            subtotal += line_total
            normalized_items.append(
                {
                    "product_id": it.product_id,
                    "name": it.name,
                    "sku": it.sku,
                    "quantity": float(it.quantity),
                    "unit_price": float(it.unit_price),
                    "total": line_total,
                }
            )
        doc.items = normalized_items
        doc.subtotal = round(subtotal, 2)
        disc = float(data.get("discount", doc.discount) or 0)
        tx = float(data.get("tax", doc.tax) or 0)
        doc.total = round(max(0.0, subtotal - disc + tx), 2)
        data.pop("items", None)

    for k, v in data.items():
        if k == "status" and isinstance(v, str):
            v = v.strip().upper()
        setattr(doc, k, v)

    if "discount" in data or "tax" in data:
        doc.total = round(max(0.0, float(doc.subtotal or 0) - float(doc.discount or 0) + float(doc.tax or 0)), 2)

    await db.commit()
    await db.refresh(doc)
    return _serialize_doc(doc)


@router.post("/{doc_id}/convert-to-sale")
async def convert_commercial_doc_to_sale(
    doc_id: uuid.UUID,
    payload: ConvertToSalePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access(module_key="commercial_docs")),
    db: AsyncSession = Depends(get_db),
):
    """Convierte una Cotización u Orden de Servicio en una Venta real descontando inventario."""
    doc = (
        await db.execute(
            select(CommercialDocument).where(
                CommercialDocument.id == doc_id,
                CommercialDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Documento no encontrado.")
    if doc.converted_sale_id:
        raise HTTPException(status_code=400, detail="Este documento ya fue convertido en venta.")

    items = doc.items or []
    if not items:
        raise HTTPException(status_code=400, detail="El documento no tiene ítems para facturar.")

    sale = Sale(
        business_id=business_id,
        user_id=current_user.id,
        customer_id=doc.customer_id,
        subtotal=float(doc.subtotal or 0),
        discount=float(doc.discount or 0),
        tax=float(doc.tax or 0),
        total=float(doc.total or 0),
        payment_method=(payload.payment_method or "EFECTIVO").upper(),
        payment_status=(payload.payment_status or "PAID").upper(),
        notes=f"Convertido desde {doc.doc_number}" + (f" · {doc.notes}" if doc.notes else ""),
        custom_attributes=doc.custom_attributes or {},
    )
    db.add(sale)
    await db.flush()

    for it in items:
        pid = it.get("product_id")
        qty = float(it.get("quantity") or 1)
        uprice = float(it.get("unit_price") or 0)
        prod = None
        if pid:
            try:
                prod = (
                    await db.execute(
                        select(Product).where(
                            Product.id == uuid.UUID(str(pid)),
                            Product.business_id == business_id,
                        )
                    )
                ).scalar_one_or_none()
            except ValueError:
                prod = None

        db.add(
            SaleDetail(
                sale_id=sale.id,
                product_id=prod.id if prod else None,
                quantity=qty,
                unit_price=uprice,
                discount=0.0,
                total=round(qty * uprice, 2),
            )
        )
        if prod and prod.track_inventory:
            prev_stock = float(prod.current_stock or 0)
            prod.current_stock = max(0.0, prev_stock - qty)
            db.add(
                InventoryMovement(
                    business_id=business_id,
                    product_id=prod.id,
                    user_id=current_user.id,
                    movement_type="VENTA",
                    quantity=-qty,
                    previous_stock=prev_stock,
                    new_stock=prod.current_stock,
                    reference_id=str(sale.id),
                )
            )

    doc.converted_sale_id = sale.id
    doc.status = "CONVERTED"
    await db.commit()

    # Disparar webhook saliente quote.converted sin bloquear la respuesta
    try:
        await dispatch_tenant_webhooks(
            db,
            owner_id=current_user.owner_id or current_user.id,
            business_id=business_id,
            event_name="quote.converted",
            payload={
                "doc_id": str(doc.id),
                "doc_number": doc.doc_number,
                "sale_id": str(sale.id),
                "total": float(sale.total or 0),
                "customer_name": doc.customer_name,
            },
        )
        await db.commit()
    except Exception:
        pass

    return {
        "status": "ok",
        "sale_id": str(sale.id),
        "doc": _serialize_doc(doc),
    }


@router.delete("/{doc_id}")
async def delete_commercial_doc(
    doc_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_access(module_key="commercial_docs")),
    db: AsyncSession = Depends(get_db),
):
    doc = (
        await db.execute(
            select(CommercialDocument).where(
                CommercialDocument.id == doc_id,
                CommercialDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Documento no encontrado.")
    await db.delete(doc)
    await db.commit()
    return {"status": "deleted"}
