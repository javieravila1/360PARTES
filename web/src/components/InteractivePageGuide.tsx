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
import { GuideCharacterAvatar } from './OnboardingVillagerTour';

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

/**
 * Explicaciones simples en lenguaje humano para los botones y campos más comunes de 360PARTES.
 * Si un botón o campo no está aquí, se genera una descripción clara automáticamente desde su texto/label.
 */
const SMART_BUTTON_HINTS: Array<{ match: RegExp; desc: string }> = [
  { match: /nuevo producto|agregar producto|crear producto/i, desc: 'Abre el formulario para registrar un producto nuevo con su precio, costo, categoría y stock inicial.' },
  { match: /importar excel/i, desc: 'Te permite subir muchos productos o datos de golpe desde un archivo Excel sin digitarlos uno por uno.' },
  { match: /exportar|descargar excel|descargar csv/i, desc: 'Descarga los datos de esta tabla en un archivo para verlo en Excel o compartirlo.' },
  { match: /\+\s*stock|ajustar stock|entrada/i, desc: 'Registra mercancía nueva que llegó a tu bodega, actualizando existencias y costo del lote.' },
  { match: /nuevo rol/i, desc: 'Crea un nuevo perfil de permisos (por ejemplo: Cajero, Bodeguero o Supervisor) para asignarlo luego a tu equipo.' },
  { match: /asignar empleados|asignar a dueños|guardar asignación/i, desc: 'Selecciona a qué personas quieres aplicarles este rol para que reciban sus permisos al instante.' },
  { match: /guardar cambios|guardar|crear rol|actualizar/i, desc: 'Guarda en el sistema todos los cambios que acabas de hacer en este formulario.' },
  { match: /nuevo documento|nueva cotización/i, desc: 'Crea una cotización, orden de servicio, remisión o garantía para un cliente.' },
  { match: /personalizar etapas/i, desc: 'Cambia el nombre, color u orden de las columnas de tu tablero de seguimiento.' },
  { match: /facturar|cobrar|finalizar venta|confirmar venta/i, desc: 'Registra la venta real, descuenta los productos del inventario y genera el comprobante.' },
  { match: /nuevo link|qr de pago/i, desc: 'Genera un enlace o código QR para que tu cliente pague en línea y la venta quede registrada.' },
  { match: /nuevo cliente|agregar cliente/i, desc: 'Registra un cliente con su nombre, documento, teléfono y correo para facturarle más rápido.' },
  { match: /nuevo proveedor|agregar proveedor/i, desc: 'Guarda un proveedor para registrar tus compras de mercancía y controlar facturas por pagar.' },
  { match: /nueva compra|registrar compra/i, desc: 'Registra una compra a proveedor para ingresar stock a tu inventario y llevar cuentas por pagar.' },
  { match: /nuevo gasto|registrar gasto/i, desc: 'Anota un gasto del negocio (arriendo, servicios, fletes) para que tu utilidad neta sea exacta.' },
  { match: /abrir caja|cerrar caja/i, desc: 'Inicia o cierra el turno de caja indicando el dinero en efectivo disponible.' },
  { match: /nueva categoría/i, desc: 'Crea una categoría para agrupar tus productos y encontrarlos más fácil al vender.' },
  { match: /nueva marca/i, desc: 'Registra una marca o fabricante para clasificar y filtrar tu catálogo.' },
  { match: /nueva devolución|devolver/i, desc: 'Revierte una venta parcial o total devolviendo la mercancía al inventario de forma ordenada.' },
  { match: /registrar dueño|nuevo dueño/i, desc: 'Crea una cuenta nueva de cliente (Dueño) con su contraseña temporal y módulos habilitados.' },
  { match: /descargar sql|backup|copia de seguridad|portable/i, desc: 'Descarga una copia de respaldo con toda tu información para guardarla de forma segura.' },
  { match: /ejecutar|generar reporte/i, desc: 'Calcula los datos con los filtros elegidos y dibuja la gráfica y tabla de resultados.' },
  { match: /recargar|refrescar|revisar estado/i, desc: 'Vuelve a consultar los datos más recientes del servidor.' },
  { match: /eliminar|borrar/i, desc: 'Elimina el registro seleccionado (el sistema siempre te pedirá confirmación antes).' },
  { match: /duplicar/i, desc: 'Crea una copia rápida de este registro para editarla sin empezar desde cero.' },
  { match: /recorrido guiado|guía/i, desc: 'Inicia esta misma guía paso a paso cuando necesites recordar para qué sirve cada botón.' },
  { match: /volver|regresar/i, desc: 'Regresa a la vista o lista anterior.' },
  { match: /imprimir/i, desc: 'Abre la vista lista para imprimir en impresora térmica o tamaño carta.' },
  { match: /whatsapp/i, desc: 'Abre WhatsApp con el mensaje ya redactado para enviárselo directo a tu cliente.' },
  { match: /activar todos|marcar todos/i, desc: 'Activa todas las opciones de esta sección con un solo clic.' },
  { match: /desactivar todos|quitar todos|limpiar todos/i, desc: 'Desmarca todas las opciones de esta sección de una vez.' },
];

const SMART_FIELD_HINTS: Array<{ match: RegExp; desc: string }> = [
  { match: /buscar|filtrar|search|¿qué quieres configurar/i, desc: 'Escribe aquí una palabra clave, nombre, código o correo para filtrar la lista al instante.' },
  { match: /nombre/i, desc: 'Escribe aquí el nombre claro con el que identificarás este registro.' },
  { match: /descripción|notas|observaciones/i, desc: 'Campo opcional para anotar detalles o comentarios que te ayuden a recordar este registro.' },
  { match: /precio.*venta|precio$/i, desc: 'Ingresa el valor al que le vendes este producto al cliente.' },
  { match: /costo|precio.*compra/i, desc: 'Ingresa cuánto te cuesta adquirir este producto; sirve para calcular tu ganancia real.' },
  { match: /stock|cantidad|existencia/i, desc: 'Indica cuántas unidades tienes disponibles o deseas mover.' },
  { match: /sku|código.*barras|referencia/i, desc: 'Código único o código de barras para escanear y ubicar el producto en segundos.' },
  { match: /correo|email/i, desc: 'Escribe el correo electrónico donde llegarán notificaciones, facturas o accesos.' },
  { match: /teléfono|celular|whatsapp/i, desc: 'Número de contacto del cliente, proveedor o negocio (útil para enviar mensajes por WhatsApp).' },
  { match: /contraseña|password|clave/i, desc: 'Ingresa la clave de acceso (mínimo 6 caracteres para mantener tu cuenta segura).' },
  { match: /iva|impuesto|tarifa/i, desc: 'Porcentaje de impuesto que se aplica a tus ventas o documentos.' },
  { match: /moneda|currency/i, desc: 'Selecciona la divisa con la que operas (por ejemplo COP o USD).' },
  { match: /categoría/i, desc: 'Elige a qué familia o categoría pertenece para organizar mejor tus reportes.' },
  { match: /marca/i, desc: 'Selecciona o filtra por el fabricante o marca del producto.' },
  { match: /fecha|desde|hasta|período/i, desc: 'Elige el rango de fechas que quieres consultar o registrar.' },
  { match: /descuento/i, desc: 'Indica el valor o porcentaje de descuento que quieres aplicar.' },
  { match: /dirección|ciudad|país/i, desc: 'Datos de ubicación de tu sede, cliente o proveedor.' },
  { match: /nit|cédula|documento/i, desc: 'Número de identificación tributaria o personal para facturas y cartera.' },
  { match: /prefijo|consecutivo|resolución/i, desc: 'Define con qué letras y número arrancan tus facturas o documentos.' },
  { match: /fuente de datos|agrupar|métrica/i, desc: 'Elige qué información quieres analizar y cómo deseas agruparla en la gráfica.' },
];

function isElementVisible(el: HTMLElement): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width < 18 || rect.height < 18) return false;
  // Ignorar elementos fuera de pantalla extremadamente lejos horizontalmente
  if (rect.right < 0 || rect.left > window.innerWidth) return false;
  return true;
}

function getFieldLabelText(el: HTMLElement): string {
  const explicit = el.getAttribute('data-guide-label') || el.getAttribute('aria-label');
  if (explicit && explicit.trim()) return explicit.trim();

  const id = el.getAttribute('id');
  if (id) {
    const lbl = document.querySelector(`label[for="${CSS.escape(id)}"]`);
    if (lbl?.textContent?.trim()) return lbl.textContent.trim().replace(/\*+$/, '').trim();
  }

  // Buscar <label> hermano anterior dentro del mismo contenedor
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

  return el.tagName === 'SELECT' ? 'Lista desplegable' : 'Campo de texto';
}

function getButtonLabelText(el: HTMLElement): string {
  const explicit = el.getAttribute('data-guide-label') || el.getAttribute('aria-label');
  const text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
  const title = el.getAttribute('title')?.trim();
  const picked = explicit?.trim() || text || title || '';
  return picked.slice(0, 60);
}

function describeButton(label: string, explicitHint?: string | null): string {
  if (explicitHint && explicitHint.trim()) return explicitHint.trim();
  for (const h of SMART_BUTTON_HINTS) {
    if (h.match.test(label)) return h.desc;
  }
  return `Haz clic en "${label}" para abrir o ejecutar esta opción en la pantalla actual.`;
}

function describeField(
  label: string,
  tag: string,
  inputType: string,
  placeholder: string,
  explicitHint?: string | null
): string {
  if (explicitHint && explicitHint.trim()) return explicitHint.trim();
  const probe = `${label} ${placeholder}`;
  for (const h of SMART_FIELD_HINTS) {
    if (h.match.test(probe)) return h.desc;
  }
  if (tag === 'SELECT') {
    return `Despliega esta lista para elegir la opción de "${label}".`;
  }
  if (inputType === 'checkbox') {
    return `Marca o desmarca esta casilla para activar o desactivar "${label}".`;
  }
  return `Escribe aquí el dato correspondiente a "${label}".`;
}

/**
 * Escanea automáticamente los botones y campos de formulario visibles en la pantalla actual
 * (priorizando un modal/drawer abierto si el usuario está llenando un formulario).
 */
function scanVisibleScreenElements(): ScannedGuideStep[] {
  // Si hay un formulario modal o drawer abierto (distinto de nuestra guía), enfocar SOLO ese formulario
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).filter(
    (d) => !d.hasAttribute('data-page-guide-overlay') && isElementVisible(d)
  );
  const scopeRoot: HTMLElement =
    dialogs[dialogs.length - 1] ||
    document.querySelector<HTMLElement>('main') ||
    document.body;

  const isDialogScope = dialogs.length > 0;
  const headingEl = scopeRoot.querySelector<HTMLElement>('h1, h2, h3');
  const screenTitle = (headingEl?.innerText || document.title.split('—')[0] || 'esta pantalla')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 56);

  const steps: ScannedGuideStep[] = [
    {
      element: null,
      kind: 'welcome',
      label: isDialogScope ? `Guía del formulario: ${screenTitle}` : `Guía rápida de ${screenTitle}`,
      description: isDialogScope
        ? 'Te voy a señalar uno por uno los campos y botones de este formulario para que sepas exactamente qué llenar.'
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
    // Evitar filas repetitivas internas de tablas (nos quedamos con botones principales, filtros y formularios)
    if (!isDialogScope && el.closest('tbody') && collected.length >= 4) continue;
    if (!isElementVisible(el)) continue;

    const tag = el.tagName;
    const explicitDesc = el.getAttribute('data-guide');

    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      const inputType = (el.getAttribute('type') || 'text').toLowerCase();
      if (inputType === 'file') continue;
      const label = getFieldLabelText(el);
      const key = `f:${label.toLowerCase()}`;
      if (!label || seenLabels.has(key)) continue;
      seenLabels.add(key);

      const placeholder = (el as HTMLInputElement).placeholder || '';
      const isSearch = /buscar|filtrar|search|¿qué quieres/i.test(`${label} ${placeholder}`);
      collected.push({
        element: el,
        kind: isSearch ? 'search' : 'field',
        label,
        description: describeField(label, tag, inputType, placeholder, explicitDesc),
      });
    } else {
      const label = getButtonLabelText(el);
      // Ignorar botones sin texto útil o de 1 solo carácter tipo "×" o números de paginación
      if (!label || label.length < 2 || /^\d+$/.test(label)) continue;
      const key = `b:${label.toLowerCase()}`;
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);

      collected.push({
        element: el,
        kind: 'button',
        label,
        description: describeButton(label, explicitDesc),
      });
    }

    // Mantener el recorrido ágil (máximo 12 elementos clave por pantalla/formulario)
    if (collected.length >= 12) break;
  }

  return [...steps, ...collected];
}

export default function InteractivePageGuide() {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  const [tourOpen, setTourOpen] = useState(false);
  const [steps, setSteps] = useState<ScannedGuideStep[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  // Tarjeta de bienvenida pequeña estilo Clash al entrar por primera vez a una vista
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
    const scanned = scanVisibleScreenElements();
    setSteps(scanned);
    setStepIdx(scanned.length > 1 ? 0 : 0);
    setTourOpen(true);
  }, [markRouteSeen]);

  // Escuchar botón "? Guía" desde cualquier barra superior
  useEffect(() => {
    const onStart = () => launchGuide();
    window.addEventListener('erp-start-screen-guide', onStart);
    return () => window.removeEventListener('erp-start-screen-guide', onStart);
  }, [launchGuide]);

  // Al cambiar de pantalla: cerrar tour anterior y mostrar tarjetica Clash solo si es la 1ª vez del usuario en esta vista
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

  // 1. Tarjeta flotante amigable estilo Clash en primera visita a cada vista (sin tapar ni estorbar)
  if (!tourOpen && showCornerPrompt) {
    return (
      <div
        data-page-guide-overlay="true"
        className="fixed bottom-5 left-5 z-[85] max-w-[370px] rounded-2xl border-2 border-amber-400/75 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-950/35 overflow-hidden animate-modal-in"
      >
        <div className="px-3.5 py-2 bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
            <Compass size={12} /> Guía rápida de esta pantalla
          </span>
          <button
            type="button"
            onClick={() => {
              markRouteSeen();
              setShowCornerPrompt(false);
            }}
            className="p-0.5 rounded hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-3.5 flex items-start gap-3">
          <GuideCharacterAvatar mood="welcome" size={58} />
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
              ¿Primera vez aquí, {user.first_name || 'bienvenido'}?
            </p>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
              Te señalo en segundos para qué sirve cada botón y cada campo de esta pantalla.
            </p>
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={launchGuide}
                className="px-3 py-1.5 rounded-xl text-[11px] font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xs flex items-center gap-1 cursor-pointer"
              >
                <Sparkles size={12} /> Ver botones y campos
              </button>
              <button
                type="button"
                onClick={() => {
                  markRouteSeen();
                  setShowCornerPrompt(false);
                }}
                className="px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Ahora no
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
      ? 'Inicio de la guía'
      : currentStep.kind === 'search'
      ? 'Buscador / Filtro'
      : currentStep.kind === 'field'
      ? 'Campo de formulario'
      : 'Botón de acción';

  // Posicionar la tarjeta inteligentemente cerca del elemento iluminado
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
      {/* Fondo oscuro con recorte sobre el botón/campo real */}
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

      {/* Tarjeta de diálogo estilo Clash señalando exactamente el botón o campo */}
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
            aria-label="Cerrar guía"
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
            Cerrar
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={13} /> Anterior
              </button>
            )}
            <button
              type="button"
              onClick={() => (isLast ? setTourOpen(false) : setStepIdx((i) => i + 1))}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-xs flex items-center gap-1 cursor-pointer"
            >
              {isLast ? (
                <>
                  <CheckCircle2 size={13} /> ¡Listo!
                </>
              ) : (
                <>
                  Siguiente <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
