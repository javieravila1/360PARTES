import { useEffect } from 'react';
import { useI18nStore } from './translations';
import { translateUiTextToEn } from './fullDictionary';

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, Record<string, string>>();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'SVG', 'PATH', 'NOSCRIPT']);
const TRANSLATABLE_ATTRS = ['placeholder', 'title', 'aria-label', 'data-sys-tooltip'];
let originalDocumentTitle: string | null = null;

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest('[data-no-translate="true"], [data-landing-root="true"]')) return true;
  return false;
}

function applyToTextNode(node: Text, lang: 'es' | 'en') {
  const parent = node.parentElement;
  if (shouldSkipElement(parent)) return;

  if (lang === 'es') {
    const orig = originalTextMap.get(node);
    if (orig !== undefined && node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
    return;
  }

  // lang === 'en'
  const current = node.nodeValue || '';
  const orig = originalTextMap.get(node);
  const source = orig !== undefined ? orig : current;

  // Si React re-renderizó el nodo con un texto nuevo diferente al ya traducido, actualizar fuente original
  const candidate =
    orig !== undefined && current !== orig && translateUiTextToEn(orig) !== current
      ? current
      : source;

  const translated = translateUiTextToEn(candidate);
  if (translated && translated !== current) {
    originalTextMap.set(node, candidate);
    node.nodeValue = translated;
  }
}

function applyToElementAttrs(el: Element, lang: 'es' | 'en') {
  if (shouldSkipElement(el)) return;

  if (lang === 'es') {
    const saved = originalAttrMap.get(el);
    if (!saved) return;
    for (const [attr, origVal] of Object.entries(saved)) {
      if (el.getAttribute(attr) !== origVal) {
        el.setAttribute(attr, origVal);
      }
    }
    return;
  }

  for (const attr of TRANSLATABLE_ATTRS) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    const saved = originalAttrMap.get(el) || {};
    const source = saved[attr] !== undefined && translateUiTextToEn(saved[attr]) === val ? saved[attr] : val;
    const translated = translateUiTextToEn(source);
    if (translated && translated !== val) {
      saved[attr] = source;
      originalAttrMap.set(el, saved);
      el.setAttribute(attr, translated);
    }
  }
}

function translateSubtree(root: Node, lang: 'es' | 'en') {
  if (root.nodeType === Node.TEXT_NODE) {
    applyToTextNode(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

  const rootEl = root.nodeType === Node.DOCUMENT_NODE ? document.body : (root as Element);
  if (!rootEl || shouldSkipElement(rootEl)) return;

  applyToElementAttrs(rootEl, lang);

  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let cur: Node | null = walker.nextNode();
  while (cur) {
    if (cur.nodeType === Node.TEXT_NODE) {
      applyToTextNode(cur as Text, lang);
    } else if (cur.nodeType === Node.ELEMENT_NODE) {
      applyToElementAttrs(cur as Element, lang);
    }
    cur = walker.nextNode();
  }
}

/**
 * Motor global bidireccional ES <-> EN montado en App.tsx.
 * Traduce instantáneamente todo el DOM activo (incluyendo modales, drawers,
 * tablas, selects y toasts) y restaura el español original sin pérdidas al volver a ES.
 */
export default function GlobalDomTranslator() {
  const lang = useI18nStore((s) => s.lang);

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'es';

    // Traducir / restaurar document.title
    if (lang === 'en') {
      const curTitle = document.title;
      const srcTitle =
        originalDocumentTitle !== null && translateUiTextToEn(originalDocumentTitle) === curTitle
          ? originalDocumentTitle
          : curTitle;
      const trTitle = translateUiTextToEn(srcTitle);
      if (trTitle && trTitle !== curTitle) {
        originalDocumentTitle = srcTitle;
        document.title = trTitle;
      }
    } else if (originalDocumentTitle !== null && document.title !== originalDocumentTitle) {
      document.title = originalDocumentTitle;
    }

    translateSubtree(document.body, lang);

    if (lang !== 'en') return;

    const pending = new Set<Node>();
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const flush = () => {
      timerId = null;
      const nodes = Array.from(pending);
      pending.clear();
      for (const n of nodes) {
        if (n === document.body || document.body.contains(n)) {
          translateSubtree(n, 'en');
        }
      }
    };

    const schedule = (node: Node) => {
      pending.add(node);
      if (timerId !== null) return;
      timerId = setTimeout(flush, 25);
    };

    const observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const m = mutations[i];
        if (m.type === 'characterData' && m.target) {
          schedule(m.target);
        } else if (m.type === 'attributes' && m.target) {
          schedule(m.target);
        } else if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j++) {
            schedule(m.addedNodes[j]);
          }
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRS,
    });

    return () => {
      observer.disconnect();
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [lang]);

  return null;
}
