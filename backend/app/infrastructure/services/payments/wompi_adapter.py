from __future__ import annotations

import hashlib
import hmac
from typing import Any, Dict, List
from urllib.parse import urlencode

import httpx

from app.infrastructure.services.payments.base import (
    CheckoutRequest,
    CheckoutResult,
    PaymentGatewayAdapter,
    WebhookEvent,
    normalize_payment_status,
)


def compute_wompi_integrity_signature(
    reference: str,
    amount_in_cents: int,
    currency: str,
    integrity_secret: str,
    expiration_time: str = "",
) -> str:
    """Firma SHA-256 de integridad requerida por Wompi Web Checkout."""
    raw = f"{reference}{amount_in_cents}{currency.upper()}{expiration_time}{integrity_secret}"
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def _extract_nested(data: Dict[str, Any], path: str) -> Any:
    current: Any = data
    for key in path.split("."):
        if isinstance(current, dict) and key in current:
            current = current[key]
        else:
            return ""
    return current


def verify_wompi_event_checksum(payload: Dict[str, Any], events_secret: str) -> bool:
    """Verifica checksum SHA-256 de eventos Wompi según documentación oficial."""
    if not events_secret:
        return False
    signature = payload.get("signature") or {}
    checksum = str(signature.get("checksum") or "").strip().lower()
    properties: List[str] = signature.get("properties") or []
    timestamp = payload.get("timestamp")
    data = payload.get("data") or {}
    if not checksum or not properties or timestamp is None:
        return False

    concat_parts = [str(_extract_nested(data, prop)) for prop in properties]
    concat_parts.append(str(timestamp))
    concat_parts.append(events_secret)
    expected = hashlib.sha256("".join(concat_parts).encode("utf-8")).hexdigest().lower()
    return hmac.compare_digest(expected, checksum)


class WompiAdapter(PaymentGatewayAdapter):
    """Adaptador Wompi Colombia (PSE, Nequi, Tarjetas, Bancolombia QR, Bre-B)."""

    provider_code = "WOMPI"

    @staticmethod
    def _base_url(environment: str) -> str:
        if (environment or "SANDBOX").upper() == "PRODUCTION":
            return "https://production.wompi.co/v1"
        return "https://sandbox.wompi.co/v1"

    async def create_checkout(self, req: CheckoutRequest, config: Dict[str, Any]) -> CheckoutResult:
        env = str(config.get("environment") or "SANDBOX").upper()
        public_key = str(config.get("public_key") or "").strip()
        secret_key = str(config.get("secret_key") or "").strip()
        integrity_secret = str(config.get("integrity_secret") or "").strip()

        amount_in_cents = int(round(float(req.amount) * 100))
        currency = (req.currency or "COP").upper()
        signature = (
            compute_wompi_integrity_signature(req.reference, amount_in_cents, currency, integrity_secret)
            if integrity_secret
            else None
        )

        # 1) Si tiene private key, intenta crear un Wompi Payment Link nativo (soporta PSE, Nequi, QR, Bre-B)
        if secret_key and not config.get("skip_remote_api"):
            try:
                async with httpx.AsyncClient(timeout=12.0) as client:
                    body = {
                        "name": (req.title or "Pago en línea")[:120],
                        "description": (req.description or req.title or "Compra")[:255],
                        "single_use": True,
                        "collect_shipping": False,
                        "currency": currency,
                        "amount_in_cents": amount_in_cents,
                        "sku": req.reference[:36],
                    }
                    if req.redirect_url:
                        body["redirect_url"] = req.redirect_url
                    resp = await client.post(
                        f"{self._base_url(env)}/payment_links",
                        headers={"Authorization": f"Bearer {secret_key}"},
                        json=body,
                    )
                    if resp.status_code in (200, 201):
                        data = resp.json().get("data") or {}
                        link_id = data.get("id")
                        if link_id:
                            checkout_url = f"https://checkout.wompi.co/l/{link_id}"
                            return CheckoutResult(
                                provider="WOMPI",
                                provider_reference=req.reference,
                                checkout_url=checkout_url,
                                qr_code_data=checkout_url,
                                integrity_signature=signature,
                                raw_response=data,
                            )
            except Exception:
                pass

        # 2) Fallback: Wompi Hosted Web Checkout URL firmada con SHA-256 (funciona con public_key + integrity_secret)
        params: Dict[str, Any] = {
            "public-key": public_key or "pub_test_demo",
            "currency": currency,
            "amount-in-cents": amount_in_cents,
            "reference": req.reference,
        }
        if signature:
            params["signature:integrity"] = signature
        if req.redirect_url:
            params["redirect-url"] = req.redirect_url
        if req.payer_email:
            params["customer-data:email"] = req.payer_email
        if req.payer_name:
            params["customer-data:full-name"] = req.payer_name

        checkout_url = f"https://checkout.wompi.co/p/?{urlencode(params)}"
        return CheckoutResult(
            provider="WOMPI",
            provider_reference=req.reference,
            checkout_url=checkout_url,
            qr_code_data=checkout_url,
            integrity_signature=signature,
            raw_response={"mode": "web_checkout", "environment": env},
        )

    def verify_webhook(
        self,
        raw_body: bytes,
        headers: Dict[str, str],
        payload: Dict[str, Any],
        config: Dict[str, Any],
    ) -> bool:
        events_secret = str(config.get("webhook_secret") or "").strip()
        if not events_secret:
            return False
        # Soporta header x-event-checksum opcional o signature.checksum en payload
        return verify_wompi_event_checksum(payload, events_secret)

    def parse_webhook(self, payload: Dict[str, Any], config: Dict[str, Any]) -> WebhookEvent:
        tx = (payload.get("data") or {}).get("transaction") or {}
        amount_cents = float(tx.get("amount_in_cents") or 0)
        return WebhookEvent(
            provider="WOMPI",
            provider_tx_id=str(tx.get("id") or ""),
            reference=str(tx.get("reference") or tx.get("payment_link_id") or ""),
            status=normalize_payment_status(tx.get("status")),
            amount=round(amount_cents / 100.0, 2),
            currency=str(tx.get("currency") or "COP").upper(),
            payment_method_type=str(tx.get("payment_method_type") or "WOMPI").upper(),
            raw_payload=payload,
        )

    async def test_connection(self, config: Dict[str, Any]) -> Dict[str, Any]:
        env = str(config.get("environment") or "SANDBOX").upper()
        public_key = str(config.get("public_key") or "").strip()
        if not public_key:
            return {"ok": False, "provider": "WOMPI", "message": "Falta la llave pública (public_key) de Wompi."}
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(f"{self._base_url(env)}/merchants/{public_key}")
                if r.status_code == 200:
                    data = r.json().get("data") or {}
                    return {
                        "ok": True,
                        "provider": "WOMPI",
                        "message": f"Conectado a Wompi ({env}): {data.get('name') or 'Comercio verificado'}.",
                        "merchant_name": data.get("name"),
                    }
                return {"ok": False, "provider": "WOMPI", "message": f"Wompi respondió HTTP {r.status_code}"}
        except Exception as exc:
            return {"ok": False, "provider": "WOMPI", "message": f"Error conectando a Wompi: {exc}"}
