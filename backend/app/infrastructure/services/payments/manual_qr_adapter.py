from __future__ import annotations

import hashlib
import hmac
from typing import Any, Dict

from app.infrastructure.services.payments.base import (
    CheckoutRequest,
    CheckoutResult,
    PaymentGatewayAdapter,
    WebhookEvent,
    normalize_payment_status,
)


class ManualQrAdapter(PaymentGatewayAdapter):
    """Pasarela QR / Transferencia Directa (Bre-B, Nequi, Daviplata, Bancolombia QR) con conciliación rápida."""

    provider_code = "MANUAL_QR"

    async def create_checkout(self, req: CheckoutRequest, config: Dict[str, Any]) -> CheckoutResult:
        extra = config.get("extra_config") or {}
        checkout_url = req.redirect_url or f"https://360partes.cloud/pay/{req.reference}"
        qr_payload = extra.get("qr_static_payload") or checkout_url
        return CheckoutResult(
            provider="MANUAL_QR",
            provider_reference=req.reference,
            checkout_url=checkout_url,
            qr_code_data=qr_payload,
            raw_response={
                "instructions": extra.get("instructions")
                or "Escanea el código QR o realiza la transferencia a la llave/cuenta indicada y confirma el pago.",
                "account_label": extra.get("account_label") or "",
                "bre_b_key": extra.get("bre_b_key") or "",
            },
        )

    def verify_webhook(
        self,
        raw_body: bytes,
        headers: Dict[str, str],
        payload: Dict[str, Any],
        config: Dict[str, Any],
    ) -> bool:
        secret = str(config.get("webhook_secret") or "").strip()
        if not secret:
            return False
        norm_headers = {k.lower(): v for k, v in headers.items()}
        provided = norm_headers.get("x-manual-signature", "")
        expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected.lower(), provided.lower())

    def parse_webhook(self, payload: Dict[str, Any], config: Dict[str, Any]) -> WebhookEvent:
        return WebhookEvent(
            provider="MANUAL_QR",
            provider_tx_id=str(payload.get("tx_id") or payload.get("reference") or ""),
            reference=str(payload.get("reference") or ""),
            status=normalize_payment_status(payload.get("status") or "APPROVED"),
            amount=float(payload.get("amount") or 0),
            currency=str(payload.get("currency") or "COP").upper(),
            payment_method_type=str(payload.get("payment_method_type") or "QR").upper(),
            raw_payload=payload,
        )
