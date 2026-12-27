from __future__ import annotations

from datetime import datetime, timedelta, timezone
import hashlib
import logging
import re
from typing import Any, Optional
import urllib.parse
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, Query, Request, UploadFile, status
from fastapi.concurrency import run_in_threadpool
import httpx
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import INDUSTRY_PRESETS, MODULES_CATALOG, THEME_PRESETS
from app.core.rate_limit import check_rate_limit
from app.core.secrets import decrypt_secret
from app.core.subdomains import (
    ROOT_DOMAIN,
    normalize_tenant_slug as _normalize_slug,
    validate_tenant_slug as _validate_slug_syntax,
)
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.saas_platform import (
    SaasBillingEvent,
    SaasPlan,
    SaasSignupIntent,
)
from app.infrastructure.database.models.system_setting import SystemSetting
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User
from app.infrastructure.services.signup_provisioning import complete_signup_intent
from app.infrastructure.services.storage_service import StorageService

router = APIRouter()
_storage_service = StorageService()
_logger = logging.getLogger("360partes.public_signup")

ANNUAL_MONTHS_CHARGED = 10  # 2 meses gratis pagando anual
SIGNUP_INTENT_TTL_HOURS = 24
ROOT_PUBLIC_DOMAIN = ROOT_DOMAIN

_MODULE_LABEL_MAP: dict[str, str] = {
    m["key"]: m["label"] for m in MODULES_CATALOG
}


def _client_ip(request: Request) -> str:
    return (
        request.headers.get("cf-connecting-ip")
        or request.headers.get("x-real-ip")
        or (request.client.host if request.client else "unknown")
    )


async def _load_platform_billing_settings(db: AsyncSession) -> dict[str, str]:
    rows = (
        await db.execute(
            select(SystemSetting).where(
                SystemSetting.key.in_(
                    [
                        "saas_wompi_url",
                        "saas_wompi_public_key",
                        "saas_wompi_integrity_secret",
                        "saas_whatsapp",
                        "saas_bre_b_key",
                        "saas_bank_instructions",
                    ]
                )
            )
        )
    ).scalars().all()
    out: dict[str, str] = {}
    for r in rows:
        raw = (r.value or "").strip()
        if r.key == "saas_wompi_integrity_secret" and raw:
            out[r.key] = (decrypt_secret(raw) or raw).strip()
        else:
            out[r.key] = raw
    return out


def build_wompi_checkout_url(
    *,
    intent: SaasSignupIntent,
    plan_payment_url: Optional[str],
    settings_map: dict[str, str],
) -> tuple[Optional[str], str]:
    """
    Construye la URL de pago de Wompi para el paso de pago en medio del registro:
    - Modo 'web_checkout': si existen saas_wompi_public_key + saas_wompi_integrity_secret,
      abre el Wompi Web Checkout oficial con monto exacto, referencia SIGNUP:<id>, firma SHA-256
      y retorno automático a https://360partes.cloud/registro?intent=<id>.
    - Modo 'payment_link': usa el link Wompi del plan o el global saas_wompi_url.
    """
    pub_key = settings_map.get("saas_wompi_public_key", "").strip()
    integrity_secret = settings_map.get("saas_wompi_integrity_secret", "").strip()
    amount_cents = int(intent.expected_amount_cop or 0) * 100

    if pub_key and integrity_secret and amount_cents > 0:
        sig_payload = f"{intent.reference}{amount_cents}COP{integrity_secret}"
        integrity_hash = hashlib.sha256(sig_payload.encode("utf-8")).hexdigest()
        redirect_url = f"https://{ROOT_PUBLIC_DOMAIN}/registro?intent={intent.id}"
        params = {
            "public-key": pub_key,
            "currency": "COP",
            "amount-in-cents": str(amount_cents),
            "reference": intent.reference,
            "signature:integrity": integrity_hash,
            "redirect-url": redirect_url,
            "customer-data:email": intent.email,
            "customer-data:full-name": f"{intent.first_name} {intent.last_name}".strip(),
        }
        return f"https://checkout.wompi.co/p/?{urllib.parse.urlencode(params)}", "web_checkout"

    base_link = (plan_payment_url or "").strip() or settings_map.get("saas_wompi_url", "").strip()
    if not base_link:
        return None, "none"
    return base_link, "payment_link"


def _serialize_public_plan(plan: SaasPlan, fallback_wompi_url: str) -> dict[str, Any]:
    monthly = int(float(plan.monthly_price or 0))
    annual = monthly * ANNUAL_MONTHS_CHARGED
    enabled_mods = plan.enabled_modules if isinstance(plan.enabled_modules, dict) else {}
    mod_keys = [k for k, v in enabled_mods.items() if bool(v)]
    mod_labels = [_MODULE_LABEL_MAP.get(k, k) for k in mod_keys]
    return {
        "id": str(plan.id),
        "code": plan.code,
        "name": plan.name,
        "description": plan.description or "",
        "monthly_price": monthly,
        "annual_price": annual,
        "currency": plan.currency or "COP",
        "max_businesses": plan.max_businesses,
        "max_staff": plan.max_staff,
        "max_products": plan.max_products,
        "ai_monthly_limit": plan.ai_monthly_limit or 0,
        "payment_url": (plan.payment_url or "").strip() or fallback_wompi_url or None,
        "module_keys": mod_keys,
        "module_labels": mod_labels,
    }


def _serialize_intent_response(
    intent: SaasSignupIntent,
    checkout_url: Optional[str],
    checkout_mode: str,
    support_whatsapp: str,
) -> dict[str, Any]:
    access_url = f"https://{intent.slug}.{ROOT_PUBLIC_DOMAIN}/login"
    return {
        "intent_id": str(intent.id),
        "reference": intent.reference,
        "status": intent.status,
        "plan_code": intent.plan_code,
        "plan_name": intent.plan_name,
        "billing_cycle": intent.billing_cycle,
        "expected_amount_cop": int(intent.expected_amount_cop or 0),
        "email": intent.email,
        "brand_name": intent.brand_name,
        "slug": intent.slug,
        "access_url": access_url,
        "email_sent": bool(intent.email_sent),
        "wompi_tx_id": intent.wompi_tx_id,
        "wompi_checkout_url": checkout_url,
        "wompi_checkout_mode": checkout_mode,
        "support_whatsapp": support_whatsapp,
        "expires_at": intent.expires_at.isoformat() if intent.expires_at else None,
        "completed_at": intent.completed_at.isoformat() if intent.completed_at else None,
    }


_DEMO_NAME_TOKENS = (
    "demo",
    "ejemplo",
    "prueba",
    "pprueba",
    "test",
    "qa",
    "360partes",
    "sede principal",
    "sede norte",
    "bodega centro",
)

_SHOWCASE_PALETTE = [
    "#2563EB",
    "#0EA5E9",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#06B6D4",
    "#3B82F6",
]


def _is_showcase_eligible_name(name: str | None) -> bool:
    clean = (name or "").strip()
    if len(clean) < 2:
        return False
    low = clean.lower()
    return not any(tok in low for tok in _DEMO_NAME_TOKENS)


@router.get("/showcase")
async def get_public_landing_showcase(
    db: AsyncSession = Depends(get_db),
):
    """Devuelve negocios/empresas reales activos y URL opcional de video demo para la landing."""
    demo_video_row = (
        await db.execute(
            select(SystemSetting.value).where(SystemSetting.key == "saas_demo_video_url")
        )
    ).scalar_one_or_none()
    demo_video_url = (demo_video_row or "").strip() or None

    tenants = (
        await db.execute(
            select(
                TenantConfig.brand_name,
                TenantConfig.logo_url,
                TenantConfig.primary_color,
                TenantConfig.industry_type,
                TenantConfig.slug,
            )
            .join(User, User.id == TenantConfig.owner_id)
            .where(User.is_active == True)
            .order_by(TenantConfig.created_at.asc())
        )
    ).all()

    businesses = (
        await db.execute(
            select(Business.name, Business.logo, Business.city)
            .where(Business.is_active == True)
            .order_by(Business.created_at.asc())
        )
    ).all()

    seen: set[str] = set()
    items: list[dict[str, Any]] = []

    for brand_name, logo_url, primary_color, industry_type, slug in tenants:
        if not _is_showcase_eligible_name(brand_name) or (slug and "demo" in slug.lower()):
            continue
        key = brand_name.strip().lower()
        if key in seen:
            continue
        seen.add(key)
        items.append(
            {
                "name": brand_name.strip(),
                "logo_url": (logo_url or "").strip() or None,
                "color": (primary_color or "").strip() or _SHOWCASE_PALETTE[len(items) % len(_SHOWCASE_PALETTE)],
                "sector": (industry_type or "Comercio").replace("_", " ").title(),
            }
        )

    for b_name, b_logo, b_city in businesses:
        if not _is_showcase_eligible_name(b_name):
            continue
        key = b_name.strip().lower()
        if key in seen:
            continue
        seen.add(key)
        items.append(
            {
                "name": b_name.strip(),
                "logo_url": (b_logo or "").strip() or None,
                "color": _SHOWCASE_PALETTE[len(items) % len(_SHOWCASE_PALETTE)],
                "sector": (b_city or "Autopartes & Retail").strip(),
            }
        )

    return {
        "total_businesses": len(items),
        "demo_video_url": demo_video_url,
        "businesses": items[:24],
    }


@router.get("/plans")
async def list_public_signup_plans(
    db: AsyncSession = Depends(get_db),
):
    """Catálogo público de planes SaaS activos, industrias y configuración de cobro."""
    settings_map = await _load_platform_billing_settings(db)
    fallback_wompi = settings_map.get("saas_wompi_url", "")
    plans = (
        await db.execute(
            select(SaasPlan)
            .where(SaasPlan.is_active == True)
            .order_by(SaasPlan.monthly_price.asc(), SaasPlan.name.asc())
        )
    ).scalars().all()

    return {
        "annual_months_charged": ANNUAL_MONTHS_CHARGED,
        "wompi_url": fallback_wompi or None,
        "has_embedded_checkout": bool(
            settings_map.get("saas_wompi_public_key")
            and settings_map.get("saas_wompi_integrity_secret")
        ),
        "support_whatsapp": settings_map.get("saas_whatsapp") or "573103690094",
        "root_domain": ROOT_PUBLIC_DOMAIN,
        "plans": [_serialize_public_plan(p, fallback_wompi) for p in plans],
        "theme_presets": THEME_PRESETS,
        "industries": [
            {
                "key": ind["key"],
                "label": ind["label"],
                "primary_color": ind.get("primary_color", "#1D4ED8"),
                "item_singular": ind.get("item_label_singular", "Producto"),
                "item_plural": ind.get("item_label_plural", "Productos"),
                "business_singular": ind.get("business_label_singular", "Sede"),
                "business_plural": ind.get("business_label_plural", "Sedes"),
            }
            for ind in INDUSTRY_PRESETS
        ],
    }


@router.get("/check-slug")
async def check_public_slug_availability(
    request: Request,
    slug: str = Query(..., min_length=2, max_length=60),
    db: AsyncSession = Depends(get_db),
):
    """Verifica en tiempo real si un subdominio <slug>.360partes.cloud está disponible."""
    ip = _client_ip(request)
    allowed, retry = check_rate_limit("public_check_slug", ip, max_requests=40, window_seconds=60)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Demasiadas consultas de subdominio. Espera unos segundos.",
            headers={"Retry-After": str(retry)},
        )

    clean = _normalize_slug(slug)
    err = _validate_slug_syntax(clean)
    if err:
        return {"slug": clean, "available": False, "reason": err}

    exists = (
        await db.execute(select(TenantConfig.id).where(TenantConfig.slug == clean))
    ).scalar_one_or_none()
    if exists:
        return {
            "slug": clean,
            "available": False,
            "reason": f"El subdominio '{clean}.{ROOT_PUBLIC_DOMAIN}' ya está en uso.",
        }

    return {
        "slug": clean,
        "available": True,
        "url": f"https://{clean}.{ROOT_PUBLIC_DOMAIN}",
    }


@router.post("/upload-logo")
async def upload_public_signup_logo(
    request: Request,
    file: UploadFile = File(...),
):
    """Permite subir el logo de la empresa durante el registro autoservicio (con validación estricta de imagen)."""
    from app.infrastructure.web.api.endpoints.files import _detect_safe_image_mime

    ip = _client_ip(request)
    allowed, retry = check_rate_limit("public_signup_logo", ip, max_requests=10, window_seconds=3600)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Has subido demasiados logos recientemente. Intenta más tarde.",
            headers={"Retry-After": str(retry)},
        )

    content = await file.read()
    if len(content) > 3 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="El logo supera el máximo permitido (3 MB).")
    detected_mime = _detect_safe_image_mime(content)
    if not detected_mime:
        raise HTTPException(
            status_code=400,
            detail="Formato inválido. Sube una imagen real JPG, PNG, WebP o GIF.",
        )

    await file.seek(0)
    proto = request.headers.get("x-forwarded-proto") or request.url.scheme
    host = request.headers.get("x-forwarded-host") or request.headers.get("host")
    base_url = f"{proto}://{host}" if host else str(request.base_url).rstrip("/")
    try:
        file_url = await run_in_threadpool(
            _storage_service.upload_file,
            file.file,
            file.filename or "logo.png",
            detected_mime,
            base_url,
        )
        return {"url": file_url}
    except Exception:
        _logger.exception("Error uploading public signup logo")
        raise HTTPException(status_code=500, detail="No se pudo subir el logo. Intenta nuevamente.")


class SignupBrandingPayload(BaseModel):
    brand_subtitle: Optional[str] = Field(default=None, max_length=140)
    logo_url: Optional[str] = Field(default=None, max_length=500)
    primary_color: Optional[str] = Field(default=None, max_length=20)
    accent_color: Optional[str] = Field(default=None, max_length=20)
    sidebar_color: Optional[str] = Field(default=None, max_length=20)
    background_color: Optional[str] = Field(default=None, max_length=20)
    surface_color: Optional[str] = Field(default=None, max_length=20)
    dark_background_color: Optional[str] = Field(default=None, max_length=20)
    dark_surface_color: Optional[str] = Field(default=None, max_length=20)
    theme_mode: Optional[str] = Field(default="system", max_length=20)
    font_family: Optional[str] = Field(default="albert", max_length=24)
    sidebar_icon_style: Optional[str] = Field(default="filled", max_length=24)
    border_radius: Optional[str] = Field(default="md", max_length=20)
    login_layout: Optional[str] = Field(default="split", max_length=24)
    login_theme: Optional[str] = Field(default="light", max_length=20)
    login_headline: Optional[str] = Field(default=None, max_length=160)
    item_label_singular: Optional[str] = Field(default=None, max_length=40)
    item_label_plural: Optional[str] = Field(default=None, max_length=40)


class SignupIntentPayload(BaseModel):
    plan_code: str = Field(..., min_length=2, max_length=40)
    billing_cycle: str = Field(default="MONTHLY", pattern="^(MONTHLY|ANNUAL)$")
    first_name: str = Field(..., min_length=2, max_length=80)
    last_name: str = Field(..., min_length=2, max_length=80)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=30)
    brand_name: str = Field(..., min_length=2, max_length=120)
    initial_business_name: str = Field(..., min_length=2, max_length=120)
    slug: str = Field(..., min_length=3, max_length=50)
    industry_type: str = Field(default="REPUESTOS", max_length=40)
    currency: str = Field(default="COP", max_length=8)
    city: Optional[str] = Field(default=None, max_length=100)
    primary_color: Optional[str] = Field(default="#1D4ED8", max_length=20)
    branding: Optional[SignupBrandingPayload] = None
    accept_terms: bool = False
    accept_privacy: bool = False


@router.post("/intent", status_code=status.HTTP_201_CREATED)
async def create_signup_payment_intent(
    payload: SignupIntentPayload,
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Crea una solicitud de registro pendiente de pago (`SaasSignupIntent`) para el Paso de Pago
    en medio del formulario. La cuenta y credenciales se crean y envían automáticamente
    apenas Wompi apruebe el pago.
    """
    ip = _client_ip(request)
    normalized_email = payload.email.strip().lower()

    allowed_ip, retry_ip = check_rate_limit("signup_intent_ip", ip, max_requests=10, window_seconds=3600)
    if not allowed_ip:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Has realizado demasiados intentos de registro desde esta red. Intenta más tarde.",
            headers={"Retry-After": str(retry_ip)},
        )
    allowed_mail, retry_mail = check_rate_limit("signup_intent_email", normalized_email, max_requests=6, window_seconds=3600)
    if not allowed_mail:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Ya hay intentos recientes con este correo. Completa tu pago o intenta más tarde.",
            headers={"Retry-After": str(retry_mail)},
        )

    if not payload.accept_terms or not payload.accept_privacy:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes aceptar los Términos de Servicio SaaS y la Política de Tratamiento de Datos (Ley 1581).",
        )

    plan = (
        await db.execute(
            select(SaasPlan).where(
                func.upper(SaasPlan.code) == payload.plan_code.strip().upper(),
                SaasPlan.is_active == True,
            )
        )
    ).scalar_one_or_none()
    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El plan seleccionado no está disponible.",
        )

    clean_slug = _normalize_slug(payload.slug)
    slug_err = _validate_slug_syntax(clean_slug)
    if slug_err:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=slug_err)

    dup_email = (
        await db.execute(select(User.id).where(func.lower(User.email) == normalized_email))
    ).scalar_one_or_none()
    if dup_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta registrada con ese correo electrónico. Inicia sesión o recupera tu contraseña.",
        )

    dup_slug = (
        await db.execute(select(TenantConfig.id).where(TenantConfig.slug == clean_slug))
    ).scalar_one_or_none()
    if dup_slug:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"El subdominio '{clean_slug}.{ROOT_PUBLIC_DOMAIN}' ya fue tomado. Elige otro.",
        )

    monthly_price = int(float(plan.monthly_price or 0))
    expected_amount = (
        monthly_price * ANNUAL_MONTHS_CHARGED
        if payload.billing_cycle == "ANNUAL"
        else monthly_price
    )

    b_in = payload.branding
    raw_primary = (b_in.primary_color if b_in and b_in.primary_color else payload.primary_color) or "#1D4ED8"
    color_clean = raw_primary.strip()
    if not re.match(r"^#[0-9a-fA-F]{6}$", color_clean):
        color_clean = "#1D4ED8"

    def _clean_hex(val: Optional[str]) -> Optional[str]:
        s = (val or "").strip()
        return s if re.match(r"^#[0-9a-fA-F]{6}$", s) else None

    def _clean_logo(val: Optional[str]) -> Optional[str]:
        s = (val or "").strip()
        if s.lower().startswith(("https://", "http://", "/")):
            return s[:500]
        return None

    branding_dict: dict[str, Any] = {}
    if b_in:
        branding_dict = {
            "brand_subtitle": (b_in.brand_subtitle or "").strip() or None,
            "logo_url": _clean_logo(b_in.logo_url),
            "primary_color": color_clean,
            "accent_color": _clean_hex(b_in.accent_color),
            "sidebar_color": _clean_hex(b_in.sidebar_color),
            "background_color": _clean_hex(b_in.background_color),
            "surface_color": _clean_hex(b_in.surface_color),
            "dark_background_color": _clean_hex(b_in.dark_background_color),
            "dark_surface_color": _clean_hex(b_in.dark_surface_color),
            "theme_mode": b_in.theme_mode if b_in.theme_mode in ("system", "light", "dark") else "system",
            "font_family": b_in.font_family if b_in.font_family in ("albert", "inter", "jakarta", "dm", "ibm", "outfit", "space", "lora") else "albert",
            "sidebar_icon_style": b_in.sidebar_icon_style if b_in.sidebar_icon_style in ("minimal", "filled", "badges", "stickers") else "filled",
            "border_radius": b_in.border_radius if b_in.border_radius in ("sharp", "md", "rounded") else "md",
            "login_layout": b_in.login_layout if b_in.login_layout in ("split", "split_reversed", "centered") else "split",
            "login_theme": b_in.login_theme if b_in.login_theme in ("light", "dark", "brand") else "light",
            "login_headline": (b_in.login_headline or "").strip() or None,
            "item_label_singular": (b_in.item_label_singular or "").strip() or None,
            "item_label_plural": (b_in.item_label_plural or "").strip() or None,
        }

    now = datetime.now(timezone.utc)
    intent_id = uuid.uuid4()
    intent = SaasSignupIntent(
        id=intent_id,
        reference=f"SIGNUP:{intent_id}",
        status="PENDING_PAYMENT",
        plan_id=plan.id,
        plan_code=plan.code,
        plan_name=plan.name,
        billing_cycle=payload.billing_cycle,
        expected_amount_cop=expected_amount,
        first_name=payload.first_name.strip(),
        last_name=payload.last_name.strip(),
        email=normalized_email,
        phone=payload.phone.strip(),
        brand_name=payload.brand_name.strip(),
        initial_business_name=payload.initial_business_name.strip(),
        slug=clean_slug,
        industry_type=(payload.industry_type or "REPUESTOS").strip().upper(),
        currency=(payload.currency or plan.currency or "COP").strip().upper()[:8],
        city=payload.city.strip() if payload.city and payload.city.strip() else None,
        primary_color=color_clean,
        branding_customization=branding_dict,
        expires_at=now + timedelta(hours=SIGNUP_INTENT_TTL_HOURS),
    )
    db.add(intent)
    await db.flush()

    settings_map = await _load_platform_billing_settings(db)
    support_whatsapp = settings_map.get("saas_whatsapp") or "573103690094"

    # Si ya llegó un pago Wompi aprobado sin asignar para este correo en las últimas 24h con monto suficiente, activar ya
    # BaseModel.created_at es TIMESTAMP WITHOUT TIME ZONE (UTC naive), por eso se compara con UTC naive
    cutoff_naive = (now - timedelta(hours=24)).replace(tzinfo=None)
    unmatched_evt = (
        await db.execute(
            select(SaasBillingEvent)
            .where(
                SaasBillingEvent.status == "UNMATCHED",
                func.lower(SaasBillingEvent.payer_email) == normalized_email,
                SaasBillingEvent.created_at >= cutoff_naive,
            )
            .order_by(SaasBillingEvent.created_at.desc())
        )
    ).scalars().first()

    if unmatched_evt and int(unmatched_evt.amount_cop or 0) >= int(expected_amount * 0.95):
        await complete_signup_intent(
            db,
            intent,
            wompi_tx_id=unmatched_evt.external_tx_id or f"EV-{unmatched_evt.id}",
            amount_cop=int(unmatched_evt.amount_cop or expected_amount),
            raw_payload=unmatched_evt.raw_payload,
            existing_billing_event=unmatched_evt,
        )
    else:
        await db.commit()

    await db.refresh(intent)
    checkout_url, checkout_mode = build_wompi_checkout_url(
        intent=intent,
        plan_payment_url=plan.payment_url,
        settings_map=settings_map,
    )
    return _serialize_intent_response(intent, checkout_url, checkout_mode, support_whatsapp)


async def _verify_wompi_transaction_live(
    db: AsyncSession,
    intent: SaasSignupIntent,
    tx_id: str,
    settings_map: dict[str, str],
) -> tuple[bool, str]:
    """
    Consulta directamente la API oficial de Wompi para validar una transacción por ID
    (útil si el cliente regresa desde el checkout o pega su ID de pago antes de que llegue el webhook).
    """
    clean_tx = (tx_id or "").strip()
    if not clean_tx or len(clean_tx) < 6 or len(clean_tx) > 120:
        return False, "ID de transacción Wompi inválido."

    pub_key = settings_map.get("saas_wompi_public_key", "")
    is_sandbox = pub_key.startswith("pub_test_")
    base_api = "https://sandbox.wompi.co/v1" if is_sandbox else "https://production.wompi.co/v1"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(f"{base_api}/transactions/{urllib.parse.quote(clean_tx)}")
    except Exception:
        return False, "No pudimos consultar a Wompi en este momento. Intenta de nuevo en unos segundos."

    if resp.status_code != 200:
        return False, "No encontramos esa transacción en Wompi todavía."

    body = resp.json()
    tx = body.get("data") if isinstance(body, dict) else None
    if not isinstance(tx, dict):
        return False, "Respuesta inesperada de Wompi."

    tx_status = str(tx.get("status") or "").upper()
    if tx_status != "APPROVED":
        return False, f"La transacción está en estado {tx_status or 'PENDIENTE'}. Debe estar aprobada."

    amount_cop = int(tx.get("amount_in_cents") or 0) // 100
    min_required = int(int(intent.expected_amount_cop or 0) * 0.95)
    if amount_cop < min_required:
        return (
            False,
            f"El monto pagado (${amount_cop:,} COP) es menor al valor del plan (${intent.expected_amount_cop:,} COP).",
        )

    # Validar pertenencia: referencia exacta SIGNUP:<id> o correo coincidente, y evitar reusar un tx_id ya usado
    dup_ev = (
        await db.execute(
            select(SaasBillingEvent).where(
                SaasBillingEvent.external_tx_id == clean_tx,
                SaasBillingEvent.status == "APPLIED",
            )
        )
    ).scalar_one_or_none()
    if dup_ev and dup_ev.owner_id and dup_ev.owner_id != intent.owner_id:
        return False, "Esa transacción Wompi ya fue aplicada a otra cuenta."

    tx_ref = str(tx.get("reference") or "").strip()
    tx_email = str(tx.get("customer_email") or "").strip().lower()
    if tx_ref != intent.reference and tx_email != (intent.email or "").strip().lower():
        return (
            False,
            "El correo de pago en Wompi no coincide con el correo de tu registro. Usa el mismo correo o contáctanos por WhatsApp.",
        )

    await complete_signup_intent(
        db,
        intent,
        wompi_tx_id=clean_tx,
        amount_cop=amount_cop,
        raw_payload=tx,
    )
    return True, "Pago confirmado y credenciales enviadas."


@router.get("/intent/{intent_id}/status")
async def get_signup_intent_status(
    intent_id: uuid.UUID,
    request: Request,
    wompi_tx_id: Optional[str] = Query(default=None),
    db: AsyncSession = Depends(get_db),
):
    """Polling en tiempo real del Paso de Pago para detectar aprobación Wompi y avanzar al paso final."""
    ip = _client_ip(request)
    allowed, retry = check_rate_limit("signup_status", ip, max_requests=120, window_seconds=60)
    if not allowed:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Demasiadas consultas de estado.",
            headers={"Retry-After": str(retry)},
        )

    intent = await db.get(SaasSignupIntent, intent_id)
    if not intent:
        raise HTTPException(status_code=404, detail="Solicitud de registro no encontrada.")

    now = datetime.now(timezone.utc)
    settings_map = await _load_platform_billing_settings(db)
    support_whatsapp = settings_map.get("saas_whatsapp") or "573103690094"

    if intent.status == "PENDING_PAYMENT" and intent.expires_at:
        exp = intent.expires_at if intent.expires_at.tzinfo else intent.expires_at.replace(tzinfo=timezone.utc)
        if now > exp:
            intent.status = "EXPIRED"
            await db.commit()

    verify_message: Optional[str] = None
    if intent.status == "PENDING_PAYMENT" and wompi_tx_id:
        ok, msg = await _verify_wompi_transaction_live(db, intent, wompi_tx_id, settings_map)
        verify_message = msg
        if ok:
            await db.refresh(intent)

    plan_payment_url = None
    if intent.plan_id:
        plan = await db.get(SaasPlan, intent.plan_id)
        if plan:
            plan_payment_url = plan.payment_url

    checkout_url, checkout_mode = build_wompi_checkout_url(
        intent=intent,
        plan_payment_url=plan_payment_url,
        settings_map=settings_map,
    )
    data = _serialize_intent_response(intent, checkout_url, checkout_mode, support_whatsapp)
    if verify_message:
        data["verify_message"] = verify_message
    return data
