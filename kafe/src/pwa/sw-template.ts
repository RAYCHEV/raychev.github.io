export const SW_CACHE_PREFIX = 'kafe-';

export function ownsPath(pathname: string): boolean {
  return pathname === '/kafe' || pathname.startsWith('/kafe/');
}

export function staleKafeCaches(names: string[], current: string): string[] {
  return names.filter((name) => name.startsWith(SW_CACHE_PREFIX) && name !== current);
}

export function buildServiceWorker(options: { version: string; files: string[] }): string {
  const cacheName = `${SW_CACHE_PREFIX}${options.version}`;
  const precache = options.files
    .filter((file) => file !== 'sw.js')
    .map((file) => `/kafe/${file.replace(/^\//, '')}`);
  if (!precache.includes('/kafe/index.html')) precache.unshift('/kafe/index.html');

  return `/* kafe service worker. Scope is limited to /kafe/. */
const CACHE = ${JSON.stringify(cacheName)};
const PRECACHE = ${JSON.stringify(precache)};
const FALLBACK = '/kafe/index.html';

function owns(url) {
  return url.origin === self.location.origin && (url.pathname === '/kafe' || url.pathname.startsWith('/kafe/'));
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('kafe-') && key !== CACHE).map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!owns(url) || url.pathname === '/kafe/sw.js' || url.pathname === '/kafe/discord' || url.pathname === '/kafe/discord/') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(FALLBACK, copy)).catch(() => {});
        return response;
      }).catch(() => caches.open(CACHE).then((cache) => cache.match(FALLBACK).then((cached) => {
        if (cached) return cached;
        return new Response('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>kafe</title></head><body><p>kafe is offline and the app shell is not cached yet.</p><p>theXcoder.com/kafe</p></body></html>', {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      })))
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(event.request).then((cached) => {
      const fetched = fetch(event.request).then((response) => {
        if (response && response.ok) cache.put(event.request, response.clone()).catch(() => {});
        return response;
      }).catch(() => cached);
      return cached || fetched;
    }))
  );
});
`;
}
