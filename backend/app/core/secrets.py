import base64
import hashlib
from typing import Optional
from cryptography.fernet import Fernet, InvalidToken

from app.core.config import settings


def _build_fernet() -> Fernet:
    raw = (settings.APP_ENCRYPTION_KEY or "").strip()
    if raw:
        try:
            # Permite tanto llave Fernet base64 directa como secreto libre
            Fernet(raw.encode("utf-8"))
            return Fernet(raw.encode("utf-8"))
        except Exception:
            derived = base64.urlsafe_b64encode(hashlib.sha256(raw.encode("utf-8")).digest())
            return Fernet(derived)
    seed = f"360partes-vault::{settings.JWT_SECRET}".encode("utf-8")
    derived = base64.urlsafe_b64encode(hashlib.sha256(seed).digest())
    return Fernet(derived)


def encrypt_secret(plain: Optional[str]) -> Optional[str]:
    if plain is None:
        return None
    cleaned = plain.strip()
    if not cleaned:
        return None
    token = _build_fernet().encrypt(cleaned.encode("utf-8")).decode("utf-8")
    return f"enc:v1:{token}"


def decrypt_secret(cipher: Optional[str]) -> Optional[str]:
    if not cipher:
        return None
    if not cipher.startswith("enc:v1:"):
        return cipher
    token = cipher[len("enc:v1:"):]
    try:
        return _build_fernet().decrypt(token.encode("utf-8")).decode("utf-8")
    except InvalidToken:
        return None


def encrypt_bytes(data: Optional[bytes]) -> Optional[str]:
    if not data:
        return None
    b64 = base64.b64encode(data).decode("ascii")
    return encrypt_secret(b64)


def decrypt_bytes(cipher: Optional[str]) -> Optional[bytes]:
    plain = decrypt_secret(cipher)
    if not plain:
        return None
    try:
        return base64.b64decode(plain.encode("ascii"))
    except Exception:
        return None


def mask_secret(value: Optional[str], visible_prefix: int = 4, visible_suffix: int = 4) -> str:
    if not value:
        return ""
    plain = decrypt_secret(value) or ""
    if not plain:
        return ""
    if len(plain) <= visible_prefix + visible_suffix:
        return "•" * len(plain)
    return f"{plain[:visible_prefix]}{'•' * 6}{plain[-visible_suffix:]}"
