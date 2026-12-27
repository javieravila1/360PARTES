from __future__ import annotations

import re
import secrets
import string
from typing import Optional
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import verify_password
from app.infrastructure.database.models.password_history import PasswordHistory
from app.infrastructure.database.models.user import User

PRIVACY_POLICY_VERSION = "2026.1"


def generate_temp_password(length: int = 14) -> str:
    """
    Genera una contraseña temporal criptográficamente aleatoria que cumple
    con toda la política de seguridad (mayúscula, minúscula, dígito y símbolo).
    """
    length = max(12, length)
    symbols = "!@#$%*+-=?"
    required = [
        secrets.choice(string.ascii_uppercase),
        secrets.choice(string.ascii_lowercase),
        secrets.choice(string.digits),
        secrets.choice(symbols),
    ]
    alphabet = string.ascii_letters + string.digits + symbols
    rest = [secrets.choice(alphabet) for _ in range(length - len(required))]
    chars = required + rest
    secrets.SystemRandom().shuffle(chars)
    return "".join(chars)


def validate_password_strength(password: str) -> Optional[str]:
    """
    Valida política de seguridad robusta para contraseñas:
    - Mínimo 8 caracteres
    - Al menos 1 letra mayúscula
    - Al menos 1 letra minúscula
    - Al menos 1 número
    - Al menos 1 carácter especial (!@#$%^&*...)
    Devuelve None si es válida o un mensaje descriptivo si falla.
    """
    if not password or len(password) < 8:
        return "La contraseña debe tener al menos 8 caracteres."
    if not re.search(r"[A-Z]", password):
        return "La contraseña debe incluir al menos una letra mayúscula."
    if not re.search(r"[a-z]", password):
        return "La contraseña debe incluir al menos una letra minúscula."
    if not re.search(r"\d", password):
        return "La contraseña debe incluir al menos un número."
    if not re.search(r"[^A-Za-z0-9]", password):
        return "La contraseña debe incluir al menos un carácter especial (ej. @, #, $, *, !)."
    return None


async def ensure_password_not_reused(
    db: AsyncSession,
    user: User,
    new_password: str,
) -> None:
    """Impide que el usuario reutilice su contraseña actual o cualquiera de su historial."""
    if user.hashed_password and verify_password(new_password, user.hashed_password):
        raise ValueError("La nueva contraseña no puede ser igual a tu contraseña actual.")

    rows = (
        await db.execute(
            select(PasswordHistory.password_hash).where(PasswordHistory.user_id == user.id)
        )
    ).scalars().all()
    for prev_hash in rows:
        if prev_hash and verify_password(new_password, prev_hash):
            raise ValueError(
                "Por seguridad, no puedes reutilizar una contraseña que ya usaste anteriormente."
            )


async def record_password_history(
    db: AsyncSession,
    user_id: uuid.UUID,
    password_hash: str,
) -> None:
    """Registra el hash de una contraseña en el historial del usuario."""
    if not password_hash:
        return
    existing = (
        await db.execute(
            select(PasswordHistory.id).where(
                PasswordHistory.user_id == user_id,
                PasswordHistory.password_hash == password_hash,
            )
        )
    ).scalar_one_or_none()
    if not existing:
        db.add(PasswordHistory(user_id=user_id, password_hash=password_hash))
