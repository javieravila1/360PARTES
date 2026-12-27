from datetime import datetime, timedelta, timezone
from typing import Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
import html as _html
from app.core.email import render_premium_email_shell, send_branded_html_email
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
    logo_url = branding.get("logo_url")

    methods_html = "".join(
        f"<tr><td style='padding:8px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#334155;'>{_html.escape(str(k))}</td>"
        f"<td style='padding:8px 0;border-bottom:1px solid #E2E8F0;text-align:right;font-size:13px;font-weight:700;color:#0F172A;font-family:Consolas,monospace;'>${v:,.0f}</td></tr>"
        for k, v in summary["by_payment_method"].items()
    ) or "<tr><td colspan='2' style='padding:8px 0;color:#64748B;font-size:13px;'>Sin ventas registradas hoy</td></tr>"

    body_html = f"""
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:18px;">
        <tr>
          <td width="50%" style="padding:0 6px 12px 0;">
            <div style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;padding:14px 16px;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#64748B;">Ventas del día</div>
              <div style="font-family:Consolas,monospace;font-size:22px;font-weight:800;color:#0F172A;margin-top:4px;">{summary['sales_count']}</div>
            </div>
          </td>
          <td width="50%" style="padding:0 0 12px 6px;">
            <div style="background-color:#ECFDF5;border:1px solid #A7F3D0;border-radius:14px;padding:14px 16px;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#047857;">Total vendido</div>
              <div style="font-family:Consolas,monospace;font-size:22px;font-weight:800;color:#059669;margin-top:4px;">${summary['total_sales']:,.0f}</div>
            </div>
          </td>
        </tr>
        <tr>
          <td width="50%" style="padding:0 6px 0 0;">
            <div style="background-color:#FFFBEB;border:1px solid #FDE68A;border-radius:14px;padding:14px 16px;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#B45309;">Gastos</div>
              <div style="font-family:Consolas,monospace;font-size:22px;font-weight:800;color:#D97706;margin-top:4px;">${summary['total_expenses']:,.0f}</div>
            </div>
          </td>
          <td width="50%" style="padding:0 0 0 6px;">
            <div style="background-color:#F4F8FF;border:1px solid #BFDBFE;border-radius:14px;padding:14px 16px;">
              <div style="font-size:10.5px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:{_html.escape(primary)};">Balance neto</div>
              <div style="font-family:Consolas,monospace;font-size:22px;font-weight:800;color:{_html.escape(primary)};margin-top:4px;">${summary['net_balance']:,.0f}</div>
            </div>
          </td>
        </tr>
      </table>

      <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#64748B;margin:16px 0 8px;">
        Desglose por método de pago
      </div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:18px;">
        {methods_html}
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:13px 16px;font-size:13px;color:#334155;">
            <strong style="color:#0F172A;">Alertas operativas:</strong>
            {summary['low_stock_count']} producto(s) en stock crítico · Cartera pendiente:
            <strong style="color:#0F172A;">${summary['pending_debts_total']:,.0f}</strong>
          </td>
        </tr>
      </table>
    """

    html = render_premium_email_shell(
        badge="Cierre Diario",
        title=f"Cierre Diario · {summary['business_name']}",
        subtitle=f"Resumen financiero y operativo correspondiente al {summary['date']}.",
        preheader=f"Cierre diario {summary['business_name']}: ${summary['total_sales']:,.0f} en ventas · Balance ${summary['net_balance']:,.0f}",
        body_html=body_html,
        brand_name=brand_name,
        primary_color=primary,
        logo_url=logo_url,
    )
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
