from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class SystemSetting(BaseModel):
    """
    Configuraciones globales gestionadas por el SuperAdmin (por ejemplo, API key y modelo de Groq).
    """

    __tablename__ = "system_settings"

    key: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    value: Mapped[str] = mapped_column(Text, default="", nullable=False)
