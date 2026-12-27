from __future__ import annotations

from datetime import datetime, timezone
from email.message import EmailMessage
import html as _html
import os
import re
from typing import Any, Optional

import aiosmtplib

from app.core.secrets import decrypt_secret

DEFAULT_PLATFORM_LOGO = "https://360partes.cloud/logo.png"
DEFAULT_PRIMARY_COLOR = "#1D4ED8"


def _safe_hex_color(color: Optional[str], fallback: str = DEFAULT_PRIMARY_COLOR) -> str:
    raw = (color or "").strip()
    if re.match(r"^#[0-9a-fA-F]{6}$", raw):
        return raw
    return fallback


def _safe_http_url(url: Optional[str], fallback: str = "") -> str:
    raw = (url or "").strip()
    if raw.lower().startswith(("https://", "http://")):
        return _html.escape(raw, quote=True)
    return fallback


def render_premium_email_shell(
    *,
    badge: str,
    title: str,
    subtitle: str,
    body_html: str,
    preheader: str = "",
    brand_name: str = "360PARTES",
    primary_color: Optional[str] = None,
    logo_url: Optional[str] = None,
    cta_label: Optional[str] = None,
    cta_url: Optional[str] = None,
    footer_note: Optional[str] = None,
    support_whatsapp: Optional[str] = None,
) -> str:
    """
    Plantilla maestra responsive (table-based, 100% inline styles) compatible con
    Gmail, Outlook, Apple Mail y móvil. Mantiene estética corporativa de 360PARTES
    y adapta logo + color primario de cada dueño automáticamente.
    """
    safe_brand = _html.escape((brand_name or "360PARTES").strip())
    safe_badge = _html.escape((badge or "NOTIFICACIÓN").strip().upper())
    safe_title = _html.escape((title or "").strip())
    safe_subtitle = _html.escape((subtitle or "").strip())
    safe_preheader = _html.escape((preheader or subtitle or title).strip())
    safe_color = _safe_hex_color(primary_color)
    safe_logo = _safe_http_url(logo_url) or DEFAULT_PLATFORM_LOGO
    year = datetime.now(timezone.utc).year

    cta_block = ""
    safe_cta_url = _safe_http_url(cta_url)
    if cta_label and safe_cta_url:
        safe_cta_label = _html.escape(cta_label)
        cta_block = f"""
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px;">
          <tr>
            <td align="center">
              <a href="{safe_cta_url}" target="_blank" style="display:inline-block;background-color:{safe_color};color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;line-height:1;padding:15px 32px;border-radius:999px;letter-spacing:0.01em;">
                {safe_cta_label}
              </a>
            </td>
          </tr>
        </table>"""

    wa_block = ""
    if support_whatsapp:
        wa_digits = "".join(ch for ch in str(support_whatsapp) if ch.isdigit())
        if wa_digits:
            wa_href = f"https://wa.me/{wa_digits}?text=Hola%2C%20necesito%20soporte%20con%20mi%20cuenta%20en%20360PARTES."
            wa_block = (
                f' · <a href="{wa_href}" target="_blank" '
                f'style="color:{safe_color};text-decoration:none;font-weight:600;">Soporte WhatsApp</a>'
            )

    extra_footer = ""
    if footer_note and footer_note.strip():
        extra_footer = (
            f'<p style="margin:0 0 8px;font-size:12px;line-height:1.5;color:#64748B;">'
            f"{_html.escape(footer_note.strip())}</p>"
        )

    return f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <title>{safe_brand} · {safe_title}</title>
</head>
<body style="margin:0;padding:0;background-color:#EEF3FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;-webkit-font-smoothing:antialiased;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">{safe_preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EEF3FA;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #D8E3F2;box-shadow:0 16px 40px rgba(11,31,58,0.10);">
          <!-- Barra superior de acento de marca -->
          <tr>
            <td style="height:4px;background-color:{safe_color};font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Cabecera oscura editorial -->
          <tr>
            <td style="background-color:#0B1220;padding:28px 32px 26px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" style="padding-bottom:18px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td valign="middle" style="padding-right:10px;">
                          <img src="{safe_logo}" alt="{safe_brand}" width="34" height="34" style="display:block;width:34px;height:34px;border-radius:9px;object-fit:contain;background-color:#131E33;padding:3px;" />
                        </td>
                        <td valign="middle">
                          <span style="font-size:15px;font-weight:700;color:#FFFFFF;letter-spacing:-0.01em;">{safe_brand}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle" style="padding-bottom:18px;">
                    <span style="display:inline-block;padding:4px 11px;border-radius:999px;background-color:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.16);color:#93C5FD;font-size:10px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">
                      {safe_badge}
                    </span>
                  </td>
                </tr>
              </table>

              <h1 style="margin:0 0 6px;font-size:23px;line-height:1.25;font-weight:700;color:#FFFFFF;letter-spacing:-0.02em;">
                {safe_title}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.55;color:#94A3B8;">
                {safe_subtitle}
              </p>
            </td>
          </tr>

          <!-- Cuerpo principal -->
          <tr>
            <td style="padding:28px 32px 24px;background-color:#FFFFFF;font-size:14px;line-height:1.6;color:#1E293B;">
              {body_html}
              {cta_block}
            </td>
          </tr>

          <!-- Pie corporativo -->
          <tr>
            <td style="padding:20px 32px;background-color:#F8FAFC;border-top:1px solid #E2E8F0;text-align:center;">
              {extra_footer}
              <p style="margin:0 0 4px;font-size:11.5px;line-height:1.5;color:#64748B;">
                &copy; {year} <strong style="color:#334155;">{safe_brand}</strong> · Cloud ERP{wa_block}
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                Mensaje automático generado por la plataforma 360PARTES. No respondas directamente a este correo.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>"""


def _resolve_smtp_settings(
    brand_name: str = "360PARTES",
    tenant_smtp_config: Optional[dict[str, Any]] = None,
) -> dict[str, Any]:
    """
    Resuelve credenciales SMTP: si el dueño habilitó SMTP corporativo propio
    con host/usuario/contraseña cifrada, usa ese servidor; de lo contrario usa
    el SMTP global de la plataforma.
    """
    if isinstance(tenant_smtp_config, dict) and tenant_smtp_config.get("enabled"):
        host = str(tenant_smtp_config.get("host") or "").strip()
        user = str(tenant_smtp_config.get("username") or "").strip()
        enc_pwd = tenant_smtp_config.get("password_encrypted")
        pwd = decrypt_secret(enc_pwd) if enc_pwd else ""
        if host and user and pwd:
            port = int(tenant_smtp_config.get("port") or 465)
            from_email = str(tenant_smtp_config.get("from_email") or user).strip()
            from_name = str(tenant_smtp_config.get("from_name") or brand_name or "360PARTES").strip()
            return {
                "host": host,
                "port": port,
                "user": user,
                "password": pwd,
                "from_header": f"{from_name} <{from_email}>",
                "use_tls": bool(tenant_smtp_config.get("use_tls", port == 465)),
                "is_custom": True,
            }

    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    default_from = os.getenv("SMTP_FROM", f"{brand_name} <noreply@360partes.cloud>")
    smtp_from = default_from.replace("360PARTES", brand_name) if brand_name else default_from
    return {
        "host": smtp_host,
        "port": smtp_port,
        "user": smtp_user,
        "password": smtp_password,
        "from_header": smtp_from,
        "use_tls": smtp_port == 465,
        "is_custom": False,
    }


async def send_branded_html_email(
    to_email: str,
    subject: str,
    html_content: str,
    plain_text: str,
    brand_name: str = "360PARTES",
    tenant_smtp_config: Optional[dict[str, Any]] = None,
    raise_on_error: bool = False,
) -> dict[str, Any]:
    cfg = _resolve_smtp_settings(brand_name=brand_name, tenant_smtp_config=tenant_smtp_config)
    if not cfg["user"] or not cfg["password"]:
        msg_warn = f"SMTP no configurado para enviar a {to_email}"
        print(f"⚠️ AVISO: {msg_warn}")
        if raise_on_error:
            raise RuntimeError("No hay servidor SMTP configurado (ni propio ni de plataforma).")
        return {"sent": False, "is_custom_smtp": cfg["is_custom"], "detail": msg_warn}

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = cfg["from_header"]
    msg["To"] = to_email
    msg.set_content(plain_text)
    msg.add_alternative(html_content, subtype="html")

    try:
        if cfg["port"] == 465 or (cfg["use_tls"] and cfg["port"] != 587):
            await aiosmtplib.send(
                msg,
                hostname=cfg["host"],
                port=cfg["port"],
                username=cfg["user"],
                password=cfg["password"],
                use_tls=True,
                timeout=15,
            )
        else:
            await aiosmtplib.send(
                msg,
                hostname=cfg["host"],
                port=cfg["port"],
                username=cfg["user"],
                password=cfg["password"],
                start_tls=True,
                timeout=15,
            )
        print(f"✅ Correo enviado exitosamente a {to_email} (custom_smtp={cfg['is_custom']})")
        return {"sent": True, "is_custom_smtp": cfg["is_custom"], "from": cfg["from_header"]}
    except Exception as e:
        print(f"❌ Error enviando correo: {e}")
        if raise_on_error:
            raise RuntimeError(f"Error SMTP ({cfg['host']}:{cfg['port']}): {e}") from e
        return {"sent": False, "is_custom_smtp": cfg["is_custom"], "detail": str(e)}


async def send_reset_pin_email(
    to_email: str,
    pin: str,
    user_name: str = "Usuario",
    brand_name: str = "360PARTES",
    primary_color: str = "#1D4ED8",
    logo_url: str | None = None,
    footer_text: str | None = None,
    tenant_smtp_config: Optional[dict[str, Any]] = None,
):
    safe_user = _html.escape(user_name or "Usuario")
    safe_pin = _html.escape(str(pin or ""))
    safe_color = _safe_hex_color(primary_color)

    body_html = f"""
      <p style="margin:0 0 16px;">Hola <strong style="color:#0B1F3A;">{safe_user}</strong>,</p>
      <p style="margin:0 0 20px;color:#475569;">
        Recibimos una solicitud para restablecer la contraseña de tu cuenta. Ingresa el siguiente código de verificación de 6 dígitos en la pantalla de recuperación:
      </p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 22px;">
        <tr>
          <td align="center" style="background-color:#F4F8FF;border:1px solid #C8DBFA;border-radius:16px;padding:22px 16px;">
            <div style="font-size:10.5px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#64748B;margin-bottom:8px;">
              PIN DE SEGURIDAD
            </div>
            <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:34px;font-weight:800;letter-spacing:10px;color:{safe_color};line-height:1.1;">
              {safe_pin}
            </div>
            <div style="font-size:12px;color:#64748B;margin-top:10px;">
              Válido durante <strong>15 minutos</strong> · Uso único
            </div>
          </td>
        </tr>
      </table>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="background-color:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:12px 16px;font-size:12.5px;line-height:1.5;color:#92400E;">
            <strong>¿No solicitaste este cambio?</strong> Puedes ignorar este correo con tranquilidad; tu contraseña actual seguirá protegida.
          </td>
        </tr>
      </table>
    """

    html_content = render_premium_email_shell(
        badge="Seguridad",
        title="Recuperación de contraseña",
        subtitle="Verifica tu identidad con el PIN de un solo uso.",
        preheader=f"Tu PIN de recuperación de contraseña es {pin} (válido por 15 minutos).",
        body_html=body_html,
        brand_name=brand_name,
        primary_color=safe_color,
        logo_url=logo_url,
        footer_note=footer_text,
    )

    await send_branded_html_email(
        to_email=to_email,
        subject=f"{brand_name} · Tu PIN de recuperación ({pin})",
        html_content=html_content,
        plain_text=f"Hola {user_name}, tu PIN de recuperación de contraseña en {brand_name} es: {pin}. Válido por 15 minutos.",
        brand_name=brand_name,
        tenant_smtp_config=tenant_smtp_config,
        raise_on_error=False,
    )


async def send_welcome_credentials_email(
    *,
    to_email: str,
    owner_name: str,
    brand_name: str,
    plan_name: str,
    access_url: str,
    temporary_password: str,
    plan_status_label: str,
    expires_label: str,
    support_whatsapp: str = "573103690094",
    primary_color: str = "#1D4ED8",
    logo_url: Optional[str] = None,
) -> dict[str, Any]:
    """Envía correo corporativo HTML con credenciales de acceso inicial tras pago aprobado."""
    safe_name = _html.escape(owner_name or "Propietario")
    safe_brand = _html.escape(brand_name or "Tu Negocio")
    safe_plan = _html.escape(plan_name or "Plan 360PARTES")
    safe_email = _html.escape(to_email)
    safe_pwd = _html.escape(temporary_password)
    safe_url = _safe_http_url(access_url, "https://360partes.cloud/login")
    safe_status = _html.escape(plan_status_label)
    safe_expires = _html.escape(expires_label)
    safe_color = _safe_hex_color(primary_color)

    body_html = f"""
      <p style="margin:0 0 14px;">Hola <strong style="color:#0B1F3A;">{safe_name}</strong>,</p>
      <p style="margin:0 0 20px;color:#475569;">
        ¡Gracias por suscribirte! Tu espacio privado para <strong style="color:#0B1F3A;">{safe_brand}</strong> ya fue aprovisionado y está listo para operar.
      </p>

      <!-- Tarjeta de Suscripción -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:16px;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:14px;">
        <tr>
          <td style="padding:16px 20px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-size:10.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#64748B;padding-bottom:10px;">
                  RESUMEN DE SUSCRIPCIÓN
                </td>
                <td align="right" style="padding-bottom:10px;">
                  <span style="display:inline-block;padding:3px 10px;border-radius:999px;background-color:#DCFCE7;color:#166534;font-size:10.5px;font-weight:700;">
                    ACTIVA
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#64748B;">Plan contratado</td>
                <td align="right" style="padding:4px 0;font-size:13px;font-weight:700;color:#0F172A;">{safe_plan}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#64748B;">Estado</td>
                <td align="right" style="padding:4px 0;font-size:13px;font-weight:600;color:#059669;">{safe_status}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;font-size:13px;color:#64748B;">Vigente hasta</td>
                <td align="right" style="padding:4px 0;font-size:13px;font-weight:700;color:#0F172A;">{safe_expires}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Tarjeta de Credenciales -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:20px;background-color:#F4F8FF;border:1px solid #BFDBFE;border-radius:14px;">
        <tr>
          <td style="padding:18px 20px;">
            <div style="font-size:10.5px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:{safe_color};margin-bottom:12px;">
              TUS CREDENCIALES DE ACCESO
            </div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#475569;width:140px;">Portal propio</td>
                <td align="right" style="padding:6px 0;font-size:13px;font-weight:700;">
                  <a href="{safe_url}" style="color:{safe_color};text-decoration:none;">{safe_url}</a>
                </td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#475569;border-top:1px solid #DBEAFE;">Usuario</td>
                <td align="right" style="padding:6px 0;border-top:1px solid #DBEAFE;">
                  <span style="font-family:Consolas,monospace;font-size:13px;background-color:#FFFFFF;padding:3px 9px;border-radius:6px;border:1px solid #DBEAFE;color:#0F172A;">{safe_email}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:8px 0 2px;font-size:13px;color:#475569;border-top:1px solid #DBEAFE;">Clave temporal</td>
                <td align="right" style="padding:8px 0 2px;border-top:1px solid #DBEAFE;">
                  <span style="font-family:Consolas,monospace;font-size:15px;font-weight:800;letter-spacing:0.04em;background-color:#FFFFFF;padding:4px 12px;border-radius:8px;border:1px solid #93C5FD;color:#0B1F3A;">{safe_pwd}</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <!-- Primeros pasos -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border:1px solid #E2E8F0;border-radius:14px;">
        <tr>
          <td style="padding:14px 18px;font-size:12.5px;color:#475569;line-height:1.6;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#0F172A;margin-bottom:6px;">Primeros 3 pasos recomendados</div>
            <div><strong style="color:{safe_color};">1.</strong> Inicia sesión y define tu contraseña personal definitiva (requerido en tu primer ingreso).</div>
            <div><strong style="color:{safe_color};">2.</strong> Sube tu logo y ajusta colores o comprobantes desde <strong>Mi Plan y Apariencia</strong>.</div>
            <div><strong style="color:{safe_color};">3.</strong> Carga tu inventario o importa tu catálogo desde Excel en segundos.</div>
          </td>
        </tr>
      </table>
    """

    html_content = render_premium_email_shell(
        badge="Bienvenida",
        title=f"¡{brand_name} ya está listo!",
        subtitle="Tu pago fue confirmado y tus credenciales privadas están listas.",
        preheader=f"Tu cuenta en 360PARTES para {brand_name} está activa. Entra en {access_url}",
        body_html=body_html,
        brand_name="360PARTES",
        primary_color=safe_color,
        logo_url=logo_url,
        cta_label="Ingresar a mi plataforma →",
        cta_url=access_url,
        support_whatsapp=support_whatsapp,
        footer_note="Guarda este correo en un lugar seguro. Por protección, te pediremos cambiar tu clave temporal al iniciar sesión.",
    )

    plain_text = (
        f"¡Bienvenido a 360PARTES, {owner_name}!\n\n"
        f"Tu espacio para {brand_name} ya está activo.\n"
        f"Plan: {plan_name} ({plan_status_label} · hasta {expires_label})\n\n"
        f"Enlace de acceso: {access_url}\n"
        f"Usuario: {to_email}\n"
        f"Contraseña temporal: {temporary_password}\n\n"
        "Al iniciar sesión por primera vez te pediremos cambiar tu contraseña por una personal.\n"
    )

    return await send_branded_html_email(
        to_email=to_email,
        subject=f"360PARTES · Tus credenciales de acceso para {brand_name}",
        html_content=html_content,
        plain_text=plain_text,
        brand_name="360PARTES",
        raise_on_error=False,
    )
