/* Substituted by build-offline.mjs. This file is not served directly. */
const VERSION = __VERSION__;
const FILES = __FILES__;
const PREFIX = 'dendrocalc-shell-';
const CACHE = PREFIX + VERSION;
const resourceURL = file => new URL(file, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      await cache.addAll(FILES.map(file => new Request(resourceURL(file), { cache: 'reload' })));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
    // Updates wait until all old tabs close, preserving calculations in progress.
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      const page = await cache.match(resourceURL('./index.html'));
      if (page) return page;
    }
    const cached = await cache.match(request);
    return cached || fetch(request);
  })());
});
