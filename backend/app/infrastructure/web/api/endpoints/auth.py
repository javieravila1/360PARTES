from collections import defaultdict
from datetime import datetime, timezone, timedelta
import os
import random
import string
import time
from typing import Any, Optional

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
    font_family: Optional[str] = None  # albert | inter | jakarta | dm | ibm | outfit | space | lora
    sidebar_icon_style: Optional[str] = None  # minimal | filled | badges | stickers
    sidebar_icon_size: Optional[str] = None  # sm | md | lg | xl
    ui_density: Optional[str] = None  # compact | standard | comfortable
    border_radius: Optional[str] = None  # sharp | md | rounded
    theme_mode: Optional[str] = None  # system | light | dark
    dashboard_widgets: Optional[dict[str, bool]] = None
    workspace_customization: Optional[dict[str, Any]] = None
    industry_type: Optional[str] = None
    item_label_singular: Optional[str] = None
    item_label_plural: Optional[str] = None
    business_label_singular: Optional[str] = None
    business_label_plural: Optional[str] = None
    login_config: Optional[dict[str, Any]] = None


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


from app.core.subdomains import (
    HOST_SESSION_COOKIE,
    LEGACY_SESSION_COOKIES,
    normalize_host,
    resolve_expected_host_for_user,
    resolve_legacy_wildcard_domain,
)


def _clear_legacy_cookies(request: Request, response: Response) -> None:
    is_secure = _is_https_request(request)
    legacy_domain = resolve_legacy_wildcard_domain(request.headers.get("host"))
    for cname in LEGACY_SESSION_COOKIES:
        response.delete_cookie(key=cname, path="/", samesite="lax", secure=is_secure)
        if legacy_domain:
            response.delete_cookie(
                key=cname,
                path="/",
                domain=legacy_domain,
                samesite="lax",
                secure=is_secure,
            )


def _set_host_session_cookie(request: Request, response: Response, access_token: str) -> None:
    """
    Emite la cookie estrictamente aislada por host (host-only, sin Domain wildcard)
    y expira cualquier cookie heredada .360partes.cloud para impedir colisiones entre pestañas.
    """
    is_secure = _is_https_request(request)
    _clear_legacy_cookies(request, response)
    response.set_cookie(
        key=HOST_SESSION_COOKIE,
        value=access_token,
        httponly=True,
        max_age=settings.JWT_ACCESS_EXPIRE * 60,
        expires=settings.JWT_ACCESS_EXPIRE * 60,
        path="/",
        domain=None,
        samesite="lax",
        secure=is_secure,
    )


async def _resolve_user_owner_slug(db: AsyncSession, user: User) -> Optional[str]:
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        return None
    from app.core.permissions import resolve_owner_id_for_user
    owner_id = await resolve_owner_id_for_user(db, user)
    if not owner_id:
        return None
    slug = (
        await db.execute(select(TenantConfig.slug).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    return slug.strip().lower() if isinstance(slug, str) and slug.strip() else None


async def _create_subdomain_handoff_code(
    db: AsyncSession,
    user_id: str,
    session_id: Optional[str],
    target_host: str,
    next_path: str = "/",
) -> str:
    import hashlib
    import json as _json
    import secrets as _secrets
    from app.infrastructure.database.models.system_setting import SystemSetting

    now_utc = datetime.now(timezone.utc)
    expires_at = now_utc + timedelta(seconds=60)
    code = _secrets.token_urlsafe(32)
    code_hash = hashlib.sha256(code.encode("utf-8")).hexdigest()

    # Limpieza oportunista de handoffs vencidos
    stale = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key.like("subdomain_handoff:%"))
        )
    ).scalars().all()
    for row in stale:
        try:
            meta = _json.loads(row.value or "{}")
            exp = meta.get("expires_at")
            if exp and datetime.fromisoformat(exp) < now_utc:
                await db.delete(row)
        except Exception:
            await db.delete(row)

    safe_next = next_path if next_path.startswith("/") and not next_path.startswith("//") else "/"
    db.add(
        SystemSetting(
            key=f"subdomain_handoff:{code_hash}",
            value=_json.dumps(
                {
                    "user_id": user_id,
                    "session_id": session_id,
                    "target_host": normalize_host(target_host),
                    "next_path": safe_next[:300],
                    "expires_at": expires_at.isoformat(),
                }
            ),
        )
    )
    await db.commit()
    return code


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

    # Control de horario laboral exclusivo para empleados (dueños y SuperAdmin siempre tienen acceso 24/7)
    if await is_user_employee(db, user):
        from app.core.permissions import is_within_work_schedule, resolve_owner_id_for_user
        owner_id_for_sched = await resolve_owner_id_for_user(db, user)
        if owner_id_for_sched:
            owner_tc = (
                await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id_for_sched))
            ).scalar_one_or_none()
            emp_pol = getattr(owner_tc, "employee_permissions_policy", None) if owner_tc else None
            rules = emp_pol.get("operational_rules") if isinstance(emp_pol, dict) else None
            allowed_now, sched_msg = is_within_work_schedule(rules)
            if not allowed_now:
                raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=sched_msg)

    # Limpiar contadores de fallos tras login exitoso
    _LOGIN_FAILURES.pop(lock_key, None)
    _LOGIN_LOCKOUTS.pop(lock_key, None)

    # Registrar sesión activa multi-dispositivo (Web / App Móvil) con Ciudad y Departamento exactos
    from app.core.session_tracker import (
        evaluate_session_risk,
        extract_client_ip,
        parse_client_device,
        resolve_ip_geolocation,
    )
    from app.infrastructure.database.models.user_session import UserSession

    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_EXPIRE)
    now_utc = datetime.now(timezone.utc)
    client_ip = extract_client_ip(request)
    ua = request.headers.get("user-agent") or ""
    device_info = parse_client_device(
        ua,
        client_platform=request.headers.get("x-client-platform"),
        device_model=request.headers.get("x-device-model"),
    )
    geo = await resolve_ip_geolocation(
        client_ip,
        cf_city=request.headers.get("cf-ipcity"),
        cf_region=request.headers.get("cf-region"),
        cf_country=request.headers.get("cf-ipcountry"),
    )
    known_countries_rows = (
        await db.execute(
            select(UserSession.country)
            .where(UserSession.user_id == user.id, UserSession.country.is_not(None))
            .distinct()
        )
    ).scalars().all()
    risk = evaluate_session_risk(geo.get("country"), set(known_countries_rows))

    new_session = UserSession(
        user_id=user.id,
        device_type=device_info["device_type"],
        device_name=device_info["device_name"],
        browser=device_info["browser"],
        os_name=device_info["os_name"],
        user_agent=ua[:1000] if ua else None,
        ip_address=client_ip[:80],
        city=geo.get("city"),
        region=geo.get("region"),
        country=geo.get("country"),
        isp=geo.get("isp"),
        risk_level=risk,
        is_active=True,
        last_seen_at=now_utc,
        expires_at=now_utc + access_token_expires,
    )
    db.add(new_session)
    await db.commit()
    await db.refresh(new_session)

    access_token = create_access_token(
        subject=str(user.id),
        expires_delta=access_token_expires,
        session_id=new_session.id,
    )

    is_superadmin = user.global_role == UserRoleGlobal.SUPERADMIN
    owner_slug = await _resolve_user_owner_slug(db, user)
    req_host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    expected_host = resolve_expected_host_for_user(req_host, is_superadmin, owner_slug)

    if expected_host:
        # El usuario pertenece a otro subdominio/host: NO sobrescribir la cookie del host actual
        # (permite tener SuperAdmin en 360partes.cloud y dueños en *.360partes.cloud simultáneamente).
        handoff_code = await _create_subdomain_handoff_code(
            db=db,
            user_id=str(user.id),
            session_id=str(new_session.id),
            target_host=expected_host,
        )
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "handoff_code": handoff_code,
            "handoff_origin": f"https://{expected_host}",
        }

    _set_host_session_cookie(request, response, access_token)
    return {"access_token": access_token, "token_type": "bearer"}


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    # Revocar sesión activa en DB si el token actual trae sid
    try:
        import uuid as _uuid
        from jose import jwt as _jwt
        from app.infrastructure.database.models.user_session import UserSession

        auth_hdr = request.headers.get("authorization") or ""
        bearer = auth_hdr[7:].strip() if auth_hdr.lower().startswith("bearer ") else None
        raw_tok = (
            request.cookies.get(HOST_SESSION_COOKIE)
            or request.cookies.get("session_token")
            or request.cookies.get("access_token")
            or bearer
        )
        if raw_tok:
            payload = _jwt.decode(raw_tok, settings.JWT_SECRET, algorithms=["HS256"])
            sid = payload.get("sid")
            if sid:
                sess = (
                    await db.execute(select(UserSession).where(UserSession.id == _uuid.UUID(sid)))
                ).scalar_one_or_none()
                if sess and sess.is_active:
                    sess.is_active = False
                    sess.revoked_at = datetime.now(timezone.utc)
                    await db.commit()
    except Exception:
        pass

    is_secure = _is_https_request(request)
    # Eliminar SOLO la cookie host-only de ESTE subdominio (sin afectar otros subdominios abiertos)
    response.delete_cookie(key=HOST_SESSION_COOKIE, path="/", samesite="lax", secure=is_secure)
    _clear_legacy_cookies(request, response)
    return {"message": "Logged out successfully"}


@router.get("/me")
async def read_current_user(
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    # Migración transparente: si el navegador aún venía con cookie wildcard legada y ya está
    # en su host correcto, promover a host_session_token aislada y limpiar la wildcard vieja.
    if not request.cookies.get(HOST_SESSION_COOKIE):
        legacy_tok = request.cookies.get("session_token") or request.cookies.get("access_token")
        if legacy_tok:
            owner_slug = await _resolve_user_owner_slug(db, current_user)
            req_host = request.headers.get("x-forwarded-host") or request.headers.get("host")
            if resolve_expected_host_for_user(req_host, is_superadmin, owner_slug) is None:
                _set_host_session_cookie(request, response, legacy_tok)
    elif request.cookies.get("session_token") or request.cookies.get("access_token"):
        _clear_legacy_cookies(request, response)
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

    from app.core.permissions import (
        VALID_FONT_FAMILIES,
        VALID_SIDEBAR_ICON_STYLES,
        VALID_SIDEBAR_ICON_SIZES,
        VALID_UI_DENSITIES,
        merge_dashboard_widgets,
        merge_login_config,
    )

    valid_contrast = {"soft", "standard", "high"}
    valid_font = {"sm", "md", "lg", "xl"}
    valid_radius = {"sharp", "md", "rounded"}
    valid_theme = {"system", "light", "dark"}

    data = payload.model_dump(exclude_unset=True)
    for field_name, val in data.items():
        if field_name == "login_config":
            if isinstance(val, dict):
                merged_login = dict(getattr(cfg, "login_config", None) or {})
                merged_login.update(val)
                cfg.login_config = merge_login_config(merged_login)
            continue
        if field_name == "dashboard_widgets":
            if isinstance(val, dict):
                merged_w = dict(getattr(cfg, "dashboard_widgets", None) or {})
                merged_w.update(val)
                cfg.dashboard_widgets = merge_dashboard_widgets(merged_w)
            continue
        if field_name == "workspace_customization":
            if isinstance(val, dict):
                merged_ws = dict(getattr(cfg, "workspace_customization", None) or {})
                merged_ws.update(val)
                cfg.workspace_customization = merged_ws
            continue
        if field_name == "font_family" and val not in VALID_FONT_FAMILIES:
            continue
        if field_name == "sidebar_icon_style" and val not in VALID_SIDEBAR_ICON_STYLES:
            continue
        if field_name == "sidebar_icon_size" and val not in VALID_SIDEBAR_ICON_SIZES:
            continue
        if field_name == "ui_density" and val not in VALID_UI_DENSITIES:
            continue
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
    request: Request,
    data: ForgotPassword,
    db: AsyncSession = Depends(get_db)
):
    from app.core.rate_limit import check_rate_limit
    import secrets as _secrets

    ip = _client_ip(request)
    email_norm = data.email.strip().lower()
    ok_ip, retry_ip = check_rate_limit("forgot_ip", ip, max_requests=8, window_seconds=900)
    ok_em, retry_em = check_rate_limit("forgot_email", email_norm, max_requests=4, window_seconds=900)
    if not ok_ip or not ok_em:
        retry = max(retry_ip, retry_em)
        raise HTTPException(
            status_code=429,
            detail=f"Demasiadas solicitudes de recuperación. Intenta nuevamente en {max(1, retry // 60)} minuto(s).",
        )

    stmt = select(User).where(func.lower(User.email) == email_norm)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user:
        return {"message": "Si el correo está registrado, se ha enviado un PIN."}

    pin = "".join(str(_secrets.randbelow(10)) for _ in range(6))
    user.reset_password_pin = pin
    user.reset_password_expires = datetime.now(timezone.utc) + timedelta(minutes=15)

    db.add(user)
    await db.commit()

    from app.core.message_templates import render_message_template
    eff_cfg = await get_effective_tenant_config(db, user)
    brand = eff_cfg.get("branding") or {}
    notif = (eff_cfg.get("settings") or {}).get("notifications") or {}
    msg_tpls = notif.get("message_templates") or {}
    brand_name = brand.get("brand_name") or "360PARTES"
    use_brand_colors = bool(msg_tpls.get("email_use_brand_colors", True))
    primary_color = (brand.get("primary_color") or "#0F4C81") if use_brand_colors else "#0F4C81"
    footer_tpl = msg_tpls.get("email_brand_footer") or ""
    footer_text = render_message_template(footer_tpl, {"empresa": brand_name})

    owner_uid = user.owner_id or user.id
    owner_tcfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_uid))
    ).scalar_one_or_none()

    await send_reset_pin_email(
        user.email,
        pin,
        user.first_name,
        brand_name=brand_name,
        primary_color=primary_color,
        logo_url=brand.get("logo_url"),
        footer_text=footer_text,
        tenant_smtp_config=owner_tcfg.smtp_config if owner_tcfg else None,
    )

    return {"message": "Si el correo está registrado, se ha enviado un PIN."}


@router.post("/reset-password")
async def reset_password(
    request: Request,
    data: ResetPassword,
    db: AsyncSession = Depends(get_db)
):
    import hmac as _hmac
    from app.core.rate_limit import check_rate_limit, reset_rate_limit

    ip = _client_ip(request)
    email_norm = data.email.strip().lower()
    ok_ip, _ = check_rate_limit("reset_ip", ip, max_requests=15, window_seconds=900)
    ok_em, _ = check_rate_limit("reset_email", email_norm, max_requests=5, window_seconds=900)
    if not ok_ip or not ok_em:
        raise HTTPException(
            status_code=429,
            detail="Demasiados intentos fallidos. Solicita un nuevo PIN más tarde.",
        )

    stmt = select(User).where(func.lower(User.email) == email_norm)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=400, detail="PIN incorrecto o expirado")

    if not user.reset_password_pin or not _hmac.compare_digest(str(user.reset_password_pin), str(data.pin).strip()):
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
    reset_rate_limit("reset_email", email_norm)

    db.add(user)
    await db.commit()

    return {"message": "Contraseña restablecida exitosamente"}



# ==================== SESIONES ACTIVAS Y DISPOSITIVOS (WEB + APP MÓVIL) ====================

@router.get("/sessions")
async def list_my_active_sessions(
    request: Request,
    include_closed: bool = True,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Lista el historial completo de sesiones (activas e inactivas/cerradas) de la cuenta actual."""
    from app.core.session_tracker import format_location_label
    from app.infrastructure.database.models.user_session import UserSession

    now_utc = datetime.now(timezone.utc)
    current_sid = getattr(request.state, "session_id", None)

    stmt = select(UserSession).where(UserSession.user_id == current_user.id)
    if not include_closed:
        stmt = stmt.where(UserSession.is_active == True)

    rows = (
        await db.execute(
            stmt.order_by(UserSession.is_active.desc(), UserSession.last_seen_at.desc().nullslast(), UserSession.created_at.desc()).limit(200)
        )
    ).scalars().all()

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
                "user_id": str(s.user_id),
                "device_type": s.device_type,
                "device_name": s.device_name,
                "browser": s.browser,
                "os_name": s.os_name,
                "ip_address": s.ip_address,
                "city": s.city,
                "region": s.region,
                "country": s.country,
                "isp": s.isp,
                "location_label": format_location_label(s.city, s.region, s.country),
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
async def revoke_my_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Cierra remotamente una sesión específica perteneciente a la cuenta actual."""
    import uuid as _uuid
    from app.infrastructure.database.models.user_session import UserSession

    try:
        sid = _uuid.UUID(session_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="ID de sesión inválido")

    sess = (
        await db.execute(
            select(UserSession).where(
                UserSession.id == sid,
                UserSession.user_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not sess:
        raise HTTPException(status_code=404, detail="Sesión no encontrada")

    sess.is_active = False
    sess.revoked_at = datetime.now(timezone.utc)
    await db.commit()
    return {"status": "revoked", "id": str(sess.id)}


@router.post("/sessions/revoke-others")
async def revoke_other_my_sessions(
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Cierra todas las demás sesiones activas del usuario excepto el dispositivo actual."""
    from app.infrastructure.database.models.user_session import UserSession

    current_sid = getattr(request.state, "session_id", None)
    rows = (
        await db.execute(
            select(UserSession).where(
                UserSession.user_id == current_user.id,
                UserSession.is_active == True,
            )
        )
    ).scalars().all()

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


# ==================== HANDOFF SEGURO WEB -> APP ESCRITORIO WINDOWS ====================

class DesktopHandoffCreateRequest(BaseModel):
    target_path: Optional[str] = "/businesses"


class DesktopHandoffExchangeRequest(BaseModel):
    code: str


@router.post("/desktop-handoff")
async def create_desktop_handoff(
    payload: DesktopHandoffCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Genera un código efímero de un solo uso (120s) para abrir la App de Escritorio Windows
    directamente con la sesión y vista actual del usuario, sin pedir contraseña de nuevo.
    """
    import hashlib
    import json as _json
    import secrets as _secrets
    import urllib.parse as _urlparse
    from app.infrastructure.database.models.system_setting import SystemSetting

    raw_path = (payload.target_path or "/businesses").strip()
    if not raw_path.startswith("/") or raw_path.startswith("//"):
        raw_path = "/businesses"
    safe_path = raw_path[:300]

    code = _secrets.token_urlsafe(32)
    code_hash = hashlib.sha256(code.encode("utf-8")).hexdigest()
    now_utc = datetime.now(timezone.utc)
    expires_at = now_utc + timedelta(seconds=120)

    # Limpieza oportunista de códigos vencidos antiguos
    stale_rows = (
        await db.execute(
            select(SystemSetting).where(SystemSetting.key.like("desktop_handoff:%"))
        )
    ).scalars().all()
    for r in stale_rows:
        try:
            meta = _json.loads(r.value or "{}")
            exp_str = meta.get("expires_at")
            if exp_str and datetime.fromisoformat(exp_str) < now_utc:
                await db.delete(r)
        except Exception:
            await db.delete(r)

    db.add(
        SystemSetting(
            key=f"desktop_handoff:{code_hash}",
            value=_json.dumps(
                {
                    "user_id": str(current_user.id),
                    "target_path": safe_path,
                    "expires_at": expires_at.isoformat(),
                }
            ),
        )
    )
    await db.commit()

    query = _urlparse.urlencode({"code": code, "path": safe_path})
    return {
        "code": code,
        "expires_in": 120,
        "target_path": safe_path,
        "deep_link": f"partes360://open?{query}",
    }


@router.post("/desktop-handoff/exchange")
async def exchange_desktop_handoff(
    payload: DesktopHandoffExchangeRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """
    Canjea el código de un solo uso desde la App de Escritorio Windows, crea una sesión
    independiente marcada como PC WINDOWS y entrega la cookie HttpOnly autenticada.
    """
    import hashlib
    import json as _json
    import uuid as _uuid
    from app.core.session_tracker import (
        evaluate_session_risk,
        extract_client_ip,
        parse_client_device,
        resolve_ip_geolocation,
    )
    from app.infrastructure.database.models.system_setting import SystemSetting
    from app.infrastructure.database.models.user_session import UserSession

    code = (payload.code or "").strip()
    if len(code) < 16:
        raise HTTPException(status_code=400, detail="Código de enlace inválido")

    code_hash = hashlib.sha256(code.encode("utf-8")).hexdigest()
    key = f"desktop_handoff:{code_hash}"
    row = (
        await db.execute(select(SystemSetting).where(SystemSetting.key == key))
    ).scalar_one_or_none()

    if not row:
        raise HTTPException(status_code=401, detail="El enlace de acceso ya expiró o fue utilizado.")

    try:
        meta = _json.loads(row.value or "{}")
    except Exception:
        await db.delete(row)
        await db.commit()
        raise HTTPException(status_code=401, detail="Enlace de acceso inválido.")

    # Borrar de inmediato para garantizar uso único estricto
    await db.delete(row)
    await db.commit()

    now_utc = datetime.now(timezone.utc)
    exp_str = meta.get("expires_at")
    if not exp_str or datetime.fromisoformat(exp_str) < now_utc:
        raise HTTPException(status_code=401, detail="El enlace expiró. Vuelve a abrirlo desde la Web.")

    user = (
        await db.execute(select(User).where(User.id == _uuid.UUID(meta["user_id"])))
    ).scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Usuario no disponible.")

    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_EXPIRE)
    client_ip = extract_client_ip(request)
    ua = request.headers.get("user-agent") or "360PARTES-Desktop/1.0.1"
    device_info = parse_client_device(
        ua,
        client_platform=request.headers.get("x-client-platform") or "WINDOWS_DESKTOP",
        device_model=request.headers.get("x-device-model"),
    )
    geo = await resolve_ip_geolocation(
        client_ip,
        cf_city=request.headers.get("cf-ipcity"),
        cf_region=request.headers.get("cf-region"),
        cf_country=request.headers.get("cf-ipcountry"),
    )
    known_countries_rows = (
        await db.execute(
            select(UserSession.country)
            .where(UserSession.user_id == user.id, UserSession.country.is_not(None))
            .distinct()
        )
    ).scalars().all()
    risk = evaluate_session_risk(geo.get("country"), set(known_countries_rows))

    new_session = UserSession(
        user_id=user.id,
        device_type=device_info["device_type"],
        device_name=device_info["device_name"],
        browser=device_info["browser"],
        os_name=device_info["os_name"],
        user_agent=ua[:1000] if ua else None,
        ip_address=client_ip[:80],
        city=geo.get("city"),
        region=geo.get("region"),
        country=geo.get("country"),
        isp=geo.get("isp"),
        risk_level=risk,
        is_active=True,
        last_seen_at=now_utc,
        expires_at=now_utc + access_token_expires,
    )
    db.add(new_session)
    await db.commit()
    await db.refresh(new_session)

    access_token = create_access_token(
        subject=str(user.id),
        expires_delta=access_token_expires,
        session_id=new_session.id,
    )

    _set_host_session_cookie(request, response, access_token)

    return {
        "status": "ok",
        "target_path": meta.get("target_path") or "/businesses",
        "session_id": str(new_session.id),
    }


# ==================== HANDOFF SEGURO ENTRE SUBDOMINIOS (COOKIES AISLADAS) ====================

class SubdomainHandoffCreateRequest(BaseModel):
    next_path: Optional[str] = "/"


class SubdomainHandoffExchangeRequest(BaseModel):
    code: str


@router.post("/subdomain-handoff")
async def create_subdomain_handoff(
    payload: SubdomainHandoffCreateRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Genera un código de un solo uso (60s) para transferir la sesión al subdominio propio del usuario."""
    is_superadmin = current_user.global_role == UserRoleGlobal.SUPERADMIN
    owner_slug = await _resolve_user_owner_slug(db, current_user)
    req_host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    expected_host = resolve_expected_host_for_user(req_host, is_superadmin, owner_slug)
    if not expected_host:
        return {"same_origin": True, "next_path": payload.next_path or "/"}

    current_sid = getattr(request.state, "session_id", None)
    code = await _create_subdomain_handoff_code(
        db=db,
        user_id=str(current_user.id),
        session_id=str(current_sid) if current_sid else None,
        target_host=expected_host,
        next_path=payload.next_path or "/",
    )
    return {
        "same_origin": False,
        "handoff_code": code,
        "handoff_origin": f"https://{expected_host}",
        "next_path": payload.next_path or "/",
    }


@router.post("/subdomain-handoff/exchange")
async def exchange_subdomain_handoff(
    payload: SubdomainHandoffExchangeRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
):
    """
    Canjea el código efímero en el subdominio destino, verificando que el Host coincida
    exactamente con target_host y emitiendo una cookie host-only estrictamente aislada.
    """
    import hashlib
    import json as _json
    import uuid as _uuid
    from app.infrastructure.database.models.system_setting import SystemSetting
    from app.infrastructure.database.models.user_session import UserSession

    code = (payload.code or "").strip()
    if len(code) < 16:
        raise HTTPException(status_code=400, detail="Código de acceso inválido")

    code_hash = hashlib.sha256(code.encode("utf-8")).hexdigest()
    key = f"subdomain_handoff:{code_hash}"
    row = (
        await db.execute(select(SystemSetting).where(SystemSetting.key == key))
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=401, detail="El enlace de acceso expiró o ya fue utilizado.")

    try:
        meta = _json.loads(row.value or "{}")
    except Exception:
        await db.delete(row)
        await db.commit()
        raise HTTPException(status_code=401, detail="Enlace de acceso inválido.")

    # Borrar de inmediato: uso único estricto
    await db.delete(row)
    await db.commit()

    now_utc = datetime.now(timezone.utc)
    exp_str = meta.get("expires_at")
    if not exp_str or datetime.fromisoformat(exp_str) < now_utc:
        raise HTTPException(status_code=401, detail="El enlace expiró. Inicia sesión nuevamente.")

    req_host = normalize_host(request.headers.get("x-forwarded-host") or request.headers.get("host"))
    target_host = normalize_host(meta.get("target_host"))
    if target_host and req_host and target_host != req_host:
        raise HTTPException(status_code=403, detail="Host de destino no coincide con el enlace de sesión.")

    user = (
        await db.execute(select(User).where(User.id == _uuid.UUID(meta["user_id"])))
    ).scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(status_code=401, detail="Usuario no disponible.")

    session_id_val = meta.get("session_id")
    if session_id_val:
        sess = (
            await db.execute(
                select(UserSession).where(
                    UserSession.id == _uuid.UUID(session_id_val),
                    UserSession.user_id == user.id,
                    UserSession.is_active == True,
                )
            )
        ).scalar_one_or_none()
        if not sess:
            raise HTTPException(status_code=401, detail="Sesión revocada.")

    access_token_expires = timedelta(minutes=settings.JWT_ACCESS_EXPIRE)
    access_token = create_access_token(
        subject=str(user.id),
        expires_delta=access_token_expires,
        session_id=session_id_val,
    )
    _set_host_session_cookie(request, response, access_token)
    return {
        "status": "ok",
        "next_path": meta.get("next_path") or "/",
    }
