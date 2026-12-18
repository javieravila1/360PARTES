import uuid
from sqlalchemy import String, Integer, Boolean, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class DocumentSequence(BaseModel):
    """Consecutivo atómico por sede y tipo de documento (SALE, CREDIT_NOTE, DEBIT_NOTE, PURCHASE, SUPPORT_DOC)."""

    __tablename__ = "document_sequences"
    __table_args__ = (
        UniqueConstraint("business_id", "doc_type", name="uq_doc_seq_business_type"),
    )

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    doc_type: Mapped[str] = mapped_column(String(30), default="SALE", index=True)
    prefix: Mapped[str] = mapped_column(String(20), default="FAC-")
    current_number: Mapped[int] = mapped_column(Integer, default=0)
    range_from: Mapped[int | None] = mapped_column(Integer, nullable=True)
    range_to: Mapped[int | None] = mapped_column(Integer, nullable=True)
    padding: Mapped[int] = mapped_column(Integer, default=5)
    resolution_number: Mapped[str | None] = mapped_column(String(80), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
