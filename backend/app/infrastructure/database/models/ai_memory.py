import uuid
from sqlalchemy import String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class AIMemory(BaseModel):
    """
    Memoria persistente del Copiloto IA por dueño (y opcionalmente por negocio).
    Permite que el asistente aprenda reglas de negocio, márgenes objetivo,
    proveedores clave, hábitos operativos y preferencias del dueño entre sesiones.
    """

    __tablename__ = "ai_memories"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )
    business_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("businesses.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    category: Mapped[str] = mapped_column(String(40), default="business_context", index=True)
    fact: Mapped[str] = mapped_column(Text, nullable=False)
    source: Mapped[str] = mapped_column(String(30), default="auto_learned")
