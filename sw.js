/* OpenX Smartboard offline-first service worker.
 * Same-origin shell + explicitly allowlisted CDN dependencies are cached.
 * Firebase/license status remains server-authoritative whenever online.
 */
const CACHE_PREFIX = 'openx-smartboard-';
const ACTIVE_CACHE = 'openx-smartboard-active-v26';

const APP_SHELL = [
  './index.html',
  './Simulation.html',
  './ebal-pdf-viewer.js',
  './styles.css',
  './app.js',
  './ebook-canvas.js',
  './circle-and-go.js',
  './manifest.json',
  './icon.png',
  './icon-512.png'
];

// Dependencies directly referenced by the uploaded HTML/app files.
// Firebase's nested ESM imports are cached as the browser requests them online.
const CDN_PRECACHE = [
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
  'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css',
  'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js',
  'https://cdn.jsdelivr.net/npm/iink-js@2.0.2/dist/iink.min.js',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js',
  'https://cdn.jsdelivr.net/npm/pptx-svg@0.6.5/dist/index.js',
  'https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js'
];

const CACHEABLE_CDN_HOSTS = new Set([
  'cdnjs.cloudflare.com',
  'cdn.jsdelivr.net',
  'www.gstatic.com'
]);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(ACTIVE_CACHE);

    // Attempt every file independently so a missing optional asset doesn't stop
    // the service worker from installing.
    await Promise.all(APP_SHELL.map(async (path) => {
      try {
        const request = new Request(path, { cache: 'reload' });
        const response = await fetch(request);
        if (response.ok && response.type !== 'opaque') {
          await cache.put(request, response.clone());
        }
      } catch (_) {
        // A deployment may omit optional assets; cache all available shell files.
      }
    }));

    await Promise.all(CDN_PRECACHE.map(async (url) => {
      try {
        const request = new Request(url, { mode: 'cors', cache: 'reload' });
        const response = await fetch(request);
        if (response.ok && response.type !== 'opaque') {
          await cache.put(request, response.clone());
        }
      } catch (_) {
        // CDN cache warm-up is best-effort; the user may still be online later.
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== ACTIVE_CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});


async function cacheSuccessfulResponse(request, response) {
  if (response && response.ok && response.type !== 'opaque') {
    const cache = await caches.open(ACTIVE_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}


async function networkFirst(request) {
  try {
    return await cacheSuccessfulResponse(request, await fetch(request));
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    const shell = await caches.match('./index.html');
    if (shell) return shell;
    throw error;
  }
}


async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  return cacheSuccessfulResponse(request, await fetch(request));
}


async function cdnCacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    return await cacheSuccessfulResponse(request, await fetch(request));
  } catch (error) {
    // This throws if the dependency wasn't previously downloaded while online.
    throw error;
  }
}


self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;


  const url = new URL(request.url);

  // Never cache update/version checks.
  if (url.origin === self.location.origin && url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(request, { cache: 'no-store' }));
    return;
  }

  // Cache only known public CDN dependencies. Firebase/API calls are not cached.
  if (CACHEABLE_CDN_HOSTS.has(url.hostname)) {
    event.respondWith(cdnCacheFirst(request));
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Vercel API routes are dynamic/large and must never be cached as app assets.
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname === self.location.pathname) {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});


self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type !== 'OPENX_PREPARE_UPDATE') return;

  const version = String(data.version || '');
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(ACTIVE_CACHE);
      for (const path of APP_SHELL) {
        try {
          const request = new Request(path, { cache: 'no-store' });
          const response = await fetch(request);
          if (response.ok && response.type !== 'opaque') {
            await cache.put(new Request(path), response.clone());
          }
        } catch (_) {
          // Optional file failure must not stop the core update.
        }
      }
      // Warm the CDN cache on an explicit user-requested update as well.
      for (const url of CDN_PRECACHE) {
        try {
          const request = new Request(url, { mode: 'cors', cache: 'no-store' });
          const response = await fetch(request);
          if (response.ok && response.type !== 'opaque') {
            await cache.put(request, response.clone());
          }
        } catch (_) {}
      }

      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach((client) => client.postMessage({ type: 'OPENX_UPDATE_READY', version }));
    } catch (error) {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach((client) => client.postMessage({ type: 'OPENX_UPDATE_FAILED', version }));
    }
  })());
});
