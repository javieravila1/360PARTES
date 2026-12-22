import { useEffect, useRef, useState } from 'react';
import {
  Monitor,
  ExternalLink,
  Download,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  X,
  HardDrive,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import AnimatedModal from './AnimatedModal';
import { isDesktopAppRuntime } from '../utils/offlineApiCache';

const SETUP_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Setup-latest.exe';
const PORTABLE_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Portable-latest.exe';

type LaunchPhase = 'idle' | 'generating' | 'launching' | 'opened' | 'not_detected';

/**
 * Botón en el Topbar que permite:
 * - Desde la Web: abrir la vista y sesión actual directamente en la App de Escritorio Windows
 *   mediante el protocolo RFC válido `partes360://open?...` (con mensaje claro de progreso y
 *   detección automática si aún falta instalar la App) o descargar el instalador/portable.
 * - Desde la App de Escritorio: mostrar insignia limpia confirmando ejecución nativa Windows.
 */
export default function DesktopAppButton() {
  const isDesktop = isDesktopAppRuntime();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<LaunchPhase>('idle');
  const [lastDeepLink, setLastDeepLink] = useState<string | null>(null);
  const detectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
    };
  }, []);

  if (isDesktop) {
    return (
      <span
        className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-400/30 select-none"
        title="Ejecutando 360PARTES Escritorio para Windows · Caché Offline-First activo"
      >
        <Monitor size={12} />
        <span>App PC</span>
      </span>
    );
  }

  const triggerCustomProtocol = (deepLink: string) => {
    // Usar un enlace temporal en lugar de window.location.href para jamás dejar la pestaña web en blanco
    const a = document.createElement('a');
    a.href = deepLink;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 150);
  };

  const handleOpenInDesktop = async () => {
    if (detectTimerRef.current) {
      clearTimeout(detectTimerRef.current);
      detectTimerRef.current = null;
    }

    setPhase('generating');
    try {
      const targetPath = `${window.location.pathname}${window.location.search}` || '/businesses';
      const { data } = await apiClient.post<{ code: string; deep_link: string }>('/auth/desktop-handoff', {
        target_path: targetPath,
      });
      if (!data?.deep_link || !data?.code) {
        throw new Error('No se pudo generar el enlace seguro.');
      }

      setLastDeepLink(data.deep_link);
      setPhase('launching');

      // 1. Intento directo instantáneo si 360PARTES Desktop (Instalable o Portable) ya está abierto en este PC
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 750);
        const directRes = await fetch('http://127.0.0.1:41736/desktop-open', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: data.code, path: targetPath }),
          signal: ctrl.signal,
        });
        clearTimeout(t);
        if (directRes.ok) {
          setPhase('opened');
          return;
        }
      } catch {
        // No estaba abierta aún: continuar abriendo mediante el protocolo registrado en Windows partes360://
      }

      let browserLostFocus = false;
      const markOpened = () => {
        browserLostFocus = true;
        if (detectTimerRef.current) {
          clearTimeout(detectTimerRef.current);
          detectTimerRef.current = null;
        }
        setPhase('opened');
        window.removeEventListener('blur', markOpened);
        document.removeEventListener('visibilitychange', onVisChange);
      };
      const onVisChange = () => {
        if (document.hidden) markOpened();
      };

      window.addEventListener('blur', markOpened, { once: true });
      document.addEventListener('visibilitychange', onVisChange);

      triggerCustomProtocol(data.deep_link);

      detectTimerRef.current = setTimeout(() => {
        window.removeEventListener('blur', markOpened);
        document.removeEventListener('visibilitychange', onVisChange);
        if (!browserLostFocus) {
          setPhase('not_detected');
        }
      }, 2600);
    } catch (err: any) {
      setPhase('idle');
      toast.error(err?.response?.data?.detail || 'No se pudo iniciar el enlace con la App de Escritorio.');
    }
  };

  const handleClose = () => {
    if (detectTimerRef.current) clearTimeout(detectTimerRef.current);
    setOpen(false);
    setTimeout(() => setPhase('idle'), 200);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 liquid-glass-pill text-xs font-semibold text-slate-700 dark:text-slate-100 cursor-pointer"
        title="Abrir o descargar versión de escritorio para Windows (con modo Offline)"
      >
        <Monitor size={14} className="text-sky-500 shrink-0" />
        <span className="hidden xl:inline">App PC</span>
      </button>

      <AnimatedModal open={open} onClose={handleClose} maxWidthClass="max-w-lg">
        <div className="floating-container p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-500 flex items-center justify-center shrink-0">
                <Monitor size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  360PARTES Escritorio para Windows
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sincronizado en tiempo real con tu cuenta Web y App Móvil · Modo Offline-First
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-xl hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-400 transition cursor-pointer"
              title="Cerrar"
            >
              <X size={16} />
            </button>
          </div>

          {/* Acción principal + Panel vivo de estado/progreso */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/12 via-indigo-500/8 to-transparent border border-sky-500/25 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                ¿Ya tienes instalada la App en este PC?
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                Sesión automática
              </span>
            </div>

            {phase === 'idle' && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Abre esta misma vista directamente en la aplicación de Windows sin volver a escribir tu
                contraseña. Tu inventario, ventas POS y sesiones quedan sincronizados al instante.
              </p>
            )}

            {phase === 'generating' && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-sky-500/10 border border-sky-400/30 text-xs text-sky-700 dark:text-sky-200">
                <Loader2 size={18} className="animate-spin text-sky-500 shrink-0" />
                <div>
                  <div className="font-semibold">Preparando sesión sincronizada...</div>
                  <div className="text-[11px] opacity-80">
                    Generando llave efímera de un solo uso para tu cuenta actual.
                  </div>
                </div>
              </div>
            )}

            {phase === 'launching' && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-500/10 border border-indigo-400/30 text-xs text-indigo-700 dark:text-indigo-200">
                <Loader2 size={18} className="animate-spin text-indigo-400 shrink-0" />
                <div>
                  <div className="font-semibold">Abriendo 360PARTES en Windows...</div>
                  <div className="text-[11px] opacity-85">
                    Si tu navegador muestra un aviso arriba, haz clic en <strong>«Abrir 360PARTES»</strong>.
                  </div>
                </div>
              </div>
            )}

            {phase === 'opened' && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/12 border border-emerald-400/30 text-xs text-emerald-700 dark:text-emerald-200">
                <CheckCircle2 size={18} className="text-emerald-500 shrink-0" />
                <div>
                  <div className="font-semibold">¡Enlace enviado a 360PARTES Escritorio!</div>
                  <div className="text-[11px] opacity-85">
                    La aplicación de Windows está iniciando tu sesión y sincronizando tu sede actual.
                  </div>
                </div>
              </div>
            )}

            {phase === 'not_detected' && (
              <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/12 border border-amber-400/35 text-xs text-amber-800 dark:text-amber-200">
                <AlertCircle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold">
                    No se detectó la App instalada (v1.0.3) en este equipo
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    Para abrir directo con 1 clic desde la web, descarga e instala el{' '}
                    <strong>Instalador Windows (v1.0.3)</strong> abajo (o ten abierta la versión Portable
                    v1.0.3 en segundo plano).
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={phase === 'generating' || phase === 'launching'}
              onClick={handleOpenInDesktop}
              className="w-full btn-primary py-2.5 text-sm font-semibold"
            >
              {phase === 'generating' || phase === 'launching' ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <ExternalLink size={15} />
              )}
              {phase === 'generating'
                ? 'Preparando acceso seguro...'
                : phase === 'launching'
                  ? 'Abriendo modo escritorio...'
                  : phase === 'not_detected' || phase === 'opened'
                    ? 'Volver a intentar abrir en App Escritorio'
                    : 'Abrir ahora en App Escritorio'}
            </button>

            {lastDeepLink && phase === 'opened' && (
              <div className="text-[10.5px] text-center text-slate-400">
                Protocolo activo: <code>partes360://</code>
              </div>
            )}
          </div>

          {/* Beneficios rápidos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11.5px]">
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <WifiOff size={15} className="text-amber-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">Opera sin internet</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                Caché local + ventas POS en cola automática.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <RefreshCw size={15} className="text-sky-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">100% Sincronizado</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                Cambios en vivo entre Web, PC y Android.
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <CheckCircle2 size={15} className="text-emerald-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">Sesión controlada</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                Visible y revocable en Sesiones y Dispositivos.
              </div>
            </div>
          </div>

          {/* Descargas */}
          <div className="space-y-2.5 pt-1 border-t border-slate-200/70 dark:border-white/[0.08]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Descargar para Windows 64-bit (v1.0.3)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={SETUP_DOWNLOAD_URL}
                download
                className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] hover:border-sky-500/50 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                  <Download size={17} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Instalador Windows
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                    Recomendado · partes360://
                  </div>
                </div>
              </a>

              <a
                href={PORTABLE_DOWNLOAD_URL}
                download
                className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] hover:border-indigo-500/50 transition"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0">
                  <HardDrive size={17} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    Versión Portable
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                    Sin instalación · .exe directo
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
}
