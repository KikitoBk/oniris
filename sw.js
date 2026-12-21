// réseau d'abord, en revalidant toujours auprès du serveur (les mises à jour arrivent tout de suite) ; cache en secours sans wifi
const CACHE = 'oniris-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const local = new URL(req.url).origin === location.origin;
  const cle = local ? new URL(req.url).pathname : req.url;   // ignore ?v=… pour le cache de secours
  e.respondWith(fetch(req, local ? { cache: 'no-cache' } : {}).then(rep => {
    if (rep.ok && (local || req.url.startsWith('https://fonts.'))) { const c = rep.clone(); caches.open(CACHE).then(k => k.put(cle, c)); }
    return rep;
  }).catch(() => caches.match(cle)));
});
