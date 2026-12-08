import mimetypes
import os
import re
import shutil
import uuid
from pathlib import Path
from typing import BinaryIO, Optional

from app.core.config import settings

ALLOWED_EXTENSIONS = {
    "jpg", "jpeg", "png", "webp", "gif", "svg", "ico", "pdf", "avif"
}
SAFE_FILENAME_RE = re.compile(r"^[a-zA-Z0-9._-]+$")


class StorageService:
    """
    Servicio de almacenamiento desacoplado:
    - 'local' (por defecto): guarda archivos en disco NVMe persistente del VPS (Hostinger)
      y los sirve mediante /api/v1/files/media/{filename} con caché HTTP inmutable.
      Cero dependencia de MinIO Docker.
    - 's3': compatible con Cloudflare R2, AWS S3 o Backblaze B2 cuando se configure.
    """

    def __init__(self):
        self.backend = (settings.STORAGE_BACKEND or "local").strip().lower()
        self._s3_client = None
        self.upload_dir = self._resolve_upload_dir()

    def _resolve_upload_dir(self) -> Path:
        configured = Path(settings.UPLOAD_DIR or "/app/uploads")
        try:
            configured.mkdir(parents=True, exist_ok=True)
            return configured
        except OSError:
            fallback = Path(__file__).resolve().parents[3] / "uploads"
            fallback.mkdir(parents=True, exist_ok=True)
            return fallback

    def _get_s3_client(self):
        if self._s3_client is None:
            import boto3

            endpoint = settings.S3_ENDPOINT_URL or f"http://{settings.MINIO_ENDPOINT}"
            self._s3_client = boto3.client(
                "s3",
                endpoint_url=endpoint,
                aws_access_key_id=settings.S3_ACCESS_KEY or settings.MINIO_ACCESS_KEY,
                aws_secret_access_key=settings.S3_SECRET_KEY or settings.MINIO_SECRET_KEY,
                region_name=settings.S3_REGION or settings.MINIO_REGION,
            )
        return self._s3_client

    def _sanitize_extension(self, filename: str, content_type: Optional[str]) -> str:
        ext = ""
        if filename and "." in filename:
            ext = filename.rsplit(".", 1)[-1].strip().lower()
        if not ext and content_type:
            guessed = mimetypes.guess_extension(content_type.split(";")[0].strip())
            if guessed:
                ext = guessed.lstrip(".").lower()
        if ext == "jpe":
            ext = "jpg"
        if ext and ext not in ALLOWED_EXTENSIONS:
            raise ValueError(f"Tipo de archivo no permitido (.{ext}). Usa JPG, PNG, WEBP, GIF, SVG o PDF.")
        return ext or "bin"

    def upload_file(
        self,
        file_obj: BinaryIO,
        filename: str,
        content_type: Optional[str] = None,
        base_url: Optional[str] = None,
        prefix: str = "",
    ) -> str:
        ext = self._sanitize_extension(filename or "upload", content_type)
        clean_prefix = re.sub(r"[^a-zA-Z0-9_-]", "", prefix or "").strip("_-")
        unique_name = f"{clean_prefix}_{uuid.uuid4().hex}.{ext}" if clean_prefix else f"{uuid.uuid4().hex}.{ext}"

        if not content_type:
            content_type = mimetypes.guess_type(unique_name)[0] or "application/octet-stream"

        if self.backend == "s3":
            bucket = settings.S3_BUCKET or settings.MINIO_BUCKET
            s3 = self._get_s3_client()
            s3.upload_fileobj(
                file_obj,
                bucket,
                unique_name,
                ExtraArgs={"ContentType": content_type},
            )
            if settings.S3_PUBLIC_URL:
                return f"{settings.S3_PUBLIC_URL.rstrip('/')}/{unique_name}"
            endpoint = (settings.S3_ENDPOINT_URL or f"http://{settings.MINIO_ENDPOINT}").rstrip("/")
            return f"{endpoint}/{bucket}/{unique_name}"

        # Almacenamiento local NVMe (Hostinger VPS)
        dest_path = self.upload_dir / unique_name
        file_obj.seek(0)
        with open(dest_path, "wb") as out_f:
            shutil.copyfileobj(file_obj, out_f)

        public_base = (settings.PUBLIC_BASE_URL or base_url or "").rstrip("/")
        if public_base:
            return f"{public_base}/api/v1/files/media/{unique_name}"
        return f"/api/v1/files/media/{unique_name}"

    def get_local_file_path(self, filename: str) -> Optional[Path]:
        clean_name = os.path.basename(filename or "")
        if not clean_name or clean_name != filename or not SAFE_FILENAME_RE.match(clean_name):
            return None
        path = (self.upload_dir / clean_name).resolve()
        try:
            path.relative_to(self.upload_dir.resolve())
        except ValueError:
            return None
        return path if path.is_file() else None
