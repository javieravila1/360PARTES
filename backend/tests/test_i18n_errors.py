from app.core.i18n_errors import localize_http_error, resolve_accept_language


def test_accept_language_resolution():
    assert resolve_accept_language(None) == "es"
    assert resolve_accept_language("es-CO,es;q=0.9") == "es"
    assert resolve_accept_language("en-US,en;q=0.9") == "en"
    assert resolve_accept_language("en") == "en"


def test_exact_error_localization_and_codes():
    detail_en, code = localize_http_error("PIN incorrecto o expirado", 400, "en-US")
    assert code == "INVALID_PIN"
    assert detail_en == "Incorrect or expired PIN."

    detail_es, code_es = localize_http_error("PIN incorrecto o expirado", 400, "es-CO")
    assert code_es == "INVALID_PIN"
    assert detail_es == "PIN incorrecto o expirado"

    portal_en, portal_code = localize_http_error(
        "El Portal de Clientes B2B no está habilitado para este negocio.",
        403,
        "en",
    )
    assert portal_code == "PORTAL_DISABLED"
    assert "B2B Customer Portal" in portal_en


def test_pattern_error_localization_with_interpolation():
    stock_en, code = localize_http_error(
        "Stock insuficiente para Pastillas de Freno (disponible: 2).",
        400,
        "en",
    )
    assert code == "INSUFFICIENT_STOCK"
    assert stock_en == "Insufficient stock for Pastillas de Freno (available: 2)."

    mod_en, mod_code = localize_http_error(
        "Módulo deshabilitado (bi_builder): no tienes acceso a esta funcionalidad",
        403,
        "en",
    )
    assert mod_code == "MODULE_DISABLED"
    assert mod_en == "Module disabled (bi_builder): you do not have access to this feature."

    perm_en, perm_code = localize_http_error(
        "Permiso denegado (sales:delete): tu cuenta no tiene habilitada esta acción",
        403,
        "en",
    )
    assert perm_code == "PERMISSION_DENIED"
    assert perm_en == "Permission denied (sales:delete): your account does not have this action enabled."


def test_fallback_error_code_for_unmapped_messages():
    detail, code = localize_http_error("Custom message", 404, "en")
    assert code == "NOT_FOUND"
    assert detail == "Custom message"
