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

export interface ReceiptSettings {
  paper_width: '58mm' | '80mm' | 'A4' | string;
  show_logo: boolean;
  show_tax_id: boolean;
  show_address: boolean;
  show_phone: boolean;
  show_tax_breakdown: boolean;
  show_payment_method: boolean;
  show_qr: boolean;
  header_text: string;
  footer_text: string;
  warranty_text: string;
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
  inventory_rules: InventoryRulesSettings;
  catalogs: CatalogsSettings;
  custom_fields_schema: CustomFieldDef[];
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

export function buildReceiptHtml(params: {
  invoiceNumber: string;
  dateStr: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  items: Array<{ name: string; quantity: number; unit_price: number; total: number }>;
  customerName?: string;
  businessName: string;
  businessTaxId?: string | null;
  businessAddress?: string | null;
  businessPhone?: string | null;
  brandName?: string;
  logoUrl?: string | null;
  cufe?: string | null;
  qrDataUrl?: string | null;
  settings?: Partial<OperationalSettings> | null;
}): string {
  const rc = params.settings?.receipt;
  const taxCfg = params.settings?.tax;
  const paper = rc?.paper_width || '80mm';
  const widthCss = paper === '58mm' ? '56mm' : paper === 'A4' ? '190mm' : '76mm';
  const fontSize = paper === '58mm' ? '11px' : paper === 'A4' ? '13px' : '12px';
  const fmt = (v: number) => formatMoney(v, params.settings);

  const itemsRows = params.items
    .map(
      (it) => `
      <tr>
        <td style="padding:3px 0;text-align:left;">${it.name}<br/><span style="color:#64748b;font-size:0.85em;">${it.quantity} x ${fmt(it.unit_price)}</span></td>
        <td style="padding:3px 0;text-align:right;white-space:nowrap;vertical-align:top;">${fmt(it.total)}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Comprobante ${params.invoiceNumber}</title>
  <style>
    @page { margin: ${paper === 'A4' ? '14mm' : '2mm'}; }
    body { font-family: ${paper === 'A4' ? 'system-ui, -apple-system, sans-serif' : "'Courier New', monospace"}; width: ${widthCss}; margin: 0 auto; color: #0f172a; font-size: ${fontSize}; }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #94a3b8; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; }
    .tot-row td { padding: 2px 0; }
    .grand { font-weight: 700; font-size: 1.15em; }
  </style>
</head>
<body>
  <div class="center">
    ${rc?.show_logo !== false && params.logoUrl ? `<img src="${params.logoUrl}" alt="logo" style="max-height:44px;max-width:140px;object-fit:contain;margin-bottom:4px;" />` : ''}
    <div style="font-weight:700;font-size:1.15em;">${params.businessName || params.brandName || 'Comercio'}</div>
    ${rc?.show_tax_id !== false && params.businessTaxId ? `<div>NIT/ID: ${params.businessTaxId}</div>` : ''}
    ${rc?.show_address !== false && params.businessAddress ? `<div>${params.businessAddress}</div>` : ''}
    ${rc?.show_phone !== false && params.businessPhone ? `<div>Tel: ${params.businessPhone}</div>` : ''}
    ${rc?.header_text ? `<div style="margin-top:4px;font-size:0.9em;">${rc.header_text}</div>` : ''}
  </div>
  <div class="divider"></div>
  <div><strong>Doc:</strong> ${params.invoiceNumber}</div>
  <div><strong>Fecha:</strong> ${params.dateStr}</div>
  ${params.customerName ? `<div><strong>Cliente:</strong> ${params.customerName}</div>` : ''}
  ${rc?.show_payment_method !== false ? `<div><strong>Pago:</strong> ${params.paymentMethod}</div>` : ''}
  <div class="divider"></div>
  <table>
    <thead><tr><th style="text-align:left;padding-bottom:4px;">Descripción</th><th style="text-align:right;padding-bottom:4px;">Total</th></tr></thead>
    <tbody>${itemsRows}</tbody>
  </table>
  <div class="divider"></div>
  <table>
    <tr class="tot-row"><td>Subtotal</td><td style="text-align:right;">${fmt(params.subtotal)}</td></tr>
    ${params.discount > 0 ? `<tr class="tot-row"><td>Descuento</td><td style="text-align:right;">-${fmt(params.discount)}</td></tr>` : ''}
    ${rc?.show_tax_breakdown !== false && params.tax > 0 ? `<tr class="tot-row"><td>${taxCfg?.name || 'Impuesto'}</td><td style="text-align:right;">${fmt(params.tax)}</td></tr>` : ''}
    <tr class="tot-row grand"><td>TOTAL</td><td style="text-align:right;">${fmt(params.total)}</td></tr>
  </table>
  ${params.cufe ? `<div class="divider"></div><div style="word-break:break-all;font-size:0.78em;"><strong>CUFE:</strong> ${params.cufe}</div>` : ''}
  ${rc?.show_qr !== false && params.qrDataUrl ? `<div class="center" style="margin-top:8px;"><img src="${params.qrDataUrl}" style="width:110px;height:110px;" /></div>` : ''}
  ${rc?.warranty_text ? `<div class="divider"></div><div class="center" style="font-size:0.85em;">${rc.warranty_text}</div>` : ''}
  ${rc?.footer_text ? `<div class="center" style="margin-top:6px;font-weight:600;">${rc.footer_text}</div>` : ''}
</body>
</html>`;
}
