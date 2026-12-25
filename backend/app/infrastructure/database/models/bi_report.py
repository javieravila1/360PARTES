import uuid
from sqlalchemy import String, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class SavedBiReport(BaseModel):
    """Reporte BI personalizado guardado por el dueño (gráfica + tabla cruzada)."""

    __tablename__ = "saved_bi_reports"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    name: Mapped[str] = mapped_column(String(140))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    data_source: Mapped[str] = mapped_column(String(32), default="sales")  # sales | products | expenses | customers
    group_by: Mapped[str] = mapped_column(String(40), default="payment_method")
    metric: Mapped[str] = mapped_column(String(40), default="sum_total")
    chart_type: Mapped[str] = mapped_column(String(20), default="bar")  # bar | line | pie | table
    date_range: Mapped[str] = mapped_column(String(20), default="30d")  # 7d | 30d | 90d | year | all
    filters: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
