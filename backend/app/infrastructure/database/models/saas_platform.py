from datetime import datetime
import uuid
from sqlalchemy import String, Integer, Boolean, Numeric, ForeignKey, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class SaasPlan(BaseModel):
    """Catálogo reutilizable de planes SaaS administrado por el SuperAdmin."""

    __tablename__ = "saas_plans"

    code: Mapped[str] = mapped_column(String(40), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    monthly_price: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    currency: Mapped[str] = mapped_column(String(8), default="COP")
    max_businesses: Mapped[int | None] = mapped_column(Integer, nullable=True)
    max_staff: Mapped[int | None] = mapped_column(Integer, nullable=True)
    max_products: Mapped[int | None] = mapped_column(Integer, nullable=True)
    max_storage_mb: Mapped[int | None] = mapped_column(Integer, nullable=True)
    ai_monthly_limit: Mapped[int | None] = mapped_column(Integer, default=0, nullable=True)
    payment_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    enabled_modules: Mapped[dict] = mapped_column(JSONB, default=dict)
    permissions_matrix: Mapped[dict] = mapped_column(JSONB, default=dict)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class CustomRoleTemplate(BaseModel):
    """Plantillas de rol creadas por cada dueño para asignarlas a múltiples encargados."""

    __tablename__ = "custom_role_templates"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(String(255), nullable=True)
    enabled_modules: Mapped[dict] = mapped_column(JSONB, default=dict)
    permissions_matrix: Mapped[dict] = mapped_column(JSONB, default=dict)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class Notification(BaseModel):
    """Centro de notificaciones y alertas en tiempo real por usuario/sede."""

    __tablename__ = "notifications"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    business_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=True, index=True
    )
    category: Mapped[str] = mapped_column(String(40), default="SYSTEM", index=True)  # STOCK | PAYMENT | FISCAL | DEBT | SALE | SYSTEM
    severity: Mapped[str] = mapped_column(String(20), default="info")  # info | success | warning | error
    title: Mapped[str] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    link_url: Mapped[str | None] = mapped_column(String(255), nullable=True)
    payload: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class SaasBillingEvent(BaseModel):
    """Registro auditable e idempotente de pagos y renovaciones SaaS (Wompi Webhook y manuales)."""

    __tablename__ = "saas_billing_events"

    owner_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    provider: Mapped[str] = mapped_column(String(30), default="WOMPI", index=True)  # WOMPI | MANUAL
    external_tx_id: Mapped[str | None] = mapped_column(String(120), unique=True, nullable=True, index=True)
    reference: Mapped[str | None] = mapped_column(String(160), nullable=True, index=True)
    payer_email: Mapped[str | None] = mapped_column(String(180), nullable=True, index=True)
    scope: Mapped[str] = mapped_column(String(20), default="CORE")  # CORE | ADDONS
    days_added: Mapped[int] = mapped_column(Integer, default=30)
    amount_cop: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(30), default="APPLIED", index=True)  # APPLIED | UNMATCHED | IGNORED
    new_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    raw_payload: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)


class ErrorLog(BaseModel):
    """Registro centralizado de errores HTTP 500 de backend y crashes de React en producción."""

    __tablename__ = "error_logs"

    source: Mapped[str] = mapped_column(String(20), default="BACKEND", index=True)  # BACKEND | FRONTEND
    method: Mapped[str | None] = mapped_column(String(12), nullable=True)
    path: Mapped[str | None] = mapped_column(String(300), nullable=True, index=True)
    status_code: Mapped[int] = mapped_column(Integer, default=500)
    error_type: Mapped[str | None] = mapped_column(String(120), nullable=True)
    message: Mapped[str] = mapped_column(Text, default="")
    stack_trace: Mapped[str | None] = mapped_column(Text, nullable=True)
    user_email: Mapped[str | None] = mapped_column(String(180), nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(80), nullable=True)
    is_resolved: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
