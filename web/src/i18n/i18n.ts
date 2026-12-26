import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import esTranslations from './locales/es.json';
import enTranslations from './locales/en.json';

export type AppLanguage = 'es' | 'en';

export function getInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem('erp_lang');
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore storage errors in restricted environments
  }
  return 'es';
}

const VOCABULARY_ES_TO_EN: Record<string, string> = {
  negocio: 'Branch',
  negocios: 'Branches',
  sede: 'Branch',
  sedes: 'Branches',
  sucursal: 'Branch',
  sucursales: 'Branches',
  bodega: 'Warehouse',
  bodegas: 'Warehouses',
  tienda: 'Store',
  tiendas: 'Stores',
  local: 'Store',
  locales: 'Stores',
  taller: 'Workshop',
  talleres: 'Workshops',
  farmacia: 'Pharmacy',
  farmacias: 'Pharmacies',
  producto: 'Product',
  productos: 'Products',
  artículo: 'Item',
  artículos: 'Items',
  articulo: 'Item',
  articulos: 'Items',
  repuesto: 'Spare Part',
  repuestos: 'Spare Parts',
  referencia: 'Item',
  referencias: 'Items',
  servicio: 'Service',
  servicios: 'Services',
  medicamento: 'Medicine',
  medicamentos: 'Medicines',
  prenda: 'Garment',
  prendas: 'Garments',
  herramienta: 'Tool',
  herramientas: 'Tools',
  'gestión comercial': 'Commercial Management',
  'entorno de pruebas qa completo': 'Full QA Test Environment',
};

/**
 * Localiza términos de vocabulario dinámico configurado por el dueño
 * (ej. "Bodegas" -> "Warehouses", "Artículos" -> "Items") preservando capitalización.
 */
export function localizeVocabulary(raw: string | undefined | null, lang: AppLanguage): string {
  if (!raw) return '';
  if (lang !== 'en') return raw;
  const trimmed = raw.trim();
  const hit = VOCABULARY_ES_TO_EN[trimmed.toLowerCase()];
  if (!hit) return raw;
  if (trimmed === trimmed.toUpperCase() && trimmed !== trimmed.toLowerCase()) {
    return hit.toUpperCase();
  }
  if (trimmed === trimmed.toLowerCase()) {
    return hit.toLowerCase();
  }
  return hit;
}

if (!i18n.isInitialized) {
  const initialLang = getInitialLanguage();
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = initialLang;
  }
  void i18n.use(initReactI18next).init({
    resources: {
      es: { translation: esTranslations },
      en: { translation: enTranslations },
    },
    lng: initialLang,
    fallbackLng: 'es',
    keySeparator: false,
    nsSeparator: false,
    interpolation: {
      escapeValue: false,
    },
    returnEmptyString: false,
  });
}

export default i18n;
