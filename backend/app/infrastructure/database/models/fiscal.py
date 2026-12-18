from datetime import datetime, date
import uuid
from sqlalchemy import String, Integer, Boolean, ForeignKey, DateTime, Date, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class FiscalConfig(BaseModel):
    """Configuración fiscal y de facturación electrónica por sede (DIAN Directo UBL 2.1 o Factus API)."""

    __tablename__ = "fiscal_configs"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), unique=True, index=True
    )
    country_iso2: Mapped[str] = mapped_column(String(2), default="CO")
    provider_mode: Mapped[str] = mapped_column(String(24), default="NONE")  # NONE | DIAN_DIRECT | FACTUS | SAT_PAC | SUNAT
    environment: Mapped[str] = mapped_column(String(20), default="SANDBOX")  # SANDBOX | PRODUCTION

    # Datos del emisor / contribuyente
    nit: Mapped[str | None] = mapped_column(String(32), nullable=True)
    dv: Mapped[str | None] = mapped_column(String(4), nullable=True)
    business_legal_name: Mapped[str | None] = mapped_column(String(200), nullable=True)
    tax_regime: Mapped[str | None] = mapped_column(String(40), default="RESPONSABLE_IVA", nullable=True)
    fiscal_responsibilities: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    municipality_dane_code: Mapped[str | None] = mapped_column(String(20), nullable=True)
    factus_municipality_id: Mapped[int | None] = mapped_column(Integer, nullable=True)
    fiscal_email: Mapped[str | None] = mapped_column(String(160), nullable=True)

    # Credenciales DIAN Directo (Anexo Técnico 1.9 / UBL 2.1 + XAdES-BES)
    software_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    software_pin_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    test_set_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    certificate_p12_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    certificate_password_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    certificate_filename: Mapped[str | None] = mapped_column(String(160), nullable=True)

    # Credenciales Factus API Colombia (OAuth2 Sandbox / Producción)
    factus_client_id_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_client_secret_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_username_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_password_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_access_token_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_refresh_token_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    factus_token_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    auto_emit_on_sale: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class FiscalResolution(BaseModel):
    """Resolución / rango de numeración autorizado por la DIAN o sincronizado desde Factus."""

    __tablename__ = "fiscal_resolutions"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    doc_type: Mapped[str] = mapped_column(String(24), default="INVOICE", index=True)  # INVOICE | CREDIT_NOTE | DEBIT_NOTE | SUPPORT_DOC
    external_range_id: Mapped[int | None] = mapped_column(Integer, nullable=True)  # numbering_range_id en Factus
    resolution_number: Mapped[str] = mapped_column(String(80))
    prefix: Mapped[str] = mapped_column(String(20))
    range_from: Mapped[int] = mapped_column(Integer, default=1)
    range_to: Mapped[int] = mapped_column(Integer, default=5000)
    current_number: Mapped[int] = mapped_column(Integer, default=0)
    valid_from: Mapped[date | None] = mapped_column(Date, nullable=True)
    valid_to: Mapped[date | None] = mapped_column(Date, nullable=True)
    technical_key_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class ElectronicDocument(BaseModel):
    """Documento electrónico emitido ante DIAN Directo o Factus (Factura, Nota Crédito, Nota Débito, Doc. Soporte)."""

    __tablename__ = "electronic_documents"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    sale_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("sales.id", ondelete="SET NULL"), nullable=True, index=True
    )
    purchase_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("purchases.id", ondelete="SET NULL"), nullable=True, index=True
    )
    provider_mode: Mapped[str] = mapped_column(String(24), default="DIAN_DIRECT")
    external_id: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    doc_type: Mapped[str] = mapped_column(String(24), default="INVOICE", index=True)
    full_number: Mapped[str] = mapped_column(String(40), index=True)
    cufe: Mapped[str | None] = mapped_column(String(128), nullable=True, index=True)
    qr_content: Mapped[str | None] = mapped_column(Text, nullable=True)
    xml_content: Mapped[str | None] = mapped_column(Text, nullable=True)
    xml_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    pdf_path: Mapped[str | None] = mapped_column(String(255), nullable=True)
    pdf_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(24), default="QUEUED", index=True)  # QUEUED | SENT | ACCEPTED | REJECTED | CONTINGENCY
    government_response: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0)
    emitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
