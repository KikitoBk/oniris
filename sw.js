const CACHE = 'oniris-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  e.respondWith(fetch(req).then(rep => { if (rep.ok && (new URL(req.url).origin === location.origin || req.url.startsWith('https://fonts.'))) { const c = rep.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return rep; })
    .catch(() => caches.match(req)));
});
