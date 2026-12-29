from datetime import datetime
import uuid
from sqlalchemy import String, ForeignKey, Integer, DateTime
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.infrastructure.database.models.base import BaseModel


class TenantConfig(BaseModel):
    __tablename__ = "tenant_configs"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        index=True,
    )

    # Personalización visual (White-Label completo) e industria
    brand_name: Mapped[str] = mapped_column(String, default="360PARTES")
    brand_subtitle: Mapped[str] = mapped_column(String, default="Gestión comercial")
    logo_url: Mapped[str | None] = mapped_column(String, nullable=True)
    primary_color: Mapped[str] = mapped_column(String, default="#0F4C81")
    accent_color: Mapped[str] = mapped_column(String, default="#D97706")
    background_color: Mapped[str] = mapped_column(String, default="#F4F5F7")
    surface_color: Mapped[str] = mapped_column(String, default="#FFFFFF")
    sidebar_color: Mapped[str] = mapped_column(String, default="#111827")
    text_color: Mapped[str] = mapped_column(String, default="#0F172A")
    dark_background_color: Mapped[str] = mapped_column(String, default="#0B0F17")
    dark_surface_color: Mapped[str] = mapped_column(String, default="#131A26")
    dark_text_color: Mapped[str] = mapped_column(String, default="#F1F5F9")
    contrast_level: Mapped[str] = mapped_column(String, default="standard")  # soft | standard | high
    font_scale: Mapped[str] = mapped_column(String, default="md")  # sm | md | lg | xl
    font_family: Mapped[str] = mapped_column(String, default="albert")  # albert | inter | jakarta | dm | ibm | outfit | space | lora
    sidebar_icon_style: Mapped[str] = mapped_column(String, default="filled")  # minimal | filled | badges | stickers
    sidebar_icon_size: Mapped[str] = mapped_column(String, default="md")  # sm | md | lg | xl
    ui_density: Mapped[str] = mapped_column(String, default="standard")  # compact | standard | comfortable
    border_radius: Mapped[str] = mapped_column(String, default="md")  # sharp | md | rounded
    theme_mode: Mapped[str] = mapped_column(String, default="system")  # system | light | dark
    dashboard_widgets: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)

    industry_type: Mapped[str] = mapped_column(String, default="REPUESTOS")
    item_label_singular: Mapped[str] = mapped_column(String, default="Producto")
    item_label_plural: Mapped[str] = mapped_column(String, default="Productos")
    business_label_singular: Mapped[str] = mapped_column(String, default="Negocio")
    business_label_plural: Mapped[str] = mapped_column(String, default="Negocios")

    # Matriz de habilitación de módulos (Feature Flags / Entitlements)
    enabled_modules: Mapped[dict] = mapped_column(JSONB, default=dict)

    # Matriz de permisos granular (Recurso -> Acción -> bool)
    permissions_matrix: Mapped[dict] = mapped_column(JSONB, default=dict)

    # Límites opcionales de plan (None o 0 = ilimitado)
    max_businesses: Mapped[int | None] = mapped_column(Integer, nullable=True)
    max_staff: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Identificador público White-Label (slug de login/checkout) y Plan SaaS / Modelo Comercial
    slug: Mapped[str | None] = mapped_column(String, unique=True, index=True, nullable=True)
    plan_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("saas_plans.id", ondelete="SET NULL"), nullable=True)
    global_role_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("global_role_templates.id", ondelete="SET NULL"), nullable=True, index=True)
    billing_model: Mapped[str] = mapped_column(String, default="SAAS_SUBSCRIPTION")  # LIFETIME_CORE | SAAS_SUBSCRIPTION
    billing_cycle: Mapped[str] = mapped_column(String, default="MONTHLY")  # MONTHLY | ANNUAL
    plan_status: Mapped[str] = mapped_column(String, default="active")  # active | trial | grace | suspended
    plan_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    plan_grace_days: Mapped[int] = mapped_column(Integer, default=5)
    plan_monthly_price: Mapped[int] = mapped_column(Integer, default=0)
    # Suscripción independiente de módulos Add-on (usada especialmente por clientes LIFETIME_CORE)
    addons_status: Mapped[str] = mapped_column(String, default="inactive")  # inactive | trial | active | grace | suspended
    addons_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    addons_monthly_price: Mapped[int] = mapped_column(Integer, default=0)
    billing_payment_url: Mapped[str | None] = mapped_column(String, nullable=True)
    billing_notes: Mapped[str | None] = mapped_column(String, nullable=True)

    # Parametrización operativa, fiscal, catálogos, multi-industria, alertas e IA
    login_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    employee_permissions_policy: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    localization_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    tax_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    receipt_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    inventory_rules: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    catalogs_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    custom_fields_schema: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    customer_custom_fields_schema: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    sale_custom_fields_schema: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    barcode_label_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    price_lists_config: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    public_catalog_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    workspace_customization: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    automations_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    smtp_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    pipeline_stages_config: Mapped[list | None] = mapped_column(JSONB, default=list, nullable=True)
    pos_ui_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    loyalty_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    notifications_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    ai_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    maps_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    ai_custom_api_key_encrypted: Mapped[str | None] = mapped_column(String, nullable=True)
    maps_api_key_encrypted: Mapped[str | None] = mapped_column(String, nullable=True)

    # Suscripción mensual del Copiloto IA (Groq)
    ai_subscription_status: Mapped[str] = mapped_column(String, default="inactive")  # inactive | trial | active | expired
    ai_subscription_expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    ai_monthly_message_limit: Mapped[int | None] = mapped_column(Integer, default=500, nullable=True)
    ai_messages_used_this_month: Mapped[int] = mapped_column(Integer, default=0)
    ai_usage_month: Mapped[str | None] = mapped_column(String, nullable=True)  # YYYY-MM

    owner: Mapped["User"] = relationship()
