import os
import sys
from pathlib import Path

# Asegurar que backend/ está en sys.path y variables mínimas configuradas para pruebas unitarias
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/test_db")
os.environ.setdefault("JWT_SECRET", "unit-test-jwt-secret-key-32-chars-minimum")
os.environ.setdefault("APP_ENCRYPTION_KEY", "unit-test-app-encryption-secret-key-2026")
