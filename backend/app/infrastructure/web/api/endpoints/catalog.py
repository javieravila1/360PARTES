from datetime import datetime, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.infrastructure.web.api.deps import get_current_user, require_access
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser
from app.infrastructure.database.models.product import Product

router = APIRouter()


def _normalize_label(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    cleaned = " ".join(value.strip().split())
    return cleaned.upper() if cleaned else None


@router.get("/availability")
async def get_catalog_availability(
    business_id: Optional[uuid.UUID] = None,
    category: Optional[str] = None,
    brand: Optional[str] = None,
    search: Optional[str] = None,
    only_in_stock: bool = False,
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("availability")),
    db: AsyncSession = Depends(get_db),
):
    """
    Consulta de disponibilidad de productos de solo lectura (sin precios de costo).
    Funciona tanto para Encargados (EMPLOYEE) como para Administradores (OWNER/ADMIN) y SUPERADMIN,
    mostrando el stock real actualizado en tiempo real de uno o todos los negocios asignados.
    """
    allowed_businesses: dict[uuid.UUID, tuple[Business, str]] = {}
    if current_user.global_role == UserRoleGlobal.SUPERADMIN:
        all_biz = (
            await db.execute(select(Business).where(Business.is_active == True))
        ).scalars().all()
        for biz in all_biz:
            allowed_businesses[biz.id] = (biz, "SUPERADMIN")
    else:
        bu_stmt = (
            select(BusinessUser)
            .join(Business, Business.id == BusinessUser.business_id)
            .where(
                BusinessUser.user_id == current_user.id,
                Business.is_active == True,
            )
            .options(selectinload(BusinessUser.business))
        )
        bu_rows = (await db.execute(bu_stmt)).scalars().all()
        for bu in bu_rows:
            if bu.business and bu.business.is_active:
                role_val = bu.role.value if hasattr(bu.role, "value") else str(bu.role)
                allowed_businesses[bu.business.id] = (bu.business, role_val)

    if not allowed_businesses:
        return {
            "businesses": [],
            "categories": [],
            "brands": [],
            "items": [],
            "summary": {
                "total_businesses": 0,
                "total_products": 0,
                "in_stock_products": 0,
                "out_of_stock_products": 0,
                "total_units": 0.0,
            },
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }

    if business_id is not None and business_id not in allowed_businesses:
        raise HTTPException(status_code=403, detail="No tienes acceso al negocio seleccionado")

    target_business_ids = [business_id] if business_id else list(allowed_businesses.keys())

    # Traer todos los productos activos de los negocios autorizados (para stats consistentes de negocios)
    stmt = (
        select(Product)
        .join(Business, Business.id == Product.business_id)
        .options(
            selectinload(Product.business),
            selectinload(Product.brand),
            selectinload(Product.category),
            selectinload(Product.batches),
        )
        .where(
            Product.business_id.in_(list(allowed_businesses.keys())),
            Product.is_active == True,
        )
        .order_by(func.lower(Product.name).asc(), func.lower(Business.name).asc())
    )
    all_products = (await db.execute(stmt)).scalars().all()

    # Estadísticas por negocio (siempre sobre todos los negocios autorizados para el selector)
    biz_stats: dict[uuid.UUID, dict] = {}
    for bid, (biz, role_val) in allowed_businesses.items():
        biz_stats[bid] = {
            "id": str(biz.id),
            "name": biz.name,
            "currency": biz.currency or "$",
            "role": role_val,
            "total_products": 0,
            "in_stock_products": 0,
            "total_units": 0.0,
        }

    categories_set: set[str] = set()
    brands_set: set[str] = set()

    cat_filter = _normalize_label(category)
    brand_filter = _normalize_label(brand)
    search_filter = search.strip().lower() if search and search.strip() else None
    target_set = set(target_business_ids)

    items = []
    total_products = 0
    in_stock_products = 0
    out_of_stock_products = 0
    total_units = 0.0

    for p in all_products:
        stock = float(p.current_stock or 0.0)
        stat = biz_stats.get(p.business_id)
        if stat is not None:
            stat["total_products"] += 1
            if stock > 0:
                stat["in_stock_products"] += 1
                stat["total_units"] += stock

        if p.business_id not in target_set:
            continue

        cat_name = _normalize_label(p.category.name if p.category else None)
        brand_name = _normalize_label(p.brand.name if p.brand else None)

        if cat_name:
            categories_set.add(cat_name)
        if brand_name:
            brands_set.add(brand_name)

        if only_in_stock and stock <= 0:
            continue
        if cat_filter and cat_name != cat_filter:
            continue
        if brand_filter and brand_name != brand_filter:
            continue
        if search_filter:
            haystack = " ".join(
                filter(
                    None,
                    [
                        p.name,
                        p.sku,
                        p.barcode,
                        p.description,
                        p.manufacturer_ref,
                        p.oem,
                        p.part_model,
                        p.engine_displacement,
                        cat_name,
                        brand_name,
                        p.business.name if p.business else None,
                    ],
                )
            ).lower()
            if search_filter not in haystack:
                continue

        total_products += 1
        if stock > 0:
            in_stock_products += 1
            total_units += stock
        else:
            out_of_stock_products += 1

        # Lotes públicos (SOLO stock y precio de venta, NUNCA cost_price)
        public_batches = [
            {
                "id": str(b.id),
                "current_stock": float(b.current_stock or 0.0),
                "selling_price": float(b.selling_price or 0.0),
            }
            for b in (p.batches or [])
            if float(b.current_stock or 0.0) > 0
        ]

        biz_obj = allowed_businesses[p.business_id][0]
        items.append(
            {
                "id": str(p.id),
                "business_id": str(p.business_id),
                "business_name": biz_obj.name,
                "business_currency": biz_obj.currency or "$",
                "name": p.name,
                "sku": p.sku,
                "barcode": p.barcode,
                "description": p.description,
                "image": p.image,
                "category_id": str(p.category_id) if p.category_id else None,
                "category_name": cat_name,
                "brand_id": str(p.brand_id) if p.brand_id else None,
                "brand_name": brand_name,
                "selling_price": float(p.selling_price or 0.0),
                "wholesale_price": float(p.wholesale_price) if p.wholesale_price is not None else None,
                "current_stock": stock,
                "min_stock": float(p.min_stock or 0.0),
                "unit_measure": p.unit_measure or "UN",
                "location": p.location,
                "manufacturer_ref": p.manufacturer_ref,
                "oem": p.oem,
                "part_model": p.part_model,
                "part_year": p.part_year,
                "engine_displacement": p.engine_displacement,
                "notes": p.notes,
                "updated_at": p.updated_at.isoformat() if p.updated_at else None,
                "batches": public_batches,
            }
        )

    businesses_list = sorted(biz_stats.values(), key=lambda x: (x["name"] or "").lower())

    return {
        "businesses": businesses_list,
        "categories": sorted(categories_set),
        "brands": sorted(brands_set),
        "items": items,
        "summary": {
            "total_businesses": len(target_business_ids),
            "total_products": total_products,
            "in_stock_products": in_stock_products,
            "out_of_stock_products": out_of_stock_products,
            "total_units": total_units,
        },
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
