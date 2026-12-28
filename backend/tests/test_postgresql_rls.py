import ast
from pathlib import Path

from app.core.rls import (
    ALL_RLS_PROTECTED_TABLES,
    RLS_BUSINESS_TABLES,
    RLS_CHILD_TABLES,
    RLS_OWNER_TABLES,
    RLS_ROLE_NAME,
    _format_uuid_csv,
    build_rls_bootstrap_statements,
)


def test_rls_bootstrap_creates_non_superuser_role_and_covers_all_36_tables():
    stmts = build_rls_bootstrap_statements()
    joined = "\n".join(stmts)

    assert len(ALL_RLS_PROTECTED_TABLES) == 36
    assert RLS_ROLE_NAME == "app_rls_role"
    assert "NOSUPERUSER" in joined
    assert "NOBYPASSRLS" in joined

    for tbl in ALL_RLS_PROTECTED_TABLES:
        assert f'ALTER TABLE "{tbl}" ENABLE ROW LEVEL SECURITY' in joined
        assert f'ALTER TABLE "{tbl}" FORCE ROW LEVEL SECURITY' in joined

    for tbl in RLS_BUSINESS_TABLES:
        assert f'CREATE POLICY "rls_{tbl}_tenant"' in joined
    for tbl in RLS_OWNER_TABLES:
        assert f'CREATE POLICY "rls_{tbl}_owner"' in joined
    for child, parent, fk in RLS_CHILD_TABLES:
        assert f'CREATE POLICY "rls_{child}_parent"' in joined
        assert f'FROM "{parent}" p WHERE p.id = "{child}"."{fk}"' in joined

    # businesses permite INSERT a dueños autenticados y restringe SELECT/UPDATE/DELETE
    assert 'CREATE POLICY "rls_businesses_select"' in joined
    assert 'CREATE POLICY "rls_businesses_insert"' in joined
    assert 'CREATE POLICY "rls_businesses_update"' in joined
    assert 'CREATE POLICY "rls_businesses_delete"' in joined


def test_rls_uuid_csv_deduplicates_and_formats_cleanly():
    res = _format_uuid_csv(["aaa", "bbb", "aaa", "", "ccc"])
    assert res == "aaa,bbb,ccc"


def test_rls_wired_into_main_database_deps_and_businesses():
    root = Path(__file__).resolve().parents[1] / "app"
    main_src = (root / "main.py").read_text(encoding="utf-8")
    db_src = (root / "core" / "database.py").read_text(encoding="utf-8")
    deps_src = (root / "infrastructure" / "web" / "api" / "deps.py").read_text(encoding="utf-8")
    biz_src = (root / "infrastructure" / "web" / "api" / "endpoints" / "businesses.py").read_text(encoding="utf-8")

    for src in (main_src, db_src, deps_src, biz_src):
        ast.parse(src)

    assert "ensure_postgresql_rls" in main_src
    assert "register_rls_session_hooks" in db_src
    assert "apply_rls_context" in deps_src
    assert "allow_business_in_rls_context" in biz_src
