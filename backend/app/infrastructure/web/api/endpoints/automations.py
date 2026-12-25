from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.email import send_branded_html_email
from app.core.permissions import get_effective_tenant_config
from app.infrastructure.database.models.business import Business
from app.infrastructure.database.models.debt import Debt
from app.infrastructure.database.models.expense import Expense
from app.infrastructure.database.models.product import Product
from app.infrastructure.database.models.saas_platform import Notification
from app.infrastructure.database.models.sale import Sale
from app.infrastructure.database.models.tenant_config import TenantConfig
from app.infrastructure.database.models.user import User
from app.infrastructure.web.api.deps import get_current_business_id, get_current_user, require_owner_or_admin

router = APIRouter()


async def _compute_daily_closing(
    db: AsyncSession,
    business_id: uuid.UUID,
    tz_offset_hours: int = -5,
) -> dict:
    tz_local = timezone(timedelta(hours=tz_offset_hours))
    now_local = datetime.now(tz_local)
    start_local = now_local.replace(hour=0, minute=0, second=0, microsecond=0)
    start_utc = start_local.astimezone(timezone.utc)

    biz = (await db.execute(select(Business).where(Business.id == business_id))).scalar_one_or_none()
    biz_name = biz.name if biz else "Sede Activa"

    sales = (
        await db.execute(
            select(Sale).where(
                Sale.business_id == business_id,
                Sale.created_at >= start_utc,
            )
        )
    ).scalars().all()

    expenses = (
        await db.execute(
            select(Expense).where(
                Expense.business_id == business_id,
                Expense.created_at >= start_utc,
            )
        )
    ).scalars().all()

    products = (
        await db.execute(
            select(Product).where(
                Product.business_id == business_id,
                Product.is_active == True,
                Product.track_inventory == True,
            )
        )
    ).scalars().all()

    low_stock_items = [
        {
            "id": str(p.id),
            "name": p.name,
            "sku": p.sku,
            "stock": float(p.current_stock or 0),
            "min_stock": float(p.min_stock or 0),
        }
        for p in products
        if float(p.current_stock or 0) <= max(float(p.min_stock or 0), 1.0)
    ]

    debts = (
        await db.execute(
            select(Debt).where(
                Debt.business_id == business_id,
                Debt.status != "PAID",
            )
        )
    ).scalars().all()

    total_sales = sum(float(s.total or 0) for s in sales)
    total_discounts = sum(float(s.discount or 0) for s in sales)
    by_method: dict[str, float] = {}
    for s in sales:
        m = (s.payment_method or "OTRO").upper()
        by_method[m] = round(by_method.get(m, 0.0) + float(s.total or 0), 2)

    total_expenses = sum(float(e.amount or 0) for e in expenses)
    net_balance = round(total_sales - total_expenses, 2)
    pending_debts_total = round(
        sum(max(0.0, float(d.balance if d.balance is not None else float(d.total_amount or 0) - float(d.paid_amount or 0))) for d in debts),
        2,
    )

    date_str = now_local.strftime("%Y-%m-%d")
    methods_lines = "\n".join(f"• {k}: ${v:,.0f}" for k, v in by_method.items()) or "• Sin ventas registradas hoy"
    whatsapp_text = (
        f"📊 *Cierre Diario — {biz_name}* ({date_str})\n"
        f"• Ventas realizadas: {len(sales)}\n"
        f"• Total vendido: ${total_sales:,.0f}\n"
        f"• Descuentos otorgados: ${total_discounts:,.0f}\n"
        f"• Gastos del día: ${total_expenses:,.0f}\n"
        f"• Balance neto del día: ${net_balance:,.0f}\n"
        f"\n*Desglose por método:*\n{methods_lines}\n"
        f"\n• Productos en stock crítico: {len(low_stock_items)}\n"
        f"• Cartera pendiente por cobrar: ${pending_debts_total:,.0f}"
    )

    return {
        "date": date_str,
        "business_name": biz_name,
        "sales_count": len(sales),
        "total_sales": round(total_sales, 2),
        "total_discounts": round(total_discounts, 2),
        "total_expenses": round(total_expenses, 2),
        "net_balance": net_balance,
        "by_payment_method": by_method,
        "low_stock_count": len(low_stock_items),
        "low_stock_preview": low_stock_items[:10],
        "pending_debts_count": len(debts),
        "pending_debts_total": pending_debts_total,
        "whatsapp_summary": whatsapp_text,
    }


@router.get("/daily-summary")
async def get_daily_summary(
    business_id: uuid.UUID = Depends(get_current_business_id),
    _user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Resumen en vivo del cierre diario operativo para la sede activa."""
    return await _compute_daily_closing(db, business_id)


class SendDailySummaryPayload(BaseModel):
    to_email: Optional[str] = None


@router.post("/send-daily-summary")
async def send_daily_summary_email(
    payload: SendDailySummaryPayload,
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Envía por correo corporativo el reporte de cierre diario de la sede activa."""
    summary = await _compute_daily_closing(db, business_id)
    eff = await get_effective_tenant_config(db, current_user, business_id=business_id)
    cfg = (
        await db.execute(select(TenantConfig).where(TenantConfig.owner_id == current_user.id))
    ).scalar_one_or_none()

    auto_cfg = (eff.get("settings") or {}).get("automations") or {}
    target_email = (
        (payload.to_email or "").strip()
        or str(auto_cfg.get("daily_closing_email") or "").strip()
        or current_user.email
    )
    if not target_email or "@" not in target_email:
        raise HTTPException(status_code=400, detail="Configura un correo destinatario válido.")

    branding = eff.get("branding") or {}
    brand_name = branding.get("brand_name") or "360PARTES"
    primary = branding.get("primary_color") or "#0F4C81"

    methods_html = "".join(
        f"<tr><td style='padding:6px 0;border-bottom:1px solid #e2e8f0;'>{k}</td>"
        f"<td style='padding:6px 0;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;'>${v:,.0f}</td></tr>"
        for k, v in summary["by_payment_method"].items()
    ) or "<tr><td colspan='2' style='padding:6px 0;color:#64748b;'>Sin ventas hoy</td></tr>"

    html = f"""
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:580px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
      <div style="background:{primary};color:#ffffff;padding:20px 24px;">
        <div style="font-size:12px;opacity:0.85;">{brand_name} · Reporte Automático</div>
        <h2 style="margin:4px 0 0;font-size:20px;">Cierre Diario — {summary['business_name']}</h2>
        <div style="font-size:12px;opacity:0.9;margin-top:4px;">Fecha: {summary['date']}</div>
      </div>
      <div style="padding:22px 24px;color:#0f172a;font-size:14px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
          <tr><td style="padding:6px 0;">Ventas realizadas</td><td style="text-align:right;font-weight:700;">{summary['sales_count']}</td></tr>
          <tr><td style="padding:6px 0;">Total vendido</td><td style="text-align:right;font-weight:700;color:#059669;">${summary['total_sales']:,.0f}</td></tr>
          <tr><td style="padding:6px 0;">Gastos registrados</td><td style="text-align:right;font-weight:700;color:#d97706;">${summary['total_expenses']:,.0f}</td></tr>
          <tr><td style="padding:8px 0;border-top:2px solid #0f172a;font-weight:800;">Balance neto del día</td><td style="padding:8px 0;border-top:2px solid #0f172a;text-align:right;font-weight:800;color:{primary};">${summary['net_balance']:,.0f}</td></tr>
        </table>
        <h4 style="margin:14px 0 6px;font-size:12px;text-transform:uppercase;color:#64748b;">Desglose por método de pago</h4>
        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">{methods_html}</table>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;font-size:13px;">
          <strong>Alertas operativas:</strong> {summary['low_stock_count']} producto(s) en stock crítico · Cartera pendiente: <strong>${summary['pending_debts_total']:,.0f}</strong>
        </div>
      </div>
    </div>
    """
    try:
        res = await send_branded_html_email(
            to_email=target_email,
            subject=f"{brand_name} · Cierre Diario {summary['business_name']} ({summary['date']})",
            html_content=html,
            plain_text=summary["whatsapp_summary"],
            brand_name=brand_name,
            tenant_smtp_config=cfg.smtp_config if cfg else None,
            raise_on_error=True,
        )
        return {"ok": True, "sent_to": target_email, "is_custom_smtp": res.get("is_custom_smtp", False)}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/run-checks")
async def run_automation_checks(
    business_id: uuid.UUID = Depends(get_current_business_id),
    current_user: User = Depends(require_owner_or_admin),
    db: AsyncSession = Depends(get_db),
):
    """Evalúa reglas activas de stock crítico y cartera pendiente y genera notificaciones automáticas."""
    summary = await _compute_daily_closing(db, business_id)
    created = 0
    if summary["low_stock_count"] > 0:
        names = ", ".join(x["name"] for x in summary["low_stock_preview"][:4])
        db.add(
            Notification(
                user_id=current_user.id,
                business_id=business_id,
                category="LOW_STOCK",
                severity="warning",
                title=f"Automatización: {summary['low_stock_count']} producto(s) en stock crítico",
                message=f"Sede {summary['business_name']}: revisa {names}.",
            )
        )
        created += 1

    if summary["pending_debts_count"] > 0:
        db.add(
            Notification(
                user_id=current_user.id,
                business_id=business_id,
                category="DEBT_DUE",
                severity="info",
                title=f"Automatización: {summary['pending_debts_count']} cuenta(s) por cobrar pendientes",
                message=f"Saldo acumulado por cobrar en {summary['business_name']}: ${summary['pending_debts_total']:,.0f}.",
            )
        )
        created += 1

    if created > 0:
        await db.commit()

    return {
        "ok": True,
        "notifications_created": created,
        "low_stock_count": summary["low_stock_count"],
        "pending_debts_count": summary["pending_debts_count"],
    }
