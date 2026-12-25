import { create } from 'zustand';

export type AppLanguage = 'es' | 'en';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  es: {
    'nav.home': 'Principal',
    'nav.analytics': 'Analítica BI',
    'nav.bi_builder': 'Constructor BI',
    'nav.pos': 'Punto de Venta',
    'nav.inventory_group': 'Inventario',
    'nav.management_group': 'Administración',
    'nav.availability': 'Disponibilidad Global',
    'nav.categories': 'Categorías',
    'nav.brands': 'Marcas',
    'nav.purchases': 'Compras y Gastos',
    'nav.customers': 'Clientes',
    'nav.quotes': 'Cotizaciones y Órdenes',
    'nav.suppliers': 'Proveedores',
    'nav.returns': 'Devoluciones',
    'nav.payments': 'Pagos Online y QR',
    'nav.fiscal': 'Facturación DIAN/Factus',
    'nav.geo_map': 'Mapa de Sedes',
    'nav.accounting': 'Puente Contable',
    'nav.my_plan': 'Mi Plan y Apariencia',
    'nav.config': 'Configuración',
    'settings.search_placeholder': 'Buscar ajuste (IVA, ticket, SMTP, cupón...)',
    'settings.cat.company': 'Empresa y Sedes',
    'settings.cat.sales': 'Ventas, Precios y Documentos',
    'settings.cat.channels': 'Canales y Automatización',
    'settings.cat.security': 'Seguridad e Integraciones',
    'settings.save': 'Guardar Cambios',
    'settings.saving': 'Guardando...',
    'bi.title': 'Constructor Visual de Reportes BI',
    'bi.subtitle': 'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel.',
    'bi.run': 'Ejecutar Reporte',
    'bi.save': 'Guardar Reporte',
    'portal.title': 'Portal de Clientes B2B',
    'portal.subtitle': 'Consulta tus facturas, XML DIAN, puntos acumulados, estado de órdenes y paga tus saldos en línea.',
    'portal.request_pin': 'Enviar código de acceso',
    'portal.verify_pin': 'Ingresar a mi cuenta',
    'portal.logout': 'Cerrar sesión',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.delete': 'Eliminar',
    'common.loading': 'Cargando...',
  },
  en: {
    'nav.home': 'Home',
    'nav.analytics': 'BI Analytics',
    'nav.bi_builder': 'BI Builder',
    'nav.pos': 'Point of Sale',
    'nav.inventory_group': 'Inventory',
    'nav.management_group': 'Management',
    'nav.availability': 'Global Stock',
    'nav.categories': 'Categories',
    'nav.brands': 'Brands',
    'nav.purchases': 'Purchases & Expenses',
    'nav.customers': 'Customers',
    'nav.quotes': 'Quotes & Orders',
    'nav.suppliers': 'Suppliers',
    'nav.returns': 'Returns',
    'nav.payments': 'Online Payments & QR',
    'nav.fiscal': 'E-Invoicing DIAN/Factus',
    'nav.geo_map': 'Branch Map',
    'nav.accounting': 'Accounting Bridge',
    'nav.my_plan': 'My Plan & Branding',
    'nav.config': 'Settings',
    'settings.search_placeholder': 'Search settings (tax, receipt, SMTP, coupon...)',
    'settings.cat.company': 'Company & Branches',
    'settings.cat.sales': 'Sales, Pricing & Docs',
    'settings.cat.channels': 'Channels & Automation',
    'settings.cat.security': 'Security & Integrations',
    'settings.save': 'Save Changes',
    'settings.saving': 'Saving...',
    'bi.title': 'Visual BI Report Builder',
    'bi.subtitle': 'Build custom charts and cross-tables, save your reports, and export to Excel.',
    'bi.run': 'Run Report',
    'bi.save': 'Save Report',
    'portal.title': 'B2B Customer Portal',
    'portal.subtitle': 'View invoices, e-invoice XML, loyalty points, order tracking, and pay balances online.',
    'portal.request_pin': 'Send access code',
    'portal.verify_pin': 'Sign in to my account',
    'portal.logout': 'Sign out',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.loading': 'Loading...',
  },
};

function getInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem('erp_lang');
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore
  }
  return 'es';
}

interface I18nState {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (key: string, fallback?: string) => string;
}

export const useI18nStore = create<I18nState>((set, get) => ({
  lang: getInitialLanguage(),
  setLang: (lang) => {
    try {
      localStorage.setItem('erp_lang', lang);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = lang;
      }
    } catch {
      // ignore
    }
    set({ lang });
  },
  toggleLang: () => {
    const next: AppLanguage = get().lang === 'es' ? 'en' : 'es';
    get().setLang(next);
  },
  t: (key, fallback) => {
    const lang = get().lang;
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.es[key] || fallback || key;
  },
}));

export function translateKey(lang: AppLanguage, key: string, fallback?: string): string {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.es[key] || fallback || key;
}
