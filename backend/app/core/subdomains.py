from __future__ import annotations

from typing import Optional

ROOT_DOMAIN = "360partes.cloud"

RESERVED_SUBDOMAINS = {
    "www", "api", "app", "admin", "superadmin", "mail", "ftp", "cdn", "static",
    "assets", "status", "blog", "docs", "support", "soporte", "billing", "pay",
    "checkout", "staging", "dev", "test", "demo", "ns1", "ns2", "smtp", "imap",
}


def extract_subdomain_from_host(host: Optional[str]) -> Optional[str]:
    if not host:
        return None
    clean_host = host.split(":")[0].strip().lower()
    suffix = f".{ROOT_DOMAIN}"
    if clean_host.endswith(suffix):
        sub = clean_host[: -len(suffix)]
        if sub and "." not in sub and sub not in RESERVED_SUBDOMAINS:
            return sub
    return None


def resolve_cookie_domain_for_host(host: Optional[str]) -> Optional[str]:
    if not host:
        return None
    clean_host = host.split(":")[0].strip().lower()
    if clean_host == ROOT_DOMAIN or clean_host.endswith(f".{ROOT_DOMAIN}"):
        return f".{ROOT_DOMAIN}"
    return None
