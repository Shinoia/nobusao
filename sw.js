/* Nobusão: abre rápido e sem internet depois da 1ª visita.
   Busca a versão nova; se a internet demorar mais de 2,5 s (ônibus, sinal fraco), abre a cópia guardada na hora.
   Guarda só os arquivos do site (poucos centenas de KB) e apaga as versões antigas de cada arquivo. */
const CACHE = 'nobusao-v3';
const BASE = ['./', './index.html', './manifest.webmanifest', './icone-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
function guarda(r, resp) {
  return caches.open(CACHE).then(c => {
    const u = new URL(r.url);
    const limpa = u.search ? c.keys().then(ks => Promise.all(ks.filter(k => { const x = new URL(k.url); return x.pathname === u.pathname && x.search !== u.search; }).map(k => c.delete(k)))) : Promise.resolve();
    return limpa.then(() => c.put(r, resp));
  }).catch(() => {});
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;   // a planilha (Google) nunca passa por aqui
  const rede = fetch(r).then(resp => { if (resp && resp.ok) guarda(r, resp.clone()); return resp; });
  const guardado = caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : null));
  e.respondWith(new Promise(ok => {
    let feito = false; const usa = x => { if (!feito && x) { feito = true; ok(x); } };
    const t = setTimeout(() => guardado.then(usa), 2500);
    rede.then(x => { clearTimeout(t); usa(x); }).catch(() => { clearTimeout(t); guardado.then(m => m ? usa(m) : usa(Response.error())); });
  }));
});
