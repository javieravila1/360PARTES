from app.core.bi_engine import aggregate_bi_rows


def test_aggregate_bi_rows_sum_count_avg_and_share():
    records = [
        {"category": "Frenos", "value": 120000, "secondary": 10000},
        {"category": "Frenos", "value": 80000, "secondary": 5000},
        {"category": "Lubricantes", "value": 50000, "secondary": 0},
        {"category": "", "value": 50000, "secondary": 0},
    ]

    res_sum = aggregate_bi_rows(records, "category", "sum_total")
    assert res_sum["total_value"] == 300000.0
    assert res_sum["total_count"] == 4
    assert res_sum["rows"][0]["label"] == "Frenos"
    assert res_sum["rows"][0]["value"] == 200000.0
    assert res_sum["rows"][0]["share_pct"] == 66.7
    assert any(r["label"] == "Sin clasificar" for r in res_sum["rows"])

    res_avg = aggregate_bi_rows(records, "category", "avg_ticket")
    frenos_avg = next(r for r in res_avg["rows"] if r["label"] == "Frenos")
    assert frenos_avg["value"] == 100000.0

    res_disc = aggregate_bi_rows(records, "category", "sum_discount")
    frenos_disc = next(r for r in res_disc["rows"] if r["label"] == "Frenos")
    assert frenos_disc["value"] == 15000.0


def test_aggregate_bi_rows_chronological_sort_for_day_and_month():
    records = [
        {"day": "2026-12-25", "value": 90000},
        {"day": "2026-12-23", "value": 150000},
        {"day": "2026-12-24", "value": 50000},
    ]
    res = aggregate_bi_rows(records, "day", "sum_total")
    assert [r["label"] for r in res["rows"]] == ["2026-12-23", "2026-12-24", "2026-12-25"]


def test_bi_resolve_since_returns_naive_utc_for_postgres():
    from app.core.bi_engine import resolve_bi_since

    for period in ("7d", "30d", "90d", "year"):
        dt = resolve_bi_since(period)
        assert dt is not None
        assert dt.tzinfo is None
    assert resolve_bi_since("all") is None


def test_new_premium_modules_default_disabled_and_registered_as_addons():
    from app.core.billing import ADDON_MODULES
    from app.core.permissions import MODULES_CATALOG, merge_modules

    new_addons = {"bi_builder", "commercial_docs", "customer_portal"}
    assert new_addons.issubset(ADDON_MODULES)

    catalog_by_key = {m["key"]: m for m in MODULES_CATALOG}
    merged_default = merge_modules(None)
    for key in new_addons:
        assert key in catalog_by_key
        assert catalog_by_key[key]["default"] is False
        assert merged_default[key] is False


def test_deep_personalization_approval_rules_and_defaults():
    from app.core.settings_resolver import (
        default_operational_settings,
        evaluate_approval_requirement,
    )

    defaults = default_operational_settings("REPUESTOS")
    assert defaults["receipt"]["template_style"] == "classic"
    assert defaults["public_catalog"]["catalog_theme"] == "modern"
    assert "form_rules" in defaults["workspace_customization"]
    assert len(defaults["workspace_customization"]["process_workflows"]["purchase_stages"]) == 4
    assert len(defaults["workspace_customization"]["process_workflows"]["return_stages"]) == 4

    rules = {
        "expense_pin_threshold": 500000,
        "discount_pin_threshold_pct": 15,
        "return_max_days_without_pin": 7,
    }
    req_exp, _ = evaluate_approval_requirement(rules, "expense", amount=600000)
    ok_exp, _ = evaluate_approval_requirement(rules, "expense", amount=200000)
    assert req_exp is True and ok_exp is False

    req_disc, _ = evaluate_approval_requirement(rules, "discount", discount_pct=22.5)
    ok_disc, _ = evaluate_approval_requirement(rules, "discount", discount_pct=10.0)
    assert req_disc is True and ok_disc is False

    req_ret, _ = evaluate_approval_requirement(rules, "return", days_elapsed=14)
    ok_ret, _ = evaluate_approval_requirement(rules, "return", days_elapsed=3)
    assert req_ret is True and ok_ret is False


def test_advanced_bi_engine_multi_metric_pivot_filters_and_fingerprint():
    from app.core.bi_engine import run_advanced_bi_aggregation

    records = [
        {"category": "Frenos", "payment_method": "EFECTIVO", "total": 120000, "profit": 40000, "folio": "FAC-01"},
        {"category": "Frenos", "payment_method": "NEQUI", "total": 80000, "profit": 25000, "folio": "FAC-02"},
        {"category": "Lubricantes", "payment_method": "EFECTIVO", "total": 50000, "profit": 15000, "folio": "FAC-03"},
        {"category": "Filtros", "payment_method": "TARJETA", "total": 20000, "profit": 5000, "folio": "FAC-04"},
    ]

    res = run_advanced_bi_aggregation(
        records,
        group_by="category",
        pivot_by="payment_method",
        metrics=[
            {"key": "total", "agg": "sum", "label": "Valor vendido", "format": "money"},
            {"key": "profit", "agg": "sum", "label": "Utilidad", "format": "money"},
        ],
        filters=[{"field": "total", "operator": "gte", "value": "50000"}],
        sort_by="total",
        sort_dir="desc",
        top_n=10,
        detail_columns=[
            {"key": "folio", "label": "Folio", "format": "text"},
            {"key": "total", "label": "Total", "format": "money"},
        ],
    )

    # Filtros excluye FAC-04 (20.000 < 50.000)
    assert res["total_count"] == 3
    assert len(res["rows"]) == 2
    assert res["rows"][0]["label"] == "Frenos"
    assert res["rows"][0]["m_total"] == 200000.0
    assert res["rows"][0]["m_profit"] == 65000.0
    assert res["rows"][0]["pivot"]["EFECTIVO"] == 120000.0
    assert res["rows"][0]["pivot"]["NEQUI"] == 80000.0
    assert set(res["pivot_columns"]) == {"EFECTIVO", "NEQUI"}
    assert len(res["kpis"]) == 3  # Registros analizados + Valor vendido + Utilidad
    assert len(res["detail_rows"]) == 3
    assert res["detail_rows"][0]["_group_key"] == "Frenos"
    assert len(res["sha256_fingerprint"]) == 64
