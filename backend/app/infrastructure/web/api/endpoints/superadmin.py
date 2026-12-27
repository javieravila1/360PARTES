from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Request
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, func, or_, cast, String
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.config import settings
from app.core.database import get_db
from app.core.security import get_password_hash
from app.core.password_policy import generate_temp_password, record_password_history
from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    INDUSTRY_PRESETS,
    THEME_PRESETS,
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
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.audit import AuditLog
from app.infrastructure.services.storage_service import StorageService

router = APIRouter()
storage_service = StorageService()


class BrandingPayload(BaseModel):
    brand_name: str = "360PARTES"
    brand_subtitle: str = "Gestión comercial"
    logo_url: Optional[str] = None
    primary_color: str = "#0F4C81"
    accent_color: str = "#D97706"
    background_color: str = "#F4F5F7"
    surface_color: str = "#FFFFFF"
    sidebar_color: str = "#111827"
    text_color: str = "#0F172A"
    dark_background_color: str = "#0B0F17"
    dark_surface_color: str = "#131A26"
    dark_text_color: str = "#F1F5F9"
    contrast_level: str = "standard"
    font_scale: str = "md"
    border_radius: str = "md"
    theme_mode: str = "system"
    industry_type: str = "GENERAL"
    item_label_singular: str = "Producto"
    item_label_plural: str = "Productos"
    business_label_singular: str = "Negocio"
    business_label_plural: str = "Negocios"


class AISubscriptionPayload(BaseModel):
    status: str = "inactive"  # inactive | trial | active | expired
    expires_at: Optional[datetime] = None
    months_to_add: Optional[int] = None
    monthly_message_limit: Optional[int] = 500
    reset_usage: bool = False


class AISettingsPayload(BaseModel):
    groq_api_key: Optional[str] = None
    groq_model: Optional[str] = None


import re
from app.infrastructure.web.api.endpoints.settings_ops import RESERVED_SUBDOMAINS


async def _validate_owner_slug(
    db: AsyncSession, raw_slug: Optional[str], exclude_owner_id: Optional[uuid.UUID] = None
) -> Optional[str]:
    clean = (raw_slug or "").strip().lower()
    if not clean:
        return None
    if clean in RESERVED_SUBDOMAINS:
        raise HTTPException(
            status_code=400,
            detail="Ese subdominio está reservado por la plataforma. Elige otro.",
        )
    if not re.match(r"^[a-z0-9][a-z0-9\-]{1,48}[a-z0-9]$", clean):
        raise HTTPException(
            status_code=400,
            detail="El subdominio debe tener entre 3 y 50 caracteres (minúsculas, números y guiones, ej. automax)",
        )
    stmt = select(TenantConfig).where(TenantConfig.slug == clean)
    if exclude_owner_id:
        stmt = stmt.where(TenantConfig.owner_id != exclude_owner_id)
    dup = (await db.execute(stmt)).scalar_one_or_none()
    if dup:
        raise HTTPException(status_code=400, detail=f"El subdominio '{clean}.360partes.cloud' ya está en uso")
    return clean


class OwnerCreatePayload(BaseModel):
    email: EmailStr
    password: Optional[str] = Field(default=None)
    first_name: str = Field(..., min_length=1)
    last_name: str = Field(..., min_length=1)
    phone: Optional[str] = None
    slug: Optional[str] = None
    initial_business_name: Optional[str] = None
    initial_business_currency: str = "COP"
    branding: Optional[BrandingPayload] = None
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    max_businesses: Optional[int] = None
    max_staff: Optional[int] = None
    ai_subscription: Optional[AISubscriptionPayload] = None


class OwnerUpdatePayload(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    slug: Optional[str] = None
    is_active: Optional[bool] = None
    new_password: Optional[str] = Field(default=None, min_length=6)
    branding: Optional[BrandingPayload] = None
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    max_businesses: Optional[int] = None
    max_staff: Optional[int] = None
    ai_subscription: Optional[AISubscriptionPayload] = None


class OwnerBusinessCreatePayload(BaseModel):
    name: str = Field(..., min_length=1)
    currency: str = "COP"
    description: Optional[str] = None


def _apply_branding_to_cfg(cfg: TenantConfig, b: BrandingPayload) -> None:
    cfg.brand_name = b.brand_name.strip() or "360PARTES"
    cfg.brand_subtitle = b.brand_subtitle.strip() or "Gestión comercial"
    cfg.logo_url = b.logo_url.strip() if b.logo_url else None
    cfg.primary_color = b.primary_color or "#0F4C81"
    cfg.accent_color = b.accent_color or "#D97706"
    cfg.background_color = b.background_color or "#F4F5F7"
    cfg.surface_color = b.surface_color or "#FFFFFF"
    cfg.sidebar_color = b.sidebar_color or "#111827"
    cfg.text_color = b.text_color or "#0F172A"
    cfg.dark_background_color = b.dark_background_color or "#0B0F17"
    cfg.dark_surface_color = b.dark_surface_color or "#131A26"
    cfg.dark_text_color = b.dark_text_color or "#F1F5F9"
    cfg.contrast_level = b.contrast_level if b.contrast_level in ("soft", "standard", "high") else "standard"
    cfg.font_scale = b.font_scale if b.font_scale in ("sm", "md", "lg", "xl") else "md"
    cfg.border_radius = b.border_radius if b.border_radius in ("sharp", "md", "rounded") else "md"
    cfg.theme_mode = b.theme_mode if b.theme_mode in ("system", "light", "dark") else "system"
    cfg.industry_type = b.industry_type or "GENERAL"
    cfg.item_label_singular = b.item_label_singular.strip() or "Producto"
    cfg.item_label_plural = b.item_label_plural.strip() or "Productos"
    cfg.business_label_singular = b.business_label_singular.strip() or "Negocio"
    cfg.business_label_plural = b.business_label_plural.strip() or "Negocios"


def _apply_ai_subscription_to_cfg(cfg: TenantConfig, sub: AISubscriptionPayload) -> None:
    valid_status = {"inactive", "trial", "active", "expired"}
    cfg.ai_subscription_status = sub.status if sub.status in valid_status else "inactive"
    if sub.months_to_add and sub.months_to_add > 0:
        now = datetime.now(timezone.utc)
        base = cfg.ai_subscription_expires_at
        if base and base.tzinfo is None:
            base = base.replace(tzinfo=timezone.utc)
        start = base if (base and base > now) else now
        cfg.ai_subscription_expires_at = start + timedelta(days=30 * sub.months_to_add)
        if cfg.ai_subscription_status == "inactive":
            cfg.ai_subscription_status = "active"
    elif "expires_at" in sub.model_fields_set:
        cfg.ai_subscription_expires_at = sub.expires_at
    if "monthly_message_limit" in sub.model_fields_set:
        cfg.ai_monthly_message_limit = sub.monthly_message_limit if (sub.monthly_message_limit and sub.monthly_message_limit > 0) else None
    if sub.reset_usage:
        cfg.ai_messages_used_this_month = 0
        cfg.ai_usage_month = datetime.now(timezone.utc).strftime("%Y-%m")


@router.get("/schema")
async def get_superadmin_schema(
    _admin: User = Depends(require_superadmin),
):
    return {
        "modules": MODULES_CATALOG,
        "permissions": PERMISSIONS_CATALOG,
        "industries": INDUSTRY_PRESETS,
        "theme_presets": THEME_PRESETS,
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

    temp_password = (payload.password or "").strip() or generate_temp_password()
    initial_hash = get_password_hash(temp_password)
    owner = User(
        email=normalized_email,
        hashed_password=initial_hash,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        is_active=True,
        global_role=UserRoleGlobal.USER,
        must_change_password=True,
    )
    db.add(owner)
    await db.flush()
    await record_password_history(db, owner.id, initial_hash)

    validated_slug = await _validate_owner_slug(db, payload.slug)

    b_data = payload.branding or BrandingPayload()
    cfg = TenantConfig(
        owner_id=owner.id,
        slug=validated_slug,
        enabled_modules=merge_modules(payload.enabled_modules),
        permissions_matrix=merge_permissions(payload.permissions_matrix),
        max_businesses=payload.max_businesses if payload.max_businesses and payload.max_businesses > 0 else None,
        max_staff=payload.max_staff if payload.max_staff and payload.max_staff > 0 else None,
    )
    _apply_branding_to_cfg(cfg, b_data)
    if payload.ai_subscription is not None:
        _apply_ai_subscription_to_cfg(cfg, payload.ai_subscription)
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
    detail = await _serialize_owner_detail(db, owner)
    detail["temporary_password"] = temp_password
    detail["must_change_password"] = True
    return detail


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
        await record_password_history(db, owner.id, owner.hashed_password)
        new_hash = get_password_hash(payload.new_password)
        owner.hashed_password = new_hash
        owner.must_change_password = True
        await record_password_history(db, owner.id, new_hash)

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
        _apply_branding_to_cfg(cfg, payload.branding)
    if payload.ai_subscription is not None:
        _apply_ai_subscription_to_cfg(cfg, payload.ai_subscription)

    if payload.enabled_modules is not None:
        cfg.enabled_modules = merge_modules(payload.enabled_modules)
    if payload.permissions_matrix is not None:
        cfg.permissions_matrix = merge_permissions(payload.permissions_matrix)
    if "slug" in payload.model_fields_set:
        cfg.slug = await _validate_owner_slug(db, payload.slug, exclude_owner_id=owner.id)
    if "max_businesses" in payload.model_fields_set:
        cfg.max_businesses = payload.max_businesses if payload.max_businesses and payload.max_businesses > 0 else None
    if "max_staff" in payload.model_fields_set:
        cfg.max_staff = payload.max_staff if payload.max_staff and payload.max_staff > 0 else None

    await db.commit()
    await db.refresh(owner)
    detail = await _serialize_owner_detail(db, owner)
    if payload.new_password:
        detail["temporary_password"] = payload.new_password
        detail["must_change_password"] = True
    return detail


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
    request: Request,
    file: UploadFile = File(...),
    _admin: User = Depends(require_superadmin),
):
    from app.infrastructure.web.api.endpoints.files import _detect_safe_image_mime
    try:
        content = await file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="El logo supera el tamaño máximo permitido (5 MB)")
        detected_mime = _detect_safe_image_mime(content)
        if not detected_mime:
            raise HTTPException(status_code=400, detail="Logo inválido. Solo se permiten imágenes reales JPG, PNG, WebP o GIF.")
        await file.seek(0)
        proto = request.headers.get("x-forwarded-proto") or request.url.scheme
        host = request.headers.get("x-forwarded-host") or request.headers.get("host")
        base_url = f"{proto}://{host}" if host else str(request.base_url).rstrip("/")
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename or "logo.png",
            detected_mime,
            base_url,
            "logo",
        )
        return {"url": file_url}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error subiendo logo: {str(e)}")


@router.get("/ai-settings")
async def get_ai_settings(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key.in_(["groq_api_key", "groq_model"]))
        )
    ).scalars().all()
    kv = {r.key: r.value for r in rows}
    raw_key = (kv.get("groq_api_key") or settings.GROQ_API_KEY or "").strip()
    model = (kv.get("groq_model") or settings.GROQ_MODEL or "llama-3.3-70b-versatile").strip()
    masked = f"{raw_key[:6]}...{raw_key[-4:]}" if len(raw_key) >= 12 else ("Configurada" if raw_key else "")
    return {
        "configured": bool(raw_key),
        "masked_api_key": masked,
        "groq_model": model,
        "available_models": [
            "llama-3.3-70b-versatile",
            "llama-3.1-8b-instant",
            "qwen/qwen3-32b",
            "openai/gpt-oss-120b",
        ],
    }


@router.put("/ai-settings")
async def update_ai_settings(
    payload: AISettingsPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    async def _upsert(k: str, v: str):
        existing = (
            await db.execute(select(SystemSetting).where(SystemSetting.key == k))
        ).scalar_one_or_none()
        if existing:
            existing.value = v
        else:
            db.add(SystemSetting(key=k, value=v))

    if payload.groq_api_key is not None:
        await _upsert("groq_api_key", payload.groq_api_key.strip())
    if payload.groq_model is not None and payload.groq_model.strip():
        await _upsert("groq_model", payload.groq_model.strip())
    await db.commit()
    return await get_ai_settings(_admin=_admin, db=db)


@router.get("/audit-logs")
async def get_audit_logs(
    owner_id: Optional[uuid.UUID] = None,
    business_id: Optional[uuid.UUID] = None,
    user_id: Optional[uuid.UUID] = None,
    action: Optional[str] = None,
    entity: Optional[str] = None,
    search: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    limit: int = 50,
    offset: int = 0,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """
    Registro global de auditoría para el SuperAdmin:
    inicios de sesión, creaciones, modificaciones (con snapshot antes/después y diff exacto) y eliminaciones.
    """
    limit = max(1, min(limit, 200))
    offset = max(0, offset)

    conditions = []

    if owner_id:
        # Incluir acciones directas del dueño + acciones en sus negocios + acciones de sus encargados
        owner_biz_ids = (
            await db.execute(
                select(BusinessUser.business_id).where(
                    BusinessUser.user_id == owner_id,
                    BusinessUser.role == BusinessRole.OWNER,
                )
            )
        ).scalars().all()
        related_user_ids = {owner_id}
        if owner_biz_ids:
            emp_ids = (
                await db.execute(
                    select(BusinessUser.user_id).where(BusinessUser.business_id.in_(owner_biz_ids))
                )
            ).scalars().all()
            related_user_ids.update(emp_ids)
        if owner_biz_ids:
            conditions.append(
                or_(
                    AuditLog.user_id.in_(list(related_user_ids)),
                    AuditLog.business_id.in_(owner_biz_ids),
                )
            )
        else:
            conditions.append(AuditLog.user_id == owner_id)

    if business_id:
        conditions.append(AuditLog.business_id == business_id)
    if user_id:
        conditions.append(AuditLog.user_id == user_id)
    if action:
        conditions.append(AuditLog.action == action.upper())
    if entity:
        conditions.append(AuditLog.entity == entity)
    if start_date:
        try:
            dt_start = datetime.strptime(start_date[:10], "%Y-%m-%d")
            conditions.append(AuditLog.created_at >= dt_start)
        except ValueError:
            pass
    if end_date:
        try:
            dt_end = datetime.strptime(end_date[:10], "%Y-%m-%d") + timedelta(days=1)
            conditions.append(AuditLog.created_at < dt_end)
        except ValueError:
            pass
    if search and search.strip():
        q = f"%{search.strip()}%"
        conditions.append(
            or_(
                AuditLog.action.ilike(q),
                AuditLog.entity.ilike(q),
                AuditLog.entity_id.ilike(q),
                cast(AuditLog.details, String).ilike(q),
            )
        )

    total_stmt = select(func.count(AuditLog.id)).where(*conditions)
    total = int((await db.execute(total_stmt)).scalar() or 0)

    # Estadísticas del día actual (UTC/server)
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    logins_today = int(
        (
            await db.execute(
                select(func.count(AuditLog.id)).where(
                    AuditLog.action == "LOGIN",
                    AuditLog.created_at >= today_start,
                )
            )
        ).scalar()
        or 0
    )
    updates_today = int(
        (
            await db.execute(
                select(func.count(AuditLog.id)).where(
                    AuditLog.action.in_(["UPDATE", "ADJUST_STOCK", "RETURN", "PAYMENT"]),
                    AuditLog.created_at >= today_start,
                )
            )
        ).scalar()
        or 0
    )
    deletes_today = int(
        (
            await db.execute(
                select(func.count(AuditLog.id)).where(
                    AuditLog.action == "DELETE",
                    AuditLog.created_at >= today_start,
                )
            )
        ).scalar()
        or 0
    )

    stmt = (
        select(AuditLog)
        .options(selectinload(AuditLog.user), selectinload(AuditLog.business))
        .where(*conditions)
        .order_by(AuditLog.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    rows = (await db.execute(stmt)).scalars().all()

    items = []
    for log in rows:
        details = log.details if isinstance(log.details, dict) else {}
        items.append({
            "id": str(log.id),
            "created_at": log.created_at.isoformat() if log.created_at else None,
            "action": log.action,
            "entity": log.entity,
            "entity_id": log.entity_id,
            "user_id": str(log.user_id) if log.user_id else None,
            "user_name": f"{log.user.first_name} {log.user.last_name}".strip() if log.user else "Sistema / Anónimo",
            "user_email": log.user.email if log.user else None,
            "user_global_role": log.user.global_role.value if log.user and hasattr(log.user.global_role, "value") else None,
            "business_id": str(log.business_id) if log.business_id else None,
            "business_name": log.business.name if log.business else None,
            "summary": details.get("summary") or f"{log.action} {log.entity}",
            "method": details.get("method"),
            "path": details.get("path"),
            "ip_address": details.get("ip_address"),
            "user_agent": details.get("user_agent"),
            "before": details.get("before"),
            "after": details.get("after"),
            "changes": details.get("changes") or {},
        })

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "stats": {
            "total_logs": total,
            "logins_today": logins_today,
            "updates_today": updates_today,
            "deletes_today": deletes_today,
        },
        "items": items,
    }


@router.get("/platform-modules-summary")
async def get_platform_modules_summary(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Resumen global de módulos parametrizables SaaS (Planes, Geo/Mapa, Pasarelas, DIAN/Factus) para SuperAdmin."""
    from app.infrastructure.database.models.saas_platform import SaasPlan
    from app.infrastructure.database.models.geo import Country, GeoCity
    from app.infrastructure.database.models.payments import (
        PaymentGatewayConfig,
        PaymentLink,
        PaymentTransaction,
    )
    from app.infrastructure.database.models.fiscal import FiscalConfig, ElectronicDocument
    from app.infrastructure.services.geo_seed import ensure_geo_seeded

    await ensure_geo_seeded(db)

    plans_count = int((await db.execute(select(func.count(SaasPlan.id)))).scalar() or 0)
    countries_count = int((await db.execute(select(func.count(Country.id)))).scalar() or 0)
    cities_count = int((await db.execute(select(func.count(GeoCity.id)))).scalar() or 0)
    total_businesses = int(
        (await db.execute(select(func.count(Business.id)).where(Business.is_active == True))).scalar() or 0
    )
    geolocated_businesses = int(
        (
            await db.execute(
                select(func.count(Business.id)).where(
                    Business.is_active == True,
                    Business.latitude.is_not(None),
                    Business.longitude.is_not(None),
                )
            )
        ).scalar()
        or 0
    )
    gateways_count = int(
        (await db.execute(select(func.count(PaymentGatewayConfig.id)).where(PaymentGatewayConfig.is_active == True))).scalar()
        or 0
    )
    payment_links_count = int((await db.execute(select(func.count(PaymentLink.id)))).scalar() or 0)
    paid_links_count = int(
        (await db.execute(select(func.count(PaymentLink.id)).where(PaymentLink.status == "PAID"))).scalar() or 0
    )
    online_revenue_total = float(
        (
            await db.execute(
                select(func.coalesce(func.sum(PaymentTransaction.amount), 0)).where(
                    PaymentTransaction.status == "APPROVED"
                )
            )
        ).scalar()
        or 0
    )
    fiscal_configured_count = int(
        (
            await db.execute(
                select(func.count(FiscalConfig.id)).where(
                    FiscalConfig.is_active == True,
                    FiscalConfig.provider_mode != "NONE",
                )
            )
        ).scalar()
        or 0
    )
    electronic_docs_count = int((await db.execute(select(func.count(ElectronicDocument.id)))).scalar() or 0)
    electronic_docs_accepted = int(
        (
            await db.execute(
                select(func.count(ElectronicDocument.id)).where(ElectronicDocument.status == "ACCEPTED")
            )
        ).scalar()
        or 0
    )

    return {
        "plans_count": plans_count,
        "countries_count": countries_count,
        "cities_count": cities_count,
        "total_businesses": total_businesses,
        "geolocated_businesses": geolocated_businesses,
        "gateways_count": gateways_count,
        "payment_links_count": payment_links_count,
        "paid_links_count": paid_links_count,
        "online_revenue_total": online_revenue_total,
        "fiscal_configured_count": fiscal_configured_count,
        "electronic_docs_count": electronic_docs_count,
        "electronic_docs_accepted": electronic_docs_accepted,
    }


@router.get("/payments-overview")
async def get_superadmin_payments_overview(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Vista global SuperAdmin de pasarelas omnicanales, links de pago y transacciones de todos los negocios."""
    from app.infrastructure.database.models.payments import (
        PaymentGatewayConfig,
        PaymentLink,
        PaymentTransaction,
    )

    biz_rows = (await db.execute(select(Business.id, Business.name).where(Business.is_active == True).order_by(Business.name.asc()))).all()
    biz_map = {r[0]: r[1] for r in biz_rows}
    user_rows = (await db.execute(select(User.id, User.first_name, User.last_name, User.email))).all()
    user_map = {r[0]: (f"{r[1]} {r[2]}".strip() or r[3]) for r in user_rows}

    # Construir directorio de dueños y sus sedes para el configurador asistido SuperAdmin
    owner_links = (
        await db.execute(
            select(
                User.id,
                User.first_name,
                User.last_name,
                User.email,
                TenantConfig.brand_name,
                Business.id,
                Business.name,
            )
            .join(BusinessUser, BusinessUser.user_id == User.id)
            .join(Business, Business.id == BusinessUser.business_id)
            .outerjoin(TenantConfig, TenantConfig.owner_id == User.id)
            .where(BusinessUser.role == BusinessRole.OWNER, Business.is_active == True)
            .order_by(Business.name.asc())
        )
    ).all()
    owners_dir: dict[str, dict] = {}
    for oid, fn, ln, email, brand_name, bid, bname in owner_links:
        oid_str = str(oid)
        if oid_str not in owners_dir:
            display = f"{fn or ''} {ln or ''}".strip() or email
            owners_dir[oid_str] = {
                "id": oid_str,
                "name": display,
                "email": email,
                "brand_name": brand_name or display,
                "businesses": [],
            }
        owners_dir[oid_str]["businesses"].append({"id": str(bid), "name": bname})

    gateways = (
        await db.execute(select(PaymentGatewayConfig).order_by(PaymentGatewayConfig.is_default.desc(), PaymentGatewayConfig.created_at.desc()).limit(150))
    ).scalars().all()
    links = (
        await db.execute(select(PaymentLink).order_by(PaymentLink.created_at.desc()).limit(100))
    ).scalars().all()
    txs = (
        await db.execute(select(PaymentTransaction).order_by(PaymentTransaction.created_at.desc()).limit(100))
    ).scalars().all()

    return {
        "owners": sorted(owners_dir.values(), key=lambda x: (x["name"] or "").lower()),
        "gateways": [
            {
                "id": str(g.id),
                "owner_id": str(g.owner_id),
                "owner_name": user_map.get(g.owner_id, "Dueño"),
                "business_id": str(g.business_id) if g.business_id else None,
                "business_name": biz_map.get(g.business_id, "Todas las sedes") if g.business_id else "Todas las sedes",
                "provider": g.provider,
                "display_name": g.display_name,
                "environment": g.environment,
                "public_key": g.public_key or "",
                "has_secret_key": bool(g.secret_key_encrypted),
                "has_webhook_secret": bool(g.webhook_secret_encrypted),
                "has_integrity_secret": bool(g.integrity_secret_encrypted),
                "extra_config": g.extra_config or {},
                "is_default": g.is_default,
                "is_active": g.is_active,
                "enabled_methods": g.enabled_methods or [],
                "webhook_url": f"/api/v1/payments/webhooks/{(g.provider or '').lower()}/{g.id}",
            }
            for g in gateways
        ],
        "links": [
            {
                "id": str(lk.id),
                "code": lk.code,
                "business_name": biz_map.get(lk.business_id, "Sede"),
                "owner_name": user_map.get(lk.owner_id, "Dueño"),
                "link_type": lk.link_type,
                "title": lk.title,
                "provider": lk.provider,
                "total": float(lk.total or 0),
                "currency": lk.currency,
                "status": lk.status,
                "created_at": lk.created_at.isoformat() if lk.created_at else None,
            }
            for lk in links
        ],
        "transactions": [
            {
                "id": str(t.id),
                "business_name": biz_map.get(t.business_id, "Sede"),
                "provider": t.provider,
                "provider_tx_id": t.provider_tx_id,
                "direction": t.direction,
                "payment_method_type": t.payment_method_type,
                "amount": float(t.amount or 0),
                "currency": t.currency,
                "status": t.status,
                "created_at": t.created_at.isoformat() if t.created_at else None,
            }
            for t in txs
        ],
    }


@router.get("/fiscal-overview")
async def get_superadmin_fiscal_overview(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Vista global SuperAdmin de configuraciones DIAN Directo / Factus, sedes disponibles y documentos electrónicos."""
    from app.infrastructure.database.models.fiscal import FiscalConfig, ElectronicDocument

    biz_objs = (
        await db.execute(
            select(Business).where(Business.is_active == True).order_by(Business.name.asc())
        )
    ).scalars().all()
    biz_map = {b.id: b.name for b in biz_objs}

    # Resolver dueño principal de cada sede + marca corporativa
    owner_links = (
        await db.execute(
            select(
                BusinessUser.business_id,
                User.id,
                User.first_name,
                User.last_name,
                User.email,
                TenantConfig.brand_name,
            )
            .join(User, User.id == BusinessUser.user_id)
            .outerjoin(TenantConfig, TenantConfig.owner_id == User.id)
            .where(BusinessUser.role == BusinessRole.OWNER)
        )
    ).all()
    owner_by_biz = {}
    owners_agg: dict[str, dict] = {}
    for row in owner_links:
        biz_id, oid, fn, ln, email, brand_name = row
        oid_str = str(oid)
        owner_name = f"{fn or ''} {ln or ''}".strip() or email
        owner_by_biz[biz_id] = {
            "owner_id": oid_str,
            "owner_name": owner_name,
            "owner_email": email,
            "owner_brand": brand_name or owner_name,
        }
        if oid_str not in owners_agg:
            owners_agg[oid_str] = {
                "id": oid_str,
                "name": owner_name,
                "email": email,
                "brand_name": brand_name or owner_name,
                "businesses_count": 0,
            }

    configs = (
        await db.execute(select(FiscalConfig).order_by(FiscalConfig.created_at.desc()).limit(250))
    ).scalars().all()
    cfg_by_biz = {c.business_id: c for c in configs}

    docs = (
        await db.execute(select(ElectronicDocument).order_by(ElectronicDocument.created_at.desc()).limit(150))
    ).scalars().all()

    business_items = []
    for b in biz_objs:
        oinfo = owner_by_biz.get(b.id)
        if oinfo and oinfo["owner_id"] in owners_agg:
            owners_agg[oinfo["owner_id"]]["businesses_count"] += 1
        business_items.append(
            {
                "id": str(b.id),
                "name": b.name,
                "tax_id": b.document_id,
                "owner_id": oinfo["owner_id"] if oinfo else "unassigned",
                "owner_name": oinfo["owner_name"] if oinfo else "Sin dueño",
                "owner_email": oinfo["owner_email"] if oinfo else "",
                "owner_brand": oinfo["owner_brand"] if oinfo else "",
                "configured": b.id in cfg_by_biz and (cfg_by_biz[b.id].provider_mode or "NONE") != "NONE",
                "provider_mode": cfg_by_biz[b.id].provider_mode if b.id in cfg_by_biz else "NONE",
                "environment": cfg_by_biz[b.id].environment if b.id in cfg_by_biz else "SANDBOX",
                "nit": cfg_by_biz[b.id].nit if b.id in cfg_by_biz else (b.document_id or ""),
                "dv": cfg_by_biz[b.id].dv if b.id in cfg_by_biz else "",
                "has_factus_credentials": bool(
                    b.id in cfg_by_biz
                    and cfg_by_biz[b.id].factus_client_id_encrypted
                    and cfg_by_biz[b.id].factus_client_secret_encrypted
                ),
                "has_certificate_p12": bool(b.id in cfg_by_biz and cfg_by_biz[b.id].certificate_p12_encrypted),
                "is_active": bool(b.id in cfg_by_biz and cfg_by_biz[b.id].is_active),
            }
        )

    owners_list = sorted(owners_agg.values(), key=lambda x: (x["name"] or "").lower())

    return {
        "owners": owners_list,
        "businesses": business_items,
        "configs": [
            {
                "id": str(c.id),
                "business_id": str(c.business_id),
                "business_name": biz_map.get(c.business_id, "Sede"),
                "country_iso2": c.country_iso2,
                "provider_mode": c.provider_mode,
                "environment": c.environment,
                "nit": c.nit,
                "dv": c.dv,
                "business_legal_name": c.business_legal_name,
                "has_certificate_p12": bool(c.certificate_p12_encrypted),
                "has_factus_credentials": bool(c.factus_client_id_encrypted and c.factus_client_secret_encrypted),
                "auto_emit_on_sale": c.auto_emit_on_sale,
                "is_active": c.is_active,
            }
            for c in configs
        ],
        "documents": [
            {
                "id": str(d.id),
                "business_id": str(d.business_id),
                "business_name": biz_map.get(d.business_id, "Sede"),
                "provider_mode": d.provider_mode,
                "doc_type": d.doc_type,
                "full_number": d.full_number,
                "cufe": d.cufe,
                "status": d.status,
                "error_message": d.error_message,
                "created_at": d.created_at.isoformat() if d.created_at else None,
            }
            for d in docs
        ],
    }


class BulkFiscalConfigPayload(BaseModel):
    business_ids: list[str]
    country_iso2: str = "CO"
    provider_mode: str = "DIAN_DIRECT"
    environment: str = "SANDBOX"
    nit: Optional[str] = None
    dv: Optional[str] = None
    business_legal_name: Optional[str] = None
    tax_regime: Optional[str] = "RESPONSABLE_IVA"
    fiscal_responsibilities: list[str] = Field(default_factory=lambda: ["R-99-PN"])
    municipality_dane_code: Optional[str] = "11001"
    factus_municipality_id: Optional[int] = 980
    fiscal_email: Optional[str] = None
    software_id: Optional[str] = None
    software_pin: Optional[str] = None
    test_set_id: Optional[str] = None
    factus_client_id: Optional[str] = None
    factus_client_secret: Optional[str] = None
    factus_username: Optional[str] = None
    factus_password: Optional[str] = None
    auto_emit_on_sale: bool = False
    is_active: bool = True


@router.post("/fiscal/bulk-config")
async def bulk_save_fiscal_config(
    payload: BulkFiscalConfigPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Aplica la misma configuración DIAN Directo / Factus a múltiples sedes seleccionadas en un solo paso."""
    from app.core.secrets import encrypt_secret
    from app.infrastructure.database.models.fiscal import FiscalConfig

    valid_uuids: list[uuid.UUID] = []
    for raw_id in payload.business_ids:
        try:
            valid_uuids.append(uuid.UUID(str(raw_id)))
        except ValueError:
            continue
    if not valid_uuids:
        raise HTTPException(status_code=400, detail="Selecciona al menos una sede válida.")

    active_biz_ids = (
        await db.execute(
            select(Business.id).where(Business.id.in_(valid_uuids), Business.is_active == True)
        )
    ).scalars().all()
    if not active_biz_ids:
        raise HTTPException(status_code=404, detail="No se encontraron sedes activas.")

    existing_cfgs = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id.in_(active_biz_ids)))
    ).scalars().all()
    cfg_map = {c.business_id: c for c in existing_cfgs}

    for biz_id in active_biz_ids:
        cfg = cfg_map.get(biz_id)
        if not cfg:
            cfg = FiscalConfig(business_id=biz_id)
            db.add(cfg)
        cfg.country_iso2 = payload.country_iso2.upper()
        cfg.provider_mode = payload.provider_mode.upper()
        cfg.environment = payload.environment.upper()
        cfg.nit = payload.nit
        cfg.dv = payload.dv
        cfg.business_legal_name = payload.business_legal_name
        cfg.tax_regime = payload.tax_regime
        cfg.fiscal_responsibilities = payload.fiscal_responsibilities
        cfg.municipality_dane_code = payload.municipality_dane_code
        cfg.factus_municipality_id = payload.factus_municipality_id
        cfg.fiscal_email = payload.fiscal_email
        if payload.software_id is not None:
            cfg.software_id = payload.software_id
        if payload.software_pin:
            cfg.software_pin_encrypted = encrypt_secret(payload.software_pin)
        if payload.test_set_id is not None:
            cfg.test_set_id = payload.test_set_id
        if payload.factus_client_id:
            cfg.factus_client_id_encrypted = encrypt_secret(payload.factus_client_id)
        if payload.factus_client_secret:
            cfg.factus_client_secret_encrypted = encrypt_secret(payload.factus_client_secret)
        if payload.factus_username:
            cfg.factus_username_encrypted = encrypt_secret(payload.factus_username)
        if payload.factus_password:
            cfg.factus_password_encrypted = encrypt_secret(payload.factus_password)
            cfg.factus_access_token_encrypted = None
            cfg.factus_refresh_token_encrypted = None
            cfg.factus_token_expires_at = None
        cfg.auto_emit_on_sale = payload.auto_emit_on_sale
        cfg.is_active = payload.is_active

    await db.commit()
    return {
        "updated_count": len(active_biz_ids),
        "business_ids": [str(bid) for bid in active_biz_ids],
    }


class BulkBusinessIdsPayload(BaseModel):
    business_ids: list[str]


@router.post("/fiscal/bulk-sync-ranges")
async def bulk_sync_factus_ranges(
    payload: BulkBusinessIdsPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Sincroniza rangos de numeración de Factus en todas las sedes seleccionadas."""
    from app.core.secrets import encrypt_secret
    from app.infrastructure.database.models.fiscal import FiscalConfig, FiscalResolution
    from app.infrastructure.services.fiscal.factus_adapter import FactusFiscalAdapter
    from app.infrastructure.services.fiscal.service import _runtime_fiscal_config

    valid_uuids: list[uuid.UUID] = []
    for raw_id in payload.business_ids:
        try:
            valid_uuids.append(uuid.UUID(str(raw_id)))
        except ValueError:
            continue
    if not valid_uuids:
        raise HTTPException(status_code=400, detail="Selecciona al menos una sede válida.")

    cfgs = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id.in_(valid_uuids)))
    ).scalars().all()
    if not cfgs:
        raise HTTPException(status_code=400, detail="Guarda primero las credenciales de Factus en las sedes seleccionadas.")

    adapter = FactusFiscalAdapter()
    # Autenticar y consultar rangos una vez usando la primera sede con credenciales Factus
    source_cfg = next(
        (c for c in cfgs if c.factus_client_id_encrypted and c.factus_client_secret_encrypted),
        None,
    )
    if not source_cfg:
        raise HTTPException(status_code=400, detail="Ninguna sede seleccionada tiene credenciales OAuth2 de Factus.")

    try:
        synced = await adapter.sync_numbering_ranges(_runtime_fiscal_config(source_cfg))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    tok = synced.get("tokens") or {}
    items = synced.get("data") or []
    total_ranges = 0

    for cfg in cfgs:
        if tok.get("access_token"):
            cfg.factus_access_token_encrypted = encrypt_secret(tok["access_token"])
            if tok.get("refresh_token"):
                cfg.factus_refresh_token_encrypted = encrypt_secret(tok["refresh_token"])
            cfg.factus_token_expires_at = tok.get("expires_at")

        for item in items:
            doc_name = str(item.get("document") or "").lower()
            if "crédito" in doc_name or "credito" in doc_name:
                doc_type = "CREDIT_NOTE"
            elif "débito" in doc_name or "debito" in doc_name:
                doc_type = "DEBIT_NOTE"
            elif "soporte" in doc_name:
                doc_type = "SUPPORT_DOC"
            else:
                doc_type = "INVOICE"

            ext_id = item.get("id")
            existing = (
                await db.execute(
                    select(FiscalResolution).where(
                        FiscalResolution.business_id == cfg.business_id,
                        FiscalResolution.external_range_id == ext_id,
                    )
                )
            ).scalar_one_or_none()
            if not existing:
                existing = FiscalResolution(
                    business_id=cfg.business_id,
                    doc_type=doc_type,
                    external_range_id=ext_id,
                    resolution_number=str(item.get("resolution_number") or "FACTUS"),
                    prefix=str(item.get("prefix") or "FE"),
                    range_from=int(item.get("from") or 1),
                    range_to=int(item.get("to") or 5000),
                    current_number=int(item.get("current") or 0),
                    is_active=bool(item.get("is_active", True)),
                )
                db.add(existing)
            else:
                existing.current_number = int(item.get("current") or existing.current_number)
                existing.is_active = bool(item.get("is_active", True))
            total_ranges += 1

    await db.commit()
    return {
        "synced_businesses": len(cfgs),
        "ranges_per_business": len(items),
        "total_ranges_synced": total_ranges,
    }


@router.post("/fiscal/bulk-certificate")
async def bulk_upload_dian_certificate(
    file: UploadFile = File(...),
    password: str = Form(...),
    business_ids: str = Form(...),
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Carga y cifra el certificado digital .p12/.pfx en múltiples sedes seleccionadas."""
    from cryptography.hazmat.primitives.serialization import pkcs12
    from app.core.secrets import encrypt_bytes, encrypt_secret
    from app.infrastructure.database.models.fiscal import FiscalConfig

    raw = await file.read()
    if not raw or len(raw) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Archivo de certificado inválido o mayor a 2MB.")

    try:
        key, cert, _ = pkcs12.load_key_and_certificates(raw, password.encode("utf-8"))
        if key is None or cert is None:
            raise ValueError("El archivo no contiene clave privada y certificado X.509.")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"No se pudo abrir el certificado .p12 con esa clave: {exc}")

    valid_uuids: list[uuid.UUID] = []
    for part in business_ids.split(","):
        cleaned = part.strip()
        if not cleaned:
            continue
        try:
            valid_uuids.append(uuid.UUID(cleaned))
        except ValueError:
            continue
    if not valid_uuids:
        raise HTTPException(status_code=400, detail="Selecciona al menos una sede válida.")

    active_biz_ids = (
        await db.execute(
            select(Business.id).where(Business.id.in_(valid_uuids), Business.is_active == True)
        )
    ).scalars().all()
    if not active_biz_ids:
        raise HTTPException(status_code=404, detail="No se encontraron sedes activas.")

    existing_cfgs = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id.in_(active_biz_ids)))
    ).scalars().all()
    cfg_map = {c.business_id: c for c in existing_cfgs}

    enc_raw = encrypt_bytes(raw)
    enc_pwd = encrypt_secret(password)
    fname = file.filename or "certificado.p12"

    for biz_id in active_biz_ids:
        cfg = cfg_map.get(biz_id)
        if not cfg:
            cfg = FiscalConfig(business_id=biz_id, provider_mode="DIAN_DIRECT")
            db.add(cfg)
        cfg.certificate_p12_encrypted = enc_raw
        cfg.certificate_password_encrypted = enc_pwd
        cfg.certificate_filename = fname

    await db.commit()
    return {
        "ok": True,
        "updated_count": len(active_biz_ids),
        "certificate_filename": fname,
    }


# ==================== FACTURACIÓN SAAS, LICENCIAS PERPETUAS Y SALUD OPERATIVA ====================

SAAS_BILLING_KEYS = (
    "saas_wompi_url",
    "saas_bre_b_key",
    "saas_whatsapp",
    "saas_bank_instructions",
)


class PlatformBillingSettingsPayload(BaseModel):
    saas_wompi_url: str = ""
    saas_bre_b_key: str = ""
    saas_whatsapp: str = "573103690094"
    saas_bank_instructions: str = ""
    saas_wompi_events_secret: Optional[str] = None


class OwnerBillingPayload(BaseModel):
    billing_model: str = "SAAS_SUBSCRIPTION"  # LIFETIME_CORE | SAAS_SUBSCRIPTION
    billing_cycle: str = "MONTHLY"  # MONTHLY | ANNUAL
    plan_status: str = "active"
    plan_expires_at: Optional[datetime] = None
    plan_grace_days: int = 5
    plan_monthly_price: int = 0
    addons_status: str = "inactive"
    addons_expires_at: Optional[datetime] = None
    addons_monthly_price: int = 0
    billing_payment_url: Optional[str] = None
    billing_notes: Optional[str] = None


class OwnerRenewPayload(BaseModel):
    scope: str = "CORE"  # CORE | ADDONS
    days: int = Field(default=30, ge=1, le=1095)
    amount_paid: int = Field(default=0, ge=0)
    reference: Optional[str] = None


@router.get("/ops-health")
async def get_superadmin_ops_health(
    _admin: User = Depends(require_superadmin),
):
    """Lee los archivos de estado generados por los cron jobs de Backup Nocturno y Watchdog del VPS."""
    import json
    from pathlib import Path

    upload_dir = Path(settings.UPLOAD_DIR or "/app/uploads")
    backup_file = upload_dir / "backup_status.json"
    health_file = upload_dir / "ops_health.json"

    backup_info = None
    health_info = None
    try:
        if backup_file.exists():
            backup_info = json.loads(backup_file.read_text(encoding="utf-8"))
    except Exception:
        backup_info = None
    try:
        if health_file.exists():
            health_info = json.loads(health_file.read_text(encoding="utf-8"))
    except Exception:
        health_info = None

    return {
        "backup": backup_info,
        "health": health_info,
        "health_endpoint": "https://360partes.cloud/api/v1/health",
    }


@router.get("/billing-settings")
async def get_platform_billing_settings(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    from app.core.secrets import decrypt_secret, mask_secret

    all_keys = (*SAAS_BILLING_KEYS, "saas_wompi_events_secret")
    rows = (
        await db.execute(select(SystemSetting).where(SystemSetting.key.in_(all_keys)))
    ).scalars().all()
    kv = {r.key: r.value for r in rows}
    raw_secret = decrypt_secret(kv.get("saas_wompi_events_secret") or "") if kv.get("saas_wompi_events_secret") else ""
    return {
        "saas_wompi_url": kv.get("saas_wompi_url", ""),
        "saas_bre_b_key": kv.get("saas_bre_b_key", ""),
        "saas_whatsapp": kv.get("saas_whatsapp", "573103690094"),
        "saas_bank_instructions": kv.get("saas_bank_instructions", ""),
        "has_wompi_events_secret": bool(raw_secret),
        "wompi_events_secret_masked": mask_secret(raw_secret) if raw_secret else None,
        "wompi_webhook_url": "https://360partes.cloud/api/v1/billing/webhooks/wompi",
    }


@router.put("/billing-settings")
async def save_platform_billing_settings(
    payload: PlatformBillingSettingsPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    from app.core.secrets import encrypt_secret, mask_secret

    values = payload.model_dump()
    for k in SAAS_BILLING_KEYS:
        val = str(values.get(k) or "").strip()
        existing = (
            await db.execute(select(SystemSetting).where(SystemSetting.key == k))
        ).scalar_one_or_none()
        if existing:
            existing.value = val
        else:
            db.add(SystemSetting(key=k, value=val))

    new_secret = (payload.saas_wompi_events_secret or "").strip()
    if new_secret:
        enc_secret = encrypt_secret(new_secret)
        existing_sec = (
            await db.execute(select(SystemSetting).where(SystemSetting.key == "saas_wompi_events_secret"))
        ).scalar_one_or_none()
        if existing_sec:
            existing_sec.value = enc_secret
        else:
            db.add(SystemSetting(key="saas_wompi_events_secret", value=enc_secret))

    await db.commit()
    return {
        "saas_wompi_url": str(values.get("saas_wompi_url") or "").strip(),
        "saas_bre_b_key": str(values.get("saas_bre_b_key") or "").strip(),
        "saas_whatsapp": str(values.get("saas_whatsapp") or "").strip(),
        "saas_bank_instructions": str(values.get("saas_bank_instructions") or "").strip(),
        "has_wompi_events_secret": bool(new_secret) or None,
        "wompi_events_secret_masked": mask_secret(new_secret) if new_secret else None,
        "wompi_webhook_url": "https://360partes.cloud/api/v1/billing/webhooks/wompi",
    }


@router.get("/billing-events")
async def list_saas_billing_events(
    limit: int = 30,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Historial de pagos y renovaciones SaaS (automáticos Wompi y manuales)."""
    from app.infrastructure.database.models.saas_platform import SaasBillingEvent

    safe_limit = max(1, min(100, limit))
    rows = (
        await db.execute(
            select(SaasBillingEvent)
            .order_by(SaasBillingEvent.created_at.desc())
            .limit(safe_limit)
        )
    ).scalars().all()
    owner_ids = [r.owner_id for r in rows if r.owner_id]
    owner_map: Dict[uuid.UUID, User] = {}
    if owner_ids:
        users = (
            await db.execute(select(User).where(User.id.in_(owner_ids)))
        ).scalars().all()
        owner_map = {u.id: u for u in users}

    items = []
    for ev in rows:
        owner = owner_map.get(ev.owner_id) if ev.owner_id else None
        items.append(
            {
                "id": str(ev.id),
                "owner_id": str(ev.owner_id) if ev.owner_id else None,
                "owner_name": f"{owner.first_name} {owner.last_name}".strip() if owner else None,
                "owner_email": owner.email if owner else ev.payer_email,
                "provider": ev.provider,
                "external_tx_id": ev.external_tx_id,
                "reference": ev.reference,
                "payer_email": ev.payer_email,
                "scope": ev.scope,
                "days_added": ev.days_added,
                "amount_cop": ev.amount_cop,
                "status": ev.status,
                "new_expires_at": ev.new_expires_at.isoformat() if ev.new_expires_at else None,
                "notes": ev.notes,
                "created_at": ev.created_at.isoformat() if ev.created_at else None,
            }
        )
    return {"items": items}


@router.put("/owners/{owner_id}/billing")
async def update_owner_billing(
    owner_id: uuid.UUID,
    payload: OwnerBillingPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Configura si el dueño es Cliente Fundador (LIFETIME_CORE + Add-ons) o Suscripción SaaS completa."""
    model = payload.billing_model.strip().upper()
    if model not in {"LIFETIME_CORE", "SAAS_SUBSCRIPTION"}:
        raise HTTPException(status_code=400, detail="billing_model inválido (usa LIFETIME_CORE o SAAS_SUBSCRIPTION).")

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(owner_id=owner_id)
        db.add(cfg)

    cfg.billing_model = model
    cfg.billing_cycle = payload.billing_cycle.strip().upper() or "MONTHLY"
    cfg.plan_status = payload.plan_status.strip().lower() or "active"
    cfg.plan_expires_at = payload.plan_expires_at
    cfg.plan_grace_days = max(0, int(payload.plan_grace_days))
    cfg.plan_monthly_price = max(0, int(payload.plan_monthly_price))
    cfg.addons_status = payload.addons_status.strip().lower() or "inactive"
    cfg.addons_expires_at = payload.addons_expires_at
    cfg.addons_monthly_price = max(0, int(payload.addons_monthly_price))
    cfg.billing_payment_url = (payload.billing_payment_url or "").strip() or None
    cfg.billing_notes = (payload.billing_notes or "").strip() or None

    await db.commit()
    await db.refresh(cfg)
    return {"status": "ok", "tenant_config": serialize_tenant_config(cfg)}


@router.post("/owners/{owner_id}/renew")
async def renew_owner_subscription(
    owner_id: uuid.UUID,
    payload: OwnerRenewPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Registra pago de suscripción SaaS o Add-ons, extiende vigencia y notifica al dueño."""
    from app.core.billing import _ensure_utc
    from app.infrastructure.database.models.saas_platform import Notification, SaasBillingEvent

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(owner_id=owner_id)
        db.add(cfg)

    now = datetime.now(timezone.utc)
    scope = payload.scope.strip().upper()
    if scope == "ADDONS":
        addon_labels = {
            "electronic_invoicing": "Facturación DIAN/Factus",
            "online_payments": "Pagos Online",
            "accounting_bridge": "Puente Contable",
            "geo_maps": "Mapa de Sedes",
            "bi_builder": "Constructor Visual BI",
            "commercial_docs": "Cotizaciones y Órdenes",
            "customer_portal": "Portal de Clientes B2B",
            "ai_copilot": "Copiloto IA",
        }
        enabled_mods = cfg.enabled_modules if isinstance(cfg.enabled_modules, dict) else {}
        active_addons = [label for key, label in addon_labels.items() if bool(enabled_mods.get(key))]
        if not active_addons:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Este dueño aún no tiene módulos Add-on habilitados (solo opera con la base). "
                    "Habilita primero los módulos contratados en Dueños y Tenants."
                ),
            )
        cur_exp = _ensure_utc(cfg.addons_expires_at)
        base_dt = cur_exp if (cur_exp and cur_exp > now) else now
        new_exp = base_dt + timedelta(days=payload.days)
        cfg.addons_status = "active"
        cfg.addons_expires_at = new_exp
        title = "Renovación de módulos adicionales confirmada"
        msg = (
            f"Tus módulos adicionales habilitados ({', '.join(active_addons)}) fueron renovados "
            f"por {payload.days} días hasta el {new_exp.strftime('%Y-%m-%d')}."
        )
    else:
        cur_exp = _ensure_utc(cfg.plan_expires_at)
        base_dt = cur_exp if (cur_exp and cur_exp > now) else now
        new_exp = base_dt + timedelta(days=payload.days)
        cfg.plan_status = "active"
        cfg.plan_expires_at = new_exp
        title = "Renovación de suscripción 360PARTES confirmada"
        msg = f"Tu suscripción SaaS quedó activa por {payload.days} días hasta el {new_exp.strftime('%Y-%m-%d')}."

    if payload.reference:
        msg += f" Ref: {payload.reference}."

    db.add(
        SaasBillingEvent(
            owner_id=owner_id,
            provider="MANUAL",
            external_tx_id=None,
            reference=payload.reference or f"MANUAL-{scope}-{payload.days}D",
            payer_email=None,
            scope=scope,
            days_added=payload.days,
            amount_cop=int(payload.amount_paid or 0),
            status="APPLIED",
            new_expires_at=new_exp,
            notes=f"Renovación manual desde SuperAdmin (+{payload.days} días)",
            raw_payload={"admin_id": str(_admin.id)},
        )
    )
    db.add(
        Notification(
            user_id=owner_id,
            category="BILLING",
            severity="info",
            title=title,
            message=msg,
            link_url="/my-system",
            payload={
                "scope": scope,
                "days": payload.days,
                "amount_paid": payload.amount_paid,
                "reference": payload.reference,
                "expires_at": new_exp.isoformat(),
            },
        )
    )
    await db.commit()
    await db.refresh(cfg)
    return {
        "status": "ok",
        "scope": scope,
        "expires_at": new_exp.isoformat(),
        "tenant_config": serialize_tenant_config(cfg),
    }



@router.post("/test-wompi-webhook")
async def test_wompi_webhook_signature(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """
    Simula y valida en vivo un evento Wompi firmado con SHA-256 usando tu secreto real almacenado,
    sin alterar suscripciones de ningún dueño.
    """
    import hashlib
    from app.core.billing import verify_wompi_event_signature
    from app.core.secrets import decrypt_secret

    row = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key == "saas_wompi_events_secret")
        )
    ).scalar_one_or_none()
    if not row or not row.value:
        raise HTTPException(
            status_code=400,
            detail="Configura y guarda primero tu Secreto de Eventos Wompi antes de probar.",
        )

    secret = decrypt_secret(row.value) or ""
    ts = int(datetime.now(timezone.utc).timestamp())
    tx_id = f"sim-{ts}-360partes"
    tx_status = "APPROVED"
    amount_cents = 14900000
    checksum = hashlib.sha256(f"{tx_id}{tx_status}{amount_cents}{ts}{secret}".encode("utf-8")).hexdigest()
    sim_payload = {
        "event": "transaction.updated",
        "timestamp": ts,
        "data": {
            "transaction": {
                "id": tx_id,
                "status": tx_status,
                "amount_in_cents": amount_cents,
                "customer_email": _admin.email,
            }
        },
        "signature": {
            "properties": ["transaction.id", "transaction.status", "transaction.amount_in_cents"],
            "checksum": checksum,
        },
    }
    valid = verify_wompi_event_signature(sim_payload, secret)
    return {
        "ok": valid,
        "verified_sha256": valid,
        "simulated_tx_id": tx_id,
        "webhook_url": "https://360partes.cloud/api/v1/billing/webhooks/wompi",
        "message": (
            "Firma SHA-256 verificada 100% con tu Secreto de Eventos Wompi real."
            if valid
            else "No se pudo validar el secreto guardado; revisa que esté correctamente copiado."
        ),
    }


@router.get("/error-logs")
async def list_error_logs(
    limit: int = 30,
    unresolved_only: bool = False,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """Lista los errores 500 de backend y crashes de React registrados automáticamente."""
    from app.infrastructure.database.models.saas_platform import ErrorLog

    stmt = select(ErrorLog)
    if unresolved_only:
        stmt = stmt.where(ErrorLog.is_resolved == False)
    rows = (
        await db.execute(stmt.order_by(ErrorLog.created_at.desc()).limit(max(1, min(100, limit))))
    ).scalars().all()
    unresolved_count = int(
        (
            await db.execute(
                select(func.count(ErrorLog.id)).where(ErrorLog.is_resolved == False)
            )
        ).scalar()
        or 0
    )
    return {
        "unresolved_count": unresolved_count,
        "items": [
            {
                "id": str(e.id),
                "source": e.source,
                "method": e.method,
                "path": e.path,
                "status_code": e.status_code,
                "error_type": e.error_type,
                "message": e.message,
                "stack_trace": e.stack_trace,
                "user_email": e.user_email,
                "ip_address": e.ip_address,
                "is_resolved": e.is_resolved,
                "created_at": e.created_at.isoformat() if e.created_at else None,
            }
            for e in rows
        ],
    }


@router.post("/error-logs/{error_id}/resolve")
async def resolve_error_log(
    error_id: uuid.UUID,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    from app.infrastructure.database.models.saas_platform import ErrorLog

    row = (await db.execute(select(ErrorLog).where(ErrorLog.id == error_id))).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Registro de error no encontrado")
    row.is_resolved = True
    row.resolved_at = datetime.now(timezone.utc)
    await db.commit()
    return {"status": "ok"}



# ==================== SESIONES GLOBALES MULTI-DISPOSITIVO (SUPERADMIN) ====================

@router.get("/sessions")
async def list_all_platform_sessions(
    request: Request,
    search: Optional[str] = None,
    device_type: Optional[str] = None,  # WEB | MOBILE
    owner_id: Optional[str] = None,
    include_closed: bool = True,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """
    SuperAdmin: visualiza y controla el historial completo de sesiones (activas e inactivas/cerradas)
    de dueños, empleados/encargados y administradores de la plataforma (Web + App Móvil).
    """
    from app.core.session_tracker import format_location_label
    from app.infrastructure.database.models.user_session import UserSession

    now_utc = datetime.now(timezone.utc)
    current_sid = getattr(request.state, "session_id", None)

    stmt = select(UserSession)
    if not include_closed:
        stmt = stmt.where(UserSession.is_active == True)
    if device_type and device_type.strip().upper() in {"WEB", "MOBILE", "DESKTOP"}:
        stmt = stmt.where(UserSession.device_type == device_type.strip().upper())

    rows = (
        await db.execute(
            stmt.order_by(UserSession.is_active.desc(), UserSession.last_seen_at.desc().nullslast(), UserSession.created_at.desc()).limit(500)
        )
    ).scalars().all()

    user_ids = list({s.user_id for s in rows})
    user_map: Dict[uuid.UUID, User] = {}
    if user_ids:
        users = (await db.execute(select(User).where(User.id.in_(user_ids)))).scalars().all()
        user_map = {u.id: u for u in users}

    # Resolver rol (SuperAdmin / Dueño / Empleado) y marca asociada
    bu_rows = (
        await db.execute(select(BusinessUser.user_id, BusinessUser.business_id, BusinessUser.role))
    ).all()
    user_roles: Dict[uuid.UUID, set[str]] = {}
    biz_owner_map: Dict[uuid.UUID, uuid.UUID] = {}
    user_biz_map: Dict[uuid.UUID, list[uuid.UUID]] = {}
    for uid, bid, role in bu_rows:
        rval = role.value if hasattr(role, "value") else str(role)
        user_roles.setdefault(uid, set()).add(rval)
        user_biz_map.setdefault(uid, []).append(bid)
        if rval == "OWNER":
            biz_owner_map[bid] = uid

    tc_rows = (await db.execute(select(TenantConfig.owner_id, TenantConfig.brand_name))).all()
    brand_by_owner = {r[0]: r[1] for r in tc_rows}

    q = (search or "").strip().lower()
    filter_owner_uuid: Optional[uuid.UUID] = None
    if owner_id:
        try:
            filter_owner_uuid = uuid.UUID(owner_id)
        except ValueError:
            filter_owner_uuid = None

    items = []
    high_risk_count = 0
    mobile_count = 0
    desktop_count = 0
    web_count = 0
    remote_count = 0
    total_active = 0
    total_closed = 0

    for s in rows:
        exp = s.expires_at.replace(tzinfo=timezone.utc) if s.expires_at and s.expires_at.tzinfo is None else s.expires_at
        if s.is_active and exp and exp < now_utc:
            s.is_active = False
            if not include_closed:
                continue

        u = user_map.get(s.user_id)
        if not u:
            continue

        roles = user_roles.get(u.id, set())
        if u.global_role == UserRoleGlobal.SUPERADMIN:
            role_label = "SuperAdmin"
            resolved_owner_id = u.id
        elif "OWNER" in roles:
            role_label = "Dueño"
            resolved_owner_id = u.id
        else:
            role_label = "Empleado / Encargado"
            resolved_owner_id = None
            for bid in user_biz_map.get(u.id, []):
                if bid in biz_owner_map:
                    resolved_owner_id = biz_owner_map[bid]
                    break

        if filter_owner_uuid and resolved_owner_id != filter_owner_uuid and u.id != filter_owner_uuid:
            continue

        full_name = f"{u.first_name} {u.last_name}".strip() or u.email
        brand_name = brand_by_owner.get(resolved_owner_id) if resolved_owner_id else "360PARTES"
        loc_label = format_location_label(s.city, s.region, s.country)

        if q:
            haystack = " ".join([
                full_name,
                u.email,
                role_label,
                brand_name or "",
                s.ip_address or "",
                loc_label,
                s.device_name or "",
                s.browser or "",
                s.os_name or "",
            ]).lower()
            if q not in haystack:
                continue

        is_current = bool(s.is_active and current_sid and str(s.id) == str(current_sid))
        if s.is_active:
            total_active += 1
            if not is_current:
                remote_count += 1
            if s.risk_level == "high":
                high_risk_count += 1
            if s.device_type == "MOBILE":
                mobile_count += 1
            elif s.device_type == "DESKTOP":
                desktop_count += 1
            else:
                web_count += 1
        else:
            total_closed += 1

        items.append(
            {
                "id": str(s.id),
                "user_id": str(u.id),
                "user_name": full_name,
                "user_email": u.email,
                "user_role_label": role_label,
                "owner_id": str(resolved_owner_id) if resolved_owner_id else None,
                "owner_brand_name": brand_name or "360PARTES",
                "device_type": s.device_type,
                "device_name": s.device_name,
                "browser": s.browser,
                "os_name": s.os_name,
                "ip_address": s.ip_address,
                "city": s.city,
                "region": s.region,
                "country": s.country,
                "isp": s.isp,
                "location_label": loc_label,
                "risk_level": s.risk_level,
                "is_active": bool(s.is_active),
                "is_current": is_current,
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "last_seen_at": s.last_seen_at.isoformat() if s.last_seen_at else None,
                "revoked_at": s.revoked_at.isoformat() if s.revoked_at else None,
                "expires_at": s.expires_at.isoformat() if s.expires_at else None,
            }
        )

    await db.commit()
    return {
        "total_active": total_active,
        "total_closed": total_closed,
        "total_records": len(items),
        "remote_count": remote_count,
        "high_risk_count": high_risk_count,
        "mobile_count": mobile_count,
        "desktop_count": desktop_count,
        "web_count": web_count,
        "items": items,
    }


@router.delete("/sessions/{session_id}")
async def superadmin_revoke_session(
    session_id: uuid.UUID,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    """SuperAdmin: cierra remotamente la sesión de cualquier dueño o empleado al instante."""
    from app.infrastructure.database.models.user_session import UserSession

    sess = (await db.execute(select(UserSession).where(UserSession.id == session_id))).scalar_one_or_none()
    if not sess:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")
    sess.is_active = False
    sess.revoked_at = datetime.now(timezone.utc)
    await db.commit()
    return {"status": "revoked", "id": str(sess.id)}


class SuperAdminRevokeOthersPayload(BaseModel):
    user_id: Optional[str] = None  # Si se omite, revoca todas excepto la sesión actual del SuperAdmin


@router.post("/sessions/revoke-others")
async def superadmin_revoke_other_sessions(
    request: Request,
    payload: SuperAdminRevokeOthersPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    from app.infrastructure.database.models.user_session import UserSession

    current_sid = getattr(request.state, "session_id", None)
    stmt = select(UserSession).where(UserSession.is_active == True)
    if payload.user_id:
        try:
            stmt = stmt.where(UserSession.user_id == uuid.UUID(payload.user_id))
        except ValueError:
            raise HTTPException(status_code=400, detail="user_id inválido")

    rows = (await db.execute(stmt)).scalars().all()
    now_utc = datetime.now(timezone.utc)
    revoked = 0
    for s in rows:
        if current_sid and str(s.id) == str(current_sid):
            continue
        s.is_active = False
        s.revoked_at = now_utc
        revoked += 1
    await db.commit()
    return {"status": "ok", "revoked_count": revoked}
