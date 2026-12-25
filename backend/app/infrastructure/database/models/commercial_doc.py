from datetime import date
import uuid
from sqlalchemy import String, Integer, ForeignKey, Numeric, Date, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class CommercialDocument(BaseModel):
    """
    Documentos comerciales con pipeline personalizable:
    - QUOTE: Cotización con vigencia y conversión en 1 clic a venta
    - WORK_ORDER: Orden de servicio / taller con flujo de estados Kanban
    - DELIVERY_NOTE: Remisión de entrega (sin precios) con firma de recibido
    - WARRANTY: Certificado de garantía comercial
    """

    __tablename__ = "commercial_documents"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    created_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    customer_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("customers.id", ondelete="SET NULL"), nullable=True, index=True
    )

    doc_type: Mapped[str] = mapped_column(String(24), default="QUOTE", index=True)  # QUOTE | WORK_ORDER | DELIVERY_NOTE | WARRANTY
    doc_number: Mapped[str] = mapped_column(String(40), index=True)
    status: Mapped[str] = mapped_column(String(40), default="DRAFT", index=True)

    customer_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    customer_phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    customer_document: Mapped[str | None] = mapped_column(String(40), nullable=True)

    items: Mapped[list] = mapped_column(JSONB, default=list)
    subtotal: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    discount: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    tax: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    total: Mapped[float] = mapped_column(Numeric(12, 2), default=0)

    valid_until: Mapped[date | None] = mapped_column(Date, nullable=True)
    warranty_days: Mapped[int | None] = mapped_column(Integer, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    terms_and_conditions: Mapped[str | None] = mapped_column(Text, nullable=True)
    custom_attributes: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)

    converted_sale_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sales.id", ondelete="SET NULL"), nullable=True
    )
