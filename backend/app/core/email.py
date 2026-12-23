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
