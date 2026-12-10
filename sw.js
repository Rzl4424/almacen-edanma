// Almacén EDANMA: primero busca en internet (así siempre llega la versión nueva);
// si no hay señal, abre la última copia guardada.
const CACHE = 'almacen-2026.12.09-2005';
const LIBS = 'almacen-lib-v1'; // librerías: no cambian entre versiones, se guardan una sola vez
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const LIB_FILES = ['lib/supabase.js', 'lib/jspdf.umd.min.js', 'lib/barcode-ponyfill.js', 'lib/zxing_reader.wasm', 'lib/three.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(CACHE).then(c => c.addAll(BASE)),
    caches.open(LIBS).then(async c => { for (const f of LIB_FILES) if (!(await c.match(f))) { try { await c.add(f); } catch (err) {} } })
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LIBS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('version.json')) return;
  if (url.pathname.includes('/lib/')) {
    e.respondWith(caches.open(LIBS).then(c => c.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  e.respondWith(
    fetch(req, {cache: 'no-store'}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, {ignoreSearch: true}).then(r => r || caches.match('index.html')))
  );
});
