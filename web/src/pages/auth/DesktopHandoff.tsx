import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Monitor, AlertTriangle } from 'lucide-react';
import apiClient, { finishLogoutSession } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';

/**
 * Pantalla puente usada por la App de Escritorio Windows cuando se abre desde la Web
 * mediante el protocolo `360partes://open?code=...&path=...`.
 * Canjea el código efímero de un solo uso y restaura la sesión autenticada sin pedir clave.
 */
export default function DesktopHandoff() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = (searchParams.get('code') || '').trim();
    const fallbackPath = (searchParams.get('path') || '/businesses').trim();

    if (!code) {
      navigate(fallbackPath.startsWith('/') ? fallbackPath : '/businesses', { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        finishLogoutSession();
        const { data } = await apiClient.post<{ target_path?: string }>('/auth/desktop-handoff/exchange', {
          code,
        });
        await fetchMe();
        if (cancelled) return;
        const dest =
          data?.target_path && data.target_path.startsWith('/')
            ? data.target_path
            : fallbackPath.startsWith('/')
              ? fallbackPath
              : '/businesses';
        navigate(dest, { replace: true });
      } catch (err: any) {
        if (cancelled) return;
        setError(
          err?.response?.data?.detail ||
            'El enlace rápido expiró o ya fue utilizado. Inicia sesión normalmente.'
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams, navigate, fetchMe]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060a13] text-slate-100 p-6">
      <div className="max-w-sm w-full floating-container p-6 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
          {error ? <AlertTriangle size={22} className="text-amber-400" /> : <Monitor size={22} />}
        </div>
        {error ? (
          <>
            <h2 className="text-base font-bold">{t('No se pudo enlazar la sesión')}</h2>
            <p className="text-xs text-slate-400 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/login', { replace: true })}
              className="btn-primary w-full py-2.5 text-xs"
            >
               {t('Ir al inicio de sesión')} </button>
          </>
        ) : (
          <>
            <h2 className="text-base font-bold">{t('Sincronizando tu sesión...')}</h2>
            <p className="text-xs text-slate-400">
               {t('Conectando 360PARTES Escritorio con tu cuenta en la nube.')} </p>
            <div className="w-5 h-5 mx-auto rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
          </>
        )}
      </div>
    </div>
  );
}
