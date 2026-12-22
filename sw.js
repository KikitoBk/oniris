// Réseau d'abord (revalidé auprès du serveur) ; copie de secours si le réseau échoue ou traîne plus de 8 s.
const CACHE = 'oniris-v3', DELAI = 8000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url), local = url.origin === location.origin;
  if (!local && !req.url.startsWith('https://fonts.')) return;
  let cle = local ? url.pathname : req.url; if (local && cle.endsWith('/')) cle += 'index.html';
  const reseau = fetch(req, local ? { cache: 'no-cache' } : {}).then(rep => {
    if (rep.ok) { const c = rep.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(cle, c)).catch(() => {})); }
    return rep;
  });
  e.respondWith((async () => {
    const secours = await caches.match(cle).catch(() => undefined);   // toutes générations de cache confondues
    if (!secours) return reseau;
    const attente = new Promise(r => setTimeout(() => r(secours), DELAI));
    return Promise.race([reseau.then(r => r.status >= 500 ? secours : r).catch(() => secours), attente]);
  })());
});
