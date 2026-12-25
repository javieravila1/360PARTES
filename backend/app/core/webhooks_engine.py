"""
Motor puro de API Keys por cliente y Webhooks salientes firmados con HMAC-SHA256.
Incluye protección SSRF bloqueando hosts locales o redes privadas.
"""

import hashlib
import hmac
import ipaddress
import json
import secrets
from datetime import datetime, timezone
from typing import Any
from urllib.parse import urlparse

AVAILABLE_API_SCOPES = [
    {"key": "products:read", "label": "Leer inventario y productos"},
    {"key": "products:write", "label": "Crear / actualizar productos"},
    {"key": "sales:read", "label": "Consultar ventas y comprobantes"},
    {"key": "customers:read", "label": "Consultar clientes"},
    {"key": "quotes:read", "label": "Consultar cotizaciones y órdenes"},
    {"key": "webhooks:manage", "label": "Administrar webhooks"},
]

AVAILABLE_WEBHOOK_EVENTS = [
    {"key": "sale.created", "label": "Nueva venta registrada (POS)"},
    {"key": "sale.voided", "label": "Venta anulada / eliminada"},
    {"key": "payment.approved", "label": "Pago online aprobado (Wompi/MP/Stripe)"},
    {"key": "product.low_stock", "label": "Producto llega a stock crítico"},
    {"key": "quote.converted", "label": "Cotización / Orden convertida en venta"},
]


def generate_api_key() -> tuple[str, str, str]:
    """Genera (raw_key, key_prefix, sha256_hash). La clave cruda solo se muestra una vez."""
    token = secrets.token_hex(24)
    raw_key = f"360p_live_{token}"
    prefix = raw_key[:18]
    key_hash = hash_api_key(raw_key)
    return raw_key, prefix, key_hash


def hash_api_key(raw_key: str) -> str:
    return hashlib.sha256(raw_key.encode("utf-8")).hexdigest()


def sign_webhook_payload(secret: str, timestamp: str, body_bytes: bytes) -> str:
    signed_content = f"{timestamp}.".encode("utf-8") + body_bytes
    return hmac.new(secret.encode("utf-8"), signed_content, hashlib.sha256).hexdigest()


def validate_webhook_url(url: str) -> tuple[bool, str]:
    raw = (url or "").strip()
    if not raw:
        return False, "La URL del webhook es obligatoria."
    parsed = urlparse(raw)
    if parsed.scheme not in ("https", "http"):
        return False, "La URL debe iniciar con https:// (o http:// para pruebas)."
    host = (parsed.hostname or "").strip().lower()
    if not host:
        return False, "La URL del webhook no contiene un host válido."
    blocked_hosts = {"localhost", "127.0.0.1", "0.0.0.0", "::1", "169.254.169.254"}
    if host in blocked_hosts or host.endswith(".local") or host.endswith(".internal"):
        return False, "No se permiten URLs locales o internas en webhooks salientes."
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
            return False, "No se permiten direcciones IP privadas o de red interna."
    except ValueError:
        pass
    return True, ""


async def dispatch_tenant_webhooks(
    db: Any,
    owner_id: Any,
    business_id: Any,
    event_name: str,
    payload: dict[str, Any],
) -> int:
    """Envía eventos firmados con HMAC-SHA256 a todos los webhooks activos suscritos."""
    import httpx
    from sqlalchemy import select
    from app.core.secrets import decrypt_secret
    from app.infrastructure.database.models.integrations import TenantWebhook

    hooks = (
        await db.execute(
            select(TenantWebhook).where(
                TenantWebhook.owner_id == owner_id,
                TenantWebhook.is_active == True,
            )
        )
    ).scalars().all()

    sent = 0
    ts = str(int(datetime.now(timezone.utc).timestamp()))
    envelope = {
        "event": event_name,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "business_id": str(business_id) if business_id else None,
        "data": payload,
    }
    body_bytes = json.dumps(envelope, default=str).encode("utf-8")

    async with httpx.AsyncClient(timeout=8.0) as client:
        for wh in hooks:
            if wh.business_id and business_id and str(wh.business_id) != str(business_id):
                continue
            events = wh.events if isinstance(wh.events, list) else []
            if event_name not in events and "*" not in events:
                continue
            ok_url, _ = validate_webhook_url(wh.url)
            if not ok_url:
                continue
            secret = decrypt_secret(wh.secret_encrypted) if wh.secret_encrypted else ""
            sig = sign_webhook_payload(secret or "360partes", ts, body_bytes)
            headers = {
                "Content-Type": "application/json",
                "User-Agent": "360PARTES-Webhooks/1.0",
                "X-360Partes-Event": event_name,
                "X-360Partes-Timestamp": ts,
                "X-360Partes-Signature": f"sha256={sig}",
            }
            try:
                resp = await client.post(wh.url, content=body_bytes, headers=headers)
                wh.last_status_code = resp.status_code
                wh.last_triggered_at = datetime.now(timezone.utc)
                if 200 <= resp.status_code < 300:
                    wh.failure_count = 0
                    sent += 1
                else:
                    wh.failure_count = int(wh.failure_count or 0) + 1
            except Exception:
                wh.last_status_code = 0
                wh.last_triggered_at = datetime.now(timezone.utc)
                wh.failure_count = int(wh.failure_count or 0) + 1
    return sent
