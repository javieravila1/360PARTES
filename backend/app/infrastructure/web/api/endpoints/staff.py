from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.security import get_password_hash, verify_password
from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    STAFF_ROLE_PRESETS,
    OWNER_ONLY_MODULES,
    OWNER_ONLY_RESOURCES,
    get_effective_tenant_config,
    merge_staff_modules,
    merge_staff_permissions,
    merge_employee_operational_rules,
    intersect_modules,
    intersect_permissions,
    sanitize_staff_modules as _sanitize_staff_modules,
    sanitize_staff_permissions as _sanitize_staff_permissions,
    has_in_business_modules,
    is_readonly_accountant_permissions,
    resolve_owner_id_for_user,
)
from app.infrastructure.web.api.deps import get_current_user, require_owner_or_admin, require_access
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.infrastructure.database.models.staff_config import StaffConfig
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.saas_platform import CustomRoleTemplate

router = APIRouter()


class StaffCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    first_name: str = Field(..., min_length=1)
    last_name: str = Field(..., min_length=1)
    phone: Optional[str] = None
    all_businesses: bool = True
    business_ids: List[uuid.UUID] = []
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    role_template_id: Optional[uuid.UUID] = None


class StaffUpdate(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    new_password: Optional[str] = Field(default=None, min_length=6)
    all_businesses: Optional[bool] = None
    business_ids: Optional[List[uuid.UUID]] = None
    enabled_modules: Optional[dict[str, bool]] = None
    permissions_matrix: Optional[dict[str, dict[str, bool]]] = None
    role_template_id: Optional[uuid.UUID] = None


class EmployeePolicyUpdate(BaseModel):
    default_modules: dict[str, bool] = {}
    default_permissions: dict[str, dict[str, bool]] = {}
    enforce_ceiling: bool = False
    apply_to_all_existing: bool = False
    operational_rules: Optional[dict] = None
    supervisor_pin: Optional[str] = None
    clear_supervisor_pin: bool = False


class VerifySupervisorPinPayload(BaseModel):
    pin: str = Field(..., min_length=4, max_length=12)


class StaffPermissionsOnlyUpdate(BaseModel):
    enabled_modules: dict[str, bool] = {}
    permissions_matrix: dict[str, dict[str, bool]] = {}


async def _get_owner_active_businesses(db: AsyncSession, owner: User) -> dict[uuid.UUID, Business]:
    if owner.global_role == UserRoleGlobal.SUPERADMIN:
        businesses = (
            await db.execute(select(Business).where(Business.is_active == True).order_by(Business.name))
        ).scalars().all()
        return {b.id: b for b in businesses}
    stmt = (
        select(Business)
        .join(BusinessUser, Business.id == BusinessUser.business_id)
        .where(
            BusinessUser.user_id == owner.id,
            BusinessUser.role == BusinessRole.OWNER,
            Business.is_active == True,
        )
        .order_by(Business.name)
    )
    businesses = (await db.execute(stmt)).scalars().all()
    return {b.id: b for b in businesses}


def _serialize_staff(
    user: User,
    assigned_ids: set[uuid.UUID],
    owner_businesses: dict[uuid.UUID, Business],
    staff_cfg: Optional[StaffConfig],
    owner_cfg: dict,
) -> dict:
    valid_ids = [bid for bid in owner_businesses.keys() if bid in assigned_ids]
    eff_mods = _sanitize_staff_modules(staff_cfg.enabled_modules if staff_cfg else None, owner_cfg)
    eff_perms = _sanitize_staff_permissions(staff_cfg.permissions_matrix if staff_cfg else None, owner_cfg)
    return {
        "id": str(user.id),
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "phone": user.phone,
        "is_active": user.is_active,
        "role": BusinessRole.EMPLOYEE.value,
        "business_ids": [str(bid) for bid in valid_ids],
        "business_names": [owner_businesses[bid].name for bid in valid_ids],
        "has_all_businesses": len(owner_businesses) > 0 and len(valid_ids) == len(owner_businesses),
        "enabled_modules": eff_mods,
        "permissions_matrix": eff_perms,
        "role_template_id": str(staff_cfg.role_template_id) if (staff_cfg and staff_cfg.role_template_id) else None,
        "has_business_access": has_in_business_modules(eff_mods),
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


@router.get("/schema")
async def get_staff_permission_schema(
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "view")),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve los módulos, permisos y perfiles predefinidos que el dueño puede delegar
    a sus encargados (nunca excediendo los del propio dueño).
    """
    owner_cfg = await get_effective_tenant_config(db, current_user)
    owner_mods = owner_cfg.get("enabled_modules", {})
    owner_perms = owner_cfg.get("permissions_matrix", {})

    delegable_modules = [
        m for m in MODULES_CATALOG
        if m["key"] not in OWNER_ONLY_MODULES and bool(owner_mods.get(m["key"], False))
    ]
    delegable_permissions = []
    for res in PERMISSIONS_CATALOG:
        if res["resource"] in OWNER_ONLY_RESOURCES:
            continue
        allowed_actions = [
            a for a in res["actions"]
            if bool(owner_perms.get(res["resource"], {}).get(a["key"], False))
        ]
        if allowed_actions:
            delegable_permissions.append({
                "resource": res["resource"],
                "label": res["label"],
                "actions": allowed_actions,
            })

    return {
        "modules": delegable_modules,
        "permissions": delegable_permissions,
        "presets": STAFF_ROLE_PRESETS,
    }


def _build_delegable_schema(owner_cfg: dict) -> dict:
    owner_mods = owner_cfg.get("enabled_modules", {})
    owner_perms = owner_cfg.get("permissions_matrix", {})
    delegable_modules = [
        m for m in MODULES_CATALOG
        if m["key"] not in OWNER_ONLY_MODULES and bool(owner_mods.get(m["key"], False))
    ]
    delegable_permissions = []
    for res in PERMISSIONS_CATALOG:
        if res["resource"] in OWNER_ONLY_RESOURCES:
            continue
        allowed_actions = [
            a for a in res["actions"]
            if bool(owner_perms.get(res["resource"], {}).get(a["key"], False))
        ]
        if allowed_actions:
            delegable_permissions.append({
                "resource": res["resource"],
                "label": res["label"],
                "actions": allowed_actions,
            })
    return {
        "modules": delegable_modules,
        "permissions": delegable_permissions,
        "presets": STAFF_ROLE_PRESETS,
    }


def _serialize_employee_policy(raw_policy: Optional[dict], owner_cfg: dict) -> dict:
    raw = raw_policy if isinstance(raw_policy, dict) else {}
    return {
        "default_modules": _sanitize_staff_modules(raw.get("default_modules"), owner_cfg),
        "default_permissions": _sanitize_staff_permissions(raw.get("default_permissions"), owner_cfg),
        "enforce_ceiling": bool(raw.get("enforce_ceiling", False)),
        "operational_rules": merge_employee_operational_rules(raw.get("operational_rules"), include_hash=False),
    }


@router.get("/employee-policy")
async def get_employee_permissions_policy(
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """
    Devuelve la configuración completa de permisos exclusivos para empleados del dueño:
    - Esquema delegable (nunca excede los módulos/permisos del dueño)
    - Política base/global de empleados del dueño
    - Plantillas de rol personalizadas del dueño
    - Lista de empleados actuales con sus permisos efectivos
    """
    owner_cfg = await get_effective_tenant_config(db, current_user)
    tenant_row = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    policy = _serialize_employee_policy(
        getattr(tenant_row, "employee_permissions_policy", None) if tenant_row else None,
        owner_cfg,
    )

    tpl_rows = (
        await db.execute(
            select(CustomRoleTemplate)
            .where(CustomRoleTemplate.owner_id == current_user.id, CustomRoleTemplate.is_active == True)
            .order_by(CustomRoleTemplate.name)
        )
    ).scalars().all()
    tpl_name_by_id = {str(r.id): r.name for r in tpl_rows}

    owner_businesses = await _get_owner_active_businesses(db, current_user)
    staff_members: list[dict] = []
    assigned_by_tpl: dict[str, list[str]] = {}
    if owner_businesses:
        bu_rows = (
            await db.execute(
                select(BusinessUser)
                .options(selectinload(BusinessUser.user))
                .where(
                    BusinessUser.business_id.in_(list(owner_businesses.keys())),
                    BusinessUser.role == BusinessRole.EMPLOYEE,
                )
            )
        ).scalars().all()
        by_user: dict[uuid.UUID, tuple[User, set[uuid.UUID]]] = {}
        for bu in bu_rows:
            if not bu.user or bu.user.id == current_user.id:
                continue
            if bu.user.id not in by_user:
                by_user[bu.user.id] = (bu.user, set())
            by_user[bu.user.id][1].add(bu.business_id)
        staff_ids = list(by_user.keys())
        cfg_map: dict[uuid.UUID, StaffConfig] = {}
        if staff_ids:
            cfgs = (
                await db.execute(select(StaffConfig).where(StaffConfig.user_id.in_(staff_ids)))
            ).scalars().all()
            cfg_map = {c.user_id: c for c in cfgs}
        for u, assigned_ids in by_user.values():
            serialized = _serialize_staff(u, assigned_ids, owner_businesses, cfg_map.get(u.id), owner_cfg)
            rt_id = serialized.get("role_template_id")
            serialized["role_template_name"] = tpl_name_by_id.get(rt_id) if rt_id else None
            if rt_id:
                assigned_by_tpl.setdefault(rt_id, []).append(serialized["id"])
            staff_members.append(serialized)
        staff_members.sort(key=lambda s: ((s["first_name"] or "").lower(), (s["email"] or "").lower()))

    role_templates = [
        {
            "id": str(r.id),
            "name": r.name,
            "description": r.description,
            "enabled_modules": _sanitize_staff_modules(r.enabled_modules, owner_cfg),
            "permissions_matrix": _sanitize_staff_permissions(r.permissions_matrix, owner_cfg),
            "assigned_staff_ids": assigned_by_tpl.get(str(r.id), []),
            "assigned_count": len(assigned_by_tpl.get(str(r.id), [])),
        }
        for r in tpl_rows
    ]

    return {
        "schema": _build_delegable_schema(owner_cfg),
        "policy": policy,
        "role_templates": role_templates,
        "staff": staff_members,
    }


@router.put("/employee-policy")
async def update_employee_permissions_policy(
    payload: EmployeePolicyUpdate,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """
    Guarda la política de permisos exclusiva para empleados del dueño (sin alterar
    los permisos del dueño). Opcionalmente aplica esa matriz a todos los empleados actuales.
    """
    owner_cfg = await get_effective_tenant_config(db, current_user)
    clean_mods = _sanitize_staff_modules(payload.default_modules, owner_cfg)
    clean_perms = _sanitize_staff_permissions(payload.default_permissions, owner_cfg)

    tenant_row = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()
    if not tenant_row:
        from app.core.permissions import merge_modules, merge_permissions
        tenant_row = TenantConfig(
            owner_id=current_user.id,
            enabled_modules=merge_modules(None),
            permissions_matrix=merge_permissions(None),
        )
        db.add(tenant_row)

    prev_policy = getattr(tenant_row, "employee_permissions_policy", None)
    prev_rules = prev_policy.get("operational_rules") if isinstance(prev_policy, dict) else {}
    merged_rules = merge_employee_operational_rules(
        payload.operational_rules if payload.operational_rules is not None else prev_rules,
        include_hash=False,
    )
    # Preservar o actualizar hash del PIN de supervisor (nunca en texto plano)
    existing_hash = prev_rules.get("supervisor_pin_hash") if isinstance(prev_rules, dict) else None
    if payload.clear_supervisor_pin:
        existing_hash = None
    elif payload.supervisor_pin and payload.supervisor_pin.strip():
        clean_pin = payload.supervisor_pin.strip()
        if len(clean_pin) < 4 or len(clean_pin) > 8 or not clean_pin.isdigit():
            raise HTTPException(status_code=400, detail="El PIN de supervisor debe tener entre 4 y 8 dígitos numéricos")
        existing_hash = get_password_hash(clean_pin)

    rules_to_store = dict(merged_rules)
    rules_to_store.pop("has_supervisor_pin", None)
    if existing_hash:
        rules_to_store["supervisor_pin_hash"] = existing_hash

    new_policy = {
        "default_modules": clean_mods,
        "default_permissions": clean_perms,
        "enforce_ceiling": bool(payload.enforce_ceiling),
        "operational_rules": rules_to_store,
    }
    tenant_row.employee_permissions_policy = new_policy

    applied_count = 0
    if payload.apply_to_all_existing:
        owner_businesses = await _get_owner_active_businesses(db, current_user)
        if owner_businesses:
            emp_ids = (
                await db.execute(
                    select(BusinessUser.user_id)
                    .where(
                        BusinessUser.business_id.in_(list(owner_businesses.keys())),
                        BusinessUser.role == BusinessRole.EMPLOYEE,
                        BusinessUser.user_id != current_user.id,
                    )
                    .distinct()
                )
            ).scalars().all()
            if emp_ids:
                existing_cfgs = (
                    await db.execute(select(StaffConfig).where(StaffConfig.user_id.in_(emp_ids)))
                ).scalars().all()
                cfg_by_uid = {c.user_id: c for c in existing_cfgs}
                for uid in emp_ids:
                    sc = cfg_by_uid.get(uid)
                    if not sc:
                        sc = StaffConfig(user_id=uid, owner_id=current_user.id)
                        db.add(sc)
                    sc.enabled_modules = dict(clean_mods)
                    sc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}
                    applied_count += 1

    await db.commit()
    return {
        "status": "ok",
        "policy": _serialize_employee_policy(new_policy, owner_cfg),
        "applied_count": applied_count,
    }


@router.post("/verify-supervisor-pin")
async def verify_supervisor_pin(
    payload: VerifySupervisorPinPayload,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Valida el PIN de autorización del dueño/supervisor para acciones protegidas en POS."""
    owner_id = await resolve_owner_id_for_user(db, current_user)
    if not owner_id:
        raise HTTPException(status_code=400, detail="No se pudo identificar el propietario de la empresa")
    tc = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()
    pol = getattr(tc, "employee_permissions_policy", None) if tc else None
    rules = pol.get("operational_rules") if isinstance(pol, dict) else None
    pin_hash = rules.get("supervisor_pin_hash") if isinstance(rules, dict) else None
    if not pin_hash:
        raise HTTPException(status_code=400, detail="El dueño aún no ha configurado un PIN de supervisor")
    if not verify_password(payload.pin.strip(), pin_hash):
        raise HTTPException(status_code=403, detail="PIN de supervisor incorrecto")
    return {"valid": True}


@router.put("/{staff_id}/permissions")
async def update_single_staff_permissions(
    staff_id: uuid.UUID,
    payload: StaffPermissionsOnlyUpdate,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza rápidamente los módulos y permisos de un empleado específico sin alterar al dueño."""
    if staff_id == current_user.id:
        raise HTTPException(status_code=400, detail="No puedes modificar tus propios permisos de dueño aquí")

    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        raise HTTPException(status_code=403, detail="No tienes negocios activos como propietario")

    owner_cfg = await get_effective_tenant_config(db, current_user)
    links = (
        await db.execute(
            select(BusinessUser).where(
                BusinessUser.user_id == staff_id,
                BusinessUser.business_id.in_(list(owner_businesses.keys())),
                BusinessUser.role == BusinessRole.EMPLOYEE,
            )
        )
    ).scalars().all()
    if not links:
        raise HTTPException(status_code=404, detail="Empleado no encontrado")

    staff_user = await db.get(User, staff_id)
    if not staff_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    staff_cfg = (
        await db.execute(select(StaffConfig).where(StaffConfig.user_id == staff_id))
    ).scalar_one_or_none()
    if not staff_cfg:
        staff_cfg = StaffConfig(user_id=staff_id, owner_id=current_user.id)
        db.add(staff_cfg)

    staff_cfg.enabled_modules = _sanitize_staff_modules(payload.enabled_modules, owner_cfg)
    staff_cfg.permissions_matrix = _sanitize_staff_permissions(payload.permissions_matrix, owner_cfg)
    await db.commit()

    assigned_ids = {l.business_id for l in links}
    return _serialize_staff(staff_user, assigned_ids, owner_businesses, staff_cfg, owner_cfg)


@router.get("/")
async def list_staff(
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "view")),
    db: AsyncSession = Depends(get_db),
):
    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        return []

    owner_cfg = await get_effective_tenant_config(db, current_user)

    stmt = (
        select(BusinessUser)
        .options(selectinload(BusinessUser.user))
        .where(
            BusinessUser.business_id.in_(list(owner_businesses.keys())),
            BusinessUser.role == BusinessRole.EMPLOYEE,
        )
    )
    rows = (await db.execute(stmt)).scalars().all()

    by_user: dict[uuid.UUID, tuple[User, set[uuid.UUID]]] = {}
    for bu in rows:
        if not bu.user or bu.user.id == current_user.id:
            continue
        if bu.user.id not in by_user:
            by_user[bu.user.id] = (bu.user, set())
        by_user[bu.user.id][1].add(bu.business_id)

    staff_ids = list(by_user.keys())
    cfg_map: dict[uuid.UUID, StaffConfig] = {}
    if staff_ids:
        cfgs = (
            await db.execute(select(StaffConfig).where(StaffConfig.user_id.in_(staff_ids)))
        ).scalars().all()
        cfg_map = {c.user_id: c for c in cfgs}

    result = [
        _serialize_staff(user, assigned_ids, owner_businesses, cfg_map.get(user.id), owner_cfg)
        for user, assigned_ids in by_user.values()
    ]
    result.sort(key=lambda s: ((s["first_name"] or "").lower(), (s["last_name"] or "").lower(), (s["email"] or "").lower()))
    return result


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_staff(
    payload: StaffCreate,
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "create")),
    db: AsyncSession = Depends(get_db),
):
    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        raise HTTPException(status_code=400, detail="Primero debes tener al menos un negocio activo")

    owner_cfg = await get_effective_tenant_config(db, current_user)
    if current_user.global_role != UserRoleGlobal.SUPERADMIN:
        max_staff = owner_cfg.get("max_staff")
        if max_staff is not None and max_staff > 0:
            existing_emp = (
                await db.execute(
                    select(BusinessUser.user_id)
                    .where(
                        BusinessUser.business_id.in_(list(owner_businesses.keys())),
                        BusinessUser.role == BusinessRole.EMPLOYEE,
                    )
                    .distinct()
                )
            ).scalars().all()
            is_free_accountant = is_readonly_accountant_permissions(payload.permissions_matrix)
            effective_limit = max_staff + (1 if is_free_accountant else 0)
            if len(existing_emp) >= effective_limit:
                raise HTTPException(
                    status_code=403,
                    detail=f"Has alcanzado el límite máximo de {max_staff} encargado(s) permitido por tu plan",
                )

    if payload.all_businesses:
        target_biz_ids = set(owner_businesses.keys())
    else:
        target_biz_ids = set(payload.business_ids)
        if not target_biz_ids:
            raise HTTPException(status_code=400, detail="Debes seleccionar al menos un negocio para el encargado")
        if not target_biz_ids.issubset(set(owner_businesses.keys())):
            raise HTTPException(status_code=403, detail="Uno o más negocios seleccionados no te pertenecen")

    normalized_email = payload.email.strip().lower()
    existing_stmt = select(User).where(User.email.ilike(normalized_email))
    existing_user = (await db.execute(existing_stmt)).scalar_one_or_none()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Ya existe una cuenta registrada con ese correo electrónico",
        )

    new_user = User(
        email=normalized_email,
        hashed_password=get_password_hash(payload.password),
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        is_active=True,
    )
    db.add(new_user)
    await db.flush()

    for bid in target_biz_ids:
        db.add(
            BusinessUser(
                user_id=new_user.id,
                business_id=bid,
                role=BusinessRole.EMPLOYEE,
            )
        )

    # Si se indicó una plantilla de rol del dueño, aplicar sus módulos/permisos y vincularla
    raw_mods = payload.enabled_modules
    raw_perms = payload.permissions_matrix
    resolved_tpl_id: Optional[uuid.UUID] = None
    if payload.role_template_id:
        tpl = (
            await db.execute(
                select(CustomRoleTemplate).where(
                    CustomRoleTemplate.id == payload.role_template_id,
                    CustomRoleTemplate.owner_id == current_user.id,
                    CustomRoleTemplate.is_active == True,
                )
            )
        ).scalar_one_or_none()
        if tpl:
            resolved_tpl_id = tpl.id
            if raw_mods is None:
                raw_mods = tpl.enabled_modules
            if raw_perms is None:
                raw_perms = tpl.permissions_matrix

    # Si el dueño personalizó una política por defecto de empleados y el payload no envió módulos/permisos, heredarla
    if raw_mods is None or raw_perms is None:
        tenant_row = (
            await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
        ).scalar_one_or_none()
        emp_policy = getattr(tenant_row, "employee_permissions_policy", None) if tenant_row else None
        if isinstance(emp_policy, dict):
            if raw_mods is None and emp_policy.get("default_modules"):
                raw_mods = emp_policy.get("default_modules")
            if raw_perms is None and emp_policy.get("default_permissions"):
                raw_perms = emp_policy.get("default_permissions")

    staff_cfg = StaffConfig(
        user_id=new_user.id,
        owner_id=current_user.id,
        role_template_id=resolved_tpl_id,
        enabled_modules=_sanitize_staff_modules(raw_mods, owner_cfg),
        permissions_matrix=_sanitize_staff_permissions(raw_perms, owner_cfg),
    )
    db.add(staff_cfg)

    await db.commit()
    await db.refresh(new_user)

    return _serialize_staff(new_user, target_biz_ids, owner_businesses, staff_cfg, owner_cfg)


@router.put("/{staff_id}")
async def update_staff(
    staff_id: uuid.UUID,
    payload: StaffUpdate,
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "edit")),
    db: AsyncSession = Depends(get_db),
):
    if staff_id == current_user.id:
        raise HTTPException(status_code=400, detail="No puedes modificar tu propia cuenta desde esta sección")

    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        raise HTTPException(status_code=403, detail="No tienes negocios activos como propietario")

    owner_cfg = await get_effective_tenant_config(db, current_user)

    existing_links_stmt = select(BusinessUser).where(
        BusinessUser.user_id == staff_id,
        BusinessUser.business_id.in_(list(owner_businesses.keys())),
        BusinessUser.role == BusinessRole.EMPLOYEE,
    )
    existing_links = (await db.execute(existing_links_stmt)).scalars().all()
    if not existing_links:
        raise HTTPException(status_code=404, detail="Encargado no encontrado")

    staff_user = await db.get(User, staff_id)
    if not staff_user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    non_emp_stmt = select(BusinessUser).where(
        BusinessUser.user_id == staff_id,
        BusinessUser.role != BusinessRole.EMPLOYEE,
    )
    if (await db.execute(non_emp_stmt)).scalars().first():
        raise HTTPException(status_code=403, detail="No se puede modificar una cuenta con permisos de administrador")

    if payload.email is not None:
        normalized_email = payload.email.strip().lower()
        if normalized_email != (staff_user.email or "").lower():
            dup = (await db.execute(select(User).where(User.email.ilike(normalized_email)))).scalar_one_or_none()
            if dup:
                raise HTTPException(status_code=400, detail="El correo ingresado ya está en uso")
            staff_user.email = normalized_email

    if payload.first_name is not None and payload.first_name.strip():
        staff_user.first_name = payload.first_name.strip()
    if payload.last_name is not None and payload.last_name.strip():
        staff_user.last_name = payload.last_name.strip()
    if payload.phone is not None:
        staff_user.phone = payload.phone.strip() or None
    if payload.is_active is not None:
        staff_user.is_active = payload.is_active
    if payload.new_password:
        staff_user.hashed_password = get_password_hash(payload.new_password)

    assigned_ids = {link.business_id for link in existing_links}
    if payload.all_businesses is not None or payload.business_ids is not None:
        if payload.all_businesses:
            target_biz_ids = set(owner_businesses.keys())
        else:
            target_biz_ids = set(payload.business_ids or [])
            if not target_biz_ids:
                raise HTTPException(status_code=400, detail="Debes asignar al menos un negocio")
            if not target_biz_ids.issubset(set(owner_businesses.keys())):
                raise HTTPException(status_code=403, detail="Uno o más negocios seleccionados no te pertenecen")

        for link in existing_links:
            if link.business_id not in target_biz_ids:
                await db.delete(link)

        for bid in target_biz_ids - assigned_ids:
            db.add(
                BusinessUser(
                    user_id=staff_id,
                    business_id=bid,
                    role=BusinessRole.EMPLOYEE,
                )
            )
        assigned_ids = target_biz_ids

    staff_cfg = (
        await db.execute(select(StaffConfig).where(StaffConfig.user_id == staff_id))
    ).scalar_one_or_none()
    if not staff_cfg:
        staff_cfg = StaffConfig(
            user_id=staff_id,
            owner_id=current_user.id,
            enabled_modules=_sanitize_staff_modules(None, owner_cfg),
            permissions_matrix=_sanitize_staff_permissions(None, owner_cfg),
        )
        db.add(staff_cfg)

    if payload.enabled_modules is not None:
        staff_cfg.enabled_modules = _sanitize_staff_modules(payload.enabled_modules, owner_cfg)
    if payload.permissions_matrix is not None:
        staff_cfg.permissions_matrix = _sanitize_staff_permissions(payload.permissions_matrix, owner_cfg)

    await db.commit()
    await db.refresh(staff_user)

    return _serialize_staff(staff_user, assigned_ids, owner_businesses, staff_cfg, owner_cfg)


@router.delete("/{staff_id}", status_code=status.HTTP_200_OK)
async def delete_staff(
    staff_id: uuid.UUID,
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "delete")),
    db: AsyncSession = Depends(get_db),
):
    if staff_id == current_user.id:
        raise HTTPException(status_code=400, detail="No puedes eliminar tu propia cuenta")

    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        raise HTTPException(status_code=403, detail="No tienes negocios activos como propietario")

    existing_links_stmt = select(BusinessUser).where(
        BusinessUser.user_id == staff_id,
        BusinessUser.business_id.in_(list(owner_businesses.keys())),
        BusinessUser.role == BusinessRole.EMPLOYEE,
    )
    existing_links = (await db.execute(existing_links_stmt)).scalars().all()
    if not existing_links:
        raise HTTPException(status_code=404, detail="Encargado no encontrado")

    await db.execute(
        delete(BusinessUser).where(
            BusinessUser.user_id == staff_id,
            BusinessUser.business_id.in_(list(owner_businesses.keys())),
            BusinessUser.role == BusinessRole.EMPLOYEE,
        )
    )
    await db.flush()

    remaining = (
        await db.execute(select(BusinessUser).where(BusinessUser.user_id == staff_id))
    ).scalars().all()
    if not remaining:
        await db.execute(delete(StaffConfig).where(StaffConfig.user_id == staff_id))
        staff_user = await db.get(User, staff_id)
        if staff_user:
            await db.delete(staff_user)

    await db.commit()
    return {"status": "ok", "message": "Encargado eliminado correctamente"}
