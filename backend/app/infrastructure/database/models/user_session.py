from datetime import datetime
import uuid
from sqlalchemy import String, Boolean, ForeignKey, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.infrastructure.database.models.base import BaseModel


class UserSession(BaseModel):
    """Sesiones activas por dispositivo (Web y App Móvil) con geolocalización precisa (Ciudad y Departamento)."""

    __tablename__ = "user_sessions"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    device_type: Mapped[str] = mapped_column(String(20), default="WEB", index=True)  # WEB | MOBILE
    device_name: Mapped[str] = mapped_column(String(120), default="Navegador web")
    browser: Mapped[str | None] = mapped_column(String(100), nullable=True)
    os_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    user_agent: Mapped[str | None] = mapped_column(Text, nullable=True)

    ip_address: Mapped[str | None] = mapped_column(String(80), nullable=True, index=True)
    city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    region: Mapped[str | None] = mapped_column(String(120), nullable=True)  # Departamento / Estado
    country: Mapped[str | None] = mapped_column(String(80), nullable=True)
    isp: Mapped[str | None] = mapped_column(String(160), nullable=True)

    risk_level: Mapped[str] = mapped_column(String(20), default="low")  # low | medium | high
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship()
