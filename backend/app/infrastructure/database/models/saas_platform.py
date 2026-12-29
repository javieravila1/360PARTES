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


class GlobalRoleTemplate(BaseModel):
    """Roles y perfiles globales de permisos administrados por el SuperAdmin para asignar a dueños."""

    __tablename__ = "global_role_templates"

    code: Mapped[str] = mapped_column(String(60), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(120))
    description: Mapped[str | None] = mapped_column(String(400), nullable=True)
    target_scope: Mapped[str] = mapped_column(String(24), default="OWNER", index=True)  # OWNER | STAFF_BASE
    enabled_modules: Mapped[dict] = mapped_column(JSONB, default=dict)
    permissions_matrix: Mapped[dict] = mapped_column(JSONB, default=dict)
    is_system: Mapped[bool] = mapped_column(Boolean, default=False)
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


class SaasSignupIntent(BaseModel):
    """
    Intención de registro autoservicio pendiente de pago en Wompi.
    La cuenta Owner, TenantConfig y credenciales solo se crean y envían cuando Wompi aprueba el pago.
    """

    __tablename__ = "saas_signup_intents"

    reference: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    status: Mapped[str] = mapped_column(String(24), default="PENDING_PAYMENT", index=True)  # PENDING_PAYMENT | COMPLETED | EXPIRED

    plan_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("saas_plans.id", ondelete="SET NULL"), nullable=True
    )
    plan_code: Mapped[str] = mapped_column(String(40))
    plan_name: Mapped[str] = mapped_column(String(120))
    billing_cycle: Mapped[str] = mapped_column(String(16), default="MONTHLY")  # MONTHLY | ANNUAL
    expected_amount_cop: Mapped[int] = mapped_column(Integer, default=0)

    first_name: Mapped[str] = mapped_column(String(80))
    last_name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(180), index=True)
    phone: Mapped[str] = mapped_column(String(40))
    brand_name: Mapped[str] = mapped_column(String(120))
    initial_business_name: Mapped[str] = mapped_column(String(120))
    slug: Mapped[str] = mapped_column(String(60), index=True)
    industry_type: Mapped[str] = mapped_column(String(40), default="REPUESTOS")
    currency: Mapped[str] = mapped_column(String(8), default="COP")
    city: Mapped[str | None] = mapped_column(String(100), nullable=True)
    primary_color: Mapped[str] = mapped_column(String(20), default="#1D4ED8")
    branding_customization: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)

    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    owner_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    wompi_tx_id: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    email_sent: Mapped[bool] = mapped_column(Boolean, default=False)
