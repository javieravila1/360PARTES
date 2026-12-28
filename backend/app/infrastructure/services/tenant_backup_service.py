from __future__ import annotations

import csv
from dataclasses import dataclass
from datetime import date, datetime, timezone
from decimal import Decimal
import gzip
import hashlib
import io
import json
from typing import Any, Callable, Optional
import uuid
import zipfile

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.infrastructure.database.models.ai_memory import AIMemory
from app.infrastructure.database.models.audit import AuditLog
from app.infrastructure.database.models.bi_report import SavedBiReport
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.business_user import BusinessRole, BusinessUser
from app.infrastructure.database.models.cash import CashSession
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.commercial_doc import CommercialDocument
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.debt import Debt, DebtPayment
from app.infrastructure.database.models.document_sequence import DocumentSequence
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.fiscal import ElectronicDocument, FiscalResolution
from app.infrastructure.database.models.inventory import InventoryMovement, ProductBatch
from app.infrastructure.database.models.payable import AccountPayable, Payment
from app.infrastructure.database.models.payments import PaymentLink, PaymentTransaction
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.promotions import Coupon, ProductBundle
from app.infrastructure.database.models.purchase import Purchase, PurchaseDetail
from app.infrastructure.database.models.saas_platform import CustomRoleTemplate
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.staff_config import StaffConfig
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User


# Columnas que JAMÁS se exportan en un respaldo de tenant (credenciales, secretos cifrados, tokens)
REDACTED_COLUMNS: dict[str, set[str]] = {
    "users": {"hashed_password", "reset_pin", "reset_pin_expires_at"},
    "tenant_configs": {
        "ai_custom_api_key_encrypted",
        "maps_api_key_encrypted",
    },
}

# Tablas excluidas deliberadamente por pertenecer a plataforma global o contener llaves privadas/sesiones
EXCLUDED_SENSITIVE_TABLES: list[str] = [
    "saas_plans",
    "saas_billing_events",
    "system_settings",
    "error_logs",
    "user_sessions",
    "password_history",
    "payment_gateway_configs",
    "fiscal_configs",
    "tenant_api_keys",
    "tenant_webhooks",
    "notifications",
]


@dataclass(frozen=True)
class TenantTableSpec:
    table_name: str
    model: Any
    scope: str  # "owner_users" | "owner" | "businesses" | "business_or_owner" | "sale_details" | "purchase_details"


# Orden topológico estricto respetando llaves foráneas para restauración limpia en PostgreSQL
TENANT_EXPORT_TABLES: list[TenantTableSpec] = [
    TenantTableSpec("users", User, "owner_users"),
    TenantTableSpec("tenant_configs", TenantConfig, "owner"),
    TenantTableSpec("businesses", Business, "businesses"),
    TenantTableSpec("business_users", BusinessUser, "businesses"),
    TenantTableSpec("staff_configs", StaffConfig, "owner"),
    TenantTableSpec("custom_role_templates", CustomRoleTemplate, "owner"),
    TenantTableSpec("document_sequences", DocumentSequence, "businesses"),
    TenantTableSpec("brands", Brand, "businesses"),
    TenantTableSpec("categories", Category, "businesses"),
    TenantTableSpec("products", Product, "businesses"),
    TenantTableSpec("product_batches", ProductBatch, "businesses"),
    TenantTableSpec("inventory_movements", InventoryMovement, "businesses"),
    TenantTableSpec("customers", Customer, "businesses"),
    TenantTableSpec("suppliers", Supplier, "businesses"),
    TenantTableSpec("coupons", Coupon, "businesses"),
    TenantTableSpec("product_bundles", ProductBundle, "businesses"),
    TenantTableSpec("cash_sessions", CashSession, "businesses"),
    TenantTableSpec("sales", Sale, "businesses"),
    TenantTableSpec("sale_details", SaleDetail, "sale_details"),
    TenantTableSpec("purchases", Purchase, "businesses"),
    TenantTableSpec("purchase_details", PurchaseDetail, "purchase_details"),
    TenantTableSpec("debts", Debt, "businesses"),
    TenantTableSpec("debt_payments", DebtPayment, "businesses"),
    TenantTableSpec("accounts_payable", AccountPayable, "businesses"),
    TenantTableSpec("payments", Payment, "businesses"),
    TenantTableSpec("expenses", Expense, "businesses"),
    TenantTableSpec("commercial_documents", CommercialDocument, "businesses"),
    TenantTableSpec("fiscal_resolutions", FiscalResolution, "businesses"),
    TenantTableSpec("electronic_documents", ElectronicDocument, "businesses"),
    TenantTableSpec("payment_links", PaymentLink, "businesses"),
    TenantTableSpec("payment_transactions", PaymentTransaction, "businesses"),
    TenantTableSpec("saved_bi_reports", SavedBiReport, "owner"),
    TenantTableSpec("ai_memories", AIMemory, "owner"),
    TenantTableSpec("audit_logs", AuditLog, "businesses"),
]


def _sanitize_nested_secrets(table_name: str, col_name: str, value: Any) -> Any:
    """Elimina secretos incrustados en JSONB (ej. contraseña SMTP cifrada en tenant_configs)."""
    if table_name == "tenant_configs" and col_name == "smtp_config" and isinstance(value, dict):
        cleaned = dict(value)
        cleaned.pop("password_encrypted", None)
        cleaned.pop("password", None)
        return cleaned
    return value


def serialize_value_for_json(value: Any) -> Any:
    if value is None:
        return None
    if isinstance(value, (uuid.UUID,)):
        return str(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return float(value)
    if hasattr(value, "value") and not isinstance(value, (dict, list, str, bytes)):
        return value.value
    if isinstance(value, bytes):
        return value.decode("utf-8", errors="replace")
    return value


def map_sqlalchemy_type_to_pg_ddl(col) -> str:
    """Convierte un tipo de columna SQLAlchemy a tipo PostgreSQL portable (sin ENUMs externos)."""
    type_cls = type(col.type).__name__.upper()
    type_str = str(col.type).upper()

    if "UUID" in type_cls or "UUID" in type_str:
        return "UUID"
    if "JSON" in type_cls or "JSON" in type_str:
        return "JSONB"
    if "BOOL" in type_cls or "BOOL" in type_str:
        return "BOOLEAN"
    if "ENUM" in type_cls or "ENUM" in type_str:
        return "TEXT"
    if "BIGINT" in type_cls or "BIGINT" in type_str:
        return "BIGINT"
    if "INT" in type_cls or "INT" in type_str:
        return "INTEGER"
    if "NUMERIC" in type_cls or "DECIMAL" in type_cls or "NUMERIC" in type_str or "DECIMAL" in type_str:
        prec = getattr(col.type, "precision", None)
        scale = getattr(col.type, "scale", None)
        if prec and scale is not None:
            return f"NUMERIC({int(prec)}, {int(scale)})"
        return "NUMERIC"
    if "FLOAT" in type_cls or "DOUBLE" in type_cls or "REAL" in type_cls:
        return "DOUBLE PRECISION"
    if "DATETIME" in type_cls or "TIMESTAMP" in type_cls or "TIMESTAMP" in type_str:
        return "TIMESTAMPTZ"
    if type_cls == "DATE" or type_str == "DATE":
        return "DATE"
    return "TEXT"


def build_create_table_ddl(
    table_name: str,
    columns: list[str],
    column_defs: Optional[list[dict[str, Any]]] = None,
    json_cols: Optional[set[str]] = None,
) -> str:
    """Construye una sentencia CREATE TABLE IF NOT EXISTS portable para PostgreSQL vacío."""
    json_cols = json_cols or set()
    defs_by_name = {d["name"]: d for d in (column_defs or [])}
    lines: list[str] = []
    pk_cols: list[str] = []

    for col_name in columns:
        meta = defs_by_name.get(col_name)
        if meta:
            pg_type = meta.get("pg_type") or ("JSONB" if col_name in json_cols else "TEXT")
            is_pk = bool(meta.get("primary_key"))
            nullable = bool(meta.get("nullable", True))
        else:
            pg_type = "JSONB" if col_name in json_cols else ("UUID" if col_name == "id" else "TEXT")
            is_pk = col_name == "id"
            nullable = not is_pk

        if is_pk:
            pk_cols.append(col_name)
        null_sql = " NOT NULL" if (is_pk or not nullable) else ""
        lines.append(f'    "{col_name}" {pg_type}{null_sql}')

    if pk_cols:
        pk_list = ", ".join(f'"{c}"' for c in pk_cols)
        lines.append(f"    PRIMARY KEY ({pk_list})")

    body = ",\n".join(lines)
    return f'CREATE TABLE IF NOT EXISTS "{table_name}" (\n{body}\n);'


def format_sql_literal(value: Any, is_json_col: bool = False) -> str:
    """Escapa un valor Python como literal PostgreSQL seguro sin riesgo de inyección SQL."""
    if value is None:
        return "NULL"
    if is_json_col or isinstance(value, (dict, list)):
        raw_json = json.dumps(value, ensure_ascii=False, default=serialize_value_for_json)
        escaped = raw_json.replace("'", "''")
        return f"'{escaped}'::jsonb"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, (int, float, Decimal)):
        return str(value)
    if hasattr(value, "value") and not isinstance(value, str):
        value = value.value
    if isinstance(value, (uuid.UUID, datetime, date)):
        text_val = value.isoformat() if isinstance(value, (datetime, date)) else str(value)
        return "'" + text_val.replace("'", "''") + "'"
    text_val = str(value).replace("\x00", "")
    escaped = text_val.replace("'", "''")
    return f"'{escaped}'"


def _row_to_clean_dict(table_name: str, model: Any, obj: Any) -> tuple[list[str], dict[str, Any], set[str]]:
    redacted = REDACTED_COLUMNS.get(table_name, set())
    columns: list[str] = []
    json_cols: set[str] = set()
    row_dict: dict[str, Any] = {}
    for col in model.__table__.columns:
        if col.name in redacted:
            continue
        columns.append(col.name)
        type_str = str(col.type).upper()
        if "JSON" in type_str:
            json_cols.add(col.name)
        raw_val = getattr(obj, col.name, None)
        clean_val = _sanitize_nested_secrets(table_name, col.name, raw_val)
        row_dict[col.name] = clean_val
    return columns, row_dict, json_cols


async def resolve_owner_scope(
    db: AsyncSession, owner_id: uuid.UUID
) -> tuple[list[uuid.UUID], list[uuid.UUID], list[dict[str, Any]], Optional[TenantConfig]]:
    """
    Resuelve estrictamente el universo de IDs que pertenecen al dueño autenticado:
    - business_ids donde tiene rol OWNER
    - staff_user_ids vinculados exclusivamente a sus sedes (nunca superadmins ni otros dueños)
    """
    biz_rows = (
        await db.execute(
            select(Business)
            .join(BusinessUser, BusinessUser.business_id == Business.id)
            .where(
                BusinessUser.user_id == owner_id,
                BusinessUser.role == BusinessRole.OWNER,
            )
            .order_by(Business.created_at.asc())
        )
    ).scalars().all()

    biz_ids = [b.id for b in biz_rows]
    biz_meta = [
        {"id": str(b.id), "name": b.name, "currency": b.currency or "COP", "is_active": bool(b.is_active)}
        for b in biz_rows
    ]

    staff_ids: list[uuid.UUID] = []
    if biz_ids:
        emp_rows = (
            await db.execute(
                select(BusinessUser.user_id)
                .where(
                    BusinessUser.business_id.in_(biz_ids),
                    BusinessUser.role == BusinessRole.EMPLOYEE,
                    BusinessUser.user_id != owner_id,
                )
                .distinct()
            )
        ).scalars().all()
        staff_ids = list(emp_rows)

    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_id))
    ).scalar_one_or_none()

    return biz_ids, staff_ids, biz_meta, cfg


async def collect_tenant_dataset(
    db: AsyncSession, owner: User
) -> dict[str, Any]:
    """Recopila únicamente los datos de las tablas pertenecientes al dueño autenticado."""
    biz_ids, staff_ids, biz_meta, cfg = await resolve_owner_scope(db, owner.id)
    allowed_user_ids = [owner.id] + [uid for uid in staff_ids if uid != owner.id]

    sale_ids: list[uuid.UUID] = []
    purchase_ids: list[uuid.UUID] = []
    if biz_ids:
        sale_ids = list(
            (await db.execute(select(Sale.id).where(Sale.business_id.in_(biz_ids)))).scalars().all()
        )
        purchase_ids = list(
            (await db.execute(select(Purchase.id).where(Purchase.business_id.in_(biz_ids)))).scalars().all()
        )

    tables_data: list[dict[str, Any]] = []
    total_rows = 0

    for spec in TENANT_EXPORT_TABLES:
        model = spec.model
        stmt = None
        if spec.scope == "owner_users":
            stmt = select(model).where(model.id.in_(allowed_user_ids))
        elif spec.scope == "owner":
            stmt = select(model).where(model.owner_id == owner.id)
        elif spec.scope == "businesses":
            if not biz_ids:
                objs = []
            elif spec.table_name == "businesses":
                stmt = select(model).where(model.id.in_(biz_ids))
            else:
                stmt = select(model).where(model.business_id.in_(biz_ids))
        elif spec.scope == "sale_details":
            if sale_ids:
                stmt = select(model).where(model.sale_id.in_(sale_ids))
            else:
                objs = []
        elif spec.scope == "purchase_details":
            if purchase_ids:
                stmt = select(model).where(model.purchase_id.in_(purchase_ids))
            else:
                objs = []

        if stmt is not None:
            if hasattr(model, "created_at"):
                stmt = stmt.order_by(model.created_at.asc())
            objs = (await db.execute(stmt)).scalars().all()

        redacted = REDACTED_COLUMNS.get(spec.table_name, set())
        visible_cols = [c for c in model.__table__.columns if c.name not in redacted]
        columns = [c.name for c in visible_cols]
        json_cols = {
            c.name
            for c in visible_cols
            if "JSON" in str(c.type).upper()
        }
        column_defs = [
            {
                "name": c.name,
                "pg_type": map_sqlalchemy_type_to_pg_ddl(c),
                "nullable": bool(c.nullable),
                "primary_key": bool(c.primary_key),
            }
            for c in visible_cols
        ]

        rows: list[dict[str, Any]] = []
        for obj in objs:
            _, row_dict, _ = _row_to_clean_dict(spec.table_name, model, obj)
            rows.append(row_dict)

        total_rows += len(rows)
        tables_data.append(
            {
                "table_name": spec.table_name,
                "columns": columns,
                "column_defs": column_defs,
                "json_cols": json_cols,
                "rows": rows,
            }
        )

    brand_name = (cfg.brand_name if cfg and cfg.brand_name else None) or "360PARTES"
    slug = (cfg.slug if cfg and cfg.slug else None) or f"tenant-{str(owner.id)[:8]}"

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "owner_id": str(owner.id),
        "owner_email": owner.email,
        "owner_name": f"{owner.first_name or ''} {owner.last_name or ''}".strip(),
        "brand_name": brand_name,
        "slug": slug,
        "businesses": biz_meta,
        "tables": tables_data,
        "total_rows": total_rows,
        "excluded_sensitive_tables": EXCLUDED_SENSITIVE_TABLES,
    }


def render_tenant_sql_gzip(dataset: dict[str, Any]) -> bytes:
    """Genera un archivo .sql.gz restaurable en PostgreSQL vacío con esquema (CREATE TABLE IF NOT EXISTS) y filas del tenant."""
    buf = io.StringIO()
    buf.write("-- =====================================================================\n")
    buf.write("-- 360PARTES · Respaldo SQL Aislado por Propietario (Multi-Tenant Safe)\n")
    buf.write(f"-- Empresa: {dataset['brand_name']} ({dataset['slug']})\n")
    buf.write(f"-- Propietario: {dataset['owner_email']} ({dataset['owner_id']})\n")
    buf.write(f"-- Generado (UTC): {dataset['generated_at']}\n")
    buf.write(f"-- Sedes incluidas: {len(dataset['businesses'])} | Registros totales: {dataset['total_rows']}\n")
    buf.write("-- Incluye: CREATE TABLE IF NOT EXISTS (34 tablas del tenant) + datos aislados.\n")
    buf.write("-- Seguridad: Excluye tablas globales, secretos/llaves privadas y hashes de contraseña.\n")
    buf.write("-- =====================================================================\n\n")
    buf.write("BEGIN;\n")
    buf.write("SET standard_conforming_strings = on;\n\n")

    buf.write("-- =====================================================================\n")
    buf.write("-- 1. ESTRUCTURA PORTABLE DE TABLAS DEL TENANT (RESTAURABLE EN BD VACÍA)\n")
    buf.write("-- =====================================================================\n\n")
    for tbl in dataset["tables"]:
        tname = tbl["table_name"]
        cols = tbl["columns"]
        if not cols:
            continue
        ddl = build_create_table_ddl(
            tname,
            cols,
            column_defs=tbl.get("column_defs"),
            json_cols=tbl.get("json_cols"),
        )
        buf.write(f"{ddl}\n\n")

    buf.write("-- =====================================================================\n")
    buf.write("-- 2. REGISTROS AISLADOS DEL PROPIETARIO\n")
    buf.write("-- =====================================================================\n\n")
    for tbl in dataset["tables"]:
        tname = tbl["table_name"]
        cols = tbl["columns"]
        json_cols = tbl["json_cols"]
        rows = tbl["rows"]
        buf.write(f"-- Tabla: {tname} ({len(rows)} registros)\n")
        if not rows:
            buf.write("-- (sin registros)\n\n")
            continue

        col_list = ", ".join(f'"{c}"' for c in cols)
        for row in rows:
            vals = ", ".join(
                format_sql_literal(row.get(c), is_json_col=(c in json_cols)) for c in cols
            )
            buf.write(f'INSERT INTO "{tname}" ({col_list}) VALUES ({vals}) ON CONFLICT DO NOTHING;\n')
        buf.write("\n")

    buf.write("COMMIT;\n")
    raw_bytes = buf.getvalue().encode("utf-8")
    return gzip.compress(raw_bytes, compresslevel=6)


def render_tenant_portable_zip(dataset: dict[str, Any]) -> bytes:
    """Genera un paquete .zip con CSV (compatible Excel UTF-8 BOM), JSON y manifest.json con SHA-256."""
    mem = io.BytesIO()
    table_manifest: list[dict[str, Any]] = []

    with zipfile.ZipFile(mem, mode="w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
        for tbl in dataset["tables"]:
            tname = tbl["table_name"]
            cols = tbl["columns"]
            rows = tbl["rows"]

            # 1. JSON estructurado
            json_rows = [
                {c: serialize_value_for_json(r.get(c)) for c in cols}
                for r in rows
            ]
            json_bytes = json.dumps(json_rows, ensure_ascii=False, indent=2).encode("utf-8")
            zf.writestr(f"json/{tname}.json", json_bytes)

            # 2. CSV con UTF-8 BOM para abrir directo en Microsoft Excel sin dañar tildes/ñ
            csv_buf = io.StringIO()
            writer = csv.writer(csv_buf)
            writer.writerow(cols)
            for jr in json_rows:
                row_cells = []
                for c in cols:
                    v = jr.get(c)
                    if isinstance(v, (dict, list)):
                        row_cells.append(json.dumps(v, ensure_ascii=False))
                    elif v is None:
                        row_cells.append("")
                    else:
                        row_cells.append(str(v))
                writer.writerow(row_cells)
            csv_bytes = ("\ufeff" + csv_buf.getvalue()).encode("utf-8")
            zf.writestr(f"csv/{tname}.csv", csv_bytes)

            table_manifest.append(
                {
                    "table": tname,
                    "row_count": len(rows),
                    "columns": cols,
                    "json_sha256": hashlib.sha256(json_bytes).hexdigest(),
                    "csv_sha256": hashlib.sha256(csv_bytes).hexdigest(),
                }
            )

        manifest = {
            "format": "360PARTES-TENANT-PORTABLE-BACKUP-V1",
            "generated_at": dataset["generated_at"],
            "brand_name": dataset["brand_name"],
            "slug": dataset["slug"],
            "owner_id": dataset["owner_id"],
            "owner_email": dataset["owner_email"],
            "owner_name": dataset["owner_name"],
            "businesses": dataset["businesses"],
            "total_tables": len(table_manifest),
            "total_rows": dataset["total_rows"],
            "excluded_sensitive_tables": dataset["excluded_sensitive_tables"],
            "tables": table_manifest,
        }
        zf.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False, indent=2).encode("utf-8"))

        readme = (
            f"RESPALDO PORTABLE 360PARTES — {dataset['brand_name']}\n"
            f"Generado (UTC): {dataset['generated_at']}\n"
            f"Propietario: {dataset['owner_email']}\n"
            f"Sedes incluidas: {len(dataset['businesses'])}\n"
            f"Registros totales: {dataset['total_rows']}\n\n"
            "CONTENIDO DEL PAQUETE:\n"
            "- csv/           : Un archivo CSV por tabla listo para abrir en Excel o Power BI.\n"
            "- json/          : Datos estructurados en JSON para integraciones o migraciones.\n"
            "- manifest.json  : Índice de integridad con conteo de filas y hashes SHA-256.\n\n"
            "SEGURIDAD:\n"
            "Este respaldo incluye exclusivamente la información perteneciente a tus sedes.\n"
            "Por seguridad se omiten hashes de contraseña, sesiones activas y llaves privadas de pasarelas/DIAN.\n"
        )
        zf.writestr("README.txt", readme.encode("utf-8"))

    return mem.getvalue()
