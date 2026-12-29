/**
 * Motor centralizado de rutas empresariales Multi-Sede (/b/:businessId/<modulo>),
 * redirecciones seguras (?next=), y captura de parámetros de campaña (UTM / ref).
 */

export type BusinessModuleSlug =
  | 'principal'
  | 'analitica'
  | 'reportes-bi'
  | 'punto-de-venta'
  | 'inventario'
  | 'disponibilidad'
  | 'marcas'
  | 'categorias'
  | 'compras'
  | 'proveedores'
  | 'clientes'
  | 'cotizaciones'
  | 'devoluciones'
  | 'pagos-online'
  | 'facturacion-dian'
  | 'mapa-sedes'
  | 'contabilidad'
  | 'mi-plan'
  | 'roles-permisos'
  | 'sesiones'
  | 'configuracion';

export const LEGACY_TO_CANONICAL_SLUG: Record<string, BusinessModuleSlug> = {
  dashboard: 'principal',
  principal: 'principal',
  analytics: 'analitica',
  analitica: 'analitica',
  'bi-builder': 'reportes-bi',
  'reportes-bi': 'reportes-bi',
  sales: 'punto-de-venta',
  'punto-de-venta': 'punto-de-venta',
  products: 'inventario',
  inventory: 'inventario',
  inventario: 'inventario',
  'global-stock': 'disponibilidad',
  disponibilidad: 'disponibilidad',
  brands: 'marcas',
  marcas: 'marcas',
  categories: 'categorias',
  categorias: 'categorias',
  purchases: 'compras',
  compras: 'compras',
  suppliers: 'proveedores',
  proveedores: 'proveedores',
  customers: 'clientes',
  clientes: 'clientes',
  quotes: 'cotizaciones',
  cotizaciones: 'cotizaciones',
  returns: 'devoluciones',
  devoluciones: 'devoluciones',
  'payment-links': 'pagos-online',
  'pagos-online': 'pagos-online',
  'electronic-invoicing': 'facturacion-dian',
  'facturacion-dian': 'facturacion-dian',
  'geo-map': 'mapa-sedes',
  'mapa-sedes': 'mapa-sedes',
  accounting: 'contabilidad',
  contabilidad: 'contabilidad',
  'my-plan': 'mi-plan',
  'mi-plan': 'mi-plan',
  roles: 'roles-permisos',
  'roles-permisos': 'roles-permisos',
  sessions: 'sesiones',
  sesiones: 'sesiones',
  config: 'configuracion',
  configuracion: 'configuracion',
};

export const MODULE_SLUG_TITLES: Record<BusinessModuleSlug, string> = {
  principal: 'Principal',
  analitica: 'Analítica BI',
  'reportes-bi': 'Constructor BI',
  'punto-de-venta': 'Punto de Venta',
  inventario: 'Inventario y Catálogo',
  disponibilidad: 'Disponibilidad Global',
  marcas: 'Marcas',
  categorias: 'Categorías',
  compras: 'Compras y Gastos',
  proveedores: 'Proveedores',
  clientes: 'Clientes',
  cotizaciones: 'Cotizaciones y Órdenes',
  devoluciones: 'Devoluciones',
  'pagos-online': 'Pagos en Línea',
  'facturacion-dian': 'Facturación Electrónica DIAN',
  'mapa-sedes': 'Mapa de Sedes',
  contabilidad: 'Puente Contable',
  'mi-plan': 'Mi Plan y Apariencia',
  'roles-permisos': 'Roles y Permisos',
  sesiones: 'Sesiones y Dispositivos',
  configuracion: 'Configuración',
};

const BUSINESS_PATH_REGEX = /^\/b\/([0-9a-fA-F-]{8,64})(?:\/([^/?#]+))?/;

export function extractBusinessIdFromPath(pathname: string): string | null {
  const match = pathname.match(BUSINESS_PATH_REGEX);
  return match?.[1] || null;
}

export function extractModuleSlugFromPath(pathname: string): BusinessModuleSlug | null {
  const match = pathname.match(BUSINESS_PATH_REGEX);
  if (match) {
    const raw = (match[2] || 'principal').toLowerCase();
    return LEGACY_TO_CANONICAL_SLUG[raw] || 'principal';
  }
  const cleanFirst = pathname.replace(/^\/+/, '').split('/')[0]?.toLowerCase() || '';
  return LEGACY_TO_CANONICAL_SLUG[cleanFirst] || null;
}

export function businessPath(
  businessId: string | null | undefined,
  moduleOrLegacy: string = 'principal',
  search?: string
): string {
  if (!businessId) return '/businesses';
  const cleanKey = moduleOrLegacy.replace(/^\/+/, '').toLowerCase();
  const slug = LEGACY_TO_CANONICAL_SLUG[cleanKey] || 'principal';
  const suffix = search ? (search.startsWith('?') ? search : `?${search}`) : '';
  return `/b/${encodeURIComponent(businessId)}/${slug}${suffix}`;
}

export function sanitizeNextUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return null;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower === '/login' ||
    lower.startsWith('/login?') ||
    lower.startsWith('/forgot-password') ||
    lower.startsWith('/reset-password') ||
    lower === '/'
  ) {
    return null;
  }
  return trimmed;
}

export interface UtmAttribution {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  ref?: string;
}

const UTM_STORAGE_KEY = '360partes_utm_attribution';
const UTM_KEYS: (keyof UtmAttribution)[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
];

export function captureUtmParams(search: string = window.location.search): UtmAttribution | null {
  try {
    const params = new URLSearchParams(search);
    const found: UtmAttribution = {};
    let hasAny = false;
    for (const key of UTM_KEYS) {
      const val = params.get(key)?.trim();
      if (val) {
        found[key] = val.slice(0, 80);
        hasAny = true;
      }
    }
    if (hasAny) {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
      return found;
    }
    const existing = sessionStorage.getItem(UTM_STORAGE_KEY);
    return existing ? (JSON.parse(existing) as UtmAttribution) : null;
  } catch {
    return null;
  }
}

export function formatUtmTag(utm: UtmAttribution | null): string {
  if (!utm) return '';
  const parts = [utm.utm_source, utm.utm_campaign, utm.ref].filter(Boolean);
  return parts.length > 0 ? ` (Origen: ${parts.join(' / ')})` : '';
}

const RESERVED_SUBDOMAINS = new Set([
  'www', 'api', 'app', 'admin', 'superadmin', 'mail', 'ftp', 'cdn', 'static',
  'assets', 'status', 'blog', 'docs', 'support', 'soporte', 'billing', 'pay',
  'checkout', 'staging', 'dev', 'test', 'demo', 'ns1', 'ns2', 'smtp', 'imap',
]);

export const ROOT_DOMAIN = '360partes.cloud';

/**
 * Detecta si el usuario está accediendo desde un subdominio propio de un dueño
 * (ej. automax.360partes.cloud -> "automax", o automax.localhost -> "automax" en dev).
 */
export function getTenantSubdomain(
  hostname: string = typeof window !== 'undefined' ? window.location.hostname : ''
): string | null {
  const clean = hostname.trim().toLowerCase();
  if (!clean) return null;

  if (clean.endsWith(`.${ROOT_DOMAIN}`)) {
    const sub = clean.slice(0, -(ROOT_DOMAIN.length + 1));
    if (sub && !sub.includes('.') && !RESERVED_SUBDOMAINS.has(sub)) {
      return sub;
    }
  }

  if (clean.endsWith('.localhost')) {
    const sub = clean.slice(0, -'.localhost'.length);
    if (sub && !sub.includes('.') && !RESERVED_SUBDOMAINS.has(sub)) {
      return sub;
    }
  }

  return null;
}

export function slugifySubdomain(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

