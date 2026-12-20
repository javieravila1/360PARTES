from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Dict, Optional
import uuid
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.secrets import decrypt_bytes, decrypt_secret, encrypt_secret
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.contacts import Customer, Supplier
from app.infrastructure.database.models.fiscal import (
    ElectronicDocument,
    FiscalConfig,
    FiscalResolution,
)
from app.infrastructure.database.models.purchase import Purchase, PurchaseDetail
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.services.fiscal.base import FiscalDocumentInput, FiscalLineItem
from app.infrastructure.services.fiscal.dian_ubl import DianDirectAdapter
from app.infrastructure.services.fiscal.factus_adapter import FactusFiscalAdapter
from app.infrastructure.services.notification_service import emit_business_notification


def _runtime_fiscal_config(cfg: FiscalConfig) -> Dict[str, Any]:
    return {
        "environment": cfg.environment or "SANDBOX",
        "software_id": cfg.software_id or "",
        "software_pin": decrypt_secret(cfg.software_pin_encrypted) or "",
        "test_set_id": cfg.test_set_id or "",
        "certificate_p12_bytes": decrypt_bytes(cfg.certificate_p12_encrypted) if cfg.certificate_p12_encrypted else None,
        "certificate_password": decrypt_secret(cfg.certificate_password_encrypted) or "",
        "factus_client_id": decrypt_secret(cfg.factus_client_id_encrypted) or "",
        "factus_client_secret": decrypt_secret(cfg.factus_client_secret_encrypted) or "",
        "factus_username": decrypt_secret(cfg.factus_username_encrypted) or "",
        "factus_password": decrypt_secret(cfg.factus_password_encrypted) or "",
        "factus_access_token": decrypt_secret(cfg.factus_access_token_encrypted) or "",
        "factus_refresh_token": decrypt_secret(cfg.factus_refresh_token_encrypted) or "",
        "factus_token_expires_at": cfg.factus_token_expires_at,
    }


def _map_payment_method_dian(method: str) -> str:
    m = (method or "CASH").upper()
    if "CASH" in m or "EFECTIVO" in m:
        return "10"
    if "CARD" in m or "TARJETA" in m or "STRIPE" in m:
        return "48"
    if "PSE" in m or "TRANSFER" in m or "NEQUI" in m or "BRE_B" in m or "QR" in m or "WOMPI" in m:
        return "47"
    return "10"


async def _allocate_resolution_number(
    db: AsyncSession,
    business_id: uuid.UUID,
    doc_type: str,
) -> tuple[Optional[FiscalResolution], str, int, str]:
    q = await db.execute(
        select(FiscalResolution)
        .where(
            FiscalResolution.business_id == business_id,
            FiscalResolution.doc_type == doc_type,
            FiscalResolution.is_active == True,
        )
        .order_by(FiscalResolution.created_at.desc())
        .with_for_update()
    )
    res = q.scalars().first()
    if res:
        next_num = max(int(res.range_from or 1), int(res.current_number or 0) + 1)
        res.current_number = next_num
        prefix = res.prefix or ("SETP" if doc_type == "INVOICE" else "NC")
        return res, prefix, next_num, f"{prefix}{next_num}"

    default_prefix = {
        "INVOICE": "FE",
        "CREDIT_NOTE": "NC",
        "DEBIT_NOTE": "ND",
        "SUPPORT_DOC": "DS",
    }.get(doc_type, "FE")
    seq = int(datetime.now(timezone.utc).timestamp()) % 100000
    return None, default_prefix, seq, f"{default_prefix}{seq}"


async def emit_for_sale(
    db: AsyncSession,
    business_id: uuid.UUID,
    sale_id: uuid.UUID,
    doc_type: str = "INVOICE",
    observation: str = "",
) -> ElectronicDocument:
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg or cfg.provider_mode == "NONE" or not cfg.is_active:
        raise ValueError("La facturación electrónica no está activada en esta sede. Configura DIAN Directo o Factus primero.")

    sale = (
        await db.execute(
            select(Sale)
            .options(selectinload(Sale.details).selectinload(SaleDetail.product), selectinload(Sale.customer))
            .where(Sale.id == sale_id, Sale.business_id == business_id)
        )
    ).scalar_one_or_none()
    if not sale:
        raise ValueError("Venta no encontrada.")

    biz = (await db.execute(select(Business).where(Business.id == business_id))).scalar_one_or_none()
    customer: Optional[Customer] = sale.customer

    # Si es Nota Crédito, buscar factura electrónica previa
    prev_inv: Optional[ElectronicDocument] = None
    if doc_type == "CREDIT_NOTE":
        prev_inv = (
            await db.execute(
                select(ElectronicDocument)
                .where(
                    ElectronicDocument.sale_id == sale.id,
                    ElectronicDocument.doc_type == "INVOICE",
                )
                .order_by(ElectronicDocument.created_at.desc())
            )
        ).scalars().first()

    resolution, prefix, num, full_number = await _allocate_resolution_number(db, business_id, doc_type)
    now_co = datetime.now(ZoneInfo("America/Bogota"))

    items = []
    for idx, d in enumerate(sale.details or [], start=1):
        prod = d.product
        items.append(
            FiscalLineItem(
                code=(prod.sku if prod and prod.sku else f"SKU-{idx}"),
                name=(prod.name if prod else f"Artículo #{idx}"),
                quantity=float(d.quantity or 1),
                unit_price=float(d.unit_price or 0),
                tax_rate=19.0 if float(sale.tax or 0) > 0 else 0.0,
                discount=float(d.discount or 0),
                is_excluded=(float(sale.tax or 0) <= 0),
            )
        )
    if not items:
        items.append(
            FiscalLineItem(
                code="VENTA-1",
                name=f"Venta {sale.invoice_number or full_number}",
                quantity=1.0,
                unit_price=float(sale.total or 0),
                tax_rate=0.0,
                is_excluded=True,
            )
        )

    doc_in = FiscalDocumentInput(
        doc_type=doc_type,
        prefix=prefix,
        number=num,
        full_number=full_number,
        issue_date=now_co.strftime("%Y-%m-%d"),
        issue_time=now_co.strftime("%H:%M:%S-05:00"),
        currency=(biz.currency if biz and biz.currency else "COP"),
        subtotal=float(sale.subtotal or sale.total or 0),
        discount=float(sale.discount or 0),
        tax_amount=float(sale.tax or 0),
        total=float(sale.total or 0),
        payment_method_code=_map_payment_method_dian(sale.payment_method),
        payment_form_code="2" if (sale.payment_method or "").upper() == "CREDIT" else "1",
        observation=observation or sale.notes or f"Venta POS {sale.invoice_number or ''}",
        reference_code=f"{sale.invoice_number or full_number}-{doc_type[:2]}",
        issuer_nit=cfg.nit or (biz.document_id if biz and biz.document_id else "900000000"),
        issuer_dv=cfg.dv or "0",
        issuer_name=cfg.business_legal_name or (biz.name if biz else "Comercio"),
        issuer_email=cfg.fiscal_email or "facturacion@empresa.co",
        issuer_address=(biz.address if biz and biz.address else "Colombia"),
        issuer_city_code=cfg.municipality_dane_code or (biz.city_dane_code if biz and biz.city_dane_code else "11001"),
        customer_doc_type=(customer.document_type if customer and customer.document_type else "CC"),
        customer_doc_id=(customer.document_id if customer and customer.document_id else "222222222222"),
        customer_dv=(customer.dv if customer and customer.dv else ""),
        customer_name=(customer.name if customer else "Consumidor Final"),
        customer_email=(customer.email if customer and customer.email else (cfg.fiscal_email or "consumidor@final.co")),
        customer_phone=(customer.phone if customer and customer.phone else ""),
        customer_address=(customer.address if customer and customer.address else "Colombia"),
        customer_municipality_code=(customer.city_dane_code if customer and customer.city_dane_code else (cfg.municipality_dane_code or "11001")),
        customer_factus_municipality_id=cfg.factus_municipality_id or 980,
        customer_person_type=("1" if customer and (customer.person_type or "").upper() == "JURIDICA" else "2"),
        resolution_number=resolution.resolution_number if resolution else "18760000001",
        range_from=resolution.range_from if resolution else 1,
        range_to=resolution.range_to if resolution else 5000,
        valid_from=resolution.valid_from.isoformat() if (resolution and resolution.valid_from) else now_co.strftime("%Y-%m-%d"),
        valid_to=resolution.valid_to.isoformat() if (resolution and resolution.valid_to) else "2030-12-31",
        technical_key=decrypt_secret(resolution.technical_key_encrypted) if (resolution and resolution.technical_key_encrypted) else "",
        external_range_id=resolution.external_range_id if resolution else None,
        referenced_full_number=prev_inv.full_number if prev_inv else None,
        referenced_cufe=prev_inv.cufe if prev_inv else None,
        referenced_external_id=prev_inv.external_id if prev_inv else None,
        items=items,
    )

    rt_cfg = _runtime_fiscal_config(cfg)
    adapter = FactusFiscalAdapter() if cfg.provider_mode == "FACTUS" else DianDirectAdapter()
    res = await adapter.emit_document(doc_in, rt_cfg)

    if res.updated_tokens:
        cfg.factus_access_token_encrypted = encrypt_secret(res.updated_tokens["access_token"])
        if res.updated_tokens.get("refresh_token"):
            cfg.factus_refresh_token_encrypted = encrypt_secret(res.updated_tokens["refresh_token"])
        cfg.factus_token_expires_at = res.updated_tokens.get("expires_at")

    edoc = ElectronicDocument(
        business_id=business_id,
        sale_id=sale.id,
        provider_mode=cfg.provider_mode,
        external_id=res.external_id,
        doc_type=doc_type,
        full_number=res.full_number,
        cufe=res.cufe,
        qr_content=res.qr_content,
        xml_content=res.xml_content,
        pdf_url=res.pdf_url,
        status=res.status,
        government_response=res.government_response,
        error_message=res.error_message,
        emitted_at=datetime.now(timezone.utc) if res.status in ("ACCEPTED", "SENT") else None,
    )
    db.add(edoc)
    await db.flush()

    await emit_business_notification(
        db,
        business_id=business_id,
        category="FISCAL",
        severity="success" if res.status == "ACCEPTED" else ("warning" if res.status in ("CONTINGENCY", "SENT") else "error"),
        title=f"Documento electrónico {edoc.full_number} ({edoc.status})",
        message=(
            f"Emitido vía {cfg.provider_mode}. CUFE: {(edoc.cufe or '')[:20]}..."
            if edoc.cufe
            else (edoc.error_message or f"Estado: {edoc.status}")
        ),
        link_url="/electronic-invoicing",
        payload={"document_id": str(edoc.id), "status": edoc.status, "provider": cfg.provider_mode},
    )
    await db.commit()
    await db.refresh(edoc)
    return edoc


async def emit_support_doc_for_purchase(
    db: AsyncSession,
    business_id: uuid.UUID,
    purchase_id: uuid.UUID,
) -> ElectronicDocument:
    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg or cfg.provider_mode == "NONE" or not cfg.is_active:
        raise ValueError("Activa DIAN Directo o Factus para emitir Documentos Soporte.")

    purchase = (
        await db.execute(
            select(Purchase)
            .options(selectinload(Purchase.details).selectinload(PurchaseDetail.product), selectinload(Purchase.supplier))
            .where(Purchase.id == purchase_id, Purchase.business_id == business_id)
        )
    ).scalar_one_or_none()
    if not purchase:
        raise ValueError("Compra no encontrada.")

    biz = (await db.execute(select(Business).where(Business.id == business_id))).scalar_one_or_none()
    sup: Optional[Supplier] = purchase.supplier
    resolution, prefix, num, full_number = await _allocate_resolution_number(db, business_id, "SUPPORT_DOC")
    now_co = datetime.now(ZoneInfo("America/Bogota"))

    items = [
        FiscalLineItem(
            code=(d.product.sku if d.product and d.product.sku else f"COMP-{i}"),
            name=(d.product.name if d.product else f"Ítem compra #{i}"),
            quantity=float(d.quantity or 1),
            unit_price=float(d.unit_cost or 0),
            tax_rate=0.0,
            is_excluded=True,
        )
        for i, d in enumerate(purchase.details or [], start=1)
    ] or [
        FiscalLineItem(
            code="DS-1",
            name=f"Adquisición {purchase.invoice_number or full_number}",
            quantity=1.0,
            unit_price=float(purchase.total or 0),
            tax_rate=0.0,
            is_excluded=True,
        )
    ]

    doc_in = FiscalDocumentInput(
        doc_type="SUPPORT_DOC",
        prefix=prefix,
        number=num,
        full_number=full_number,
        issue_date=now_co.strftime("%Y-%m-%d"),
        issue_time=now_co.strftime("%H:%M:%S-05:00"),
        currency=(biz.currency if biz and biz.currency else "COP"),
        subtotal=float(purchase.subtotal or purchase.total or 0),
        discount=float(purchase.discount or 0),
        tax_amount=float(purchase.tax or 0),
        total=float(purchase.total or 0),
        payment_method_code=_map_payment_method_dian(purchase.payment_method),
        observation=purchase.notes or f"Documento Soporte Compra {purchase.invoice_number or ''}",
        reference_code=f"DS-{purchase.invoice_number or full_number}",
        issuer_nit=cfg.nit or (biz.document_id if biz and biz.document_id else "900000000"),
        issuer_dv=cfg.dv or "0",
        issuer_name=cfg.business_legal_name or (biz.name if biz else "Comercio"),
        issuer_email=cfg.fiscal_email or "facturacion@empresa.co",
        issuer_city_code=cfg.municipality_dane_code or "11001",
        customer_doc_type=(sup.document_type if sup and sup.document_type else "CC"),
        customer_doc_id=(sup.document_id if sup and sup.document_id else "222222222222"),
        customer_dv=(sup.dv if sup and sup.dv else ""),
        customer_name=(sup.company_name if sup else "Proveedor No Obligado"),
        customer_email=(sup.email if sup and sup.email else (cfg.fiscal_email or "proveedor@empresa.co")),
        customer_municipality_code=(sup.city_dane_code if sup and sup.city_dane_code else "11001"),
        customer_factus_municipality_id=cfg.factus_municipality_id or 980,
        resolution_number=resolution.resolution_number if resolution else "18760000002",
        range_from=resolution.range_from if resolution else 1,
        range_to=resolution.range_to if resolution else 5000,
        external_range_id=resolution.external_range_id if resolution else None,
        items=items,
    )

    rt_cfg = _runtime_fiscal_config(cfg)
    adapter = FactusFiscalAdapter() if cfg.provider_mode == "FACTUS" else DianDirectAdapter()
    res = await adapter.emit_document(doc_in, rt_cfg)

    edoc = ElectronicDocument(
        business_id=business_id,
        purchase_id=purchase.id,
        provider_mode=cfg.provider_mode,
        external_id=res.external_id,
        doc_type="SUPPORT_DOC",
        full_number=res.full_number,
        cufe=res.cufe,
        qr_content=res.qr_content,
        xml_content=res.xml_content,
        pdf_url=res.pdf_url,
        status=res.status,
        government_response=res.government_response,
        error_message=res.error_message,
        emitted_at=datetime.now(timezone.utc) if res.status in ("ACCEPTED", "SENT") else None,
    )
    db.add(edoc)
    await db.commit()
    await db.refresh(edoc)
    return edoc


async def maybe_auto_emit_for_sale(
    db: AsyncSession,
    business_id: uuid.UUID,
    sale_id: uuid.UUID,
) -> Optional[Dict[str, Any]]:
    # Verificar que el tenant realmente tenga contratado el módulo de Facturación Electrónica
    from app.infrastructure.database.models.business_user import BusinessUser, BusinessRole
    from app.infrastructure.database.models.tenant_config import TenantConfig
    from app.core.permissions import merge_modules

    owner_bu = (
        await db.execute(
            select(BusinessUser).where(
                BusinessUser.business_id == business_id,
                BusinessUser.role == BusinessRole.OWNER,
            )
        )
    ).scalars().first()
    if owner_bu:
        tc = (
            await db.execute(select(TenantConfig).where(TenantConfig.owner_id == owner_bu.user_id))
        ).scalar_one_or_none()
        mods = merge_modules(tc.enabled_modules if tc else None)
        if not mods.get("electronic_invoicing", False):
            return None

    cfg = (
        await db.execute(select(FiscalConfig).where(FiscalConfig.business_id == business_id))
    ).scalar_one_or_none()
    if not cfg or not cfg.is_active or not cfg.auto_emit_on_sale or cfg.provider_mode == "NONE":
        return None
    edoc = await emit_for_sale(db, business_id, sale_id, doc_type="INVOICE")
    return {"id": str(edoc.id), "full_number": edoc.full_number, "status": edoc.status, "cufe": edoc.cufe}
