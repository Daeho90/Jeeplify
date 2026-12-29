// Shows offline.html instead of the browser's error page when a page can't load.
// Only the offline page is cached, so the app itself is always fetched fresh.
const CACHE = 'jeeplify-offline-v1';
const OFFLINE = 'offline.html';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(OFFLINE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});