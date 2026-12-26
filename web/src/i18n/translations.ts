import { create } from 'zustand';
import i18n, { getInitialLanguage, type AppLanguage } from './i18n';

export type { AppLanguage };
export { localizeVocabulary } from './i18n';

interface I18nState {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  t: (key: string, fallbackOrVars?: string | Record<string, unknown>) => string;
}

export const useI18nStore = create<I18nState>((set, get) => ({
  lang: getInitialLanguage(),
  setLang: (lang) => {
    try {
      localStorage.setItem('erp_lang', lang);
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.lang = lang;
      }
    } catch {
      // ignore
    }
    if (i18n.language !== lang) {
      void i18n.changeLanguage(lang);
    }
    set({ lang });
  },
  toggleLang: () => {
    const next: AppLanguage = get().lang === 'es' ? 'en' : 'es';
    get().setLang(next);
  },
  t: (key, fallbackOrVars) => {
    const lang = get().lang;
    if (typeof fallbackOrVars === 'string') {
      return i18n.t(key, { lng: lang, defaultValue: fallbackOrVars });
    }
    return i18n.t(key, { lng: lang, ...(fallbackOrVars || {}) });
  },
}));

export function translateKey(
  lang: AppLanguage,
  key: string,
  fallbackOrVars?: string | Record<string, unknown>
): string {
  if (typeof fallbackOrVars === 'string') {
    return i18n.t(key, { lng: lang, defaultValue: fallbackOrVars });
  }
  return i18n.t(key, { lng: lang, ...(fallbackOrVars || {}) });
}
