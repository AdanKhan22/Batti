// Keeps the app opening during a cut, when the connection is often gone too.
const CACHE = 'batti-2';
const SHELL = ['/', '/app.css', '/app.js', '/lib.js', '/art.js', '/strings.js', '/feeders.json', '/favicon.svg', '/manifest.webmanifest', '/fonts/anek-latin.woff2', '/fonts/rakkas.woff2'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? '/' : url.pathname;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok && (key !== '/' || url.pathname === '/')) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  }).catch(async () => (await caches.match(key)) ?? Response.error()));
});
