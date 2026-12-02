/* Service worker of the installed Temple app (בית המקדש השני).
   Generic runtime caching, so it never needs a per-release file list (the published index.html / j/*.js / a/*.mp3 are content-hashed by site/publish.mjs):
   • page (navigation): network first (10s), falls back to the last copy -> opens offline, and updated pages arrive as soon as there is a network
   • /a/*.mp3, /n/*.json, /j/*.js, /pwa/*: cache first (names carry a content hash)
   Everything else, range requests and other origins pass straight to the network. If anything here throws, the browser just does a normal fetch. */
const VER = 'bh-pwa-2', SHELL = VER + '-shell', ASSETS = VER + '-assets';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== SHELL && k !== ASSETS) await caches.delete(k);
  try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (_) {}
  await self.clients.claim();
})()));
const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const u = new URL(q.url);
  if (u.origin !== self.location.origin) return;
  if (q.mode === 'navigate') {
    if (u.pathname !== '/' && u.pathname !== '/model') return;   // other pages (/x/... previews, full.html) go straight to the network and never replace the offline copy; '/' = landing page, '/model' = the 3D model (2.12.2026)
    const KEY = u.pathname;
    const cacheP = caches.open(SHELL);
    // the download keeps going even when we already answered from the cache, so a slow network still updates the saved copy (25.11.2026: before this, a page slower than 4s stayed old forever)
    const net = (async () => {
      const pre = e.preloadResponse ? await e.preloadResponse : null;
      const r = pre || await fetch(q);
      if (r && r.ok) await (await cacheP).put(KEY, r.clone()).catch(() => {});
      return r;
    })();
    e.waitUntil(net.catch(() => {}));
    e.respondWith((async () => {
      try {
        return await Promise.race([net, timeout(10000)]);
      } catch (_) {
        return (await (await cacheP).match(KEY)) || net;
      }
    })());
    return;
  }
  if (q.headers.has('range')) return;
  if (/^\/(a|n|j|pwa)\//.test(u.pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(ASSETS), hit = await cache.match(q);
      if (hit) return hit;
      const r = await fetch(q);
      const type = (r.headers && r.headers.get('content-type')) || '';
      if (r && r.ok && r.status === 200 && !type.startsWith('text/html')) cache.put(q, r.clone()).catch(() => {});   // never keep a filter's block page
      return r;
    })());
  }
});
