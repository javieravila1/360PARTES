import type { PriceListDef } from './pricingEngine';

export interface LocalizationSettings {
  country_iso2: string;
  currency: string;
  currency_symbol: string;
  locale: string;
  timezone: string;
  decimal_places: number;
  date_format: string;
}

export interface TaxSettings {
  enabled: boolean;
  name: string;
  default_rate: number;
  prices_include_tax: boolean;
  additional_rates?: Array<{ name: string; rate: number }>;
}

export type DocumentTemplateStyle = 'classic' | 'modern' | 'compact' | 'editorial';

export const DOCUMENT_TEMPLATE_STYLES: Array<{
  id: DocumentTemplateStyle;
  name: string;
  desc: string;
}> = [
  { id: 'classic', name: 'Clásico Corporativo', desc: 'Cabecera formal, bordes nítidos y estructura ejecutiva.' },
  { id: 'modern', name: 'Minimalista Moderno', desc: 'Aire limpio, tarjetas suaves y acento lateral elegante.' },
  { id: 'compact', name: 'Compacto Ferretero', desc: 'Alta densidad para listados largos sin desperdiciar papel.' },
  { id: 'editorial', name: 'Editorial Premium', desc: 'Encabezado distinguido con tipografía serif y firma destacada.' },
];

export interface ReceiptSettings {
  paper_width: '58mm' | '80mm' | 'A4' | string;
  template_style?: DocumentTemplateStyle | string;
  show_logo: boolean;
  logo_alignment?: 'left' | 'center' | 'right' | string;
  header_color?: string;
  show_tax_id: boolean;
  show_address: boolean;
  show_phone: boolean;
  show_customer_doc?: boolean;
  show_seller?: boolean;
  show_sku?: boolean;
  show_tax_breakdown: boolean;
  show_payment_method: boolean;
  show_qr: boolean;
  qr_with_logo?: boolean;
  qr_style?: 'rounded' | 'classic';
  show_watermark?: boolean;
  watermark_text?: string;
  header_text: string;
  footer_text: string;
  warranty_text: string;
  social_footer?: string;
  show_signature?: boolean;
  signature_image_url?: string;
  signature_label?: string;
  stamp_image_url?: string;
}

export interface PublicCatalogSettings {
  enabled: boolean;
  catalog_theme?: DocumentTemplateStyle | string;
  title?: string;
  subtitle?: string;
  hero_banner_url?: string;
  show_prices: boolean;
  show_stock: boolean;
  show_out_of_stock: boolean;
  whatsapp_number?: string;
  allow_online_checkout: boolean;
  branch_id?: string | null;
  primary_cta_label?: string;
  welcome_message?: string;
}

export interface FormFieldRule {
  visible: boolean;
  required: boolean;
  order: number;
}

export interface FormRulesConfig {
  products?: Record<string, FormFieldRule>;
  customers?: Record<string, FormFieldRule>;
  sales?: {
    require_customer?: boolean;
    require_customer_doc?: boolean;
    show_notes?: boolean;
    show_discount_input?: boolean;
  };
}

export interface ProcessWorkflowsConfig {
  purchase_stages?: PipelineStageDef[];
  return_stages?: PipelineStageDef[];
}

export interface ApprovalRulesConfig {
  expense_pin_threshold?: number;
  discount_pin_threshold_pct?: number;
  return_max_days_without_pin?: number;
}

export const DEFAULT_PURCHASE_STAGES: PipelineStageDef[] = [
  { key: 'ORDERED', label: 'Pedido', color: '#64748B' },
  { key: 'IN_TRANSIT', label: 'En Tránsito', color: '#0284C7' },
  { key: 'RECEIVED', label: 'Recibido en Bodega', color: '#D97706' },
  { key: 'PAID', label: 'Pagado', color: '#059669' },
];

export const DEFAULT_RETURN_STAGES: PipelineStageDef[] = [
  { key: 'RECEIVED', label: 'Recibida', color: '#64748B' },
  { key: 'IN_REVIEW', label: 'En Revisión', color: '#D97706' },
  { key: 'APPROVED', label: 'Aprobada', color: '#0284C7' },
  { key: 'REFUNDED', label: 'Reembolsada', color: '#059669' },
];

export const DEFAULT_FORM_RULES: Required<FormRulesConfig> = {
  products: {
    sku: { visible: true, required: false, order: 1 },
    image: { visible: true, required: false, order: 2 },
    cost_price: { visible: true, required: false, order: 3 },
    brand: { visible: true, required: true, order: 4 },
    category: { visible: true, required: true, order: 5 },
  },
  customers: {
    document_id: { visible: true, required: false, order: 1 },
    email: { visible: true, required: false, order: 2 },
    phone: { visible: true, required: false, order: 3 },
    address: { visible: true, required: false, order: 4 },
    city: { visible: true, required: false, order: 5 },
  },
  sales: {
    require_customer: false,
    require_customer_doc: false,
    show_notes: true,
    show_discount_input: true,
  },
};

export interface WorkspaceCustomizationSettings {
  nav_labels?: Record<string, string>;
  hidden_nav_keys?: string[];
  nav_order?: string[];
  pinned_shortcuts?: string[];
  table_columns?: Record<string, string[]>;
  form_rules?: FormRulesConfig;
  process_workflows?: ProcessWorkflowsConfig;
}

export interface AutomationsSettings {
  daily_closing_enabled: boolean;
  daily_closing_hour: string;
  daily_closing_email?: string;
  low_stock_auto_email: boolean;
  low_stock_recipient_email?: string;
  debt_reminder_auto_enabled: boolean;
  debt_reminder_days_before: number;
  high_discount_alert_enabled: boolean;
  high_discount_threshold_pct: number;
  sale_void_alert_enabled: boolean;
}

export interface SmtpSettings {
  enabled: boolean;
  host: string;
  port: number;
  username: string;
  from_email: string;
  from_name: string;
  use_tls: boolean;
  has_password?: boolean;
}

export interface PipelineStageDef {
  key: string;
  label: string;
  color?: string;
  notify_whatsapp?: boolean;
}

export interface PosUiSettings {
  mode: 'classic' | 'touch' | 'scanner' | string;
  favorite_product_ids: string[];
  shortcuts_enabled: boolean;
  auto_focus_scanner: boolean;
  show_shortcuts_bar: boolean;
}

export interface LoyaltySettings {
  enabled: boolean;
  points_per_step: number;
  currency_step: number;
  point_redemption_value: number;
  min_points_to_redeem: number;
  max_redemption_pct: number;
}

export interface BarcodeLabelSettings {
  size: '40x20mm' | '50x25mm' | '60x40mm' | string;
  show_name: boolean;
  show_sku: boolean;
  show_price: boolean;
  show_brand: boolean;
  show_logo: boolean;
  price_prefix: string;
}

export interface MessageTemplatesSettings {
  whatsapp_sale_receipt: string;
  whatsapp_payment_link: string;
  whatsapp_debt_reminder: string;
  email_brand_footer: string;
  email_use_brand_colors: boolean;
}

export interface InventoryRulesSettings {
  allow_negative_stock: boolean;
  default_low_stock_threshold: number;
  lot_deduction_strategy: 'FIFO' | 'FEFO' | 'MANUAL' | string;
  block_sale_below_cost: boolean;
  enforce_min_price: boolean;
  max_discount_pct_staff: number;
  default_target_margin_pct: number;
  default_credit_days: number;
  default_credit_limit: number;
  approval_rules?: ApprovalRulesConfig;
}

export interface CatalogItemOption {
  code: string;
  label: string;
  active?: boolean;
  allows_decimal?: boolean;
  dian_code?: string;
}

export interface CatalogsSettings {
  payment_methods: CatalogItemOption[];
  expense_categories: CatalogItemOption[];
  unit_measures: CatalogItemOption[];
}

export interface CustomFieldDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'date' | 'boolean' | string;
  options?: string[];
  required?: boolean;
  searchable?: boolean;
  show_in_table?: boolean;
  show_in_receipt?: boolean;
}

export interface NotificationsSettings {
  low_stock_alert: boolean;
  large_sale_alert_amount?: number | null;
  credit_due_days_before: number;
  online_payment_alert: boolean;
  fiscal_error_alert: boolean;
  message_templates?: MessageTemplatesSettings;
}

export interface AISettings {
  tone?: string;
  model?: string;
  system_instructions?: string;
}

export interface MapsSettings {
  provider: 'OSM' | 'GOOGLE' | 'MAPBOX' | string;
  custom_api_key?: string | null;
  default_zoom?: number;
  default_center_lat?: number;
  default_center_lng?: number;
}

export interface OperationalSettings {
  localization: LocalizationSettings;
  tax: TaxSettings;
  receipt: ReceiptSettings;
  barcode_label?: BarcodeLabelSettings;
  price_lists?: PriceListDef[];
  public_catalog?: PublicCatalogSettings;
  workspace_customization?: WorkspaceCustomizationSettings;
  automations?: AutomationsSettings;
  smtp?: SmtpSettings;
  pipeline_stages?: PipelineStageDef[];
  pos_ui?: PosUiSettings;
  loyalty?: LoyaltySettings;
  inventory_rules: InventoryRulesSettings;
  catalogs: CatalogsSettings;
  custom_fields_schema: CustomFieldDef[];
  customer_custom_fields_schema?: CustomFieldDef[];
  sale_custom_fields_schema?: CustomFieldDef[];
  notifications: NotificationsSettings;
  ai_config?: AISettings;
  maps?: MapsSettings;
}

export const DEFAULT_LOC: LocalizationSettings = {
  country_iso2: 'CO',
  currency: 'COP',
  currency_symbol: '$',
  locale: 'es-CO',
  timezone: 'America/Bogota',
  decimal_places: 0,
  date_format: 'DD/MM/YYYY',
};

export function formatMoney(
  amount: number | string | null | undefined,
  settings?: Partial<OperationalSettings> | null,
  currencyOverride?: string
): string {
  const num = Number(amount ?? 0);
  const safe = Number.isFinite(num) ? num : 0;
  const loc = settings?.localization || DEFAULT_LOC;
  const currency = currencyOverride || loc.currency || 'COP';
  const locale = loc.locale || 'es-CO';
  const decimals = typeof loc.decimal_places === 'number' ? loc.decimal_places : (currency === 'COP' || currency === 'CLP' ? 0 : 2);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(safe);
  } catch {
    return `${loc.currency_symbol || '$'}${safe.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}`;
  }
}

export function formatDate(
  value: string | Date | null | undefined,
  settings?: Partial<OperationalSettings> | null,
  withTime = false
): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const loc = settings?.localization || DEFAULT_LOC;
  try {
    return new Intl.DateTimeFormat(loc.locale || 'es-CO', {
      timeZone: loc.timezone || 'America/Bogota',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    }).format(d);
  } catch {
    return d.toLocaleDateString();
  }
}

/**
 * Escapa texto plano para evitar inyección HTML/XSS al generar comprobantes,
 * cotizaciones y etiquetas imprimibles vía `document.write`.
 */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Permite únicamente URLs seguras de imagen (`https:`, `http:`, rutas relativas `/` o `data:image/`),
 * bloqueando esquemas peligrosos como `javascript:` o `data:text/html`.
 */
export function sanitizeImageUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)
  ) {
    return escapeHtml(trimmed);
  }
  return '';
}

function sanitizeColor(color?: string | null, fallback = '#0F4C81'): string {
  const c = (color || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : fallback;
}

export function buildReceiptHtml(params: {
  invoiceNumber: string;
  dateStr: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  items: Array<{ name: string; sku?: string | null; quantity: number; unit_price: number; total: number }>;
  customerName?: string;
  customerDocument?: string | null;
  sellerName?: string | null;
  businessName: string;
  businessTaxId?: string | null;
  businessAddress?: string | null;
  businessPhone?: string | null;
  brandName?: string;
  primaryColor?: string | null;
  logoUrl?: string | null;
  cufe?: string | null;
  qrDataUrl?: string | null;
  settings?: Partial<OperationalSettings> | null;
}): string {
  const rc = params.settings?.receipt;
  const taxCfg = params.settings?.tax;
  const paper = rc?.paper_width || '80mm';
  const tpl = (rc?.template_style || 'classic') as DocumentTemplateStyle;
  const isA4 = paper === 'A4';
  const is58 = paper === '58mm';
  const isCompact = tpl === 'compact';
  const isModern = tpl === 'modern';
  const isEditorial = tpl === 'editorial';
  const widthCss = is58 ? '54mm' : isA4 ? '186mm' : '74mm';
  const fontSize = isCompact ? (is58 ? '9.5px' : '10.5px') : is58 ? '10.5px' : isA4 ? '12.5px' : '11.5px';
  const fontFamilyCss = isEditorial
    ? "Georgia, 'Times New Roman', serif"
    : isModern || isA4
    ? "'Segoe UI', system-ui, -apple-system, sans-serif"
    : "'Courier New', Courier, monospace";
  const primary = sanitizeColor(rc?.header_color || params.primaryColor, '#0F4C81');
  const headerExtraCss = isModern
    ? `background: ${primary}0D; border-left: 4px solid ${primary}; border-bottom: none; border-radius: 10px; padding: 10px 12px;`
    : isEditorial
    ? `border-top: 3px double ${primary}; border-bottom: 1.5px solid ${primary}; padding: 12px 6px;`
    : isCompact
    ? `border-bottom: 1px solid #334155; padding-bottom: 5px; margin-bottom: 6px;`
    : `border-bottom: ${isA4 ? `2.5px solid ${primary}` : `1.5px solid ${primary}`}; padding-bottom: ${isA4 ? '12px' : '8px'};`;
  const align = rc?.logo_alignment === 'left' || rc?.logo_alignment === 'right' ? rc.logo_alignment : 'center';
  const imgMargin = align === 'left' ? '0 auto 6px 0' : align === 'right' ? '0 0 6px auto' : '0 auto 6px';
  const displayName = params.businessName || params.brandName || 'Comercio';
  const safeDisplayName = escapeHtml(displayName);
  const safeLogoUrl = sanitizeImageUrl(params.logoUrl);
  const safeQrUrl = sanitizeImageUrl(params.qrDataUrl);
  const safeSignatureUrl = sanitizeImageUrl(rc?.signature_image_url);
  const safeStampUrl = sanitizeImageUrl(rc?.stamp_image_url);
  const initials = displayName.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'ERP';
  const fmt = (v: number) => formatMoney(v, params.settings);

  const logoBlock =
    rc?.show_logo !== false
      ? safeLogoUrl
        ? `<img src="${safeLogoUrl}" alt="logo" style="max-height:${isA4 ? '54px' : '44px'};max-width:140px;object-fit:contain;margin:${imgMargin};display:block;" />`
        : `<div style="width:${isA4 ? '48px' : '40px'};height:${isA4 ? '48px' : '40px'};border-radius:10px;background:${primary};color:#ffffff;font-weight:800;font-size:${isA4 ? '15px' : '13px'};display:inline-flex;align-items:center;justify-content:center;margin-bottom:6px;letter-spacing:-0.02em;">${initials}</div>`
      : '';

  const itemsRows = params.items
    .map(
      (it) => `
      <tr>
        <td style="padding:${isA4 ? '8px 6px' : '4px 0'};text-align:left;border-bottom:1px solid #e2e8f0;">
          <div style="font-weight:600;color:#0f172a;">${escapeHtml(it.name)}${rc?.show_sku && it.sku ? ` <span style="font-size:0.8em;color:#64748b;font-weight:500;">[${escapeHtml(it.sku)}]</span>` : ''}</div>
          <div style="color:#64748b;font-size:0.86em;">${it.quantity} × ${fmt(it.unit_price)}</div>
        </td>
        <td style="padding:${isA4 ? '8px 6px' : '4px 0'};text-align:right;white-space:nowrap;vertical-align:top;font-weight:600;border-bottom:1px solid #e2e8f0;">${fmt(it.total)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Comprobante ${escapeHtml(params.invoiceNumber)}</title>
  <style>
    @page { margin: ${isA4 ? '14mm' : '3mm'}; }
    * { box-sizing: border-box; }
    body {
      font-family: ${fontFamilyCss};
      width: ${widthCss};
      margin: 0 auto;
      padding: ${isCompact ? '6px 4px' : isA4 ? '14px' : '8px 6px'};
      color: #0f172a;
      background: #ffffff;
      font-size: ${fontSize};
      line-height: ${isCompact ? '1.25' : '1.4'};
    }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #94a3b8; margin: ${isCompact ? '5px 0' : '9px 0'}; }
    .header-box {
      text-align: ${align};
      ${headerExtraCss}
      margin-bottom: ${isCompact ? '6px' : isA4 ? '12px' : '8px'};
    }
    tbody tr:nth-child(even) { background: ${isCompact ? '#f8fafc' : 'transparent'}; }
    .watermark {
      position: fixed;
      top: 44%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-32deg);
      font-size: ${isA4 ? '46px' : '22px'};
      font-weight: 900;
      letter-spacing: 0.14em;
      color: rgba(15, 23, 42, 0.065);
      pointer-events: none;
      white-space: nowrap;
      z-index: 0;
    }
    .badge-doc {
      display: inline-block;
      margin-top: 5px;
      padding: 2px 8px;
      border-radius: 999px;
      background: ${isA4 ? primary : '#f1f5f9'};
      color: ${isA4 ? '#ffffff' : '#0f172a'};
      font-weight: 700;
      font-size: 0.9em;
    }
    .meta-grid {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 7px 9px;
      margin: 8px 0;
      font-size: 0.92em;
    }
    table { width: 100%; border-collapse: collapse; }
    th {
      font-size: 0.85em;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #475569;
      border-bottom: 1.5px solid #cbd5e1;
      padding-bottom: 4px;
    }
    .tot-row td { padding: 3px 0; }
    .grand td {
      font-weight: 800;
      font-size: 1.18em;
      padding-top: 6px;
      border-top: 1.5px solid #0f172a;
      color: ${isA4 ? primary : '#0f172a'};
    }
    .qr-box {
      margin-top: 10px;
      padding: 8px;
      border: 1px dashed #cbd5e1;
      border-radius: 10px;
      background: #f8fafc;
      text-align: center;
    }
    .warranty {
      margin-top: 8px;
      padding: 6px 8px;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 6px;
      font-size: 0.82em;
      color: #78350f;
    }
  </style>
</head>
<body>
  ${rc?.show_watermark ? `<div class="watermark">${escapeHtml(rc.watermark_text || displayName)}</div>` : ''}
  <div class="header-box" style="position:relative;z-index:1;">
    ${logoBlock}
    <div style="font-weight:800;font-size:1.2em;letter-spacing:0.01em;color:${primary};">${safeDisplayName}</div>
    ${rc?.show_tax_id !== false && params.businessTaxId ? `<div style="color:#334155;">NIT / ID: ${escapeHtml(params.businessTaxId)}</div>` : ''}
    ${rc?.show_address !== false && params.businessAddress ? `<div style="color:#475569;">${escapeHtml(params.businessAddress)}</div>` : ''}
    ${rc?.show_phone !== false && params.businessPhone ? `<div style="color:#475569;">Tel: ${escapeHtml(params.businessPhone)}</div>` : ''}
    ${rc?.header_text ? `<div style="margin-top:4px;font-size:0.88em;color:#334155;font-weight:600;">${escapeHtml(rc.header_text)}</div>` : ''}
    <div><span class="badge-doc">${escapeHtml(params.invoiceNumber)}</span></div>
  </div>

  <div class="meta-grid" style="position:relative;z-index:1;">
    <div><strong>Fecha:</strong> ${escapeHtml(params.dateStr)}</div>
    ${params.customerName ? `<div><strong>Cliente:</strong> ${escapeHtml(params.customerName)}</div>` : ''}
    ${rc?.show_customer_doc !== false && params.customerDocument ? `<div><strong>Doc / NIT:</strong> ${escapeHtml(params.customerDocument)}</div>` : ''}
    ${rc?.show_seller !== false && params.sellerName ? `<div><strong>Atendido por:</strong> ${escapeHtml(params.sellerName)}</div>` : ''}
    ${rc?.show_payment_method !== false ? `<div><strong>Pago:</strong> ${escapeHtml(params.paymentMethod)}</div>` : ''}
  </div>

  <table>
    <thead>
      <tr>
        <th style="text-align:left;">Descripción</th>
        <th style="text-align:right;">Total</th>
      </tr>
    </thead>
    <tbody>${itemsRows}</tbody>
  </table>

  <div class="divider"></div>
  <table>
    <tr class="tot-row"><td>Subtotal</td><td style="text-align:right;">${fmt(params.subtotal)}</td></tr>
    ${params.discount > 0 ? `<tr class="tot-row"><td>Descuento</td><td style="text-align:right;color:#dc2626;">-${fmt(params.discount)}</td></tr>` : ''}
    ${rc?.show_tax_breakdown !== false && params.tax > 0 ? `<tr class="tot-row"><td>${escapeHtml(taxCfg?.name || 'IVA')} (${taxCfg?.default_rate ?? 19}%)</td><td style="text-align:right;">${fmt(params.tax)}</td></tr>` : ''}
    <tr class="tot-row grand"><td>TOTAL</td><td style="text-align:right;">${fmt(params.total)}</td></tr>
  </table>

  ${
    rc?.show_qr !== false && safeQrUrl
      ? `<div class="qr-box">
          <img src="${safeQrUrl}" alt="QR comprobante" style="width:${is58 ? '92px' : '112px'};height:${is58 ? '92px' : '112px'};display:block;margin:0 auto;" />
          <div style="font-size:0.78em;color:#475569;margin-top:4px;font-weight:600;">Escanea para verificar comprobante</div>
          ${params.cufe ? `<div style="word-break:break-all;font-size:0.7em;color:#64748b;margin-top:4px;"><strong>CUFE:</strong> ${escapeHtml(params.cufe)}</div>` : ''}
        </div>`
      : params.cufe
      ? `<div class="divider"></div><div style="word-break:break-all;font-size:0.76em;color:#475569;"><strong>CUFE:</strong> ${escapeHtml(params.cufe)}</div>`
      : ''
  }

  ${
    rc?.show_signature
      ? `<div style="margin-top:16px;padding-top:10px;display:flex;align-items:flex-end;justify-content:center;gap:18px;flex-wrap:wrap;">
          <div style="text-align:center;min-width:120px;">
            ${safeSignatureUrl ? `<img src="${safeSignatureUrl}" alt="Firma" style="max-height:${isA4 ? '54px' : '38px'};max-width:150px;object-fit:contain;display:block;margin:0 auto 4px;" />` : '<div style="height:28px;"></div>'}
            <div style="border-top:1px solid #334155;padding-top:3px;font-size:0.8em;font-weight:600;color:#334155;">${escapeHtml(rc.signature_label || 'Firma Autorizada')}</div>
          </div>
          ${safeStampUrl ? `<img src="${safeStampUrl}" alt="Sello" style="max-height:${isA4 ? '62px' : '44px'};max-width:74px;object-fit:contain;opacity:0.88;" />` : ''}
        </div>`
      : ''
  }
  ${rc?.warranty_text ? `<div class="center warranty">${escapeHtml(rc.warranty_text)}</div>` : ''}
  ${rc?.footer_text ? `<div class="center" style="margin-top:10px;font-weight:700;font-size:0.95em;">${escapeHtml(rc.footer_text)}</div>` : ''}
  ${rc?.social_footer ? `<div class="center" style="margin-top:5px;font-size:0.82em;color:#475569;">${escapeHtml(rc.social_footer)}</div>` : ''}
</body>
</html>`;
}

export function buildCommercialDocHtml(params: {
  docType: 'QUOTE' | 'WORK_ORDER' | 'DELIVERY_NOTE' | 'WARRANTY' | string;
  docNumber: string;
  statusLabel: string;
  dateStr: string;
  validUntil?: string | null;
  warrantyDays?: number | null;
  customerName: string;
  customerDocument?: string | null;
  customerPhone?: string | null;
  items: Array<{ name: string; sku?: string | null; quantity: number; unit_price: number; total?: number }>;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string | null;
  terms?: string | null;
  businessName: string;
  businessTaxId?: string | null;
  businessAddress?: string | null;
  businessPhone?: string | null;
  primaryColor?: string | null;
  logoUrl?: string | null;
  settings?: Partial<OperationalSettings> | null;
}): string {
  const isDelivery = params.docType === 'DELIVERY_NOTE';
  const isWarranty = params.docType === 'WARRANTY';
  const titles: Record<string, string> = {
    QUOTE: 'COTIZACIÓN COMERCIAL',
    WORK_ORDER: 'ORDEN DE SERVICIO / TRABAJO',
    DELIVERY_NOTE: 'REMISIÓN DE ENTREGA (SIN PRECIOS)',
    WARRANTY: 'CERTIFICADO DE GARANTÍA COMERCIAL',
  };
  const title = titles[params.docType] || 'DOCUMENTO COMERCIAL';
  const primary = sanitizeColor(params.settings?.receipt?.header_color || params.primaryColor, '#0F4C81');
  const rc = params.settings?.receipt;
  const safeLogo = sanitizeImageUrl(params.logoUrl);
  const safeSig = sanitizeImageUrl(rc?.signature_image_url);
  const safeStamp = sanitizeImageUrl(rc?.stamp_image_url);
  const fmt = (v: number) => formatMoney(v, params.settings);

  const rows = params.items
    .map(
      (it) => `<tr>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;">
          <strong>${escapeHtml(it.name)}</strong>${it.sku ? `<div style="font-size:11px;color:#64748b;">SKU: ${escapeHtml(it.sku)}</div>` : ''}
        </td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center;">${it.quantity}</td>
        ${!isDelivery ? `<td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;">${fmt(it.unit_price)}</td>` : ''}
        ${!isDelivery ? `<td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${fmt(it.total ?? it.quantity * it.unit_price)}</td>` : ''}
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8" /><title>${escapeHtml(params.docNumber)}</title>
<style>
  @page { margin: 14mm; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; color: #0f172a; max-width: 780px; margin: 0 auto; padding: 18px; font-size: 13px; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; }
  th { background: #f8fafc; text-transform: uppercase; font-size: 11px; color: #475569; padding: 8px; border-bottom: 2px solid ${primary}; }
</style></head><body>
  <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid ${primary};padding-bottom:14px;">
    <div>
      ${safeLogo ? `<img src="${safeLogo}" style="max-height:52px;margin-bottom:6px;display:block;" />` : ''}
      <div style="font-size:19px;font-weight:800;color:${primary};">${escapeHtml(params.businessName)}</div>
      ${params.businessTaxId ? `<div style="color:#475569;">NIT/ID: ${escapeHtml(params.businessTaxId)}</div>` : ''}
      ${params.businessAddress ? `<div style="color:#64748b;font-size:12px;">${escapeHtml(params.businessAddress)} ${params.businessPhone ? `· Tel: ${escapeHtml(params.businessPhone)}` : ''}</div>` : ''}
    </div>
    <div style="text-align:right;">
      <div style="font-size:11px;font-weight:800;letter-spacing:0.06em;color:${primary};">${escapeHtml(title)}</div>
      <div style="font-size:22px;font-weight:900;margin-top:2px;">${escapeHtml(params.docNumber)}</div>
      <div style="font-size:12px;color:#475569;">Fecha: ${escapeHtml(params.dateStr)} · Estado: <strong>${escapeHtml(params.statusLabel)}</strong></div>
      ${params.validUntil ? `<div style="font-size:12px;color:#b45309;font-weight:600;">Válida hasta: ${escapeHtml(params.validUntil)}</div>` : ''}
      ${isWarranty && params.warrantyDays ? `<div style="font-size:12px;color:#059669;font-weight:700;">Cobertura: ${params.warrantyDays} días calendario</div>` : ''}
    </div>
  </div>

  <div style="margin-top:14px;padding:10px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
    <div><strong>Cliente:</strong> ${escapeHtml(params.customerName)}</div>
    ${params.customerDocument ? `<div><strong>Documento:</strong> ${escapeHtml(params.customerDocument)}</div>` : ''}
    ${params.customerPhone ? `<div><strong>Teléfono:</strong> ${escapeHtml(params.customerPhone)}</div>` : ''}
  </div>

  <table>
    <thead><tr>
      <th style="text-align:left;">Descripción</th>
      <th style="text-align:center;">Cant.</th>
      ${!isDelivery ? '<th style="text-align:right;">V. Unitario</th><th style="text-align:right;">Total</th>' : ''}
    </tr></thead>
    <tbody>${rows}</tbody>
  </table>

  ${
    !isDelivery
      ? `<div style="margin-top:14px;margin-left:auto;max-width:260px;">
          <div style="display:flex;justify-content:space-between;padding:4px 0;"><span>Subtotal</span><strong>${fmt(params.subtotal)}</strong></div>
          ${params.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#dc2626;"><span>Descuento</span><strong>-${fmt(params.discount)}</strong></div>` : ''}
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-top:2px solid #0f172a;font-size:16px;color:${primary};"><strong>TOTAL</strong><strong>${fmt(params.total)}</strong></div>
        </div>`
      : ''
  }

  ${params.notes ? `<div style="margin-top:14px;padding:10px;border-left:3px solid ${primary};background:#f8fafc;"><strong>Observaciones:</strong> ${escapeHtml(params.notes)}</div>` : ''}
  ${params.terms ? `<div style="margin-top:10px;font-size:11.5px;color:#475569;"><strong>Condiciones:</strong> ${escapeHtml(params.terms)}</div>` : ''}

  <div style="margin-top:36px;display:flex;justify-content:space-around;gap:28px;align-items:flex-end;">
    <div style="text-align:center;min-width:190px;">
      ${rc?.show_signature && safeSig ? `<img src="${safeSig}" style="max-height:54px;display:block;margin:0 auto 4px;" />` : '<div style="height:36px;"></div>'}
      <div style="border-top:1px solid #334155;padding-top:4px;font-size:12px;font-weight:600;">${escapeHtml(rc?.signature_label || 'Firma Autorizada')}</div>
    </div>
    ${rc?.show_signature && safeStamp ? `<img src="${safeStamp}" style="max-height:66px;opacity:0.88;" />` : ''}
    <div style="text-align:center;min-width:190px;">
      <div style="height:36px;"></div>
      <div style="border-top:1px solid #334155;padding-top:4px;font-size:12px;font-weight:600;">${isDelivery ? 'Recibido a Satisfacción (Nombre y CC)' : 'Aceptación del Cliente'}</div>
    </div>
  </div>
</body></html>`;
}
