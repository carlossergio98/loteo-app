// Deixa o MadruGO abrir sem internet: tenta a versão nova por até 4 s; se não der, usa a última guardada.
// Só guarda a página do app. Os dados dos clientes não passam por aqui.
const CACHE = 'madrugo-app-1';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const rede = fetch(e.request).then(async r => { if (r.ok) await c.put('./', r.clone()); return r; });
    e.waitUntil(rede.catch(() => {}));
    const lento = new Promise(ok => setTimeout(ok, 4000));
    const r = await Promise.race([rede.catch(() => null), lento]);
    return r || (await c.match('./')) || rede;
  })());
});
