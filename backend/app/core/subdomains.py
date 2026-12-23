from __future__ import annotations

from typing import Optional

ROOT_DOMAIN = "360partes.cloud"
HOST_SESSION_COOKIE = "host_session_token"
LEGACY_SESSION_COOKIES = ("session_token", "access_token")

RESERVED_SUBDOMAINS = {
    "www", "api", "app", "admin", "superadmin", "mail", "ftp", "cdn", "static",
    "assets", "status", "blog", "docs", "support", "soporte", "billing", "pay",
    "checkout", "staging", "dev", "test", "demo", "ns1", "ns2", "smtp", "imap",
}


def normalize_host(host: Optional[str]) -> str:
    if not host:
        return ""
    return host.split(":")[0].strip().lower()


def is_production_platform_host(host: Optional[str]) -> bool:
    clean = normalize_host(host)
    return clean == ROOT_DOMAIN or clean.endswith(f".{ROOT_DOMAIN}")


def extract_subdomain_from_host(host: Optional[str]) -> Optional[str]:
    clean_host = normalize_host(host)
    suffix = f".{ROOT_DOMAIN}"
    if clean_host.endswith(suffix):
        sub = clean_host[: -len(suffix)]
        if sub and "." not in sub and sub not in RESERVED_SUBDOMAINS:
            return sub
    return None


def resolve_cookie_domain_for_host(host: Optional[str]) -> Optional[str]:
    """
    Aislamiento estricto por subdominio (OWASP / RFC 6265 host-only cookies):
    Devuelve siempre None para que cada origen (360partes.cloud, automax.360partes.cloud, etc.)
    mantenga su propia sesión independiente sin colisiones entre SuperAdmin y dueños.
    """
    return None


def resolve_legacy_wildcard_domain(host: Optional[str]) -> Optional[str]:
    """Dominio wildcard heredado (.360partes.cloud) usado únicamente para expirar cookies viejas."""
    if is_production_platform_host(host):
        return f".{ROOT_DOMAIN}"
    return None


def resolve_expected_host_for_user(
    request_host: Optional[str],
    is_superadmin: bool,
    owner_slug: Optional[str],
) -> Optional[str]:
    """
    Resuelve el host canónico esperado para el usuario en producción.
    Devuelve None si ya está en su host correcto o si se opera fuera de 360partes.cloud (localhost/desktop).
    """
    if not is_production_platform_host(request_host):
        return None
    clean_host = normalize_host(request_host)
    if is_superadmin:
        return ROOT_DOMAIN if clean_host != ROOT_DOMAIN else None
    clean_slug = (owner_slug or "").strip().lower()
    if clean_slug:
        expected = f"{clean_slug}.{ROOT_DOMAIN}"
        return expected if clean_host != expected else None
    return None
