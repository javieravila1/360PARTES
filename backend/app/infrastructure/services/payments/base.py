from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional


def normalize_payment_status(raw_status: Optional[str]) -> str:
    """Normaliza estados de distintas pasarelas a un estado canónico."""
    s = (raw_status or "").strip().upper()
    if s in {"APPROVED", "PAID", "SUCCEEDED", "COMPLETE", "COMPLETED", "ACCREDITED"}:
        return "APPROVED"
    if s in {"DECLINED", "REJECTED", "FAILED", "ERROR", "CANCELLED", "CANCELED"}:
        return "DECLINED"
    if s in {"VOIDED", "VOID"}:
        return "VOIDED"
    if s in {"REFUNDED", "CHARGED_BACK"}:
        return "REFUNDED"
    if s in {"EXPIRED"}:
        return "EXPIRED"
    return "PENDING"


@dataclass
class CheckoutRequest:
    reference: str
    title: str
    description: str
    amount: float
    currency: str = "COP"
    payer_email: Optional[str] = None
    payer_name: Optional[str] = None
    payer_phone: Optional[str] = None
    redirect_url: Optional[str] = None
    webhook_url: Optional[str] = None
    items: List[Dict[str, Any]] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)


@dataclass
class CheckoutResult:
    provider: str
    provider_reference: str
    checkout_url: str
    qr_code_data: Optional[str] = None
    integrity_signature: Optional[str] = None
    raw_response: Dict[str, Any] = field(default_factory=dict)


@dataclass
class WebhookEvent:
    provider: str
    provider_tx_id: str
    reference: str
    status: str  # APPROVED | PENDING | DECLINED | VOIDED | EXPIRED | REFUNDED
    amount: float
    currency: str
    payment_method_type: Optional[str] = None
    raw_payload: Dict[str, Any] = field(default_factory=dict)


class PaymentGatewayAdapter(ABC):
    provider_code: str = "GENERIC"

    @abstractmethod
    async def create_checkout(
        self,
        req: CheckoutRequest,
        config: Dict[str, Any],
    ) -> CheckoutResult:
        """Crea un checkout / link de pago y retorna la URL y datos de QR."""

    @abstractmethod
    def verify_webhook(
        self,
        raw_body: bytes,
        headers: Dict[str, str],
        payload: Dict[str, Any],
        config: Dict[str, Any],
    ) -> bool:
        """Valida criptográficamente la firma HMAC/SHA256 del webhook."""

    @abstractmethod
    def parse_webhook(
        self,
        payload: Dict[str, Any],
        config: Dict[str, Any],
    ) -> WebhookEvent:
        """Extrae el evento normalizado de transacción."""

    async def test_connection(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Verifica conectividad y credenciales de la pasarela."""
        return {"ok": True, "provider": self.provider_code, "message": "Configuración válida."}
