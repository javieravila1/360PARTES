from app.core.subdomains import (
    extract_subdomain_from_host,
    resolve_cookie_domain_for_host,
    resolve_legacy_wildcard_domain,
    resolve_expected_host_for_user,
)
from app.infrastructure.services.fiscal.factus_adapter import FactusFiscalAdapter
from app.infrastructure.services.payments.wompi_adapter import (
    compute_wompi_integrity_signature,
    verify_wompi_event_checksum,
)


def test_subdomain_extraction_and_reserved_blocking():
    assert extract_subdomain_from_host("automax.360partes.cloud") == "automax"
    assert extract_subdomain_from_host("Ferre-Norte.360partes.cloud:443") == "ferre-norte"
    assert extract_subdomain_from_host("www.360partes.cloud") is None
    assert extract_subdomain_from_host("api.360partes.cloud") is None
    assert extract_subdomain_from_host("admin.360partes.cloud") is None
    assert extract_subdomain_from_host("360partes.cloud") is None
    assert extract_subdomain_from_host("evil.otherdomain.com") is None


def test_cookie_domain_host_only_isolation_and_expected_host():
    # Cookies estrictamente host-only (None) para aislar SuperAdmin y cada subdominio de dueño
    assert resolve_cookie_domain_for_host("360partes.cloud") is None
    assert resolve_cookie_domain_for_host("automax.360partes.cloud") is None
    assert resolve_cookie_domain_for_host("localhost:8000") is None

    # Dominio wildcard legado solo para expirar cookies viejas
    assert resolve_legacy_wildcard_domain("360partes.cloud") == ".360partes.cloud"
    assert resolve_legacy_wildcard_domain("automax.360partes.cloud") == ".360partes.cloud"
    assert resolve_legacy_wildcard_domain("localhost:8000") is None

    # Enrutamiento canónico de host esperado
    assert resolve_expected_host_for_user("360partes.cloud", True, None) is None
    assert resolve_expected_host_for_user("automax.360partes.cloud", True, None) == "360partes.cloud"
    assert resolve_expected_host_for_user("360partes.cloud", False, "automax") == "automax.360partes.cloud"
    assert resolve_expected_host_for_user("automax.360partes.cloud", False, "automax") is None
    assert resolve_expected_host_for_user("localhost:5173", False, "automax") is None


def test_factus_download_prefix_by_document_type():
    assert FactusFiscalAdapter._download_prefix("INVOICE") == "bills"
    assert FactusFiscalAdapter._download_prefix("CREDIT_NOTE") == "credit-notes"
    assert FactusFiscalAdapter._download_prefix("SUPPORT_DOC") == "support-documents"


def test_wompi_integrity_and_webhook_checksum():
    sig = compute_wompi_integrity_signature("REF-100", 15000000, "COP", "prod_integrity_secret")
    assert len(sig) == 64

    import hashlib

    events_secret = "prod_events_secret_123"
    ts = 1734700000
    tx = {"id": "tx_99", "status": "APPROVED", "amount_in_cents": 15000000}
    raw_concat = f"{tx['id']}{tx['status']}{tx['amount_in_cents']}{ts}{events_secret}"
    expected_checksum = hashlib.sha256(raw_concat.encode("utf-8")).hexdigest()

    payload = {
        "event": "transaction.updated",
        "timestamp": ts,
        "data": {"transaction": tx},
        "signature": {
            "properties": ["transaction.id", "transaction.status", "transaction.amount_in_cents"],
            "checksum": expected_checksum,
        },
    }
    assert verify_wompi_event_checksum(payload, events_secret) is True
    assert verify_wompi_event_checksum(payload, "wrong_secret") is False
