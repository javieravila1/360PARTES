from __future__ import annotations

import csv
import io
from typing import Any, Dict, List, Tuple

VALID_FORMATS = {"standard", "siigo", "alegra", "world_office"}


def build_accounting_export_rows(
    fmt: str,
    business_name: str,
    sales_rows: List[Dict[str, Any]],
    expense_rows: List[Dict[str, Any]],
    purchase_rows: List[Dict[str, Any]],
) -> Tuple[List[str], List[List[Any]]]:
    """Construye encabezados y filas en formato Estándar, Siigo Nube, Alegra o World Office."""
    clean_fmt = (fmt or "standard").strip().lower()
    if clean_fmt not in VALID_FORMATS:
        raise ValueError(f"Formato no soportado: {fmt}. Usa standard, siigo, alegra o world_office.")

    if clean_fmt == "siigo":
        headers = [
            "Tipo Comprobante",
            "Consecutivo",
            "Fecha (YYYY-MM-DD)",
            "Identificación Tercero",
            "Nombre Tercero",
            "Cuenta / Concepto",
            "Base Gravable",
            "IVA",
            "Descuento",
            "Total",
            "Forma de Pago",
            "CUFE / Referencia DIAN",
        ]
        rows: List[List[Any]] = []
        for s in sales_rows:
            rows.append([
                "FV",
                s["document_number"],
                s["date"],
                s["third_party_id"],
                s["third_party_name"],
                "4135 - Comercio al por mayor y menor",
                round(s["subtotal"], 2),
                round(s["tax"], 2),
                round(s["discount"], 2),
                round(s["total"], 2),
                s["payment_method"],
                s["cufe"],
            ])
        for p in purchase_rows:
            rows.append([
                "FC",
                p["document_number"],
                p["date"],
                p["third_party_id"],
                p["third_party_name"],
                "1435 - Compras de mercancía",
                round(p["subtotal"], 2),
                round(p["tax"], 2),
                round(p["discount"], 2),
                round(p["total"], 2),
                p["payment_method"],
                "",
            ])
        for e in expense_rows:
            rows.append([
                "CE",
                e["document_number"],
                e["date"],
                e["third_party_id"],
                e["third_party_name"],
                f"5195 - {e['category']}: {e['description']}",
                round(e["total"], 2),
                0.0,
                0.0,
                round(e["total"], 2),
                e["payment_method"],
                "",
            ])
        return headers, rows

    if clean_fmt == "alegra":
        headers = [
            "Tipo Movimiento",
            "Número",
            "Fecha",
            "Tercero",
            "Identificación",
            "Subtotal",
            "Impuesto (IVA)",
            "Descuento",
            "Total",
            "Estado",
            "Medio de Pago",
            "Observaciones / CUFE",
        ]
        rows = []
        for s in sales_rows:
            rows.append([
                "Factura de Venta",
                s["document_number"],
                s["date"],
                s["third_party_name"],
                s["third_party_id"],
                round(s["subtotal"], 2),
                round(s["tax"], 2),
                round(s["discount"], 2),
                round(s["total"], 2),
                s["status"],
                s["payment_method"],
                s["cufe"] or s["notes"],
            ])
        for p in purchase_rows:
            rows.append([
                "Factura de Proveedor",
                p["document_number"],
                p["date"],
                p["third_party_name"],
                p["third_party_id"],
                round(p["subtotal"], 2),
                round(p["tax"], 2),
                round(p["discount"], 2),
                round(p["total"], 2),
                p["status"],
                p["payment_method"],
                p["notes"],
            ])
        for e in expense_rows:
            rows.append([
                "Gasto",
                e["document_number"],
                e["date"],
                e["third_party_name"],
                e["third_party_id"],
                round(e["total"], 2),
                0.0,
                0.0,
                round(e["total"], 2),
                "PAID",
                e["payment_method"],
                f"{e['category']} - {e['description']}",
            ])
        return headers, rows

    if clean_fmt == "world_office":
        headers = [
            "Empresa",
            "Tipo Documento",
            "Número Documento",
            "Fecha",
            "NIT / CC Tercero",
            "Nombre Tercero",
            "Nota",
            "Subtotal",
            "IVA",
            "Descuento",
            "Total",
            "Forma Pago",
        ]
        rows = []
        for s in sales_rows:
            rows.append([
                business_name,
                "FV",
                s["document_number"],
                s["date"],
                s["third_party_id"],
                s["third_party_name"],
                s["cufe"] or s["notes"] or "Venta comercial",
                round(s["subtotal"], 2),
                round(s["tax"], 2),
                round(s["discount"], 2),
                round(s["total"], 2),
                s["payment_method"],
            ])
        for p in purchase_rows:
            rows.append([
                business_name,
                "FC",
                p["document_number"],
                p["date"],
                p["third_party_id"],
                p["third_party_name"],
                p["notes"] or "Compra de inventario",
                round(p["subtotal"], 2),
                round(p["tax"], 2),
                round(p["discount"], 2),
                round(p["total"], 2),
                p["payment_method"],
            ])
        for e in expense_rows:
            rows.append([
                business_name,
                "EG",
                e["document_number"],
                e["date"],
                e["third_party_id"],
                e["third_party_name"],
                f"{e['category']}: {e['description']}",
                round(e["total"], 2),
                0.0,
                0.0,
                round(e["total"], 2),
                e["payment_method"],
            ])
        return headers, rows

    headers = [
        "Sede",
        "Tipo",
        "Consecutivo",
        "Fecha",
        "NIT / Documento",
        "Tercero",
        "Detalle",
        "Base / Subtotal",
        "IVA",
        "Descuento",
        "Total",
        "Medio de Pago",
        "Estado",
        "CUFE / DIAN",
    ]
    rows = []
    for s in sales_rows:
        rows.append([
            business_name,
            "VENTA",
            s["document_number"],
            s["date"],
            s["third_party_id"],
            s["third_party_name"],
            s["notes"] or "Venta POS / Comercial",
            round(s["subtotal"], 2),
            round(s["tax"], 2),
            round(s["discount"], 2),
            round(s["total"], 2),
            s["payment_method"],
            s["status"],
            s["cufe"],
        ])
    for p in purchase_rows:
        rows.append([
            business_name,
            "COMPRA",
            p["document_number"],
            p["date"],
            p["third_party_id"],
            p["third_party_name"],
            p["notes"] or "Compra a proveedor",
            round(p["subtotal"], 2),
            round(p["tax"], 2),
            round(p["discount"], 2),
            round(p["total"], 2),
            p["payment_method"],
            p["status"],
            "",
        ])
    for e in expense_rows:
        rows.append([
            business_name,
            "GASTO",
            e["document_number"],
            e["date"],
            e["third_party_id"],
            e["third_party_name"],
            f"{e['category']} · {e['description']}",
            round(e["total"], 2),
            0.0,
            0.0,
            round(e["total"], 2),
            e["payment_method"],
            "PAID",
            "",
        ])
    return headers, rows


def rows_to_csv_bom(headers: List[str], rows: List[List[Any]]) -> bytes:
    buf = io.StringIO()
    writer = csv.writer(buf, delimiter=";")
    writer.writerow(headers)
    for r in rows:
        writer.writerow(r)
    return ("\ufeff" + buf.getvalue()).encode("utf-8")
