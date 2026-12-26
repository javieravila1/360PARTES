import { useEffect, useState, useCallback } from 'react';
import { WifiOff, RefreshCw, CloudUpload, Monitor, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient, { resolveHealthUrl } from '../api/client';
import {
  countAllPendingOfflineSales,
  getOfflineCacheStats,
  isDesktopAppRuntime,
} from '../utils/offlineApiCache';
import { isStandalonePwa } from '../utils/pwaInstall';
import {
  getOfflineSalesQueue,
  removeOfflineSale,
  markOfflineSaleError,
} from '../utils/offlinePosQueue';
import { useTranslation } from 'react-i18next';

/**
 * Barra superior no bloqueante de estado Offline/Online y sincronización automática
 * para 360PARTES Windows Desktop y navegador Web.
 */
export default function OfflineSyncBanner() {
  const { t } = useTranslation();
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [pendingSales, setPendingSales] = useState<number>(() => countAllPendingOfflineSales());
  const [cachedEntries, setCachedEntries] = useState<number>(0);
  const [checking, setChecking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const isDesktop = isDesktopAppRuntime() || isStandalonePwa();

  const refreshLocalCounts = useCallback(async () => {
    setPendingSales(countAllPendingOfflineSales());
    const stats = await getOfflineCacheStats();
    setCachedEntries(stats.entries);
  }, []);

  const syncAllQueuedSales = useCallback(async () => {
    if (syncing || typeof localStorage === 'undefined') return;
    const queueKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('360pos_offline_queue_v1_')) {
        queueKeys.push(k);
      }
    }
    if (queueKeys.length === 0) return;

    setSyncing(true);
    let syncedCount = 0;
    try {
      for (const k of queueKeys) {
        const businessId = k.replace('360pos_offline_queue_v1_', '');
        const items = getOfflineSalesQueue(businessId);
        for (const sale of items) {
          try {
            await apiClient.post('/sales/', sale.payload, {
              headers: { 'X-Business-ID': businessId },
            });
            removeOfflineSale(businessId, sale.localId);
            syncedCount++;
          } catch (err: any) {
            const status = err?.response?.status;
            if (!err?.response || status === 502 || status === 503 || status === 504) {
              // Sigue sin red: detener intento y reintentar luego
              return;
            }
            markOfflineSaleError(
              businessId,
              sale.localId,
              err?.response?.data?.detail || t('Error al sincronizar venta offline')
            );
          }
        }
      }
      if (syncedCount > 0) {
        toast.success(
          t('Conexión restablecida: {{v0}} venta{{v1}} offline sincronizada{{v2}} con la nube.', { v0: syncedCount, v1: syncedCount === 1 ? '' : 's', v2: syncedCount === 1 ? '' : 's' })
        );
        window.dispatchEvent(new Event('offline_queue_synced'));
      }
    } finally {
      setSyncing(false);
      refreshLocalCounts();
    }
  }, [syncing, refreshLocalCounts]);

  const checkConnectionNow = useCallback(
    async (silent = false) => {
      setChecking(true);
      try {
        const res = await fetch(resolveHealthUrl(), { cache: 'no-store' });
        if (res.ok) {
          const wasOffline = isOffline;
          setIsOffline(false);
          window.dispatchEvent(new Event('backend_recovered'));
          if (wasOffline && !silent) {
            toast.success(t('Conectado nuevamente a 360PARTES Cloud.'));
          }
          await syncAllQueuedSales();
          return true;
        }
      } catch {
        setIsOffline(true);
      } finally {
        setChecking(false);
        refreshLocalCounts();
      }
      if (!silent) {
        toast.info(t('Sin conexión aún. Puedes seguir operando en modo local offline.'));
      }
      return false;
    },
    [isOffline, syncAllQueuedSales, refreshLocalCounts]
  );

  useEffect(() => {
    refreshLocalCounts();

    const onOffline = () => {
      setIsOffline(true);
      refreshLocalCounts();
    };
    const onOnline = () => {
      checkConnectionNow(true);
    };
    const onBackendDown = () => {
      setIsOffline(true);
      refreshLocalCounts();
    };
    const onCacheHit = () => {
      setIsOffline(true);
      refreshLocalCounts();
    };
    const onStorageOrQueue = () => {
      refreshLocalCounts();
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('backend_down', onBackendDown);
    window.addEventListener('offline_cache_hit', onCacheHit);
    window.addEventListener('storage', onStorageOrQueue);
    window.addEventListener('offline_queue_updated', onStorageOrQueue);

    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('backend_down', onBackendDown);
      window.removeEventListener('offline_cache_hit', onCacheHit);
      window.removeEventListener('storage', onStorageOrQueue);
      window.removeEventListener('offline_queue_updated', onStorageOrQueue);
    };
  }, [checkConnectionNow, refreshLocalCounts]);

  // Auto-reintento cada 8s mientras esté offline o tenga ventas pendientes
  useEffect(() => {
    if (!isOffline && pendingSales === 0) return;
    const timer = setInterval(() => {
      checkConnectionNow(true);
    }, 8000);
    return () => clearInterval(timer);
  }, [isOffline, pendingSales, checkConnectionNow]);

  if (!isOffline && pendingSales === 0) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[75] max-w-[95vw] sm:max-w-2xl px-4 py-2.5 rounded-2xl border shadow-2xl backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 transition-all duration-300 bg-slate-950/92 text-white border-amber-400/40">
      <div className="flex items-center gap-2.5 min-w-0">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
            isOffline
              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
          }`}
        >
          {isOffline ? <WifiOff size={16} /> : <CloudUpload size={16} />}
        </div>
        <div className="min-w-0">
          <div className="text-xs font-bold flex items-center gap-1.5 flex-wrap">
            <span>{isOffline ? t('Modo Offline Activo') : t('Sincronizando pendientes')}</span>
            {isDesktop && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/25">
                <Monitor size={10} />  {t('Windows Desktop')} </span>
            )}
          </div>
          <p className="text-[11px] text-slate-300 truncate">
            {isOffline
              ? t('Trabajando con datos locales ({{v0}} vistas en caché){{v1}}', { v0: cachedEntries, v1: pendingSales > 0 ? ` · ${pendingSales} venta${pendingSales === 1 ? '' : 's'} en cola` : '' })
              : t('{{v0}} venta{{v1}} POS esperando subida automática', { v0: pendingSales, v1: pendingSales === 1 ? '' : 's' })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isOffline && pendingSales > 0 ? (
          <button
            type="button"
            disabled={syncing}
            onClick={syncAllQueuedSales}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 size={13} />
            {syncing ? t('Sincronizando...') : t('Sincronizar ahora')}
          </button>
        ) : (
          <button
            type="button"
            disabled={checking}
            onClick={() => checkConnectionNow(false)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={13} className={checking ? 'animate-spin' : ''} />
            {checking ? t('Probando...') : t('Reconectar')}
          </button>
        )}
      </div>
    </div>
  );
}
