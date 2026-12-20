import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { extractBusinessIdFromPath } from '../utils/routes';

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
    url.startsWith('/health')
  );
};

const resolveApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    // Same-origin en 360partes.cloud y cualquier subdominio (*.360partes.cloud) para aislar cookies por empresa
    if (host === '360partes.cloud' || host.endsWith('.360partes.cloud')) {
      return `${window.location.origin}/api/v1`;
    }
  }
  return import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api/v1`;
};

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

  if (!config.headers['X-Business-ID'] && !config.headers['x-business-id']) {
    const urlBusinessId =
      typeof window !== 'undefined' ? extractBusinessIdFromPath(window.location.pathname) : null;
    const activeBusinessId = urlBusinessId || useBusinessStore.getState().currentBusiness?.id;
    if (activeBusinessId) {
      config.headers['X-Business-ID'] = activeBusinessId;
    }
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Peticiones canceladas limpiamente al cerrar sesión: no disparar errores de red ni logout en bucle
    if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }

    if (error.response && error.response.status === 401) {
      // Si /auth/me falla durante la verificación silenciosa de cookie en subdominio, no forzar recarga
      const reqUrl = String(error.config?.url || '');
      if (loggingOut || (reqUrl.includes('/auth/me') && !useAuthStore.getState().isAuthenticated)) {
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
      if (!loggingOut) {
        window.dispatchEvent(new Event('backend_down'));
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
