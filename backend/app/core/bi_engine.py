"""
Motor puro de agregación para el Constructor Visual de Reportes BI.
Agrupa registros por dimensión y calcula métricas sin dependencias de BD.
"""

from datetime import datetime, timedelta, timezone
from typing import Any, Optional


def resolve_bi_since(date_range: str) -> Optional[datetime]:
    """Devuelve fecha inicial UTC naive compatible con columnas TIMESTAMP WITHOUT TIME ZONE."""
    now = datetime.now(timezone.utc).replace(tzinfo=None)
    if date_range == "7d":
        return now - timedelta(days=7)
    if date_range == "30d":
        return now - timedelta(days=30)
    if date_range == "90d":
        return now - timedelta(days=90)
    if date_range == "year":
        return now - timedelta(days=365)
    return None


def aggregate_bi_rows(
    records: list[dict[str, Any]],
    group_field: str,
    metric: str,
) -> dict[str, Any]:
    buckets: dict[str, dict[str, float]] = {}
    for rec in records:
        raw_label = rec.get(group_field)
        label = str(raw_label).strip() if raw_label not in (None, "") else "Sin clasificar"
        if label not in buckets:
            buckets[label] = {"sum": 0.0, "count": 0.0, "secondary": 0.0}
        buckets[label]["count"] += 1.0
        buckets[label]["sum"] += float(rec.get("value") or 0.0)
        buckets[label]["secondary"] += float(rec.get("secondary") or 0.0)

    out_rows: list[dict[str, Any]] = []
    for label, acc in buckets.items():
        if metric == "count":
            val = acc["count"]
        elif metric == "avg_ticket":
            val = round(acc["sum"] / acc["count"], 2) if acc["count"] > 0 else 0.0
        elif metric == "sum_discount":
            val = round(acc["secondary"], 2)
        else:
            val = round(acc["sum"], 2)
        out_rows.append(
            {
                "label": label,
                "value": round(val, 2),
                "count": int(acc["count"]),
                "sum_total": round(acc["sum"], 2),
            }
        )

    is_chronological = group_field in ("day", "month")
    if is_chronological:
        out_rows.sort(key=lambda r: r["label"])
    else:
        out_rows.sort(key=lambda r: r["value"], reverse=True)

    grand_total = round(sum(r["value"] for r in out_rows), 2)
    total_count = sum(r["count"] for r in out_rows)
    for r in out_rows:
        r["share_pct"] = round((r["value"] / grand_total) * 100.0, 1) if grand_total > 0 else 0.0

    return {
        "rows": out_rows[:50],
        "total_value": grand_total,
        "total_count": total_count,
    }
