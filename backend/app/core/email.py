import os
from email.message import EmailMessage
import aiosmtplib
from pathlib import Path
from app.core.config import settings

async def send_reset_pin_email(
    to_email: str,
    pin: str,
    user_name: str = "Usuario",
    brand_name: str = "360PARTES",
    primary_color: str = "#0F4C81",
    logo_url: str | None = None,
    footer_text: str | None = None,
):
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_password = os.getenv("SMTP_PASSWORD", "")
    default_from = os.getenv("SMTP_FROM", f"{brand_name} <noreply@360partes.cloud>")
    smtp_from = default_from.replace("360PARTES", brand_name) if brand_name else default_from

    if not smtp_user or not smtp_password:
        print(f"⚠️ AVISO: Correos no configurados. El PIN para {to_email} es {pin}")
        return

    msg = EmailMessage()
    msg['Subject'] = f"{brand_name} · Tu PIN de recuperación de contraseña"
    msg['From'] = smtp_from
    msg['To'] = to_email

    # Leer plantilla HTML y aplicar marca White-Label del dueño (nombre, color primario, logo y pie)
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
            html_content = html_content.replace("<body", f"<body").replace("</h1>", f"</h1>{logo_block}", 1)
        if footer_text:
            html_content = html_content.replace("</body>", f'<p style="text-align:center;font-size:11px;color:#64748b;margin-top:16px;">{footer_text}</p></body>')
    except Exception:
        html_content = f'<div style="font-family:sans-serif;border-top:4px solid {primary_color};padding:20px;"><h1>{brand_name} · Recuperación de Contraseña</h1><p>Hola {user_name}, tu PIN es: <b style="color:{primary_color};font-size:20px;">{pin}</b></p><p style="font-size:12px;color:#64748b;">{footer_text or ""}</p></div>'

    msg.set_content("Tu cliente de correo no soporta HTML. Tu PIN es: " + pin)
    msg.add_alternative(html_content, subtype='html')

    try:
        if smtp_port == 465:
            await aiosmtplib.send(
                msg,
                hostname=smtp_host,
                port=smtp_port,
                username=smtp_user,
                password=smtp_password,
                use_tls=True
            )
        else:
            await aiosmtplib.send(
                msg,
                hostname=smtp_host,
                port=smtp_port,
                username=smtp_user,
                password=smtp_password,
                start_tls=True
            )
        print(f"✅ Correo enviado exitosamente a {to_email}")
    except Exception as e:
        print(f"❌ Error enviando correo: {e}")
