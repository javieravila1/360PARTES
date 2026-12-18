import asyncio
import hashlib
import hmac
import json
import uuid
from unittest.mock import AsyncMock, MagicMock, patch

from app.infrastructure.database.models.payments import PaymentLink, PaymentTransaction
from app.infrastructure.services.payment_fulfillment import fulfill_approved_payment
from app.infrastructure.services.payments import (
    CheckoutRequest,
    get_payment_adapter,
    normalize_payment_status,
)
from app.infrastructure.services.payments.mercadopago_adapter import verify_mercadopago_signature
from app.infrastructure.services.payments.stripe_adapter import verify_stripe_signature
from app.infrastructure.services.payments.wompi_adapter import (
    compute_wompi_integrity_signature,
    verify_wompi_event_checksum,
)


def test_wompi_integrity_and_webhook_signature():
    sig = compute_wompi_integrity_signature("PAY-ABC123", 15000000, "COP", "test_integrity_secret")
    assert len(sig) == 64

    events_secret = "test_events_secret_wompi"
    payload = {
        "event": "transaction.updated",
        "timestamp": 1735000000,
        "data": {
            "transaction": {
                "id": "12345-wompi-tx",
                "status": "APPROVED",
                "amount_in_cents": 15000000,
                "currency": "COP",
                "reference": "PAY-ABC123",
                "payment_method_type": "NEQUI",
            }
        },
        "signature": {
            "properties": [
                "transaction.id",
                "transaction.status",
                "transaction.amount_in_cents",
            ],
            "checksum": "",
        },
    }
    raw_concat = f"12345-wompi-txAPPROVED150000001735000000{events_secret}"
    payload["signature"]["checksum"] = hashlib.sha256(raw_concat.encode("utf-8")).hexdigest()

    assert verify_wompi_event_checksum(payload, events_secret) is True
    assert verify_wompi_event_checksum(payload, "wrong_secret") is False

    adapter = get_payment_adapter("WOMPI")
    event = adapter.parse_webhook(payload, {"webhook_secret": events_secret})
    assert event.status == "APPROVED"
    assert event.amount == 150000.0
    assert event.reference == "PAY-ABC123"
    assert event.payment_method_type == "NEQUI"

    # Crear hosted checkout offline
    res = asyncio.run(
        adapter.create_checkout(
            CheckoutRequest(
                reference="PAY-ABC123",
                title="Kit Arrastre",
                description="Compra online",
                amount=150000,
                currency="COP",
            ),
            {
                "environment": "SANDBOX",
                "public_key": "pub_test_123",
                "integrity_secret": "test_integrity_secret",
                "skip_remote_api": True,
            },
        )
    )
    assert "checkout.wompi.co" in res.checkout_url
    assert res.integrity_signature == sig


def test_mercadopago_and_stripe_webhook_signatures():
    # Mercado Pago
    mp_secret = "mp_webhook_secret_xyz"
    ts = "1735000123"
    data_id = "99887766"
    req_id = "req-abc-123"
    manifest = f"id:{data_id};request-id:{req_id};ts:{ts};"
    v1 = hmac.new(mp_secret.encode(), manifest.encode(), hashlib.sha256).hexdigest()
    assert verify_mercadopago_signature(f"ts={ts},v1={v1}", req_id, data_id, mp_secret) is True
    assert verify_mercadopago_signature(f"ts={ts},v1=bad", req_id, data_id, mp_secret) is False

    # Stripe
    st_secret = "whsec_test_12345"
    body = json.dumps({
        "id": "evt_1",
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": "cs_test_1",
                "payment_intent": "pi_123",
                "client_reference_id": "PAY-STR01",
                "amount_total": 5000,
                "currency": "usd",
                "payment_status": "paid",
            }
        },
    }).encode("utf-8")
    st_sig = hmac.new(st_secret.encode(), f"{ts}.".encode() + body, hashlib.sha256).hexdigest()
    assert verify_stripe_signature(body, f"t={ts},v1={st_sig}", st_secret) is True
    assert verify_stripe_signature(body, f"t={ts},v1=deadbeef", st_secret) is False

    st_adapter = get_payment_adapter("STRIPE")
    st_ev = st_adapter.parse_webhook(json.loads(body.decode()), {"webhook_secret": st_secret})
    assert st_ev.status == "APPROVED"
    assert st_ev.amount == 50.0
    assert st_ev.reference == "PAY-STR01"


def test_normalize_status_and_idempotent_fulfillment():
    assert normalize_payment_status("paid") == "APPROVED"
    assert normalize_payment_status("DECLINED") == "DECLINED"
    assert normalize_payment_status("refunded") == "REFUNDED"
    assert normalize_payment_status("unknown_state") == "PENDING"

    # Si el link ya fue pagado y tiene sale_id, fulfill_approved_payment NO duplica la venta
    already_sale_id = uuid.uuid4()
    link = PaymentLink(
        id=uuid.uuid4(),
        code="PAY-IDEM1",
        owner_id=uuid.uuid4(),
        business_id=uuid.uuid4(),
        link_type="SALE_CART",
        title="Prueba Idempotencia",
        status="PAID",
        sale_id=already_sale_id,
        total=50000,
        currency="COP",
    )
    tx = PaymentTransaction(
        business_id=link.business_id,
        provider="WOMPI",
        idempotency_key="WOMPI:tx1:APPROVED",
        amount=50000,
        currency="COP",
        status="APPROVED",
    )
    mock_res = MagicMock()
    mock_res.scalar_one_or_none.return_value = link
    db = AsyncMock()
    db.execute = AsyncMock(return_value=mock_res)

    out = asyncio.run(fulfill_approved_payment(db, link, tx))
    assert out["already_fulfilled"] is True
    assert out["sale_id"] == str(already_sale_id)
    assert db.add.call_count == 0
