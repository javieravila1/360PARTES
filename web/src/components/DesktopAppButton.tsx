import { useEffect, useState } from 'react';
import {
  Monitor,
  Download,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  X,
  HardDrive,
  Sparkles,
  CloudDownload,
  Zap,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import AnimatedModal from './AnimatedModal';
import { useBusinessStore } from '../store/businessStore';
import {
  getOfflineCacheStats,
  isDesktopAppRuntime,
} from '../utils/offlineApiCache';
import {
  canPromptPwaInstall,
  isServiceWorkerReady,
  isStandalonePwa,
  subscribePwaState,
  triggerPwaInstallPrompt,
  triggerSwPrecacheRefresh,
} from '../utils/pwaInstall';
import { useTranslation } from 'react-i18next';

const SETUP_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Setup-latest.exe';
const PORTABLE_DOWNLOAD_URL = 'https://360partes.cloud/downloads/360PARTES-Portable-latest.exe';

/**
 * Acceso a la App de Escritorio Offline (PWA nativa de 60/120fps con instalación en 1 clic
 * desde Chrome/Brave/Edge, sincronizada al instante con la nube y sin descargas pesadas).
 */
export default function DesktopAppButton() {
  const { t } = useTranslation();
  const isElectron = isDesktopAppRuntime();
  const [isPwa, setIsPwa] = useState<boolean>(() => isStandalonePwa());
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(() => canPromptPwaInstall());
  const [swReady, setSwReady] = useState<boolean>(() => isServiceWorkerReady());
  const [open, setOpen] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [preloading, setPreloading] = useState(false);
  const [cachedCount, setCachedCount] = useState<number>(0);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const refreshStats = async () => {
    setIsPwa(isStandalonePwa());
    setCanInstallPwa(canPromptPwaInstall());
    setSwReady(isServiceWorkerReady());
    const stats = await getOfflineCacheStats();
    setCachedCount(stats.entries);
  };

  useEffect(() => {
    const unsub = subscribePwaState(() => {
      setIsPwa(isStandalonePwa());
      setCanInstallPwa(canPromptPwaInstall());
      setSwReady(isServiceWorkerReady());
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (open) {
      void refreshStats();
    }
  }, [open]);

  const handleInstallPwa = async () => {
    setInstalling(true);
    try {
      const outcome = await triggerPwaInstallPrompt();
      if (outcome === 'accepted') {
        toast.success(t('¡360PARTES instalada como App de Escritorio! Ya aparece en tu Escritorio y Menú Inicio.'));
        await refreshStats();
      } else if (outcome === 'unavailable') {
        toast.info(t('Haz clic en el ícono de Instalar (pantalla con flecha) en la barra de direcciones arriba a la derecha.'));
      }
    } finally {
      setInstalling(false);
    }
  };

  const handlePreloadOfflineData = async () => {
    setPreloading(true);
    try {
      await triggerSwPrecacheRefresh();
      const tasks: Promise<unknown>[] = [
        apiClient.get('/auth/me'),
        apiClient.get('/businesses/'),
      ];
      if (currentBusiness?.id) {
        const headers = { 'X-Business-ID': currentBusiness.id };
        tasks.push(
          apiClient.get('/products/', { headers }),
          apiClient.get('/customers/', { headers }),
          apiClient.get('/brands/', { headers }),
          apiClient.get('/categories/', { headers }),
          apiClient.get('/suppliers/', { headers }),
          apiClient.get('/sales/', { headers, params: { limit: 100 } })
        );
      }
      await Promise.allSettled(tasks);
      await refreshStats();
      toast.success(
        currentBusiness?.name
          ? `Datos de "${currentBusiness.name}" guardados para trabajar 100% sin internet.`
          : t('Aplicación y negocios guardados para trabajar sin internet.')
      );
    } catch {
      toast.error(t('Necesitas conexión a internet para descargar la copia offline inicial.'));
    } finally {
      setPreloading(false);
    }
  };

  const isRunningInstalled = isPwa || isElectron;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
          isRunningInstalled
            ? 'rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/20'
            : 'liquid-glass-pill text-slate-700 dark:text-slate-100'
        }`}
        title={
          isRunningInstalled
            ? t('App de Escritorio activa · Haz clic para gestionar caché Offline')
            : t('Instalar 360PARTES como App de Escritorio Windows (60/120fps · Modo Offline)')
        }
      >
        <Monitor size={14} className={isRunningInstalled ? 'text-emerald-500 shrink-0' : 'text-sky-500 shrink-0'} />
        <span className="hidden xl:inline">{isRunningInstalled ? t('App Offline') : t('App PC')}</span>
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
                   {t('360PARTES Escritorio (PWA Offline)')} </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                   {t('Fluidez nativa 60/120 fps · Ventana propia en Windows · Funciona sin internet')} </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-xl hover:bg-slate-200/70 dark:hover:bg-white/[0.08] text-slate-400 transition cursor-pointer"
              title={t('Cerrar')}
            >
              <X size={16} />
            </button>
          </div>

          {/* Bloque principal: Instalar PWA en 1 clic o Estado Instalado */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-500/12 via-indigo-500/8 to-transparent border border-sky-500/25 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Zap size={14} className="text-sky-500" />
                {isRunningInstalled
                  ? t('App de Escritorio activa en este equipo')
                  : t('Instalar en Windows en 2 segundos (Recomendado)')}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                {swReady ? t('Offline listo') : t('Activando offline...')}
              </span>
            </div>

            {isRunningInstalled ? (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                 {t('Estás usando 360PARTES en modo aplicación de escritorio con aceleración nativa. Tienes')}{' '}
                <strong className="font-mono-num">{cachedCount}</strong>  {t('vistas y catálogos guardados localmente para seguir vendiendo aunque se caiga el internet.')} </p>
            ) : canInstallPwa ? (
              <>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                   {t('Crea una aplicación de escritorio real en Windows con acceso directo, ventana propia, actualizaciones automáticas,')} <strong>{t('fluidez nativa de tu navegador')}</strong>  {t('y modo offline completo — sin descargar 90 MB ni bloqueos de Windows.')} </p>
                <button
                  type="button"
                  disabled={installing}
                  onClick={handleInstallPwa}
                  className="w-full btn-primary py-2.5 text-sm font-semibold"
                >
                  {installing ? <RefreshCw size={15} className="animate-spin" /> : <Sparkles size={15} />}
                  {installing ? t('Instalando...') : t('Instalar App de Escritorio ahora')}
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                   {t('Tu navegador ya soporta instalar 360PARTES como App de Escritorio Offline con fluidez nativa (60/120 fps). Haz clic en el ícono')}{' '}
                  <strong className="text-slate-900 dark:text-white">{t('Instalar 360PARTES')}</strong>  {t('en la barra de direcciones arriba a la derecha (o en')}{' '}
                  <strong className="text-slate-900 dark:text-white">{t('Menú ☰ → Guardar y compartir → Instalar')}</strong>).
                </p>
              </div>
            )}

            {/* Botón de precarga explícita para uso offline */}
            <button
              type="button"
              disabled={preloading}
              onClick={handlePreloadOfflineData}
              className="w-full btn-secondary py-2 text-xs font-semibold"
            >
              <CloudDownload size={14} className={preloading ? 'animate-bounce' : ''} />
              {preloading
                ? t('Descargando catálogo y datos para modo Offline...')
                : currentBusiness?.name
                  ? t('Preparar "{{v0}}" para modo Offline ({{v1}} en caché)', { v0: currentBusiness.name, v1: cachedCount })
                  : t('Sincronizar copia local para modo Offline ({{v0}} en caché)', { v0: cachedCount })}
            </button>
          </div>

          {/* Beneficios clave */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11.5px]">
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <Zap size={15} className="text-sky-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">{t('Fluidez 60/120 fps')}</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                 {t('Motor nativo sin capa pesada ni lag.')} </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <WifiOff size={15} className="text-amber-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">{t('100% Offline')}</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                 {t('Abre sin Wi-Fi y sincroniza ventas POS al volver.')} </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
              <CheckCircle2 size={15} className="text-emerald-500 mb-1.5" />
              <div className="font-semibold text-slate-900 dark:text-white">{t('Siempre al día')}</div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                 {t('Se actualiza sola sin reinstalar archivos.')} </div>
            </div>
          </div>

          {/* Opción alternativa .exe discreta */}
          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>{t('¿Prefieres instalador clásico (.exe)?')}</span>
            <div className="flex items-center gap-3">
              <a
                href={SETUP_DOWNLOAD_URL}
                download
                className="inline-flex items-center gap-1 text-sky-500 hover:underline font-medium"
              >
                <Download size={12} />  {t('Setup .exe')} </a>
              <a
                href={PORTABLE_DOWNLOAD_URL}
                download
                className="inline-flex items-center gap-1 text-indigo-400 hover:underline font-medium"
              >
                <HardDrive size={12} />  {t('Portable .exe')} </a>
            </div>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
}
