/* kafe service worker. Scope is limited to /kafe/. */
const CACHE = "kafe-3a0be7592732";
const PRECACHE = ["/kafe/assets/index-CcOvl12C.js","/kafe/assets/index-D4aCTL5b.css","/kafe/assets/noto-sans-cyrillic-400-CHP_ranX.woff2","/kafe/assets/noto-sans-cyrillic-600-KpAl9xZA.woff2","/kafe/assets/noto-sans-latin-400-DBaOTIGl.woff2","/kafe/assets/noto-sans-latin-600-BY4wKf3j.woff2","/kafe/assets/noto-serif-cyrillic-600-BtCiFbSH.woff2","/kafe/assets/noto-serif-latin-600-CLey4LyT.woff2","/kafe/discord-white.svg","/kafe/discord.svg","/kafe/favicon.svg","/kafe/icons/apple-touch-icon.png","/kafe/icons/favicon-32.png","/kafe/icons/icon-192.png","/kafe/icons/icon-512.png","/kafe/icons/maskable-512.png","/kafe/index.html","/kafe/manifest.webmanifest"];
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
