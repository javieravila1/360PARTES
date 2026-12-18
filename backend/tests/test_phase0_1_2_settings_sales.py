import asyncio
from types import SimpleNamespace
import uuid
from unittest.mock import AsyncMock, MagicMock

from app.core.secrets import (
    decrypt_bytes,
    decrypt_secret,
    encrypt_bytes,
    encrypt_secret,
    mask_secret,
)
from app.core.settings_resolver import (
    INDUSTRY_CUSTOM_FIELD_PRESETS,
    deep_merge_dict,
    resolve_effective_settings,
)
from app.infrastructure.database.models.document_sequence import DocumentSequence
from app.infrastructure.services.sequence_service import next_document_number


def test_fernet_secret_roundtrip_and_masking():
    raw = "prv_prod_super_secret_token_987654321"
    enc = encrypt_secret(raw)
    assert enc is not None and enc != raw
    assert decrypt_secret(enc) == raw
    masked = mask_secret(raw)
    assert masked.endswith("4321")
    assert "super_secret" not in masked

    blob = b"\x30\x82\x01\x02p12-certificate-payload"
    enc_blob = encrypt_bytes(blob)
    assert decrypt_bytes(enc_blob) == blob


def test_deep_merge_and_settings_inheritance():
    country_defaults = {
        "localization": {
            "country_iso2": "MX",
            "currency": "MXN",
            "currency_symbol": "$",
            "locale": "es-MX",
            "timezone": "America/Mexico_City",
        },
        "tax": {"name": "IVA", "default_rate": 16.0},
    }
    tenant_cfg = SimpleNamespace(
        industry_type="REPUESTOS",
        localization_config={"decimal_places": 2},
        tax_config={"enabled": True, "prices_include_tax": False},
        receipt_config={},
        inventory_rules={"allow_negative_stock": True, "max_discount_pct_staff": 15.0},
        catalogs_config={},
        custom_fields_schema=None,
        notifications_config={},
        ai_config={},
        maps_config={},
    )
    business = {
        "tax": {"default_rate": 8.0},  # Zona fronteriza override por sede
        "receipt": {"paper_width": "58mm", "footer_text": "Sede Norte"},
    }

    eff = resolve_effective_settings(country_defaults, tenant_cfg, business)
    assert eff["localization"]["currency"] == "MXN"
    assert eff["localization"]["timezone"] == "America/Mexico_City"
    assert eff["localization"]["decimal_places"] == 2
    assert eff["tax"]["enabled"] is True
    assert eff["tax"]["prices_include_tax"] is False
    assert eff["tax"]["default_rate"] == 8.0
    assert eff["receipt"]["paper_width"] == "58mm"
    assert eff["receipt"]["footer_text"] == "Sede Norte"
    assert eff["inventory_rules"]["allow_negative_stock"] is True
    assert eff["inventory_rules"]["max_discount_pct_staff"] == 15.0

    merged = deep_merge_dict({"a": {"x": 1, "y": 2}}, {"a": {"y": 9}})
    assert merged == {"a": {"x": 1, "y": 9}}


def test_industry_custom_field_presets():
    assert "REPUESTOS" in INDUSTRY_CUSTOM_FIELD_PRESETS
    assert "FARMACIA" in INDUSTRY_CUSTOM_FIELD_PRESETS
    assert "MODA" in INDUSTRY_CUSTOM_FIELD_PRESETS
    assert "TECNOLOGIA" in INDUSTRY_CUSTOM_FIELD_PRESETS
    assert len(INDUSTRY_CUSTOM_FIELD_PRESETS["REPUESTOS"]) >= 2
    assert all("key" in f and "label" in f for f in INDUSTRY_CUSTOM_FIELD_PRESETS["REPUESTOS"])


def test_next_document_number_increments_atomically():
    biz_id = uuid.uuid4()
    seq = DocumentSequence(
        business_id=biz_id,
        doc_type="INVOICE",
        prefix="FV-",
        current_number=41,
        padding=6,
        is_active=True,
    )
    mock_result = MagicMock()
    mock_result.scalar_one_or_none.return_value = seq

    db = AsyncMock()
    db.execute = AsyncMock(return_value=mock_result)

    async def _run():
        num1 = await next_document_number(db, biz_id, "INVOICE")
        num2 = await next_document_number(db, biz_id, "INVOICE")
        return num1, num2

    n1, n2 = asyncio.run(_run())
    assert n1 == ("FV-000042", 42)
    assert n2 == ("FV-000043", 43)
    assert seq.current_number == 43


def test_multitenant_opt_in_modules_and_non_breaking_defaults():
    """Tenants existentes sin contratar módulos nuevos no los tienen activos ni sufren bloqueos por defecto."""
    from app.core.permissions import merge_modules

    legacy_tenant_mods = {"dashboard": True, "pos": True, "inventory": True}
    merged = merge_modules(legacy_tenant_mods)
    # Módulos base siguen activos
    assert merged["dashboard"] is True
    assert merged["pos"] is True
    assert merged["inventory"] is True
    # Módulos premium son OPT-IN (False por defecto hasta contratarlos)
    assert merged["online_payments"] is False
    assert merged["electronic_invoicing"] is False
    assert merged["geo_maps"] is False
    assert merged["ai_copilot"] is False

    # Defaults operativos no bloquean ventas de usuarios existentes
    eff = resolve_effective_settings(None, None, None)
    assert eff["tax"]["enabled"] is False
    assert eff["inventory_rules"]["block_sale_below_cost"] is False
    assert eff["inventory_rules"]["enforce_min_price"] is False
    assert eff["inventory_rules"]["max_discount_pct_staff"] == 100.0
