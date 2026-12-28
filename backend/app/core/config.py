from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    PROJECT_NAME: str = "360PARTES"
    DATABASE_URL: str
    JWT_SECRET: str
    JWT_ACCESS_EXPIRE: int = 43200
    JWT_REFRESH_EXPIRE: int = 43200
    CORS_ORIGINS: str = "*"

    # Almacenamiento de archivos: 'local' (disco NVMe VPS Hostinger, sin MinIO) o 's3' (Cloudflare R2 / S3)
    STORAGE_BACKEND: str = "local"
    UPLOAD_DIR: str = "/app/uploads"
    PUBLIC_BASE_URL: str = "https://360partes.cloud"

    # Opcional: S3 / Cloudflare R2 si se configura STORAGE_BACKEND=s3
    S3_ENDPOINT_URL: Optional[str] = None
    S3_ACCESS_KEY: Optional[str] = None
    S3_SECRET_KEY: Optional[str] = None
    S3_BUCKET: str = "360partes"
    S3_REGION: str = "auto"
    S3_PUBLIC_URL: Optional[str] = None

    # Compatibilidad heredada (no se usa en modo local)
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin"
    MINIO_BUCKET: str = "360partes"
    MINIO_REGION: str = "us-east-1"

    # Asistente IA (Compatible con Groq, OpenAI, Ollama o vLLM nativo)
    AI_BASE_URL: str = "https://api.groq.com/openai/v1"
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # Llave maestra para cifrado de secretos en reposo (pasarelas, certificados DIAN, Factus, Groq BYOK)
    APP_ENCRYPTION_KEY: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")


settings = Settings()
