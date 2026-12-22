import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipCoords {
  top: number;
  left: number;
  placement: TooltipPlacement;
}

/**
 * Calcula la posición ideal del tooltip evitando desbordamientos contra los bordes del viewport.
 */
export function computeTooltipPosition(
  rect: { top: number; bottom: number; left: number; right: number; width: number; height: number },
  viewport: { width: number; height: number },
  preferred?: TooltipPlacement | null
): TooltipCoords {
  const gap = 10;
  let placement: TooltipPlacement = preferred || (rect.top < 78 ? 'bottom' : 'top');

  if (placement === 'right' && rect.right + 180 > viewport.width) {
    placement = 'left';
  } else if (placement === 'left' && rect.left - 180 < 0) {
    placement = 'right';
  } else if (placement === 'top' && rect.top < 52) {
    placement = 'bottom';
  } else if (placement === 'bottom' && rect.bottom + 52 > viewport.height) {
    placement = 'top';
  }

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  if (placement === 'right') {
    return {
      top: Math.max(12, Math.min(viewport.height - 12, centerY)),
      left: rect.right + gap,
      placement,
    };
  }
  if (placement === 'left') {
    return {
      top: Math.max(12, Math.min(viewport.height - 12, centerY)),
      left: rect.left - gap,
      placement,
    };
  }
  if (placement === 'bottom') {
    return {
      top: rect.bottom + gap,
      left: Math.max(72, Math.min(viewport.width - 72, centerX)),
      placement,
    };
  }
  return {
    top: rect.top - gap,
    left: Math.max(72, Math.min(viewport.width - 72, centerX)),
    placement: 'top',
  };
}

interface ActiveTooltip {
  text: string;
  coords: TooltipCoords;
}

/**
 * Proveedor global de tooltips propios de 360PARTES:
 * - Intercepta cualquier elemento con `data-tooltip` o `title` nativo del navegador.
 * - Suprime el tooltip nativo del SO y muestra una píldora Liquid Glass con flecha direccional.
 * - Soporta `data-tooltip-placement="top|bottom|left|right"` y ajuste automático de bordes.
 */
export default function GlobalSystemTooltip() {
  const [active, setActive] = useState<ActiveTooltip | null>(null);
  const targetRef = useRef<HTMLElement | null>(null);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (showTimerRef.current) {
        clearTimeout(showTimerRef.current);
        showTimerRef.current = null;
      }
    };

    const hide = () => {
      clearTimer();
      targetRef.current = null;
      setActive(null);
    };

    const findTooltipHost = (node: EventTarget | null): HTMLElement | null => {
      if (!(node instanceof Element)) return null;
      const host = node.closest<HTMLElement>('[data-tooltip], [title]');
      if (!host) return null;
      // Ignorar iframes o elementos marcados explícitamente como nativos
      if (host.dataset.nativeTooltip === 'true') return null;

      // Migrar `title` nativo a `data-tooltip` al vuelo para suprimir el tooltip feo del navegador
      const nativeTitle = host.getAttribute('title');
      if (nativeTitle && nativeTitle.trim()) {
        host.setAttribute('data-tooltip', nativeTitle.trim());
        host.removeAttribute('title');
      }
      const text = host.getAttribute('data-tooltip')?.trim();
      return text ? host : null;
    };

    const onPointerOver = (e: PointerEvent) => {
      // No mostrar hover tooltips en interacción puramente táctil
      if (e.pointerType === 'touch') return;
      const host = findTooltipHost(e.target);
      if (!host) {
        if (targetRef.current) hide();
        return;
      }
      if (targetRef.current === host) return;

      clearTimer();
      targetRef.current = host;
      const text = host.getAttribute('data-tooltip')?.trim() || '';
      if (!text) return;

      const preferred = host.getAttribute('data-tooltip-placement') as TooltipPlacement | null;
      showTimerRef.current = setTimeout(() => {
        if (targetRef.current !== host || !document.body.contains(host)) return;
        const rect = host.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        const coords = computeTooltipPosition(
          rect,
          { width: window.innerWidth, height: window.innerHeight },
          preferred
        );
        setActive({ text, coords });
      }, 95);
    };

    const onPointerOut = (e: PointerEvent) => {
      if (!targetRef.current) return;
      const nextHost = findTooltipHost(e.relatedTarget);
      if (nextHost === targetRef.current) return;
      hide();
    };

    document.addEventListener('pointerover', onPointerOver, true);
    document.addEventListener('pointerout', onPointerOut, true);
    document.addEventListener('pointerdown', hide, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('blur', hide);
    window.addEventListener('keydown', hide);

    return () => {
      clearTimer();
      document.removeEventListener('pointerover', onPointerOver, true);
      document.removeEventListener('pointerout', onPointerOut, true);
      document.removeEventListener('pointerdown', hide, true);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('blur', hide);
      window.removeEventListener('keydown', hide);
    };
  }, []);

  if (!active || typeof document === 'undefined') return null;

  const { coords, text } = active;
  const transformByPlacement: Record<TooltipPlacement, string> = {
    top: 'translate(-50%, -100%)',
    bottom: 'translate(-50%, 0%)',
    right: 'translate(0%, -50%)',
    left: 'translate(-100%, -50%)',
  };

  const arrowClassByPlacement: Record<TooltipPlacement, string> = {
    top: 'left-1/2 -bottom-[5px] -translate-x-1/2 border-b border-r',
    bottom: 'left-1/2 -top-[5px] -translate-x-1/2 border-t border-l',
    right: '-left-[5px] top-1/2 -translate-y-1/2 border-b border-l',
    left: '-right-[5px] top-1/2 -translate-y-1/2 border-t border-r',
  };

  return createPortal(
    <div
      role="tooltip"
      style={{
        top: coords.top,
        left: coords.left,
        transform: transformByPlacement[coords.placement],
      }}
      className="pointer-events-none fixed z-[120] max-w-[260px] px-3 py-1.5 rounded-xl bg-[#0e1726]/95 text-slate-50 border border-white/[0.15] shadow-[0_14px_34px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl text-[12px] font-medium leading-snug tracking-tight transition-opacity duration-100"
    >
      <span
        aria-hidden="true"
        className={`absolute w-2.5 h-2.5 rotate-45 bg-[#0e1726]/95 border-white/[0.15] ${arrowClassByPlacement[coords.placement]}`}
      />
      <span className="relative z-10 block">{text}</span>
    </div>,
    document.body
  );
}
