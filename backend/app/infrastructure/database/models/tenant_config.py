import uuid
from sqlalchemy import String, ForeignKey, Integer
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

    # Personalización visual (White-Label) e industria
    brand_name: Mapped[str] = mapped_column(String, default="360PARTES")
    brand_subtitle: Mapped[str] = mapped_column(String, default="Gestión comercial")
    logo_url: Mapped[str | None] = mapped_column(String, nullable=True)
    primary_color: Mapped[str] = mapped_column(String, default="#4F46E5")
    accent_color: Mapped[str] = mapped_column(String, default="#10B981")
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

    owner: Mapped["User"] = relationship()
