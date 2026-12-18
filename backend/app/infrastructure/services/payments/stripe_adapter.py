from __future__ import annotations

import hashlib
import hmac
from typing import Any, Dict

import httpx

from app.infrastructure.services.payments.base import (
    CheckoutRequest,
    CheckoutResult,
    PaymentGatewayAdapter,
    WebhookEvent,
    normalize_payment_status,
)


def verify_stripe_signature(raw_body: bytes, sig_header: str, webhook_secret: str) -> bool:
    """Valida firma HMAC-SHA256 de Stripe (`Stripe-Signature: t=...,v1=...`)."""
    if not sig_header or not webhook_secret:
        return False
    timestamp = None
    signatures = []
    for part in sig_header.split(","):
        if "=" in part:
            k, v = part.split("=", 1)
            k = k.strip()
            v = v.strip()
            if k == "t":
                timestamp = v
            elif k == "v1":
                signatures.append(v)
    if not timestamp or not signatures:
        return False
    signed_payload = f"{timestamp}.".encode("utf-8") + raw_body
    expected = hmac.new(
        webhook_secret.encode("utf-8"),
        signed_payload,
        hashlib.sha256,
    ).hexdigest()
    return any(hmac.compare_digest(expected.lower(), sig.lower()) for sig in signatures)


class StripeAdapter(PaymentGatewayAdapter):
    """Adaptador Stripe Checkout (Tarjetas globales, Apple Pay, Google Pay, Links)."""

    provider_code = "STRIPE"

    async def create_checkout(self, req: CheckoutRequest, config: Dict[str, Any]) -> CheckoutResult:
        secret_key = str(config.get("secret_key") or "").strip()
        currency = (req.currency or "USD").lower()
        amount_cents = int(round(float(req.amount) * 100))

        if secret_key and not config.get("skip_remote_api"):
            form_data = {
                "mode": "payment",
                "client_reference_id": req.reference,
                "success_url": req.redirect_url or "https://360partes.cloud/pay/success",
                "cancel_url": req.redirect_url or "https://360partes.cloud/pay/cancel",
                "line_items[0][price_data][currency]": currency,
                "line_items[0][price_data][product_data][name]": (req.title or "Pago en línea")[:120],
                "line_items[0][price_data][unit_amount]": str(amount_cents),
                "line_items[0][quantity]": "1",
                "metadata[reference]": req.reference,
            }
            if req.payer_email:
                form_data["customer_email"] = req.payer_email
            try:
                async with httpx.AsyncClient(timeout=12.0) as client:
                    resp = await client.post(
                        "https://api.stripe.com/v1/checkout/sessions",
                        auth=(secret_key, ""),
                        data=form_data,
                    )
                    if resp.status_code in (200, 201):
                        data = resp.json()
                        url = data.get("url")
                        if url:
                            return CheckoutResult(
                                provider="STRIPE",
                                provider_reference=req.reference,
                                checkout_url=url,
                                qr_code_data=url,
                                raw_response=data,
                            )
            except Exception:
                pass

        fallback_url = req.redirect_url or f"https://checkout.stripe.com/c/pay/{req.reference}"
        return CheckoutResult(
            provider="STRIPE",
            provider_reference=req.reference,
            checkout_url=fallback_url,
            qr_code_data=fallback_url,
            raw_response={"mode": "fallback"},
        )

    def verify_webhook(
        self,
        raw_body: bytes,
        headers: Dict[str, str],
        payload: Dict[str, Any],
        config: Dict[str, Any],
    ) -> bool:
        secret = str(config.get("webhook_secret") or "").strip()
        norm_headers = {k.lower(): v for k, v in headers.items()}
        sig = norm_headers.get("stripe-signature", "")
        return verify_stripe_signature(raw_body, sig, secret)

    def parse_webhook(self, payload: Dict[str, Any], config: Dict[str, Any]) -> WebhookEvent:
        obj = (payload.get("data") or {}).get("object") or {}
        event_type = str(payload.get("type") or "")
        raw_status = obj.get("payment_status") or obj.get("status") or ""
        if event_type == "checkout.session.completed" and str(raw_status).lower() in ("paid", "complete", ""):
            raw_status = "APPROVED"
        elif event_type == "checkout.session.expired":
            raw_status = "EXPIRED"
        elif event_type == "charge.refunded":
            raw_status = "REFUNDED"
        amount_total = float(obj.get("amount_total") or obj.get("amount") or 0)
        return WebhookEvent(
            provider="STRIPE",
            provider_tx_id=str(obj.get("payment_intent") or obj.get("id") or payload.get("id") or ""),
            reference=str(
                obj.get("client_reference_id")
                or (obj.get("metadata") or {}).get("reference")
                or ""
            ),
            status=normalize_payment_status(raw_status),
            amount=round(amount_total / 100.0, 2),
            currency=str(obj.get("currency") or "USD").upper(),
            payment_method_type="CARD",
            raw_payload=payload,
        )

    async def test_connection(self, config: Dict[str, Any]) -> Dict[str, Any]:
        secret_key = str(config.get("secret_key") or "").strip()
        if not secret_key:
            return {"ok": False, "provider": "STRIPE", "message": "Falta la Secret Key de Stripe."}
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get("https://api.stripe.com/v1/account", auth=(secret_key, ""))
                if r.status_code == 200:
                    acc = r.json()
                    return {
                        "ok": True,
                        "provider": "STRIPE",
                        "message": f"Conectado a Stripe: {acc.get('settings', {}).get('dashboard', {}).get('display_name') or acc.get('id')}",
                    }
                return {"ok": False, "provider": "STRIPE", "message": f"Stripe respondió HTTP {r.status_code}"}
        except Exception as exc:
            return {"ok": False, "provider": "STRIPE", "message": f"Error conectando a Stripe: {exc}"}
