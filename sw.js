// O Passinho e o Traço ficam no mesmo endereço: aqui só se mexe nos caches que começam com "passinho-".
const VERSAO = 'passinho-v10';
const PYTHON = 'passinho-python-314.0.8';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/fases.js', 'js/jogo.js', 'js/estado.js', 'js/nuvem.js', 'js/cofre.js', 'js/assuntos.js', 'js/metodo.js', 'js/professora.js', 'js/python.js', 'js/python-worker.js', 'js/mascote.js', 'icons/icone-180.png', 'icons/icone-192.png', ...['baloo-2-600', 'baloo-2-700', 'nunito-600', 'nunito-700', 'nunito-800', 'jetbrains-mono-600'].map(f => `fonts/${f}.woff2`)];
const PY = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'].map(f => 'vendor/pyodide/' + f);
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => (/^passinho-v\d+$/.test(k) && k !== VERSAO) || (k.startsWith('passinho-python-') && k !== PYTHON)).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'python') e.waitUntil(caches.open(PYTHON).then(async c => { for (const u of PY) if (!(await c.match(u))) await c.add(u).catch(() => {}); })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/vendor/')) return e.respondWith(caches.open(PYTHON).then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }));
  e.respondWith(caches.open(VERSAO).then(async c => {
    const lim = new AbortController(), t = setTimeout(() => lim.abort(), 5000);
    try { const r = await fetch(e.request.mode === 'navigate' ? e.request.url : e.request, { cache: 'no-cache', signal: lim.signal }); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }
    catch { return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('index.html') : Response.error()); }
    finally { clearTimeout(t); }
  }));
});
