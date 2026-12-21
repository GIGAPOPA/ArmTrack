'use strict';
const base = self.registration.scope;
const prefix = 'armtrack:' + base + ':';
const cacheName = prefix + '1';
const files = ['./', 'index.html', 'styles.css', 'app.js', 'manifest.json', 'sw.js'];
const urls = files.map((file) => new URL(file, base).href);

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })));
      await self.skipWaiting();
    })()
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  if (request.method !== 'GET' || !urls.includes(url.href)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 4500);
      try {
        const response = await fetch(request, { cache: 'no-store', signal: ctrl.signal });
        if (response.ok) {
          const pages = urls.slice(0, 2);
          const keys = pages.includes(url.href) ? pages : [url.href];
          await Promise.all(keys.map((key) => cache.put(key, response.clone()))).catch(() => {});
          return response;
        }
        return (await cache.match(url.href)) || response;
      } catch {
        return (await cache.match(url.href)) || Response.error();
      } finally {
        clearTimeout(timeout);
      }
    })()
  );
});
