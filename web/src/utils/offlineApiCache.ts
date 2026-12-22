/**
 * Motor de Caché Offline-First (IndexedDB + fallback localStorage) para 360PARTES Web & Windows Desktop.
 *
 * - Almacena automáticamente respuestas GET de lectura (negocios, productos, clientes, marcas,
 *   categorías, proveedores, ventas, compras, devoluciones, analítica y configuración) en IndexedDB.
 * - Cuando se pierde el internet en PC/Windows o navegador, entrega los datos locales de inmediato
 *   sin bloquear la interfaz con pantalla de mantenimiento.
 * - Mantiene aislamiento estricto por usuario y sede (X-Business-ID).
 */

const DB_NAME = '360partes_offline_db_v1';
const STORE_NAME = 'http_get_cache';
const DB_VERSION = 1;
const MAX_CACHE_ENTRIES = 450;

export interface CachedGetEntry {
  key: string;
  url: string;
  businessId: string;
  updatedAt: number;
  data: unknown;
}

const CACHEABLE_GET_PREFIXES = [
  '/auth/me',
  '/auth/my-system',
  '/businesses',
  '/products',
  '/customers',
  '/suppliers',
  '/brands',
  '/categories',
  '/sales',
  '/purchases',
  '/returns',
  '/dashboard',
  '/analytics',
  '/availability',
  '/settings',
  '/inventory',
  '/notifications',
  '/payment-links',
  '/fiscal',
  '/geo',
  '/accounting',
];

export function isCacheableGetUrl(url?: string): boolean {
  if (!url) return false;
  const clean = url.split('?')[0].trim();
  if (!clean.startsWith('/')) return false;
  if (clean.startsWith('/health') || clean.startsWith('/auth/logout')) return false;
  return CACHEABLE_GET_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}

export function buildOfflineCacheKey(
  url: string,
  params?: Record<string, unknown>,
  businessId?: string | null,
  userId?: string | null
): string {
  const cleanUser = userId || 'anon';
  const cleanBiz = businessId || 'global';
  let serializedParams = '';
  if (params && typeof params === 'object') {
    const entries = Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '')
      .sort(([a], [b]) => a.localeCompare(b));
    if (entries.length > 0) {
      serializedParams = `?${entries.map(([k, v]) => `${k}=${String(v)}`).join('&')}`;
    }
  }
  return `${cleanUser}::${cleanBiz}::${url}${serializedParams}`;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'key' });
          store.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

const memFallback = new Map<string, CachedGetEntry>();

export async function saveOfflineGetResponse(entry: CachedGetEntry): Promise<void> {
  memFallback.set(entry.key, entry);
  const db = await openOfflineDb();
  if (!db) {
    try {
      localStorage.setItem(`360_idb_fb_${entry.key}`, JSON.stringify(entry));
    } catch {
      // quota exceeded: degradar silenciosamente
    }
    return;
  }

  const writeAsync = () =>
    new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(entry);

        const countReq = store.count();
        countReq.onsuccess = () => {
          if (countReq.result > MAX_CACHE_ENTRIES) {
            const idx = store.index('updatedAt');
            const excess = countReq.result - MAX_CACHE_ENTRIES;
            let removed = 0;
            idx.openCursor().onsuccess = (ev) => {
              const cursor = (ev.target as IDBRequest<IDBCursorWithValue | null>).result;
              if (cursor && removed < excess) {
                cursor.delete();
                removed++;
                cursor.continue();
              }
            };
          }
        };

        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });

  if (typeof window !== 'undefined' && typeof (window as any).requestIdleCallback === 'function') {
    (window as any).requestIdleCallback(() => {
      void writeAsync();
    }, { timeout: 1500 });
    return;
  }
  return writeAsync();
}

export async function loadOfflineGetResponse(key: string): Promise<CachedGetEntry | null> {
  const inMem = memFallback.get(key);
  const db = await openOfflineDb();
  if (!db) {
    if (inMem) return inMem;
    try {
      const raw = localStorage.getItem(`360_idb_fb_${key}`);
      return raw ? (JSON.parse(raw) as CachedGetEntry) : null;
    } catch {
      return null;
    }
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => {
        const result = (req.result as CachedGetEntry | undefined) || inMem || null;
        if (result) memFallback.set(key, result);
        resolve(result);
      };
      req.onerror = () => resolve(inMem || null);
    } catch {
      resolve(inMem || null);
    }
  });
}

export async function clearOfflineApiCache(): Promise<void> {
  memFallback.clear();
  const db = await openOfflineDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getOfflineCacheStats(): Promise<{ entries: number; lastUpdatedAt: number | null }> {
  const db = await openOfflineDb();
  if (!db) {
    let latest: number | null = null;
    memFallback.forEach((v) => {
      if (!latest || v.updatedAt > latest) latest = v.updatedAt;
    });
    return { entries: memFallback.size, lastUpdatedAt: latest };
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const countReq = store.count();
      const idx = store.index('updatedAt');
      let latest: number | null = null;
      idx.openCursor(null, 'prev').onsuccess = (ev) => {
        const cursor = (ev.target as IDBRequest<IDBCursorWithValue | null>).result;
        if (cursor) latest = (cursor.value as CachedGetEntry).updatedAt;
      };
      tx.oncomplete = () => resolve({ entries: countReq.result || 0, lastUpdatedAt: latest });
      tx.onerror = () => resolve({ entries: 0, lastUpdatedAt: null });
    } catch {
      resolve({ entries: 0, lastUpdatedAt: null });
    }
  });
}

/**
 * Cuenta todas las ventas POS encoladas localmente en cualquier sede de este PC/navegador.
 */
export function countAllPendingOfflineSales(): number {
  if (typeof localStorage === 'undefined') return 0;
  let total = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('360pos_offline_queue_v1_')) {
        const parsed = JSON.parse(localStorage.getItem(k) || '[]');
        if (Array.isArray(parsed)) total += parsed.length;
      }
    }
  } catch {
    // ignore
  }
  return total;
}

export function isDesktopAppRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).desktopApp?.isDesktop);
}
