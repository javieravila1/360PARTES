import uuid
from sqlalchemy import String, Boolean, Numeric, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class Country(BaseModel):
    """Catálogo centralizado de países con defaults de divisa, zona horaria, impuestos y autoridad fiscal."""

    __tablename__ = "countries"

    iso2: Mapped[str] = mapped_column(String(2), unique=True, index=True)
    iso3: Mapped[str] = mapped_column(String(3), unique=True)
    name: Mapped[str] = mapped_column(String(100), index=True)
    phone_code: Mapped[str] = mapped_column(String(10), default="+57")
    default_currency: Mapped[str] = mapped_column(String(8), default="COP")
    currency_symbol: Mapped[str] = mapped_column(String(8), default="$")
    default_locale: Mapped[str] = mapped_column(String(16), default="es-CO")
    default_timezone: Mapped[str] = mapped_column(String(64), default="America/Bogota")
    default_tax_name: Mapped[str] = mapped_column(String(24), default="IVA")
    default_tax_rate: Mapped[float] = mapped_column(Numeric(6, 2), default=19.0)
    fiscal_authority: Mapped[str] = mapped_column(String(24), default="NONE")  # DIAN | SAT | SUNAT | SII | NONE
    latitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class GeoRegion(BaseModel):
    """Departamentos / Estados / Provincias vinculados a un país."""

    __tablename__ = "geo_regions"

    country_iso2: Mapped[str] = mapped_column(String(2), ForeignKey("countries.iso2", ondelete="CASCADE"), index=True)
    code: Mapped[str] = mapped_column(String(20), index=True)  # Código DANE / ISO subdivisión
    name: Mapped[str] = mapped_column(String(120), index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class GeoCity(BaseModel):
    """Ciudades / Municipios con código DANE oficial y coordenadas base."""

    __tablename__ = "geo_cities"

    country_iso2: Mapped[str] = mapped_column(String(2), ForeignKey("countries.iso2", ondelete="CASCADE"), index=True)
    region_code: Mapped[str | None] = mapped_column(String(20), nullable=True, index=True)
    region_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    code: Mapped[str] = mapped_column(String(20), index=True)  # Código DANE (ej. 11001 Bogotá, 08001 Barranquilla)
    factus_id: Mapped[int | None] = mapped_column(nullable=True)
    name: Mapped[str] = mapped_column(String(120), index=True)
    latitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    longitude: Mapped[float | None] = mapped_column(Numeric(10, 7), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
