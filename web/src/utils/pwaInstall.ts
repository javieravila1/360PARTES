/**
 * Controlador global de PWA (Progressive Web App) Offline-First para 360PARTES.
 * - Registra /sw.js (solo en navegador normal/HTTPS o localhost, nunca dentro de Electron).
 * - Captura `beforeinstallprompt` para ofrecer instalación 1-clic como App de Escritorio Windows.
 * - Detecta si ya se está ejecutando en modo ventana independiente (`display-mode: standalone`).
 */

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let swRegistered = false;
let initialized = false;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore
    }
  });
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)')?.matches ||
    (window.navigator as any)?.standalone === true
  );
}

export function canPromptPwaInstall(): boolean {
  return Boolean(deferredPrompt) && !isStandalonePwa();
}

export function isServiceWorkerReady(): boolean {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
  return Boolean(navigator.serviceWorker.controller) || swRegistered;
}

export function subscribePwaState(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export async function triggerPwaInstallPrompt(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredPrompt) return 'unavailable';
  try {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      deferredPrompt = null;
      notifyListeners();
    }
    return choice.outcome;
  } catch {
    return 'unavailable';
  }
}

export async function triggerSwPrecacheRefresh(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    reg.active?.postMessage({ type: 'PRECACHE_ALL' });
  } catch {
    // ignore
  }
}

export function initPwaRuntime(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  // No registrar Service Worker dentro de Electron (ya sirve archivos locales)
  if ((window as any).desktopApp?.isDesktop) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          swRegistered = true;
          notifyListeners();

          // Actualizar automáticamente cuando haya nueva versión en producción
          reg.addEventListener('updatefound', () => {
            const installing = reg.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                installing.postMessage({ type: 'SKIP_WAITING' });
              }
            });
          });
        })
        .catch(() => {
          // Modo privado o HTTP no seguro
        });
    });
  }
}
