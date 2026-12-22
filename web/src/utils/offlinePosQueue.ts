/**
 * Motor POS Offline-First para 360PARTES.
 * - Cachea el catálogo operativo de cada sede (productos, clientes, marcas, categorías)
 *   para seguir vendiendo si se cae el internet del local.
 * - Encola ventas realizadas sin conexión y las sincroniza en orden cronológico
 *   al volver la conectividad.
 */

export interface OfflinePosCatalogCache {
  updatedAt: string;
  products: any[];
  customers: any[];
  brands: any[];
  categories: any[];
}

export interface PendingOfflineSale {
  localId: string;
  businessId: string;
  createdAt: string;
  total: number;
  paymentMethod: string;
  customerName: string;
  itemsCount: number;
  payload: Record<string, any>;
  lastError?: string | null;
}

const catalogKey = (businessId: string) => `360pos_cache_v1_${businessId}`;
const queueKey = (businessId: string) => `360pos_offline_queue_v1_${businessId}`;

export function savePosCatalogCache(
  businessId: string,
  data: Omit<OfflinePosCatalogCache, 'updatedAt'>
): void {
  try {
    const payload: OfflinePosCatalogCache = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(catalogKey(businessId), JSON.stringify(payload));
  } catch {
    // Quota exceeded o modo privado: degradar silenciosamente
  }
}

export function loadPosCatalogCache(businessId: string): OfflinePosCatalogCache | null {
  try {
    const raw = localStorage.getItem(catalogKey(businessId));
    if (!raw) return null;
    return JSON.parse(raw) as OfflinePosCatalogCache;
  } catch {
    return null;
  }
}

export function getOfflineSalesQueue(businessId: string): PendingOfflineSale[] {
  try {
    const raw = localStorage.getItem(queueKey(businessId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setOfflineSalesQueue(businessId: string, queue: PendingOfflineSale[]): void {
  try {
    localStorage.setItem(queueKey(businessId), JSON.stringify(queue));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('offline_queue_updated'));
    }
  } catch {
    // ignore
  }
}

export function enqueueOfflineSale(
  businessId: string,
  sale: Omit<PendingOfflineSale, 'localId' | 'businessId' | 'createdAt'>
): PendingOfflineSale {
  const shortCode = Math.random().toString(36).slice(2, 6).toUpperCase();
  const entry: PendingOfflineSale = {
    ...sale,
    localId: `OFF-${shortCode}`,
    businessId,
    createdAt: new Date().toISOString(),
    lastError: null,
  };
  const current = getOfflineSalesQueue(businessId);
  current.push(entry);
  setOfflineSalesQueue(businessId, current);
  return entry;
}

export function removeOfflineSale(businessId: string, localId: string): PendingOfflineSale[] {
  const next = getOfflineSalesQueue(businessId).filter((s) => s.localId !== localId);
  setOfflineSalesQueue(businessId, next);
  return next;
}

export function markOfflineSaleError(
  businessId: string,
  localId: string,
  errorMessage: string
): PendingOfflineSale[] {
  const next = getOfflineSalesQueue(businessId).map((s) =>
    s.localId === localId ? { ...s, lastError: errorMessage } : s
  );
  setOfflineSalesQueue(businessId, next);
  return next;
}

export function isNetworkOfflineError(error: any): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (!error) return false;
  if (!error.response && (error.code === 'ERR_NETWORK' || error.message === 'Network Error')) {
    return true;
  }
  const status = error?.response?.status;
  return status === 502 || status === 503 || status === 504;
}
