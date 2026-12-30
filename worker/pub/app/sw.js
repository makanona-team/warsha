// نسخة المتصفح تعمل بلا إنترنت. الصفحة نفسها (shim.js) تملأ الذاكرة وتكتب /x/ready، وهذا الملف يقرأ منها فقط
const C = 'warsha', LANE = /^\/(?:a\/[\w.-]+|app)\/(.+)$/; let R = null;
const ready = async () => { const r = await (await caches.open(C)).match('/x/ready'); return (R = r ? await r.json() : null); };
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('message', (e) => { if (e.data === 'ready') e.waitUntil(ready()); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    if (u.pathname !== '/app/' && u.pathname !== '/app') return;
    e.respondWith((async () => { const r = await ready(), x = r && await (await caches.open(C)).match('/x/' + r.f['shell.txt']); return x ? new Response(await x.blob(), { headers: { 'content-type': 'text/html; charset=utf-8' } }) : fetch(e.request); })()); return;
  }
  const m = u.pathname.match(LANE); if (!m || /^\/app\/(m\.json|sw\.js)$/.test(u.pathname) || m[1] === 'files.json') return;
  e.respondWith((async () => { const r = R || await ready(), h = r && r.f[m[1]], mine = h && (u.pathname.startsWith('/app/') || u.pathname.startsWith(`/a/${r.b}/`)); return (mine && await (await caches.open(C)).match('/x/' + h)) || fetch(e.request); })());
});
