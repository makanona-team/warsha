/* يجعل صفحة التطبيق تعمل في المتصفح وعلى الآيفون: بديل عن جسر أندرويد لما يمكن أن يعمل، والباقي غير معرّف فيختفي وحده.
   يُضاف عند نشر السيرفر فقط، ولا يدخل ملف APK. window.WEB = {c رقم البناء، n الاسم، b المجلد} */
(function () {
'use strict';
const W = window.WEB, RV = window.REV, /* دعوة مراجعة: review.js */ UA = navigator.userAgent, PAD = /Macintosh/.test(UA) && navigator.maxTouchPoints > 1, IOS = /iPhone|iPad|iPod/.test(UA) || PAD, HOUR = 36e5;
const get = (k, d) => { try { const v = localStorage.getItem('w_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => { try { localStorage.setItem('w_' + k, JSON.stringify(v)); } catch (e) {} };
const mine = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }; // ما يحفظه التطبيق نفسه
const T = new URLSearchParams(location.search).get('t'); if (T) set('t', T); const tok = () => { const t = get('t', ''); return t ? '?t=' + encodeURIComponent(t) : ''; };
const send = (t, d) => setTimeout(() => { if (window.App) App.onNative(t, d == null ? '' : d); }, 0), alone = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const api = async (p, b) => { const r = await fetch(p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }), t = await r.text(); if (!r.ok) throw Error(r.status); return t; };
const rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => (x % 36).toString(36)).join(''); if (!get('id')) { set('id', rnd()); set('first', Date.now()); }
const ver = IOS ? 'iOS ' + ((UA.match(/OS (\d+)[_.](\d+)/) || UA.match(/Version\/(\d+)\.(\d+)/) || []).slice(1, 3).join('.') || '?') : /Android/.test(UA) ? 'Web' : 'PC', kind = IOS ? (/iPad/.test(UA) || PAD ? 'iPad' : 'iPhone') : /Android/.test(UA) ? 'Browser' : 'Computer';
const cfg = () => { const c = get('cfg', {}), w = c.web; c.latestVersion = w ? w.c : 0; c.latestName = w ? w.n : ''; c.minVersion = Math.min(c.minVersion || 0, w ? w.c : 0); return c; };
const some = () => Object.fromEntries(Object.entries(get('qa', {})).slice(0, 40)), dev = () => ({ id: get('id'), vc: W.c, vn: W.n, model: IOS ? 'Apple ' + kind : 'Web ' + kind, android: ver, first: get('first'), open, name: get('who', ''), tel: get('tel', ''), use: mine('use', {}) }), open = Date.now();
const tell = async c => { if (RV) return; // إحصائيات وأعطال، بنفس قواعد التطبيق
  if (!get('ok', 0) || (c.switches || {}).telemetry === false || !get('tele', true)) return; const l = get('ping', 0), n = Date.now();
  if (n - l > 72 * HOUR || (open > l && n - l > 6 * HOUR) || get('pvc') !== W.c) { const qa = some(); await api('/ping', { ...dev(), qa }); set('ping', n); set('pvc', W.c); const o = get('qa', {}); for (const k in qa) { o[k] -= qa[k]; if (!(o[k] > 0)) delete o[k]; } set('qa', o); }
  const x = get('crash', ''); if (x) { const r = JSON.parse(await api('/crash', { ...dev(), trace: x })); set('crash', ''); if (r.msg) send('fixmsg', r.msg); }
};
/* التخزين للعمل بلا إنترنت. كل ملف محفوظ ببصمته، فالتحديث ينزّل ما تغيّر فقط، والانقطاع يكمل من حيث توقف */
const can = 'serviceWorker' in navigator && 'caches' in window; let busy = null;
const fill = (b, prog) => (busy = busy || (async () => {
  const c = await caches.open('warsha'), f = await (await fetch(`/a/${b}/files.json`)).json(), L = Object.entries(f), have = new Set((await c.keys()).map(r => new URL(r.url).pathname)), seen = new Set(), need = L.filter(([, h]) => !have.has('/x/' + h) && !seen.has(h) && seen.add(h)); let n = 0, bad = null;
  await Promise.all([1, 2, 3, 4].map(async () => { while (need.length && !bad) { const [p, h] = need.shift(); for (let i = 0; ; i++) try { const r = await fetch(`/a/${b}/${p}`); if (!r.ok) throw Error(r.status); await c.put('/x/' + h, r); break; } catch (e) { if (i > 2) { bad = e; break; } await new Promise(z => setTimeout(z, 800 * (i + 1))); } n++; if (prog) prog(Math.floor(100 * n / (n + need.length + 3))); } })); if (bad) throw bad;
  await c.put('/x/ready', new Response(JSON.stringify({ b, f }))); const keep = new Set(L.map(x => '/x/' + x[1])); for (const r of await c.keys()) { const p = new URL(r.url).pathname; if (p !== '/x/ready' && !keep.has(p)) await c.delete(r); }
  if (navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('ready'); return true;
})().finally(() => { busy = null; }));
const have = async () => { try { const r = await (await caches.open('warsha')).match('/x/ready'); return r ? (await r.json()).b : ''; } catch (e) { return ''; } };
const refresh = async force => {
  let ok = 0; if (force || Date.now() - get('at', 0) > 10 * 6e4) try { const r = await fetch(`/config${RV ? '?rv=' + RV.k : tok() || '?'}&os=${IOS ? 'ios' : 'web'}&vc=${W.c}${get('ok', 0) ? `&sp=${encodeURIComponent(get('sp', ''))}&e=${encodeURIComponent(get('es', ''))}` : ''}`, { headers: RV || get('ok', 0) ? { 'x-dev': get('id'), ...(get('ms') ? { 'x-ms': '1' } : {}), ...(!RV && get('acc') ? { 'x-acc': get('acc') } : {}) } : {} }); if (!r.ok) throw 0; const c = await r.json(); if (RV && c.gone) { RV.gone(); return; } if (c.acc && c.acc.gone) set('acc', ''); set('cfg', c); set('at', Date.now()); ok = 1; tell(c).catch(() => {}); } catch (e) {} else ok = 2;
  send('cfgAt', String(get('at', 0))); if (ok) send('config', JSON.stringify(cfg())); if (force) send('checked', ok ? 'ok' : ''); const w = cfg().web; if (!RV && can && ok === 1 && w && w.c === W.c && w.b !== W.b && (await have()) === W.b) fill(w.b).catch(() => {}); // إصلاح للإصدار نفسه يصل بهدوء عند الفتح التالي
};
const LG = (navigator.language || '').slice(0, 3).split('-')[0].toLowerCase();
const late = (f, t) => p => { try { p.then(x => send(t, f(x)), () => send(t, '')); } catch (e) { send(t, ''); } }, mq = matchMedia('(prefers-color-scheme:dark)');
let line = Promise.resolve(); // رسائل «راسلنا» واحدة بعد أخرى
window.Native = {
  info: () => JSON.stringify({ vc: W.c, vn: W.n, night: mq.matches, cfgAt: get('at', 0), lg: LG, ram: navigator.deviceMemory ? navigator.deviceMemory * 1024 : 0 }), config: () => JSON.stringify(cfg()), refresh,
  update: () => { const w = cfg().web; if (!w) return; if (!can) { location.reload(); return; } send('dl', 0); fill(w.b, p => send('dl', p)).then(() => location.reload(), () => send('dlfail', 'انقطع الإنترنت. أعد المحاولة، ويُكمل التنزيل من حيث توقف.')); },
  openApk: () => { location.href = '/' + tok(); }, openUrl: u => { window.open(u, '_blank', 'noopener'); },
  print: t => { const o = document.title; document.title = t; window.print(); setTimeout(() => { document.title = o; }, 1500); },
  vibrate: ms => { if (navigator.vibrate) navigator.vibrate(ms); }, bars: d => { let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = d ? '#121316' : '#f6f8fc'; },
  stat: k => window.Native.statn(k, 1), statn: (k, n) => { const o = get('qa', {}); if (/^[oxlfrvgk]\.[\w-]{1,30}$/.test(k) && n > 0 && n <= 100 && (o[k] || Object.keys(o).length < 150)) { o[k] = (o[k] || 0) + n; set('qa', o); } }, spec: s => set('sp', s || ''), engs: s => set('es', s || ''),
  msg: j => { line = line.then(() => fetch('/msg', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...JSON.parse(j), id: get('id'), vn: W.n, model: dev().model }) }).then(r => r.text()).then(t => { const r = JSON.parse(t); if (r.ok && r.list.length) set('ms', 1); send('msg', t); }).catch(() => send('msg', ''))); },
  acc: j => { const q = JSON.parse(j); line = line.then(() => fetch('/acc', { method: 'POST', headers: { 'content-type': 'application/json', ...(get('acc') ? { 'x-acc': get('acc') } : {}) }, body: JSON.stringify({ ...q, id: get('id'), vn: W.n, model: dev().model }) }).then(r => r.json()).then(r => { if (r.tok) { set('acc', r.tok); delete r.tok; } if (r.gone) set('acc', ''); send('acc', JSON.stringify({ ...r, a: q.a })); }).catch(() => send('acc', JSON.stringify({ net: 1, a: q.a })))); },
  forget: () => { fetch('/forget', { method: 'POST', headers: { 'content-type': 'application/json', ...(get('acc') ? { 'x-acc': get('acc') } : {}) }, body: JSON.stringify({ id: get('id'), bk: get('bk', '') }) }).then(r => { if (!r.ok) throw 0; set('acc', ''); set('tele', false); set('ms', 0); set('who', ''); set('tel', ''); set('qa', {}); set('bk', ''); set('crash', ''); send('forget', 'ok'); }, () => send('forget', '')); },
  agree: y => { const w = get('ok', 0); set('ok', y ? 1 : 0); if (y && !w) refresh(true); }, exit: () => { location.replace('/'); }, // المتصفح لا يسمح بإغلاق صفحته، فيعود إلى صفحة التحميل
  usage() {}, dirty() {}, newsRead() {}, batteryOk: () => true, notifOk: () => true, isAdmin: () => false, admin: k => { if (k) send('toast', 'لوحة التحكم تعمل داخل تطبيق أندرويد فقط.'); },
  telemetry: on => { const w = get('tele', true); set('tele', !!on); if (w && !on) api('/ping', { ...dev(), name: '', tel: '' }).catch(() => {}); }, who: n => { if (n !== get('who', '')) { set('who', n); set('ping', 0); } }, tel: t => { if (t !== get('tel', '')) { set('tel', t); set('ping', 0); } },
  jsError: s => set('crash', `v${W.n} ${kind} ${ver}\n${String(s).slice(0, 6000)}`), copy: s => { if (navigator.clipboard) navigator.clipboard.writeText(s).catch(() => {}); }, phone: () => IOS ? `Apple\nApple\n${kind}\n` : '',
  backup: d => late(t => { const c = JSON.parse(t).code; set('bk', c); return c; }, 'backup')(api('/backup', { code: get('bk', ''), data: JSON.parse(d) })), restore: c => late(t => { set('bk', c); return JSON.stringify(JSON.parse(t).data); }, 'restore')(api('/restore', { code: c })),
  rank: j => late(t => t, 'rank')(api('/rank', JSON.parse(j))), report: j => late(() => 'ok', 'report')(api('/qr', { ...JSON.parse(j), vn: W.n })),
};
if (RV) { const no = () => {}; Object.assign(window.Native, { stat: no, statn: no, who: no, tel: no, telemetry: no, update: no, forget: no, rank: () => send('rank', ''), report: () => send('report', ''), backup: () => send('backup', ''), restore: () => send('restore', '') }); delete window.Native.msg; delete window.Native.acc; }
if (mq.addEventListener) mq.addEventListener('change', () => send('night', mq.matches ? '1' : '0')); addEventListener('online', () => refresh(false)); document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(false); });
if (location.hash === '#remind') location.hash = 'home'; addEventListener('hashchange', () => { if (/^#(remind|admin)$/.test(location.hash)) location.replace('#home'); }, true);
/* بطاقة التثبيت وحالة العمل بلا إنترنت، أعلى الرئيسية */
const box = (h, cls) => { let d = document.getElementById('wbx'); if (!h) { if (d) d.remove(); return; } if (!d) { d = document.createElement('div'); d.id = 'wbx'; document.getElementById('front').prepend(d); } d.className = cls || ''; d.innerHTML = h; };
const SH = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
const hint = () => { if (alone || !IOS || get('hid', 0)) return box(''); box(`<b>ثبّته على شاشتك الرئيسية</b><p>اضغط زر المشاركة ${SH} في سفاري، ثم «إضافة إلى الشاشة الرئيسية». بعدها افتحه من أيقونته، وابدأ العمل هناك.</p><p><button id="wh">فهمت</button></p>`); document.getElementById('wh').onclick = () => { set('hid', 1); box(''); }; };
addEventListener('load', async () => {
  if (RV) return;
  if (!can) { hint(); return; } try { await navigator.serviceWorker.register('/app/sw.js', { scope: '/app/' }); } catch (e) { hint(); return; } if (await have()) { hint(); return; }
  if (IOS && !alone) { hint(); return; } // في سفاري لا ننزّل شيئاً: للأيقونة ذاكرتها الخاصة
  const go = async () => { try { await fill(W.b, p => box(`<p>يُحفظ التطبيق ليعمل بلا إنترنت: <b>${p}%</b>. أبقِه مفتوحاً.</p><progress max="100" value="${p}"></progress>`)); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); box('<p>صار التطبيق يعمل بلا إنترنت.</p>', 'ok'); setTimeout(() => box(''), 6000); } catch (e) { box('<p>لم يكتمل الحفظ. التطبيق يعمل الآن، لكنه يحتاج الإنترنت حتى يكتمل.</p><p><button id="wg">أكمل الحفظ</button></p>', 'warn'); document.getElementById('wg').onclick = go; } }; go();
});
})();
