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


def verify_mercadopago_signature(
    x_signature: str,
    x_request_id: str,
    data_id: str,
    webhook_secret: str,
) -> bool:
    """Valida firma HMAC-SHA256 de Mercado Pago (x-signature: ts=...,v1=...)."""
    if not x_signature or not webhook_secret:
        return False
    parts = {}
    for seg in x_signature.split(","):
        if "=" in seg:
            k, v = seg.split("=", 1)
            parts[k.strip()] = v.strip()
    ts = parts.get("ts")
    v1 = parts.get("v1")
    if not ts or not v1:
        return False
    manifest = f"id:{data_id};request-id:{x_request_id};ts:{ts};"
    expected = hmac.new(
        webhook_secret.encode("utf-8"),
        manifest.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected.lower(), v1.lower())


class MercadoPagoAdapter(PaymentGatewayAdapter):
    """Adaptador Mercado Pago Checkout Pro (LATAM: CO, MX, PE, CL, AR, EC)."""

    provider_code = "MERCADOPAGO"

    async def create_checkout(self, req: CheckoutRequest, config: Dict[str, Any]) -> CheckoutResult:
        env = str(config.get("environment") or "SANDBOX").upper()
        access_token = str(config.get("secret_key") or "").strip()
        currency = (req.currency or "COP").upper()

        if access_token and not config.get("skip_remote_api"):
            mp_items = [
                {
                    "title": (item.get("name") or req.title or "Producto")[:120],
                    "quantity": int(max(1, round(float(item.get("quantity") or 1)))),
                    "unit_price": float(item.get("unit_price") or req.amount),
                    "currency_id": currency,
                }
                for item in (req.items or [])
            ] or [
                {
                    "title": (req.title or "Pago en línea")[:120],
                    "quantity": 1,
                    "unit_price": float(req.amount),
                    "currency_id": currency,
                }
            ]
            body: Dict[str, Any] = {
                "items": mp_items,
                "external_reference": req.reference,
                "auto_return": "approved",
            }
            if req.payer_email:
                body["payer"] = {"email": req.payer_email, "name": req.payer_name or ""}
            if req.redirect_url:
                body["back_urls"] = {
                    "success": req.redirect_url,
                    "pending": req.redirect_url,
                    "failure": req.redirect_url,
                }
            if req.webhook_url:
                body["notification_url"] = req.webhook_url

            try:
                async with httpx.AsyncClient(timeout=12.0) as client:
                    resp = await client.post(
                        "https://api.mercadopago.com/checkout/preferences",
                        headers={"Authorization": f"Bearer {access_token}"},
                        json=body,
                    )
                    if resp.status_code in (200, 201):
                        data = resp.json()
                        url = (
                            data.get("init_point")
                            if env == "PRODUCTION"
                            else (data.get("sandbox_init_point") or data.get("init_point"))
                        )
                        if url:
                            return CheckoutResult(
                                provider="MERCADOPAGO",
                                provider_reference=req.reference,
                                checkout_url=url,
                                qr_code_data=url,
                                raw_response=data,
                            )
            except Exception:
                pass

        fallback_url = req.redirect_url or f"https://www.mercadopago.com.co/checkout/v1/redirect?pref_id={req.reference}"
        return CheckoutResult(
            provider="MERCADOPAGO",
            provider_reference=req.reference,
            checkout_url=fallback_url,
            qr_code_data=fallback_url,
            raw_response={"mode": "fallback", "environment": env},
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
        x_sig = norm_headers.get("x-signature", "")
        x_req_id = norm_headers.get("x-request-id", "")
        data_id = str((payload.get("data") or {}).get("id") or payload.get("id") or "")
        return verify_mercadopago_signature(x_sig, x_req_id, data_id, secret)

    def parse_webhook(self, payload: Dict[str, Any], config: Dict[str, Any]) -> WebhookEvent:
        data = payload.get("data") or {}
        payment = payload.get("payment") or data
        return WebhookEvent(
            provider="MERCADOPAGO",
            provider_tx_id=str(payment.get("id") or data.get("id") or payload.get("id") or ""),
            reference=str(payment.get("external_reference") or payload.get("external_reference") or ""),
            status=normalize_payment_status(payment.get("status") or payload.get("status")),
            amount=float(payment.get("transaction_amount") or payload.get("transaction_amount") or 0),
            currency=str(payment.get("currency_id") or payload.get("currency_id") or "COP").upper(),
            payment_method_type=str(payment.get("payment_type_id") or "MERCADOPAGO").upper(),
            raw_payload=payload,
        )

    async def test_connection(self, config: Dict[str, Any]) -> Dict[str, Any]:
        access_token = str(config.get("secret_key") or "").strip()
        if not access_token:
            return {"ok": False, "provider": "MERCADOPAGO", "message": "Falta el Access Token (secret_key) de Mercado Pago."}
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    "https://api.mercadopago.com/users/me",
                    headers={"Authorization": f"Bearer {access_token}"},
                )
                if r.status_code == 200:
                    me = r.json()
                    return {
                        "ok": True,
                        "provider": "MERCADOPAGO",
                        "message": f"Conectado a Mercado Pago: {me.get('nickname') or me.get('email')}",
                    }
                return {"ok": False, "provider": "MERCADOPAGO", "message": f"Mercado Pago respondió HTTP {r.status_code}"}
        except Exception as exc:
            return {"ok": False, "provider": "MERCADOPAGO", "message": f"Error conectando a Mercado Pago: {exc}"}
