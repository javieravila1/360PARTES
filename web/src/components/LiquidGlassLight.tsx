import { useEffect } from 'react';

/**
 * Iluminación especular reactiva al puntero para Apple Liquid Glass.
 * Un único listener delegado con rAF actualiza --lg-mx / --lg-my solo en la
 * superficie de cristal bajo el cursor, respetando movimiento reducido y transparencia.
 */
export default function LiquidGlassLight() {
  useEffect(() => {
    let rafId = 0;
    let lastEl: HTMLElement | null = null;
    let nextX = 0;
    let nextY = 0;
    let targetEl: HTMLElement | null = null;

    const SELECTOR = '.floating-card, .floating-container, .liquid-glass-pill, .liquid-glass-bar';

    const update = () => {
      rafId = 0;
      const root = document.documentElement;
      if (
        root.getAttribute('data-reduced-motion') === 'true' ||
        root.getAttribute('data-reduce-transparency') === 'true' ||
        root.getAttribute('data-contrast') === 'high'
      ) {
        if (lastEl) {
          lastEl.style.removeProperty('--lg-mx');
          lastEl.style.removeProperty('--lg-my');
          lastEl.removeAttribute('data-lg-hover');
          lastEl = null;
        }
        return;
      }

      if (lastEl && lastEl !== targetEl) {
        lastEl.removeAttribute('data-lg-hover');
      }

      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const x = Math.max(0, Math.min(rect.width, nextX - rect.left));
          const y = Math.max(0, Math.min(rect.height, nextY - rect.top));
          targetEl.style.setProperty('--lg-mx', `${x.toFixed(1)}px`);
          targetEl.style.setProperty('--lg-my', `${y.toFixed(1)}px`);
          targetEl.setAttribute('data-lg-hover', 'true');
        }
      }
      lastEl = targetEl;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const node = e.target as HTMLElement | null;
      targetEl = node ? (node.closest(SELECTOR) as HTMLElement | null) : null;
      nextX = e.clientX;
      nextY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onPointerLeave = () => {
      targetEl = null;
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      if (lastEl) lastEl.removeAttribute('data-lg-hover');
    };
  }, []);

  return null;
}
