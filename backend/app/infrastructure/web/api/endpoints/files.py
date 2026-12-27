import logging
import mimetypes
from typing import Dict
import uuid

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse

from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import (
    get_current_business_id,
    require_owner_or_admin,
)
from app.infrastructure.services.storage_service import StorageService

router = APIRouter()
storage_service = StorageService()
_files_logger = logging.getLogger("360partes.files")

MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB

ALLOWED_IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


def _detect_safe_image_mime(content: bytes) -> str | None:
    """Valida los magic bytes reales del archivo para bloquear SVG/HTML/scripts disfrazados."""
    if len(content) < 12:
        return None
    if content[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if content[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return "image/webp"
    if content[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    return None


def _infer_public_base(request: Request) -> str:
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme
    host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    if host:
        return f"{proto}://{host}"
    return str(request.base_url).rstrip("/")


@router.post("/upload", response_model=Dict[str, str])
async def upload_file(
    request: Request,
    file: UploadFile = File(...),
    business_id: uuid.UUID = Depends(get_current_business_id),
):
    """
    Sube una imagen o documento al almacenamiento persistente (disco NVMe del VPS o S3/R2)
    y retorna la URL pública lista para Web y App Móvil.
    """
    try:
        content = await file.read()
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="El archivo supera el tamaño máximo permitido (5 MB)")
        detected_mime = _detect_safe_image_mime(content)
        if not detected_mime:
            raise HTTPException(status_code=400, detail="Formato de imagen no válido. Solo se permiten JPG, PNG, WebP o GIF reales.")
        await file.seek(0)
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename or "image.png",
            detected_mime,
            _infer_public_base(request),
            "item",
        )
        return {"url": file_url}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception:
        _files_logger.exception("Error subiendo archivo")
        raise HTTPException(status_code=500, detail="Error interno al subir el archivo.")


@router.post("/upload-logo", response_model=Dict[str, str])
async def upload_brand_logo(
    request: Request,
    file: UploadFile = File(...),
    _user: User = Depends(require_owner_or_admin),
):
    """
    Permite a Dueños y SuperAdmin subir su logo corporativo sin requerir negocio activo.
    """
    try:
        content = await file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="El logo supera el tamaño máximo permitido (5 MB)")
        detected_mime = _detect_safe_image_mime(content)
        if not detected_mime:
            raise HTTPException(status_code=400, detail="Logo inválido. Solo se permiten imágenes reales JPG, PNG, WebP o GIF.")
        await file.seek(0)
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename or "logo.png",
            detected_mime,
            _infer_public_base(request),
            "logo",
        )
        return {"url": file_url}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception:
        _files_logger.exception("Error subiendo logo")
        raise HTTPException(status_code=500, detail="Error interno al subir el logo.")


EXT_TO_MIME = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
}


@router.get("/media/{filename}")
async def serve_media(filename: str):
    """
    Sirve imágenes y archivos almacenados en el disco NVMe del servidor con caché HTTP inmutable.
    """
    file_path = storage_service.get_local_file_path(filename)
    if not file_path:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    ext = file_path.suffix.lower()
    media_type = EXT_TO_MIME.get(ext) or mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
    if media_type not in ALLOWED_IMAGE_MIMES:
        media_type = "application/octet-stream"
    return FileResponse(
        path=str(file_path),
        media_type=media_type,
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
            "Content-Disposition": "inline",
        },
    )
