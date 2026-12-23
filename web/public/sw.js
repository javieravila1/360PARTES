/* eslint-disable no-restricted-globals */
/**
 * Service Worker Offline-First para 360PARTES PWA (Windows, Mac, Linux, Android).
 * - Precachea todo el App Shell (index.html + chunks JS/CSS + íconos) leyendo /sw-precache.json.
 * - Navegación (HTML): Network-First con timeout de 2.5s -> fallback inmediato a caché /index.html.
 * - Assets con hash (/assets/*): Cache-First -> descarga y guarda si faltara.
 * - Medios (/uploads/*): Stale-While-Revalidate en caché independiente para logos y fotos offline.
 * - API (/api/*): pasa directo a la red (el caché offline de datos JSON y cola POS se maneja en IndexedDB).
 */

const SHELL_CACHE_PREFIX = '360partes-shell-';
const MEDIA_CACHE = '360partes-media-v1';
const FALLBACK_SHELL_CACHE = '360partes-shell-current';

async function precacheFromManifest() {
  let version = 'current';
  let urls = ['/', '/index.html', '/manifest.webmanifest', '/favicon-192.png', '/icon-512.png', '/logo.png'];

  try {
    const res = await fetch('/sw-precache.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.version) version = String(data.version);
      if (Array.isArray(data?.urls) && data.urls.length > 0) {
        urls = Array.from(new Set([...urls, ...data.urls]));
      }
    }
  } catch {
    // Offline durante install: usar lista mínima
  }

  const cacheName = `${SHELL_CACHE_PREFIX}${version}`;
  const cache = await caches.open(cacheName);

  // Precargar en lotes controlados para no saturar la red y tolerar cualquier fallo individual
  const BATCH = 12;
  for (let i = 0; i < urls.length; i += BATCH) {
    const slice = urls.slice(i, i + BATCH);
    await Promise.allSettled(
      slice.map(async (u) => {
        try {
          const req = new Request(u, { cache: 'reload' });
          const r = await fetch(req);
          if (r.ok) await cache.put(u, r);
        } catch {
          // ignorar recurso individual inaccesible
        }
      })
    );
  }

  // Limpiar versiones anteriores del shell para no dejar archivos viejos nunca
  const keys = await caches.keys();
  await Promise.all(
    keys
      .filter((k) => k.startsWith(SHELL_CACHE_PREFIX) && k !== cacheName)
      .map((k) => caches.delete(k))
  );
  return cacheName;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    precacheFromManifest().then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
    })()
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'PRECACHE_ALL') {
    event.waitUntil(precacheFromManifest());
  }
});

async function fetchWithTimeout(request, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function getLatestShellCache() {
  const keys = await caches.keys();
  const shellKey = keys.find((k) => k.startsWith(SHELL_CACHE_PREFIX)) || FALLBACK_SHELL_CACHE;
  return caches.open(shellKey);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Manifest PWA dinámico por subdominio: Network-First con fallback a caché offline
  if (url.pathname === '/api/v1/settings/public/manifest.webmanifest') {
    event.respondWith(
      (async () => {
        const cache = await getLatestShellCache();
        try {
          const res = await fetchWithTimeout(request, 2500);
          if (res && res.ok) {
            cache.put(request, res.clone()).catch(() => {});
            return res;
          }
        } catch {
          // Offline: responder manifest cacheado o estático
        }
        return (await cache.match(request)) || (await caches.match('/manifest.webmanifest')) || new Response('{}', { status: 200, headers: { 'Content-Type': 'application/manifest+json' } });
      })()
    );
    return;
  }

  // Nunca interceptar API, descargas binarias .exe ni archivos de control del SW
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/downloads/') ||
    url.pathname === '/sw.js' ||
    url.pathname === '/sw-precache.json'
  ) {
    return;
  }

  // 1. Navegación SPA (HTML): Network-First con timeout rápido -> fallback inmediato a /index.html cacheado
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const networkRes = await fetchWithTimeout(request, 2600);
          if (networkRes && networkRes.ok) {
            const cache = await getLatestShellCache();
            cache.put('/index.html', networkRes.clone()).catch(() => {});
            return networkRes;
          }
        } catch {
          // Sin conexión o servidor lento -> responder desde caché local al instante
        }
        const cached = (await caches.match('/index.html')) || (await caches.match('/'));
        if (cached) return cached;
        return new Response('Sin conexión y sin caché inicial. Abre 360PARTES una vez con internet.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })()
    );
    return;
  }

  // 2. Fotos de productos y logos (/uploads/*): Stale-While-Revalidate
  if (url.pathname.startsWith('/uploads/')) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(MEDIA_CACHE);
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((res) => {
            if (res && res.ok) cache.put(request, res.clone()).catch(() => {});
            return res;
          })
          .catch(() => null);
        return cached || (await networkPromise) || new Response('', { status: 404 });
      })()
    );
    return;
  }

  // 3. Assets estáticos (/assets/*, íconos, CSS, JS, fuentes): Cache-First instantáneo
  event.respondWith(
    (async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      try {
        const res = await fetch(request);
        if (res && res.ok && res.type === 'basic') {
          const cache = await getLatestShellCache();
          cache.put(request, res.clone()).catch(() => {});
        }
        return res;
      } catch {
        return new Response('', { status: 504 });
      }
    })()
  );
});
