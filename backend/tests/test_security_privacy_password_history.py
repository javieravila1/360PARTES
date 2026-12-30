import asyncio
import hashlib
import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core.password_policy import (
    PRIVACY_POLICY_VERSION,
    ensure_password_not_reused,
    generate_temp_password,
    record_password_history,
    validate_password_strength,
)
from app.infrastructure.database.models.user import User


def _fake_hash(plain: str) -> str:
    return "sha256$" + hashlib.sha256(plain.encode("utf-8")).hexdigest()


def _fake_verify(plain: str, hashed: str) -> bool:
    return _fake_hash(plain) == hashed


def test_password_strength_rules():
    assert validate_password_strength("123456") is not None
    assert validate_password_strength("abcdefgh") is not None  # sin mayúscula/número/símbolo
    assert validate_password_strength("Abcdefgh") is not None  # sin número/símbolo
    assert validate_password_strength("Abcdefg1") is not None  # sin símbolo
    assert validate_password_strength("Abcdef1!") is None
    assert validate_password_strength(generate_temp_password()) is None
    assert PRIVACY_POLICY_VERSION == "2026.1"


def test_password_history_blocks_reused_passwords():
    uid = uuid.uuid4()
    old_hash_1 = _fake_hash("PrimeraClave1!")
    current_hash = _fake_hash("SegundaClave2@")

    user = User(
        id=uid,
        email="dueno@empresa.co",
        hashed_password=current_hash,
        first_name="Carlos",
        last_name="Pérez",
    )

    mock_scalars = MagicMock()
    mock_scalars.all.return_value = [old_hash_1, current_hash]
    mock_res = MagicMock()
    mock_res.scalars.return_value = mock_scalars

    db = AsyncMock()
    db.execute = AsyncMock(return_value=mock_res)

    with patch("app.core.password_policy.verify_password", side_effect=_fake_verify):
        # Reutilizar la actual -> bloqueado
        with pytest.raises(ValueError, match="actual"):
            asyncio.run(ensure_password_not_reused(db, user, "SegundaClave2@"))

        # Reutilizar una anterior del historial -> bloqueado
        with pytest.raises(ValueError, match="reutilizar"):
            asyncio.run(ensure_password_not_reused(db, user, "PrimeraClave1!"))

        # Nueva contraseña distinta -> permitida
        asyncio.run(ensure_password_not_reused(db, user, "TerceraClave3#"))


def test_record_password_history_avoids_duplicate_hash():
    uid = uuid.uuid4()
    h = _fake_hash("NuevaClave4$")

    # Primera vez: no existe -> agrega
    res_none = MagicMock()
    res_none.scalar_one_or_none.return_value = None
    db = AsyncMock()
    db.execute = AsyncMock(return_value=res_none)
    asyncio.run(record_password_history(db, uid, h))
    assert db.add.call_count == 1

    # Segunda vez: ya existe -> no duplica
    res_exists = MagicMock()
    res_exists.scalar_one_or_none.return_value = uuid.uuid4()
    db2 = AsyncMock()
    db2.execute = AsyncMock(return_value=res_exists)
    asyncio.run(record_password_history(db2, uid, h))
    assert db2.add.call_count == 0
