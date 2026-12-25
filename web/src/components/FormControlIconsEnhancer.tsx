import { useEffect } from 'react';

function classifyButtonIcon(text: string): string {
  const t = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  if (!t) return '';
  if (/(guardar|save|almacenar)/.test(t)) return 'save';
  if (/(cancelar|cerrar|close|salir|descartar)/.test(t)) return 'close';
  if (/(eliminar|borrar|quitar|revocar|desactivar|anular)/.test(t)) return 'trash';
  if (/(crear|nuevo|nueva|agregar|anadir|\+30|\+1|\+)/.test(t)) return 'plus';
  if (/(editar|modificar|configurar|ajustar|personalizar)/.test(t)) return 'edit';
  if (/(buscar|filtrar|explorar|consultar)/.test(t)) return 'search';
  if (/(actualizar|recargar|sincronizar|refrescar|reintentar)/.test(t)) return 'refresh';
  if (/(descargar|exportar|excel|pdf)/.test(t)) return 'download';
  if (/(subir|importar|cargar|adjuntar)/.test(t)) return 'upload';
  if (/(imprimir|ticket|recibo|factura)/.test(t)) return 'printer';
  if (/(copiar|duplicar)/.test(t)) return 'copy';
  if (/(volver|atras|regresar|anterior)/.test(t)) return 'back';
  if (/(ver |detalle|abrir|mostrar|inspeccionar)/.test(t)) return 'eye';
  if (/(probar|verificar|validar|test|enviar|confirmar|aplicar|aceptar|continuar|ingresar|iniciar|renovar|asignar|marcar|activar|pagar|cobrar|finalizar)/.test(t)) {
    return 'check';
  }
  return 'spark';
}

function classifyFieldIcon(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  if (el.tagName === 'SELECT') return 'select';
  if (el.tagName === 'TEXTAREA') return 'file';

  const inp = el as HTMLInputElement;
  const type = (inp.type || 'text').toLowerCase();
  if (type === 'email') return 'mail';
  if (type === 'password') return 'lock';
  if (type === 'search') return 'search';
  if (type === 'date' || type === 'datetime-local' || type === 'month' || type === 'time') return 'calendar';
  if (type === 'tel') return 'phone';
  if (type === 'url') return 'globe';
  if (type === 'number') return 'hash';

  const hint = `${inp.name || ''} ${inp.id || ''} ${inp.placeholder || ''} ${inp.getAttribute('aria-label') || ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (/(correo|email|mail)/.test(hint)) return 'mail';
  if (/(contrasena|password|clave|secreto|token|pin)/.test(hint)) return 'lock';
  if (/(buscar|filtrar|search)/.test(hint)) return 'search';
  if (/(fecha|vence|vencimiento|desde|hasta)/.test(hint)) return 'calendar';
  if (/(telefono|celular|whatsapp|movil|phone|nequi)/.test(hint)) return 'phone';
  if (/(https|url|link|web|dominio|subdominio|slug|wompi)/.test(hint)) return 'globe';
  if (/(precio|costo|monto|valor|canon|stock|cantidad|limite|dias|iva|porcentaje|descuento|total)/.test(hint)) return 'hash';
  if (/(nombre|cliente|dueno|usuario|titular|encargado|razon social|vendedor|apellido)/.test(hint)) return 'user';
  if (/(direccion|ciudad|ubicacion|pais|municipio|departamento|sede|bodega|estante)/.test(hint)) return 'map';
  if (/(codigo|sku|nit|documento|cedula|ruc|barras|ean|referencia|prefijo)/.test(hint)) return 'tag';
  return 'edit';
}

function hasExistingLeftPadding(cls: string): boolean {
  return /\bpl-(8|9|10|11|12|14)\b/.test(cls);
}

const processedElements = new WeakSet<Element>();

function isMarketingRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const p = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  return p === '/' || p === '/inicio' || p === '/privacidad' || p === '/terminos';
}

function processButton(btn: HTMLButtonElement) {
  if (isMarketingRoute() || btn.closest('[data-landing-root="true"]')) {
    if (btn.dataset.btnIcon) delete btn.dataset.btnIcon;
    return;
  }
  if (processedElements.has(btn)) return;
  processedElements.add(btn);

  if (btn.dataset.noAutoIcon === 'true') return;
  if (btn.querySelector('svg, img')) {
    if (btn.dataset.btnIcon) delete btn.dataset.btnIcon;
    return;
  }
  const text = (btn.textContent || '').trim();
  if (text.length < 2 || text.length > 48) return;
  if (/^\d+$/.test(text) || text === '...' || text === '×' || text === '✕') return;
  const cls = btn.className || '';
  const isActionButton =
    btn.type === 'submit' ||
    btn.closest('form') !== null ||
    /\b(btn-|bg-|border|rounded-xl|rounded-2xl|rounded-full|rounded-lg)\b/.test(cls);
  if (!isActionButton) return;

  const iconKey = classifyButtonIcon(text);
  if (iconKey && btn.dataset.btnIcon !== iconKey) {
    btn.dataset.btnIcon = iconKey;
  }
}

function processField(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  if (isMarketingRoute() || field.closest('[data-landing-root="true"]')) {
    if (field.dataset.fieldIcon) delete field.dataset.fieldIcon;
    return;
  }
  if (processedElements.has(field)) return;
  processedElements.add(field);

  if (field.dataset.noAutoIcon === 'true') return;
  if (field.tagName === 'INPUT') {
    const t = ((field as HTMLInputElement).type || 'text').toLowerCase();
    if (['checkbox', 'radio', 'file', 'color', 'range', 'hidden', 'submit', 'button'].includes(t)) {
      return;
    }
  }
  const cls = field.className || '';
  if (hasExistingLeftPadding(cls)) {
    if (field.dataset.fieldIcon) delete field.dataset.fieldIcon;
    return;
  }
  const parent = field.parentElement;
  if (parent && parent.classList.contains('relative') && parent.querySelector(':scope > svg')) {
    if (field.dataset.fieldIcon) delete field.dataset.fieldIcon;
    return;
  }

  const iconKey = classifyFieldIcon(field);
  if (iconKey && field.dataset.fieldIcon !== iconKey) {
    field.dataset.fieldIcon = iconKey;
  }
}

function enhanceSubtree(root: ParentNode) {
  if (root instanceof HTMLElement) {
    if (root.getAttribute('role') === 'tooltip') return;
    if (root.tagName === 'BUTTON') processButton(root as HTMLButtonElement);
    else if (root.tagName === 'INPUT' || root.tagName === 'SELECT' || root.tagName === 'TEXTAREA') {
      processField(root as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement);
    }
  }

  const buttons = root.querySelectorAll<HTMLButtonElement>('button');
  for (let i = 0; i < buttons.length; i++) {
    processButton(buttons[i]);
  }
  const fields = root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    'input, select, textarea'
  );
  for (let i = 0; i < fields.length; i++) {
    processField(fields[i]);
  }
}

/**
 * Mejora global de alto rendimiento: solo procesa nodos nuevos insertados en el DOM
 * con debounce ligero y WeakSet, evitando re-escaneos completos durante scroll o hover.
 */
export default function FormControlIconsEnhancer() {
  useEffect(() => {
    const pendingRoots = new Set<ParentNode>();
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const flush = () => {
      timerId = null;
      const roots = Array.from(pendingRoots);
      pendingRoots.clear();
      for (const r of roots) {
        if (r === document || (r instanceof Node && document.body.contains(r))) {
          enhanceSubtree(r);
        }
      }
    };

    const scheduleRoot = (root: ParentNode) => {
      pendingRoots.add(root);
      if (timerId !== null) return;
      timerId = setTimeout(flush, 90);
    };

    enhanceSubtree(document.body);

    const observer = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const added = mutations[i].addedNodes;
        for (let j = 0; j < added.length; j++) {
          const node = added[j];
          if (node.nodeType !== 1) continue;
          const el = node as HTMLElement;
          if (el.getAttribute('role') === 'tooltip' || el.classList.contains('Toastify__toast')) {
            continue;
          }
          scheduleRoot(el);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      if (timerId !== null) clearTimeout(timerId);
    };
  }, []);

  return null;
}
