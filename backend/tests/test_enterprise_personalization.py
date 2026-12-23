from app.core.pricing_engine import (
    DEFAULT_PRICE_LISTS,
    normalize_price_lists,
    resolve_unit_price,
)
from app.core.settings_resolver import (
    resolve_effective_settings,
    sanitize_smtp_config,
)


def test_pricing_engine_default_and_customer_list():
    res_pub = resolve_unit_price(100000, DEFAULT_PRICE_LISTS, "public", qty=1)
    assert res_pub["unit_price"] == 100000.0
    assert res_pub["applied_list_id"] == "public"
    assert res_pub["is_volume_tier"] is False

    res_ws = resolve_unit_price(100000, DEFAULT_PRICE_LISTS, "workshop", qty=2)
    assert res_ws["unit_price"] == 90000.0
    assert res_ws["applied_list_id"] == "workshop"
    assert res_ws["is_volume_tier"] is False


def test_pricing_engine_automatic_volume_tier_and_product_override():
    # At qty=6, wholesale (-18%) triggers automatically even when public is selected
    res_vol = resolve_unit_price(100000, DEFAULT_PRICE_LISTS, "public", qty=6)
    assert res_vol["unit_price"] == 82000.0
    assert res_vol["applied_list_id"] == "wholesale"
    assert res_vol["is_volume_tier"] is True

    # Explicit fixed product override for workshop takes precedence
    res_ov = resolve_unit_price(
        100000,
        DEFAULT_PRICE_LISTS,
        "workshop",
        qty=2,
        product_overrides={"workshop": 85000},
    )
    assert res_ov["unit_price"] == 85000.0
    assert res_ov["applied_list_id"] == "workshop"


def test_normalize_price_lists_clamps_values_and_ensures_default():
    lists = normalize_price_lists(
        [
            {"id": "VIP", "name": "VIP", "discount_pct": 120, "min_qty": 0, "is_default": False},
        ]
    )
    assert len(lists) == 1
    assert lists[0]["id"] == "vip"
    assert lists[0]["discount_pct"] == 95.0
    assert lists[0]["min_qty"] == 1
    assert lists[0]["is_default"] is True


def test_sanitize_smtp_config_never_exposes_encrypted_password():
    sanitized = sanitize_smtp_config(
        {
            "enabled": True,
            "host": "smtp.zoho.com",
            "port": 465,
            "username": "facturacion@automax.co",
            "password_encrypted": "gAAAAAB_secret_token",
            "from_email": "facturacion@automax.co",
            "from_name": "AutoMax",
            "use_tls": True,
        }
    )
    assert sanitized["enabled"] is True
    assert sanitized["host"] == "smtp.zoho.com"
    assert sanitized["has_password"] is True
    assert "password_encrypted" not in sanitized
    assert "password" not in sanitized


def test_resolve_effective_settings_merges_enterprise_and_branch_overrides():
    class DummyTenant:
        industry_type = "REPUESTOS"
        localization_config = None
        tax_config = {"enabled": True, "name": "IVA", "default_rate": 19}
        receipt_config = {
            "header_text": "Cabecera Dueño",
            "show_signature": True,
            "signature_label": "Gerencia General",
        }
        barcode_label_config = None
        price_lists_config = [
            {"id": "pub", "name": "Público", "discount_pct": 0, "min_qty": 1, "is_default": True},
            {"id": "vip", "name": "VIP", "discount_pct": 15, "min_qty": 1, "is_default": False},
        ]
        public_catalog_config = {"enabled": True, "whatsapp_number": "3103690094"}
        workspace_customization = {"nav_labels": {"clientes": "Talleres"}, "hidden_nav_keys": ["contabilidad"]}
        automations_config = {"daily_closing_enabled": True, "daily_closing_hour": "21:00"}
        smtp_config = {"enabled": True, "host": "smtp.gmail.com", "password_encrypted": "enc"}
        inventory_rules = None
        catalogs_config = None
        custom_fields_schema = None
        customer_custom_fields_schema = None
        sale_custom_fields_schema = None
        notifications_config = None
        ai_config = None
        maps_config = None

    branch_override = {
        "receipt": {"header_text": "Cabecera Sede Norte"},
        "tax": {"default_rate": 5},
    }
    eff = resolve_effective_settings(tenant_cfg=DummyTenant(), business_settings=branch_override)

    # Branch override wins over tenant, while keeping non-overridden tenant keys
    assert eff["receipt"]["header_text"] == "Cabecera Sede Norte"
    assert eff["receipt"]["show_signature"] is True
    assert eff["receipt"]["signature_label"] == "Gerencia General"
    assert eff["tax"]["default_rate"] == 5
    assert eff["tax"]["enabled"] is True

    # Enterprise pillars resolved cleanly
    assert len(eff["price_lists"]) == 2
    assert eff["public_catalog"]["enabled"] is True
    assert eff["workspace_customization"]["nav_labels"]["clientes"] == "Talleres"
    assert eff["automations"]["daily_closing_hour"] == "21:00"
    assert eff["smtp"]["has_password"] is True
    assert "password_encrypted" not in eff["smtp"]
