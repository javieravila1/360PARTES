"""Pruebas unitarias para respaldo aislado multi-tenant (.sql.gz y .zip) y registro autoservicio."""
import ast
import gzip
import io
import json
from pathlib import Path
import zipfile

from app.infrastructure.services.tenant_backup_service import (
    EXCLUDED_SENSITIVE_TABLES,
    REDACTED_COLUMNS,
    TENANT_EXPORT_TABLES,
    format_sql_literal,
    render_tenant_portable_zip,
    render_tenant_sql_gzip,
)
from app.core.subdomains import (
    normalize_tenant_slug as _normalize_slug,
    validate_tenant_slug as _validate_slug_syntax,
)


def _sample_dataset():
    return {
        "generated_at": "2026-12-27T12:00:00+00:00",
        "owner_id": "11111111-1111-1111-1111-111111111111",
        "owner_email": "dueno@miempresa.com",
        "owner_name": "Carlos Ramírez",
        "brand_name": "AutoPartes del Caribe",
        "slug": "autopartes-caribe",
        "businesses": [
            {"id": "22222222-2222-2222-2222-222222222222", "name": "Sede Principal", "currency": "COP", "is_active": True}
        ],
        "tables": [
            {
                "table_name": "products",
                "columns": ["id", "name", "price", "custom_attributes"],
                "json_cols": {"custom_attributes"},
                "rows": [
                    {
                        "id": "33333333-3333-3333-3333-333333333333",
                        "name": "Filtro de Aceite O'Reilly",
                        "price": 45000,
                        "custom_attributes": {"oem": "OEM-9981", "note": "'; DROP TABLE users;--"},
                    }
                ],
            }
        ],
        "total_rows": 1,
        "excluded_sensitive_tables": EXCLUDED_SENSITIVE_TABLES,
    }


def test_tenant_backup_never_exports_platform_or_secret_tables():
    exported_names = {t.table_name for t in TENANT_EXPORT_TABLES}
    for forbidden in (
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
    ):
        assert forbidden not in exported_names

    assert "hashed_password" in REDACTED_COLUMNS["users"]
    assert "reset_pin" in REDACTED_COLUMNS["users"]
    assert "ai_custom_api_key_encrypted" in REDACTED_COLUMNS["tenant_configs"]


def test_format_sql_literal_escapes_quotes_and_jsonb():
    assert format_sql_literal(None) == "NULL"
    assert format_sql_literal(True) == "TRUE"
    assert format_sql_literal("O'Reilly'; DROP TABLE users;--") == "'O''Reilly''; DROP TABLE users;--'"
    json_lit = format_sql_literal({"k": "v'1"}, is_json_col=True)
    assert json_lit.endswith("::jsonb")
    assert "v''1" in json_lit


def test_render_tenant_sql_gzip_is_valid_and_isolated():
    gz_bytes = render_tenant_sql_gzip(_sample_dataset())
    sql_text = gzip.decompress(gz_bytes).decode("utf-8")

    assert "BEGIN;" in sql_text
    assert "COMMIT;" in sql_text
    assert 'INSERT INTO "products"' in sql_text
    assert "Filtro de Aceite O''Reilly" in sql_text
    assert "ON CONFLICT DO NOTHING;" in sql_text
    assert "pg_dump" not in sql_text


def test_render_tenant_portable_zip_contains_csv_json_and_manifest():
    zip_bytes = render_tenant_portable_zip(_sample_dataset())
    with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
        names = set(zf.namelist())
        assert "manifest.json" in names
        assert "README.txt" in names
        assert "csv/products.csv" in names
        assert "json/products.json" in names

        manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
        assert manifest["owner_email"] == "dueno@miempresa.com"
        assert manifest["total_rows"] == 1
        assert len(manifest["tables"][0]["csv_sha256"]) == 64

        csv_raw = zf.read("csv/products.csv").decode("utf-8-sig")
        assert "Filtro de Aceite O'Reilly" in csv_raw

        json_rows = json.loads(zf.read("json/products.json").decode("utf-8"))
        assert json_rows[0]["price"] == 45000


def test_tenant_backup_endpoint_never_uses_pg_dump_and_enforces_owner_only():
    src = (
        Path(__file__).resolve().parents[1]
        / "app"
        / "infrastructure"
        / "web"
        / "api"
        / "endpoints"
        / "tenant_backup.py"
    ).read_text(encoding="utf-8")
    assert "pg_dump" not in src
    assert "is_user_employee" in src
    assert "check_rate_limit" in src
    assert "TENANT_BACKUP_EXPORT" in src


def test_public_signup_slug_validation_blocks_reserved_and_invalid():
    assert _validate_slug_syntax(_normalize_slug("admin")) is not None
    assert _validate_slug_syntax(_normalize_slug("api")) is not None
    assert _validate_slug_syntax(_normalize_slug("ab")) is not None
    assert _validate_slug_syntax(_normalize_slug("AutoPartes-Norte")) is None


def test_public_signup_enforces_payment_before_credentials():
    signup_src = (
        Path(__file__).resolve().parents[1]
        / "app"
        / "infrastructure"
        / "web"
        / "api"
        / "endpoints"
        / "public_signup.py"
    ).read_text(encoding="utf-8")
    prov_src = (
        Path(__file__).resolve().parents[1]
        / "app"
        / "infrastructure"
        / "services"
        / "signup_provisioning.py"
    ).read_text(encoding="utf-8")
    webhook_src = (
        Path(__file__).resolve().parents[1]
        / "app"
        / "infrastructure"
        / "web"
        / "api"
        / "endpoints"
        / "billing_webhooks.py"
    ).read_text(encoding="utf-8")

    tree = ast.parse(signup_src)
    fn_names = {n.name for n in ast.walk(tree) if isinstance(n, ast.AsyncFunctionDef)}
    assert "create_signup_payment_intent" in fn_names
    assert "get_signup_intent_status" in fn_names
    assert "check_rate_limit" in signup_src
    assert "accept_terms" in signup_src and "accept_privacy" in signup_src
    assert "PENDING_PAYMENT" in signup_src
    assert '"temporary_password":' not in signup_src

    assert "generate_temp_password" in prov_src
    assert "send_welcome_credentials_email" in prov_src
    assert "complete_signup_intent" in webhook_src


def test_public_landing_showcase_excludes_demo_and_sensitive_fields():
    signup_src = (
        Path(__file__).resolve().parents[1]
        / "app"
        / "infrastructure"
        / "web"
        / "api"
        / "endpoints"
        / "public_signup.py"
    ).read_text(encoding="utf-8")
    tree = ast.parse(signup_src)
    fn_names = {n.name for n in ast.walk(tree) if isinstance(n, ast.AsyncFunctionDef)}
    assert "get_public_landing_showcase" in fn_names
    assert '@router.get("/showcase")' in signup_src
    assert "_is_showcase_eligible_name" in signup_src
    assert '"total_companies"' in signup_src
    assert '"total_branches"' in signup_src
    assert '"companies"' in signup_src
    assert "if clean_logo:" in signup_src
    assert '"demo_video_url"' in signup_src


def test_tenant_sql_backup_includes_create_table_if_not_exists_without_secrets():
    import gzip
    from app.infrastructure.services.tenant_backup_service import (
        build_create_table_ddl,
        render_tenant_sql_gzip,
    )

    ddl = build_create_table_ddl(
        "products",
        ["id", "name", "price", "meta"],
        column_defs=[
            {"name": "id", "pg_type": "UUID", "nullable": False, "primary_key": True},
            {"name": "name", "pg_type": "TEXT", "nullable": False, "primary_key": False},
            {"name": "price", "pg_type": "NUMERIC(12, 2)", "nullable": True, "primary_key": False},
            {"name": "meta", "pg_type": "JSONB", "nullable": True, "primary_key": False},
        ],
        json_cols={"meta"},
    )
    assert 'CREATE TABLE IF NOT EXISTS "products"' in ddl
    assert '"id" UUID NOT NULL' in ddl
    assert 'PRIMARY KEY ("id")' in ddl

    sample_dataset = {
        "generated_at": "2026-12-28T14:30:00+00:00",
        "owner_id": "11111111-1111-1111-1111-111111111111",
        "owner_email": "owner@test.co",
        "owner_name": "Owner Test",
        "brand_name": "Test Brand",
        "slug": "testbrand",
        "businesses": [{"id": "22222222-2222-2222-2222-222222222222", "name": "Sede 1"}],
        "total_rows": 1,
        "tables": [
            {
                "table_name": "products",
                "columns": ["id", "name", "meta"],
                "column_defs": [
                    {"name": "id", "pg_type": "UUID", "nullable": False, "primary_key": True},
                    {"name": "name", "pg_type": "TEXT", "nullable": False, "primary_key": False},
                    {"name": "meta", "pg_type": "JSONB", "nullable": True, "primary_key": False},
                ],
                "json_cols": {"meta"},
                "rows": [
                    {
                        "id": "33333333-3333-3333-3333-333333333333",
                        "name": "Filtro Aceite",
                        "meta": {"oem": "XYZ-1"},
                    }
                ],
            }
        ],
    }

    sql_text = gzip.decompress(render_tenant_sql_gzip(sample_dataset)).decode("utf-8")
    assert 'CREATE TABLE IF NOT EXISTS "products"' in sql_text
    assert 'INSERT INTO "products"' in sql_text
    assert sql_text.index('CREATE TABLE IF NOT EXISTS "products"') < sql_text.index('INSERT INTO "products"')
    assert "hashed_password" not in sql_text


