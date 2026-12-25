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
