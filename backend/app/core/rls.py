"""
PostgreSQL Row-Level Security (RLS) engine for 360PARTES.

Enforces multi-tenant isolation directly inside PostgreSQL's C query planner & executor
using a dedicated non-superuser role (`app_rls_role`, NOSUPERUSER NOBYPASSRLS) activated
per-transaction via `SET LOCAL ROLE app_rls_role` + transaction-scoped GUCs:
  - app.rls_bypass ('on' | 'off')
  - app.current_owner_id (UUID)
  - app.current_user_id (UUID)
  - app.allowed_business_ids (comma-separated UUID list)

Startup migrations, SuperAdmin, login/session bootstrap, Wompi webhooks, public catalog,
and B2B portal keep working without lockouts, while EVERY authenticated Owner/Employee
request is strictly isolated at the database engine level — even across mid-request
`db.commit()` boundaries thanks to the SQLAlchemy `after_begin` session hook.
"""
from __future__ import annotations

import logging
from typing import Iterable, Optional
import uuid

from sqlalchemy import event, text
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncSession

logger = logging.getLogger("360partes.rls")

RLS_ROLE_NAME = "app_rls_role"

# 26 tablas con aislamiento estricto por business_id
RLS_BUSINESS_TABLES: tuple[str, ...] = (
    "accounts_payable",
    "brands",
    "cash_sessions",
    "categories",
    "commercial_documents",
    "coupons",
    "customers",
    "debt_payments",
    "debts",
    "document_sequences",
    "electronic_documents",
    "expenses",
    "fiscal_configs",
    "fiscal_resolutions",
    "inventory_movements",
    "payment_gateway_configs",
    "payment_links",
    "payment_transactions",
    "payments",
    "product_batches",
    "product_bundles",
    "products",
    "purchases",
    "sales",
    "stock_reservations",
    "suppliers",
)

# 6 tablas con aislamiento estricto por owner_id
RLS_OWNER_TABLES: tuple[str, ...] = (
    "ai_memories",
    "custom_role_templates",
    "saved_bi_reports",
    "staff_configs",
    "tenant_api_keys",
    "tenant_webhooks",
)

# 2 tablas hijas protegidas transitivamente a través de su padre RLS
RLS_CHILD_TABLES: tuple[tuple[str, str, str], ...] = (
    ("sale_details", "sales", "sale_id"),
    ("purchase_details", "purchases", "purchase_id"),
)

# Total de tablas protegidas por RLS (26 + 6 + 2 + audit_logs + businesses = 36)
ALL_RLS_PROTECTED_TABLES: tuple[str, ...] = (
    *RLS_BUSINESS_TABLES,
    *RLS_OWNER_TABLES,
    "sale_details",
    "purchase_details",
    "audit_logs",
    "businesses",
)


def build_rls_bootstrap_statements() -> list[str]:
    """Genera sentencias DDL idempotentes para crear app_rls_role y activar RLS en 36 tablas."""
    stmts: list[str] = [
        # 1. Rol no-superusuario que jamás puede omitir RLS (NOBYPASSRLS)
        f"""
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '{RLS_ROLE_NAME}') THEN
                CREATE ROLE {RLS_ROLE_NAME} NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
            ELSE
                ALTER ROLE {RLS_ROLE_NAME} NOLOGIN NOSUPERUSER NOBYPASSRLS;
            END IF;
        END
        $$;
        """.strip(),
        f"GRANT USAGE ON SCHEMA public TO {RLS_ROLE_NAME}",
        f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {RLS_ROLE_NAME}",
        f"GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO {RLS_ROLE_NAME}",
        f"ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO {RLS_ROLE_NAME}",
        f"ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO {RLS_ROLE_NAME}",
    ]

    biz_pred = (
        "current_setting('app.rls_bypass', true) = 'on' OR ("
        "NULLIF(current_setting('app.allowed_business_ids', true), '') IS NOT NULL AND "
        "business_id = ANY(string_to_array(current_setting('app.allowed_business_ids', true), ',')::uuid[])"
        ")"
    )
    for tbl in RLS_BUSINESS_TABLES:
        stmts.append(f'ALTER TABLE "{tbl}" ENABLE ROW LEVEL SECURITY')
        stmts.append(f'ALTER TABLE "{tbl}" FORCE ROW LEVEL SECURITY')
        stmts.append(f'DROP POLICY IF EXISTS "rls_{tbl}_tenant" ON "{tbl}"')
        stmts.append(
            f'CREATE POLICY "rls_{tbl}_tenant" ON "{tbl}" FOR ALL '
            f'USING ({biz_pred}) WITH CHECK ({biz_pred})'
        )

    owner_pred = (
        "current_setting('app.rls_bypass', true) = 'on' OR ("
        "NULLIF(current_setting('app.current_owner_id', true), '') IS NOT NULL AND "
        "owner_id = NULLIF(current_setting('app.current_owner_id', true), '')::uuid"
        ")"
    )
    for tbl in RLS_OWNER_TABLES:
        stmts.append(f'ALTER TABLE "{tbl}" ENABLE ROW LEVEL SECURITY')
        stmts.append(f'ALTER TABLE "{tbl}" FORCE ROW LEVEL SECURITY')
        stmts.append(f'DROP POLICY IF EXISTS "rls_{tbl}_owner" ON "{tbl}"')
        stmts.append(
            f'CREATE POLICY "rls_{tbl}_owner" ON "{tbl}" FOR ALL '
            f'USING ({owner_pred}) WITH CHECK ({owner_pred})'
        )

    for child_tbl, parent_tbl, fk_col in RLS_CHILD_TABLES:
        child_pred = (
            "current_setting('app.rls_bypass', true) = 'on' OR "
            f'EXISTS (SELECT 1 FROM "{parent_tbl}" p WHERE p.id = "{child_tbl}"."{fk_col}")'
        )
        stmts.append(f'ALTER TABLE "{child_tbl}" ENABLE ROW LEVEL SECURITY')
        stmts.append(f'ALTER TABLE "{child_tbl}" FORCE ROW LEVEL SECURITY')
        stmts.append(f'DROP POLICY IF EXISTS "rls_{child_tbl}_parent" ON "{child_tbl}"')
        stmts.append(
            f'CREATE POLICY "rls_{child_tbl}_parent" ON "{child_tbl}" FOR ALL '
            f'USING ({child_pred}) WITH CHECK ({child_pred})'
        )

    # audit_logs: business_id puede ser NULL en acciones a nivel dueño
    audit_pred = (
        "current_setting('app.rls_bypass', true) = 'on' OR ("
        "business_id IS NOT NULL AND "
        "NULLIF(current_setting('app.allowed_business_ids', true), '') IS NOT NULL AND "
        "business_id = ANY(string_to_array(current_setting('app.allowed_business_ids', true), ',')::uuid[])"
        ") OR ("
        "business_id IS NULL AND "
        "NULLIF(current_setting('app.current_user_id', true), '') IS NOT NULL AND "
        "user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid"
        ")"
    )
    stmts.extend(
        [
            'ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY',
            'ALTER TABLE "audit_logs" FORCE ROW LEVEL SECURITY',
            'DROP POLICY IF EXISTS "rls_audit_logs_tenant" ON "audit_logs"',
            f'CREATE POLICY "rls_audit_logs_tenant" ON "audit_logs" FOR ALL USING ({audit_pred}) WITH CHECK ({audit_pred})',
        ]
    )

    # businesses: lectura/edición/borrado estricta por id permitido; INSERT permitido a dueños autenticados
    biz_self_pred = (
        "current_setting('app.rls_bypass', true) = 'on' OR ("
        "NULLIF(current_setting('app.allowed_business_ids', true), '') IS NOT NULL AND "
        "id = ANY(string_to_array(current_setting('app.allowed_business_ids', true), ',')::uuid[])"
        ")"
    )
    biz_insert_pred = (
        "current_setting('app.rls_bypass', true) = 'on' OR "
        "NULLIF(current_setting('app.current_owner_id', true), '') IS NOT NULL"
    )
    stmts.extend(
        [
            'ALTER TABLE "businesses" ENABLE ROW LEVEL SECURITY',
            'ALTER TABLE "businesses" FORCE ROW LEVEL SECURITY',
            'DROP POLICY IF EXISTS "rls_businesses_select" ON "businesses"',
            'DROP POLICY IF EXISTS "rls_businesses_insert" ON "businesses"',
            'DROP POLICY IF EXISTS "rls_businesses_update" ON "businesses"',
            'DROP POLICY IF EXISTS "rls_businesses_delete" ON "businesses"',
            f'CREATE POLICY "rls_businesses_select" ON "businesses" FOR SELECT USING ({biz_self_pred})',
            f'CREATE POLICY "rls_businesses_insert" ON "businesses" FOR INSERT WITH CHECK ({biz_insert_pred})',
            f'CREATE POLICY "rls_businesses_update" ON "businesses" FOR UPDATE USING ({biz_self_pred}) WITH CHECK ({biz_self_pred})',
            f'CREATE POLICY "rls_businesses_delete" ON "businesses" FOR DELETE USING ({biz_self_pred})',
        ]
    )

    return stmts


async def ensure_postgresql_rls(conn: AsyncConnection) -> None:
    """Aplica el rol y políticas RLS en PostgreSQL de forma idempotente al iniciar la API."""
    for sql in build_rls_bootstrap_statements():
        await conn.execute(text(sql))
    logger.info(
        "PostgreSQL RLS active on %d tenant tables (enforced via role '%s').",
        len(ALL_RLS_PROTECTED_TABLES),
        RLS_ROLE_NAME,
    )


def _format_uuid_csv(values: Iterable[uuid.UUID | str]) -> str:
    seen: list[str] = []
    seen_set: set[str] = set()
    for v in values:
        if not v:
            continue
        s = str(v).strip()
        if s and s not in seen_set:
            seen_set.add(s)
            seen.append(s)
    return ",".join(seen)


def _apply_ctx_on_sync_connection(connection, ctx: dict) -> None:
    """Aplica SET LOCAL ROLE + variables de sesión sobre una conexión sincrónica (hook after_begin)."""
    if connection.dialect.name != "postgresql":
        return
    if ctx.get("bypass"):
        connection.execute(text("RESET ROLE"))
        connection.execute(text("SELECT set_config('app.rls_bypass', 'on', true)"))
        return

    connection.execute(text(f"SET LOCAL ROLE {RLS_ROLE_NAME}"))
    connection.execute(
        text(
            "SELECT "
            "set_config('app.rls_bypass', 'off', true), "
            "set_config('app.current_owner_id', :owner_id, true), "
            "set_config('app.current_user_id', :user_id, true), "
            "set_config('app.allowed_business_ids', :biz_ids, true)"
        ),
        {
            "owner_id": ctx.get("owner_id") or "",
            "user_id": ctx.get("user_id") or "",
            "biz_ids": _format_uuid_csv(ctx.get("allowed_business_ids") or ()),
        },
    )


def register_rls_session_hooks(sync_session_cls) -> None:
    """
    Garantiza que si un endpoint hace `await db.commit()` a mitad de petición,
    la siguiente transacción en esa misma sesión vuelva a activar RLS automáticamente.
    """
    if getattr(sync_session_cls, "_rls_hook_registered", False):
        return

    @event.listens_for(sync_session_cls, "after_begin")
    def _on_after_begin(session, transaction, connection):
        ctx = session.info.get("rls_ctx")
        if not ctx:
            return
        _apply_ctx_on_sync_connection(connection, ctx)

    setattr(sync_session_cls, "_rls_hook_registered", True)


async def apply_rls_context(
    db: AsyncSession,
    *,
    owner_id: Optional[uuid.UUID | str],
    user_id: Optional[uuid.UUID | str],
    allowed_business_ids: Iterable[uuid.UUID | str],
    bypass: bool = False,
) -> None:
    """Activa el contexto RLS en la sesión y transacción actual de PostgreSQL."""
    ctx = {
        "bypass": bool(bypass),
        "owner_id": str(owner_id) if owner_id else "",
        "user_id": str(user_id) if user_id else "",
        "allowed_business_ids": [str(b) for b in allowed_business_ids if b],
    }
    db.info["rls_ctx"] = ctx

    bind = db.get_bind()
    if bind is not None and bind.dialect.name != "postgresql":
        return

    if bypass:
        await db.execute(text("RESET ROLE"))
        await db.execute(text("SELECT set_config('app.rls_bypass', 'on', true)"))
        return

    await db.execute(text(f"SET LOCAL ROLE {RLS_ROLE_NAME}"))
    await db.execute(
        text(
            "SELECT "
            "set_config('app.rls_bypass', 'off', true), "
            "set_config('app.current_owner_id', :owner_id, true), "
            "set_config('app.current_user_id', :user_id, true), "
            "set_config('app.allowed_business_ids', :biz_ids, true)"
        ),
        {
            "owner_id": ctx["owner_id"],
            "user_id": ctx["user_id"],
            "biz_ids": _format_uuid_csv(ctx["allowed_business_ids"]),
        },
    )


async def allow_business_in_rls_context(
    db: AsyncSession,
    business_id: uuid.UUID | str,
) -> None:
    """Añade una sede recién creada al contexto RLS activo antes de commit/refresh."""
    ctx = db.info.get("rls_ctx")
    if not ctx or ctx.get("bypass"):
        return
    bid_str = str(business_id)
    allowed = list(ctx.get("allowed_business_ids") or [])
    if bid_str not in allowed:
        allowed.append(bid_str)
    await apply_rls_context(
        db,
        owner_id=ctx.get("owner_id"),
        user_id=ctx.get("user_id"),
        allowed_business_ids=allowed,
        bypass=False,
    )
