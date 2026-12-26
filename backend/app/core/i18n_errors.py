"""
Capa centralizada de internacionalización y códigos estables de error para FastAPI.

- Devuelve siempre un `error_code` estable (ej. `INVALID_CREDENTIALS`, `INSUFFICIENT_STOCK`,
  `PERMISSION_DENIED`, `MODULE_DISABLED`, `INVALID_PIN`, `NOT_FOUND`, `SESSION_EXPIRED`).
- Cuando el cliente envía `Accept-Language: en` (desde React Web o Flutter Móvil),
  traduce automáticamente `detail` al inglés preservando variables dinámicas.
- Mantiene 100% compatibilidad retroactiva con clientes que solo leen `detail`.
"""

from __future__ import annotations

import re
from typing import Any, Tuple


# Mapa exacto ES -> (error_code, EN)
EXACT_ERROR_MAP: dict[str, Tuple[str, str]] = {
    "Acceso denegado: se requieren privilegios de SuperAdmin": (
        "SUPERADMIN_REQUIRED",
        "Access denied: SuperAdmin privileges required.",
    ),
    "Acceso restringido: solo administradores pueden realizar esta acción": (
        "ADMIN_REQUIRED",
        "Restricted access: only administrators can perform this action.",
    ),
    "Archivo de certificado inválido o mayor a 2MB.": (
        "INVALID_CERTIFICATE",
        "Invalid certificate file or larger than 2 MB.",
    ),
    "Archivo no encontrado": ("FILE_NOT_FOUND", "File not found."),
    "Catálogo no especificado.": ("CATALOG_NOT_SPECIFIED", "Catalog not specified."),
    "Cliente no encontrado.": ("CUSTOMER_NOT_FOUND", "Customer not found."),
    "Combo / Kit no encontrado.": ("BUNDLE_NOT_FOUND", "Bundle / Kit not found."),
    "Comercio no encontrado.": ("MERCHANT_NOT_FOUND", "Merchant not found."),
    "Configura un correo destinatario válido.": (
        "INVALID_EMAIL",
        "Configure a valid recipient email address.",
    ),
    "Configuración de pasarela no encontrada.": (
        "GATEWAY_NOT_FOUND",
        "Payment gateway configuration not found.",
    ),
    "Configuración válida.": ("VALID_CONFIG", "Valid configuration."),
    "Contraseña actual incorrecta": (
        "INVALID_CURRENT_PASSWORD",
        "Current password is incorrect.",
    ),
    "Contraseña actualizada exitosamente": (
        "PASSWORD_UPDATED",
        "Password updated successfully.",
    ),
    "Contraseña restablecida exitosamente": (
        "PASSWORD_RESET",
        "Password reset successfully.",
    ),
    "Copiloto IA no activo: requiere módulo habilitado y suscripción mensual vigente": (
        "AI_COPILOT_INACTIVE",
        "AI Copilot inactive: requires enabled module and active monthly subscription.",
    ),
    "Correo actualizado exitosamente": ("EMAIL_UPDATED", "Email updated successfully."),
    "Cuenta del dueño desactivada correctamente": (
        "OWNER_DEACTIVATED",
        "Owner account deactivated successfully.",
    ),
    "Cupón no encontrado.": ("COUPON_NOT_FOUND", "Coupon not found."),
    "Código de acceso inválido": ("INVALID_ACCESS_CODE", "Invalid access code."),
    "Código de enlace inválido": ("INVALID_LINK_CODE", "Invalid link code."),
    "Código expirado. Solicita uno nuevo.": (
        "CODE_EXPIRED",
        "Code expired. Please request a new one.",
    ),
    "Código incorrecto.": ("INVALID_CODE", "Incorrect code."),
    "Código o cliente inválido.": (
        "INVALID_CODE_OR_CUSTOMER",
        "Invalid code or customer.",
    ),
    "Debes asignar al menos un negocio": (
        "BRANCH_REQUIRED",
        "You must assign at least one branch.",
    ),
    "Debes seleccionar al menos un negocio para el encargado": (
        "BRANCH_REQUIRED",
        "You must select at least one branch for the staff member.",
    ),
    "Documento comercial no encontrado.": (
        "COMMERCIAL_DOC_NOT_FOUND",
        "Commercial document not found.",
    ),
    "Documento electrónico no encontrado": (
        "FISCAL_DOC_NOT_FOUND",
        "Electronic document not found.",
    ),
    "Documento no encontrado.": ("DOCUMENT_NOT_FOUND", "Document not found."),
    "Dueño no encontrado": ("OWNER_NOT_FOUND", "Owner not found."),
    "El PIN de supervisor debe tener entre 4 y 8 dígitos numéricos": (
        "INVALID_PIN_FORMAT",
        "Supervisor PIN must be 4 to 8 numeric digits.",
    ),
    "El PIN ha expirado": ("PIN_EXPIRED", "The PIN has expired."),
    "El Portal de Clientes B2B no está habilitado para este negocio.": (
        "PORTAL_DISABLED",
        "The B2B Customer Portal is not enabled for this business.",
    ),
    "El archivo supera el tamaño máximo permitido (5 MB)": (
        "FILE_TOO_LARGE",
        "File exceeds the maximum allowed size (5 MB).",
    ),
    "El comercio aún no tiene una sede activa.": (
        "NO_ACTIVE_BRANCH",
        "This merchant does not have an active branch yet.",
    ),
    "El comercio no tiene pasarela de pagos en línea activa.": (
        "NO_ACTIVE_GATEWAY",
        "This merchant has no active online payment gateway.",
    ),
    "El correo ingresado ya está en uso": (
        "EMAIL_ALREADY_EXISTS",
        "This email address is already in use.",
    ),
    "El correo ingresado ya está en uso por otra cuenta": (
        "EMAIL_ALREADY_EXISTS",
        "This email address is already used by another account.",
    ),
    "El código expiró. Solicita uno nuevo.": (
        "CODE_EXPIRED",
        "Code expired. Please request a new one.",
    ),
    "El documento no tiene ítems para facturar.": (
        "EMPTY_DOCUMENT",
        "The document has no items to invoice.",
    ),
    "El dueño aún no ha configurado un PIN de supervisor": (
        "SUPERVISOR_PIN_NOT_SET",
        "The owner has not configured a supervisor PIN yet.",
    ),
    "El enlace de acceso expiró o ya fue utilizado.": (
        "HANDOFF_LINK_EXPIRED",
        "The access link expired or was already used.",
    ),
    "El enlace de acceso ya expiró o fue utilizado.": (
        "HANDOFF_LINK_EXPIRED",
        "The access link expired or was already used.",
    ),
    "El enlace expiró. Inicia sesión nuevamente.": (
        "LINK_EXPIRED",
        "The link expired. Please sign in again.",
    ),
    "El enlace expiró. Vuelve a abrirlo desde la Web.": (
        "DESKTOP_LINK_EXPIRED",
        "The link expired. Reopen it from the Web app.",
    ),
    "El logo supera el tamaño máximo permitido (5 MB)": (
        "FILE_TOO_LARGE",
        "Logo exceeds the maximum allowed size (5 MB).",
    ),
    "El monto del abono debe ser mayor a 0": (
        "INVALID_AMOUNT",
        "Payment amount must be greater than 0.",
    ),
    "El monto del link de pago debe ser mayor a cero.": (
        "INVALID_AMOUNT",
        "Payment link amount must be greater than zero.",
    ),
    "El pago en línea directo no está habilitado en este catálogo.": (
        "ONLINE_CHECKOUT_DISABLED",
        "Direct online checkout is not enabled on this catalog.",
    ),
    "El secreto de eventos de Wompi SaaS aún no está configurado en SuperAdmin > Planes SaaS.": (
        "WOMPI_SECRET_NOT_CONFIGURED",
        "Wompi SaaS Events Secret is not configured yet in SuperAdmin > SaaS Plans.",
    ),
    "El subdominio debe tener entre 3 y 50 caracteres (minúsculas, números y guiones, ej. automax)": (
        "INVALID_SUBDOMAIN",
        "Subdomain must be 3 to 50 characters (lowercase, numbers, and hyphens, e.g. automax).",
    ),
    "El subdominio debe tener entre 3 y 50 caracteres en minúscula, números o guiones (ej. automax)": (
        "INVALID_SUBDOMAIN",
        "Subdomain must be 3 to 50 characters (lowercase, numbers, or hyphens, e.g. automax).",
    ),
    "Empleado no encontrado": ("STAFF_NOT_FOUND", "Employee not found."),
    "Encargado eliminado correctamente": (
        "STAFF_DELETED",
        "Staff member deleted successfully.",
    ),
    "Encargado no encontrado": ("STAFF_NOT_FOUND", "Staff member not found."),
    "Enlace de acceso inválido.": ("INVALID_ACCESS_LINK", "Invalid access link."),
    "Enlace de pago no encontrado.": ("PAYMENT_LINK_NOT_FOUND", "Payment link not found."),
    "Ese correo ya está en uso por otra cuenta": (
        "EMAIL_ALREADY_EXISTS",
        "That email is already used by another account.",
    ),
    "Ese identificador (slug) ya está en uso": (
        "SLUG_ALREADY_EXISTS",
        "That slug identifier is already in use.",
    ),
    "Ese subdominio está reservado por el sistema. Elige otro nombre.": (
        "SUBDOMAIN_RESERVED",
        "That subdomain is reserved by the system. Choose another name.",
    ),
    "Ese subdominio está reservado por la plataforma. Elige otro.": (
        "SUBDOMAIN_RESERVED",
        "That subdomain is reserved by the platform. Choose another.",
    ),
    "Esta cuenta ya está pagada.": ("ALREADY_PAID", "This balance is already paid."),
    "Esta venta no cuenta con XML electrónico DIAN.": (
        "DIAN_XML_NOT_AVAILABLE",
        "This sale does not have a DIAN electronic XML.",
    ),
    "Este catálogo público aún no está habilitado.": (
        "CATALOG_DISABLED",
        "This public catalog is not enabled yet.",
    ),
    "Este documento ya fue convertido en venta.": (
        "DOCUMENT_ALREADY_CONVERTED",
        "This document was already converted into a sale.",
    ),
    "Factura no encontrada.": ("INVOICE_NOT_FOUND", "Invoice not found."),
    "Falta la llave pública (public_key) de Wompi.": (
        "MISSING_WOMPI_PUBLIC_KEY",
        "Missing Wompi public key (public_key).",
    ),
    "Firma criptográfica de evento Wompi inválida.": (
        "INVALID_WEBHOOK_SIGNATURE",
        "Invalid Wompi event cryptographic signature.",
    ),
    "Firma criptográfica de webhook inválida.": (
        "INVALID_WEBHOOK_SIGNATURE",
        "Invalid webhook cryptographic signature.",
    ),
    "Formato de imagen no válido. Solo se permiten JPG, PNG, WebP o GIF reales.": (
        "INVALID_IMAGE_FORMAT",
        "Invalid image format. Only real JPG, PNG, WebP, or GIF images are allowed.",
    ),
    "Host de destino no coincide con el enlace de sesión.": (
        "HOST_MISMATCH",
        "Target host does not match the session link.",
    ),
    "ID de sesión inválido": ("INVALID_SESSION_ID", "Invalid session ID."),
    "Indica un correo de destino válido.": (
        "INVALID_EMAIL",
        "Provide a valid recipient email address.",
    ),
    "La API Key de Groq es inválida o fue revocada.": (
        "INVALID_GROQ_KEY",
        "The Groq API Key is invalid or has been revoked.",
    ),
    "La configuración técnica de DIAN / Factus es administrada exclusivamente por el SuperAdmin de 360PARTES.": (
        "SUPERADMIN_ONLY_FISCAL",
        "DIAN / Factus technical configuration is managed exclusively by 360PARTES SuperAdmin.",
    ),
    "Link de pago no encontrado": ("PAYMENT_LINK_NOT_FOUND", "Payment link not found."),
    "Logo inválido. Solo se permiten imágenes reales JPG, PNG, WebP o GIF.": (
        "INVALID_IMAGE_FORMAT",
        "Invalid logo. Only real JPG, PNG, WebP, or GIF images are allowed.",
    ),
    "Máximo 2.000 productos por importación.": (
        "IMPORT_LIMIT_EXCEEDED",
        "Maximum 2,000 products per import.",
    ),
    "Negocio no encontrado": ("BRANCH_NOT_FOUND", "Branch not found."),
    "Negocio no encontrado o inactivo": (
        "BRANCH_NOT_FOUND",
        "Branch not found or inactive.",
    ),
    "Ninguna sede seleccionada tiene credenciales OAuth2 de Factus.": (
        "FACTUS_NOT_CONFIGURED",
        "None of the selected branches have Factus OAuth2 credentials.",
    ),
    "No hay PIN de supervisor configurado aún. Configúralo en Mi Plan / Permisos de Empleados o Reglas de Aprobación.": (
        "SUPERVISOR_PIN_NOT_SET",
        "No supervisor PIN configured yet. Set it under My Plan / Employee Permissions or Approval Rules.",
    ),
    "No puedes modificar tu propia cuenta desde esta sección": (
        "CANNOT_EDIT_SELF",
        "You cannot modify your own account from this section.",
    ),
    "No puedes modificar tus propios permisos de dueño aquí": (
        "CANNOT_EDIT_SELF",
        "You cannot modify your own owner permissions here.",
    ),
    "No se encontraron sedes activas.": (
        "NO_ACTIVE_BRANCH",
        "No active branches found.",
    ),
    "No se pudo identificar el propietario de la empresa": (
        "OWNER_NOT_FOUND",
        "Could not identify the company owner.",
    ),
    "No se puede modificar una cuenta con permisos de administrador": (
        "ADMIN_PROTECTED",
        "Cannot modify an account with administrator privileges.",
    ),
    "No tienes acceso al negocio seleccionado": (
        "BRANCH_ACCESS_DENIED",
        "You do not have access to the selected branch.",
    ),
    "Notificación no encontrada": ("NOTIFICATION_NOT_FOUND", "Notification not found."),
    "PDF oficial disponible tras validación en Factus o vía impresión POS.": (
        "PDF_NOT_AVAILABLE",
        "Official PDF is available after Factus validation or via POS receipt printing.",
    ),
    "PIN incorrecto o expirado": ("INVALID_PIN", "Incorrect or expired PIN."),
    "Payload JSON inválido.": ("INVALID_JSON", "Invalid JSON payload."),
    "Plan SaaS no encontrado": ("PLAN_NOT_FOUND", "SaaS plan not found."),
    "Plan no encontrado": ("PLAN_NOT_FOUND", "Plan not found."),
    "Primero debes tener al menos un negocio activo": (
        "NO_ACTIVE_BRANCH",
        "You must have at least one active branch first.",
    ),
    "Registro de error no encontrado": ("ERROR_LOG_NOT_FOUND", "Error record not found."),
    "Reporte no encontrado.": ("REPORT_NOT_FOUND", "Report not found."),
    "Resolución no encontrada": ("RESOLUTION_NOT_FOUND", "Resolution not found."),
    "Saldo pendiente no encontrado.": ("BALANCE_NOT_FOUND", "Pending balance not found."),
    "Sede no encontrada.": ("BRANCH_NOT_FOUND", "Branch not found."),
    "Selecciona al menos una sede válida.": (
        "BRANCH_REQUIRED",
        "Select at least one valid branch.",
    ),
    "Sesión cerrada remotamente. Inicia sesión nuevamente.": (
        "SESSION_REVOKED",
        "Session signed out remotely. Please sign in again.",
    ),
    "Sesión del portal de clientes requerida.": (
        "PORTAL_AUTH_REQUIRED",
        "Customer portal session required.",
    ),
    "Sesión no encontrada": ("SESSION_NOT_FOUND", "Session not found."),
    "Sesión revocada.": ("SESSION_REVOKED", "Session revoked."),
    "Si el cliente está registrado con correo, enviamos un PIN de 6 dígitos.": (
        "PIN_SENT",
        "If the customer has a registered email, we sent a 6-digit PIN.",
    ),
    "Si el correo está registrado, se ha enviado un PIN.": (
        "PIN_SENT",
        "If the email is registered, a PIN has been sent.",
    ),
    "Solicita un nuevo código de acceso.": (
        "REQUEST_NEW_CODE",
        "Please request a new access code.",
    ),
    "Solo el SuperAdmin o el dueño puede georreferenciar esta sede.": (
        "PERMISSION_DENIED",
        "Only SuperAdmin or the owner can geolocate this branch.",
    ),
    "Solo el dueño o el SuperAdmin pueden configurar pasarelas de pago.": (
        "PERMISSION_DENIED",
        "Only the owner or SuperAdmin can configure payment gateways.",
    ),
    "Solo el dueño o el SuperAdmin pueden eliminar pasarelas.": (
        "PERMISSION_DENIED",
        "Only the owner or SuperAdmin can delete gateways.",
    ),
    "Solo el dueño o el SuperAdmin pueden modificar pasarelas.": (
        "PERMISSION_DENIED",
        "Only the owner or SuperAdmin can modify gateways.",
    ),
    "Solo el dueño o el SuperAdmin pueden probar pasarelas de pago.": (
        "PERMISSION_DENIED",
        "Only the owner or SuperAdmin can test payment gateways.",
    ),
    "Solo el dueño puede configurar esta sede": (
        "PERMISSION_DENIED",
        "Only the owner can configure this branch.",
    ),
    "Tienda o catálogo no encontrado.": (
        "CATALOG_NOT_FOUND",
        "Store or catalog not found.",
    ),
    "Tipo de descuento inválido (PERCENT o FIXED).": (
        "INVALID_DISCOUNT_TYPE",
        "Invalid discount type (PERCENT or FIXED).",
    ),
    "Token no válido para el portal de clientes.": (
        "INVALID_PORTAL_TOKEN",
        "Invalid token for the customer portal.",
    ),
    "Transacción Wompi sin ID.": (
        "INVALID_WEBHOOK_PAYLOAD",
        "Wompi transaction missing ID.",
    ),
    "Tu cuenta no tiene permiso para consultar datos con el Copiloto IA": (
        "PERMISSION_DENIED",
        "Your account does not have permission to query data with AI Copilot.",
    ),
    "Tu sesión expiró. Ingresa nuevamente.": (
        "SESSION_EXPIRED",
        "Your session expired. Please sign in again.",
    ),
    "Uno de los productos ya no está disponible.": (
        "PRODUCT_UNAVAILABLE",
        "One of the products is no longer available.",
    ),
    "Uno o más negocios seleccionados no te pertenecen": (
        "BRANCH_ACCESS_DENIED",
        "One or more selected branches do not belong to you.",
    ),
    "Usuario no disponible.": ("USER_UNAVAILABLE", "User unavailable."),
    "Usuario no encontrado": ("USER_NOT_FOUND", "User not found."),
    "Venta eliminada y stock restaurado": (
        "SALE_VOIDED",
        "Sale voided and stock restored.",
    ),
    "Venta no encontrada": ("SALE_NOT_FOUND", "Sale not found."),
    "Webhook no encontrado.": ("WEBHOOK_NOT_FOUND", "Webhook not found."),
    "Ya existe un plan con ese código": (
        "DUPLICATE_PLAN_CODE",
        "A plan with that code already exists.",
    ),
    "Ya existe una cuenta registrada con ese correo electrónico": (
        "EMAIL_ALREADY_EXISTS",
        "An account with this email address already exists.",
    ),
    "billing_model inválido (usa LIFETIME_CORE o SAAS_SUBSCRIPTION).": (
        "INVALID_BILLING_MODEL",
        "Invalid billing_model (use LIFETIME_CORE or SAAS_SUBSCRIPTION).",
    ),
    "user_id inválido": ("INVALID_USER_ID", "Invalid user_id."),
    "Incorrect email or password": (
        "INVALID_CREDENTIALS",
        "Incorrect email or password.",
    ),
    "Credenciales incorrectas": (
        "INVALID_CREDENTIALS",
        "Incorrect email or password.",
    ),
    "Not authenticated": ("NOT_AUTHENTICATED", "Not authenticated."),
}


# Patrones dinámicos ES -> (error_code, replacer EN)
PATTERN_ERROR_MAP: list[Tuple[re.Pattern[str], str, Any]] = [
    (
        re.compile(r"^Stock insuficiente para (.+?)\s*\(disponible:\s*(\d+)\)\.?$"),
        "INSUFFICIENT_STOCK",
        lambda m: f"Insufficient stock for {m.group(1)} (available: {m.group(2)}).",
    ),
    (
        re.compile(r"^Stock insuficiente para (.+?)\.\s*Disponible:\s*(.+)$"),
        "INSUFFICIENT_STOCK",
        lambda m: f"Insufficient stock for {m.group(1)}. Available: {m.group(2)}",
    ),
    (
        re.compile(r"^Módulo deshabilitado \(([^)]+)\): no tienes acceso a esta funcionalidad$"),
        "MODULE_DISABLED",
        lambda m: f"Module disabled ({m.group(1)}): you do not have access to this feature.",
    ),
    (
        re.compile(r"^Permiso denegado \(([^)]+)\): tu cuenta no tiene habilitada esta acción$"),
        "PERMISSION_DENIED",
        lambda m: f"Permission denied ({m.group(1)}): your account does not have this action enabled.",
    ),
    (
        re.compile(r"^Has alcanzado el límite máximo de (\d+) negocio\(s\) permitido por tu plan$"),
        "BRANCH_LIMIT_REACHED",
        lambda m: f"You have reached the maximum limit of {m.group(1)} branch(es) allowed by your plan.",
    ),
    (
        re.compile(r"^Has alcanzado el límite máximo de (\d+) encargado\(s\) permitido por tu plan$"),
        "STAFF_LIMIT_REACHED",
        lambda m: f"You have reached the maximum limit of {m.group(1)} staff member(s) allowed by your plan.",
    ),
    (
        re.compile(r"^Has alcanzado el límite mensual de (\d+) consultas de tu suscripción de Copiloto IA\.$"),
        "AI_QUOTA_EXCEEDED",
        lambda m: f"You have reached the monthly limit of {m.group(1)} AI Copilot queries on your subscription.",
    ),
    (
        re.compile(r"^El descuento por ítem \(([^)]+)\) supera el máximo permitido para empleados \(([^)]+)\)\. Requiere PIN de supervisor\.$"),
        "SUPERVISOR_PIN_REQUIRED",
        lambda m: f"Item discount ({m.group(1)}) exceeds employee limit ({m.group(2)}). Supervisor PIN required.",
    ),
    (
        re.compile(r"^El descuento total \(([^)]+)\) supera el máximo permitido \(([^)]+)\)\. Requiere PIN de supervisor\.$"),
        "SUPERVISOR_PIN_REQUIRED",
        lambda m: f"Total discount ({m.group(1)}) exceeds allowed limit ({m.group(2)}). Supervisor PIN required.",
    ),
    (
        re.compile(r"^El precio de (.+?) no puede ser inferior al precio mínimo \(([^)]+)\)$"),
        "BELOW_MIN_PRICE",
        lambda m: f"Price of {m.group(1)} cannot be below the minimum price ({m.group(2)}).",
    ),
    (
        re.compile(r"^El subdominio '([^']+)' ya está en uso$"),
        "SUBDOMAIN_ALREADY_EXISTS",
        lambda m: f"Subdomain '{m.group(1)}' is already in use.",
    ),
    (
        re.compile(r"^Ya existe un cupón con el código (.+?)\.?$"),
        "DUPLICATE_COUPON",
        lambda m: f"A coupon with code {m.group(1)} already exists.",
    ),
    (
        re.compile(r"^No se pudo abrir el certificado \.p12 con esa clave:\s*(.+)$"),
        "INVALID_CERTIFICATE",
        lambda m: f"Could not open .p12 certificate with that password: {m.group(1)}",
    ),
    (
        re.compile(r"^No se pudo conectar con (.+?):\s*(.+)$"),
        "UPSTREAM_CONNECTION_ERROR",
        lambda m: f"Could not connect to {m.group(1)}: {m.group(2)}",
    ),
    (
        re.compile(r"^No se pudo geocodificar la dirección:\s*(.+)$"),
        "GEOCODE_ERROR",
        lambda m: f"Could not geocode address: {m.group(1)}",
    ),
    (
        re.compile(r"^Validación DIAN fallida:\s*(.+)$"),
        "FISCAL_VALIDATION_FAILED",
        lambda m: f"DIAN validation failed: {m.group(1)}",
    ),
    (
        re.compile(r"^(Wompi|Stripe|Mercado Pago) respondió HTTP (\d+)$"),
        "GATEWAY_HTTP_ERROR",
        lambda m: f"{m.group(1)} returned HTTP {m.group(2)}.",
    ),
    (
        re.compile(r"^El servidor destino respondió HTTP (\d+)\.$"),
        "WEBHOOK_HTTP_ERROR",
        lambda m: f"Target server responded HTTP {m.group(1)}.",
    ),
]


def resolve_accept_language(header_value: str | None) -> str:
    if not header_value:
        return "es"
    primary = header_value.split(",")[0].strip().lower()
    if primary.startswith("en"):
        return "en"
    return "es"


def infer_fallback_code(status_code: int) -> str:
    mapping = {
        400: "BAD_REQUEST",
        401: "UNAUTHORIZED",
        402: "PAYMENT_REQUIRED",
        403: "FORBIDDEN",
        404: "NOT_FOUND",
        409: "CONFLICT",
        422: "VALIDATION_ERROR",
        429: "RATE_LIMITED",
    }
    return mapping.get(status_code, "INTERNAL_ERROR" if status_code >= 500 else "HTTP_ERROR")


def localize_http_error(detail: Any, status_code: int, accept_language: str | None) -> Tuple[Any, str]:
    """Devuelve (detail_localizado, error_code) sin mutar estructuras no-string."""
    lang = resolve_accept_language(accept_language)

    if not isinstance(detail, str):
        return detail, infer_fallback_code(status_code)

    text = detail.strip()
    exact = EXACT_ERROR_MAP.get(text)
    if exact:
        code, en_msg = exact
        return (en_msg if lang == "en" else detail), code

    for rx, code, fn in PATTERN_ERROR_MAP:
        match = rx.match(text)
        if match:
            return (fn(match) if lang == "en" else detail), code

    return detail, infer_fallback_code(status_code)
