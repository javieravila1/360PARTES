from app.core.permissions import (
    default_login_config,
    merge_login_config,
    default_modules,
    default_permissions,
    merge_staff_modules,
    merge_staff_permissions,
    intersect_modules,
    intersect_permissions,
    sanitize_staff_modules as _sanitize_staff_modules,
    sanitize_staff_permissions as _sanitize_staff_permissions,
    OWNER_ONLY_MODULES,
    OWNER_ONLY_RESOURCES,
)


def test_merge_login_config_sanitizes_and_applies_custom_values():
    cfg = merge_login_config(
        {
            "layout": "centered",
            "theme": "dark",
            "background_style": "gradient",
            "background_image_url": "  https://360partes.cloud/uploads/bg.webp  ",
            "badge_text": "Portal AutoMax",
            "headline": "Bienvenido al sistema de AutoMax",
            "form_title": "Ingreso Corporativo",
            "button_text": "Entrar",
            "show_feature_cards": False,
        }
    )
    assert cfg["layout"] == "centered"
    assert cfg["theme"] == "dark"
    assert cfg["background_style"] == "gradient"
    assert cfg["background_image_url"] == "https://360partes.cloud/uploads/bg.webp"
    assert cfg["badge_text"] == "Portal AutoMax"
    assert cfg["headline"] == "Bienvenido al sistema de AutoMax"
    assert cfg["form_title"] == "Ingreso Corporativo"
    assert cfg["button_text"] == "Entrar"
    assert cfg["show_feature_cards"] is False


def test_merge_login_config_rejects_invalid_enums_and_keeps_defaults():
    defaults = default_login_config()
    cfg = merge_login_config(
        {
            "layout": "invalid_layout",
            "theme": "rainbow",
            "background_style": "video",
            "badge_text": "   ",
        }
    )
    assert cfg["layout"] == defaults["layout"]
    assert cfg["theme"] == defaults["theme"]
    assert cfg["background_style"] == defaults["background_style"]
    assert cfg["badge_text"] == defaults["badge_text"]


def test_employee_sanitization_blocks_owner_only_and_enforces_owner_bounds():
    owner_mods = default_modules()
    owner_mods["pos"] = True
    owner_mods["inventory"] = True
    owner_mods["electronic_invoicing"] = False  # dueño NO tiene DIAN
    owner_perms = default_permissions(all_true=True)
    owner_perms["sales"]["delete"] = False  # dueño no puede eliminar ventas

    owner_cfg = {
        "enabled_modules": owner_mods,
        "permissions_matrix": owner_perms,
    }

    # Empleado solicita todo incluyendo módulos exclusivos del dueño y DIAN
    requested_mods = {k: True for k in default_modules(include_all=True).keys()}
    sanitized_mods = _sanitize_staff_modules(requested_mods, owner_cfg)

    for owner_only in OWNER_ONLY_MODULES:
        assert sanitized_mods[owner_only] is False
    assert sanitized_mods["electronic_invoicing"] is False
    assert sanitized_mods["pos"] is True
    assert sanitized_mods["inventory"] is True

    requested_perms = default_permissions(all_true=True)
    sanitized_perms = _sanitize_staff_permissions(requested_perms, owner_cfg)
    for res_key in OWNER_ONLY_RESOURCES:
        assert all(v is False for v in sanitized_perms[res_key].values())
    assert sanitized_perms["sales"]["delete"] is False
    assert sanitized_perms["sales"]["create"] is True


def test_employee_ceiling_restricts_employee_without_mutating_owner():
    owner_mods = default_modules()
    owner_perms = default_permissions(all_true=True)

    # Tope del dueño para empleados: solo POS + inventario, sin eliminar productos ni ventas
    policy_mods = merge_staff_modules({"pos": True, "inventory": True, "purchases_expenses": False})
    policy_perms = merge_staff_permissions(
        {
            "sales": {"view": True, "create": True, "delete": False},
            "products": {"view": True, "edit": False, "delete": False},
        }
    )

    # Empleado individual tenía marcado compras y eliminar ventas
    emp_mods = merge_staff_modules({"pos": True, "purchases_expenses": True})
    emp_perms = merge_staff_permissions({"sales": {"view": True, "create": True, "delete": True}})

    effective_mods = intersect_modules(intersect_modules(owner_mods, policy_mods), emp_mods)
    effective_perms = intersect_permissions(intersect_permissions(owner_perms, policy_perms), emp_perms)

    assert effective_mods["pos"] is True
    assert effective_mods["purchases_expenses"] is False
    assert effective_perms["sales"]["create"] is True
    assert effective_perms["sales"]["delete"] is False
    # El dueño sigue intacto
    assert owner_mods["purchases_expenses"] is True
    assert owner_perms["sales"]["delete"] is True
