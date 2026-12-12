/* ZTable shell. Bump CACHE when these files change. foods.json is network-first. */
const CACHE = 'ztable-v17';
const BASE = new URL('./', self.location).pathname;
const ROOT = BASE.replace(/\/$/, '');

const FILES = [
  '',
  'index.html',
  'style.css',
  'app.js',
  'guide.js',
  'search.js',
  'foods.json',
  'manifest.webmanifest',
  'favicon.svg',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png',
];

const PRECACHE = FILES.map((file) => BASE + file);

function owns(url) {
  return url.origin === self.location.origin && (url.pathname === ROOT || url.pathname.startsWith(BASE));
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const fresh = await fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' });
    if (fresh && fresh.ok) {
      try {
        await cache.put(request, fresh.clone());
      } catch (error) {
        /* a redirected response cannot be stored */
      }
      return fresh;
    }
  } catch (error) {
    /* offline or blocked; fall through to cache */
  }
  return (await cache.match(request)) || (await cache.match(request.url)) || new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('ztable-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!owns(url) || url.pathname === BASE + 'sw.js') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      networkFirst(event.request).then((response) => {
        if (response.ok || response.type === 'opaqueredirect') return response;
        return caches.open(CACHE).then((cache) => cache.match(BASE) || cache.match(BASE + 'index.html') || response);
      })
    );
    return;
  }

  event.respondWith(networkFirst(event.request));
});
