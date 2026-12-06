from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.security import get_password_hash
from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    INDUSTRY_PRESETS,
    merge_modules,
    merge_permissions,
    serialize_tenant_config,
)
from app.infrastructure.web.api.deps import require_superadmin
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.sale import Sale
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.services.storage_service import StorageService

router = APIRouter()
storage_service = StorageService()


class BrandingPayload(BaseModel):
    brand_name: str = "360PARTES"
    brand_subtitle: str = "Gestión comercial"
    logo_url: Optional[str] = None
    primary_color: str = "#4F46E5"
    accent_color: str = "#10B981"
    industry_type: str = "GENERAL"
    item_label_singular: str = "Producto"
    item_label_plural: str = "Productos"
    business_label_singular: str = "Negocio"
    business_label_plural: str = "Negocios"


class OwnerCreatePayload(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    first_name: str = Field(..., min_length=1)
    last_name: str = Field(..., min_length=1)
    phone: Optional[str] = None
    initial_business_name: Optional[str] = None
    initial_business_currency: str = "COP"
    branding: Optional[BrandingPayload] = None
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    max_businesses: Optional[int] = None
    max_staff: Optional[int] = None


class OwnerUpdatePayload(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    new_password: Optional[str] = Field(default=None, min_length=6)
    branding: Optional[BrandingPayload] = None
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    max_businesses: Optional[int] = None
    max_staff: Optional[int] = None


class OwnerBusinessCreatePayload(BaseModel):
    name: str = Field(..., min_length=1)
    currency: str = "COP"
    description: Optional[str] = None


@router.get("/schema")
async def get_superadmin_schema(
    _admin: User = Depends(require_superadmin),
):
    return {
        "modules": MODULES_CATALOG,
        "permissions": PERMISSIONS_CATALOG,
        "industries": INDUSTRY_PRESETS,
    }


@router.get("/overview")
async def get_platform_overview(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    all_users = (await db.execute(select(User))).scalars().all()
    bu_rows = (await db.execute(select(BusinessUser))).scalars().all()

    roles_by_user: dict[uuid.UUID, set[BusinessRole]] = {}
    for bu in bu_rows:
        roles_by_user.setdefault(bu.user_id, set()).add(bu.role)

    owners_count = 0
    active_owners_count = 0
    staff_count = 0
    for u in all_users:
        if u.global_role == UserRoleGlobal.SUPERADMIN:
            continue
        u_roles = roles_by_user.get(u.id, set())
        if u_roles and all(r == BusinessRole.EMPLOYEE for r in u_roles):
            staff_count += 1
        else:
            owners_count += 1
            if u.is_active:
                active_owners_count += 1

    total_businesses = (
        await db.execute(select(func.count(Business.id)).where(Business.is_active == True))
    ).scalar() or 0
    total_products = (
        await db.execute(
            select(func.count(Product.id))
            .join(Business, Business.id == Product.business_id)
            .where(Business.is_active == True)
        )
    ).scalar() or 0
    total_sales_amount = (
        await db.execute(
            select(func.coalesce(func.sum(Sale.total), 0))
            .join(Business, Business.id == Sale.business_id)
            .where(Business.is_active == True)
        )
    ).scalar() or 0.0

    return {
        "total_owners": owners_count,
        "active_owners": active_owners_count,
        "total_staff": staff_count,
        "total_businesses": int(total_businesses),
        "total_products": int(total_products),
        "total_sales": float(total_sales_amount),
    }


async def _serialize_owner_detail(db: AsyncSession, owner: User) -> dict:
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner.id))
    ).scalar_one_or_none()

    biz_rows = (
        await db.execute(
            select(Business)
            .join(BusinessUser, Business.id == BusinessUser.business_id)
            .where(
                BusinessUser.user_id == owner.id,
                BusinessUser.role == BusinessRole.OWNER,
                Business.is_active == True,
            )
            .order_by(Business.name)
        )
    ).scalars().all()
    biz_ids = [b.id for b in biz_rows]

    staff_count = 0
    products_count = 0
    if biz_ids:
        staff_uids = (
            await db.execute(
                select(BusinessUser.user_id)
                .where(
                    BusinessUser.business_id.in_(biz_ids),
                    BusinessUser.role == BusinessRole.EMPLOYEE,
                )
                .distinct()
            )
        ).scalars().all()
        staff_count = len(staff_uids)

        products_count = (
            await db.execute(
                select(func.count(Product.id)).where(Product.business_id.in_(biz_ids))
            )
        ).scalar() or 0

    return {
        "id": str(owner.id),
        "email": owner.email,
        "first_name": owner.first_name,
        "last_name": owner.last_name,
        "phone": owner.phone,
        "is_active": owner.is_active,
        "created_at": owner.created_at.isoformat() if owner.created_at else None,
        "businesses_count": len(biz_rows),
        "staff_count": staff_count,
        "products_count": int(products_count),
        "businesses": [
            {
                "id": str(b.id),
                "name": b.name,
                "currency": b.currency or "COP",
            }
            for b in biz_rows
        ],
        "tenant_config": serialize_tenant_config(cfg),
    }


@router.get("/owners")
async def list_owners(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    users = (await db.execute(select(User).order_by(User.created_at.desc()))).scalars().all()
    bu_rows = (await db.execute(select(BusinessUser))).scalars().all()

    roles_by_user: dict[uuid.UUID, set[BusinessRole]] = {}
    for bu in bu_rows:
        roles_by_user.setdefault(bu.user_id, set()).add(bu.role)

    out = []
    for u in users:
        if u.global_role == UserRoleGlobal.SUPERADMIN:
            continue
        u_roles = roles_by_user.get(u.id, set())
        if u_roles and all(r == BusinessRole.EMPLOYEE for r in u_roles):
            continue
        out.append(await _serialize_owner_detail(db, u))
    return out


@router.post("/owners", status_code=status.HTTP_201_CREATED)
async def create_owner(
    payload: OwnerCreatePayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    normalized_email = payload.email.strip().lower()
    dup = (
        await db.execute(select(User).where(func.lower(User.email) == normalized_email))
    ).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail="Ya existe una cuenta registrada con ese correo electrónico")

    owner = User(
        email=normalized_email,
        hashed_password=get_password_hash(payload.password),
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        is_active=True,
        global_role=UserRoleGlobal.USER,
    )
    db.add(owner)
    await db.flush()

    b_data = payload.branding or BrandingPayload()
    cfg = TenantConfig(
        owner_id=owner.id,
        brand_name=b_data.brand_name.strip() or "360PARTES",
        brand_subtitle=b_data.brand_subtitle.strip() or "Gestión comercial",
        logo_url=b_data.logo_url.strip() if b_data.logo_url else None,
        primary_color=b_data.primary_color or "#4F46E5",
        accent_color=b_data.accent_color or "#10B981",
        industry_type=b_data.industry_type or "GENERAL",
        item_label_singular=b_data.item_label_singular.strip() or "Producto",
        item_label_plural=b_data.item_label_plural.strip() or "Productos",
        business_label_singular=b_data.business_label_singular.strip() or "Negocio",
        business_label_plural=b_data.business_label_plural.strip() or "Negocios",
        enabled_modules=merge_modules(payload.enabled_modules),
        permissions_matrix=merge_permissions(payload.permissions_matrix),
        max_businesses=payload.max_businesses if payload.max_businesses and payload.max_businesses > 0 else None,
        max_staff=payload.max_staff if payload.max_staff and payload.max_staff > 0 else None,
    )
    db.add(cfg)

    if payload.initial_business_name and payload.initial_business_name.strip():
        biz = Business(
            name=payload.initial_business_name.strip(),
            currency=payload.initial_business_currency.strip() or "COP",
            is_active=True,
        )
        db.add(biz)
        await db.flush()
        db.add(BusinessUser(user_id=owner.id, business_id=biz.id, role=BusinessRole.OWNER))

    await db.commit()
    await db.refresh(owner)
    return await _serialize_owner_detail(db, owner)


@router.put("/owners/{owner_id}")
async def update_owner(
    owner_id: uuid.UUID,
    payload: OwnerUpdatePayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    owner = await db.get(User, owner_id)
    if not owner or owner.global_role == UserRoleGlobal.SUPERADMIN:
        raise HTTPException(status_code=404, detail="Dueño no encontrado")

    if payload.email is not None:
        normalized_email = payload.email.strip().lower()
        if normalized_email != (owner.email or "").lower():
            dup = (
                await db.execute(select(User).where(func.lower(User.email) == normalized_email))
            ).scalar_one_or_none()
            if dup:
                raise HTTPException(status_code=400, detail="Ese correo ya está en uso por otra cuenta")
            owner.email = normalized_email

    if payload.first_name is not None and payload.first_name.strip():
        owner.first_name = payload.first_name.strip()
    if payload.last_name is not None and payload.last_name.strip():
        owner.last_name = payload.last_name.strip()
    if payload.phone is not None:
        owner.phone = payload.phone.strip() or None
    if payload.is_active is not None:
        owner.is_active = payload.is_active
    if payload.new_password:
        owner.hashed_password = get_password_hash(payload.new_password)

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner.id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(
            owner_id=owner.id,
            enabled_modules=merge_modules(None),
            permissions_matrix=merge_permissions(None),
        )
        db.add(cfg)

    if payload.branding is not None:
        b = payload.branding
        cfg.brand_name = b.brand_name.strip() or "360PARTES"
        cfg.brand_subtitle = b.brand_subtitle.strip() or "Gestión comercial"
        cfg.logo_url = b.logo_url.strip() if b.logo_url else None
        cfg.primary_color = b.primary_color or "#4F46E5"
        cfg.accent_color = b.accent_color or "#10B981"
        cfg.industry_type = b.industry_type or "GENERAL"
        cfg.item_label_singular = b.item_label_singular.strip() or "Producto"
        cfg.item_label_plural = b.item_label_plural.strip() or "Productos"
        cfg.business_label_singular = b.business_label_singular.strip() or "Negocio"
        cfg.business_label_plural = b.business_label_plural.strip() or "Negocios"

    if payload.enabled_modules is not None:
        cfg.enabled_modules = merge_modules(payload.enabled_modules)
    if payload.permissions_matrix is not None:
        cfg.permissions_matrix = merge_permissions(payload.permissions_matrix)
    if "max_businesses" in payload.model_fields_set:
        cfg.max_businesses = payload.max_businesses if payload.max_businesses and payload.max_businesses > 0 else None
    if "max_staff" in payload.model_fields_set:
        cfg.max_staff = payload.max_staff if payload.max_staff and payload.max_staff > 0 else None

    await db.commit()
    await db.refresh(owner)
    return await _serialize_owner_detail(db, owner)


@router.delete("/owners/{owner_id}")
async def deactivate_owner(
    owner_id: uuid.UUID,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    owner = await db.get(User, owner_id)
    if not owner or owner.global_role == UserRoleGlobal.SUPERADMIN:
        raise HTTPException(status_code=404, detail="Dueño no encontrado")
    owner.is_active = False
    await db.commit()
    return {"status": "ok", "message": "Cuenta del dueño desactivada correctamente"}


@router.post("/owners/{owner_id}/businesses", status_code=status.HTTP_201_CREATED)
async def create_business_for_owner(
    owner_id: uuid.UUID,
    payload: OwnerBusinessCreatePayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    owner = await db.get(User, owner_id)
    if not owner:
        raise HTTPException(status_code=404, detail="Dueño no encontrado")

    # Auto-vincular encargados globales del dueño
    prev_biz_ids = set(
        (
            await db.execute(
                select(BusinessUser.business_id)
                .join(Business, Business.id == BusinessUser.business_id)
                .where(
                    BusinessUser.user_id == owner.id,
                    BusinessUser.role == BusinessRole.OWNER,
                    Business.is_active == True,
                )
            )
        ).scalars().all()
    )

    biz = Business(
        name=payload.name.strip(),
        currency=payload.currency.strip() or "COP",
        description=payload.description,
        is_active=True,
    )
    db.add(biz)
    await db.flush()
    db.add(BusinessUser(user_id=owner.id, business_id=biz.id, role=BusinessRole.OWNER))

    if prev_biz_ids:
        emp_rows = (
            await db.execute(
                select(BusinessUser.user_id, BusinessUser.business_id).where(
                    BusinessUser.business_id.in_(prev_biz_ids),
                    BusinessUser.role == BusinessRole.EMPLOYEE,
                )
            )
        ).all()
        emp_map: dict[uuid.UUID, set[uuid.UUID]] = {}
        for uid, bid in emp_rows:
            emp_map.setdefault(uid, set()).add(bid)
        for emp_uid, assigned in emp_map.items():
            if assigned == prev_biz_ids:
                db.add(BusinessUser(user_id=emp_uid, business_id=biz.id, role=BusinessRole.EMPLOYEE))

    await db.commit()
    await db.refresh(biz)
    return {
        "id": str(biz.id),
        "name": biz.name,
        "currency": biz.currency,
        "owner_id": str(owner.id),
    }


@router.get("/businesses")
async def list_all_businesses(
    owner_id: Optional[uuid.UUID] = None,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    stmt = (
        select(Business)
        .options(selectinload(Business.users).selectinload(BusinessUser.user))
        .where(Business.is_active == True)
        .order_by(func.lower(Business.name).asc())
    )
    businesses = (await db.execute(stmt)).scalars().all()

    out = []
    for b in businesses:
        owner_bu = next((bu for bu in b.users if bu.role == BusinessRole.OWNER and bu.user), None)
        owner_obj = owner_bu.user if owner_bu else None
        if owner_id and (not owner_obj or owner_obj.id != owner_id):
            continue

        prod_stats = (
            await db.execute(
                select(func.count(Product.id), func.coalesce(func.sum(Product.current_stock), 0))
                .where(Product.business_id == b.id)
            )
        ).first()
        prod_count = int(prod_stats[0] or 0) if prod_stats else 0
        total_stock = float(prod_stats[1] or 0) if prod_stats else 0.0

        out.append({
            "id": str(b.id),
            "name": b.name,
            "currency": b.currency or "COP",
            "logo": b.logo,
            "owner_id": str(owner_obj.id) if owner_obj else None,
            "owner_name": f"{owner_obj.first_name} {owner_obj.last_name}".strip() if owner_obj else "Sin dueño",
            "owner_email": owner_obj.email if owner_obj else None,
            "products_count": prod_count,
            "total_stock": total_stock,
        })
    return out


@router.post("/upload-logo")
async def upload_tenant_logo(
    file: UploadFile = File(...),
    _admin: User = Depends(require_superadmin),
):
    try:
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename,
            file.content_type,
        )
        return {"url": file_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error subiendo logo: {str(e)}")
