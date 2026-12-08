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

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB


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
            raise HTTPException(status_code=413, detail="El archivo supera el tamaño máximo permitido (10 MB)")
        await file.seek(0)
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename or "image.png",
            file.content_type,
            _infer_public_base(request),
            "item",
        )
        return {"url": file_url}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error subiendo archivo: {str(e)}")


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
        await file.seek(0)
        file_url = await run_in_threadpool(
            storage_service.upload_file,
            file.file,
            file.filename or "logo.png",
            file.content_type,
            _infer_public_base(request),
            "logo",
        )
        return {"url": file_url}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error subiendo logo: {str(e)}")


@router.get("/media/{filename}")
async def serve_media(filename: str):
    """
    Sirve imágenes y archivos almacenados en el disco NVMe del servidor con caché HTTP inmutable.
    """
    file_path = storage_service.get_local_file_path(filename)
    if not file_path:
        raise HTTPException(status_code=404, detail="Archivo no encontrado")
    media_type = mimetypes.guess_type(str(file_path))[0] or "application/octet-stream"
    return FileResponse(
        path=str(file_path),
        media_type=media_type,
        headers={
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
        },
    )
