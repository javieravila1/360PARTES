import uuid
from sqlalchemy import ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.infrastructure.database.models.base import BaseModel


class StaffConfig(BaseModel):
    """
    Parametrización individual de módulos y permisos para cada Encargado (EMPLOYEE).
    Siempre se evalúa como intersección con la configuración del Dueño (el encargado
    nunca puede superar los permisos ni módulos habilitados de su dueño).
    """

    __tablename__ = "staff_configs"

    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        index=True,
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )
    role_template_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("custom_role_templates.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    enabled_modules: Mapped[dict] = mapped_column(JSONB, default=dict)
    permissions_matrix: Mapped[dict] = mapped_column(JSONB, default=dict)

    user: Mapped["User"] = relationship(foreign_keys=[user_id])
    owner: Mapped["User"] = relationship(foreign_keys=[owner_id])
