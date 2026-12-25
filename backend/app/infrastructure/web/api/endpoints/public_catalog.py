from datetime import datetime, timedelta, timezone
import secrets
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, Header, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import serialize_tenant_config
from app.core.promotions_engine import evaluate_coupon
from app.core.settings_resolver import DEFAULT_PUBLIC_CATALOG_CONFIG, deep_merge_dict
from app.core.subdomains import extract_subdomain_from_host
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.payments import PaymentGatewayConfig, PaymentLink
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.promotions import Coupon
from app.infrastructure.database.models.tenant_config import TenantConfig

router = APIRouter()


async def _resolve_catalog_tenant_and_business(
    db: AsyncSession,
    slug: Optional[str],
    host: Optional[str],
) -> tuple[TenantConfig, Business, dict[str, Any]]:
    resolved_slug = (slug or "").strip().lower() or extract_subdomain_from_host(host)
    if not resolved_slug:
        raise HTTPException(status_code=404, detail="Catálogo no especificado.")

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.slug == resolved_slug))
    ).scalar_one_or_none()
    if not cfg:
        try:
            oid = uuid.UUID(resolved_slug)
            cfg = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))
            ).scalar_one_or_none()
        except ValueError:
            cfg = None

    if not cfg:
        raise HTTPException(status_code=404, detail="Tienda o catálogo no encontrado.")

    cat_cfg = deep_merge_dict(DEFAULT_PUBLIC_CATALOG_CONFIG, cfg.public_catalog_config or {})
    if not cat_cfg.get("enabled"):
        raise HTTPException(status_code=404, detail="Este catálogo público aún no está habilitado.")

    biz = None
    target_bid = cat_cfg.get("branch_id")
    if target_bid:
        try:
            biz = (
                await db.execute(
                    select(Business).where(Business.id == uuid.UUID(str(target_bid)))
                )
            ).scalar_one_or_none()
        except ValueError:
            biz = None

    if not biz:
        bu = (
            await db.execute(
                select(BusinessUser)
                .where(
                    BusinessUser.user_id == cfg.owner_id,
                    BusinessUser.role == BusinessRole.OWNER,
                )
                .limit(1)
            )
        ).scalar_one_or_none()
        if bu:
            biz = (
                await db.execute(select(Business).where(Business.id == bu.business_id))
            ).scalar_one_or_none()

    if not biz:
        raise HTTPException(status_code=404, detail="El comercio aún no tiene una sede activa.")

    return cfg, biz, cat_cfg


@router.get("/catalog")
async def get_public_catalog(
    slug: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    category_id: Optional[str] = Query(default=None),
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve el catálogo público White-Label del comercio (`<slug>.360partes.cloud/catalogo`).
    Nunca expone precios de costo ni información interna sensible.
    """
    cfg, biz, cat_cfg = await _resolve_catalog_tenant_and_business(db, slug, host)
    serialized = serialize_tenant_config(cfg)
    branding = serialized["branding"]
    loc = (serialized.get("settings") or {}).get("localization") or {}

    cats = (
        await db.execute(
            select(Category).where(Category.business_id == biz.id).order_by(Category.name)
        )
    ).scalars().all()
    brands = (
        await db.execute(
            select(Brand).where(Brand.business_id == biz.id).order_by(Brand.name)
        )
    ).scalars().all()
    cat_map = {str(c.id): c.name for c in cats}
    brand_map = {str(b.id): b.name for b in brands}

    stmt = select(Product).where(Product.business_id == biz.id, Product.is_active == True)
    if category_id:
        try:
            stmt = stmt.where(Product.category_id == uuid.UUID(category_id))
        except ValueError:
            pass
    products = (await db.execute(stmt.order_by(Product.name))).scalars().all()

    show_prices = bool(cat_cfg.get("show_prices", True))
    show_stock = bool(cat_cfg.get("show_stock", True))
    show_out_of_stock = bool(cat_cfg.get("show_out_of_stock", False))
    term = (q or "").strip().lower()

    items = []
    for p in products:
        qty = float(p.current_stock or 0)
        if not show_out_of_stock and qty <= 0:
            continue
        if term and term not in (p.name or "").lower() and term not in (p.sku or "").lower():
            continue
        items.append(
            {
                "id": str(p.id),
                "name": p.name,
                "sku": p.sku,
                "description": p.description,
                "image": p.image,
                "category_id": str(p.category_id) if p.category_id else None,
                "category_name": cat_map.get(str(p.category_id)) if p.category_id else None,
                "brand_id": str(p.brand_id) if p.brand_id else None,
                "brand_name": brand_map.get(str(p.brand_id)) if p.brand_id else None,
                "selling_price": float(p.selling_price or 0) if show_prices else None,
                "current_stock": qty if show_stock else None,
                "in_stock": qty > 0,
                "unit_measure": p.unit_measure or "UN",
            }
        )

    # Verificar si tiene al menos una pasarela activa para checkout online
    has_gateway = False
    if cat_cfg.get("allow_online_checkout"):
        gw = (
            await db.execute(
                select(PaymentGatewayConfig.id)
                .where(
                    PaymentGatewayConfig.owner_id == cfg.owner_id,
                    PaymentGatewayConfig.is_active == True,
                )
                .limit(1)
            )
        ).scalar_one_or_none()
        has_gateway = gw is not None

    return {
        "slug": cfg.slug,
        "branding": {
            "brand_name": cat_cfg.get("title") or branding.get("brand_name") or biz.name,
            "brand_subtitle": cat_cfg.get("subtitle") or branding.get("brand_subtitle") or "",
            "logo_url": branding.get("logo_url") or biz.logo,
            "primary_color": branding.get("primary_color") or "#0F4C81",
            "accent_color": branding.get("accent_color") or "#D97706",
            "font_family": branding.get("font_family") or "albert",
        },
        "catalog_config": {
            **cat_cfg,
            "can_online_checkout": bool(cat_cfg.get("allow_online_checkout") and has_gateway and show_prices),
        },
        "business": {
            "id": str(biz.id),
            "name": biz.name,
            "phone": cat_cfg.get("whatsapp_number") or biz.phone,
            "address": biz.formatted_address or biz.address,
            "city": biz.city,
            "currency": loc.get("currency") or biz.currency or "COP",
            "locale": loc.get("locale") or "es-CO",
            "decimal_places": loc.get("decimal_places", 0),
        },
        "categories": [{"id": str(c.id), "name": c.name} for c in cats],
        "brands": [{"id": str(b.id), "name": b.name} for b in brands],
        "products": items,
    }


class PublicCatalogCartItem(BaseModel):
    product_id: uuid.UUID
    quantity: float = Field(..., gt=0, le=1000)


class PublicCatalogCheckoutPayload(BaseModel):
    slug: Optional[str] = None
    payer_name: str = Field(..., min_length=2, max_length=120)
    payer_phone: Optional[str] = Field(default=None, max_length=40)
    payer_email: Optional[str] = Field(default=None, max_length=140)
    coupon_code: Optional[str] = Field(default=None, max_length=40)
    items: list[PublicCatalogCartItem] = Field(..., min_length=1, max_length=50)


class PublicCouponValidatePayload(BaseModel):
    slug: Optional[str] = None
    code: str
    subtotal: float = Field(..., ge=0)


@router.post("/catalog/validate-coupon")
async def validate_public_catalog_coupon(
    payload: PublicCouponValidatePayload,
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    _cfg, biz, _cat_cfg = await _resolve_catalog_tenant_and_business(db, payload.slug, host)
    code = payload.code.strip().upper()
    coupon = (
        await db.execute(
            select(Coupon).where(Coupon.business_id == biz.id, Coupon.code == code)
        )
    ).scalar_one_or_none()
    coupon_dict = (
        {
            "code": coupon.code,
            "discount_type": coupon.discount_type,
            "discount_value": float(coupon.discount_value or 0),
            "min_purchase_amount": float(coupon.min_purchase_amount or 0),
            "max_uses": coupon.max_uses,
            "uses_count": int(coupon.uses_count or 0),
            "expires_at": coupon.expires_at,
            "applies_to_catalog": bool(coupon.applies_to_catalog),
            "is_active": bool(coupon.is_active),
        }
        if coupon
        else None
    )
    res = evaluate_coupon(coupon_dict, payload.subtotal, for_catalog=True)
    if not res["valid"]:
        raise HTTPException(status_code=400, detail=res["reason"])
    return res


@router.post("/catalog/checkout-link")
async def create_public_catalog_checkout_link(
    payload: PublicCatalogCheckoutPayload,
    host: Optional[str] = Header(default=None, alias="Host"),
    db: AsyncSession = Depends(get_db),
):
    """
    Crea un Link de Pago real desde el carrito del catálogo público recalculando precios desde BD.
    """
    cfg, biz, cat_cfg = await _resolve_catalog_tenant_and_business(db, payload.slug, host)
    if not cat_cfg.get("allow_online_checkout") or not cat_cfg.get("show_prices", True):
        raise HTTPException(status_code=400, detail="El pago en línea directo no está habilitado en este catálogo.")

    gw = (
        await db.execute(
            select(PaymentGatewayConfig)
            .where(
                PaymentGatewayConfig.owner_id == cfg.owner_id,
                PaymentGatewayConfig.is_active == True,
            )
            .order_by(PaymentGatewayConfig.is_default.desc())
            .limit(1)
        )
    ).scalar_one_or_none()
    if not gw:
        raise HTTPException(status_code=400, detail="Este comercio no tiene pasarela de pagos activa.")

    snapshot: list[dict[str, Any]] = []
    subtotal = 0.0
    for item in payload.items:
        prod = (
            await db.execute(
                select(Product).where(
                    Product.id == item.product_id,
                    Product.business_id == biz.id,
                    Product.is_active == True,
                )
            )
        ).scalar_one_or_none()
        if not prod:
            raise HTTPException(status_code=404, detail="Uno de los productos ya no está disponible.")
        if float(prod.current_stock or 0) < float(item.quantity):
            raise HTTPException(
                status_code=400,
                detail=f"Stock insuficiente para {prod.name} (disponible: {int(prod.current_stock or 0)}).",
            )
        unit_price = float(prod.selling_price or 0)
        line_total = round(unit_price * float(item.quantity), 2)
        subtotal += line_total
        snapshot.append(
            {
                "product_id": str(prod.id),
                "name": prod.name,
                "quantity": float(item.quantity),
                "unit_price": unit_price,
                "total": line_total,
            }
        )

    discount = 0.0
    if payload.coupon_code and payload.coupon_code.strip():
        c_code = payload.coupon_code.strip().upper()
        coupon = (
            await db.execute(
                select(Coupon).where(Coupon.business_id == biz.id, Coupon.code == c_code)
            )
        ).scalar_one_or_none()
        if coupon:
            c_eval = evaluate_coupon(
                {
                    "code": coupon.code,
                    "discount_type": coupon.discount_type,
                    "discount_value": float(coupon.discount_value or 0),
                    "min_purchase_amount": float(coupon.min_purchase_amount or 0),
                    "max_uses": coupon.max_uses,
                    "uses_count": int(coupon.uses_count or 0),
                    "expires_at": coupon.expires_at,
                    "applies_to_catalog": bool(coupon.applies_to_catalog),
                    "is_active": bool(coupon.is_active),
                },
                subtotal,
                for_catalog=True,
            )
            if c_eval["valid"]:
                discount = float(c_eval["discount_amount"])
                coupon.uses_count = int(coupon.uses_count or 0) + 1

    final_total = round(max(0.0, subtotal - discount), 2)
    code = f"CAT-{secrets.token_hex(4).upper()}"
    link = PaymentLink(
        code=code,
        owner_id=cfg.owner_id,
        business_id=biz.id,
        gateway_config_id=gw.id,
        link_type="SALE_CART",
        title=f"Pedido Catálogo · {biz.name} ({len(snapshot)} ítem{'s' if len(snapshot) != 1 else ''})",
        description=f"Pedido en línea realizado por {payload.payer_name.strip()}",
        items_snapshot=snapshot,
        payer_name=payload.payer_name.strip(),
        payer_phone=(payload.payer_phone or "").strip() or None,
        payer_email=(payload.payer_email or "").strip() or None,
        subtotal=round(subtotal, 2),
        discount=discount,
        tax=0.0,
        total=final_total,
        currency=biz.currency or "COP",
        provider=gw.provider,
        status="ACTIVE",
        expires_at=datetime.now(timezone.utc) + timedelta(hours=12),
    )
    db.add(link)
    await db.commit()
    return {
        "code": code,
        "checkout_path": f"/pay/{code}",
        "total": final_total,
        "currency": link.currency,
    }
