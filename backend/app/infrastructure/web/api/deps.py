from datetime import datetime, timezone
from typing import Optional
import uuid

from fastapi import Depends, HTTPException, status, Header, Request
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_db
from app.core.rls import apply_rls_context
from app.core.permissions import (
    get_effective_tenant_config,
    check_module_enabled,
    check_permission_allowed,
    has_in_business_modules,
    is_user_employee,
    is_within_work_schedule,
    resolve_owner_id_for_user,
)
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.application.dtos.auth import TokenPayload

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


async def get_current_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
    token: str = Depends(oauth2_scheme),
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    actual_token = (
        request.cookies.get("host_session_token")
        or request.cookies.get("session_token")
        or request.cookies.get("access_token")
        or token
    )
    if not actual_token:
        raise credentials_exception

    try:
        payload = jwt.decode(actual_token, settings.JWT_SECRET, algorithms=["HS256"])
        token_data = TokenPayload(**payload)
        if token_data.sub is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    stmt = select(User).where(User.id == uuid.UUID(token_data.sub))
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()
    if user is None:
        raise credentials_exception
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    # Control de horario laboral para empleados (si el dueño lo activó; nunca restringe a dueños/SuperAdmin)
    if user.global_role != UserRoleGlobal.SUPERADMIN:
        try:
            if await is_user_employee(db, user):
                from app.infrastructure.database.models.tenant_config import TenantConfig
                owner_id_sched = await resolve_owner_id_for_user(db, user)
                if owner_id_sched:
                    owner_tc = (
                        await db.execute(
                            select(TenantConfig).where(TenantConfig.owner_id == owner_id_sched)
                        )
                    ).scalar_one_or_none()
                    emp_pol = getattr(owner_tc, "employee_permissions_policy", None) if owner_tc else None
                    rules = emp_pol.get("operational_rules") if isinstance(emp_pol, dict) else None
                    allowed_now, sched_msg = is_within_work_schedule(rules)
                    if not allowed_now:
                        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=sched_msg)
        except HTTPException:
            raise
        except Exception:
            pass

    # Validar sesión activa si el token incluye sid (cierre remoto inmediato)
    request.state.session_id = token_data.sid
    if token_data.sid:
        try:
            from app.infrastructure.database.models.user_session import UserSession
            sid_uuid = uuid.UUID(token_data.sid)
            sess = (
                await db.execute(
                    select(UserSession).where(
                        UserSession.id == sid_uuid,
                        UserSession.user_id == user.id,
                    )
                )
            ).scalar_one_or_none()
            if not sess or not sess.is_active:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Sesión cerrada remotamente. Inicia sesión nuevamente.",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            now_utc = datetime.now(timezone.utc)
            if sess.expires_at and sess.expires_at.replace(tzinfo=timezone.utc) < now_utc:
                sess.is_active = False
                await db.commit()
                raise credentials_exception
            # Actualizar last_seen_at cada 60s para evitar escrituras innecesarias por cada petición
            last_seen = sess.last_seen_at.replace(tzinfo=timezone.utc) if sess.last_seen_at and sess.last_seen_at.tzinfo is None else sess.last_seen_at
            if not last_seen or (now_utc - last_seen).total_seconds() >= 60:
                sess.last_seen_at = now_utc
                await db.commit()
        except HTTPException:
            raise
        except Exception:
            pass
    else:
        # Auto-registrar dispositivos con JWT legado (ej. App Móvil o navegador ya logueado antes del deploy)
        try:
            from datetime import timedelta
            from app.core.session_tracker import (
                extract_client_ip,
                parse_client_device,
                resolve_ip_geolocation,
            )
            from app.infrastructure.database.models.user_session import UserSession

            client_ip = extract_client_ip(request)[:80]
            ua = request.headers.get("user-agent") or ""
            dev = parse_client_device(
                ua,
                client_platform=request.headers.get("x-client-platform"),
                device_model=request.headers.get("x-device-model"),
            )
            existing_legacy = (
                await db.execute(
                    select(UserSession).where(
                        UserSession.user_id == user.id,
                        UserSession.ip_address == client_ip,
                        UserSession.device_type == dev["device_type"],
                        UserSession.is_active == True,
                    )
                )
            ).scalars().first()
            now_utc = datetime.now(timezone.utc)
            if existing_legacy:
                request.state.session_id = str(existing_legacy.id)
                last_seen = existing_legacy.last_seen_at.replace(tzinfo=timezone.utc) if existing_legacy.last_seen_at and existing_legacy.last_seen_at.tzinfo is None else existing_legacy.last_seen_at
                if not last_seen or (now_utc - last_seen).total_seconds() >= 60:
                    existing_legacy.last_seen_at = now_utc
                    await db.commit()
            else:
                geo = await resolve_ip_geolocation(
                    client_ip,
                    cf_city=request.headers.get("cf-ipcity"),
                    cf_region=request.headers.get("cf-region"),
                    cf_country=request.headers.get("cf-ipcountry"),
                )
                legacy_sess = UserSession(
                    user_id=user.id,
                    device_type=dev["device_type"],
                    device_name=dev["device_name"],
                    browser=dev["browser"],
                    os_name=dev["os_name"],
                    user_agent=ua[:1000] if ua else None,
                    ip_address=client_ip,
                    city=geo.get("city"),
                    region=geo.get("region"),
                    country=geo.get("country"),
                    isp=geo.get("isp"),
                    risk_level="low",
                    is_active=True,
                    last_seen_at=now_utc,
                    expires_at=now_utc + timedelta(minutes=settings.JWT_ACCESS_EXPIRE),
                )
                db.add(legacy_sess)
                await db.commit()
                await db.refresh(legacy_sess)
                request.state.session_id = str(legacy_sess.id)
        except Exception:
            pass

    # Activar aislamiento PostgreSQL Row-Level Security (RLS) para el resto de la petición
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        await apply_rls_context(
            db,
            owner_id=user.id,
            user_id=user.id,
            allowed_business_ids=[],
            bypass=True,
        )
    else:
        owner_id_rls = (await resolve_owner_id_for_user(db, user)) or user.id
        allowed_biz_rows = (
            await db.execute(
                select(BusinessUser.business_id).where(BusinessUser.user_id == user.id)
            )
        ).scalars().all()
        await apply_rls_context(
            db,
            owner_id=owner_id_rls,
            user_id=user.id,
            allowed_business_ids=allowed_biz_rows,
            bypass=False,
        )

    return user


async def require_superadmin(
    current_user: User = Depends(get_current_user),
) -> User:
    if current_user.global_role != UserRoleGlobal.SUPERADMIN:
        raise HTTPException(
            status_code=403,
            detail="Acceso denegado: se requieren privilegios de SuperAdmin",
        )
    return current_user


async def get_current_business_id(
    x_business_id: str = Header(..., alias="X-Business-ID"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> uuid.UUID:
    try:
        business_uuid = uuid.UUID(x_business_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Business ID format")

    if current_user.global_role == UserRoleGlobal.SUPERADMIN:
        biz = (
            await db.execute(
                select(Business).where(Business.id == business_uuid, Business.is_active == True)
            )
        ).scalar_one_or_none()
        if not biz:
            raise HTTPException(status_code=404, detail="Negocio no encontrado o inactivo")
        return business_uuid

    stmt = select(BusinessUser).where(
        BusinessUser.user_id == current_user.id,
        BusinessUser.business_id == business_uuid,
    )
    result = await db.execute(stmt)
    bu = result.scalar_one_or_none()

    if not bu:
        raise HTTPException(status_code=403, detail="Not enough permissions for this business")

    # Si es EMPLOYEE, permitir entrada al negocio únicamente si tiene módulos operativos asignados
    if bu.role == BusinessRole.EMPLOYEE:
        eff_cfg = await get_effective_tenant_config(db, current_user, business_id=business_uuid)
        if not has_in_business_modules(eff_cfg.get("enabled_modules", {})):
            raise HTTPException(
                status_code=403,
                detail="Acceso restringido: tu rol de encargado solo tiene habilitada la consulta de disponibilidad",
            )

    # Estrechar contexto RLS estrictamente a la sede activa verificada
    existing_rls = db.info.get("rls_ctx") or {}
    owner_id_rls = existing_rls.get("owner_id") or (await resolve_owner_id_for_user(db, current_user)) or current_user.id
    await apply_rls_context(
        db,
        owner_id=owner_id_rls,
        user_id=current_user.id,
        allowed_business_ids=[business_uuid],
        bypass=False,
    )

    return business_uuid


async def is_user_staff_only(db: AsyncSession, user_id: uuid.UUID) -> bool:
    user_obj = await db.get(User, user_id)
    if not user_obj or user_obj.global_role == UserRoleGlobal.SUPERADMIN:
        return False

    return await is_user_employee(db, user_obj)


async def require_owner_or_admin(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> User:
    if current_user.global_role == UserRoleGlobal.SUPERADMIN:
        return current_user
    if await is_user_employee(db, current_user):
        raise HTTPException(
            status_code=403,
            detail="Acceso restringido: solo administradores pueden realizar esta acción",
        )
    return current_user


def require_access(
    module_key: Optional[str] = None,
    resource: Optional[str] = None,
    action: Optional[str] = None,
):
    """
    Valida en tiempo real la Matriz de Módulos y la Matriz de Permisos del dueño
    (y su intersección con la matriz del encargado si aplica).
    El SUPERADMIN siempre tiene pase total.
    """
    async def _dependency(
        request: Request,
        current_user: User = Depends(get_current_user),
        db: AsyncSession = Depends(get_db),
    ) -> User:
        if current_user.global_role == UserRoleGlobal.SUPERADMIN:
            return current_user

        biz_header = request.headers.get("X-Business-ID") or request.headers.get("x-business-id")
        biz_uuid: Optional[uuid.UUID] = None
        if biz_header:
            try:
                biz_uuid = uuid.UUID(biz_header)
            except ValueError:
                biz_uuid = None

        config = await get_effective_tenant_config(db, current_user, business_id=biz_uuid)

        if module_key and not check_module_enabled(config, module_key):
            if module_key == "ai_copilot":
                raise HTTPException(
                    status_code=403,
                    detail="Copiloto IA no activo: requiere módulo habilitado y suscripción mensual vigente",
                )
            raise HTTPException(
                status_code=403,
                detail=f"Módulo deshabilitado ({module_key}): no tienes acceso a esta funcionalidad",
            )

        if resource and action and not check_permission_allowed(config, resource, action):
            raise HTTPException(
                status_code=403,
                detail=f"Permiso denegado ({resource}:{action}): tu cuenta no tiene habilitada esta acción",
            )

        return current_user

    return _dependency
