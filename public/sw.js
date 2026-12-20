// Service Worker for «جود» Quran App (PWA)
const CACHE_NAME = 'jood-quran-cache-v2';
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  "/jood-audio.js",
  '/manifest.json',
  '/favicon.svg',
  '/pwa-icon.svg',
  '/fonts/KFGQPC_HAFS.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Jood SW] Pre-caching core assets');
      return cache.addAll(PRECACHE_ASSETS).catch((err) => {
        console.warn('[Jood SW] Cache addAll warning:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key.startsWith("jood-quran-cache-") && key !== CACHE_NAME) {
            console.log('[Jood SW] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Strategy 1: Cache-First for static fonts and local assets
  if (url.pathname.startsWith('/fonts/') || url.pathname.endsWith('.woff2') || url.pathname.endsWith('.svg') || url.pathname.endsWith('.png')) {
    event.respondWith(
      caches.match(event.request, {ignoreVary:true}).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const respClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, respClone));
          }
          return response;
        });
      })
    );
    return;
  }

  // Strategy 2: Network-First with Cache Fallback for pages and scripts
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const respClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, respClone));
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request, {ignoreVary:true}).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return new Response('Network error and no offline cache available', {
            status: 503,
            statusText: 'Service Unavailable'
          });
        });
      })
  );
});
