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
  qr_with_logo?: boolean;
  qr_style?: 'rounded' | 'classic';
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
  primaryColor?: string | null;
  logoUrl?: string | null;
  cufe?: string | null;
  qrDataUrl?: string | null;
  settings?: Partial<OperationalSettings> | null;
}): string {
  const rc = params.settings?.receipt;
  const taxCfg = params.settings?.tax;
  const paper = rc?.paper_width || '80mm';
  const isA4 = paper === 'A4';
  const is58 = paper === '58mm';
  const widthCss = is58 ? '54mm' : isA4 ? '186mm' : '74mm';
  const fontSize = is58 ? '10.5px' : isA4 ? '12.5px' : '11.5px';
  const primary = params.primaryColor || '#0F4C81';
  const displayName = params.businessName || params.brandName || 'Comercio';
  const initials = displayName.replace(/[^A-Za-z0-9]/g, '').slice(0, 3).toUpperCase() || 'ERP';
  const fmt = (v: number) => formatMoney(v, params.settings);

  const logoBlock =
    rc?.show_logo !== false
      ? params.logoUrl
        ? `<img src="${params.logoUrl}" alt="logo" style="max-height:${isA4 ? '54px' : '44px'};max-width:140px;object-fit:contain;margin:0 auto 6px;display:block;" />`
        : `<div style="width:${isA4 ? '48px' : '40px'};height:${isA4 ? '48px' : '40px'};border-radius:10px;background:${primary};color:#ffffff;font-weight:800;font-size:${isA4 ? '15px' : '13px'};display:inline-flex;align-items:center;justify-content:center;margin-bottom:6px;letter-spacing:-0.02em;">${initials}</div>`
      : '';

  const itemsRows = params.items
    .map(
      (it) => `
      <tr>
        <td style="padding:${isA4 ? '8px 6px' : '4px 0'};text-align:left;border-bottom:1px solid #e2e8f0;">
          <div style="font-weight:600;color:#0f172a;">${it.name}</div>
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
  <title>Comprobante ${params.invoiceNumber}</title>
  <style>
    @page { margin: ${isA4 ? '14mm' : '3mm'}; }
    * { box-sizing: border-box; }
    body {
      font-family: ${isA4 ? "'Segoe UI', system-ui, -apple-system, sans-serif" : "'Courier New', Courier, monospace"};
      width: ${widthCss};
      margin: 0 auto;
      padding: ${isA4 ? '14px' : '8px 6px'};
      color: #0f172a;
      background: #ffffff;
      font-size: ${fontSize};
      line-height: 1.4;
    }
    .center { text-align: center; }
    .divider { border-top: 1px dashed #94a3b8; margin: 9px 0; }
    .header-box {
      ${isA4 ? `border-bottom: 2px solid ${primary}; padding-bottom: 12px; margin-bottom: 12px;` : ''}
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
  <div class="center header-box">
    ${logoBlock}
    <div style="font-weight:800;font-size:1.2em;letter-spacing:0.01em;">${displayName}</div>
    ${rc?.show_tax_id !== false && params.businessTaxId ? `<div style="color:#334155;">NIT / ID: ${params.businessTaxId}</div>` : ''}
    ${rc?.show_address !== false && params.businessAddress ? `<div style="color:#475569;">${params.businessAddress}</div>` : ''}
    ${rc?.show_phone !== false && params.businessPhone ? `<div style="color:#475569;">Tel: ${params.businessPhone}</div>` : ''}
    ${rc?.header_text ? `<div style="margin-top:4px;font-size:0.88em;color:#334155;font-weight:600;">${rc.header_text}</div>` : ''}
    <div><span class="badge-doc">${params.invoiceNumber}</span></div>
  </div>

  <div class="meta-grid">
    <div><strong>Fecha:</strong> ${params.dateStr}</div>
    ${params.customerName ? `<div><strong>Cliente:</strong> ${params.customerName}</div>` : ''}
    ${rc?.show_payment_method !== false ? `<div><strong>Pago:</strong> ${params.paymentMethod}</div>` : ''}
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
    ${rc?.show_tax_breakdown !== false && params.tax > 0 ? `<tr class="tot-row"><td>${taxCfg?.name || 'IVA'} (${taxCfg?.default_rate ?? 19}%)</td><td style="text-align:right;">${fmt(params.tax)}</td></tr>` : ''}
    <tr class="tot-row grand"><td>TOTAL</td><td style="text-align:right;">${fmt(params.total)}</td></tr>
  </table>

  ${
    rc?.show_qr !== false && params.qrDataUrl
      ? `<div class="qr-box">
          <img src="${params.qrDataUrl}" alt="QR comprobante" style="width:${is58 ? '92px' : '112px'};height:${is58 ? '92px' : '112px'};display:block;margin:0 auto;" />
          <div style="font-size:0.78em;color:#475569;margin-top:4px;font-weight:600;">Escanea para verificar comprobante</div>
          ${params.cufe ? `<div style="word-break:break-all;font-size:0.7em;color:#64748b;margin-top:4px;"><strong>CUFE:</strong> ${params.cufe}</div>` : ''}
        </div>`
      : params.cufe
      ? `<div class="divider"></div><div style="word-break:break-all;font-size:0.76em;color:#475569;"><strong>CUFE:</strong> ${params.cufe}</div>`
      : ''
  }

  ${rc?.warranty_text ? `<div class="center warranty">${rc.warranty_text}</div>` : ''}
  ${rc?.footer_text ? `<div class="center" style="margin-top:10px;font-weight:700;font-size:0.95em;">${rc.footer_text}</div>` : ''}
</body>
</html>`;
}
