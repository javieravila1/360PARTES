from datetime import datetime, timezone
import json
import secrets
from typing import Any, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
import httpx
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.secrets import decrypt_secret, encrypt_secret
from app.core.webhooks_engine import (
    AVAILABLE_API_SCOPES,
    AVAILABLE_WEBHOOK_EVENTS,
    generate_api_key,
    sign_webhook_payload,
    validate_webhook_url,
)
from app.infrastructure.database.models.integrations import TenantApiKey, TenantWebhook
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import require_owner_or_admin

router = APIRouter()


class ApiKeyCreatePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    scopes: list[str] = Field(default_factory=lambda: ["products:read", "sales:read"])


class WebhookCreatePayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    url: str
    events: list[str] = Field(default_factory=lambda: ["sale.created"])
    secret: Optional[str] = None
    is_active: bool = True


@router.get("/catalog")
async def get_integrations_catalog(_user: User = Depends(require_owner_or_admin)):
    return {
        "scopes": AVAILABLE_API_SCOPES,
        "events": AVAILABLE_WEBHOOK_EVENTS,
    }


@router.get("/api-keys")
async def list_api_keys(
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(TenantApiKey)
            .where(TenantApiKey.owner_id == current_user.id)
            .order_by(desc(TenantApiKey.created_at))
        )
    ).scalars().all()
    return [
        {
            "id": str(k.id),
            "name": k.name,
            "key_prefix": k.key_prefix,
            "scopes": k.scopes or [],
            "is_active": bool(k.is_active),
            "last_used_at": k.last_used_at.isoformat() if k.last_used_at else None,
            "created_at": k.created_at.isoformat() if k.created_at else None,
        }
        for k in rows
    ]


@router.post("/api-keys", status_code=status.HTTP_201_CREATED)
async def create_api_key(
    payload: ApiKeyCreatePayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    valid_scope_keys = {s["key"] for s in AVAILABLE_API_SCOPES}
    clean_scopes = [s for s in payload.scopes if s in valid_scope_keys] or ["products:read"]
    raw_key, prefix, key_hash = generate_api_key()
    row = TenantApiKey(
        owner_id=current_user.id,
        name=payload.name.strip(),
        key_prefix=prefix,
        key_hash=key_hash,
        scopes=clean_scopes,
        is_active=True,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return {
        "id": str(row.id),
        "name": row.name,
        "key_prefix": row.key_prefix,
        "raw_key": raw_key,  # Mostrada una sola vez
        "scopes": row.scopes,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }


@router.delete("/api-keys/{key_id}")
async def revoke_api_key(
    key_id: uuid.UUID,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    row = (
        await db.execute(
            select(TenantApiKey).where(
                TenantApiKey.id == key_id,
                TenantApiKey.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="API Key no encontrada.")
    await db.delete(row)
    await db.commit()
    return {"status": "revoked"}


@router.get("/webhooks")
async def list_webhooks(
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(TenantWebhook)
            .where(TenantWebhook.owner_id == current_user.id)
            .order_by(desc(TenantWebhook.created_at))
        )
    ).scalars().all()
    return [
        {
            "id": str(w.id),
            "name": w.name,
            "url": w.url,
            "events": w.events or [],
            "is_active": bool(w.is_active),
            "has_secret": bool(w.secret_encrypted),
            "last_status_code": w.last_status_code,
            "last_triggered_at": w.last_triggered_at.isoformat() if w.last_triggered_at else None,
            "failure_count": int(w.failure_count or 0),
        }
        for w in rows
    ]


@router.post("/webhooks", status_code=status.HTTP_201_CREATED)
async def create_webhook(
    payload: WebhookCreatePayload,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    ok_url, err = validate_webhook_url(payload.url)
    if not ok_url:
        raise HTTPException(status_code=400, detail=err)

    raw_secret = (payload.secret or "").strip() or f"whsec_{secrets.token_hex(16)}"
    valid_events = {e["key"] for e in AVAILABLE_WEBHOOK_EVENTS}
    clean_events = [e for e in payload.events if e in valid_events] or ["sale.created"]

    wh = TenantWebhook(
        owner_id=current_user.id,
        name=payload.name.strip(),
        url=payload.url.strip(),
        secret_encrypted=encrypt_secret(raw_secret),
        events=clean_events,
        is_active=payload.is_active,
    )
    db.add(wh)
    await db.commit()
    await db.refresh(wh)
    return {
        "id": str(wh.id),
        "name": wh.name,
        "url": wh.url,
        "events": wh.events,
        "signing_secret": raw_secret,  # Mostrado una sola vez al crear
        "is_active": wh.is_active,
    }


@router.post("/webhooks/{webhook_id}/test")
async def test_webhook(
    webhook_id: uuid.UUID,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    wh = (
        await db.execute(
            select(TenantWebhook).where(
                TenantWebhook.id == webhook_id,
                TenantWebhook.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not wh:
        raise HTTPException(status_code=404, detail="Webhook no encontrado.")

    ok_url, err = validate_webhook_url(wh.url)
    if not ok_url:
        raise HTTPException(status_code=400, detail=err)

    ts = str(int(datetime.now(timezone.utc).timestamp()))
    body = json.dumps(
        {
            "event": "webhook.test",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "data": {"message": "Evento de prueba firmado desde 360PARTES"},
        }
    ).encode("utf-8")
    secret = decrypt_secret(wh.secret_encrypted) if wh.secret_encrypted else "360partes"
    sig = sign_webhook_payload(secret, ts, body)
    headers = {
        "Content-Type": "application/json",
        "X-360Partes-Event": "webhook.test",
        "X-360Partes-Timestamp": ts,
        "X-360Partes-Signature": f"sha256={sig}",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(wh.url, content=body, headers=headers)
        wh.last_status_code = resp.status_code
        wh.last_triggered_at = datetime.now(timezone.utc)
        await db.commit()
        return {
            "ok": 200 <= resp.status_code < 300,
            "status_code": resp.status_code,
            "message": f"El servidor destino respondió HTTP {resp.status_code}.",
        }
    except Exception as exc:
        wh.last_status_code = 0
        wh.last_triggered_at = datetime.now(timezone.utc)
        await db.commit()
        raise HTTPException(status_code=502, detail=f"No se pudo conectar con {wh.url}: {exc}")


@router.delete("/webhooks/{webhook_id}")
async def delete_webhook(
    webhook_id: uuid.UUID,
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    wh = (
        await db.execute(
            select(TenantWebhook).where(
                TenantWebhook.id == webhook_id,
                TenantWebhook.owner_id == current_user.id,
            )
        )
    ).scalar_one_or_none()
    if not wh:
        raise HTTPException(status_code=404, detail="Webhook no encontrado.")
    await db.delete(wh)
    await db.commit()
    return {"status": "deleted"}
