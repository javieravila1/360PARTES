from __future__ import annotations

import base64
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.infrastructure.services.fiscal.base import (
    FiscalDocumentInput,
    FiscalEmitResult,
    FiscalProviderAdapter,
)

FACTUS_SANDBOX_URL = "https://api-sandbox.factus.com.co"
FACTUS_PRODUCTION_URL = "https://api.factus.com.co"

# Mapa de tipos de documento de identidad Colombia a identification_document_id de Factus
FACTUS_ID_DOC_MAP = {
    "RC": 1,
    "TI": 2,
    "CC": 3,
    "13": 3,
    "TE": 4,
    "CE": 5,
    "22": 5,
    "NIT": 6,
    "31": 6,
    "PP": 7,
    "41": 7,
    "DIE": 8,
    "PEP": 9,
}


def build_factus_bill_payload(doc: FiscalDocumentInput) -> Dict[str, Any]:
    """Mapea un documento ERP al payload oficial POST /v1/bills/validate de Factus."""
    doc_type_id = FACTUS_ID_DOC_MAP.get((doc.customer_doc_type or "CC").upper(), 3)
    legal_org_id = "1" if doc_type_id == 6 or doc.customer_person_type == "1" else "2"
    customer_payload: Dict[str, Any] = {
        "identification": doc.customer_doc_id or "222222222222",
        "dv": doc.customer_dv or ("3" if legal_org_id == "1" else ""),
        "company": doc.customer_name if legal_org_id == "1" else "",
        "trade_name": doc.customer_name if legal_org_id == "1" else "",
        "names": doc.customer_name or "Consumidor Final",
        "address": doc.customer_address or "Colombia",
        "email": doc.customer_email or "consumidor@final.co",
        "phone": doc.customer_phone or "3000000000",
        "legal_organization_id": legal_org_id,
        "tribute_id": "21",  # 21 = No aplica IVA (consumidor final / estándar)
        "identification_document_id": doc_type_id,
        "municipality_id": str(doc.customer_factus_municipality_id or 980),
    }

    items_payload = []
    for idx, it in enumerate(doc.items, start=1):
        gross = it.quantity * it.unit_price
        disc_rate = round((it.discount / gross) * 100.0, 2) if gross > 0 and it.discount > 0 else 0.0
        items_payload.append(
            {
                "code_reference": it.code or f"ITEM-{idx}",
                "name": it.name[:200],
                "quantity": float(it.quantity),
                "discount_rate": disc_rate,
                "price": float(it.unit_price),
                "tax_rate": "0.00" if it.is_excluded else f"{float(it.tax_rate):.2f}",
                "unit_measure_id": int(it.factus_unit_measure_id or 70),
                "standard_code_id": 1,
                "is_excluded": 1 if it.is_excluded else 0,
                "tribute_id": 1,  # 1 = IVA
                "withholding_taxes": [],
            }
        )

    payload: Dict[str, Any] = {
        "numbering_range_id": int(doc.external_range_id or 8),
        "reference_code": doc.reference_code or doc.full_number,
        "observation": doc.observation or "",
        "payment_form": doc.payment_form_code or "1",
        "payment_method_code": doc.payment_method_code or "10",
        "customer": customer_payload,
        "items": items_payload,
    }
    return payload


def build_factus_credit_note_payload(doc: FiscalDocumentInput) -> Dict[str, Any]:
    """Mapea una Nota Crédito al payload oficial POST /v1/credit-notes/validate de Factus."""
    base = build_factus_bill_payload(doc)
    return {
        "numbering_range_id": int(doc.external_range_id or 9),
        "correction_concept_code": int(doc.correction_concept_code or 2),
        "customization_id": 20,  # 20 = Nota Crédito que referencia una factura electrónica
        "bill_id": int(doc.referenced_external_id) if (doc.referenced_external_id and str(doc.referenced_external_id).isdigit()) else None,
        "reference_code": doc.reference_code or doc.full_number,
        "observation": doc.observation or "Devolución / Nota Crédito",
        "payment_method_code": doc.payment_method_code or "10",
        "customer": base["customer"],
        "items": base["items"],
    }


def build_factus_support_doc_payload(doc: FiscalDocumentInput) -> Dict[str, Any]:
    """Mapea un Documento Soporte al payload oficial POST /v1/support-documents/validate de Factus."""
    base = build_factus_bill_payload(doc)
    return {
        "numbering_range_id": int(doc.external_range_id or 10),
        "reference_code": doc.reference_code or doc.full_number,
        "observation": doc.observation or "Documento soporte de adquisición",
        "payment_method_code": doc.payment_method_code or "10",
        "provider": {
            "identification_document_id": base["customer"]["identification_document_id"],
            "identification": base["customer"]["identification"],
            "dv": base["customer"]["dv"],
            "names": base["customer"]["names"],
            "address": base["customer"]["address"],
            "email": base["customer"]["email"],
            "phone": base["customer"]["phone"],
            "country_code": "CO",
            "municipality_id": base["customer"]["municipality_id"],
        },
        "items": base["items"],
    }


class FactusFiscalAdapter(FiscalProviderAdapter):
    """Adaptador oficial Factus API Colombia (OAuth2 Sandbox/Producción + FE, NC, Doc. Soporte)."""

    provider_mode = "FACTUS"

    @staticmethod
    def base_url(environment: str) -> str:
        return FACTUS_PRODUCTION_URL if (environment or "SANDBOX").upper() == "PRODUCTION" else FACTUS_SANDBOX_URL

    async def ensure_token(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Obtiene o renueva el token OAuth2 de Factus."""
        access_token = str(config.get("factus_access_token") or "").strip()
        refresh_token = str(config.get("factus_refresh_token") or "").strip()
        expires_at = config.get("factus_token_expires_at")
        now = datetime.now(timezone.utc)

        if access_token and isinstance(expires_at, datetime) and expires_at > now + timedelta(minutes=2):
            return {"access_token": access_token, "refresh_token": refresh_token, "expires_at": expires_at, "refreshed": False}

        env = str(config.get("environment") or "SANDBOX").upper()
        url = f"{self.base_url(env)}/oauth/token"
        client_id = str(config.get("factus_client_id") or "").strip()
        client_secret = str(config.get("factus_client_secret") or "").strip()
        username = str(config.get("factus_username") or "").strip()
        password = str(config.get("factus_password") or "").strip()

        if not client_id or not client_secret:
            raise ValueError("Faltan factus_client_id y factus_client_secret para autenticar con Factus.")

        async with httpx.AsyncClient(timeout=15.0) as client:
            if refresh_token:
                r = await client.post(
                    url,
                    headers={"Accept": "application/json"},
                    data={
                        "grant_type": "refresh_token",
                        "client_id": client_id,
                        "client_secret": client_secret,
                        "refresh_token": refresh_token,
                    },
                )
                if r.status_code == 200:
                    data = r.json()
                    exp = now + timedelta(seconds=int(data.get("expires_in") or 3600))
                    return {
                        "access_token": data["access_token"],
                        "refresh_token": data.get("refresh_token") or refresh_token,
                        "expires_at": exp,
                        "refreshed": True,
                    }

            if not username or not password:
                raise ValueError("Faltan usuario y contraseña de Factus para obtener token OAuth2.")
            r = await client.post(
                url,
                headers={"Accept": "application/json"},
                data={
                    "grant_type": "password",
                    "client_id": client_id,
                    "client_secret": client_secret,
                    "username": username,
                    "password": password,
                },
            )
            if r.status_code != 200:
                raise ValueError(f"Error autenticando con Factus (HTTP {r.status_code}): {r.text[:300]}")
            data = r.json()
            exp = now + timedelta(seconds=int(data.get("expires_in") or 3600))
            return {
                "access_token": data["access_token"],
                "refresh_token": data.get("refresh_token") or "",
                "expires_at": exp,
                "refreshed": True,
            }

    async def sync_numbering_ranges(self, config: Dict[str, Any]) -> Dict[str, Any]:
        env = str(config.get("environment") or "SANDBOX").upper()
        tok = await self.ensure_token(config)
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.get(
                f"{self.base_url(env)}/v1/numbering-ranges",
                headers={"Authorization": f"Bearer {tok['access_token']}", "Accept": "application/json"},
            )
            if r.status_code != 200:
                raise ValueError(f"Error consultando rangos Factus (HTTP {r.status_code}): {r.text[:250]}")
            return {"data": r.json().get("data") or [], "tokens": tok}

    async def list_municipalities(self, config: Dict[str, Any], name: str = "") -> List[Dict[str, Any]]:
        env = str(config.get("environment") or "SANDBOX").upper()
        tok = await self.ensure_token(config)
        async with httpx.AsyncClient(timeout=15.0) as client:
            r = await client.get(
                f"{self.base_url(env)}/v1/municipalities",
                params={"name": name} if name else None,
                headers={"Authorization": f"Bearer {tok['access_token']}", "Accept": "application/json"},
            )
            if r.status_code != 200:
                return []
            return r.json().get("data") or []

    @staticmethod
    def _download_prefix(doc_type: str) -> str:
        dt = (doc_type or "INVOICE").upper()
        if dt == "CREDIT_NOTE":
            return "credit-notes"
        if dt == "SUPPORT_DOC":
            return "support-documents"
        return "bills"

    async def test_connection(self, config: Dict[str, Any]) -> Dict[str, Any]:
        """Prueba autenticación OAuth2 y conectividad viva contra Factus Sandbox o Producción."""
        env = str(config.get("environment") or "SANDBOX").upper()
        synced = await self.sync_numbering_ranges(config)
        ranges = synced.get("data") or []
        return {
            "ok": True,
            "provider_mode": "FACTUS",
            "environment": env,
            "ranges_count": len(ranges),
            "message": f"Conexión exitosa con Factus ({env}). Se detectaron {len(ranges)} rangos de numeración activos.",
            "tokens": synced.get("tokens"),
        }

    async def download_bill_pdf(
        self, number: str, config: Dict[str, Any], doc_type: str = "INVOICE"
    ) -> Optional[bytes]:
        env = str(config.get("environment") or "SANDBOX").upper()
        tok = await self.ensure_token(config)
        prefix = self._download_prefix(doc_type)
        async with httpx.AsyncClient(timeout=20.0) as client:
            r = await client.get(
                f"{self.base_url(env)}/v1/{prefix}/download-pdf/{number}",
                headers={"Authorization": f"Bearer {tok['access_token']}", "Accept": "application/json"},
            )
            if r.status_code == 200:
                b64 = (r.json().get("data") or {}).get("pdf_base_64_encoded")
                if b64:
                    return base64.b64decode(b64)
        return None

    async def download_bill_xml(
        self, number: str, config: Dict[str, Any], doc_type: str = "INVOICE"
    ) -> Optional[str]:
        env = str(config.get("environment") or "SANDBOX").upper()
        tok = await self.ensure_token(config)
        prefix = self._download_prefix(doc_type)
        async with httpx.AsyncClient(timeout=20.0) as client:
            r = await client.get(
                f"{self.base_url(env)}/v1/{prefix}/download-xml/{number}",
                headers={"Authorization": f"Bearer {tok['access_token']}", "Accept": "application/json"},
            )
            if r.status_code == 200:
                b64 = (r.json().get("data") or {}).get("xml_base_64_encoded")
                if b64:
                    return base64.b64decode(b64).decode("utf-8", errors="replace")
        return None

    async def emit_document(
        self,
        doc: FiscalDocumentInput,
        config: Dict[str, Any],
    ) -> FiscalEmitResult:
        env = str(config.get("environment") or "SANDBOX").upper()
        doc_type = (doc.doc_type or "INVOICE").upper()

        if doc_type == "CREDIT_NOTE":
            endpoint = f"{self.base_url(env)}/v1/credit-notes/validate"
            body = build_factus_credit_note_payload(doc)
        elif doc_type == "SUPPORT_DOC":
            endpoint = f"{self.base_url(env)}/v1/support-documents/validate"
            body = build_factus_support_doc_payload(doc)
        else:
            endpoint = f"{self.base_url(env)}/v1/bills/validate"
            body = build_factus_bill_payload(doc)

        try:
            tok = await self.ensure_token(config)
        except Exception as exc:
            return FiscalEmitResult(
                ok=False,
                provider_mode="FACTUS",
                status="CONTINGENCY",
                full_number=doc.full_number,
                government_response={"payload_preview": body},
                error_message=f"Autenticación Factus pendiente: {exc}",
            )

        try:
            async with httpx.AsyncClient(timeout=25.0) as client:
                r = await client.post(
                    endpoint,
                    headers={
                        "Authorization": f"Bearer {tok['access_token']}",
                        "Accept": "application/json",
                        "Content-Type": "application/json",
                    },
                    json=body,
                )
                resp_json = r.json() if r.content else {}
                if r.status_code in (200, 201):
                    data = resp_json.get("data") or {}
                    bill = data.get("bill") or data.get("credit_note") or data.get("support_document") or data
                    cufe = bill.get("cufe") or bill.get("cude") or bill.get("cuds")
                    number = bill.get("number") or doc.full_number
                    qr = bill.get("qr") or bill.get("qr_image") or ""
                    pdf_url = bill.get("public_url")
                    ext_id = str(bill.get("id") or number)
                    return FiscalEmitResult(
                        ok=True,
                        provider_mode="FACTUS",
                        status="ACCEPTED",
                        full_number=number,
                        cufe=cufe,
                        qr_content=qr,
                        external_id=ext_id,
                        pdf_url=pdf_url,
                        government_response=resp_json,
                        updated_tokens=tok if tok.get("refreshed") else None,
                    )
                return FiscalEmitResult(
                    ok=False,
                    provider_mode="FACTUS",
                    status="REJECTED",
                    full_number=doc.full_number,
                    government_response=resp_json,
                    error_message=resp_json.get("message") or f"Factus respondió HTTP {r.status_code}",
                    updated_tokens=tok if tok.get("refreshed") else None,
                )
        except Exception as exc:
            return FiscalEmitResult(
                ok=False,
                provider_mode="FACTUS",
                status="CONTINGENCY",
                full_number=doc.full_number,
                government_response={"endpoint": endpoint},
                error_message=f"Error de red con Factus (guardado para reintento): {exc}",
            )
