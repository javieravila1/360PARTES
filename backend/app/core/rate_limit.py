"""
Rate limiter en memoria con ventana deslizante (sliding window) sin dependencias externas.
Protege endpoints públicos/sensibles (OTP, recuperación de contraseña, verificación de PIN)
contra fuerza bruta y abuso SMTP/API.
"""
from __future__ import annotations

from collections import defaultdict
import time
from typing import Tuple

_BUCKETS: dict[str, list[float]] = defaultdict(list)
_MAX_KEYS = 20_000


def _prune_if_needed(now: float) -> None:
    if len(_BUCKETS) <= _MAX_KEYS:
        return
    stale_keys = [k for k, ts in _BUCKETS.items() if not ts or now - ts[-1] > 3600]
    for k in stale_keys:
        _BUCKETS.pop(k, None)


def check_rate_limit(
    bucket: str,
    key: str,
    max_requests: int,
    window_seconds: int,
) -> Tuple[bool, int]:
    """
    Registra un evento en (bucket, key) y valida si supera max_requests en window_seconds.
    Retorna (allowed, retry_after_seconds).
    """
    now = time.monotonic()
    _prune_if_needed(now)
    full_key = f"{bucket}:{key}"
    recent = [t for t in _BUCKETS[full_key] if now - t < window_seconds]
    if len(recent) >= max_requests:
        _BUCKETS[full_key] = recent
        oldest = recent[0]
        retry_after = max(1, int(window_seconds - (now - oldest)))
        return False, retry_after
    recent.append(now)
    _BUCKETS[full_key] = recent
    return True, 0


def reset_rate_limit(bucket: str, key: str) -> None:
    """Limpia el historial de un (bucket, key) tras una operación exitosa."""
    _BUCKETS.pop(f"{bucket}:{key}", None)
