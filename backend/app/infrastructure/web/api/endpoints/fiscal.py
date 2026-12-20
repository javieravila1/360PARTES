from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.permissions import is_user_employee
from app.core.secrets import decrypt_bytes, decrypt_secret, encrypt_bytes, encrypt_secret
from app.infrastructure.database.models.fiscal import (
    ElectronicDocument,
    FiscalConfig,
    FiscalResolution,
)
from app.infrastructure.database.models.user import User
from app.infrastructure.services.fiscal.factus_adapter import FactusFiscalAdapter
from app.infrastructure.services.fiscal.service import (
    _runtime_fiscal_config,
    emit_for_sale,
    emit_support_doc_for_purchase,
)
from app.infrastructure.web.api.deps import (
    get_current_business_id,
    get_current_user,
    require_access,
)

router = APIRouter()


def _serialize_config(cfg: Optional[FiscalConfig], business_id: uuid.UUID) -> Dict[str, Any]:
    if not cfg:
        return {
            "business_id": str(business_id),
            "country_iso2": "CO",
            "provider_mode": "NONE",
            "environment": "SANDBOX",
            "nit": "",
            "dv": "",
            "business_legal_name": "",
            "tax_regime": "RESPONSABLE_IVA",
            "fiscal_responsibilities": ["R-99-PN"],
            "municipality_dane_code": "11001",
            "factus_municipality_id": 980,
            "fiscal_email": "",
            "software_id": "",
            "test_set_id": "",
            "has_software_pin": False,
            "has_certificate_p12": False,
            "certificate_filename": None,
            "has_factus_credentials": False,
            "has_factus_token": False,
            "auto_emit_on_sale": False,
            "is_active": False,
        }
    return {
        "id": str(cfg.id),
        "business_id": str(cfg.business_id),
        "country_iso2": cfg.country_iso2,
        "provider_mode": cfg.provider_mode,
        "environment": cfg.environment,
        "nit": cfg.nit or "",
        "dv": cfg.dv or "",
        "business_legal_name": cfg.business_legal_name or "",
        "tax_regime": cfg.tax_regime or "RESPONSABLE_IVA",
        "fiscal_responsibilities": cfg.fiscal_responsibilities or [],
        "municipality_dane_code": cfg.municipality_dane_code or "11001",
        "factus_municipality_id": cfg.factus_municipality_id or 980,
        "fiscal_email": cfg.fiscal_email or "",
        "software_id": cfg.software_id or "",
        "test_set_id": cfg.test_set_id or "",
        "has_software_pin": bool(cfg.software_pin_encrypted),
        "has_certificate_p12": bool(cfg.certificate_p12_encrypted),
        "certificate_filename": cfg.certificate_filename,
        "has_factus_credentials": bool(cfg.factus_client_id_encrypted and cfg.factus_client_secret_encrypted),
        "has_factus_token": bool(cfg.factus_access_token_encrypted),
        "factus_token_expires_at": cfg.factus_token_expires_at.isoformat() if cfg.factus_token_expires_at else None,
        "auto_emit_on_sale": cfg.auto_emit_on_sale,
        "is_active": cfg.is_active,
    }


def _serialize_resolution(r: FiscalResolution) -> Dict[str, Any]:
    return {
        "id": str(r.id),
        "business_id": str(r.business_id),
        "doc_type": r.doc_type,
        "external_range_id": r.external_range_id,
        "resolution_number": r.resolution_number,
        "prefix": r.prefix,
        "range_from": r.range_from,
        "range_to": r.range_to,
        "current_number": r.current_number,
        "valid_from": r.valid_from.isoformat() if r.valid_from else None,
        "valid_to": r.valid_to.isoformat() if r.valid_to else None,
        "has_technical_key": bool(r.technical_key_encrypted),
        "is_active": r.is_active,
    }


def _serialize_edoc(d: ElectronicDocument) -> Dict[str, Any]:
    return {
        "id": str(d.id),
        "business_id": str(d.business_id),
        "sale_id": str(d.sale_id) if d.sale_id else None,
        "purchase_id": str(d.purchase_id) if d.purchase_id else None,
        "provider_mode": d.provider_mode,
        "external_id": d.external_id,
        "doc_type": d.doc_type,
        "full_number": d.full_number,
        "cufe": d.cufe,
        "qr_content": d.qr_content,
        "has_xml": bool(d.xml_content),
        "pdf_url": d.pdf_url,
        "status": d.status,
        "error_message": d.error_message,
        "retry_count": d.retry_count,
        "government_response": d.government_response or {},
        "emitted_at": d.emitted_at.isoformat() if d.emitted_at else None,
        "created_at": d.created_at.isoformat() if d.created_at else None,
    }


class FiscalConfigIn(BaseModel):
    country_iso2: str = "CO"
    provider_mode: str = "DIAN_DIRECT"  # NONE | DIAN_DIRECT | FACTUS
    environment: str = "SANDBOX"  # SANDBOX | PRODUCTION
    nit: Optional[str] = None
    dv: Optional[str] = None
    business_legal_name: Optional[str] = None
    tax_regime: Optional[str] = "RESPONSABLE_IVA"
    fiscal_responsibilities: List[str] = Field(default_factory=lambda: ["R-99-PN"])
    municipality_dane_code: Optional[str] = "11001"
    factus_municipality_id: Optional[int] = 980
    fiscal_email: Optional[str] = None
    # DIAN Directo
    software_id: Optional[str] = None
    software_pin: Optional[str] = None
    test_set_id: Optional[str] = None
    # Factus API
    factus_client_id: Optional[str] = None
    factus_client_secret: Optional[str] = None
    factus_username: Optional[str] = None
    factus_password: Optional[str] = None
    auto_emit_on_sale: bool = False
    is_active: bool = True


@router.get("/readiness")
async def get_fiscal_readiness(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "settings", "view")),
    db: AsyncSession = Depends(get_db),
):
    """Checklist de alistamiento para emisión real ante DIAN Directo o Factus API."""
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    resolutions = (
        await db.execute(
            select(FiscalResolution).where(
                FiscalResolution.business_id == business_id,
                FiscalResolution.is_active == True,
            )
        )
    ).scalars().all()

    provider = (cfg.provider_mode if cfg else "NONE").upper()
    has_identity = bool(cfg and (cfg.nit or "").strip() and (cfg.business_legal_name or "").strip())
    has_invoice_res = any(r.doc_type == "INVOICE" and r.current_number < r.range_to for r in resolutions)
    has_cn_res = any(r.doc_type == "CREDIT_NOTE" for r in resolutions)

    checks: List[Dict[str, Any]] = [
        {
            "key": "provider",
            "label": "Proveedor fiscal seleccionado (Factus o DIAN Directo)",
            "ok": provider in {"FACTUS", "DIAN_DIRECT"},
            "detail": f"Modo actual: {provider}",
        },
        {
            "key": "identity",
            "label": "NIT, DV y Razón Social configurados",
            "ok": has_identity,
            "detail": f"{cfg.nit}-{cfg.dv} · {cfg.business_legal_name}" if has_identity and cfg else "Completa NIT y razón social",
        },
    ]

    if provider == "FACTUS":
        has_creds = bool(cfg and cfg.factus_client_id_encrypted and cfg.factus_client_secret_encrypted)
        checks.append({
            "key": "credentials",
            "label": "Credenciales OAuth2 de Factus (Client ID, Secret, Usuario y Clave)",
            "ok": has_creds,
            "detail": "Cifradas con Fernet" if has_creds else "Ingresa las credenciales de tu cuenta Factus",
        })
    elif provider == "DIAN_DIRECT":
        has_sw = bool(cfg and (cfg.software_id or "").strip() and cfg.software_pin_encrypted)
        has_p12 = bool(cfg and cfg.certificate_p12_encrypted and cfg.certificate_password_encrypted)
        checks.append({
            "key": "dian_software",
            "label": "Software ID y PIN DIAN configurados",
            "ok": has_sw,
            "detail": f"Software ID: {cfg.software_id}" if has_sw and cfg else "Registra Software ID y PIN del portal MUISCA",
        })
        checks.append({
            "key": "certificate",
            "label": "Certificado digital .p12/.pfx vigente cargado",
            "ok": has_p12,
            "detail": cfg.certificate_filename if has_p12 and cfg else "Sube tu certificado de firma digital (.p12)",
        })

    checks.append({
        "key": "invoice_resolution",
        "label": "Resolución / rango activo de Factura Electrónica con consecutivos disponibles",
        "ok": has_invoice_res,
        "detail": "Rango activo listo" if has_invoice_res else "Sincroniza rangos de Factus o crea una resolución INVOICE",
    })
    checks.append({
        "key": "credit_note_resolution",
        "label": "Resolución de Nota Crédito (recomendado para devoluciones/anulaciones)",
        "ok": has_cn_res,
        "detail": "Rango NC configurado" if has_cn_res else "Opcional pero recomendado para emitir notas crédito",
    })

    required_checks = [c for c in checks if c["key"] != "credit_note_resolution"]
    passed_req = sum(1 for c in required_checks if c["ok"])
    score = int(round((sum(1 for c in checks if c["ok"]) / max(1, len(checks))) * 100))

    return {
        "provider_mode": provider,
        "environment": (cfg.environment if cfg else "SANDBOX").upper(),
        "is_active": bool(cfg and cfg.is_active),
        "ready_for_emission": passed_req == len(required_checks),
        "score_percent": score,
        "checks": checks,
    }


@router.post("/test-connection")
async def test_fiscal_connection(
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    """Prueba en vivo la conexión con Factus API o valida el certificado .p12 en DIAN Directo."""
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede probar la conexión fiscal.")

    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg or cfg.provider_mode == "NONE":
        raise HTTPException(status_code=400, detail="Selecciona y guarda primero Factus API o DIAN Directo.")

    mode = (cfg.provider_mode or "NONE").upper()
    if mode == "FACTUS":
        adapter = FactusFiscalAdapter()
        try:
            res = await adapter.test_connection(_runtime_fiscal_config(cfg))
        except Exception as exc:
            raise HTTPException(status_code=400, detail=str(exc))
        tok = res.get("tokens") or {}
        if tok.get("access_token"):
            cfg.factus_access_token_encrypted = encrypt_secret(tok["access_token"])
            if tok.get("refresh_token"):
                cfg.factus_refresh_token_encrypted = encrypt_secret(tok["refresh_token"])
            cfg.factus_token_expires_at = tok.get("expires_at")
            await db.commit()
        return {
            "ok": True,
            "provider_mode": "FACTUS",
            "environment": res["environment"],
            "ranges_count": res["ranges_count"],
            "message": res["message"],
        }

    if mode == "DIAN_DIRECT":
        if not cfg.certificate_p12_encrypted or not cfg.certificate_password_encrypted:
            raise HTTPException(status_code=400, detail="Falta cargar el certificado digital .p12/.pfx.")
        from cryptography.hazmat.primitives.serialization import pkcs12

        try:
            raw_p12 = decrypt_bytes(cfg.certificate_p12_encrypted)
            pwd = decrypt_secret(cfg.certificate_password_encrypted)
            key, cert, _ = pkcs12.load_key_and_certificates(raw_p12, pwd.encode("utf-8"))
            if key is None or cert is None:
                raise ValueError("El archivo .p12 no contiene llave privada válida.")
            valid_until = getattr(cert, "not_valid_after_utc", None)
            now_utc = datetime.now(timezone.utc)
            if valid_until and valid_until < now_utc:
                raise ValueError(f"El certificado digital venció el {valid_until.date().isoformat()}.")
            days_left = (valid_until - now_utc).days if valid_until else None
            return {
                "ok": True,
                "provider_mode": "DIAN_DIRECT",
                "environment": (cfg.environment or "SANDBOX").upper(),
                "certificate_subject": cert.subject.rfc4514_string(),
                "valid_until": valid_until.isoformat() if valid_until else None,
                "days_left": days_left,
                "message": (
                    f"Certificado .p12 válido ({days_left} días restantes) y listo para firma UBL 2.1."
                    if days_left is not None
                    else "Certificado .p12 válido y listo para firma UBL 2.1."
                ),
            }
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Validación DIAN fallida: {exc}")

    raise HTTPException(status_code=400, detail=f"Modo fiscal no soportado: {mode}")


@router.get("/config")
async def get_fiscal_config(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "settings", "view")),
    db: AsyncSession = Depends(get_db),
):
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    return _serialize_config(cfg, business_id)


@router.put("/config")
async def save_fiscal_config(
    payload: FiscalConfigIn,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede modificar la configuración fiscal.")

    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = FiscalConfig(business_id=business_id)
        db.add(cfg)

    cfg.country_iso2 = payload.country_iso2.upper()
    cfg.provider_mode = payload.provider_mode.upper()
    cfg.environment = payload.environment.upper()
    cfg.nit = payload.nit
    cfg.dv = payload.dv
    cfg.business_legal_name = payload.business_legal_name
    cfg.tax_regime = payload.tax_regime
    cfg.fiscal_responsibilities = payload.fiscal_responsibilities
    cfg.municipality_dane_code = payload.municipality_dane_code
    cfg.factus_municipality_id = payload.factus_municipality_id
    cfg.fiscal_email = payload.fiscal_email
    if payload.software_id is not None:
        cfg.software_id = payload.software_id
    if payload.software_pin:
        cfg.software_pin_encrypted = encrypt_secret(payload.software_pin)
    if payload.test_set_id is not None:
        cfg.test_set_id = payload.test_set_id
    if payload.factus_client_id:
        cfg.factus_client_id_encrypted = encrypt_secret(payload.factus_client_id)
    if payload.factus_client_secret:
        cfg.factus_client_secret_encrypted = encrypt_secret(payload.factus_client_secret)
    if payload.factus_username:
        cfg.factus_username_encrypted = encrypt_secret(payload.factus_username)
    if payload.factus_password:
        cfg.factus_password_encrypted = encrypt_secret(payload.factus_password)
        # Limpiar tokens previos al cambiar credenciales
        cfg.factus_access_token_encrypted = None
        cfg.factus_refresh_token_encrypted = None
        cfg.factus_token_expires_at = None
    cfg.auto_emit_on_sale = payload.auto_emit_on_sale
    cfg.is_active = payload.is_active

    await db.commit()
    await db.refresh(cfg)
    return _serialize_config(cfg, business_id)


@router.post("/config/certificate")
async def upload_dian_certificate(
    file: UploadFile = File(...),
    password: str = Form(...),
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    """Carga y cifra en Fernet el certificado digital PKCS#12 (.p12 / .pfx) para firma XAdES-BES DIAN Directo."""
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede cargar certificados digitales.")
    raw = await file.read()
    if not raw or len(raw) > 2 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Archivo de certificado inválido o mayor a 2MB.")

    # Validar que el certificado y su contraseña abran correctamente con cryptography
    from cryptography.hazmat.primitives.serialization import pkcs12

    try:
        key, cert, _ = pkcs12.load_key_and_certificates(raw, password.encode("utf-8"))
        if key is None or cert is None:
            raise ValueError("El archivo no contiene clave privada y certificado X.509.")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"No se pudo abrir el certificado .p12 con esa clave: {exc}")

    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg:
        cfg = FiscalConfig(business_id=business_id, provider_mode="DIAN_DIRECT")
        db.add(cfg)

    cfg.certificate_p12_encrypted = encrypt_bytes(raw)
    cfg.certificate_password_encrypted = encrypt_secret(password)
    cfg.certificate_filename = file.filename or "certificado.p12"
    await db.commit()
    await db.refresh(cfg)
    return {
        "ok": True,
        "certificate_filename": cfg.certificate_filename,
        "subject": cert.subject.rfc4514_string(),
        "valid_until": cert.not_valid_after_utc.isoformat() if hasattr(cert, "not_valid_after_utc") else None,
    }


# ---------------------------------------------------------------------------
# Resoluciones / Rangos de numeración + Sincronización Factus
# ---------------------------------------------------------------------------

class ResolutionIn(BaseModel):
    doc_type: str = "INVOICE"  # INVOICE | CREDIT_NOTE | DEBIT_NOTE | SUPPORT_DOC
    external_range_id: Optional[int] = None
    resolution_number: str
    prefix: str
    range_from: int = 1
    range_to: int = 5000
    current_number: int = 0
    valid_from: Optional[date] = None
    valid_to: Optional[date] = None
    technical_key: Optional[str] = None
    is_active: bool = True


@router.get("/resolutions")
async def list_resolutions(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "settings", "view")),
    db: AsyncSession = Depends(get_db),
):
    rows = (
        await db.execute(
            select(FiscalResolution)
            .where(FiscalResolution.business_id == business_id)
            .order_by(FiscalResolution.doc_type.asc(), FiscalResolution.created_at.desc())
        )
    ).scalars().all()
    return [_serialize_resolution(r) for r in rows]


@router.post("/resolutions")
async def create_resolution(
    payload: ResolutionIn,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede crear resoluciones fiscales.")
    res = FiscalResolution(
        business_id=business_id,
        doc_type=payload.doc_type.upper(),
        external_range_id=payload.external_range_id,
        resolution_number=payload.resolution_number,
        prefix=payload.prefix.upper(),
        range_from=payload.range_from,
        range_to=payload.range_to,
        current_number=payload.current_number,
        valid_from=payload.valid_from,
        valid_to=payload.valid_to,
        technical_key_encrypted=encrypt_secret(payload.technical_key) if payload.technical_key else None,
        is_active=payload.is_active,
    )
    db.add(res)
    await db.commit()
    await db.refresh(res)
    return _serialize_resolution(res)


@router.delete("/resolutions/{resolution_id}")
async def delete_resolution(
    resolution_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede eliminar resoluciones.")
    res = (
        await db.execute(
            select(FiscalResolution).where(
                FiscalResolution.id == resolution_id,
                FiscalResolution.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not res:
        raise HTTPException(status_code=404, detail="Resolución no encontrada")
    await db.delete(res)
    await db.commit()
    return {"deleted": True}


@router.post("/factus/sync-ranges")
async def sync_factus_ranges(
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_access("electronic_invoicing")),
    db: AsyncSession = Depends(get_db),
):
    """Sincroniza automáticamente los rangos de numeración activos desde la API de Factus."""
    if is_user_employee(current_user):
        raise HTTPException(status_code=403, detail="Solo el dueño puede sincronizar rangos Factus.")
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg:
        raise HTTPException(status_code=400, detail="Guarda primero las credenciales de Factus.")
    adapter = FactusFiscalAdapter()
    try:
        synced = await adapter.sync_numbering_ranges(_runtime_fiscal_config(cfg))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    tok = synced.get("tokens") or {}
    if tok.get("access_token"):
        cfg.factus_access_token_encrypted = encrypt_secret(tok["access_token"])
        if tok.get("refresh_token"):
            cfg.factus_refresh_token_encrypted = encrypt_secret(tok["refresh_token"])
        cfg.factus_token_expires_at = tok.get("expires_at")

    created_or_updated = []
    for item in synced.get("data") or []:
        doc_name = str(item.get("document") or "").lower()
        if "crédito" in doc_name or "credito" in doc_name:
            doc_type = "CREDIT_NOTE"
        elif "débito" in doc_name or "debito" in doc_name:
            doc_type = "DEBIT_NOTE"
        elif "soporte" in doc_name:
            doc_type = "SUPPORT_DOC"
        else:
            doc_type = "INVOICE"

        ext_id = item.get("id")
        existing = (
            await db.execute(
                select(FiscalResolution).where(
                    FiscalResolution.business_id == business_id,
                    FiscalResolution.external_range_id == ext_id,
                )
            )
        ).scalar_one_or_none()
        if not existing:
            existing = FiscalResolution(
                business_id=business_id,
                doc_type=doc_type,
                external_range_id=ext_id,
                resolution_number=str(item.get("resolution_number") or "FACTUS"),
                prefix=str(item.get("prefix") or "FE"),
                range_from=int(item.get("from") or 1),
                range_to=int(item.get("to") or 5000),
                current_number=int(item.get("current") or 0),
                is_active=bool(item.get("is_active", True)),
            )
            db.add(existing)
        else:
            existing.current_number = int(item.get("current") or existing.current_number)
            existing.is_active = bool(item.get("is_active", True))
        created_or_updated.append(existing)

    await db.commit()
    return {"synced_count": len(created_or_updated), "ranges": [_serialize_resolution(r) for r in created_or_updated]}


@router.get("/factus/municipalities")
async def search_factus_municipalities(
    name: str = "",
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "settings", "view")),
    db: AsyncSession = Depends(get_db),
):
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg:
        return []
    adapter = FactusFiscalAdapter()
    try:
        return await adapter.list_municipalities(_runtime_fiscal_config(cfg), name=name)
    except Exception:
        return []


# ---------------------------------------------------------------------------
# Documentos Electrónicos: Listar, Emitir, Nota Crédito, Doc. Soporte, XML/PDF
# ---------------------------------------------------------------------------

@router.get("/documents")
async def list_electronic_documents(
    business_id: uuid.UUID = Depends(get_current_business_id),
    status_filter: Optional[str] = None,
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(ElectronicDocument).where(ElectronicDocument.business_id == business_id)
    if status_filter:
        stmt = stmt.where(ElectronicDocument.status == status_filter.upper())
    stmt = stmt.order_by(desc(ElectronicDocument.created_at)).limit(150)
    rows = (await db.execute(stmt)).scalars().all()
    return [_serialize_edoc(d) for d in rows]


@router.post("/documents/emit-sale/{sale_id}")
async def emit_sale_invoice(
    sale_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "create")),
    db: AsyncSession = Depends(get_db),
):
    try:
        edoc = await emit_for_sale(db, business_id, sale_id, doc_type="INVOICE")
        return _serialize_edoc(edoc)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/documents/credit-note/{sale_id}")
async def emit_sale_credit_note(
    sale_id: uuid.UUID,
    reason: str = "Anulación / devolución de venta",
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "create")),
    db: AsyncSession = Depends(get_db),
):
    try:
        edoc = await emit_for_sale(db, business_id, sale_id, doc_type="CREDIT_NOTE", observation=reason)
        return _serialize_edoc(edoc)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/documents/support-doc/{purchase_id}")
async def emit_purchase_support_doc(
    purchase_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "purchases", "create")),
    db: AsyncSession = Depends(get_db),
):
    try:
        edoc = await emit_support_doc_for_purchase(db, business_id, purchase_id)
        return _serialize_edoc(edoc)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/documents/{doc_id}/retry")
async def retry_electronic_document(
    doc_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "create")),
    db: AsyncSession = Depends(get_db),
):
    edoc = (
        await db.execute(
            select(ElectronicDocument).where(
                ElectronicDocument.id == doc_id,
                ElectronicDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not edoc:
        raise HTTPException(status_code=404, detail="Documento electrónico no encontrado")
    edoc.retry_count = int(edoc.retry_count or 0) + 1
    await db.commit()
    try:
        if edoc.sale_id:
            new_doc = await emit_for_sale(db, business_id, edoc.sale_id, doc_type=edoc.doc_type)
            return _serialize_edoc(new_doc)
        if edoc.purchase_id:
            new_doc = await emit_support_doc_for_purchase(db, business_id, edoc.purchase_id)
            return _serialize_edoc(new_doc)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    return _serialize_edoc(edoc)


@router.get("/documents/{doc_id}/xml")
async def download_electronic_document_xml(
    doc_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    edoc = (
        await db.execute(
            select(ElectronicDocument).where(
                ElectronicDocument.id == doc_id,
                ElectronicDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not edoc:
        raise HTTPException(status_code=404, detail="Documento electrónico no encontrado")

    xml_str = edoc.xml_content
    if not xml_str and edoc.provider_mode == "FACTUS":
        cfg = (
            await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
        ).scalar_one_or_none()
        if cfg:
            xml_str = await FactusFiscalAdapter().download_bill_xml(
                edoc.full_number, _runtime_fiscal_config(cfg), doc_type=edoc.doc_type
            )
            if xml_str:
                edoc.xml_content = xml_str
                await db.commit()

    if not xml_str:
        raise HTTPException(status_code=404, detail="XML no disponible para este documento.")
    return Response(
        content=xml_str.encode("utf-8"),
        media_type="application/xml",
        headers={"Content-Disposition": f'attachment; filename="{edoc.full_number}.xml"'},
    )


@router.get("/documents/{doc_id}/pdf")
async def download_electronic_document_pdf(
    doc_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("electronic_invoicing", "sales", "view")),
    db: AsyncSession = Depends(get_db),
):
    edoc = (
        await db.execute(
            select(ElectronicDocument).where(
                ElectronicDocument.id == doc_id,
                ElectronicDocument.business_id == business_id,
            )
        )
    ).scalar_one_or_none()
    if not edoc:
        raise HTTPException(status_code=404, detail="Documento electrónico no encontrado")

    if edoc.provider_mode == "FACTUS":
        cfg = (
            await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
        ).scalar_one_or_none()
        if cfg:
            pdf_bytes = await FactusFiscalAdapter().download_bill_pdf(
                edoc.full_number, _runtime_fiscal_config(cfg), doc_type=edoc.doc_type
            )
            if pdf_bytes:
                return Response(
                    content=pdf_bytes,
                    media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{edoc.full_number}.pdf"'},
                )
    if edoc.pdf_url:
        return {"pdf_url": edoc.pdf_url}
    raise HTTPException(status_code=404, detail="PDF oficial disponible tras validación en Factus o vía impresión POS.")
