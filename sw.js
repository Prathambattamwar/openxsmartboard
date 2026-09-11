const CACHE_PREFIX = 'openx-smartboard-';
const ACTIVE_CACHE = 'openx-smartboard-active-v3';

const APP_SHELL = [
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  // Do not pre-download the whole application on every service-worker check.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

async function putInActiveCache(request, response) {
  if (!response || !response.ok || response.type === 'opaque') return;
  const cache = await caches.open(ACTIVE_CACHE);
  await cache.put(request, response.clone());
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    await putInActiveCache(request, response);
    return response;
  } catch (_) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw _;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  await putInActiveCache(request, response);
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // The tiny version file is never cached.
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }

  // A normal refresh/navigation asks the network for the newest HTML.
  if (event.request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname === self.location.pathname) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  // Static files use cache normally and are refreshed only when an update is accepted.
  event.respondWith(cacheFirst(event.request));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'OPENX_PREPARE_UPDATE') return;

  const version = String(data.version || '');
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(ACTIVE_CACHE);

      // Fetch the complete latest core exactly once, only after Update Now.
      for (const path of APP_SHELL) {
        try {
          const request = new Request(path, { cache: 'no-store' });
          const response = await fetch(request);
          if (response.ok && response.type !== 'opaque') {
            await cache.put(new Request(path), response.clone());
          }
        } catch (_) {
          // Optional icon/asset failure must not stop the core update.
        }
      }

      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach(client => client.postMessage({
        type: 'OPENX_UPDATE_READY',
        version
      }));
    } catch (error) {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach(client => client.postMessage({
        type: 'OPENX_UPDATE_FAILED',
        version
      }));
    }
  })());
});