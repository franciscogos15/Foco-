// FOCO · funciona sem internet.
// A página (index.html) vem SEMPRE da rede quando tem sinal; a cópia guardada só entra se a rede falhar ou demorar.
// Fotos, fontes e ícones: abre da cópia e atualiza por trás. Vídeos, plan.json, /leituras e /widgets passam direto.
const NOME = 'foco-v1';
const BASE = ['./', 'fonts/archivo-foco.woff2', 'manifest.webmanifest', 'icon-192.png', 'apple-touch-icon.png', 'img/build-A.jpg', 'img/build-B.jpg', 'img/build-C.jpg', 'img/build-F.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(NOME).then(c => Promise.all(BASE.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('foco-') && k !== NOME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), raiz = new URL('./', self.location).pathname;
  if (r.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(raiz)) return;
  const p = u.pathname.slice(raiz.length);
  if (/^(leituras|widgets)\//.test(p) || /\.(mp4|json|js)$/.test(p) || r.headers.has('range')) return;
  if (r.mode === 'navigate') {
    if (p !== '' && p !== 'index.html') return;
    e.respondWith((async () => {
      const c = await caches.open(NOME), copia = await c.match('./');
      const rede = fetch(r.url.split('?')[0], { cache: 'no-cache' }).then(x => { if (x.ok) c.put('./', x.clone()); return x; });
      if (!copia) return rede;
      try { const x = await Promise.race([rede, new Promise((_, no) => setTimeout(() => no(new Error('lento')), 3000))]); return x.ok ? x : copia; } catch (err) { rede.catch(() => {}); return copia; }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(NOME), copia = await c.match(r);
    const rede = fetch(r).then(x => { if (x.ok && x.status === 200) c.put(r, x.clone()); return x; });
    if (copia) { rede.catch(() => {}); return copia; }
    return rede;
  })());
});
