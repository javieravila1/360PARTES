from __future__ import annotations

from app.infrastructure.services.payments.base import PaymentGatewayAdapter
from app.infrastructure.services.payments.manual_qr_adapter import ManualQrAdapter
from app.infrastructure.services.payments.mercadopago_adapter import MercadoPagoAdapter
from app.infrastructure.services.payments.stripe_adapter import StripeAdapter
from app.infrastructure.services.payments.wompi_adapter import WompiAdapter

SUPPORTED_PROVIDERS = {
    "WOMPI": WompiAdapter,
    "MERCADOPAGO": MercadoPagoAdapter,
    "STRIPE": StripeAdapter,
    "MANUAL_QR": ManualQrAdapter,
}


def get_payment_adapter(provider: str) -> PaymentGatewayAdapter:
    code = (provider or "MANUAL_QR").strip().upper()
    cls = SUPPORTED_PROVIDERS.get(code)
    if not cls:
        raise ValueError(f"Pasarela no soportada: {provider}")
    return cls()
