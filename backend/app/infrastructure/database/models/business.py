from sqlalchemy import String, Boolean, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List
import uuid
from app.infrastructure.database.models.base import BaseModel

class Business(BaseModel):
    __tablename__ = "businesses"

    name: Mapped[str] = mapped_column(String, index=True)
    logo: Mapped[str | None] = mapped_column(String, nullable=True)
    document_id: Mapped[str | None] = mapped_column(String, nullable=True)  # NIT / Cédula
    phone: Mapped[str | None] = mapped_column(String, nullable=True)
    email: Mapped[str | None] = mapped_column(String, nullable=True)
    address: Mapped[str | None] = mapped_column(String, nullable=True)
    city: Mapped[str | None] = mapped_column(String, nullable=True)
    department: Mapped[str | None] = mapped_column(String, nullable=True)
    country: Mapped[str | None] = mapped_column(String, nullable=True)
    description: Mapped[str | None] = mapped_column(String, nullable=True)
    currency: Mapped[str] = mapped_column(String, default="COP")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    # Georreferenciación y overrides operativos por sede
    country_iso2: Mapped[str | None] = mapped_column(String(4), default="CO", nullable=True)
    city_dane_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    postal_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    latitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    formatted_address: Mapped[str | None] = mapped_column(String, nullable=True)
    coverage_radius_km: Mapped[float | None] = mapped_column(Numeric(8, 2), nullable=True)
    opening_hours: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    settings: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)

    users: Mapped[List["BusinessUser"]] = relationship(back_populates="business", cascade="all, delete-orphan")

