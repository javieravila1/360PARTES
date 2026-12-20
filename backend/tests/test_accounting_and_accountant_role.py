import pytest

from app.core.permissions import (
    STAFF_ROLE_PRESETS,
    is_readonly_accountant_permissions,
)
from app.infrastructure.services.accounting_export import (
    build_accounting_export_rows,
    rows_to_csv_bom,
)


def test_accountant_preset_exists_and_is_strictly_readonly():
    preset = next((p for p in STAFF_ROLE_PRESETS if p["key"] == "accountant_readonly"), None)
    assert preset is not None
    assert preset.get("is_free_accountant") is True
    assert is_readonly_accountant_permissions(preset["permissions_matrix"]) is True


def test_readonly_accountant_rejects_write_permissions():
    assert is_readonly_accountant_permissions({"sales": {"view": True, "create": True}}) is False
    assert is_readonly_accountant_permissions({"products": {"view": True, "delete": True}}) is False
    assert is_readonly_accountant_permissions({}) is False
    assert is_readonly_accountant_permissions({"sales": {"view": True}, "reports": {"view": True}}) is True


@pytest.mark.parametrize("fmt", ["standard", "siigo", "alegra", "world_office"])
def test_accounting_export_formats_produce_valid_rows_and_csv_bom(fmt: str):
    sales = [
        {
            "document_number": "FEV-1001",
            "date": "2026-12-15",
            "third_party_id": "901482310",
            "third_party_name": "Taller El Roble S.A.S.",
            "subtotal": 100000.0,
            "tax": 19000.0,
            "discount": 0.0,
            "total": 119000.0,
            "payment_method": "ONLINE_WOMPI",
            "status": "PAID",
            "cufe": "abc123cufe",
            "notes": "Venta de repuestos",
        }
    ]
    purchases = [
        {
            "document_number": "FC-55",
            "date": "2026-12-10",
            "third_party_id": "800123456",
            "third_party_name": "Importadora Andina",
            "subtotal": 50000.0,
            "tax": 9500.0,
            "discount": 0.0,
            "total": 59500.0,
            "payment_method": "TRANSFER",
            "status": "PAID",
            "notes": "Lote diciembre",
        }
    ]
    expenses = [
        {
            "document_number": "GS-001",
            "date": "2026-12-12",
            "third_party_id": "N/A",
            "third_party_name": "Servicios Públicos",
            "category": "SERVICIOS",
            "description": "Energía local",
            "total": 180000.0,
            "payment_method": "TRANSFER",
        }
    ]

    headers, rows = build_accounting_export_rows(fmt, "Sede Centro", sales, expenses, purchases)
    assert len(headers) >= 10
    assert len(rows) == 3  # 1 venta + 1 compra + 1 gasto
    for r in rows:
        assert len(r) == len(headers)

    csv_bytes = rows_to_csv_bom(headers, rows)
    assert csv_bytes.startswith(b"\xef\xbb\xbf")  # UTF-8 BOM para Excel en español
    decoded = csv_bytes.decode("utf-8-sig")
    assert "FEV-1001" in decoded
    assert "Importadora Andina" in decoded
    assert "Energía local" in decoded


def test_accounting_export_rejects_unknown_format():
    with pytest.raises(ValueError):
        build_accounting_export_rows("desconocido", "Sede", [], [], [])
