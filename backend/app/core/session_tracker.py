from __future__ import annotations

import ipaddress
import re
import time
from typing import Any, Dict, Optional
import urllib.parse

import httpx
from fastapi import Request

# Caché en memoria de geolocalización IP (TTL 24 horas) para respuesta instantánea sin golpear APIs externas
_GEO_CACHE: Dict[str, tuple[float, Dict[str, Optional[str]]]] = {}
_GEO_TTL_SECONDS = 86400


def extract_client_ip(request: Request) -> str:
    """Obtiene la IP pública real del cliente detrás de Cloudflare y Nginx."""
    cf_ip = (request.headers.get("cf-connecting-ip") or "").strip()
    if cf_ip:
        return cf_ip
    x_real = (request.headers.get("x-real-ip") or "").strip()
    if x_real:
        return x_real
    xff = (request.headers.get("x-forwarded-for") or "").strip()
    if xff:
        first = xff.split(",")[0].strip()
        if first:
            return first
    return request.client.host if request.client else "unknown"


def _is_private_or_local_ip(ip: str) -> bool:
    if not ip or ip in {"unknown", "localhost"}:
        return True
    try:
        addr = ipaddress.ip_address(ip)
        return addr.is_private or addr.is_loopback or addr.is_reserved or addr.is_link_local
    except ValueError:
        return True


def _decode_header_utf8(raw: Optional[str]) -> Optional[str]:
    if not raw:
        return None
    val = urllib.parse.unquote(raw.strip())
    return val or None


def parse_client_device(
    user_agent: Optional[str],
    client_platform: Optional[str] = None,
    device_model: Optional[str] = None,
) -> Dict[str, str]:
    """Detecta con precisión si el acceso es App Móvil Android/iOS o Navegador Web + SO."""
    ua = (user_agent or "").strip()
    plat = (client_platform or "").strip().upper()
    model = (device_model or "").strip()

    is_mobile_app = (
        "MOBILE" in plat
        or "ANDROID_APP" in plat
        or "IOS_APP" in plat
        or "360PARTES-MOBILE" in ua.upper()
        or ua.startswith("Dart/")
    )

    if is_mobile_app:
        os_name = "iOS" if ("IOS" in plat or "iPhone" in ua or "iPad" in ua) else "Android"
        ver_m = re.search(r"360PARTES-Mobile/([0-9.]+)", ua, re.IGNORECASE)
        app_ver = f"App v{ver_m.group(1)}" if ver_m else "App 360PARTES"
        os_label = f"{os_name} · {model}" if model else os_name
        return {
            "device_type": "MOBILE",
            "device_name": "App Móvil 360PARTES",
            "browser": app_ver,
            "os_name": os_label,
        }

    is_desktop_app = (
        "DESKTOP" in plat
        or "WINDOWS_DESKTOP" in plat
        or "360PARTES-DESKTOP" in ua.upper()
        or "ELECTRON" in ua.upper()
    )

    if is_desktop_app:
        ver_m = re.search(r"360PARTES-Desktop/([0-9.]+)", ua, re.IGNORECASE)
        app_ver = f"Desktop v{ver_m.group(1)}" if ver_m else "App Escritorio"
        os_label = model if model else ("Windows 10/11" if "Windows" in ua else "Windows Desktop")
        return {
            "device_type": "DESKTOP",
            "device_name": "App Escritorio Windows",
            "browser": app_ver,
            "os_name": os_label,
        }

    # Navegador Web
    browser = "Navegador"
    if m := re.search(r"Edg/(\d+)", ua):
        browser = f"Edge {m.group(1)}"
    elif m := re.search(r"OPR/(\d+)", ua):
        browser = f"Opera {m.group(1)}"
    elif "Brave" in ua and (m := re.search(r"Chrome/(\d+)", ua)):
        browser = f"Brave (Chrome {m.group(1)})"
    elif m := re.search(r"Chrome/(\d+)", ua):
        browser = f"Chrome {m.group(1)}"
    elif m := re.search(r"Firefox/(\d+)", ua):
        browser = f"Firefox {m.group(1)}"
    elif m := re.search(r"Version/(\d+).*Safari", ua):
        browser = f"Safari {m.group(1)}"

    os_name = "Escritorio"
    if "Windows NT 10.0" in ua:
        os_name = "Windows 10/11"
    elif "Windows NT" in ua:
        os_name = "Windows"
    elif m := re.search(r"Android\s+([0-9.]+)", ua):
        os_name = f"Android {m.group(1)}"
    elif "Android" in ua:
        os_name = "Android"
    elif "iPhone" in ua or "iPad" in ua:
        os_name = "iOS"
    elif "Mac OS X" in ua or "Macintosh" in ua:
        os_name = "macOS"
    elif "Linux" in ua:
        os_name = "Linux"

    device_name = "Navegador móvil" if ("Android" in os_name or "iOS" in os_name) else "Navegador web"
    return {
        "device_type": "WEB",
        "device_name": device_name,
        "browser": browser,
        "os_name": os_name,
    }


async def resolve_ip_geolocation(
    ip: str,
    cf_city: Optional[str] = None,
    cf_region: Optional[str] = None,
    cf_country: Optional[str] = None,
) -> Dict[str, Optional[str]]:
    """
    Resuelve Ciudad y Departamento exactos para la IP pública del cliente:
    1. Caché en memoria (24h).
    2. ip-api.com (en español, muy preciso para ciudades y departamentos de Colombia).
    3. Fallback ipwho.is + headers Cloudflare (CF-IPCity / CF-Region).
    """
    clean_ip = (ip or "").strip()
    cf_c = _decode_header_utf8(cf_city)
    cf_r = _decode_header_utf8(cf_region)
    cf_co = _decode_header_utf8(cf_country)

    if _is_private_or_local_ip(clean_ip):
        return {
            "city": cf_c or "Red local",
            "region": cf_r or "Local",
            "country": cf_co or "Colombia",
            "isp": "Local",
        }

    now = time.monotonic()
    cached = _GEO_CACHE.get(clean_ip)
    if cached and (now - cached[0]) < _GEO_TTL_SECONDS:
        return dict(cached[1])

    result: Dict[str, Optional[str]] = {
        "city": cf_c,
        "region": cf_r,
        "country": cf_co,
        "isp": None,
    }

    async with httpx.AsyncClient(timeout=2.5) as client:
        # 1. ip-api.com (devuelve city + regionName = Departamento exacto en español)
        try:
            resp = await client.get(
                f"http://ip-api.com/json/{clean_ip}",
                params={"fields": "status,country,regionName,city,isp", "lang": "es"},
            )
            if resp.status_code == 200:
                data = resp.json()
                if data.get("status") == "success":
                    result["city"] = data.get("city") or result["city"]
                    result["region"] = data.get("regionName") or result["region"]
                    result["country"] = data.get("country") or result["country"]
                    result["isp"] = data.get("isp") or result["isp"]
        except Exception:
            pass

        # 2. Fallback ipwho.is si aún falta ciudad o departamento
        if not result.get("city") or not result.get("region"):
            try:
                resp2 = await client.get(f"https://ipwho.is/{clean_ip}", params={"lang": "es"})
                if resp2.status_code == 200:
                    d2 = resp2.json()
                    if d2.get("success") is not False:
                        result["city"] = result["city"] or d2.get("city")
                        result["region"] = result["region"] or d2.get("region")
                        result["country"] = result["country"] or d2.get("country")
                        conn_info = d2.get("connection") if isinstance(d2.get("connection"), dict) else {}
                        result["isp"] = result["isp"] or conn_info.get("isp")
            except Exception:
                pass

    if result.get("city") or result.get("region") or result.get("country"):
        _GEO_CACHE[clean_ip] = (now, dict(result))

    return result


def format_location_label(city: Optional[str], region: Optional[str], country: Optional[str]) -> str:
    parts: list[str] = []
    if city:
        parts.append(city.strip())
    if region and region.strip().lower() != (city or "").strip().lower():
        parts.append(region.strip())
    if not parts and country:
        parts.append(country.strip())
    return ", ".join(parts) if parts else "Ubicación desconocida"


def evaluate_session_risk(
    country: Optional[str],
    known_countries: set[str],
) -> str:
    """Evalúa riesgo básico: 'high' si aparece acceso desde un país nuevo distinto al historial habitual."""
    norm_country = (country or "").strip().lower()
    if not norm_country:
        return "medium"
    clean_known = {c.strip().lower() for c in known_countries if c and c.strip()}
    if clean_known and norm_country not in clean_known:
        return "high"
    return "low"
