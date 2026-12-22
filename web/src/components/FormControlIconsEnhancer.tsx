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

function enhanceControlsInDom() {
  // 1. Botones con texto que aún no tengan un SVG propio
  const buttons = document.querySelectorAll<HTMLButtonElement>('button');
  for (const btn of buttons) {
    if (btn.dataset.noAutoIcon === 'true') continue;
    if (btn.querySelector('svg, img')) {
      if (btn.dataset.btnIcon) delete btn.dataset.btnIcon;
      continue;
    }
    const text = (btn.textContent || '').trim();
    if (text.length < 2 || text.length > 48) continue;
    // Evitar botones puramente numéricos de paginación o badges pequeños sin clase de botón
    if (/^\d+$/.test(text) || text === '...' || text === '×' || text === '✕') continue;
    const cls = btn.className || '';
    const isActionButton =
      btn.type === 'submit' ||
      btn.closest('form') !== null ||
      /\b(btn-|bg-|border|rounded-xl|rounded-2xl|rounded-full|rounded-lg)\b/.test(cls);
    if (!isActionButton) continue;

    const iconKey = classifyButtonIcon(text);
    if (iconKey && btn.dataset.btnIcon !== iconKey) {
      btn.dataset.btnIcon = iconKey;
    }
  }

  // 2. Inputs, Selects y Textareas que aún no tengan un ícono izquierdo manual
  const fields = document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
    'input, select, textarea'
  );
  for (const field of fields) {
    if (field.dataset.noAutoIcon === 'true') continue;
    if (field.tagName === 'INPUT') {
      const t = ((field as HTMLInputElement).type || 'text').toLowerCase();
      if (['checkbox', 'radio', 'file', 'color', 'range', 'hidden', 'submit', 'button'].includes(t)) {
        continue;
      }
    }
    const cls = field.className || '';
    if (hasExistingLeftPadding(cls)) {
      if (field.dataset.fieldIcon) delete field.dataset.fieldIcon;
      continue;
    }
    // Verificar si el contenedor relativo inmediato ya tiene un ícono SVG posicionado a la izquierda
    const parent = field.parentElement;
    if (parent && parent.classList.contains('relative') && parent.querySelector(':scope > svg')) {
      if (field.dataset.fieldIcon) delete field.dataset.fieldIcon;
      continue;
    }

    const iconKey = classifyFieldIcon(field);
    if (iconKey && field.dataset.fieldIcon !== iconKey) {
      field.dataset.fieldIcon = iconKey;
    }
  }
}

/**
 * Mejora global no invasiva: asigna `data-btn-icon` y `data-field-icon` semánticos a
 * botones, cajas de texto y dropdowns sin tocar el Virtual DOM de React.
 */
export default function FormControlIconsEnhancer() {
  useEffect(() => {
    let rafId: number | null = null;
    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        enhanceControlsInDom();
      });
    };

    schedule();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}
