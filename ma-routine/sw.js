// Cache limité à Ma routine. Aucune donnée personnelle n'est mise en cache.
const CACHE = 'ma-routine-shell-v2';
const base = self.registration.scope;
const files = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
const assets = new Set(files.map(file => new URL(file, base).href));
const shell = new URL('index.html', base).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...assets])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k === 'routine-v1' || (k.startsWith('ma-routine-shell-') && k !== CACHE)).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (!url.href.startsWith(base)) return;
  const isHome = request.mode === 'navigate' && (url.pathname === new URL(base).pathname || url.pathname === new URL(shell).pathname);
  if (isHome) {
    event.respondWith(fetch(request).then(response => {
      if (!response.ok) return caches.open(CACHE).then(cache => cache.match(shell)).then(cached => cached || response);
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE).then(cache => cache.put(shell, copy)).catch(() => {}));
      return response;
    }).catch(() => caches.open(CACHE).then(cache => cache.match(shell))));
  } else if (assets.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
  }
});
