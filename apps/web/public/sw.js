const CACHE_NAME = 'kinezo-pwa-v2';
const CORE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/images/site_settings/pwa-192x192.png',
  '/images/site_settings/pwa-512x512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin')) return;

  // Network-first for HTML navigations so users always see fresh content
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => (await caches.match('/')) || new Response('Offline', { status: 503 }))
    );
    return;
  }

  // Pass through other requests cleanly with cache fallback
  event.respondWith(
    fetch(request).catch(
      async () => (await caches.match(request)) || new Response('', { status: 503 })
    )
  );
});
