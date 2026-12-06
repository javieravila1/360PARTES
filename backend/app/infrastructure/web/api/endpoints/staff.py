from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.core.security import get_password_hash
from app.core.permissions import get_effective_tenant_config
from app.infrastructure.web.api.deps import require_owner_or_admin, require_access
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole

router = APIRouter()


class StaffCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    first_name: str = Field(..., min_length=1)
    last_name: str = Field(..., min_length=1)
    phone: Optional[str] = None
    all_businesses: bool = True
    business_ids: List[uuid.UUID] = []


class StaffUpdate(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None
    new_password: Optional[str] = Field(default=None, min_length=6)
    all_businesses: Optional[bool] = None
    business_ids: Optional[List[uuid.UUID]] = None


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


def _serialize_staff(user: User, assigned_ids: set[uuid.UUID], owner_businesses: dict[uuid.UUID, Business]) -> dict:
    valid_ids = [bid for bid in owner_businesses.keys() if bid in assigned_ids]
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
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


@router.get("/")
async def list_staff(
    current_user: User = Depends(require_owner_or_admin),
    _perm: User = Depends(require_access("staff", "staff", "view")),
    db: AsyncSession = Depends(get_db),
):
    owner_businesses = await _get_owner_active_businesses(db, current_user)
    if not owner_businesses:
        return []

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

    result = [
        _serialize_staff(user, assigned_ids, owner_businesses)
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

    if current_user.global_role != UserRoleGlobal.SUPERADMIN:
        cfg = await get_effective_tenant_config(db, current_user)
        max_staff = cfg.get("max_staff")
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
            if len(existing_emp) >= max_staff:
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

    await db.commit()
    await db.refresh(new_user)

    return _serialize_staff(new_user, target_biz_ids, owner_businesses)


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

    # Verificar que el usuario es EMPLOYEE en al menos uno de los negocios del OWNER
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

    # Asegurar que no sea OWNER/ADMIN en otro lado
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

        # Eliminar enlaces que ya no están
        for link in existing_links:
            if link.business_id not in target_biz_ids:
                await db.delete(link)

        # Agregar nuevos enlaces
        for bid in target_biz_ids - assigned_ids:
            db.add(
                BusinessUser(
                    user_id=staff_id,
                    business_id=bid,
                    role=BusinessRole.EMPLOYEE,
                )
            )
        assigned_ids = target_biz_ids

    await db.commit()
    await db.refresh(staff_user)

    return _serialize_staff(staff_user, assigned_ids, owner_businesses)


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

    # Eliminar los enlaces de este OWNER
    await db.execute(
        delete(BusinessUser).where(
            BusinessUser.user_id == staff_id,
            BusinessUser.business_id.in_(list(owner_businesses.keys())),
            BusinessUser.role == BusinessRole.EMPLOYEE,
        )
    )
    await db.flush()

    # Si ya no tiene otros negocios asignados, eliminar el usuario para liberar el correo
    remaining = (
        await db.execute(select(BusinessUser).where(BusinessUser.user_id == staff_id))
    ).scalars().all()
    if not remaining:
        staff_user = await db.get(User, staff_id)
        if staff_user:
            await db.delete(staff_user)

    await db.commit()
    return {"status": "ok", "message": "Encargado eliminado correctamente"}
