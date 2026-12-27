"""Pruebas de regresión de seguridad (rate limit, contraseñas, backup SuperAdmin, aislamiento WS)."""
import ast
import asyncio
from pathlib import Path

from app.core.password_policy import generate_temp_password, validate_password_strength
from app.core.permissions import MODULES_CATALOG
from app.core.rate_limit import check_rate_limit, reset_rate_limit
from app.infrastructure.web.websocket_manager import ConnectionManager


def test_rate_limit_sliding_window_blocks_and_resets():
    bucket = "unit_test_rl"
    key = "10.0.0.1"
    reset_rate_limit(bucket, key)

    for _ in range(3):
        allowed, retry = check_rate_limit(bucket, key, max_requests=3, window_seconds=60)
        assert allowed is True
        assert retry == 0

    allowed, retry = check_rate_limit(bucket, key, max_requests=3, window_seconds=60)
    assert allowed is False
    assert retry >= 1

    reset_rate_limit(bucket, key)
    allowed_after, _ = check_rate_limit(bucket, key, max_requests=3, window_seconds=60)
    assert allowed_after is True


def test_generate_temp_password_is_strong_and_unique():
    samples = {generate_temp_password() for _ in range(15)}
    assert len(samples) == 15
    for pwd in samples:
        assert len(pwd) >= 12
        assert validate_password_strength(pwd) is None


def test_backups_module_disabled_by_default_and_endpoint_requires_superadmin():
    backup_mod = next(m for m in MODULES_CATALOG if m["key"] == "backups")
    assert backup_mod["default"] is False

    main_src = (Path(__file__).resolve().parents[1] / "app" / "main.py").read_text(encoding="utf-8")
    tree = ast.parse(main_src)
    backup_fn = next(
        node
        for node in ast.walk(tree)
        if isinstance(node, ast.AsyncFunctionDef) and node.name == "create_backup"
    )
    fn_code = ast.get_source_segment(main_src, backup_fn) or ""
    assert "require_superadmin" in fn_code
    assert "require_owner_or_admin" not in fn_code


def test_websocket_manager_enforces_tenant_isolation():
    class FakeWS:
        def __init__(self):
            self.accepted = False
            self.sent: list[str] = []

        async def accept(self):
            self.accepted = True

        async def send_text(self, text: str):
            self.sent.append(text)

        async def close(self, code: int = 1000):
            pass

    async def _run():
        mgr = ConnectionManager()
        ws_tenant_a = FakeWS()
        ws_tenant_b = FakeWS()
        ws_super = FakeWS()

        await mgr.connect(ws_tenant_a, allowed_business_ids={"biz-a"})
        await mgr.connect(ws_tenant_b, allowed_business_ids={"biz-b"})
        await mgr.connect(ws_super, allowed_business_ids=None)

        await mgr.broadcast_local("biz-a")
        assert ws_tenant_a.sent == ["biz-a"]
        assert ws_tenant_b.sent == []
        assert ws_super.sent == ["biz-a"]

    asyncio.run(_run())
