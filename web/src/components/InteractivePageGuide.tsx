import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useI18nStore } from '../i18n/translations';
import { GuideCharacterAvatar } from './OnboardingVillagerTour';

type AppLang = 'es' | 'en';

export interface ScannedGuideStep {
  element: HTMLElement | null;
  kind: 'welcome' | 'button' | 'field' | 'search' | 'tab';
  label: string;
  description: string;
}

const SEEN_PAGE_PREFIX = '360partes_simple_guide_seen_v2_';

export function startScreenButtonGuide() {
  window.dispatchEvent(new CustomEvent('erp-start-screen-guide'));
}

interface SmartHint {
  match: RegExp;
  es: string;
  en: string;
}

/**
 * Explicaciones simples en lenguaje humano (ES + EN) para botones y campos comunes de 360PARTES.
 * Coincide con etiquetas tanto en español como en inglés y responde siempre en el idioma activo.
 */
const SMART_BUTTON_HINTS: SmartHint[] = [
  {
    match: /nuevo producto|agregar producto|crear producto|new product|add product|create product/i,
    es: 'Abre el formulario para registrar un producto nuevo con su precio, costo, categoría y stock inicial.',
    en: 'Opens the form to register a new product with its price, cost, category, and initial stock.',
  },
  {
    match: /importar excel|import excel/i,
    es: 'Te permite subir muchos productos o datos de golpe desde un archivo Excel sin digitarlos uno por uno.',
    en: 'Lets you upload many products or records at once from an Excel file instead of entering them one by one.',
  },
  {
    match: /exportar|descargar excel|descargar csv|export|download excel|download csv/i,
    es: 'Descarga los datos de esta tabla en un archivo para verlo en Excel o compartirlo.',
    en: 'Downloads the data from this table as a file so you can open it in Excel or share it.',
  },
  {
    match: /\+\s*stock|ajustar stock|entrada|adjust stock|add stock/i,
    es: 'Registra mercancía nueva que llegó a tu bodega, actualizando existencias y costo del lote.',
    en: 'Logs incoming inventory arriving at your warehouse, updating stock quantity and batch cost.',
  },
  {
    match: /nuevo rol|new role/i,
    es: 'Crea un nuevo perfil de permisos (por ejemplo: Cajero, Bodeguero o Supervisor) para asignarlo luego a tu equipo.',
    en: 'Creates a new permission profile (e.g., Cashier, Warehouse, or Supervisor) to assign to your team.',
  },
  {
    match: /asignar empleados|asignar a dueños|guardar asignación|assign staff|assign employees|assign to owners|save assignment/i,
    es: 'Selecciona a qué personas quieres aplicarles este rol para que reciban sus permisos al instante.',
    en: 'Select which people should receive this role so their permissions update immediately.',
  },
  {
    match: /guardar cambios|guardar|crear rol|actualizar|save changes|save|create role|update/i,
    es: 'Guarda en el sistema todos los cambios que acabas de hacer en este formulario.',
    en: 'Saves all the changes you just made in this form.',
  },
  {
    match: /nuevo documento|nueva cotización|new document|new quote/i,
    es: 'Crea una cotización, orden de servicio, remisión o garantía para un cliente.',
    en: 'Creates a quote, work order, delivery note, or warranty for a customer.',
  },
  {
    match: /personalizar etapas|customize stages/i,
    es: 'Cambia el nombre, color u orden de las columnas de tu tablero de seguimiento.',
    en: 'Changes the name, color, or order of the columns on your workflow board.',
  },
  {
    match: /facturar|cobrar|finalizar venta|confirmar venta|invoice|checkout|complete sale|charge/i,
    es: 'Registra la venta real, descuenta los productos del inventario y genera el comprobante.',
    en: 'Records the completed sale, deducts items from inventory, and generates the receipt.',
  },
  {
    match: /nuevo link|qr de pago|new payment link|payment qr/i,
    es: 'Genera un enlace o código QR para que tu cliente pague en línea y la venta quede registrada.',
    en: 'Generates a payment link or QR code so your customer can pay online and auto-record the sale.',
  },
  {
    match: /nuevo cliente|agregar cliente|new customer|add customer/i,
    es: 'Registra un cliente con su nombre, documento, teléfono y correo para facturarle más rápido.',
    en: 'Registers a customer with name, ID, phone, and email for faster invoicing.',
  },
  {
    match: /nuevo proveedor|agregar proveedor|new supplier|add supplier/i,
    es: 'Guarda un proveedor para registrar tus compras de mercancía y controlar facturas por pagar.',
    en: 'Saves a supplier so you can record inventory purchases and track accounts payable.',
  },
  {
    match: /nueva compra|registrar compra|new purchase|record purchase/i,
    es: 'Registra una compra a proveedor para ingresar stock a tu inventario y llevar cuentas por pagar.',
    en: 'Records a supplier purchase to add stock to inventory and track balances due.',
  },
  {
    match: /nuevo gasto|registrar gasto|new expense|add expense/i,
    es: 'Anota un gasto del negocio (arriendo, servicios, fletes) para que tu utilidad neta sea exacta.',
    en: 'Logs an operating expense (rent, utilities, shipping) so your net profit stays accurate.',
  },
  {
    match: /abrir caja|cerrar caja|open cash|close cash|register/i,
    es: 'Inicia o cierra el turno de caja indicando el dinero en efectivo disponible.',
    en: 'Opens or closes the cash register shift by recording the available cash amount.',
  },
  {
    match: /nueva categoría|new category/i,
    es: 'Crea una categoría para agrupar tus productos y encontrarlos más fácil al vender.',
    en: 'Creates a category to group your products and find them faster while selling.',
  },
  {
    match: /nueva marca|new brand/i,
    es: 'Registra una marca o fabricante para clasificar y filtrar tu catálogo.',
    en: 'Registers a brand or manufacturer to organize and filter your catalog.',
  },
  {
    match: /nueva devolución|devolver|new return|return/i,
    es: 'Revierte una venta parcial o total devolviendo la mercancía al inventario de forma ordenada.',
    en: 'Reverses a partial or full sale and returns the merchandise back to inventory cleanly.',
  },
  {
    match: /registrar dueño|nuevo dueño|register owner|new owner/i,
    es: 'Crea una cuenta nueva de cliente (Dueño) con su contraseña temporal y módulos habilitados.',
    en: 'Creates a new client (Owner) account with a temporary password and enabled modules.',
  },
  {
    match: /descargar sql|backup|copia de seguridad|portable|download sql/i,
    es: 'Descarga una copia de respaldo con toda tu información para guardarla de forma segura.',
    en: 'Downloads a backup copy of your data so you can keep it stored safely.',
  },
  {
    match: /ejecutar|generar reporte|run report|generate/i,
    es: 'Calcula los datos con los filtros elegidos y dibuja la gráfica y tabla de resultados.',
    en: 'Runs the query with your selected filters and renders the chart and results table.',
  },
  {
    match: /recargar|refrescar|revisar estado|refresh|reload|check status/i,
    es: 'Vuelve a consultar los datos más recientes del servidor.',
    en: 'Reloads the latest data from the server.',
  },
  {
    match: /eliminar|borrar|delete|remove/i,
    es: 'Elimina el registro seleccionado (el sistema siempre te pedirá confirmación antes).',
    en: 'Deletes the selected record (the system always asks for confirmation first).',
  },
  {
    match: /duplicar|duplicate/i,
    es: 'Crea una copia rápida de este registro para editarla sin empezar desde cero.',
    en: 'Creates a quick copy of this record so you can edit it without starting from scratch.',
  },
  {
    match: /recorrido guiado|guía|guided tour|guide/i,
    es: 'Inicia esta misma guía paso a paso cuando necesites recordar para qué sirve cada botón.',
    en: 'Starts this step-by-step guide anytime you want a reminder of what each button does.',
  },
  {
    match: /volver|regresar|back/i,
    es: 'Regresa a la vista o lista anterior.',
    en: 'Returns to the previous view or list.',
  },
  {
    match: /imprimir|print/i,
    es: 'Abre la vista lista para imprimir en impresora térmica o tamaño carta.',
    en: 'Opens a print-ready view for thermal or standard letter printers.',
  },
  {
    match: /whatsapp/i,
    es: 'Abre WhatsApp con el mensaje ya redactado para enviárselo directo a tu cliente.',
    en: 'Opens WhatsApp with a pre-filled message ready to send to your customer.',
  },
  {
    match: /activar todos|marcar todos|enable all|select all|check all/i,
    es: 'Activa todas las opciones de esta sección con un solo clic.',
    en: 'Enables all options in this section with a single click.',
  },
  {
    match: /desactivar todos|quitar todos|limpiar todos|disable all|clear all|unselect all/i,
    es: 'Desmarca todas las opciones de esta sección de una vez.',
    en: 'Clears all selected options in this section at once.',
  },
];

const SMART_FIELD_HINTS: SmartHint[] = [
  {
    match: /buscar|filtrar|search|filter|¿qué quieres configurar|what do you want to configure/i,
    es: 'Escribe aquí una palabra clave, nombre, código o correo para filtrar la lista al instante.',
    en: 'Type a keyword, name, code, or email here to filter the list instantly.',
  },
  {
    match: /nombre|name/i,
    es: 'Escribe aquí el nombre claro con el que identificarás este registro.',
    en: 'Enter a clear name to easily identify this record.',
  },
  {
    match: /descripción|notas|observaciones|description|notes/i,
    es: 'Campo opcional para anotar detalles o comentarios que te ayuden a recordar este registro.',
    en: 'Optional field for extra details or comments about this record.',
  },
  {
    match: /precio.*venta|precio$|selling price|price$/i,
    es: 'Ingresa el valor al que le vendes este producto al cliente.',
    en: 'Enter the price at which you sell this product to customers.',
  },
  {
    match: /costo|precio.*compra|cost|purchase price/i,
    es: 'Ingresa cuánto te cuesta adquirir este producto; sirve para calcular tu ganancia real.',
    en: 'Enter how much this product costs you; used to calculate your real profit.',
  },
  {
    match: /stock|cantidad|existencia|quantity/i,
    es: 'Indica cuántas unidades tienes disponibles o deseas mover.',
    en: 'Enter how many units are available or being moved.',
  },
  {
    match: /sku|código.*barras|referencia|barcode|code/i,
    es: 'Código único o código de barras para escanear y ubicar el producto en segundos.',
    en: 'Unique code or barcode to scan and find the product in seconds.',
  },
  {
    match: /correo|email/i,
    es: 'Escribe el correo electrónico donde llegarán notificaciones, facturas o accesos.',
    en: 'Enter the email address for notifications, invoices, or sign-in access.',
  },
  {
    match: /teléfono|celular|whatsapp|phone|mobile/i,
    es: 'Número de contacto del cliente, proveedor o negocio (útil para enviar mensajes por WhatsApp).',
    en: 'Contact phone number (useful for sending WhatsApp messages or receipts).',
  },
  {
    match: /contraseña|password|clave/i,
    es: 'Ingresa la clave de acceso (mínimo 6 caracteres para mantener tu cuenta segura).',
    en: 'Enter the access password (at least 6 characters to keep the account secure).',
  },
  {
    match: /iva|impuesto|tarifa|tax|vat|rate/i,
    es: 'Porcentaje de impuesto que se aplica a tus ventas o documentos.',
    en: 'Tax percentage applied to your sales or documents.',
  },
  {
    match: /moneda|currency/i,
    es: 'Selecciona la divisa con la que operas (por ejemplo COP o USD).',
    en: 'Select the currency you operate with (e.g., COP or USD).',
  },
  {
    match: /categoría|category/i,
    es: 'Elige a qué familia o categoría pertenece para organizar mejor tus reportes.',
    en: 'Choose which category it belongs to so your catalog and reports stay organized.',
  },
  {
    match: /marca|brand/i,
    es: 'Selecciona o filtra por el fabricante o marca del producto.',
    en: 'Select or filter by product brand or manufacturer.',
  },
  {
    match: /fecha|desde|hasta|período|date|from|to|period/i,
    es: 'Elige el rango de fechas que quieres consultar o registrar.',
    en: 'Choose the date or date range you want to inspect or record.',
  },
  {
    match: /descuento|discount/i,
    es: 'Indica el valor o porcentaje de descuento que quieres aplicar.',
    en: 'Enter the discount amount or percentage to apply.',
  },
  {
    match: /dirección|ciudad|país|address|city|country/i,
    es: 'Datos de ubicación de tu sede, cliente o proveedor.',
    en: 'Location details for your branch, customer, or supplier.',
  },
  {
    match: /nit|cédula|documento|tax id|document/i,
    es: 'Número de identificación tributaria o personal para facturas y cartera.',
    en: 'Tax ID or personal identification number for invoices and credit tracking.',
  },
  {
    match: /prefijo|consecutivo|resolución|prefix|sequence|resolution/i,
    es: 'Define con qué letras y número arrancan tus facturas o documentos.',
    en: 'Defines the prefix letters and starting number for your invoices or documents.',
  },
  {
    match: /fuente de datos|agrupar|métrica|data source|group by|metric/i,
    es: 'Elige qué información quieres analizar y cómo deseas agruparla en la gráfica.',
    en: 'Choose which data to analyze and how to group it in the chart.',
  },
];

function isElementVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width < 18 || rect.height < 18) return false;
  if (rect.right < 0 || rect.left > window.innerWidth) return false;
  return true;
}

function getFieldLabelText(el: HTMLElement, lang: AppLang): string {
  const explicit = el.getAttribute('data-guide-label') || el.getAttribute('aria-label');
  if (explicit && explicit.trim()) return explicit.trim();

  const id = el.getAttribute('id');
  if (id) {
    const lbl = document.querySelector(`label[for="${CSS.escape(id)}"]`);
    if (lbl?.textContent?.trim()) return lbl.textContent.trim().replace(/\*+$/, '').trim();
  }

  const parent = el.parentElement;
  if (parent) {
    const directLabel = parent.querySelector(':scope > label');
    if (directLabel?.textContent?.trim()) {
      return directLabel.textContent.trim().replace(/\*+$/, '').trim();
    }
    const grandParent = parent.parentElement;
    if (grandParent) {
      const gpLabel = grandParent.querySelector(':scope > label');
      if (gpLabel?.textContent?.trim()) {
        return gpLabel.textContent.trim().replace(/\*+$/, '').trim();
      }
    }
  }

  const placeholder = (el as HTMLInputElement).placeholder?.trim();
  if (placeholder) return placeholder.slice(0, 48);

  const title = el.getAttribute('title')?.trim();
  if (title) return title;

  if (lang === 'en') {
    return el.tagName === 'SELECT' ? 'Dropdown list' : 'Input field';
  }
  return el.tagName === 'SELECT' ? 'Lista desplegable' : 'Campo de texto';
}

function getButtonLabelText(el: HTMLElement): string {
  const explicit = el.getAttribute('data-guide-label') || el.getAttribute('aria-label');
  const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const title = el.getAttribute('title')?.trim();
  const picked = explicit?.trim() || text || title || '';
  return picked.slice(0, 60);
}

function describeButton(label: string, lang: AppLang, explicitHint?: string | null): string {
  if (explicitHint && explicitHint.trim()) return explicitHint.trim();
  for (const h of SMART_BUTTON_HINTS) {
    if (h.match.test(label)) return lang === 'en' ? h.en : h.es;
  }
  return lang === 'en'
    ? `Click "${label}" to open or run this action on the current screen.`
    : `Haz clic en "${label}" para abrir o ejecutar esta opción en la pantalla actual.`;
}

function describeField(
  label: string,
  tag: string,
  inputType: string,
  placeholder: string,
  lang: AppLang,
  explicitHint?: string | null
): string {
  if (explicitHint && explicitHint.trim()) return explicitHint.trim();
  const probe = `${label} ${placeholder}`;
  for (const h of SMART_FIELD_HINTS) {
    if (h.match.test(probe)) return lang === 'en' ? h.en : h.es;
  }
  if (tag === 'SELECT') {
    return lang === 'en'
      ? `Open this dropdown to choose an option for "${label}".`
      : `Despliega esta lista para elegir la opción de "${label}".`;
  }
  if (inputType === 'checkbox') {
    return lang === 'en'
      ? `Check or uncheck this box to enable or disable "${label}".`
      : `Marca o desmarca esta casilla para activar o desactivar "${label}".`;
  }
  return lang === 'en'
    ? `Enter the value for "${label}" here.`
    : `Escribe aquí el dato correspondiente a "${label}".`;
}

function scanVisibleScreenElements(lang: AppLang): ScannedGuideStep[] {
  const isEn = lang === 'en';
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).filter(
    (d) => !d.hasAttribute('data-page-guide-overlay') && isElementVisible(d)
  );
  const scopeRoot: HTMLElement =
    dialogs[dialogs.length - 1] ||
    document.querySelector<HTMLElement>('main') ||
    document.body;

  const isDialogScope = dialogs.length > 0;
  const headingEl = scopeRoot.querySelector<HTMLElement>('h1, h2, h3');
  const screenTitle = (
    headingEl?.innerText ||
    document.title.split('—')[0] ||
    (isEn ? 'this screen' : 'esta pantalla')
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 56);

  const steps: ScannedGuideStep[] = [
    {
      element: null,
      kind: 'welcome',
      label: isDialogScope
        ? isEn
          ? `Form guide: ${screenTitle}`
          : `Guía del formulario: ${screenTitle}`
        : isEn
        ? `Quick guide: ${screenTitle}`
        : `Guía rápida de ${screenTitle}`,
      description: isDialogScope
        ? isEn
          ? 'I will highlight each field and button in this form one by one so you know exactly what to fill in.'
          : 'Te voy a señalar uno por uno los campos y botones de este formulario para que sepas exactamente qué llenar.'
        : isEn
        ? 'I will highlight the main buttons, filters, and fields on this screen in order so you know what each one does.'
        : 'Te voy a señalar los botones, filtros y campos principales de esta pantalla en orden para que sepas para qué sirve cada uno.',
    },
  ];

  const selector = [
    'button:not([disabled])',
    'a[href]:not([href="#"])',
    'input:not([type="hidden"]):not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
  ].join(',');

  const rawElements = Array.from(scopeRoot.querySelectorAll<HTMLElement>(selector));
  const seenLabels = new Set<string>();
  const collected: ScannedGuideStep[] = [];

  for (const el of rawElements) {
    if (el.closest('[data-page-guide-overlay]')) continue;
    if (el.closest('[data-guide-ignore]')) continue;
    if (!isDialogScope && el.closest('tbody') && collected.length >= 4) continue;
    if (!isElementVisible(el)) continue;

    const tag = el.tagName;
    const explicitDesc = el.getAttribute('data-guide');

    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      const inputType = (el.getAttribute('type') || 'text').toLowerCase();
      if (inputType === 'file') continue;
      const label = getFieldLabelText(el, lang);
      const key = `f:${label.toLowerCase()}`;
      if (!label || seenLabels.has(key)) continue;
      seenLabels.add(key);

      const placeholder = (el as HTMLInputElement).placeholder || '';
      const isSearch = /buscar|filtrar|search|filter|¿qué quieres|what do you want/i.test(`${label} ${placeholder}`);
      collected.push({
        element: el,
        kind: isSearch ? 'search' : 'field',
        label,
        description: describeField(label, tag, inputType, placeholder, lang, explicitDesc),
      });
    } else {
      const label = getButtonLabelText(el);
      if (!label || label.length < 2 || /^\d+$/.test(label)) continue;
      const key = `b:${label.toLowerCase()}`;
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);

      collected.push({
        element: el,
        kind: 'button',
        label,
        description: describeButton(label, lang, explicitDesc),
      });
    }

    if (collected.length >= 12) break;
  }

  return [...steps, ...collected];
}

export default function InteractivePageGuide() {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';

  const [tourOpen, setTourOpen] = useState(false);
  const [steps, setSteps] = useState<ScannedGuideStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [showCornerPrompt, setShowCornerPrompt] = useState(false);

  const isPublicRoute =
    pathname === '/' ||
    pathname === '/inicio' ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/registro') ||
    pathname.startsWith('/suscripcion') ||
    pathname.startsWith('/pay/') ||
    pathname.startsWith('/catalogo') ||
    pathname.startsWith('/mi-cuenta') ||
    pathname.startsWith('/software-') ||
    pathname.startsWith('/sistema-') ||
    pathname.startsWith('/facturacion-electronica-dian-factus');

  const routeKey = `${SEEN_PAGE_PREFIX}${user?.id || 'anon'}_${pathname.replace(/[0-9a-f-]{20,}/gi, ':id')}`;

  const markRouteSeen = useCallback(() => {
    try {
      localStorage.setItem(routeKey, '1');
    } catch {
      // ignore
    }
  }, [routeKey]);

  const launchGuide = useCallback(() => {
    setShowCornerPrompt(false);
    markRouteSeen();
    const scanned = scanVisibleScreenElements(lang);
    setSteps(scanned);
    setStepIdx(0);
    setTourOpen(true);
  }, [markRouteSeen, lang]);

  // Si el usuario cambia de idioma ES ↔ EN mientras la guía está abierta, actualizar los textos en vivo
  useEffect(() => {
    if (!tourOpen) return;
    const rescanned = scanVisibleScreenElements(lang);
    setSteps(rescanned);
    setStepIdx((prev) => Math.min(prev, Math.max(0, rescanned.length - 1)));
  }, [lang, tourOpen]);

  useEffect(() => {
    const onStart = () => launchGuide();
    window.addEventListener('erp-start-screen-guide', onStart);
    return () => window.removeEventListener('erp-start-screen-guide', onStart);
  }, [launchGuide]);

  useEffect(() => {
    setTourOpen(false);
    setShowCornerPrompt(false);
    if (!isAuthenticated || !user || isPublicRoute) return;

    try {
      const seen = localStorage.getItem(routeKey);
      if (!seen) {
        const timer = window.setTimeout(() => {
          setShowCornerPrompt(true);
        }, 650);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [pathname, isAuthenticated, user, isPublicRoute, routeKey]);

  const currentStep = steps[stepIdx] || null;

  const refreshRect = useCallback(() => {
    if (!tourOpen || !currentStep?.element) {
      setTargetRect(null);
      return;
    }
    const rect = currentStep.element.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) {
      setTargetRect(null);
      return;
    }
    setTargetRect(rect);
  }, [tourOpen, currentStep]);

  useEffect(() => {
    if (!tourOpen) return;
    if (currentStep?.element) {
      try {
        currentStep.element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      } catch {
        // ignore
      }
    }
    refreshRect();
    const t = window.setTimeout(refreshRect, 240);
    window.addEventListener('resize', refreshRect);
    window.addEventListener('scroll', refreshRect, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', refreshRect);
      window.removeEventListener('scroll', refreshRect, true);
    };
  }, [tourOpen, stepIdx, currentStep, refreshRect]);

  useEffect(() => {
    if (!tourOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTourOpen(false);
      if (e.key === 'ArrowRight') {
        if (stepIdx < steps.length - 1) setStepIdx((i) => i + 1);
        else setTourOpen(false);
      }
      if (e.key === 'ArrowLeft' && stepIdx > 0) {
        setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tourOpen, stepIdx, steps.length]);

  if (!isAuthenticated || !user || isPublicRoute) return null;

  if (!tourOpen && showCornerPrompt) {
    return (
      <div
        data-page-guide-overlay="true"
        className="fixed bottom-5 left-5 z-[85] max-w-[370px] rounded-2xl border-2 border-amber-400/75 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-950/35 overflow-hidden animate-modal-in"
      >
        <div className="px-3.5 py-2 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
            <Compass size={12} /> {isEn ? 'Quick screen guide' : 'Guía rápida de esta pantalla'}
          </span>
          <button
            type="button"
            onClick={() => {
              markRouteSeen();
              setShowCornerPrompt(false);
            }}
            className="p-0.5 rounded hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label={isEn ? 'Close' : 'Cerrar'}
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-3.5 flex items-start gap-3">
          <GuideCharacterAvatar mood="welcome" size={58} />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
              {isEn
                ? `First time here${user.first_name ? `, ${user.first_name}` : ''}?`
                : `¿Primera vez aquí${user.first_name ? `, ${user.first_name}` : ''}?`}
            </p>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {isEn
                ? 'In seconds, I can point out what every button and form field on this screen does.'
                : 'Te señalo en segundos para qué sirve cada botón y cada campo de esta pantalla.'}
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={launchGuide}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Sparkles size={12} /> {isEn ? 'Show buttons & fields' : 'Ver botones y campos'}
              </button>
              <button
                type="button"
                onClick={() => {
                  markRouteSeen();
                  setShowCornerPrompt(false);
                }}
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                {isEn ? 'Not now' : 'Ahora no'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tourOpen || !currentStep) return null;

  const isFirst = stepIdx === 0;
  const isLast = stepIdx === steps.length - 1;
  const kindBadge =
    currentStep.kind === 'welcome'
      ? isEn
        ? 'Guide overview'
        : 'Inicio de la guía'
      : currentStep.kind === 'search'
      ? isEn
        ? 'Search / Filter'
        : 'Buscador / Filtro'
      : currentStep.kind === 'field'
      ? isEn
        ? 'Form field'
        : 'Campo de formulario'
      : isEn
      ? 'Action button'
      : 'Botón de acción';

  const cardWidth = Math.min(410, typeof window !== 'undefined' ? window.innerWidth - 24 : 410);
  let cardStyle: React.CSSProperties = {
    position: 'fixed',
    left: '50%',
    top: '50%',
    transform: 'translate(-50%, -50%)',
    width: cardWidth,
  };

  if (targetRect && typeof window !== 'undefined') {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 14;
    const estH = 215;

    const centeredLeft = Math.max(
      pad,
      Math.min(vw - cardWidth - pad, targetRect.left + targetRect.width / 2 - cardWidth / 2)
    );

    if (targetRect.bottom + estH + pad < vh) {
      cardStyle = { position: 'fixed', left: centeredLeft, top: targetRect.bottom + 14, width: cardWidth };
    } else if (targetRect.top - estH - pad > 0) {
      cardStyle = { position: 'fixed', left: centeredLeft, top: targetRect.top - estH - 14, width: cardWidth };
    } else if (targetRect.right + cardWidth + pad < vw) {
      cardStyle = {
        position: 'fixed',
        left: targetRect.right + 14,
        top: Math.max(pad, Math.min(vh - estH - pad, targetRect.top)),
        width: cardWidth,
      };
    } else {
      cardStyle = {
        position: 'fixed',
        left: pad,
        bottom: pad,
        width: cardWidth,
      };
    }
  }

  return (
    <div
      data-page-guide-overlay="true"
      className="fixed inset-0 z-[95] pointer-events-auto"
      role="dialog"
      aria-modal="true"
    >
      {!targetRect ? (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1.5px]"
          onClick={() => setTourOpen(false)}
        />
      ) : (
        <>
          <div className="fixed inset-0" onClick={() => setTourOpen(false)} />
          <div
            className="fixed rounded-xl pointer-events-none transition-all duration-250 ease-out"
            style={{
              left: Math.max(4, targetRect.left - 5),
              top: Math.max(4, targetRect.top - 5),
              width: targetRect.width + 10,
              height: targetRect.height + 10,
              boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.65), 0 0 24px rgba(251, 191, 36, 0.65)',
              border: '2.5px solid #FBBF24',
            }}
          />
        </>
      )}

      <div
        style={cardStyle}
        className="z-[99] rounded-2xl border-2 border-amber-400/75 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-950/50 overflow-hidden transition-all duration-250"
      >
        <div className="px-4 py-2 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <HelpCircle size={10} /> {kindBadge}
            </span>
            <span className="text-[11px] text-slate-300 font-medium">
              {stepIdx + 1} / {steps.length}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label={isEn ? 'Close guide' : 'Cerrar guía'}
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-4 flex items-start gap-3.5">
          <GuideCharacterAvatar
            mood={isLast ? 'celebrate' : isFirst ? 'welcome' : 'point'}
            size={62}
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
              {currentStep.label}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {currentStep.description}
            </p>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
          >
            {isEn ? 'Close' : 'Cerrar'}
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={13} /> {isEn ? 'Previous' : 'Anterior'}
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? setTourOpen(false) : setStepIdx((i) => i + 1))}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xs flex items-center gap-1 cursor-pointer"
            >
              {isLast ? (
                <>
                  <CheckCircle2 size={13} /> {isEn ? 'Done!' : '¡Listo!'}
                </>
              ) : (
                <>
                  {isEn ? 'Next' : 'Siguiente'} <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
