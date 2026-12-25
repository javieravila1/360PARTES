from datetime import datetime
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.promotions_engine import evaluate_coupon
from app.infrastructure.database.models.promotions import Coupon, ProductBundle
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user, require_owner_or_admin

router = APIRouter()


class CouponPayload(BaseModel):
    code: str = Field(..., min_length=2, max_length=40)
    description: Optional[str] = None
    discount_type: str = "PERCENT"  # PERCENT | FIXED
    discount_value: float = Field(..., gt=0)
    min_purchase_amount: float = Field(default=0.0, ge=0)
    max_uses: Optional[int] = Field(default=None, ge=1)
    expires_at: Optional[datetime] = None
    applies_to_catalog: bool = True
    is_active: bool = True


class CouponValidatePayload(BaseModel):
    code: str
    subtotal: float = Field(..., ge=0)


class BundleItemIn(BaseModel):
    product_id: str
    product_name: str
    quantity: float = Field(..., gt=0)


class BundlePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=140)
    sku: Optional[str] = None
    description: Optional[str] = None
    bundle_price: float = Field(..., ge=0)
    items: list[BundleItemIn] = Field(..., min_length=1)
    is_active: bool = True


def _serialize_coupon(c: Coupon) -> dict[str, Any]:
    return {
        "id": str(c.id),
        "code": c.code,
        "description": c.description,
        "discount_type": c.discount_type,
        "discount_value": float(c.discount_value or 0),
        "min_purchase_amount": float(c.min_purchase_amount or 0),
        "max_uses": c.max_uses,
        "uses_count": int(c.uses_count or 0),
        "expires_at": c.expires_at.isoformat() if c.expires_at else None,
        "applies_to_catalog": bool(c.applies_to_catalog),
        "is_active": bool(c.is_active),
    }


def _serialize_bundle(b: ProductBundle) -> dict[str, Any]:
    return {
        "id": str(b.id),
        "name": b.name,
        "sku": b.sku,
        "description": b.description,
        "bundle_price": float(b.bundle_price or 0),
        "items": b.items or [],
        "is_active": bool(b.is_active),
    }


@router.get("/coupons")
async def list_coupons(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(Coupon)
            .where(Coupon.business_id == business_id)
            .order_by(desc(Coupon.created_at))
        )
    ).scalars().all()
    return [_serialize_coupon(c) for c in rows]


@router.post("/coupons", status_code=status.HTTP_201_CREATED)
async def create_coupon(
    payload: CouponPayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    code = payload.code.strip().upper().replace(" ", "")
    dup = (
        await db.execute(
            select(Coupon).where(Coupon.business_id == business_id, Coupon.code == code)
        )
    ).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail=f"Ya existe un cupón con el código {code}.")

    dtype = payload.discount_type.strip().upper()
    if dtype not in ("PERCENT", "FIXED"):
        raise HTTPException(status_code=400, detail="Tipo de descuento inválido (PERCENT o FIXED).")

    coupon = Coupon(
        business_id=business_id,
        owner_id=current_user.owner_id or current_user.id,
        code=code,
        description=(payload.description or "").strip() or None,
        discount_type=dtype,
        discount_value=payload.discount_value,
        min_purchase_amount=payload.min_purchase_amount,
        max_uses=payload.max_uses,
        expires_at=payload.expires_at,
        applies_to_catalog=payload.applies_to_catalog,
        is_active=payload.is_active,
    )
    db.add(coupon)
    await db.commit()
    await db.refresh(coupon)
    return _serialize_coupon(coupon)


@router.delete("/coupons/{coupon_id}")
async def delete_coupon(
    coupon_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    coupon = (
        await db.execute(
            select(Coupon).where(Coupon.id == coupon_id, Coupon.business_id == business_id)
        )
    ).scalar_one_or_none()
    if not coupon:
        raise HTTPException(status_code=404, detail="Cupón no encontrado.")
    await db.delete(coupon)
    await db.commit()
    return {"status": "deleted"}


@router.post("/coupons/validate")
async def validate_coupon_pos(
    payload: CouponValidatePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    code = payload.code.strip().upper()
    coupon = (
        await db.execute(
            select(Coupon).where(Coupon.business_id == business_id, Coupon.code == code)
        )
    ).scalar_one_or_none()
    res = evaluate_coupon(_serialize_coupon(coupon) if coupon else None, payload.subtotal)
    if not res["valid"]:
        raise HTTPException(status_code=400, detail=res["reason"])
    return res


@router.get("/bundles")
async def list_bundles(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(ProductBundle)
            .where(ProductBundle.business_id == business_id)
            .order_by(desc(ProductBundle.created_at))
        )
    ).scalars().all()
    return [_serialize_bundle(b) for b in rows]


@router.post("/bundles", status_code=status.HTTP_201_CREATED)
async def create_bundle(
    payload: BundlePayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    bundle = ProductBundle(
        business_id=business_id,
        owner_id=current_user.owner_id or current_user.id,
        name=payload.name.strip(),
        sku=(payload.sku or "").strip().upper() or None,
        description=(payload.description or "").strip() or None,
        bundle_price=payload.bundle_price,
        items=[it.model_dump() for it in payload.items],
        is_active=payload.is_active,
    )
    db.add(bundle)
    await db.commit()
    await db.refresh(bundle)
    return _serialize_bundle(bundle)


@router.delete("/bundles/{bundle_id}")
async def delete_bundle(
    bundle_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    bundle = (
        await db.execute(
            select(ProductBundle).where(
                ProductBundle.id == bundle_id, ProductBundle.business_id == business_id
            )
        )
    ).scalar_one_or_none()
    if not bundle:
        raise HTTPException(status_code=404, detail="Combo / Kit no encontrado.")
    await db.delete(bundle)
    await db.commit()
    return {"status": "deleted"}
