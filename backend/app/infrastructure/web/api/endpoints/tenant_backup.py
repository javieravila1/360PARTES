from __future__ import annotations

from datetime import datetime, timezone
import logging
import re

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import check_module_enabled, check_permission_allowed, is_user_employee
from app.core.rate_limit import check_rate_limit
from app.infrastructure.database.models.audit import AuditLog
from app.infrastructure.database.models.user import User, UserRoleGlobal
from app.infrastructure.services.tenant_backup_service import (
    TENANT_EXPORT_TABLES,
    EXCLUDED_SENSITIVE_TABLES,
    collect_tenant_dataset,
    render_tenant_portable_zip,
    render_tenant_sql_gzip,
    resolve_owner_scope,
)
from app.infrastructure.web.api.deps import get_current_user

router = APIRouter()
_logger = logging.getLogger("360partes.tenant_backup")


async def _ensure_owner_backup_access(db: AsyncSession, user: User) -> None:
    if user.global_role == UserRoleGlobal.SUPERADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El SuperAdmin utiliza el respaldo global del sistema (/api/v1/system/backup).",
        )
    if await is_user_employee(db, user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el propietario principal de la cuenta puede exportar respaldos de base de datos.",
        )
    has_mod = await check_module_enabled(db, user, "backups")
    has_perm = await check_permission_allowed(db, user, "system", "backup")
    if not has_mod or not has_perm:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tu plan actual no tiene habilitado el módulo de respaldos de base de datos.",
        )


def _safe_filename_slug(raw: str) -> str:
    clean = re.sub(r"[^a-zA-Z0-9_-]+", "_", (raw or "mi_negocio").strip().lower()).strip("_")
    return clean[:48] or "mi_negocio"


@router.get("/backup/summary")
async def get_tenant_backup_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Resumen en vivo de lo que incluirá el respaldo propio aislado del dueño."""
    await _ensure_owner_backup_access(db, current_user)
    biz_ids, staff_ids, biz_meta, cfg = await resolve_owner_scope(db, current_user.id)
    return {
        "brand_name": (cfg.brand_name if cfg and cfg.brand_name else "360PARTES"),
        "slug": (cfg.slug if cfg and cfg.slug else None),
        "businesses_count": len(biz_ids),
        "businesses": biz_meta,
        "staff_count": len(staff_ids),
        "tables_count": len(TENANT_EXPORT_TABLES),
        "included_tables": [t.table_name for t in TENANT_EXPORT_TABLES],
        "excluded_sensitive_tables": EXCLUDED_SENSITIVE_TABLES,
        "formats": [
            {
                "id": "sql",
                "label": "SQL PostgreSQL (.sql.gz)",
                "description": "Sentencias INSERT aisladas en orden de llaves foráneas, restaurables en PostgreSQL.",
            },
            {
                "id": "zip",
                "label": "Paquete Portable Excel/CSV + JSON (.zip)",
                "description": "Un archivo CSV por tabla listo para Excel/Power BI, archivos JSON y manifest SHA-256.",
            },
        ],
    }


@router.post("/backup")
async def download_tenant_backup(
    request: Request,
    format: str = Query("sql", pattern="^(sql|zip)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Exporta un respaldo 100% aislado a los datos del dueño autenticado:
    - format=sql -> .sql.gz restaurable en PostgreSQL
    - format=zip -> .zip portable con CSV (UTF-8 BOM), JSON y manifest.json
    """
    await _ensure_owner_backup_access(db, current_user)

    # Máximo 3 exportaciones por hora por dueño para proteger CPU/IO de la BD compartida
    allowed, retry_after = check_rate_limit(
        "tenant_backup",
        str(current_user.id),
        max_requests=3,
        window_seconds=3600,
    )
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Has alcanzado el límite de 3 respaldos por hora. Intenta de nuevo en {max(1, retry_after // 60)} min.",
            headers={"Retry-After": str(retry_after)},
        )

    try:
        dataset = await collect_tenant_dataset(db, current_user)
        safe_slug = _safe_filename_slug(dataset["slug"])
        ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")

        if format == "zip":
            payload_bytes = render_tenant_portable_zip(dataset)
            filename = f"360partes_portable_{safe_slug}_{ts}.zip"
            media_type = "application/zip"
        else:
            payload_bytes = render_tenant_sql_gzip(dataset)
            filename = f"360partes_dump_{safe_slug}_{ts}.sql.gz"
            media_type = "application/gzip"

        first_biz_id = None
        if dataset["businesses"]:
            import uuid as _uuid
            first_biz_id = _uuid.UUID(dataset["businesses"][0]["id"])

        db.add(
            AuditLog(
                business_id=first_biz_id,
                user_id=current_user.id,
                action="TENANT_BACKUP_EXPORT",
                entity_type="TenantBackup",
                entity_id=str(current_user.id),
                new_values={
                    "format": format,
                    "filename": filename,
                    "businesses_count": len(dataset["businesses"]),
                    "total_rows": dataset["total_rows"],
                    "size_bytes": len(payload_bytes),
                },
                ip_address=(
                    request.headers.get("cf-connecting-ip")
                    or request.headers.get("x-real-ip")
                    or (request.client.host if request.client else None)
                ),
            )
        )
        await db.commit()

        return Response(
            content=payload_bytes,
            media_type=media_type,
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"',
                "Cache-Control": "no-store",
                "X-Backup-Rows": str(dataset["total_rows"]),
                "X-Backup-Tables": str(len(dataset["tables"])),
            },
        )
    except HTTPException:
        raise
    except Exception:
        _logger.exception("Error generating tenant-isolated backup for owner %s", current_user.id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No se pudo generar tu respaldo de base de datos. Intenta nuevamente.",
        )
