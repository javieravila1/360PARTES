import os
from email.message import EmailMessage
from pathlib import Path
from typing import Any, Optional
import aiosmtplib

from app.core.secrets import decrypt_secret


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
    primary_color: str = "#0F4C81",
    logo_url: str | None = None,
    footer_text: str | None = None,
    tenant_smtp_config: Optional[dict[str, Any]] = None,
):
    template_path = Path(__file__).parent.parent / "templates" / "reset_password_pin.html"
    try:
        html_content = template_path.read_text(encoding="utf-8")
        html_content = html_content.replace("{{ reset_pin }}", pin)
        html_content = html_content.replace("{{ user_name }}", user_name)
        html_content = html_content.replace("360PARTES", brand_name)
        if primary_color and primary_color.startswith("#"):
            html_content = html_content.replace("#1D4ED8", primary_color).replace("#0F4C81", primary_color)
        if logo_url:
            logo_block = f'<div style="text-align:center;margin-bottom:14px;"><img src="{logo_url}" alt="{brand_name}" style="max-height:48px;object-fit:contain;" /></div>'
            html_content = html_content.replace("</h1>", f"</h1>{logo_block}", 1)
        if footer_text:
            html_content = html_content.replace(
                "</body>",
                f'<p style="text-align:center;font-size:11px;color:#64748b;margin-top:16px;">{footer_text}</p></body>',
            )
    except Exception:
        html_content = (
            f'<div style="font-family:sans-serif;border-top:4px solid {primary_color};padding:20px;">'
            f"<h1>{brand_name} · Recuperación de Contraseña</h1>"
            f'<p>Hola {user_name}, tu PIN es: <b style="color:{primary_color};font-size:20px;">{pin}</b></p>'
            f'<p style="font-size:12px;color:#64748b;">{footer_text or ""}</p></div>'
        )

    await send_branded_html_email(
        to_email=to_email,
        subject=f"{brand_name} · Tu PIN de recuperación de contraseña",
        html_content=html_content,
        plain_text=f"Tu cliente de correo no soporta HTML. Tu PIN es: {pin}",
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
) -> dict[str, Any]:
    """Envía correo corporativo HTML con credenciales de acceso inicial tras registro autoservicio."""
    import html as _html

    safe_name = _html.escape(owner_name or "Propietario")
    safe_brand = _html.escape(brand_name or "Tu Negocio")
    safe_plan = _html.escape(plan_name or "Plan 360PARTES")
    safe_email = _html.escape(to_email)
    safe_pwd = _html.escape(temporary_password)
    safe_url = _html.escape(access_url)
    safe_status = _html.escape(plan_status_label)
    safe_expires = _html.escape(expires_label)
    safe_color = primary_color if (primary_color and primary_color.startswith("#")) else "#1D4ED8"
    wa_digits = "".join(ch for ch in (support_whatsapp or "573103690094") if ch.isdigit()) or "573103690094"
    wa_link = f"https://wa.me/{wa_digits}?text=Hola%2C%20acabo%20de%20crear%20mi%20cuenta%20en%20360PARTES%20y%20necesito%20asesor%C3%ADa."

    html_content = f"""<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#0B1220;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
  <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
    <div style="background:linear-gradient(135deg,#0B1F3A 0%,{safe_color} 100%);padding:28px 32px;color:#FFFFFF;">
      <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;opacity:0.8;font-weight:700;">360PARTES · BIENVENIDA</div>
      <h1 style="margin:8px 0 4px;font-size:24px;font-weight:700;">¡Tu espacio para {safe_brand} ya está listo!</h1>
      <p style="margin:0;font-size:14px;opacity:0.88;">Hola {safe_name}, aquí tienes tus credenciales privadas de ingreso.</p>
    </div>

    <div style="padding:28px 32px;">
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px 20px;margin-bottom:20px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#64748B;font-weight:700;margin-bottom:8px;">Resumen de suscripción</div>
        <div style="font-size:14px;color:#0F172A;margin-bottom:4px;"><strong>Plan:</strong> {safe_plan}</div>
        <div style="font-size:14px;color:#0F172A;margin-bottom:4px;"><strong>Estado:</strong> {safe_status}</div>
        <div style="font-size:14px;color:#0F172A;"><strong>Vigencia inicial:</strong> {safe_expires}</div>
      </div>

      <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:12px;padding:18px 20px;margin-bottom:22px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.1em;color:#1D4ED8;font-weight:700;margin-bottom:10px;">Credenciales de acceso</div>
        <div style="font-size:14px;margin-bottom:8px;"><strong>Portal propio:</strong> <a href="{safe_url}" style="color:#1D4ED8;text-decoration:none;font-weight:600;">{safe_url}</a></div>
        <div style="font-size:14px;margin-bottom:8px;"><strong>Usuario (correo):</strong> <span style="font-family:monospace;background:#FFFFFF;padding:2px 8px;border-radius:6px;border:1px solid #DBEAFE;">{safe_email}</span></div>
        <div style="font-size:14px;"><strong>Contraseña temporal:</strong> <span style="font-family:monospace;font-size:15px;font-weight:700;background:#FFFFFF;padding:3px 10px;border-radius:6px;border:1px solid #93C5FD;color:#0B1F3A;">{safe_pwd}</span></div>
      </div>

      <div style="text-align:center;margin:24px 0;">
        <a href="{safe_url}" style="display:inline-block;background:{safe_color};color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">
          Ingresar a mi plataforma →
        </a>
      </div>

      <p style="font-size:12.5px;color:#475569;line-height:1.6;margin:16px 0 0;">
        <strong>Importante de seguridad:</strong> por tu protección, al iniciar sesión por primera vez el sistema te pedirá definir una contraseña personal definitiva.
      </p>
      <p style="font-size:12px;color:#64748B;line-height:1.6;margin:12px 0 0;border-top:1px solid #E2E8F0;padding-top:14px;">
        Si en algún momento necesitas acompañamiento con inventario, DIAN o Wompi, puedes escribirnos por
        <a href="{wa_link}" style="color:#1D4ED8;font-weight:600;text-decoration:none;">WhatsApp de soporte 360PARTES</a>.
      </p>
    </div>
  </div>
</body>
</html>"""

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
