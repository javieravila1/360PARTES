import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import esTranslations from "./locales/es.json";
import enTranslations from "./locales/en.json";

export type AppLanguage = "es" | "en";

export function getInitialLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem("erp_lang");
    if (saved === "en" || saved === "es") return saved;
  } catch {
    // ignore storage errors in restricted environments
  }
  return "es";
}

/**
 * Modo pseudo-traducción (⟪...⟫) para QA visual instantáneo:
 * Actívalo agregando `?pseudo=1` a la URL (o `localStorage.setItem('erp_i18n_pseudo', '1')`)
 * y desactívalo con `?pseudo=0`. Todo texto sin `⟪...⟫` está hardcodeado o viene del backend.
 */
export function isPseudoI18nEnabled(): boolean {
  try {
    if (typeof window !== "undefined" && window.location?.search) {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("pseudo");
      if (q === "1" || q === "true") {
        localStorage.setItem("erp_i18n_pseudo", "1");
        return true;
      }
      if (q === "0" || q === "false") {
        localStorage.removeItem("erp_i18n_pseudo");
        return false;
      }
    }
    return localStorage.getItem("erp_i18n_pseudo") === "1";
  } catch {
    return false;
  }
}

export function wrapPseudoMap(
  source: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(source)) {
    out[k] = `⟪${v}⟫`;
  }
  return out;
}

const VOCABULARY_ES_TO_EN: Record<string, string> = {
  negocio: "Branch",
  negocios: "Branches",
  sede: "Branch",
  sedes: "Branches",
  sucursal: "Branch",
  sucursales: "Branches",
  bodega: "Warehouse",
  bodegas: "Warehouses",
  tienda: "Store",
  tiendas: "Stores",
  local: "Store",
  locales: "Stores",
  taller: "Workshop",
  talleres: "Workshops",
  farmacia: "Pharmacy",
  farmacias: "Pharmacies",
  producto: "Product",
  productos: "Products",
  artículo: "Item",
  artículos: "Items",
  articulo: "Item",
  articulos: "Items",
  repuesto: "Spare Part",
  repuestos: "Spare Parts",
  referencia: "Item",
  referencias: "Items",
  servicio: "Service",
  servicios: "Services",
  medicamento: "Medicine",
  medicamentos: "Medicines",
  prenda: "Garment",
  prendas: "Garments",
  herramienta: "Tool",
  herramientas: "Tools",
  "gestión comercial": "Commercial Management",
  "entorno de pruebas qa completo": "Full QA Test Environment",
};

/**
 * Localiza términos de vocabulario dinámico configurado por el dueño
 * (ej. "Bodegas" -> "Warehouses", "Artículos" -> "Items") preservando capitalización.
 */
export function localizeVocabulary(
  raw: string | undefined | null,
  lang: AppLanguage,
): string {
  if (!raw) return "";
  if (lang !== "en") return raw;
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
  const pseudo = isPseudoI18nEnabled();
  const isDev = Boolean(import.meta.env?.DEV);

  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = initialLang;
  }

  void i18n.use(initReactI18next).init({
    resources: {
      es: {
        translation: pseudo ? wrapPseudoMap(esTranslations) : esTranslations,
      },
      en: {
        translation: pseudo ? wrapPseudoMap(enTranslations) : enTranslations,
      },
    },
    lng: initialLang,
    fallbackLng: "es",
    keySeparator: false,
    nsSeparator: false,
    interpolation: {
      escapeValue: false,
    },
    returnEmptyString: false,
    saveMissing: isDev,
    missingKeyHandler: isDev
      ? (lngs, _ns, key) => {
          console.error(
            `%c[i18n MISSING KEY]%c (${lngs.join(",")}) "${key}"`,
            "background:#dc2626;color:#fff;font-weight:700;padding:2px 6px;border-radius:4px;",
            "color:#f87171;font-weight:600;",
          );
        }
      : undefined,
  });
}

export default i18n;
