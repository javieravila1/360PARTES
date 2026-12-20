import enum
from datetime import datetime
from sqlalchemy import String, Boolean, Enum, DateTime
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List
from app.infrastructure.database.models.base import BaseModel

class UserRoleGlobal(str, enum.Enum):
    SUPERADMIN = "SUPERADMIN"
    USER = "USER"

class User(BaseModel):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String, unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String)
    first_name: Mapped[str] = mapped_column(String)
    last_name: Mapped[str] = mapped_column(String)
    phone: Mapped[str | None] = mapped_column(String, nullable=True)
    profile_picture: Mapped[str | None] = mapped_column(String, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    global_role: Mapped[UserRoleGlobal] = mapped_column(Enum(UserRoleGlobal), default=UserRoleGlobal.USER)
    
    reset_password_pin: Mapped[str | None] = mapped_column(String, nullable=True)
    reset_password_expires: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ui_preferences: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    must_change_password: Mapped[bool] = mapped_column(Boolean, default=False)
    privacy_policy_accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    privacy_policy_version: Mapped[str | None] = mapped_column(String(32), nullable=True)

    business_users: Mapped[List["BusinessUser"]] = relationship(back_populates="user", cascade="all, delete-orphan")

