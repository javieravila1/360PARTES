import { useState } from 'react';
import {
  Monitor,
  ExternalLink,
  Download,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  X,
  HardDrive,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import AnimatedModal from './AnimatedModal';
import { isDesktopAppRuntime } from '../utils/offlineApiCache';

const SETUP_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Setup-latest.exe';
const PORTABLE_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Portable-latest.exe';

/**
 * Botón en el Topbar que permite:
 * - Desde la Web: abrir la vista y sesión actual directamente en la App de Escritorio Windows
 *   mediante enlace seguro de un solo uso (`360partes://open?...`) o descargar el instalador/portable.
 * - Desde la App de Escritorio: mostrar insignia limpia confirmando que corre en modo nativo Windows Offline-Ready.
 */
export default function DesktopAppButton() {
  const isDesktop = isDesktopAppRuntime();
  const [open, setOpen] = useState(false);
  const [launching, setLaunching] = useState(false);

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

  const handleOpenInDesktop = async () => {
    setLaunching(true);
    try {
      const targetPath = `${window.location.pathname}${window.location.search}` || '/businesses';
      const { data } = await apiClient.post<{ deep_link: string }>('/auth/desktop-handoff', {
        target_path: targetPath,
      });
      if (!data?.deep_link) {
        throw new Error('No se pudo generar el enlace seguro.');
      }

      // Dispara el protocolo nativo 360partes:// registrado por el instalador de Windows
      window.location.href = data.deep_link;
      toast.success(
        'Abriendo 360PARTES Escritorio con tu sesión sincronizada... Si no se abre, descarga el instalador abajo.'
      );
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo iniciar el enlace con la App de Escritorio.');
    } finally {
      setLaunching(false);
    }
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

      <AnimatedModal open={open} onClose={() => setOpen(false)} maxWidthClass="max-w-lg">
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
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-xl hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-400 transition cursor-pointer"
              title="Cerrar"
            >
              <X size={16} />
            </button>
          </div>

          {/* Acción principal: Abrir directo sincronizado */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/12 via-indigo-500/8 to-transparent border border-sky-500/25 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                ¿Ya tienes instalada la App en este PC?
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                Sesión automática
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Abre esta misma vista directamente en la aplicación de Windows sin volver a escribir tu
              contraseña. Tu inventario, ventas POS y sesiones quedan sincronizados al instante.
            </p>
            <button
              type="button"
              disabled={launching}
              onClick={handleOpenInDesktop}
              className="w-full btn-primary py-2.5 text-sm font-semibold"
            >
              {launching ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                <ExternalLink size={15} />
              )}
              {launching ? 'Generando acceso seguro...' : 'Abrir ahora en App Escritorio'}
            </button>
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
              Descargar para Windows (64-bit)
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
                    Recomendado · 360partes://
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
