from datetime import date, datetime
from decimal import Decimal
import json
import re
from typing import Any, Optional
import uuid

from jose import jwt
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.infrastructure.database.models.audit import AuditLog
from app.infrastructure.database.models.brand import Brand
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.category import Category
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User

SENSITIVE_KEYS = {
    "hashed_password",
    "password",
    "new_password",
    "current_password",
    "reset_password_pin",
    "reset_password_expires",
    "access_token",
    "session_token",
    "host_session_token",
}

UUID_RE = r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"


def _json_safe(val: Any) -> Any:
    if val is None or isinstance(val, (bool, int, float, str)):
        return val
    if isinstance(val, Decimal):
        return float(val)
    if isinstance(val, uuid.UUID):
        return str(val)
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    if hasattr(val, "value"):
        return val.value
    if isinstance(val, dict):
        return {str(k): _json_safe(v) for k, v in val.items() if str(k) not in SENSITIVE_KEYS}
    if isinstance(val, (list, tuple, set)):
        return [_json_safe(v) for v in val]
    return str(val)


def serialize_orm_instance(obj: Any) -> Optional[dict]:
    if obj is None:
        return None
    out: dict[str, Any] = {}
    for col in obj.__table__.columns:
        if col.name in SENSITIVE_KEYS:
            continue
        out[col.name] = _json_safe(getattr(obj, col.name, None))

    # Relaciones útiles para contexto en snapshots
    if isinstance(obj, Sale) and "details" in obj.__dict__ and obj.details:
        out["details"] = [
            {
                "product_id": str(d.product_id) if d.product_id else None,
                "product_name": d.product.name if getattr(d, "product", None) else None,
                "quantity": float(d.quantity or 0),
                "unit_price": float(d.unit_price or 0),
                "total": float(d.total or 0),
            }
            for d in obj.details
        ]
    elif isinstance(obj, Product) and "batches" in obj.__dict__ and obj.batches:
        out["batches_summary"] = [
            {
                "id": str(b.id),
                "current_stock": float(b.current_stock or 0),
                "cost_price": float(b.cost_price or 0),
                "selling_price": float(b.selling_price or 0),
            }
            for b in obj.batches
        ]
    elif isinstance(obj, Debt) and "payments" in obj.__dict__ and obj.payments:
        out["payments_count"] = len(obj.payments)
    return out


def compute_diff(before: Optional[dict], after: Optional[dict]) -> dict[str, dict[str, Any]]:
    if not isinstance(before, dict) or not isinstance(after, dict):
        return {}
    ignore = {"updated_at", "created_at"}
    changes: dict[str, dict[str, Any]] = {}
    all_keys = set(before.keys()) | set(after.keys())
    for k in sorted(all_keys):
        if k in ignore or k in SENSITIVE_KEYS:
            continue
        old_v = before.get(k)
        new_v = after.get(k)
        if old_v != new_v:
            changes[k] = {"before": old_v, "after": new_v}
    return changes


def _decode_user_id_from_token(token: Optional[str]) -> Optional[uuid.UUID]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        sub = payload.get("sub")
        return uuid.UUID(sub) if sub else None
    except Exception:
        return None


def _extract_route_info(method: str, path: str) -> tuple[str, str, Optional[str], Optional[str]]:
    """
    Retorna (action, entity, entity_id, human_summary_prefix).
    """
    clean = path.rstrip("/")

    if clean == "/api/v1/auth/login":
        return ("LOGIN", "Auth", None, "Inicio de sesión")
    if clean == "/api/v1/auth/logout":
        return ("LOGOUT", "Auth", None, "Cierre de sesión")
    if clean == "/api/v1/auth/change-password":
        return ("CHANGE_PASSWORD", "Auth", None, "Cambio de contraseña")
    if clean == "/api/v1/auth/change-email":
        return ("CHANGE_EMAIL", "Auth", None, "Cambio de correo electrónico")
    if clean == "/api/v1/auth/reset-password":
        return ("RESET_PASSWORD", "Auth", None, "Restablecimiento de contraseña")
    if clean == "/api/v1/system/backup":
        return ("BACKUP", "System", "database", "Descarga de respaldo de base de datos")

    # Patrones específicos con sub-rutas
    m = re.match(rf"^/api/v1/products/({UUID_RE})/stock$", clean)
    if m:
        return ("ADJUST_STOCK", "Product", m.group(1), "Incremento de stock en producto")

    m = re.match(rf"^/api/v1/sales/({UUID_RE})/return$", clean)
    if m:
        return ("RETURN", "Sale", m.group(1), "Devolución sobre venta")

    m = re.match(rf"^/api/v1/debts/({UUID_RE})/payments$", clean)
    if m:
        return ("PAYMENT", "Debt", m.group(1), "Abono registrado en crédito/deuda")

    m = re.match(rf"^/api/v1/superadmin/owners/({UUID_RE})/businesses$", clean)
    if m:
        return ("CREATE", "Business", None, "Creación de negocio para dueño (SuperAdmin)")

    # Mapa de rutas CRUD estándar
    crud_patterns = [
        (rf"^/api/v1/products(?:/({UUID_RE}))?$", "Product", "producto"),
        (rf"^/api/v1/sales(?:/({UUID_RE}))?$", "Sale", "venta"),
        (rf"^/api/v1/brands(?:/({UUID_RE}))?$", "Brand", "marca"),
        (rf"^/api/v1/categories(?:/({UUID_RE}))?$", "Category", "categoría"),
        (rf"^/api/v1/cash/expenses(?:/({UUID_RE}))?$", "Expense", "gasto"),
        (rf"^/api/v1/debts(?:/({UUID_RE}))?$", "Debt", "crédito/deuda"),
        (rf"^/api/v1/contacts/customers(?:/({UUID_RE}))?$", "Customer", "cliente"),
        (rf"^/api/v1/contacts/suppliers(?:/({UUID_RE}))?$", "Supplier", "proveedor"),
        (rf"^/api/v1/businesses(?:/({UUID_RE}))?$", "Business", "negocio"),
        (rf"^/api/v1/staff(?:/({UUID_RE}))?$", "Staff", "encargado"),
        (rf"^/api/v1/superadmin/owners(?:/({UUID_RE}))?$", "Owner", "dueño/configuración"),
        (rf"^/api/v1/purchases(?:/({UUID_RE}))?$", "Purchase", "compra"),
    ]

    verb_map = {
        "POST": ("CREATE", "Creó"),
        "PUT": ("UPDATE", "Modificó"),
        "PATCH": ("UPDATE", "Actualizó"),
        "DELETE": ("DELETE", "Eliminó"),
    }
    action, verb_es = verb_map.get(method, (method, method))

    for pattern, entity, label in crud_patterns:
        match = re.match(pattern, clean)
        if match:
            eid = match.group(1) if match.lastindex else None
            return (action, entity, eid, f"{verb_es} {label}")

    return (action, "System", None, f"{verb_es} recurso ({clean})")


async def _fetch_snapshot(entity: str, entity_id: Optional[str]) -> Optional[dict]:
    if not entity_id:
        return None
    try:
        uid = uuid.UUID(entity_id)
    except ValueError:
        return None

    async with AsyncSessionLocal() as db:
        if entity == "Product":
            obj = (
                await db.execute(select(Product).options(selectinload(Product.batches)).where(Product.id == uid))
            ).scalar_one_or_none()
            return serialize_orm_instance(obj)
        if entity == "Sale":
            obj = (
                await db.execute(
                    select(Sale)
                    .options(selectinload(Sale.details).selectinload(SaleDetail.product))
                    .where(Sale.id == uid)
                )
            ).scalar_one_or_none()
            return serialize_orm_instance(obj)
        if entity == "Brand":
            return serialize_orm_instance(await db.get(Brand, uid))
        if entity == "Category":
            return serialize_orm_instance(await db.get(Category, uid))
        if entity == "Expense":
            return serialize_orm_instance(await db.get(Expense, uid))
        if entity == "Debt":
            obj = (
                await db.execute(select(Debt).options(selectinload(Debt.payments)).where(Debt.id == uid))
            ).scalar_one_or_none()
            return serialize_orm_instance(obj)
        if entity == "Customer":
            return serialize_orm_instance(await db.get(Customer, uid))
        if entity == "Supplier":
            return serialize_orm_instance(await db.get(Supplier, uid))
        if entity == "Business":
            return serialize_orm_instance(await db.get(Business, uid))
        if entity in ("Staff", "Owner"):
            user_obj = await db.get(User, uid)
            data = serialize_orm_instance(user_obj)
            if data and entity == "Owner":
                cfg = (
                    await db.execute(select(TenantConfig).where(TenantConfig.owner_id == uid))
                ).scalar_one_or_none()
                if cfg:
                    data["tenant_config"] = serialize_orm_instance(cfg)
            return data
    return None


def _build_readable_summary(base_summary: str, entity: str, before: Optional[dict], after: Optional[dict], changes: dict) -> str:
    ref_obj = after or before or {}
    label = (
        ref_obj.get("name")
        or ref_obj.get("company_name")
        or ref_obj.get("concept")
        or ref_obj.get("description")
        or ref_obj.get("invoice_number")
        or ref_obj.get("email")
    )
    parts = [base_summary]
    if label:
        parts.append(f'"{label}"')
    if changes:
        changed_keys = ", ".join(list(changes.keys())[:5])
        suffix = f" (+{len(changes) - 5} más)" if len(changes) > 5 else ""
        parts.append(f"[{changed_keys}{suffix}]")
    return " ".join(parts)


class AuditMiddleware(BaseHTTPMiddleware):
    """
    Intercepta todas las operaciones de escritura y autenticación exitosas,
    capturando el snapshot ANTES (before), DESPUÉS (after) y los campos modificados (changes).
    """

    async def dispatch(self, request: Request, call_next):
        method = request.method.upper()
        path = request.url.path

        if method not in ("POST", "PUT", "PATCH", "DELETE") or not path.startswith("/api/v1/"):
            return await call_next(request)

        # Ignorar subida de archivos binarios y chat IA (las mutaciones IA registran su propia auditoría con before/after)
        if path.endswith("/upload") or path.endswith("/upload-logo") or path.startswith("/api/v1/ai/"):
            return await call_next(request)

        action, entity, entity_id, base_summary = _extract_route_info(method, path)

        # Resolver usuario actual antes de la llamada
        auth_header = request.headers.get("authorization") or ""
        bearer = auth_header.split(" ", 1)[1].strip() if auth_header.lower().startswith("bearer ") else None
        cookie_token = (
            request.cookies.get("host_session_token")
            or request.cookies.get("session_token")
            or request.cookies.get("access_token")
        )
        user_id = _decode_user_id_from_token(cookie_token or bearer)

        biz_header = request.headers.get("x-business-id") or request.headers.get("X-Business-ID")
        business_id: Optional[uuid.UUID] = None
        if biz_header:
            try:
                business_id = uuid.UUID(biz_header)
            except ValueError:
                business_id = None
        elif entity == "Business" and entity_id:
            try:
                business_id = uuid.UUID(entity_id)
            except ValueError:
                business_id = None

        # Capturar estado ANTES para modificaciones / eliminaciones / ajustes / devoluciones / abonos
        before_snapshot: Optional[dict] = None
        if entity_id and action in ("UPDATE", "DELETE", "ADJUST_STOCK", "RETURN", "PAYMENT"):
            try:
                before_snapshot = await _fetch_snapshot(entity, entity_id)
                if not business_id and before_snapshot and before_snapshot.get("business_id"):
                    business_id = uuid.UUID(str(before_snapshot["business_id"]))
            except Exception:
                before_snapshot = None

        response = await call_next(request)

        if not (200 <= response.status_code < 300):
            return response

        # Leer cuerpo de respuesta JSON de forma segura (sin romper FileResponse/streaming grandes)
        resp_json: Any = None
        content_type = response.headers.get("content-type", "")
        if "application/json" in content_type and hasattr(response, "body_iterator"):
            body_chunks = []
            async for chunk in response.body_iterator:
                body_chunks.append(chunk)
            raw_body = b"".join(body_chunks)
            try:
                resp_json = json.loads(raw_body.decode("utf-8"))
            except Exception:
                resp_json = None
            new_response = Response(
                content=raw_body,
                status_code=response.status_code,
            )
            # Preservar todos los headers originales (incluidos multiples Set-Cookie) con content-length exacto
            preserved_headers = [
                (k, v) for (k, v) in response.raw_headers if k.lower() != b"content-length"
            ]
            preserved_headers.append((b"content-length", str(len(raw_body)).encode("latin-1")))
            new_response.raw_headers = preserved_headers
            response = new_response

        try:
            # En LOGIN el user_id viene dentro del token recién emitido
            if action == "LOGIN" and isinstance(resp_json, dict) and resp_json.get("access_token"):
                user_id = _decode_user_id_from_token(resp_json.get("access_token"))
                entity_id = str(user_id) if user_id else "login"

            # En CREATE extraer el ID creado desde la respuesta
            after_snapshot: Optional[dict] = None
            if action == "CREATE":
                if isinstance(resp_json, dict):
                    created_id = resp_json.get("id")
                    if created_id:
                        entity_id = str(created_id)
                    after_snapshot = _json_safe(resp_json)
                    if not business_id and isinstance(after_snapshot, dict) and after_snapshot.get("business_id"):
                        try:
                            business_id = uuid.UUID(str(after_snapshot["business_id"]))
                        except ValueError:
                            pass
            elif action in ("UPDATE", "ADJUST_STOCK", "RETURN", "PAYMENT") and entity_id:
                after_snapshot = await _fetch_snapshot(entity, entity_id)
                if after_snapshot is None and isinstance(resp_json, dict):
                    after_snapshot = _json_safe(resp_json)

            changes = compute_diff(before_snapshot, after_snapshot)
            ip_address = (
                (request.headers.get("x-forwarded-for") or "").split(",")[0].strip()
                or (request.client.host if request.client else None)
            )
            user_agent = (request.headers.get("user-agent") or "")[:240]

            summary = _build_readable_summary(base_summary, entity, before_snapshot, after_snapshot, changes)

            details_payload = {
                "summary": summary,
                "method": method,
                "path": path,
                "ip_address": ip_address,
                "user_agent": user_agent,
                "before": before_snapshot,
                "after": after_snapshot if action != "LOGIN" else None,
                "changes": changes,
            }

            async with AsyncSessionLocal() as audit_db:
                audit_db.add(
                    AuditLog(
                        business_id=business_id,
                        user_id=user_id,
                        action=action,
                        entity=entity,
                        entity_id=str(entity_id or user_id or "global"),
                        details=details_payload,
                    )
                )
                await audit_db.commit()
        except Exception as e:
            print(f"[AUDIT WARNING] No se pudo registrar auditoria para {method} {path}: {e}")

        return response
