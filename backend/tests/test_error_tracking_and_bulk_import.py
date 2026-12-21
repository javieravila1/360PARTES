import hashlib
from datetime import datetime, timezone
from app.infrastructure.database.models.saas_platform import ErrorLog, SaasPlan, SaasBillingEvent
from app.infrastructure.database.models.inventory import InventoryMovement
from app.application.dtos.product import BulkProductImportRequest, BulkProductRow
from app.core.billing import verify_wompi_event_signature


def test_error_log_and_saas_plan_payment_url_models():
    err = ErrorLog(
        source="BACKEND",
        method="POST",
        path="/api/v1/sales/",
        status_code=500,
        error_type="ZeroDivisionError",
        message="division by zero",
        stack_trace="Traceback...",
    )
    assert err.source == "BACKEND"
    assert err.status_code == 500

    plan = SaasPlan(
        code="PRO_TEST",
        name="Plan Pro",
        monthly_price=149000,
        payment_url="https://checkout.wompi.co/l/PRO_LINK",
    )
    assert plan.payment_url == "https://checkout.wompi.co/l/PRO_LINK"

    ev = SaasBillingEvent(
        provider="WOMPI",
        external_tx_id="tx-unit-1",
        scope="CORE",
        days_added=30,
        amount_cop=149000,
        status="APPLIED",
    )
    assert ev.external_tx_id == "tx-unit-1"


def test_bulk_import_schema_and_inventory_movement_fields():
    req = BulkProductImportRequest(
        rows=[
            BulkProductRow(
                sku="KIT-01",
                name="Kit Arrastre 428",
                category_name="Transmisión",
                brand_name="Cassarella",
                cost_price=50000,
                selling_price=85000,
                current_stock=12,
            )
        ],
        update_existing_by_sku=True,
    )
    assert len(req.rows) == 1
    assert req.rows[0].min_stock == 5.0

    mv = InventoryMovement(
        movement_type="ENTRADA_EXCEL",
        quantity=12,
        previous_stock=0,
        new_stock=12,
        reason="Carga inicial por importación masiva Excel",
    )
    assert mv.reason == "Carga inicial por importación masiva Excel"


def test_wompi_signature_header_checksum_fallback():
    secret = "events_secret_header_fallback"
    ts = int(datetime.now(timezone.utc).timestamp())
    raw = f"tx99APPROVED7900000{ts}{secret}"
    checksum = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    payload = {
        "event": "transaction.updated",
        "timestamp": ts,
        "data": {
            "transaction": {
                "id": "tx99",
                "status": "APPROVED",
                "amount_in_cents": 7900000,
            }
        },
        "signature": {
            "properties": ["transaction.id", "transaction.status", "transaction.amount_in_cents"],
        },
    }
    assert verify_wompi_event_signature(payload, secret, header_checksum=checksum) is True
    assert verify_wompi_event_signature(payload, secret, header_checksum="bad") is False
