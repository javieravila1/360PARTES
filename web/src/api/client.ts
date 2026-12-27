import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { extractBusinessIdFromPath } from '../utils/routes';
import {
  buildOfflineCacheKey,
  isCacheableGetUrl,
  isDesktopAppRuntime,
  loadOfflineGetResponse,
  saveOfflineGetResponse,
} from '../utils/offlineApiCache';

let loggingOut = false;
let sessionAbortController = new AbortController();

export const isLoggingOut = () => loggingOut;

export const beginLogoutSession = () => {
  loggingOut = true;
  sessionAbortController.abort();
  sessionAbortController = new AbortController();
};

export const finishLogoutSession = () => {
  loggingOut = false;
};

const isPublicEndpoint = (url?: string) => {
  if (!url) return false;
  return (
    url.startsWith('/auth/') ||
    url.startsWith('/settings/public/') ||
    url.startsWith('/payments/public/') ||
    url.startsWith('/public/') ||
    url.startsWith('/portal/') ||
    url.startsWith('/health')
  );
};

export const resolveApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    // En 360PARTES Desktop (Electron), el servidor local embebido hace proxy transparente de /api/v1 a la nube
    if (isDesktopAppRuntime()) {
      return `${window.location.origin}/api/v1`;
    }
    const host = window.location.hostname.toLowerCase();
    // Same-origin en 360partes.cloud y cualquier subdominio (*.360partes.cloud) para aislar cookies por empresa
    if (host === '360partes.cloud' || host.endsWith('.360partes.cloud')) {
      return `${window.location.origin}/api/v1`;
    }
  }
  return import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api/v1`;
};

export const resolveHealthUrl = () => `${resolveApiBaseUrl().replace(/\/+$/, '')}/health`;

const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const publicReq = isPublicEndpoint(config.url);

  // Evitar disparar peticiones privadas que devolverían 401 durante/después del cierre de sesión
  if (!publicReq && (loggingOut || !useAuthStore.getState().isAuthenticated)) {
    const controller = new AbortController();
    controller.abort();
    config.signal = controller.signal;
    return config;
  }

  if (!publicReq && !config.signal) {
    config.signal = sessionAbortController.signal;
  }

  // Enviar idioma activo al backend para respuestas/errores localizados
  try {
    const activeLang = localStorage.getItem('erp_lang') === 'en' ? 'en' : 'es';
    config.headers['Accept-Language'] = activeLang;
  } catch {
    config.headers['Accept-Language'] = 'es';
  }

  if (!config.headers['X-Business-ID'] && !config.headers['x-business-id']) {
    const urlBusinessId =
      typeof window !== 'undefined' ? extractBusinessIdFromPath(window.location.pathname) : null;
    const activeBusinessId = urlBusinessId || useBusinessStore.getState().currentBusiness?.id;
    if (activeBusinessId) {
      config.headers['X-Business-ID'] = activeBusinessId;
    }
  }

  // Identificar app de escritorio Windows para auditoría y sesiones activas
  if (isDesktopAppRuntime()) {
    const desktopMeta = (window as any).desktopApp;
    config.headers['X-Client-Platform'] = 'WINDOWS_DESKTOP';
    if (desktopMeta?.deviceModel) {
      config.headers['X-Device-Model'] = desktopMeta.deviceModel;
    }
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || 'get').toLowerCase();
    const reqUrl = response.config?.url || '';
    if (method === 'get' && isCacheableGetUrl(reqUrl) && response.status >= 200 && response.status < 300) {
      const bizHeader =
        (response.config?.headers?.['X-Business-ID'] as string) ||
        (response.config?.headers?.['x-business-id'] as string) ||
        useBusinessStore.getState().currentBusiness?.id ||
        null;
      const userId = useAuthStore.getState().user?.id || null;
      const key = buildOfflineCacheKey(
        reqUrl,
        response.config?.params as Record<string, unknown> | undefined,
        bizHeader,
        userId
      );
      void saveOfflineGetResponse({
        key,
        url: reqUrl,
        businessId: bizHeader || 'global',
        updatedAt: Date.now(),
        data: response.data,
      });
    }
    return response;
  },
  async (error) => {
    // Peticiones canceladas limpiamente al cerrar sesión: no disparar errores de red ni logout en bucle
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }

    if (error.response && error.response.status === 401) {
      // /auth/me gestiona su propio 401 dentro de authStore.fetchMe sin forzar recarga completa
      const reqUrl = String(error.config?.url || '');
      if (loggingOut || reqUrl.includes('/auth/me')) {
        return Promise.reject(error);
      }
      beginLogoutSession();
      useBusinessStore.getState().clearBusiness();
      useAuthStore.setState({ isAuthenticated: false, user: null, userLoaded: false });
      if (window.location.pathname !== '/login') {
        const currentTarget = window.location.pathname + window.location.search;
        const nextQuery =
          currentTarget && currentTarget !== '/'
            ? `?next=${encodeURIComponent(currentTarget)}`
            : '';
        window.location.href = `/login${nextQuery}`;
      }
    } else if (
      !error.response ||
      error.code === 'ERR_NETWORK' ||
      error.response.status === 502 ||
      error.response.status === 503 ||
      error.response.status === 504
    ) {
      // Modo Offline-First: si es una consulta GET cacheada previamente, servir el snapshot local
      const method = (error.config?.method || 'get').toLowerCase();
      const reqUrl = String(error.config?.url || '');
      if (method === 'get' && isCacheableGetUrl(reqUrl) && !loggingOut) {
        const bizHeader =
          (error.config?.headers?.['X-Business-ID'] as string) ||
          (error.config?.headers?.['x-business-id'] as string) ||
          useBusinessStore.getState().currentBusiness?.id ||
          null;
        const userId = useAuthStore.getState().user?.id || null;
        const key = buildOfflineCacheKey(
          reqUrl,
          error.config?.params as Record<string, unknown> | undefined,
          bizHeader,
          userId
        );
        const cached = await loadOfflineGetResponse(key);
        if (cached) {
          window.dispatchEvent(new Event('offline_cache_hit'));
          return {
            data: cached.data,
            status: 200,
            statusText: 'OK (Offline Cache)',
            headers: { 'x-from-offline-cache': '1' },
            config: error.config,
          };
        }
      }
      if (!loggingOut) {
        window.dispatchEvent(new Event('backend_down'));
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
