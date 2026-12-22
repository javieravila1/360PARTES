from app.core.session_tracker import (
    evaluate_session_risk,
    format_location_label,
    parse_client_device,
)
from app.infrastructure.database.models.user_session import UserSession


def test_parse_mobile_and_web_devices():
    mob = parse_client_device(
        "360PARTES-Mobile/1.1.0 (Android)",
        client_platform="MOBILE_ANDROID",
        device_model="Android 14",
    )
    assert mob["device_type"] == "MOBILE"
    assert mob["device_name"] == "App Móvil 360PARTES"
    assert "1.1.0" in mob["browser"]
    assert "Android" in mob["os_name"]

    web = parse_client_device(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
    )
    assert web["device_type"] == "WEB"
    assert web["device_name"] == "Navegador web"
    assert web["browser"] == "Chrome 131"
    assert "Windows" in web["os_name"]


def test_location_label_city_and_department_colombia():
    assert format_location_label("Montería", "Córdoba", "Colombia") == "Montería, Córdoba"
    assert format_location_label("Barranquilla", "Atlántico", "Colombia") == "Barranquilla, Atlántico"
    assert format_location_label("Bogotá", "Bogotá", "Colombia") == "Bogotá"
    assert format_location_label(None, None, "Colombia") == "Colombia"


def test_session_risk_and_model_instantiation():
    assert evaluate_session_risk("Colombia", {"Colombia"}) == "low"
    assert evaluate_session_risk("Alemania", {"Colombia"}) == "high"
    assert evaluate_session_risk(None, {"Colombia"}) == "medium"

    s = UserSession(
        device_type="MOBILE",
        device_name="App Móvil 360PARTES",
        ip_address="186.169.65.223",
        city="Barranquilla",
        region="Atlántico",
        country="Colombia",
        risk_level="low",
        is_active=True,
    )
    assert s.city == "Barranquilla"
    assert s.region == "Atlántico"
