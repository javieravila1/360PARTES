"""
Motor puro de agregación BI Enterprise para 360PARTES.
Soporta:
- Agregación clásica (compatibilidad 100% con aggregate_bi_rows)
- Múltiples métricas simultáneas (hasta 4) con SUM / AVG / COUNT / MIN / MAX
- Desglose cruzado / Tabla dinámica (Pivot por segunda dimensión)
- Filtros avanzados dinámicos (contains, equals, neq, gt, gte, lt, lte) y rango de fechas
- Ordenamiento configurable, Top N y Drill-down de registros detallados con huella SHA-256
"""

from datetime import datetime, timedelta, timezone
import hashlib
import json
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


def parse_iso_date_bound(raw: Optional[str], end_of_day: bool = False) -> Optional[datetime]:
    if not raw or not str(raw).strip():
        return None
    clean = str(raw).strip()[:10]
    try:
        dt = datetime.strptime(clean, "%Y-%m-%d")
        if end_of_day:
            return dt.replace(hour=23, minute=59, second=59, microsecond=999999)
        return dt
    except ValueError:
        return None


def aggregate_bi_rows(
    records: list[dict[str, Any]],
    group_field: str,
    metric: str,
) -> dict[str, Any]:
    """Motor clásico (conservado 100% compatible para clientes/tests existentes)."""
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


def _to_float_safe(val: Any) -> Optional[float]:
    if val is None or val == "":
        return None
    try:
        return float(val)
    except (TypeError, ValueError):
        return None


def apply_dynamic_filters(
    records: list[dict[str, Any]],
    filters: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Aplica condiciones dinámicas (contains, equals, neq, gt, gte, lt, lte) sobre registros."""
    active = [
        f for f in (filters or [])
        if isinstance(f, dict) and f.get("field") and f.get("value") not in (None, "")
    ]
    if not active:
        return records

    filtered: list[dict[str, Any]] = []
    for rec in records:
        matched = True
        for f in active:
            field = str(f["field"])
            op = str(f.get("operator") or "contains").lower()
            target_raw = f.get("value")
            val = rec.get(field)

            if op in ("gt", "gte", "lt", "lte"):
                nv = _to_float_safe(val)
                nt = _to_float_safe(target_raw)
                if nv is None or nt is None:
                    matched = False
                elif op == "gt" and not (nv > nt):
                    matched = False
                elif op == "gte" and not (nv >= nt):
                    matched = False
                elif op == "lt" and not (nv < nt):
                    matched = False
                elif op == "lte" and not (nv <= nt):
                    matched = False
            else:
                sv = str(val if val is not None else "").strip().lower()
                st = str(target_raw).strip().lower()
                if op == "equals" and sv != st:
                    matched = False
                elif op == "neq" and sv == st:
                    matched = False
                elif op == "contains" and st not in sv:
                    matched = False
            if not matched:
                break
        if matched:
            filtered.append(rec)
    return filtered


def _compute_agg(values: list[float], agg: str) -> float:
    if not values:
        return 0.0
    a = (agg or "sum").lower()
    if a == "count":
        return float(len(values))
    if a == "avg":
        return round(sum(values) / len(values), 2)
    if a == "min":
        return round(min(values), 2)
    if a == "max":
        return round(max(values), 2)
    return round(sum(values), 2)


AGG_LABELS_ES = {
    "sum": "Suma",
    "avg": "Promedio",
    "count": "Conteo",
    "min": "Mínimo",
    "max": "Máximo",
}


def run_advanced_bi_aggregation(
    records: list[dict[str, Any]],
    *,
    group_by: str,
    metrics: list[dict[str, Any]],
    pivot_by: Optional[str] = None,
    filters: Optional[list[dict[str, Any]]] = None,
    sort_by: Optional[str] = None,
    sort_dir: str = "desc",
    top_n: int = 10,
    detail_columns: Optional[list[dict[str, str]]] = None,
    max_detail_rows: int = 250,
) -> dict[str, Any]:
    """
    Ejecuta agregación BI Enterprise:
    - Filtros dinámicos
    - Múltiples métricas (hasta 4) con agregación independiente
    - Pivot / Desglose cruzado opcional
    - KPIs globales, porcentaje de participación y detalle de registros con huella SHA-256
    """
    clean_records = apply_dynamic_filters(records, filters or [])
    active_metrics = (metrics or [])[:4]
    if not active_metrics:
        active_metrics = [{"key": "total", "agg": "sum", "label": "Total", "format": "money"}]

    # Agrupar por dimensión principal (Eje X)
    groups: dict[str, list[dict[str, Any]]] = {}
    pivot_totals: dict[str, float] = {}
    use_pivot = bool(pivot_by and pivot_by != group_by)
    primary_metric = active_metrics[0]
    primary_key = str(primary_metric["key"])
    primary_agg = str(primary_metric.get("agg") or "sum").lower()

    for rec in clean_records:
        raw_g = rec.get(group_by)
        g_label = str(raw_g).strip() if raw_g not in (None, "") else "Sin clasificar"
        groups.setdefault(g_label, []).append(rec)

        if use_pivot:
            raw_p = rec.get(str(pivot_by))
            p_label = str(raw_p).strip() if raw_p not in (None, "") else "Sin clasificar"
            val = 1.0 if primary_key == "count" else float(rec.get(primary_key) or 0.0)
            pivot_totals[p_label] = pivot_totals.get(p_label, 0.0) + val

    # Top 8 columnas pivot para mantener legibilidad visual en tablas y gráficos apilados
    pivot_columns: list[str] = []
    if use_pivot:
        pivot_columns = [
            k for k, _ in sorted(pivot_totals.items(), key=lambda kv: kv[1], reverse=True)[:8]
        ]

    rows: list[dict[str, Any]] = []
    for g_label, grp_recs in groups.items():
        row: dict[str, Any] = {
            "label": g_label,
            "count": len(grp_recs),
        }
        for m in active_metrics:
            mk = str(m["key"])
            ma = str(m.get("agg") or "sum").lower()
            if mk == "count":
                m_val = float(len(grp_recs))
            else:
                vals = [float(r.get(mk) or 0.0) for r in grp_recs]
                m_val = _compute_agg(vals, ma)
            row[f"m_{mk}"] = round(m_val, 2)

        # Compatibilidad con campo `value` / `sum_total` del motor clásico
        row["value"] = row[f"m_{primary_key}"]
        row["sum_total"] = row[f"m_{primary_key}"]

        if use_pivot and pivot_columns:
            pivot_map: dict[str, float] = {}
            for p_col in pivot_columns:
                sub = [
                    r for r in grp_recs
                    if (str(r.get(str(pivot_by))).strip() if r.get(str(pivot_by)) not in (None, "") else "Sin clasificar") == p_col
                ]
                if primary_key == "count":
                    p_val = float(len(sub))
                else:
                    p_val = _compute_agg([float(r.get(primary_key) or 0.0) for r in sub], primary_agg)
                pivot_map[p_col] = round(p_val, 2)
                row[f"p_{p_col}"] = round(p_val, 2)
            row["pivot"] = pivot_map

        rows.append(row)

    # Ordenamiento
    reverse = (sort_dir or "desc").lower() != "asc"
    is_chrono = group_by in ("day", "month")
    if sort_by == "label":
        rows.sort(key=lambda r: str(r["label"]).lower(), reverse=reverse)
    elif sort_by == "count":
        rows.sort(key=lambda r: r["count"], reverse=reverse)
    elif sort_by and f"m_{sort_by}" in (rows[0] if rows else {}):
        rows.sort(key=lambda r: r[f"m_{sort_by}"], reverse=reverse)
    elif is_chrono and not sort_by:
        rows.sort(key=lambda r: str(r["label"]))
    else:
        rows.sort(key=lambda r: r["value"], reverse=reverse)

    total_groups = len(rows)
    if top_n and top_n > 0:
        rows = rows[:top_n]

    # Porcentaje de participación respecto al total de la métrica principal
    primary_sum = sum(max(0.0, float(r["value"])) for r in rows)
    for r in rows:
        r["share_pct"] = round((max(0.0, float(r["value"])) / primary_sum) * 100.0, 1) if primary_sum > 0 else 0.0

    # KPIs globales calculados sobre el universo filtrado completo
    kpis: list[dict[str, Any]] = [
        {
            "key": "records_count",
            "label": "Registros analizados",
            "agg_label": "Total",
            "value": len(clean_records),
            "format": "number",
        }
    ]
    for m in active_metrics:
        mk = str(m["key"])
        ma = str(m.get("agg") or "sum").lower()
        if mk == "count":
            kv = float(len(clean_records))
        else:
            vals = [float(r.get(mk) or 0.0) for r in clean_records]
            kv = _compute_agg(vals, ma)
        kpis.append(
            {
                "key": mk,
                "label": m.get("label") or mk,
                "agg_label": AGG_LABELS_ES.get(ma, ma.upper()),
                "value": round(kv, 2),
                "format": m.get("format") or ("number" if mk == "count" else "money"),
            }
        )

    # Preparar tabla de detalle con `_group_key` para cross-filtering instantáneo en UI
    cols = detail_columns or []
    col_keys = [c["key"] for c in cols]
    detail_rows: list[dict[str, Any]] = []
    for rec in clean_records[:max_detail_rows]:
        raw_g = rec.get(group_by)
        g_label = str(raw_g).strip() if raw_g not in (None, "") else "Sin clasificar"
        d_row: dict[str, Any] = {"_group_key": g_label}
        if use_pivot:
            raw_p = rec.get(str(pivot_by))
            d_row["_pivot_key"] = str(raw_p).strip() if raw_p not in (None, "") else "Sin clasificar"
        for ck in col_keys:
            d_row[ck] = rec.get(ck)
        detail_rows.append(d_row)

    # Huella SHA-256 de integridad ejecutiva
    fingerprint_payload = json.dumps(
        {"count": len(clean_records), "kpis": kpis, "rows": rows[:30]},
        sort_keys=True,
        default=str,
    ).encode("utf-8")
    sha256_fp = hashlib.sha256(fingerprint_payload).hexdigest()

    return {
        "rows": rows,
        "total_groups": total_groups,
        "total_value": round(kpis[1]["value"], 2) if len(kpis) > 1 else 0.0,
        "total_count": len(clean_records),
        "kpis": kpis,
        "metrics": active_metrics,
        "pivot_by": pivot_by if use_pivot else None,
        "pivot_columns": pivot_columns,
        "detail_columns": cols,
        "detail_rows": detail_rows,
        "sha256_fingerprint": sha256_fp,
    }
