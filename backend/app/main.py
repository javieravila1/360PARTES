from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from app.infrastructure.web.api.api import api_router
from app.core.config import settings
from app.core.database import engine
from app.infrastructure.database.models.base import Base

# Autodiscover de todos los modelos para crearlos:
import app.infrastructure.database.models.user
import app.infrastructure.database.models.business
import app.infrastructure.database.models.product
import app.infrastructure.database.models.sale
import app.infrastructure.database.models.purchase
import app.infrastructure.database.models.contacts
import app.infrastructure.database.models.payable
import app.infrastructure.database.models.cash
import app.infrastructure.database.models.expense
import app.infrastructure.database.models.inventory
import app.infrastructure.database.models.debt
import app.infrastructure.database.models.tenant_config
import app.infrastructure.database.models.staff_config
import app.infrastructure.database.models.system_setting
import app.infrastructure.database.models.ai_memory
import app.infrastructure.database.models.document_sequence
import app.infrastructure.database.models.saas_platform
import app.infrastructure.database.models.geo
import app.infrastructure.database.models.payments
import app.infrastructure.database.models.fiscal
import app.infrastructure.database.models.password_history
import app.infrastructure.database.models.user_session

from contextlib import asynccontextmanager
from sqlalchemy import text
from app.core.audit import AuditMiddleware

SAFE_ADDITIVE_DDL = [
    "ALTER TABLE audit_logs ALTER COLUMN business_id DROP NOT NULL",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS background_color VARCHAR DEFAULT '#F4F5F7'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS surface_color VARCHAR DEFAULT '#FFFFFF'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS sidebar_color VARCHAR DEFAULT '#111827'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS text_color VARCHAR DEFAULT '#0F172A'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS dark_background_color VARCHAR DEFAULT '#0B0F17'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS dark_surface_color VARCHAR DEFAULT '#131A26'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS dark_text_color VARCHAR DEFAULT '#F1F5F9'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS contrast_level VARCHAR DEFAULT 'standard'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS font_scale VARCHAR DEFAULT 'md'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS font_family VARCHAR DEFAULT 'albert'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS sidebar_icon_style VARCHAR DEFAULT 'filled'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS sidebar_icon_size VARCHAR DEFAULT 'md'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ui_density VARCHAR DEFAULT 'standard'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS dashboard_widgets JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS border_radius VARCHAR DEFAULT 'md'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS theme_mode VARCHAR DEFAULT 'system'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_subscription_status VARCHAR DEFAULT 'inactive'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_subscription_expires_at TIMESTAMPTZ",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_monthly_message_limit INTEGER DEFAULT 500",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_messages_used_this_month INTEGER DEFAULT 0",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_usage_month VARCHAR",
    # Fase 0–7: Parametrización total, Georreferenciación, Pasarelas, Links de Pago y DIAN/Factus
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS slug VARCHAR",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS plan_id UUID",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS plan_status VARCHAR DEFAULT 'active'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS plan_expires_at TIMESTAMPTZ",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS plan_grace_days INTEGER DEFAULT 5",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS billing_model VARCHAR DEFAULT 'SAAS_SUBSCRIPTION'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR DEFAULT 'MONTHLY'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS plan_monthly_price INTEGER DEFAULT 0",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS addons_status VARCHAR DEFAULT 'inactive'",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS addons_expires_at TIMESTAMPTZ",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS addons_monthly_price INTEGER DEFAULT 0",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS billing_payment_url VARCHAR",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS billing_notes VARCHAR",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS login_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS employee_permissions_policy JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS localization_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS tax_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS receipt_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS inventory_rules JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS catalogs_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS custom_fields_schema JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS customer_custom_fields_schema JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS sale_custom_fields_schema JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS barcode_label_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS price_lists_config JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS public_catalog_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS workspace_customization JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS automations_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS smtp_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS pipeline_stages_config JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS pos_ui_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS loyalty_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS notifications_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS maps_config JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS ai_custom_api_key_encrypted VARCHAR",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS maps_api_key_encrypted VARCHAR",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS country_iso2 VARCHAR(4) DEFAULT 'CO'",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS city_dane_code VARCHAR(20)",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20)",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS latitude NUMERIC(10,7)",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS longitude NUMERIC(10,7)",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS formatted_address VARCHAR",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS coverage_radius_km NUMERIC(8,2)",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS opening_hours JSONB",
    "ALTER TABLE businesses ADD COLUMN IF NOT EXISTS settings JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS ui_preferences JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT FALSE",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_policy_accepted_at TIMESTAMPTZ",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS privacy_policy_version VARCHAR(32)",
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS custom_attributes JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS price_overrides JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE product_batches ADD COLUMN IF NOT EXISTS expiration_date DATE",
    "ALTER TABLE product_batches ADD COLUMN IF NOT EXISTS lot_code VARCHAR",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS dv VARCHAR(4)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS person_type VARCHAR(20)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS tax_regime VARCHAR(40)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS fiscal_responsibilities JSONB DEFAULT '[]'::jsonb",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS country_iso2 VARCHAR(4) DEFAULT 'CO'",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS city_dane_code VARCHAR(20)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS latitude NUMERIC(10,7)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS longitude NUMERIC(10,7)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS credit_limit NUMERIC(14,2)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS price_list_id VARCHAR(80)",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0",
    "ALTER TABLE customers ADD COLUMN IF NOT EXISTS custom_attributes JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE sales ADD COLUMN IF NOT EXISTS custom_attributes JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS document_type VARCHAR",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS dv VARCHAR(4)",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS person_type VARCHAR(20)",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS tax_regime VARCHAR(40)",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS country_iso2 VARCHAR(4) DEFAULT 'CO'",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS city_dane_code VARCHAR(20)",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS latitude NUMERIC(10,7)",
    "ALTER TABLE suppliers ADD COLUMN IF NOT EXISTS longitude NUMERIC(10,7)",
    "ALTER TABLE saas_plans ADD COLUMN IF NOT EXISTS payment_url VARCHAR(500)",
    "ALTER TABLE saas_signup_intents ADD COLUMN IF NOT EXISTS branding_customization JSONB DEFAULT '{}'::jsonb",
    "ALTER TABLE tenant_configs ADD COLUMN IF NOT EXISTS global_role_id UUID",
    "ALTER TABLE staff_configs ADD COLUMN IF NOT EXISTS role_template_id UUID",
]

@asynccontextmanager
async def lifespan(app: FastAPI):
    from app.infrastructure.web.websocket_manager import manager

    # Advisory lock de PostgreSQL para evitar race conditions al arrancar múltiples workers (--workers 2+)
    async with engine.connect() as lock_conn:
        is_pg = "postgresql" in str(settings.DATABASE_URL)
        if is_pg:
            await lock_conn.execute(text("SELECT pg_advisory_lock(360360360)"))
            await lock_conn.commit()
        try:
            async with engine.begin() as conn:
                await conn.run_sync(Base.metadata.create_all)
                for ddl in SAFE_ADDITIVE_DDL:
                    try:
                        await conn.execute(text(ddl))
                    except Exception as e:
                        print(f"[DDL SKIP] {ddl}: {e}")
                if is_pg:
                    from app.core.rls import ensure_postgresql_rls
                    await ensure_postgresql_rls(conn)

            try:
                from seed_admin import seed
                await seed()
            except Exception as e:
                print(f"Error seeding admin user: {e}")
        finally:
            if is_pg:
                await lock_conn.execute(text("SELECT pg_advisory_unlock(360360360)"))
                await lock_conn.commit()

    await manager.start_listener(settings.DATABASE_URL)
    try:
        yield
    finally:
        await manager.stop_listener()

IS_PROD = os.getenv("ENVIRONMENT", "development").lower() == "production"

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="API for the 360PARTES multi-business management system",
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None if IS_PROD else "/docs",
    redoc_url=None if IS_PROD else "/redoc",
    openapi_url=None if IS_PROD else "/openapi.json",
)

# En producción, CORS estricto únicamente a los orígenes autorizados (sin wildcard con credenciales)
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip() and o.strip() != "*"]
if IS_PROD:
    for prod_origin in ("https://360partes.cloud", "https://www.360partes.cloud"):
        if prod_origin not in origins:
            origins.append(prod_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=(
        r"^https://([a-z0-9-]+\.)?360partes\.cloud$"
        if IS_PROD
        else r"^https?://(localhost|127\.0\.0\.1|[a-z0-9-]+\.localhost)(:\d+)?$"
    ),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Business-ID", "x-business-id", "X-Client-Platform", "X-Device-Model", "Accept", "Accept-Language", "Origin"],
)

app.include_router(api_router, prefix="/api/v1")

from app.infrastructure.web.websocket_manager import manager
from fastapi import WebSocket, WebSocketDisconnect
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
import asyncio

NON_MUTATING_BROADCAST_PREFIXES = (
    "/api/v1/ai/chat",
    "/api/v1/reports-bi/run",
    "/api/v1/auth/",
    "/api/v1/settings/verify-approval-pin",
    "/api/v1/telemetry/",
)

class BroadcastMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        req_path = request.url.path or ""
        if (
            request.method in ["POST", "PUT", "PATCH", "DELETE"]
            and 200 <= response.status_code < 300
            and not any(req_path.startswith(p) for p in NON_MUTATING_BROADCAST_PREFIXES)
        ):
            business_id = request.headers.get("x-business-id", "all")
            asyncio.create_task(manager.broadcast(business_id))
        return response

app.add_middleware(BroadcastMiddleware)
app.add_middleware(AuditMiddleware)


from starlette.exceptions import HTTPException as StarletteHTTPException
from app.core.i18n_errors import localize_http_error


@app.exception_handler(StarletteHTTPException)
async def localized_http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Agrega error_code estable y traduce detail al inglés cuando Accept-Language: en."""
    from fastapi.responses import JSONResponse

    localized_detail, error_code = localize_http_error(
        exc.detail,
        exc.status_code,
        request.headers.get("accept-language"),
    )
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": localized_detail, "error_code": error_code},
        headers=exc.headers,
    )


@app.exception_handler(Exception)
async def global_unhandled_exception_handler(request: Request, exc: Exception):
    """Captura errores 500 no controlados, los persiste en error_logs y alerta al SuperAdmin."""
    import traceback
    from fastapi.responses import JSONResponse
    from sqlalchemy import select
    from app.core.database import AsyncSessionLocal
    from app.infrastructure.database.models.saas_platform import ErrorLog, Notification
    from app.infrastructure.database.models.user import User, UserRoleGlobal

    tb_text = "".join(traceback.format_exception(type(exc), exc, exc.__traceback__))[-4000:]
    err_type = type(exc).__name__
    err_msg = str(exc)[:1000]
    req_path = str(request.url.path)[:300]
    req_method = request.method
    client_ip = request.headers.get("x-forwarded-for") or (request.client.host if request.client else None)

    try:
        async with AsyncSessionLocal() as db:
            db.add(
                ErrorLog(
                    source="BACKEND",
                    method=req_method,
                    path=req_path,
                    status_code=500,
                    error_type=err_type,
                    message=err_msg,
                    stack_trace=tb_text,
                    ip_address=(client_ip or "")[:80] or None,
                )
            )
            superadmins = (
                await db.execute(
                    select(User.id).where(
                        User.global_role == UserRoleGlobal.SUPERADMIN,
                        User.is_active == True,
                    )
                )
            ).scalars().all()
            for sa_id in superadmins:
                db.add(
                    Notification(
                        user_id=sa_id,
                        category="SYSTEM",
                        severity="error",
                        title=f"Error 500 en {req_method} {req_path}"[:155],
                        message=f"{err_type}: {err_msg}"[:500],
                        link_url="/superadmin?tab=plans",
                        payload={"path": req_path, "method": req_method, "error_type": err_type},
                    )
                )
            await db.commit()
    except Exception:
        pass

    return JSONResponse(
        status_code=500,
        content={"detail": "Error interno del servidor. El incidente ya fue registrado automáticamente."},
    )

@app.websocket("/api/v1/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket autenticado por JWT (cookie HttpOnly `access_token` o query `?token=`)
    con aislamiento multi-tenant por `business_id`.
    """
    import uuid as _uuid
    from jose import jwt as _jwt, JWTError as _JWTError
    from sqlalchemy import select as _select
    from app.core.database import AsyncSessionLocal
    from app.infrastructure.database.models.user import User as _User, UserRoleGlobal as _Role
    from app.infrastructure.database.models.business_user import BusinessUser as _BU
    from app.infrastructure.database.models.user_session import UserSession as _US

    raw_token = websocket.cookies.get("access_token") or websocket.query_params.get("token") or ""
    if raw_token.lower().startswith("bearer "):
        raw_token = raw_token[7:].strip()
    if not raw_token:
        await websocket.close(code=1008)
        return

    allowed_ids: set[str] | None = set()
    try:
        payload = _jwt.decode(raw_token, settings.JWT_SECRET, algorithms=["HS256"])
        sub = payload.get("sub")
        sid = payload.get("sid")
        if not sub:
            await websocket.close(code=1008)
            return
        user_uuid = _uuid.UUID(str(sub))
        async with AsyncSessionLocal() as db:
            user = (await db.execute(_select(_User).where(_User.id == user_uuid))).scalar_one_or_none()
            if not user or not user.is_active:
                await websocket.close(code=1008)
                return
            if sid:
                try:
                    sess = (
                        await db.execute(
                            _select(_US).where(_US.id == _uuid.UUID(str(sid)), _US.user_id == user.id)
                        )
                    ).scalar_one_or_none()
                    if sess is not None and not sess.is_active:
                        await websocket.close(code=1008)
                        return
                except ValueError:
                    await websocket.close(code=1008)
                    return
            if user.global_role == _Role.SUPERADMIN:
                allowed_ids = None
            else:
                rows = (
                    await db.execute(_select(_BU.business_id).where(_BU.user_id == user.id))
                ).scalars().all()
                allowed_ids = {str(bid) for bid in rows}
    except (_JWTError, ValueError):
        await websocket.close(code=1008)
        return
    except Exception:
        await websocket.close(code=1011)
        return

    connected = await manager.connect(websocket, allowed_business_ids=allowed_ids)
    if not connected:
        return
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/")
def read_root():
    return {"message": "Welcome to 360PARTES API"}

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok"}

import subprocess
import datetime
import urllib.parse
import logging
from fastapi import BackgroundTasks, Depends
from fastapi.responses import FileResponse
from app.infrastructure.web.api.deps import require_superadmin
from app.infrastructure.database.models.user import User

_sec_logger = logging.getLogger("360partes.security")

@app.post("/api/v1/system/backup")
async def create_backup(
    background_tasks: BackgroundTasks,
    _superadmin: User = Depends(require_superadmin),
):
    """
    Respaldo completo PostgreSQL (.dump) — estrictamente reservado para SuperAdmin
    para impedir cualquier fuga de datos entre tenants en la base compartida.
    """
    try:
        db_url_parsed = urllib.parse.urlparse(settings.DATABASE_URL)
        user = db_url_parsed.username or "postgres"
        password = db_url_parsed.password
        host = db_url_parsed.hostname or "localhost"
        port = db_url_parsed.port or 5432
        dbname = db_url_parsed.path.lstrip('/')

        filename = f"/tmp/{dbname}_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.dump"

        env = os.environ.copy()
        if password:
            env["PGPASSWORD"] = password

        cmd = [
            "pg_dump",
            "-U", user,
            "-h", host,
            "-p", str(port),
            "-Fc",
            "--create",
            dbname,
            "-f", filename,
        ]

        await asyncio.to_thread(subprocess.run, cmd, env=env, check=True, capture_output=True)

        def cleanup_file():
            import time
            time.sleep(300)
            try:
                os.remove(filename)
            except Exception:
                pass

        background_tasks.add_task(cleanup_file)

        return FileResponse(
            path=filename,
            media_type="application/octet-stream",
            filename=os.path.basename(filename),
        )
    except Exception:
        _sec_logger.exception("Error generating PostgreSQL backup")
        from fastapi.responses import JSONResponse
        return JSONResponse(
            status_code=500,
            content={"success": False, "detail": "No se pudo generar el respaldo de base de datos."},
        )

