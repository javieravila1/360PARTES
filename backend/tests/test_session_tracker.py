from app.core.session_tracker import parse_client_device, format_location_label


def test_parse_windows_desktop_client():
    info = parse_client_device(
        user_agent="360PARTES-Desktop/1.0.0 (Windows NT 10.0; Win64; x64)",
        client_platform="WINDOWS_DESKTOP",
        device_model="CAJA-PRINCIPAL · Windows",
    )
    assert info["device_type"] == "DESKTOP"
    assert info["device_name"] == "App Escritorio Windows"
    assert info["browser"] == "Desktop v1.0.0"
    assert info["os_name"] == "CAJA-PRINCIPAL · Windows"


def test_parse_mobile_android_client():
    info = parse_client_device(
        user_agent="360PARTES-Mobile/1.2.0 (Android)",
        client_platform="ANDROID_APP",
        device_model="Samsung A54",
    )
    assert info["device_type"] == "MOBILE"
    assert info["device_name"] == "App Móvil 360PARTES"
    assert "Android" in info["os_name"]


def test_parse_web_chrome_windows_client():
    info = parse_client_device(
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
    )
    assert info["device_type"] == "WEB"
    assert info["browser"] == "Chrome 125"
    assert info["os_name"] == "Windows 10/11"


def test_format_location_label_colombia():
    assert format_location_label("Valledupar", "Cesar", "Colombia") == "Valledupar, Cesar"
    assert format_location_label("Barranquilla", "Atlántico", "Colombia") == "Barranquilla, Atlántico"
