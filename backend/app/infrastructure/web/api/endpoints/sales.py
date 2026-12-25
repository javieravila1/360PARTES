from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from app.core.database import get_db
from app.core.permissions import get_effective_tenant_config, is_user_employee
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user, require_access
from app.infrastructure.database.models.user import User
from app.infrastructure.database.models.sale import Sale, SaleDetail
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.inventory import InventoryMovement, ProductBatch
from app.infrastructure.services.sequence_service import next_document_number
from app.infrastructure.services.notification_service import emit_business_notification
from app.application.dtos.sale import SaleCreate, SaleResponse

from datetime import datetime
from decimal import Decimal as D
from zoneinfo import ZoneInfo
from sqlalchemy import func, cast, String, asc, nulls_last

router = APIRouter()

@router.post("/", response_model=SaleResponse)
async def create_sale(
    sale_in: SaleCreate,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("pos", "sales", "create")),
    db: AsyncSession = Depends(get_db)
):
    try:
        effective = await get_effective_tenant_config(db, current_user, business_id=business_id)
        ops = effective.get("settings") or {}
        loc_cfg = ops.get("localization") or {}
        tax_cfg = ops.get("tax") or {}
        inv_rules = ops.get("inventory_rules") or {}
        notif_cfg = ops.get("notifications") or {}

        tz_name = loc_cfg.get("timezone") or "America/Bogota"
        try:
            tz = ZoneInfo(tz_name)
        except Exception:
            tz = ZoneInfo("America/Bogota")

        # Consecutivo secuencial atómico por sede (reemplaza timestamp fijo)
        invoice_number, _seq_num = await next_document_number(db, business_id, "SALE")

        actual_sale_date = sale_in.sale_date
        if not actual_sale_date:
            actual_sale_date = datetime.now(tz).isoformat()

        is_emp = await is_user_employee(db, current_user, business_id=business_id)
        allow_negative_stock = bool(inv_rules.get("allow_negative_stock", False))
        block_below_cost = bool(inv_rules.get("block_sale_below_cost", False))
        enforce_min_price = bool(inv_rules.get("enforce_min_price", False))
        emp_rules = effective.get("employee_rules") or {}
        max_disc_inv = float(inv_rules.get("max_discount_pct_staff") or 100.0)
        max_disc_emp = float(emp_rules.get("max_discount_pct") if emp_rules.get("max_discount_pct") is not None else 100.0)
        max_disc_staff = min(max_disc_inv, max_disc_emp)

        # Verificar PIN de supervisor si se envía para autorizar descuento superior al tope de empleados
        supervisor_override_ok = False
        if is_emp and sale_in.supervisor_pin:
            from app.core.permissions import resolve_owner_id_for_user
            from app.core.security import verify_password
            from app.infrastructure.database.models.tenant_config import TenantConfig
            oid = await resolve_owner_id_for_user(db, current_user, business_id=business_id)
            if oid:
                tc_row = (await db.execute(select(TenantConfig).where(TenantConfig.owner_id == oid))).scalar_one_or_none()
                pol = getattr(tc_row, "employee_permissions_policy", None) if tc_row else None
                r = pol.get("operational_rules") if isinstance(pol, dict) else None
                pin_h = r.get("supervisor_pin_hash") if isinstance(r, dict) else None
                if pin_h and verify_password(sale_in.supervisor_pin.strip(), pin_h):
                    supervisor_override_ok = True

        lot_strategy = (inv_rules.get("lot_deduction_strategy") or "FIFO").upper()
        default_low_threshold = float(inv_rules.get("default_low_stock_threshold") or 5)

        # Cálculo fiscal y de descuentos parametrizable
        computed_subtotal = D("0")
        computed_line_discount = D("0")
        for detail in sale_in.details:
            qty = D(str(detail.quantity))
            unit_price = D(str(detail.unit_price))
            line_disc = D(str(detail.discount or 0))
            line_gross = qty * unit_price
            if is_emp and not supervisor_override_ok and line_gross > 0 and max_disc_staff < 100:
                pct = float((line_disc / line_gross) * D("100"))
                if pct > max_disc_staff + 0.01:
                    raise HTTPException(
                        status_code=403,
                        detail=f"El descuento por ítem ({pct:.1f}%) supera el máximo permitido para empleados ({max_disc_staff:.1f}%). Requiere PIN de supervisor.",
                    )
            computed_subtotal += line_gross
            computed_line_discount += line_disc

        global_discount = D(str(sale_in.discount or 0))
        total_discount = computed_line_discount + global_discount
        if is_emp and not supervisor_override_ok and computed_subtotal > 0 and max_disc_staff < 100:
            total_pct = float((total_discount / computed_subtotal) * D("100"))
            if total_pct > max_disc_staff + 0.01:
                raise HTTPException(
                    status_code=403,
                    detail=f"El descuento total ({total_pct:.1f}%) supera el máximo permitido ({max_disc_staff:.1f}%). Requiere PIN de supervisor.",
                )

        net_base = max(D("0"), computed_subtotal - total_discount)
        tax_amount = D(str(sale_in.tax or 0))
        final_total = net_base
        if bool(tax_cfg.get("enabled", False)):
            rate = D(str(tax_cfg.get("rate") or 0)) / D("100")
            if rate > 0:
                if bool(tax_cfg.get("included_in_price", True)):
                    tax_amount = (net_base - (net_base / (D("1") + rate))).quantize(D("0.01"))
                    final_total = net_base
                else:
                    tax_amount = (net_base * rate).quantize(D("0.01"))
                    final_total = net_base + tax_amount
        elif tax_amount > 0:
            final_total = net_base + tax_amount

        # 1. Crear Venta
        db_sale = Sale(
            business_id=business_id,
            user_id=current_user.id,
            customer_id=sale_in.customer_id,
            subtotal=float(computed_subtotal),
            discount=float(total_discount),
            tax=float(tax_amount),
            total=float(final_total),
            payment_method=sale_in.payment_method,
            payment_status=sale_in.payment_status,
            notes=sale_in.notes,
            custom_attributes=sale_in.custom_attributes or {},
            sale_date=actual_sale_date,
            invoice_number=invoice_number
        )
        db.add(db_sale)
        await db.flush()

        low_stock_alerts: list[str] = []

        # 2. Detalles, Stock y Movimientos
        for detail in sale_in.details:
            stmt = select(Product).where(Product.id == detail.product_id, Product.business_id == business_id)
            result = await db.execute(stmt)
            product = result.scalar_one_or_none()

            if not product:
                raise HTTPException(status_code=400, detail=f"Product {detail.product_id} not found")

            if product.track_inventory and not allow_negative_stock and product.current_stock < detail.quantity:
                raise HTTPException(status_code=400, detail=f"Stock insuficiente para {product.name}. Disponible: {product.current_stock}")

            qty = D(str(detail.quantity))
            unit_price = D(str(detail.unit_price))
            discount = D(str(detail.discount or 0))
            eff_unit = (qty * unit_price - discount) / qty if qty > 0 else unit_price

            if block_below_cost and product.cost_price and float(eff_unit) < float(product.cost_price):
                raise HTTPException(
                    status_code=400,
                    detail=f"El precio de {product.name} no puede ser inferior al costo ({float(product.cost_price):,.0f})",
                )
            if enforce_min_price and product.min_price and float(eff_unit) < float(product.min_price):
                raise HTTPException(
                    status_code=400,
                    detail=f"El precio de {product.name} no puede ser inferior al precio mínimo ({float(product.min_price):,.0f})",
                )

            db_detail = SaleDetail(
                sale_id=db_sale.id,
                product_id=product.id,
                batch_id=detail.batch_id,
                quantity=qty,
                unit_price=unit_price,
                discount=discount,
                total=(qty * unit_price) - discount
            )
            db.add(db_detail)

            if detail.batch_id:
                batch_stmt = select(ProductBatch).where(ProductBatch.id == detail.batch_id, ProductBatch.business_id == business_id)
                batch_res = await db.execute(batch_stmt)
                batch = batch_res.scalar_one_or_none()
                if not batch:
                    raise HTTPException(status_code=400, detail=f"Batch {detail.batch_id} not found")
                batch.current_stock = max(0.0, float(batch.current_stock) - float(qty))
            else:
                order_clause = (
                    [nulls_last(asc(ProductBatch.expiration_date)), asc(ProductBatch.created_at)]
                    if lot_strategy == "FEFO"
                    else [asc(ProductBatch.created_at)]
                )
                batches_stmt = (
                    select(ProductBatch)
                    .where(
                        ProductBatch.product_id == product.id,
                        ProductBatch.business_id == business_id,
                        ProductBatch.current_stock > 0,
                    )
                    .order_by(*order_clause)
                )
                batches_res = await db.execute(batches_stmt)
                remaining_to_deduct = float(qty)
                for b in batches_res.scalars().all():
                    if remaining_to_deduct <= 0:
                        break
                    b_stock = float(b.current_stock or 0)
                    deduct = min(b_stock, remaining_to_deduct)
                    b.current_stock = b_stock - deduct
                    remaining_to_deduct -= deduct

            if product.track_inventory:
                previous_stock = product.current_stock
                product.current_stock = product.current_stock - qty
                threshold = float(product.min_stock) if float(product.min_stock or 0) > 0 else default_low_threshold
                if float(product.current_stock) <= threshold:
                    low_stock_alerts.append(f"{product.name} ({float(product.current_stock):g} uds)")

                movement = InventoryMovement(
                    business_id=business_id,
                    product_id=product.id,
                    user_id=current_user.id,
                    movement_type="SALIDA_VENTA",
                    quantity=qty,
                    previous_stock=previous_stock,
                    new_stock=product.current_stock,
                    reference_id=str(db_sale.id)
                )
                db.add(movement)

        # 3. Alertas automáticas configurables (stock crítico y venta destacada)
        if low_stock_alerts and bool(notif_cfg.get("low_stock_alert", True)):
            await emit_business_notification(
                db,
                business_id=business_id,
                category="STOCK",
                severity="warning",
                title="Alerta de stock crítico",
                message=f"Tras la venta {invoice_number} quedaron en stock bajo: {', '.join(low_stock_alerts[:4])}",
                link_url="/products",
                payload={"sale_id": str(db_sale.id), "invoice_number": invoice_number},
            )
        large_threshold = notif_cfg.get("large_sale_alert_amount")
        if large_threshold and float(final_total) >= float(large_threshold):
            await emit_business_notification(
                db,
                business_id=business_id,
                category="SALE",
                severity="success",
                title=f"Venta destacada {invoice_number}",
                message=f"Se registró una venta por {float(final_total):,.0f} ({sale_in.payment_method}).",
                link_url="/sales",
                payload={"sale_id": str(db_sale.id), "total": float(final_total)},
            )

        # Actualizar uso de cupón promocional y puntos de fidelización del cliente
        try:
            from app.core.promotions_engine import calculate_loyalty_earned
            from app.infrastructure.database.models.contacts import Customer
            from app.infrastructure.database.models.promotions import Coupon

            if sale_in.coupon_code and sale_in.coupon_code.strip():
                c_obj = (
                    await db.execute(
                        select(Coupon).where(
                            Coupon.business_id == business_id,
                            Coupon.code == sale_in.coupon_code.strip().upper(),
                        )
                    )
                ).scalar_one_or_none()
                if c_obj:
                    c_obj.uses_count = int(c_obj.uses_count or 0) + 1

            if sale_in.customer_id:
                cust_obj = (
                    await db.execute(
                        select(Customer).where(
                            Customer.id == sale_in.customer_id,
                            Customer.business_id == business_id,
                        )
                    )
                ).scalar_one_or_none()
                if cust_obj:
                    loyalty_cfg = op_settings.get("loyalty") or {}
                    cur_pts = int(cust_obj.loyalty_points or 0)
                    redeemed = min(cur_pts, max(0, int(sale_in.redeem_points or 0)))
                    earned = calculate_loyalty_earned(float(final_total), loyalty_cfg)
                    cust_obj.loyalty_points = max(0, cur_pts - redeemed + earned)
        except Exception:
            pass

        await db.commit()
        await db.refresh(db_sale)

        # Disparar webhooks salientes (sale.created) de forma segura sin bloquear
        try:
            from app.core.webhooks_engine import dispatch_tenant_webhooks

            await dispatch_tenant_webhooks(
                db,
                owner_id=current_user.owner_id or current_user.id,
                business_id=business_id,
                event_name="sale.created",
                payload={
                    "sale_id": str(db_sale.id),
                    "invoice_number": invoice_number,
                    "subtotal": float(db_sale.subtotal or 0),
                    "discount": float(db_sale.discount or 0),
                    "total": float(db_sale.total or 0),
                    "payment_method": db_sale.payment_method,
                },
            )
            await db.commit()
        except Exception:
            pass

        # Emisión automática de Factura Electrónica (DIAN Directo o Factus) si está habilitada
        try:
            from app.infrastructure.services.fiscal.service import maybe_auto_emit_for_sale

            await maybe_auto_emit_for_sale(db, business_id, db_sale.id)
        except Exception:
            pass

        return db_sale
    except Exception as e:
        await db.rollback()
        raise e

from sqlalchemy.orm import selectinload

@router.get("/", response_model=List[dict])
async def read_sales(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _perm: User = Depends(require_access("pos", "sales", "view")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Sale).options(
        selectinload(Sale.details).selectinload(SaleDetail.product)
    ).where(Sale.business_id == business_id).order_by(
        func.coalesce(Sale.sale_date, cast(Sale.created_at, String)).desc()
    )
    result = await db.execute(stmt)
    sales = result.scalars().all()
    
    # Return as dict to easily serialize relationships without complex Pydantic config
    out = []
    for s in sales:
        s_dict = {
            "id": str(s.id),
            "invoice_number": s.invoice_number,
            "created_at": s.created_at,
            "sale_date": s.sale_date,
            "subtotal": float(s.subtotal or s.total or 0),
            "discount": float(s.discount or 0),
            "tax": float(s.tax or 0),
            "total": float(s.total),
            "payment_method": s.payment_method,
            "payment_status": s.payment_status,
            "details": []
        }
        for d in s.details:
            s_dict["details"].append({
                "id": str(d.id),
                "product_name": d.product.name if d.product else "Producto Eliminado",
                "quantity": float(d.quantity),
                "unit_price": float(d.unit_price),
                "total": float(d.total)
            })
        out.append(s_dict)
    
    return out

from pydantic import BaseModel

class ReturnItem(BaseModel):
    sale_detail_id: uuid.UUID
    quantity: float

class ReturnRequest(BaseModel):
    items: List[ReturnItem]
    notes: str = ""

@router.post("/{sale_id}/return", status_code=status.HTTP_200_OK)
async def process_return(
    sale_id: uuid.UUID,
    return_req: ReturnRequest,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("returns", "sales", "return")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Sale).where(Sale.id == sale_id, Sale.business_id == business_id)
    sale = (await db.execute(stmt)).scalar_one_or_none()
    if not sale:
        raise HTTPException(status_code=404, detail="Sale not found")
        
    for ret_item in return_req.items:
        detail_stmt = select(SaleDetail).where(SaleDetail.id == ret_item.sale_detail_id, SaleDetail.sale_id == sale_id)
        detail = (await db.execute(detail_stmt)).scalar_one_or_none()
        
        if not detail:
            continue
            
        if ret_item.quantity <= 0 or ret_item.quantity > float(detail.quantity):
            raise HTTPException(status_code=400, detail="Invalid return quantity")
            
        # Reducir de la venta
        detail.quantity = float(detail.quantity) - ret_item.quantity
        amount_to_reduce = ret_item.quantity * float(detail.unit_price)
        detail.total = float(detail.total) - amount_to_reduce
        
        # Reducir del total de la factura
        sale.total = float(sale.total) - amount_to_reduce
        sale.subtotal = float(sale.subtotal) - amount_to_reduce
        
        # Restaurar stock
        if detail.product_id:
            prod_stmt = select(Product).where(Product.id == detail.product_id)
            product = (await db.execute(prod_stmt)).scalar_one_or_none()
            
            if product:
                previous_stock = product.current_stock
                product.current_stock = float(product.current_stock) + ret_item.quantity
                
                if detail.batch_id:
                    batch_stmt = select(ProductBatch).where(ProductBatch.id == detail.batch_id)
                    batch = (await db.execute(batch_stmt)).scalar_one_or_none()
                    if batch:
                        batch.current_stock = float(batch.current_stock) + ret_item.quantity
                
                # Movimiento de inventario
                mov = InventoryMovement(
                    business_id=business_id,
                    product_id=product.id,
                    user_id=current_user.id,
                    movement_type="DEVOLUCION_VENTA",
                    quantity=ret_item.quantity,
                    previous_stock=previous_stock,
                    new_stock=product.current_stock,
                    reference_id=str(sale.id)
                )
                db.add(mov)

    sale.notes = (sale.notes or "") + f" | DEVOLUCIÓN: {return_req.notes}"
    if float(sale.total) <= 0:
        sale.payment_status = "REFUNDED"
    
    await db.commit()
    return {"status": "ok"}


@router.delete("/{sale_id}", status_code=status.HTTP_200_OK)
async def delete_sale(
    sale_id: uuid.UUID,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(get_current_user),
    _perm: User = Depends(require_access("pos", "sales", "delete")),
    db: AsyncSession = Depends(get_db)
):
    stmt = (
        select(Sale)
        .options(selectinload(Sale.details))
        .where(Sale.id == sale_id, Sale.business_id == business_id)
    )
    sale = (await db.execute(stmt)).scalar_one_or_none()
    if not sale:
        raise HTTPException(status_code=404, detail="Venta no encontrada")

    # Restaurar el stock de los productos vendidos
    for detail in sale.details:
        if detail.product_id and float(detail.quantity) > 0:
            prod_stmt = select(Product).where(Product.id == detail.product_id, Product.business_id == business_id)
            product = (await db.execute(prod_stmt)).scalar_one_or_none()
            if product:
                previous_stock = product.current_stock
                product.current_stock = float(product.current_stock) + float(detail.quantity)

                if detail.batch_id:
                    batch_stmt = select(ProductBatch).where(ProductBatch.id == detail.batch_id, ProductBatch.business_id == business_id)
                    batch = (await db.execute(batch_stmt)).scalar_one_or_none()
                    if batch:
                        batch.current_stock = float(batch.current_stock) + float(detail.quantity)

                mov = InventoryMovement(
                    business_id=business_id,
                    product_id=product.id,
                    user_id=current_user.id,
                    movement_type="ANULACION_VENTA",
                    quantity=float(detail.quantity),
                    previous_stock=previous_stock,
                    new_stock=product.current_stock,
                    reason="Venta eliminada / anulada por error",
                    reference_id=str(sale.id)
                )
                db.add(mov)

    sale_total = float(sale.total or 0)
    sale_doc = sale.invoice_number or str(sale.id)[:8].upper()

    await db.delete(sale)

    # Automatización: notificar al dueño si se anula/elimina una venta
    try:
        from app.infrastructure.database.models.saas_platform import Notification

        eff_cfg = await get_effective_tenant_config(db, current_user, business_id=business_id)
        auto_cfg = (eff_cfg.get("settings") or {}).get("automations") or {}
        if auto_cfg.get("sale_void_alert_enabled", True):
            owner_target = current_user.owner_id or current_user.id
            db.add(
                Notification(
                    user_id=owner_target,
                    business_id=business_id,
                    category="SALE_VOID",
                    severity="warning",
                    title=f"Venta anulada ({sale_doc})",
                    message=f"{current_user.first_name or current_user.email} anuló una venta por ${sale_total:,.0f}.",
                )
            )
    except Exception:
        pass

    await db.commit()
    return {"status": "ok", "message": "Venta eliminada y stock restaurado"}

