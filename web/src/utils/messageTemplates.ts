export const DEFAULT_MESSAGE_TEMPLATES = {
  whatsapp_sale_receipt:
    'Hola {cliente}, gracias por tu compra en {empresa} ({sede}). Tu comprobante {factura} por valor de {total} fue registrado con éxito. ¡Gracias por preferirnos!',
  whatsapp_payment_link:
    'Hola {cliente}, desde {empresa} te compartimos tu enlace de pago seguro por {total}: {link_pago}',
  whatsapp_debt_reminder:
    'Hola {cliente}, te recordamos desde {empresa} que tienes un saldo pendiente de {saldo}. Contáctanos para coordinar tu pago. ¡Gracias!',
  email_brand_footer:
    'Este correo fue enviado automáticamente desde tu plataforma comercial.',
  email_use_brand_colors: true,
};

export interface MessageTemplateVariables {
  cliente?: string;
  empresa?: string;
  sede?: string;
  factura?: string;
  total?: string;
  saldo?: string;
  link_pago?: string;
  [key: string]: string | number | null | undefined;
}

export function renderMessageTemplate(
  template: string | null | undefined,
  variables: MessageTemplateVariables
): string {
  const base = (template || '').trim();
  if (!base) return '';
  return base.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, key: string) => {
    const val = variables[key];
    if (val === null || val === undefined || String(val).trim() === '') {
      return '';
    }
    return String(val);
  }).replace(/\s{2,}/g, ' ').trim();
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string {
  const cleanDigits = String(phone || '').replace(/[^\d]/g, '');
  const normalizedPhone =
    cleanDigits.length === 10 && cleanDigits.startsWith('3')
      ? `57${cleanDigits}`
      : cleanDigits;
  const encoded = encodeURIComponent(message || '');
  return normalizedPhone
    ? `https://wa.me/${normalizedPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}
