from datetime import datetime
import uuid
from sqlalchemy import String, Integer, Boolean, Numeric, ForeignKey, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.infrastructure.database.models.base import BaseModel


class PaymentGatewayConfig(BaseModel):
    """Configuración omnicanal de pasarelas de pago por dueño y opcionalmente por sede."""

    __tablename__ = "payment_gateway_configs"

    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    business_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), nullable=True, index=True
    )
    provider: Mapped[str] = mapped_column(String(32), index=True)  # WOMPI | MERCADOPAGO | STRIPE | BOLD | PAYU | MANUAL_QR
    display_name: Mapped[str] = mapped_column(String(100), default="Pasarela")
    environment: Mapped[str] = mapped_column(String(20), default="SANDBOX")  # SANDBOX | PRODUCTION
    public_key: Mapped[str | None] = mapped_column(String(255), nullable=True)
    secret_key_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    webhook_secret_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    integrity_secret_encrypted: Mapped[str | None] = mapped_column(Text, nullable=True)
    enabled_methods: Mapped[list] = mapped_column(JSONB, default=list)  # ["CARD","PSE","NEQUI","BANCOLOMBIA_QR","BRE_B","APPLE_PAY","GOOGLE_PAY"]
    extra_config: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    is_default: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)


class PaymentLink(BaseModel):
    """Link / QR de pago en línea generado desde Web o Móvil para ventas, cartera o compras a proveedores."""

    __tablename__ = "payment_links"

    code: Mapped[str] = mapped_column(String(32), unique=True, index=True)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    created_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    gateway_config_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("payment_gateway_configs.id", ondelete="SET NULL"), nullable=True
    )
    link_type: Mapped[str] = mapped_column(String(30), default="SALE_CART", index=True)  # SALE_CART | SINGLE_PRODUCT | CUSTOMER_DEBT | SUPPLIER_PURCHASE
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    items_snapshot: Mapped[list] = mapped_column(JSONB, default=list)

    customer_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("customers.id", ondelete="SET NULL"), nullable=True)
    supplier_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True)
    debt_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("debts.id", ondelete="SET NULL"), nullable=True)

    payer_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    payer_email: Mapped[str | None] = mapped_column(String(160), nullable=True)
    payer_phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    payer_document: Mapped[str | None] = mapped_column(String(40), nullable=True)

    subtotal: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    discount: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    tax: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    total: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    currency: Mapped[str] = mapped_column(String(8), default="COP")

    provider: Mapped[str] = mapped_column(String(32), default="WOMPI")
    provider_reference: Mapped[str | None] = mapped_column(String(120), nullable=True, index=True)
    provider_checkout_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    qr_code_data: Mapped[str | None] = mapped_column(Text, nullable=True)

    status: Mapped[str] = mapped_column(String(24), default="ACTIVE", index=True)  # ACTIVE | PAID | EXPIRED | CANCELLED
    reserve_stock: Mapped[bool] = mapped_column(Boolean, default=True)
    max_uses: Mapped[int] = mapped_column(Integer, default=1)
    uses_count: Mapped[int] = mapped_column(Integer, default=0)
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    # Documentos generados automáticamente al confirmarse el pago
    sale_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("sales.id", ondelete="SET NULL"), nullable=True)
    purchase_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("purchases.id", ondelete="SET NULL"), nullable=True)


class PaymentTransaction(BaseModel):
    """Libro inmutable de transacciones y conciliación de webhooks omnicanales."""

    __tablename__ = "payment_transactions"

    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    payment_link_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("payment_links.id", ondelete="SET NULL"), nullable=True, index=True
    )
    gateway_config_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("payment_gateway_configs.id", ondelete="SET NULL"), nullable=True
    )
    provider: Mapped[str] = mapped_column(String(32), index=True)
    provider_tx_id: Mapped[str | None] = mapped_column(String(140), nullable=True, index=True)
    idempotency_key: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    direction: Mapped[str] = mapped_column(String(24), default="INBOUND_SALE")  # INBOUND_SALE | INBOUND_DEBT | OUTBOUND_PURCHASE
    payment_method_type: Mapped[str | None] = mapped_column(String(40), nullable=True)  # CARD | PSE | NEQUI | BRE_B | QR | ...
    amount: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    currency: Mapped[str] = mapped_column(String(8), default="COP")
    status: Mapped[str] = mapped_column(String(24), default="PENDING", index=True)  # PENDING | APPROVED | DECLINED | EXPIRED | VOIDED | REFUNDED
    raw_payload: Mapped[dict | None] = mapped_column(JSONB, default=dict, nullable=True)
    sale_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("sales.id", ondelete="SET NULL"), nullable=True)
    purchase_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("purchases.id", ondelete="SET NULL"), nullable=True)
    debt_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("debts.id", ondelete="SET NULL"), nullable=True)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class StockReservation(BaseModel):
    """Reserva temporal de inventario mientras un link de pago en línea está activo."""

    __tablename__ = "stock_reservations"

    payment_link_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("payment_links.id", ondelete="CASCADE"), index=True
    )
    business_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("businesses.id", ondelete="CASCADE"), index=True
    )
    product_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("products.id", ondelete="CASCADE"), index=True
    )
    batch_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("product_batches.id", ondelete="SET NULL"), nullable=True
    )
    quantity: Mapped[float] = mapped_column(Numeric(12, 2), default=0)
    status: Mapped[str] = mapped_column(String(20), default="ACTIVE", index=True)  # ACTIVE | CONSUMED | RELEASED | EXPIRED
    expires_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True, index=True)
