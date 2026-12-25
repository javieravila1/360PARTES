import uuid
from sqlalchemy import String, Boolean, ForeignKey, Numeric, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.infrastructure.database.models.base import BaseModel

class Customer(BaseModel):
    __tablename__ = "customers"

    business_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String, index=True)
    document_type: Mapped[str | None] = mapped_column(String, nullable=True)  # CC | NIT | CE | PP
    document_id: Mapped[str | None] = mapped_column(String, nullable=True, index=True)
    dv: Mapped[str | None] = mapped_column(String(4), nullable=True)
    person_type: Mapped[str | None] = mapped_column(String(20), nullable=True)  # NATURAL | JURIDICA
    tax_regime: Mapped[str | None] = mapped_column(String(40), nullable=True)
    fiscal_responsibilities: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    phone: Mapped[str | None] = mapped_column(String, nullable=True)
    whatsapp: Mapped[str | None] = mapped_column(String, nullable=True)
    email: Mapped[str | None] = mapped_column(String, nullable=True)
    address: Mapped[str | None] = mapped_column(String, nullable=True)
    city: Mapped[str | None] = mapped_column(String, nullable=True)
    country_iso2: Mapped[str | None] = mapped_column(String(4), default="CO", nullable=True)
    city_dane_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    latitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    credit_limit: Mapped[float | None] = mapped_column(Numeric(14, 2), nullable=True)
    price_list_id: Mapped[str | None] = mapped_column(String(80), nullable=True)
    loyalty_points: Mapped[int] = mapped_column(Integer, default=0)
    custom_attributes: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    notes: Mapped[str | None] = mapped_column(String, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    business: Mapped["Business"] = relationship()

class Supplier(BaseModel):
    __tablename__ = "suppliers"

    business_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True)
    company_name: Mapped[str] = mapped_column(String, index=True)
    document_type: Mapped[str | None] = mapped_column(String, nullable=True)
    document_id: Mapped[str | None] = mapped_column(String, nullable=True, index=True)
    dv: Mapped[str | None] = mapped_column(String(4), nullable=True)
    person_type: Mapped[str | None] = mapped_column(String(20), nullable=True)
    tax_regime: Mapped[str | None] = mapped_column(String(40), nullable=True)
    contact_person: Mapped[str | None] = mapped_column(String, nullable=True)
    phone: Mapped[str | None] = mapped_column(String, nullable=True)
    whatsapp: Mapped[str | None] = mapped_column(String, nullable=True)
    email: Mapped[str | None] = mapped_column(String, nullable=True)
    address: Mapped[str | None] = mapped_column(String, nullable=True)
    city: Mapped[str | None] = mapped_column(String, nullable=True)
    country_iso2: Mapped[str | None] = mapped_column(String(4), default="CO", nullable=True)
    city_dane_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    latitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    notes: Mapped[str | None] = mapped_column(String, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    business: Mapped["Business"] = relationship()

