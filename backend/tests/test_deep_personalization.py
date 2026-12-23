from datetime import datetime, timezone

from app.core.message_templates import render_message_template
from app.core.permissions import (
    DEFAULT_DASHBOARD_WIDGETS,
    DEFAULT_EMPLOYEE_OPERATIONAL_RULES,
    is_within_work_schedule,
    merge_dashboard_widgets,
    merge_employee_operational_rules,
)
from app.core.settings_resolver import (
    DEFAULT_BARCODE_LABEL_CONFIG,
    DEFAULT_NOTIFICATIONS_CONFIG,
    DEFAULT_RECEIPT_CONFIG,
    resolve_effective_settings,
)


def test_merge_dashboard_widgets_defaults_and_overrides():
    merged = merge_dashboard_widgets({"low_stock": False, "unknown_key": True})
    assert merged["low_stock"] is False
    assert merged["kpis"] is True
    assert merged["quick_actions"] is True
    assert "unknown_key" not in merged
    assert set(merged.keys()) == set(DEFAULT_DASHBOARD_WIDGETS.keys())


def test_merge_employee_operational_rules_strips_pin_hash_by_default():
    rules = merge_employee_operational_rules(
        {
            "hide_costs_and_margins": True,
            "max_discount_pct": 140,
            "supervisor_pin_hash": "$2b$12$fakehashvalue",
            "work_schedule_enabled": True,
            "work_schedule_start": "08:00",
            "work_schedule_end": "18:00",
            "work_schedule_days": [1, 2, 3, 4, 5],
        },
        include_hash=False,
    )
    assert rules["hide_costs_and_margins"] is True
    assert rules["max_discount_pct"] == 100.0
    assert rules["has_supervisor_pin"] is True
    assert "supervisor_pin_hash" not in rules
    assert rules["work_schedule_days"] == [1, 2, 3, 4, 5]


def test_merge_employee_operational_rules_preserves_hash_when_requested():
    rules = merge_employee_operational_rules(
        {"max_discount_pct": -5, "supervisor_pin_hash": "$2b$12$kept"},
        include_hash=True,
    )
    assert rules["max_discount_pct"] == 0.0
    assert rules["supervisor_pin_hash"] == "$2b$12$kept"
    assert rules["has_supervisor_pin"] is True


def test_is_within_work_schedule_cases():
    # Disabled schedule always allows access
    ok, _ = is_within_work_schedule(DEFAULT_EMPLOYEE_OPERATIONAL_RULES)
    assert ok is True

    # Monday 2026-05-04 15:00 UTC == 10:00 America/Bogota (weekday 0)
    monday_10am_bogota = datetime(2026, 5, 4, 15, 0, tzinfo=timezone.utc)
    # Monday 2026-05-05 03:00 UTC == 22:00 America/Bogota (Monday night)
    monday_10pm_bogota = datetime(2026, 5, 5, 3, 0, tzinfo=timezone.utc)
    # Sunday 2026-05-03 16:00 UTC == 11:00 America/Bogota (weekday 6)
    sunday_11am_bogota = datetime(2026, 5, 3, 16, 0, tzinfo=timezone.utc)

    rules = {
        "work_schedule_enabled": True,
        "work_schedule_start": "08:00",
        "work_schedule_end": "18:00",
        "work_schedule_days": [1, 2, 3, 4, 5, 6],
        "work_schedule_timezone": "America/Bogota",
    }

    ok_in, reason_in = is_within_work_schedule(rules, now_utc=monday_10am_bogota)
    assert ok_in is True
    assert reason_in == ""

    ok_late, reason_late = is_within_work_schedule(rules, now_utc=monday_10pm_bogota)
    assert ok_late is False
    assert "08:00" in reason_late and "18:00" in reason_late

    ok_sun, reason_sun = is_within_work_schedule(rules, now_utc=sunday_11am_bogota)
    assert ok_sun is False
    assert "día" in reason_sun.lower() or "horario" in reason_sun.lower()


def test_is_within_work_schedule_overnight_shift():
    rules = {
        "work_schedule_enabled": True,
        "work_schedule_start": "22:00",
        "work_schedule_end": "06:00",
        "work_schedule_days": [1, 2, 3, 4, 5, 6, 7],
        "work_schedule_timezone": "America/Bogota",
    }
    # 23:00 Bogota == 04:00 UTC next day
    late_night = datetime(2026, 5, 5, 4, 0, tzinfo=timezone.utc)
    # 12:00 Bogota == 17:00 UTC
    midday = datetime(2026, 5, 5, 17, 0, tzinfo=timezone.utc)

    assert is_within_work_schedule(rules, now_utc=late_night)[0] is True
    assert is_within_work_schedule(rules, now_utc=midday)[0] is False


def test_render_message_template_replaces_placeholders_safely():
    tpl = "Hola {cliente}, tu factura {factura} en {empresa} es por {total}. {desconocida}"
    rendered = render_message_template(
        tpl,
        {
            "cliente": "María",
            "factura": "FAC-001",
            "empresa": "AutoMax",
            "total": "$95.000",
        },
    )
    assert "María" in rendered
    assert "FAC-001" in rendered
    assert "AutoMax" in rendered
    assert "$95.000" in rendered


def test_resolve_effective_settings_includes_new_personalization_sections():
    class DummyTenant:
        localization_config = None
        tax_config = None
        receipt_config = {"logo_alignment": "left", "show_watermark": True}
        barcode_label_config = {"size": "60x40mm", "show_logo": True}
        inventory_rules = None
        catalogs_config = None
        custom_fields_schema = [{"key": "oem", "label": "OEM", "type": "text"}]
        customer_custom_fields_schema = [{"key": "placa", "label": "Placa", "type": "text"}]
        sale_custom_fields_schema = [{"key": "km", "label": "Kilometraje", "type": "number"}]
        notifications_config = {
            "message_templates": {"email_brand_footer": "Firma Custom"}
        }
        ai_config = None
        maps_config = None

    eff = resolve_effective_settings(tenant_cfg=DummyTenant())
    assert eff["receipt"]["logo_alignment"] == "left"
    assert eff["receipt"]["show_watermark"] is True
    assert eff["receipt"]["paper_width"] == DEFAULT_RECEIPT_CONFIG["paper_width"]
    assert eff["barcode_label"]["size"] == "60x40mm"
    assert eff["barcode_label"]["show_logo"] is True
    assert eff["barcode_label"]["price_prefix"] == DEFAULT_BARCODE_LABEL_CONFIG["price_prefix"]
    assert eff["customer_custom_fields_schema"][0]["key"] == "placa"
    assert eff["sale_custom_fields_schema"][0]["key"] == "km"
    assert eff["notifications"]["message_templates"]["email_brand_footer"] == "Firma Custom"
    assert (
        eff["notifications"]["message_templates"]["whatsapp_sale_receipt"]
        == DEFAULT_NOTIFICATIONS_CONFIG["message_templates"]["whatsapp_sale_receipt"]
    )
