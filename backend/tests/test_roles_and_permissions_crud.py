import asyncio
import sys
import types
import uuid
from unittest.mock import AsyncMock, MagicMock

# Allow importing async endpoint modules in local unit-test environments without Docker-only drivers
for _opt_mod in ("asyncpg", "aiosmtplib"):
    if _opt_mod not in sys.modules:
        try:
            __import__(_opt_mod)
        except ImportError:
            _fake = types.ModuleType(_opt_mod)
            _fake.__version__ = "0.29.0"
            sys.modules[_opt_mod] = _fake

import pytest
from fastapi import HTTPException

from app.core.permissions import (
    MODULES_CATALOG,
    PERMISSIONS_CATALOG,
    merge_modules,
    merge_permissions,
    sanitize_staff_modules,
    sanitize_staff_permissions,
)
from app.core.rls import ALL_RLS_PROTECTED_TABLES
from app.infrastructure.database.models.saas_platform import CustomRoleTemplate, GlobalRoleTemplate
from app.infrastructure.database.models.staff_config import StaffConfig
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.web.api.endpoints.roles_admin import (
    GlobalRoleAssignPayload,
    GlobalRolePayload,
    _slugify_role_code,
    assign_global_role_to_owners,
    create_global_role,
    delete_global_role,
    update_global_role,
)
from app.infrastructure.web.api.endpoints.settings_ops import (
    RoleTemplateAssignPayload,
    RoleTemplatePayload,
    assign_role_template_to_staff,
    delete_role_template,
    update_role_template,
)
from app.main import SAFE_ADDITIVE_DDL


class _ScalarsResult:
    def __init__(self, items):
        self._items = list(items)

    def all(self):
        return list(self._items)


class _ExecResult:
    def __init__(self, scalar_one=None, scalars_list=None, rows=None):
        self._scalar_one = scalar_one
        self._scalars_list = scalars_list or []
        self._rows = rows or []

    def scalar_one_or_none(self):
        return self._scalar_one

    def scalars(self):
        return _ScalarsResult(self._scalars_list)

    def all(self):
        return list(self._rows)


def test_models_and_additive_ddl_support_role_assignment():
    assert hasattr(TenantConfig, "global_role_id")
    assert hasattr(StaffConfig, "role_template_id")
    assert GlobalRoleTemplate.__tablename__ == "global_role_templates"
    # global_role_templates es catálogo de plataforma (SuperAdmin), no tabla restringida por owner_id
    assert "global_role_templates" not in ALL_RLS_PROTECTED_TABLES
    # custom_role_templates sí está protegida por RLS
    assert "custom_role_templates" in ALL_RLS_PROTECTED_TABLES

    ddl_joined = "\n".join(SAFE_ADDITIVE_DDL)
    assert "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS global_role_id UUID" in ddl_joined
    assert "ALTER TABLE staff_configs ADD COLUMN IF NOT EXISTS role_template_id UUID" in ddl_joined


def test_slugify_role_code():
    assert _slugify_role_code("Dueño Pro DIAN + BI") == "DUE_O_PRO_DIAN_BI"
    assert _slugify_role_code("   ") == "ROLE"


def test_owner_role_clamping_never_exceeds_owner_entitlements():
    owner_cfg = {
        "enabled_modules": {
            "dashboard": True,
            "pos": True,
            "inventory": True,
            "bi_builder": False,
            "electronic_invoicing": False,
            "staff": True,  # OWNER_ONLY_MODULES
        },
        "permissions_matrix": {
            "products": {"view": True, "create": True, "edit": False, "delete": False, "adjust_stock": False},
            "sales": {"view": True, "create": True, "edit_price": False, "delete": False, "return": False},
        },
    }
    requested_mods = {
        "dashboard": True,
        "pos": True,
        "bi_builder": True,  # Owner doesn't have it!
        "electronic_invoicing": True,  # Owner doesn't have it!
        "staff": True,  # Owner-only module!
    }
    sanitized_mods = sanitize_staff_modules(requested_mods, owner_cfg)
    assert sanitized_mods["pos"] is True
    assert sanitized_mods["bi_builder"] is False
    assert sanitized_mods["electronic_invoicing"] is False
    assert sanitized_mods["staff"] is False

    requested_perms = {
        "products": {"view": True, "create": True, "edit": True, "delete": True},
        "sales": {"view": True, "create": True, "delete": True},
    }
    sanitized_perms = sanitize_staff_permissions(requested_perms, owner_cfg)
    assert sanitized_perms["products"]["view"] is True
    assert sanitized_perms["products"]["create"] is True
    assert sanitized_perms["products"]["edit"] is False
    assert sanitized_perms["products"]["delete"] is False
    assert sanitized_perms["sales"]["delete"] is False


def test_superadmin_global_role_crud_and_sync():
    async def _run():
        admin = User(id=uuid.uuid4(), email="sa@360partes.cloud", global_role=UserRoleGlobal.SUPERADMIN)
        owner_id = uuid.uuid4()
        tc = TenantConfig(owner_id=owner_id, enabled_modules={}, permissions_matrix={})

        db = MagicMock()
        db.add = MagicMock()
        db.commit = AsyncMock()
        db.delete = AsyncMock()

        async def _refresh(obj):
            if getattr(obj, "id", None) is None:
                obj.id = uuid.uuid4()

        db.refresh = AsyncMock(side_effect=_refresh)

        # 1. Create role
        db.execute = AsyncMock(return_value=_ExecResult(scalar_one=None))
        created = await create_global_role(
            GlobalRolePayload(
                name="Dueño Retail",
                code="OWNER_RETAIL",
                description="Rol retail",
                enabled_modules={"pos": True, "inventory": True},
                permissions_matrix={"sales": {"view": True, "create": True}},
            ),
            _admin=admin,
            db=db,
        )
        assert created["code"] == "OWNER_RETAIL"
        assert created["name"] == "Dueño Retail"
        assert created["enabled_modules"]["pos"] is True

        # 2. Update with sync_assigned_owners=True
        role_id = uuid.UUID(created["id"])
        role_obj = GlobalRoleTemplate(
            id=role_id,
            code="OWNER_RETAIL",
            name="Dueño Retail",
            target_scope="OWNER",
            enabled_modules=merge_modules({"pos": True}),
            permissions_matrix=merge_permissions(None),
            is_system=False,
            is_active=True,
        )
        tc.global_role_id = role_id
        db.get = AsyncMock(return_value=role_obj)
        db.execute = AsyncMock(return_value=_ExecResult(scalars_list=[tc]))

        updated = await update_global_role(
            role_id,
            GlobalRolePayload(
                name="Dueño Retail Plus",
                code="OWNER_RETAIL",
                enabled_modules={"pos": True, "bi_builder": True},
                permissions_matrix={"sales": {"view": True, "create": True}},
                sync_assigned_owners=True,
            ),
            _admin=admin,
            db=db,
        )
        assert updated["synced_owners_count"] == 1
        assert tc.enabled_modules["bi_builder"] is True

        # 3. Assign role to owner
        owner_user = User(id=owner_id, email="owner@demo.com", global_role=UserRoleGlobal.USER)
        db.execute = AsyncMock(
            side_effect=[
                _ExecResult(scalars_list=[owner_user]),
                _ExecResult(scalars_list=[]),
                _ExecResult(scalars_list=[tc]),
                _ExecResult(scalars_list=[owner_id]),
            ]
        )
        assign_res = await assign_global_role_to_owners(
            role_id,
            GlobalRoleAssignPayload(owner_ids=[owner_id], replace_existing=True),
            _admin=admin,
            db=db,
        )
        assert assign_res["assigned_count"] == 1
        assert str(owner_id) in assign_res["assigned_owner_ids"]
        assert tc.global_role_id == role_id

        # 4. Delete detaches owner without erasing their current modules
        db.execute = AsyncMock(return_value=_ExecResult(scalars_list=[tc]))
        del_res = await delete_global_role(role_id, _admin=admin, db=db)
        assert del_res["status"] == "ok"
        assert del_res["detached_owners"] == 1
        assert tc.global_role_id is None
        assert tc.enabled_modules["bi_builder"] is True

    asyncio.run(_run())


def test_owner_role_assign_blocks_foreign_employee(monkeypatch):
    async def _run():
        owner = User(id=uuid.uuid4(), email="owner@demo.com", global_role=UserRoleGlobal.USER)
        tpl_id = uuid.uuid4()
        foreign_staff_id = uuid.uuid4()
        own_staff_id = uuid.uuid4()

        tpl = CustomRoleTemplate(
            id=tpl_id,
            owner_id=owner.id,
            name="Cajero POS",
            enabled_modules={"pos": True},
            permissions_matrix={"sales": {"view": True, "create": True}},
            is_active=True,
        )

        import app.infrastructure.web.api.endpoints.settings_ops as settings_ops_mod

        monkeypatch.setattr(
            settings_ops_mod,
            "get_effective_tenant_config",
            AsyncMock(return_value={"enabled_modules": {"pos": True}, "permissions_matrix": {"sales": {"view": True, "create": True}}}),
        )
        monkeypatch.setattr(
            settings_ops_mod,
            "_get_owner_employee_ids",
            AsyncMock(return_value={own_staff_id}),
        )

        db = MagicMock()
        db.execute = AsyncMock(return_value=_ExecResult(scalar_one=tpl))
        db.commit = AsyncMock()

        with pytest.raises(HTTPException) as exc:
            await assign_role_template_to_staff(
                tpl_id,
                RoleTemplateAssignPayload(staff_ids=[foreign_staff_id]),
                current_user=owner,
                db=db,
            )
        assert exc.value.status_code == 403

        # Now assign valid own employee + verify update propagates + delete detaches
        sc = StaffConfig(user_id=own_staff_id, owner_id=owner.id, enabled_modules={}, permissions_matrix={})
        db.execute = AsyncMock(
            side_effect=[
                _ExecResult(scalar_one=tpl),
                _ExecResult(scalars_list=[]),
                _ExecResult(scalars_list=[sc]),
                _ExecResult(scalars_list=[own_staff_id]),
            ]
        )
        res = await assign_role_template_to_staff(
            tpl_id,
            RoleTemplateAssignPayload(staff_ids=[own_staff_id], replace_existing=True),
            current_user=owner,
            db=db,
        )
        assert res["assigned_count"] == 1
        assert sc.role_template_id == tpl_id
        assert sc.enabled_modules["pos"] is True

        # Update template with sync_assigned_staff=True
        db.refresh = AsyncMock()
        db.execute = AsyncMock(
            side_effect=[
                _ExecResult(scalar_one=tpl),
                _ExecResult(scalars_list=[sc]),
            ]
        )
        upd = await update_role_template(
            tpl_id,
            RoleTemplatePayload(
                name="Cajero POS Senior",
                enabled_modules={"pos": True, "bi_builder": True},  # bi_builder must be clamped off
                permissions_matrix={"sales": {"view": True, "create": True}},
                sync_assigned_staff=True,
            ),
            current_user=owner,
            db=db,
        )
        assert upd["synced_staff_count"] == 1
        assert sc.enabled_modules["bi_builder"] is False

        # Delete detaches staff safely
        db.delete = AsyncMock()
        db.execute = AsyncMock(
            side_effect=[
                _ExecResult(scalar_one=tpl),
                _ExecResult(scalars_list=[sc]),
            ]
        )
        del_res = await delete_role_template(tpl_id, current_user=owner, db=db)
        assert del_res["detached_staff"] == 1
        assert sc.role_template_id is None

    asyncio.run(_run())
