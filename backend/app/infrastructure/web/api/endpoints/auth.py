from collections import defaultdict
from datetime import datetime, timezone, timedelta
import os
import random
import string
import time
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status, Response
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
from app.core.password_policy import (
    PRIVACY_POLICY_VERSION,
    ensure_password_not_reused,
    record_password_history,
    validate_password_strength,
)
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


# Protección anti fuerza bruta por correo/IP (8 intentos fallidos en 10 min -> bloqueo 15 min)
_LOGIN_FAILURES: dict[str, list[float]] = defaultdict(list)
_LOGIN_LOCKOUTS: dict[str, float] = {}
_MAX_LOGIN_ATTEMPTS = 8
_FAIL_WINDOW_SEC = 600
_LOCKOUT_SEC = 900


def _is_https_request(request: Request) -> bool:
    return (
        request.headers.get("x-forwarded-proto", "").lower() == "https"
        or request.url.scheme == "https"
        or os.getenv("ENVIRONMENT", "").lower() == "production"
    )


def _client_ip(request: Request) -> str:
    return (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-real-ip")
        or (request.client.host if request.client else "unknown")
    )


from app.core.subdomains import resolve_cookie_domain_for_host


def _resolve_cookie_domain(request: Request) -> Optional[str]:
    return resolve_cookie_domain_for_host(request.headers.get("host"))


@router.post("/login", response_model=Token)
async def login(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
    form_data: OAuth2PasswordRequestForm = Depends()
):
    email_key = form_data.username.strip().lower()
    lock_key = f"{email_key}|{_client_ip(request)}"
    now = time.monotonic()

    locked_until = _LOGIN_LOCKOUTS.get(lock_key, 0.0)
    if locked_until > now:
        remaining_min = max(1, int((locked_until - now + 59) // 60))
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Demasiados intentos fallidos. Intenta de nuevo en {remaining_min} min.",
        )

    stmt = select(User).where(func.lower(User.email) == email_key)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user or not verify_password(form_data.password, user.hashed_password):
        attempts = [t for t in _LOGIN_FAILURES[lock_key] if now - t < _FAIL_WINDOW_SEC]
        attempts.append(now)
        _LOGIN_FAILURES[lock_key] = attempts
        if len(attempts) >= _MAX_LOGIN_ATTEMPTS:
            _LOGIN_LOCKOUTS[lock_key] = now + _LOCKOUT_SEC
            _LOGIN_FAILURES.pop(lock_key, None)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    # Limpiar contadores de fallos tras login exitoso
    _LOGIN_FAILURES.pop(lock_key, None)
    _LOGIN_LOCKOUTS.pop(lock_key, None)

    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_EXPIRE)
    access_token = create_access_token(
        subject=str(user.id), expires_delta=access_token_expires
    )

    is_secure = _is_https_request(request)
    cookie_domain = _resolve_cookie_domain(request)
    # Limpiar cookies heredadas host-only / access_token para impedir shadowing entre subdominios y dominio raíz
    response.delete_cookie(key="access_token", path="/", samesite="lax", secure=is_secure)
    if cookie_domain:
        response.delete_cookie(
            key="access_token",
            path="/",
            domain=cookie_domain,
            samesite="lax",
            secure=is_secure,
        )
        response.delete_cookie(key="session_token", path="/", samesite="lax", secure=is_secure)
    response.set_cookie(
        key="session_token",
        value=access_token,
        httponly=True,
        max_age=settings.JWT_ACCESS_EXPIRE * 60,
        expires=settings.JWT_ACCESS_EXPIRE * 60,
        path="/",
        domain=cookie_domain,
        samesite="lax",
        secure=is_secure,
    )

    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
async def logout(request: Request, response: Response):
    is_secure = _is_https_request(request)
    cookie_domain = _resolve_cookie_domain(request)
    for cookie_name in ("session_token", "access_token"):
        response.delete_cookie(key=cookie_name, path="/", samesite="lax", secure=is_secure)
        if cookie_domain:
            response.delete_cookie(
                key=cookie_name,
                path="/",
                domain=cookie_domain,
                samesite="lax",
                secure=is_secure,
            )
    return {"message": "Logged out successfully"}


@router.get("/me")
async def read_current_user(
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Limpiar automáticamente cookie legada access_token si ya existe session_token compartida
    if request.cookies.get("session_token") and request.cookies.get("access_token"):
        is_secure = _is_https_request(request)
        cookie_domain = _resolve_cookie_domain(request)
        response.delete_cookie(key="access_token", path="/", samesite="lax", secure=is_secure)
        if cookie_domain:
            response.delete_cookie(
                key="access_token",
                path="/",
                domain=cookie_domain,
                samesite="lax",
                secure=is_secure,
            )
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
            "ui_preferences": getattr(current_user, "ui_preferences", None) or {},
            "must_change_password": bool(getattr(current_user, "must_change_password", False)),
            "privacy_policy_accepted": bool(
                getattr(current_user, "privacy_policy_accepted_at", None)
                and getattr(current_user, "privacy_policy_version", None) == PRIVACY_POLICY_VERSION
            ),
            "privacy_policy_accepted_at": (
                current_user.privacy_policy_accepted_at.isoformat()
                if getattr(current_user, "privacy_policy_accepted_at", None)
                else None
            ),
            "privacy_policy_version": getattr(current_user, "privacy_policy_version", None),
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
        "ui_preferences": getattr(current_user, "ui_preferences", None) or {},
        "must_change_password": bool(getattr(current_user, "must_change_password", False)),
        "privacy_policy_accepted": bool(
            getattr(current_user, "privacy_policy_accepted_at", None)
            and getattr(current_user, "privacy_policy_version", None) == PRIVACY_POLICY_VERSION
        ),
        "privacy_policy_accepted_at": (
            current_user.privacy_policy_accepted_at.isoformat()
            if getattr(current_user, "privacy_policy_accepted_at", None)
            else None
        ),
        "privacy_policy_version": getattr(current_user, "privacy_policy_version", None),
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

    contracted_owners: list[dict] = []
    total_platform_businesses = 0

    if is_superadmin:
        all_users = (await db.execute(select(User).order_by(User.created_at.desc()))).scalars().all()
        all_bu = (await db.execute(select(BusinessUser))).scalars().all()
        active_biz_rows = (
            await db.execute(select(Business).where(Business.is_active == True).order_by(Business.name))
        ).scalars().all()
        active_biz_ids = {b.id for b in active_biz_rows}
        total_platform_businesses = len(active_biz_rows)

        roles_by_user: dict = {}
        owned_biz_by_user: dict = {}
        for bu in all_bu:
            roles_by_user.setdefault(bu.user_id, set()).add(bu.role)
            if bu.role == BusinessRole.OWNER and bu.business_id in active_biz_ids:
                owned_biz_by_user.setdefault(bu.user_id, set()).add(bu.business_id)

        all_cfgs = (await db.execute(select(TenantConfig))).scalars().all()
        cfg_by_owner = {c.owner_id: c for c in all_cfgs}

        for u in all_users:
            if u.global_role == UserRoleGlobal.SUPERADMIN:
                continue
            u_roles = roles_by_user.get(u.id, set())
            if u_roles and all(r == BusinessRole.EMPLOYEE for r in u_roles):
                continue
            u_cfg = cfg_by_owner.get(u.id)
            full_name = f"{u.first_name or ''} {u.last_name or ''}".strip() or u.email
            contracted_owners.append({
                "id": str(u.id),
                "name": full_name,
                "email": u.email,
                "is_active": bool(u.is_active),
                "brand_name": (u_cfg.brand_name if u_cfg and u_cfg.brand_name else "360PARTES"),
                "primary_color": (u_cfg.primary_color if u_cfg and u_cfg.primary_color else "#0F4C81"),
                "logo_url": u_cfg.logo_url if u_cfg else None,
                "industry_type": (u_cfg.industry_type if u_cfg and u_cfg.industry_type else "GENERAL"),
                "businesses_count": len(owned_biz_by_user.get(u.id, set())),
            })

        biz_rows = active_biz_rows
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
            "businesses_count": len(contracted_owners) if is_superadmin else len(biz_rows),
            "owners_count": len(contracted_owners) if is_superadmin else None,
            "total_platform_businesses": total_platform_businesses if is_superadmin else None,
            "max_businesses": tenant_config.get("max_businesses"),
            "staff_count": staff_count,
            "max_staff": tenant_config.get("max_staff"),
            "owners": contracted_owners if is_superadmin else [],
            "businesses": (
                [
                    {
                        "id": o["id"],
                        "name": f"{o['name']} · {o['brand_name']}",
                        "currency": f"{o['businesses_count']} sedes",
                    }
                    for o in contracted_owners
                ]
                if is_superadmin
                else [{"id": str(b.id), "name": b.name, "currency": b.currency or "COP"} for b in biz_rows]
            ),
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


class UIPreferencesUpdate(BaseModel):
    theme_mode: Optional[str] = None
    contrast_level: Optional[str] = None
    font_scale: Optional[str] = None
    border_radius: Optional[str] = None
    reduced_motion: Optional[bool] = None
    reading_guide: Optional[bool] = None
    reduce_transparency: Optional[bool] = None


@router.put("/my-preferences")
async def update_my_ui_preferences(
    payload: UIPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Guarda preferencias personales de accesibilidad y tema en BD (sincronizado entre Web y Móvil)."""
    existing = dict(getattr(current_user, "ui_preferences", None) or {})
    patch = payload.model_dump(exclude_unset=True)
    for k, v in patch.items():
        if v is None:
            existing.pop(k, None)
        else:
            existing[k] = v
    current_user.ui_preferences = existing
    await db.commit()
    return {"status": "ok", "ui_preferences": existing}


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


@router.post("/accept-privacy")
async def accept_privacy_policy(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Registra la aceptación legal de la Política de Tratamiento de Datos Personales (Ley 1581 de 2012)."""
    now = datetime.now(timezone.utc)
    current_user.privacy_policy_accepted_at = now
    current_user.privacy_policy_version = PRIVACY_POLICY_VERSION
    db.add(current_user)
    await db.commit()
    return {
        "status": "ok",
        "privacy_policy_accepted": True,
        "privacy_policy_version": PRIVACY_POLICY_VERSION,
        "privacy_policy_accepted_at": now.isoformat(),
    }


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

    strength_err = validate_password_strength(data.new_password)
    if strength_err:
        raise HTTPException(status_code=400, detail=strength_err)

    try:
        await ensure_password_not_reused(db, current_user, data.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    # Garantizar que el hash previo esté en el historial antes de reemplazarlo
    await record_password_history(db, current_user.id, current_user.hashed_password)
    new_hash = get_password_hash(data.new_password)
    current_user.hashed_password = new_hash
    current_user.must_change_password = False
    await record_password_history(db, current_user.id, new_hash)
    db.add(current_user)
    await db.commit()

    return {
        "message": "Contraseña actualizada exitosamente",
        "must_change_password": False,
    }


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

    strength_err = validate_password_strength(data.new_password)
    if strength_err:
        raise HTTPException(status_code=400, detail=strength_err)

    try:
        await ensure_password_not_reused(db, user, data.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    await record_password_history(db, user.id, user.hashed_password)
    new_hash = get_password_hash(data.new_password)
    user.hashed_password = new_hash
    user.must_change_password = False
    user.reset_password_pin = None
    user.reset_password_expires = None
    await record_password_history(db, user.id, new_hash)

    db.add(user)
    await db.commit()

    return {"message": "Contraseña restablecida exitosamente"}
