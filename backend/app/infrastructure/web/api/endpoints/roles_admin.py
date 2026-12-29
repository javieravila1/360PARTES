"""
Módulo administrativo de Roles y Permisos Globales (SuperAdmin).
Permite crear, modificar, eliminar y asignar roles/perfiles de permisos a Dueños (Tenants).
"""

import re
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    merge_modules,
    merge_permissions,
)
from app.infrastructure.database.models.saas_platform import GlobalRoleTemplate
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.web.api.deps import require_superadmin

router = APIRouter()


class GlobalRolePayload(BaseModel):
    code: Optional[str] = Field(default=None, max_length=60)
    name: str = Field(..., min_length=2, max_length=120)
    description: Optional[str] = Field(default=None, max_length=400)
    target_scope: str = Field(default="OWNER")  # OWNER | STAFF_BASE
    enabled_modules: dict[str, bool] = {}
    permissions_matrix: dict[str, dict[str, bool]] = {}
    is_active: bool = True
    sync_assigned_owners: bool = True


class GlobalRoleAssignPayload(BaseModel):
    owner_ids: List[uuid.UUID] = []
    replace_existing: bool = True


def _slugify_role_code(raw: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9]+", "_", raw.strip().upper()).strip("_")
    return (cleaned or "ROLE")[:60]


def _serialize_role(role: GlobalRoleTemplate, assigned_ids: list[str]) -> dict:
    return {
        "id": str(role.id),
        "code": role.code,
        "name": role.name,
        "description": role.description,
        "target_scope": role.target_scope or "OWNER",
        "enabled_modules": merge_modules(role.enabled_modules),
        "permissions_matrix": merge_permissions(role.permissions_matrix),
        "is_system": bool(role.is_system),
        "is_active": bool(role.is_active),
        "assigned_owner_ids": assigned_ids,
        "assigned_count": len(assigned_ids),
        "created_at": role.created_at.isoformat() if role.created_at else None,
        "updated_at": role.updated_at.isoformat() if role.updated_at else None,
    }


async def _ensure_default_global_roles(db: AsyncSession) -> None:
    existing = (await db.execute(select(GlobalRoleTemplate.id).limit(1))).scalar_one_or_none()
    if existing:
        return

    all_mods_true = {m["key"]: True for m in MODULES_CATALOG}
    core_mods = merge_modules(None)
    pro_mods = {
        **core_mods,
        "online_payments": True,
        "electronic_invoicing": True,
        "accounting_bridge": True,
        "commercial_docs": True,
        "geo_maps": True,
        "bi_builder": True,
    }
    full_perms = merge_permissions(None)

    defaults = [
        GlobalRoleTemplate(
            code="OWNER_COMERCIAL",
            name="Dueño Comercial Base",
            description="Acceso operativo completo a POS, inventario multi-sede, compras, cartera, clientes y respaldos propios.",
            target_scope="OWNER",
            enabled_modules=core_mods,
            permissions_matrix=full_perms,
            is_system=False,
            is_active=True,
        ),
        GlobalRoleTemplate(
            code="OWNER_PRO_DIAN",
            name="Dueño Pro (DIAN + BI + Cotizaciones)",
            description="Incluye operación comercial completa más facturación electrónica DIAN, cotizaciones Kanban, pagos online, mapa y BI.",
            target_scope="OWNER",
            enabled_modules=pro_mods,
            permissions_matrix=full_perms,
            is_system=False,
            is_active=True,
        ),
        GlobalRoleTemplate(
            code="OWNER_ENTERPRISE_FULL",
            name="Dueño Empresarial Full",
            description="Todos los módulos y permisos del sistema habilitados, incluido Portal B2B y Copiloto IA.",
            target_scope="OWNER",
            enabled_modules=all_mods_true,
            permissions_matrix=full_perms,
            is_system=False,
            is_active=True,
        ),
    ]
    db.add_all(defaults)
    await db.commit()


@router.get("/")
async def list_global_roles(
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    await _ensure_default_global_roles(db)

    roles = (
        await db.execute(select(GlobalRoleTemplate).order_by(GlobalRoleTemplate.name.asc()))
    ).scalars().all()

    tc_rows = (
        await db.execute(
            select(TenantConfig.owner_id, TenantConfig.global_role_id).where(
                TenantConfig.global_role_id.is_not(None)
            )
        )
    ).all()

    assigned_by_role: dict[uuid.UUID, list[str]] = {}
    for owner_id, role_id in tc_rows:
        if role_id:
            assigned_by_role.setdefault(role_id, []).append(str(owner_id))

    return {
        "schema": {
            "modules": MODULES_CATALOG,
            "permissions": PERMISSIONS_CATALOG,
        },
        "roles": [
            _serialize_role(r, assigned_by_role.get(r.id, []))
            for r in roles
        ],
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_global_role(
    payload: GlobalRolePayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    code = _slugify_role_code(payload.code or payload.name)
    dup = (
        await db.execute(select(GlobalRoleTemplate).where(GlobalRoleTemplate.code == code))
    ).scalar_one_or_none()
    if dup:
        raise HTTPException(
            status_code=400,
            detail=f"Ya existe un rol global con el código '{code}'",
        )

    scope = (payload.target_scope or "OWNER").strip().upper()
    if scope not in ("OWNER", "STAFF_BASE"):
        scope = "OWNER"

    role = GlobalRoleTemplate(
        code=code,
        name=payload.name.strip(),
        description=payload.description.strip() if payload.description else None,
        target_scope=scope,
        enabled_modules=merge_modules(payload.enabled_modules),
        permissions_matrix=merge_permissions(payload.permissions_matrix),
        is_system=False,
        is_active=bool(payload.is_active),
    )
    db.add(role)
    await db.commit()
    await db.refresh(role)
    return _serialize_role(role, [])


@router.put("/{role_id}")
async def update_global_role(
    role_id: uuid.UUID,
    payload: GlobalRolePayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    role = await db.get(GlobalRoleTemplate, role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Rol global no encontrado")

    new_code = _slugify_role_code(payload.code or role.code or payload.name)
    if new_code != role.code:
        dup = (
            await db.execute(
                select(GlobalRoleTemplate).where(
                    GlobalRoleTemplate.code == new_code,
                    GlobalRoleTemplate.id != role_id,
                )
            )
        ).scalar_one_or_none()
        if dup:
            raise HTTPException(
                status_code=400,
                detail=f"Ya existe otro rol global con el código '{new_code}'",
            )
        role.code = new_code

    scope = (payload.target_scope or role.target_scope or "OWNER").strip().upper()
    if scope not in ("OWNER", "STAFF_BASE"):
        scope = "OWNER"

    clean_mods = merge_modules(payload.enabled_modules)
    clean_perms = merge_permissions(payload.permissions_matrix)

    role.name = payload.name.strip()
    role.description = payload.description.strip() if payload.description else None
    role.target_scope = scope
    role.enabled_modules = clean_mods
    role.permissions_matrix = clean_perms
    role.is_active = bool(payload.is_active)

    assigned_tcs = (
        await db.execute(select(TenantConfig).where(TenantConfig.global_role_id == role.id))
    ).scalars().all()

    synced_count = 0
    if payload.sync_assigned_owners and assigned_tcs:
        for tc in assigned_tcs:
            tc.enabled_modules = dict(clean_mods)
            tc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}
            synced_count += 1

    await db.commit()
    await db.refresh(role)
    assigned_ids = [str(tc.owner_id) for tc in assigned_tcs]
    result = _serialize_role(role, assigned_ids)
    result["synced_owners_count"] = synced_count
    return result


@router.delete("/{role_id}")
async def delete_global_role(
    role_id: uuid.UUID,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    role = await db.get(GlobalRoleTemplate, role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Rol global no encontrado")

    # Desvincular dueños asignados sin quitarles los permisos actuales
    assigned_tcs = (
        await db.execute(select(TenantConfig).where(TenantConfig.global_role_id == role.id))
    ).scalars().all()
    for tc in assigned_tcs:
        tc.global_role_id = None

    await db.delete(role)
    await db.commit()
    return {"status": "ok", "detached_owners": len(assigned_tcs)}


@router.post("/{role_id}/assign")
async def assign_global_role_to_owners(
    role_id: uuid.UUID,
    payload: GlobalRoleAssignPayload,
    _admin: User = Depends(require_superadmin),
    db: AsyncSession = Depends(get_db),
):
    role = await db.get(GlobalRoleTemplate, role_id)
    if not role:
        raise HTTPException(status_code=404, detail="Rol global no encontrado")

    clean_mods = merge_modules(role.enabled_modules)
    clean_perms = merge_permissions(role.permissions_matrix)
    target_owner_ids = list(dict.fromkeys(payload.owner_ids or []))

    # Validar que los IDs correspondan a usuarios válidos no-superadmin
    valid_owner_ids: set[uuid.UUID] = set()
    if target_owner_ids:
        users = (
            await db.execute(
                select(User).where(
                    User.id.in_(target_owner_ids),
                    User.global_role != UserRoleGlobal.SUPERADMIN,
                )
            )
        ).scalars().all()
        valid_owner_ids = {u.id for u in users}

    existing_assigned = (
        await db.execute(select(TenantConfig).where(TenantConfig.global_role_id == role.id))
    ).scalars().all()

    if payload.replace_existing:
        for tc in existing_assigned:
            if tc.owner_id not in valid_owner_ids:
                tc.global_role_id = None

    if valid_owner_ids:
        target_tcs = (
            await db.execute(select(TenantConfig).where(TenantConfig.owner_id.in_(list(valid_owner_ids))))
        ).scalars().all()
        tc_by_owner = {tc.owner_id: tc for tc in target_tcs}
        for oid in valid_owner_ids:
            tc = tc_by_owner.get(oid)
            if not tc:
                tc = TenantConfig(owner_id=oid)
                db.add(tc)
            tc.global_role_id = role.id
            tc.enabled_modules = dict(clean_mods)
            tc.permissions_matrix = {rk: dict(rv) for rk, rv in clean_perms.items()}

    await db.commit()

    final_tcs = (
        await db.execute(select(TenantConfig.owner_id).where(TenantConfig.global_role_id == role.id))
    ).scalars().all()
    final_ids = [str(oid) for oid in final_tcs]
    return {
        "status": "ok",
        "role_id": str(role.id),
        "assigned_owner_ids": final_ids,
        "assigned_count": len(final_ids),
    }
