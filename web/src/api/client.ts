import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { extractBusinessIdFromPath } from '../utils/routes';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:8000/api/v1`,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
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
    if (error.response && error.response.status === 401) {
      useAuthStore.getState().logout();
      if (window.location.pathname !== '/login') {
        const currentTarget = window.location.pathname + window.location.search;
        const nextQuery =
          currentTarget && currentTarget !== '/'
            ? `?next=${encodeURIComponent(currentTarget)}`
            : '';
        window.location.href = `/login${nextQuery}`;
      }
    } else if (!error.response || error.code === 'ERR_NETWORK' || error.response.status === 502 || error.response.status === 503 || error.response.status === 504) {
      window.dispatchEvent(new Event('backend_down'));
    }
    return Promise.reject(error);
  }
);

export default apiClient;
