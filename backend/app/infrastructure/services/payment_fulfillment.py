from __future__ import annotations

from datetime import datetime, date, timezone
from decimal import Decimal as D
from typing import Any, Dict, Optional
import uuid
from zoneinfo import ZoneInfo

from sqlalchemy import asc, nulls_last, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.permissions import get_effective_tenant_config
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.debt import Debt, DebtPayment
from app.infrastructure.database.models.inventory import InventoryMovement, ProductBatch
from app.infrastructure.database.models.payments import (
    PaymentLink,
    PaymentTransaction,
    StockReservation,
)
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.purchase import Purchase, PurchaseDetail
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.user import User
from app.infrastructure.services.notification_service import emit_business_notification
from app.infrastructure.services.sequence_service import next_document_number


async def release_expired_reservations(db: AsyncSession) -> int:
    """Libera reservas de inventario vencidas y marca links caducados."""
    now = datetime.now(timezone.utc)
    res_q = await db.execute(
        select(StockReservation).where(
            StockReservation.status == "ACTIVE",
            StockReservation.expires_at.is_not(None),
            StockReservation.expires_at < now,
        )
    )
    expired = res_q.scalars().all()
    for r in expired:
        r.status = "EXPIRED"

    links_q = await db.execute(
        select(PaymentLink).where(
            PaymentLink.status == "ACTIVE",
            PaymentLink.expires_at.is_not(None),
            PaymentLink.expires_at < now,
        )
    )
    for lk in links_q.scalars().all():
        lk.status = "EXPIRED"

    return len(expired)


async def fulfill_approved_payment(
    db: AsyncSession,
    payment_link: PaymentLink,
    tx: PaymentTransaction,
    actor_user_id: Optional[uuid.UUID] = None,
) -> Dict[str, Any]:
    """
    Cumplimiento atómico e idempotente al aprobarse un pago online:
    - SALE_CART / SINGLE_PRODUCT -> crea Sale + SaleDetail + descuenta stock/lotes + consume reservas + notificación (+ FE opcional)
    - CUSTOMER_DEBT -> registra abono DebtPayment sobre Debt RECEIVABLE
    - SUPPLIER_PURCHASE -> crea Purchase + PurchaseDetail + ProductBatch + entrada stock (o abona Debt PAYABLE)
    """
    # Bloqueo pesimista sobre el link para evitar carreras entre webhooks simultáneos
    locked_q = await db.execute(
        select(PaymentLink).where(PaymentLink.id == payment_link.id).with_for_update()
    )
    link = locked_q.scalar_one_or_none() or payment_link

    # Idempotencia estricta: si ya fue procesado (y agotó sus usos), no duplicar
    if link.status == "PAID" and (link.sale_id or link.purchase_id or link.debt_id):
        return {
            "already_fulfilled": True,
            "link_id": str(link.id),
            "sale_id": str(link.sale_id) if link.sale_id else None,
            "purchase_id": str(link.purchase_id) if link.purchase_id else None,
        }

    owner_q = await db.execute(select(User).where(User.id == link.owner_id))
    owner_user = owner_q.scalar_one_or_none()
    effective = (
        await get_effective_tenant_config(db, owner_user, business_id=link.business_id)
        if owner_user
        else {"settings": {}}
    )
    ops = effective.get("settings") or {}
    loc_cfg = ops.get("localization") or {}
    inv_rules = ops.get("inventory_rules") or {}

    tz_name = loc_cfg.get("timezone") or "America/Bogota"
    try:
        tz = ZoneInfo(tz_name)
    except Exception:
        tz = ZoneInfo("America/Bogota")

    now_utc = datetime.now(timezone.utc)
    now_local = now_utc.astimezone(tz)
    method_label = f"ONLINE_{(tx.payment_method_type or link.provider or 'WEB').upper()}"
    result_info: Dict[str, Any] = {"already_fulfilled": False, "link_id": str(link.id)}

    if link.link_type in ("SALE_CART", "SINGLE_PRODUCT"):
        invoice_number, _seq_n = await next_document_number(
            db,
            business_id=link.business_id,
            doc_type="SALE",
            default_prefix="POS-",
        )
        db_sale = Sale(
            business_id=link.business_id,
            customer_id=link.customer_id,
            user_id=actor_user_id or link.created_by_user_id or link.owner_id,
            sale_date=now_local.strftime("%Y-%m-%d %H:%M:%S"),
            subtotal=float(link.subtotal or link.total or 0),
            discount=float(link.discount or 0),
            tax=float(link.tax or 0),
            total=float(link.total or tx.amount or 0),
            payment_method=method_label,
            payment_status="PAID",
            notes=f"Venta automática desde link de pago {link.code} ({link.provider} · Ref: {tx.provider_tx_id or link.code})",
            invoice_number=invoice_number,
        )
        db.add(db_sale)
        await db.flush()

        batch_strategy = str(
            inv_rules.get("lot_deduction_strategy") or inv_rules.get("batch_strategy") or "FIFO"
        ).upper()
        allow_negative = bool(inv_rules.get("allow_negative_stock", False))

        for item in (link.items_snapshot or []):
            prod_id_raw = item.get("product_id")
            qty = D(str(item.get("quantity") or 1))
            unit_price = D(str(item.get("unit_price") or 0))
            line_discount = D(str(item.get("discount") or 0))
            line_total = max(D("0"), (qty * unit_price) - line_discount)

            prod_uuid = None
            batch_uuid = None
            if prod_id_raw:
                try:
                    prod_uuid = uuid.UUID(str(prod_id_raw))
                except Exception:
                    prod_uuid = None

            if prod_uuid:
                pq = await db.execute(
                    select(Product).where(Product.id == prod_uuid, Product.business_id == link.business_id)
                )
                product = pq.scalar_one_or_none()
                if product:
                    prev_stock = D(str(product.current_stock or 0))
                    new_stock = prev_stock - qty
                    if new_stock < 0 and not allow_negative:
                        new_stock = D("0")
                    product.current_stock = new_stock

                    # Descuento de lotes FIFO / FEFO
                    b_stmt = select(ProductBatch).where(
                        ProductBatch.product_id == product.id,
                        ProductBatch.business_id == link.business_id,
                        ProductBatch.current_stock > 0,
                    )
                    if batch_strategy == "FEFO":
                        b_stmt = b_stmt.order_by(
                            nulls_last(asc(ProductBatch.expiration_date)),
                            ProductBatch.created_at.asc(),
                        )
                    else:
                        b_stmt = b_stmt.order_by(ProductBatch.created_at.asc())
                    batches = (await db.execute(b_stmt)).scalars().all()
                    remaining = qty
                    for batch in batches:
                        if remaining <= 0:
                            break
                        if batch_uuid is None:
                            batch_uuid = batch.id
                        b_stock = D(str(batch.current_stock or 0))
                        take = min(b_stock, remaining)
                        batch.current_stock = b_stock - take
                        remaining -= take

                    db.add(
                        InventoryMovement(
                            business_id=link.business_id,
                            product_id=product.id,
                            user_id=actor_user_id or link.created_by_user_id or link.owner_id,
                            movement_type="SALIDA_VENTA",
                            quantity=-float(qty),
                            previous_stock=float(prev_stock),
                            new_stock=float(new_stock),
                            reason=f"Venta online automática {invoice_number} (Link {link.code})",
                            reference_id=str(db_sale.id),
                        )
                    )

            db.add(
                SaleDetail(
                    sale_id=db_sale.id,
                    product_id=prod_uuid,
                    batch_id=batch_uuid,
                    quantity=float(qty),
                    unit_price=float(unit_price),
                    discount=float(line_discount),
                    total=float(line_total),
                )
            )

        # Consumir reservas de stock
        res_q = await db.execute(
            select(StockReservation).where(
                StockReservation.payment_link_id == link.id,
                StockReservation.status == "ACTIVE",
            )
        )
        for r in res_q.scalars().all():
            r.status = "CONSUMED"

        link.sale_id = db_sale.id
        tx.sale_id = db_sale.id
        result_info["sale_id"] = str(db_sale.id)
        result_info["invoice_number"] = invoice_number

        await emit_business_notification(
            db,
            business_id=link.business_id,
            category="PAYMENT",
            severity="success",
            title=f"Pago online recibido · {invoice_number}",
            message=(
                f"Se aprobó pago por {float(link.total):,.0f} {link.currency} vía {link.provider}. "
                f"Venta {invoice_number} registrada automáticamente."
            ),
            link_url="/sales",
            payload={
                "payment_link_id": str(link.id),
                "sale_id": str(db_sale.id),
                "invoice_number": invoice_number,
                "amount": float(link.total),
            },
        )

    elif link.link_type == "CUSTOMER_DEBT" and link.debt_id:
        dq = await db.execute(
            select(Debt).where(Debt.id == link.debt_id, Debt.business_id == link.business_id)
        )
        debt = dq.scalar_one_or_none()
        if debt:
            pay_amount = D(str(tx.amount or link.total or 0))
            db.add(
                DebtPayment(
                    business_id=link.business_id,
                    debt_id=debt.id,
                    amount=float(pay_amount),
                    payment_date=now_local.date(),
                    notes=f"Abono online ({link.provider} · Link {link.code})",
                )
            )
            new_paid = D(str(debt.paid_amount or 0)) + pay_amount
            new_bal = max(D("0"), D(str(debt.total_amount or 0)) - new_paid)
            debt.paid_amount = float(new_paid)
            debt.balance = float(new_bal)
            debt.status = "PAID" if new_bal <= 0 else "PARTIAL"
            tx.debt_id = debt.id
            result_info["debt_id"] = str(debt.id)
            result_info["debt_status"] = debt.status

            await emit_business_notification(
                db,
                business_id=link.business_id,
                category="PAYMENT",
                severity="success",
                title="Abono online acreditado",
                message=f"Abono por {float(pay_amount):,.0f} {link.currency} aplicado a '{debt.concept}'.",
                link_url="/debts",
                payload={"debt_id": str(debt.id), "amount": float(pay_amount)},
            )

    elif link.link_type == "SUPPLIER_PURCHASE":
        if link.debt_id:
            dq = await db.execute(
                select(Debt).where(Debt.id == link.debt_id, Debt.business_id == link.business_id)
            )
            debt = dq.scalar_one_or_none()
            if debt:
                pay_amount = D(str(tx.amount or link.total or 0))
                db.add(
                    DebtPayment(
                        business_id=link.business_id,
                        debt_id=debt.id,
                        amount=float(pay_amount),
                        payment_date=now_local.date(),
                        notes=f"Pago a proveedor online ({link.provider} · Link {link.code})",
                    )
                )
                new_paid = D(str(debt.paid_amount or 0)) + pay_amount
                new_bal = max(D("0"), D(str(debt.total_amount or 0)) - new_paid)
                debt.paid_amount = float(new_paid)
                debt.balance = float(new_bal)
                debt.status = "PAID" if new_bal <= 0 else "PARTIAL"
                tx.debt_id = debt.id
                result_info["debt_id"] = str(debt.id)
        else:
            purchase_num, _pseq_n = await next_document_number(
                db,
                business_id=link.business_id,
                doc_type="PURCHASE",
                default_prefix="COM-",
            )
            db_purchase = Purchase(
                business_id=link.business_id,
                supplier_id=link.supplier_id,
                user_id=actor_user_id or link.created_by_user_id or link.owner_id,
                invoice_number=purchase_num,
                purchase_date=now_local.date(),
                subtotal=float(link.subtotal or link.total or 0),
                discount=float(link.discount or 0),
                tax=float(link.tax or 0),
                total=float(link.total or tx.amount or 0),
                payment_method=method_label,
                payment_status="PAID",
                notes=f"Compra registrada automáticamente desde orden/link {link.code} ({link.provider})",
            )
            db.add(db_purchase)
            await db.flush()

            for item in (link.items_snapshot or []):
                prod_id_raw = item.get("product_id")
                qty = D(str(item.get("quantity") or 1))
                unit_cost = D(str(item.get("unit_cost") or item.get("unit_price") or 0))
                line_total = qty * unit_cost
                prod_uuid = None
                if prod_id_raw:
                    try:
                        prod_uuid = uuid.UUID(str(prod_id_raw))
                    except Exception:
                        prod_uuid = None

                db.add(
                    PurchaseDetail(
                        purchase_id=db_purchase.id,
                        product_id=prod_uuid,
                        quantity=float(qty),
                        unit_cost=float(unit_cost),
                        discount=0,
                        total=float(line_total),
                    )
                )
                if prod_uuid:
                    pq = await db.execute(
                        select(Product).where(Product.id == prod_uuid, Product.business_id == link.business_id)
                    )
                    product = pq.scalar_one_or_none()
                    if product:
                        prev_stock = D(str(product.current_stock or 0))
                        new_stock = prev_stock + qty
                        product.current_stock = new_stock
                        if unit_cost > 0:
                            product.cost_price = unit_cost
                        db.add(
                            ProductBatch(
                                business_id=link.business_id,
                                product_id=product.id,
                                current_stock=float(qty),
                                cost_price=float(unit_cost),
                                selling_price=float(item.get("selling_price") or product.selling_price or unit_cost),
                                lot_code=item.get("lot_code"),
                            )
                        )
                        db.add(
                            InventoryMovement(
                                business_id=link.business_id,
                                product_id=product.id,
                                user_id=actor_user_id or link.created_by_user_id or link.owner_id,
                                movement_type="ENTRADA_COMPRA",
                                quantity=float(qty),
                                previous_stock=float(prev_stock),
                                new_stock=float(new_stock),
                                reason=f"Compra online automática {purchase_num} (Link {link.code})",
                                reference_id=str(db_purchase.id),
                            )
                        )

            link.purchase_id = db_purchase.id
            tx.purchase_id = db_purchase.id
            result_info["purchase_id"] = str(db_purchase.id)
            result_info["purchase_number"] = purchase_num

            await emit_business_notification(
                db,
                business_id=link.business_id,
                category="PURCHASE",
                severity="info",
                title=f"Compra automática registrada · {purchase_num}",
                message=f"Pago a proveedor por {float(link.total):,.0f} {link.currency} confirmado. Stock actualizado.",
                link_url="/purchases",
                payload={"purchase_id": str(db_purchase.id), "amount": float(link.total)},
            )

    link.uses_count = int(link.uses_count or 0) + 1
    if link.uses_count >= int(link.max_uses or 1):
        link.status = "PAID"
    link.paid_at = now_utc
    tx.status = "APPROVED"
    tx.paid_at = now_utc

    return result_info
