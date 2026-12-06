from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import timedelta

from app.core.database import get_db
from app.core.security import verify_password, create_access_token, get_password_hash
from app.core.config import settings
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
from app.core.permissions import get_effective_tenant_config
from app.application.dtos.user import UserCreate, UserResponse
import random
import string
from datetime import datetime, timezone, timedelta
from app.core.email import send_reset_pin_email
from app.application.dtos.auth import Token, PasswordChange, EmailChange, ForgotPassword, ResetPassword
from app.infrastructure.web.api.deps import get_current_user, is_user_staff_only

router = APIRouter()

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
        secure=False, # should be True in production with HTTPS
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
    staff_only = await is_user_staff_only(db, current_user.id)
    unique_roles = sorted({r.value if hasattr(r, "value") else str(r) for r in active_roles})
    tenant_config = await get_effective_tenant_config(db, current_user)

    return {
        "id": str(current_user.id),
        "email": current_user.email,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "phone": current_user.phone,
        "is_active": current_user.is_active,
        "global_role": current_user.global_role.value if hasattr(current_user.global_role, "value") else str(current_user.global_role),
        "is_superadmin": False,
        "is_staff_only": staff_only,
        "can_manage_businesses": not staff_only,
        "roles": unique_roles,
        "businesses_count": len(active_roles),
        "tenant_config": tenant_config,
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
        
    # Verificar expiración
    if not user.reset_password_expires or user.reset_password_expires < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="El PIN ha expirado")
        
    user.hashed_password = get_password_hash(data.new_password)
    user.reset_password_pin = None
    user.reset_password_expires = None
    
    db.add(user)
    await db.commit()
    
    return {"message": "Contraseña restablecida exitosamente"}

