import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import apiClient, { finishLogoutSession } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { sanitizeNextUrl } from '../../utils/routes';
import { useTranslation } from 'react-i18next';

/**
 * Pantalla puente de un solo uso para cookies aisladas por subdominio (host-only).
 * Canjea el código efímero en el subdominio destino y establece la sesión aislada sin
 * afectar otras pestañas abiertas en 360partes.cloud u otros subdominios.
 */
export default function AuthHandoff() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuthenticated = useAuthStore((s) => s.setAuthenticated);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = (searchParams.get('code') || '').trim();
    const rawNext = sanitizeNextUrl(searchParams.get('next'));

    if (!code) {
      navigate('/login', { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        finishLogoutSession();
        const { data } = await apiClient.post<{ next_path?: string }>(
          '/auth/subdomain-handoff/exchange',
          { code }
        );
        setAuthenticated(true);
        const me = await fetchMe();
        if (cancelled) return;
        if (!me) {
          setError('No se pudo validar la sesión en este portal. Inicia sesión nuevamente.');
          return;
        }

        const candidate = rawNext || sanitizeNextUrl(data?.next_path || null);
        const safeNext =
          candidate && candidate !== '/' && (!candidate.startsWith('/superadmin') || me.is_superadmin)
            ? candidate
            : null;
        const dest =
          safeNext ||
          (me.is_superadmin
            ? '/superadmin'
            : me.is_staff_only
              ? '/availability'
              : '/businesses');
        navigate(dest, { replace: true });
      } catch (err: any) {
        if (cancelled) return;
        setError(
          err?.response?.data?.detail ||
            'El enlace de acceso expiró o ya fue utilizado. Inicia sesión normalmente.'
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams, navigate, setAuthenticated, fetchMe]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060a13] text-slate-100 p-6">
      <div className="max-w-sm w-full floating-container p-6 text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
          {error ? <AlertTriangle size={22} className="text-amber-400" /> : <ShieldCheck size={22} />}
        </div>
        {error ? (
          <>
            <h2 className="text-base font-bold">{t('No se pudo completar el acceso')}</h2>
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
            <h2 className="text-base font-bold">{t('Ingresando a tu portal aislado...')}</h2>
            <p className="text-xs text-slate-400">
               {t('Estableciendo sesión segura independiente para este subdominio.')} </p>
            <div className="w-5 h-5 mx-auto rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
          </>
        )}
      </div>
    </div>
  );
}
