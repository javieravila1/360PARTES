from datetime import datetime, timezone, timedelta
import random
import string
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.core.config import settings
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    INDUSTRY_PRESETS,
    THEME_PRESETS,
    get_effective_tenant_config,
    has_in_business_modules,
    is_user_employee,
    merge_modules,
    merge_permissions,
    serialize_tenant_config,
)
from app.application.dtos.user import UserCreate, UserResponse
from app.core.email import send_reset_pin_email
from app.application.dtos.auth import Token, PasswordChange, EmailChange, ForgotPassword, ResetPassword
from app.infrastructure.web.api.deps import get_current_user, require_owner_or_admin

router = APIRouter()


class SelfBrandingUpdate(BaseModel):
    brand_name: Optional[str] = None
    brand_subtitle: Optional[str] = None
    logo_url: Optional[str] = None
    primary_color: Optional[str] = None
    accent_color: Optional[str] = None
    background_color: Optional[str] = None
    surface_color: Optional[str] = None
    sidebar_color: Optional[str] = None
    text_color: Optional[str] = None
    dark_background_color: Optional[str] = None
    dark_surface_color: Optional[str] = None
    dark_text_color: Optional[str] = None
    contrast_level: Optional[str] = None  # soft | standard | high
    font_scale: Optional[str] = None  # sm | md | lg | xl
    border_radius: Optional[str] = None  # sharp | md | rounded
    theme_mode: Optional[str] = None  # system | light | dark
    industry_type: Optional[str] = None
    item_label_singular: Optional[str] = None
    item_label_plural: Optional[str] = None
    business_label_singular: Optional[str] = None
    business_label_plural: Optional[str] = None


@router.post("/login", response_model=Token)
async def login(
    response: Response,
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    stmt = select(User).where(func.lower(User.email) == form_data.username.strip().lower())
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_EXPIRE)
    access_token = create_access_token(
        subject=str(user.id), expires_delta=access_token_expires
    )

    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        max_age=settings.JWT_ACCESS_EXPIRE * 60,
        expires=settings.JWT_ACCESS_EXPIRE * 60,
        samesite="lax",
        secure=False,
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        samesite="lax",
        secure=False
    )
    return {"message": "Logged out successfully"}


@router.get("/me")
async def read_current_user(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    if is_superadmin:
        total_biz = (await db.execute(select(func.count(Business.id)).where(Business.is_active == True))).scalar() or 0
        tenant_config = await get_effective_tenant_config(db, current_user)
        return {
            "id": str(current_user.id),
            "email": current_user.email,
            "first_name": current_user.first_name,
            "last_name": current_user.last_name,
            "phone": current_user.phone,
            "is_active": current_user.is_active,
            "global_role": UserRoleGlobal.SUPERADMIN.value,
            "is_superadmin": True,
            "is_employee": False,
            "has_business_access": True,
            "is_staff_only": False,
            "can_manage_businesses": True,
            "roles": ["SUPERADMIN"],
            "businesses_count": int(total_biz),
            "tenant_config": tenant_config,
        }

    stmt = (
        select(BusinessUser.role)
        .join(Business, Business.id == BusinessUser.business_id)
        .where(BusinessUser.user_id == current_user.id, Business.is_active == True)
    )
    active_roles = (await db.execute(stmt)).scalars().all()
    employee_flag = await is_user_employee(db, current_user)
    unique_roles = sorted({r.value if hasattr(r, "value") else str(r) for r in active_roles})
    tenant_config = await get_effective_tenant_config(db, current_user)
    has_biz_access = (not employee_flag) or has_in_business_modules(tenant_config.get("enabled_modules", {}))
    staff_only = employee_flag and not has_biz_access

    return {
        "id": str(current_user.id),
        "email": current_user.email,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "phone": current_user.phone,
        "is_active": current_user.is_active,
        "global_role": current_user.global_role.value if hasattr(current_user.global_role, "value") else str(current_user.global_role),
        "is_superadmin": False,
        "is_employee": employee_flag,
        "has_business_access": has_biz_access,
        "is_staff_only": staff_only,
        "can_manage_businesses": not employee_flag,
        "roles": unique_roles,
        "businesses_count": len(active_roles),
        "tenant_config": tenant_config,
    }


@router.get("/my-system")
async def read_my_system_info(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve la vista completa del sistema para el dueño (o usuario autenticado):
    sus módulos habilitados, matriz de permisos, límites de plan, suscripción IA,
    negocios/encargados en uso y opciones de personalización visual.
    """
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    employee_flag = await is_user_employee(db, current_user)
    tenant_config = await get_effective_tenant_config(db, current_user)

    if is_superadmin:
        biz_rows = (
            await db.execute(select(Business).where(Business.is_active == True).order_by(Business.name))
        ).scalars().all()
    else:
        biz_rows = (
            await db.execute(
                select(Business)
                .join(BusinessUser, Business.id == BusinessUser.business_id)
                .where(BusinessUser.user_id == current_user.id, Business.is_active == True)
                .order_by(Business.name)
            )
        ).scalars().all()

    biz_ids = [b.id for b in biz_rows]
    staff_count = 0
    if biz_ids and not employee_flag:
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

    return {
        "user": {
            "id": str(current_user.id),
            "email": current_user.email,
            "first_name": current_user.first_name,
            "last_name": current_user.last_name,
            "phone": current_user.phone,
            "is_superadmin": is_superadmin,
            "is_employee": employee_flag,
            "can_customize_branding": not employee_flag,
            "created_at": current_user.created_at.isoformat() if current_user.created_at else None,
        },
        "usage": {
            "businesses_count": len(biz_rows),
            "max_businesses": tenant_config.get("max_businesses"),
            "staff_count": staff_count,
            "max_staff": tenant_config.get("max_staff"),
            "businesses": [{"id": str(b.id), "name": b.name, "currency": b.currency or "COP"} for b in biz_rows],
        },
        "tenant_config": tenant_config,
        "catalogs": {
            "modules": MODULES_CATALOG,
            "permissions": PERMISSIONS_CATALOG,
            "industries": INDUSTRY_PRESETS,
            "theme_presets": THEME_PRESETS,
        },
    }


@router.put("/my-branding")
async def update_my_branding(
    payload: SelfBrandingUpdate,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """
    Permite al dueño personalizar libremente su apariencia visual completa
    (colores del sistema, logo, contraste, tamaño de letra, bordes y terminología)
    sin alterar los módulos, permisos ni límites fijados por el SuperAdmin.
    """
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = TenantConfig(
            owner_id=current_user.id,
            enabled_modules=merge_modules(None),
            permissions_matrix=merge_permissions(None),
        )
        db.add(cfg)

    valid_contrast = {"soft", "standard", "high"}
    valid_font = {"sm", "md", "lg", "xl"}
    valid_radius = {"sharp", "md", "rounded"}
    valid_theme = {"system", "light", "dark"}

    data = payload.model_dump(exclude_unset=True)
    for field_name, val in data.items():
        if field_name == "contrast_level" and val not in valid_contrast:
            continue
        if field_name == "font_scale" and val not in valid_font:
            continue
        if field_name == "border_radius" and val not in valid_radius:
            continue
        if field_name == "theme_mode" and val not in valid_theme:
            continue
        if field_name == "logo_url":
            cfg.logo_url = val.strip() if isinstance(val, str) and val.strip() else None
        elif isinstance(val, str):
            cleaned = val.strip()
            if cleaned:
                setattr(cfg, field_name, cleaned)

    await db.commit()
    await db.refresh(cfg)
    return {
        "status": "ok",
        "tenant_config": serialize_tenant_config(cfg),
    }


@router.post("/register", response_model=UserResponse)
async def register(
    user_in: UserCreate,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).where(User.email == user_in.email)
    result = await db.execute(stmt)
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system.",
        )

    db_user = User(
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        first_name=user_in.first_name,
        last_name=user_in.last_name,
        phone=user_in.phone,
        profile_picture=user_in.profile_picture,
    )
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)

    return db_user


@router.put("/change-password")
async def change_password(
    data: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=400,
            detail="Contraseña actual incorrecta"
        )

    current_user.hashed_password = get_password_hash(data.new_password)
    db.add(current_user)
    await db.commit()

    return {"message": "Contraseña actualizada exitosamente"}


@router.put("/change-email")
async def change_email(
    data: EmailChange,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not verify_password(data.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=400,
            detail="Contraseña actual incorrecta"
        )

    stmt = select(User).where(User.email == data.new_email)
    result = await db.execute(stmt)
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=400,
            detail="El correo ingresado ya está en uso por otra cuenta"
        )

    current_user.email = data.new_email
    db.add(current_user)
    await db.commit()

    return {"message": "Correo actualizado exitosamente"}


@router.post("/forgot-password")
async def forgot_password(
    data: ForgotPassword,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).where(func.lower(User.email) == data.email.strip().lower())
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user:
        return {"message": "Si el correo está registrado, se ha enviado un PIN."}

    pin = ''.join(random.choices(string.digits, k=6))
    user.reset_password_pin = pin
    user.reset_password_expires = datetime.now(timezone.utc) + timedelta(minutes=15)

    db.add(user)
    await db.commit()

    await send_reset_pin_email(user.email, pin, user.first_name)

    return {"message": "Si el correo está registrado, se ha enviado un PIN."}


@router.post("/reset-password")
async def reset_password(
    data: ResetPassword,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User).where(func.lower(User.email) == data.email.strip().lower())
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=400, detail="PIN incorrecto o expirado")

    if not user.reset_password_pin or user.reset_password_pin != data.pin:
        raise HTTPException(status_code=400, detail="PIN incorrecto o expirado")

    if not user.reset_password_expires or user.reset_password_expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="El PIN ha expirado")

    user.hashed_password = get_password_hash(data.new_password)
    user.reset_password_pin = None
    user.reset_password_expires = None

    db.add(user)
    await db.commit()

    return {"message": "Contraseña restablecida exitosamente"}
