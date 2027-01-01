// «فكّ وركّب»: آلة تُفك قطعة قطعة ثم تُركّب. المنطق في striplogic.js، والآلات في ملفات مثل strippump.js، والرسم من view3d.js
// Strip.has() هل في هذا الاختصاص آلة ، Strip.page(معرّف) الشاشة ، Strip.card() بطاقة الرئيسية
window.Strip = (() => {
'use strict';
const G = Geo, X = StripX, { mul, T, RZ, mix, sm, cl, hex } = G, U = () => App.ui, $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion:reduce)').matches, HOT = hex('#ff8a1f'), RED = hex('#d8432b'), MODES = [['know', 'تعرّف'], ['off', 'فُكّ'], ['on', 'ركّب'], ['job', 'صيانة'], ['test', 'تحدٍّ']];
const list = () => (window.Machines || []).filter(m => m.eng === Eng.id), has = () => U().on('strip') && U().on('view3d') && list().length > 0;
let lit0 = 0, job = null, D, out, a, mode, sel, hot, msg, geo, pos, cam, want, hold, test, hist, busy = 0; // وقت انتهاء الحركة، فلا تعلق الشاشة إن توقف الرسم

const mem = () => (U().store.get('fk', {})[D.id] || {}), put = o => { const s = U().store.get('fk', {}); s[D.id] = { ...s[D.id], ...o }; U().store.set('fk', s); };
const P = k => X.by(D, k) || D.fixed[k];
/* ---------- أين كل قطعة ---------- */
const size = g => { const b = [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]]; for (let i = 0; i < g.length; i += 6) for (let j = 0; j < 3; j++) { b[j][0] = Math.min(b[j][0], g[i + j]); b[j][1] = Math.max(b[j][1], g[i + j]); } return b; };
const plan = () => { // مكان كل قطعة على البساط، صفوفاً من اليسار، ومقاس كل قطعة من مجسمها
  geo = {}; D.build(View3D._h, false).forEach(([g, , o]) => { const act = (X.by(D, o.k) || {}).act; if (!act && (o.wheel || o.only)) return; const b = size(o.wheel ? [...G.xf(g, o.wheel(0)), ...G.xf(g, o.wheel(1))] : g), q = geo[o.k]; geo[o.k] = q ? q.map((v, i) => [Math.min(v[0], b[i][0]), Math.max(v[1], b[i][1])]) : b; }); for (const k in geo) geo[k] = { c: geo[k].map(v => (v[0] + v[1]) / 2), s: geo[k].map(v => v[1] - v[0]) };
  pos = {}; const [x0, x1, z0] = D.mat, L = D.parts.filter(p => !p.act && geo[p.k]); let x = x0, z = z0, row = []; const end = () => { const d = Math.max(...row.map(q => q.d)); row.forEach(q => { pos[q.k] = [q.x, q.y, z + d / 2]; }); z += d + .1; row = []; x = x0; };
  L.forEach(p => { const f = D.flat.includes(p.k), q = (D.flatx || []).includes(p.k), s = p.fp || geo[p.k].s, w = f ? s[1] : s[0], h = f ? s[0] : q ? s[2] : s[1]; if (x + w > x1 && row.length) end(); row.push({ k: p.k, x: x + w / 2, y: D.floor + h / 2, d: q ? s[1] : s[2] }); x += w + .12; }); if (row.length) end(); D.zEnd = z;
};
const home = k => { const q = P(k) || {}, rd = q.ride, s = D.inUnit.includes(k) && !D.inUnit.includes(rd) ? shift() : [0, 0, 0], b = rd ? where(rd)[0] : [0, 0, 0], m = q.mv ? A(k) : 0; return s.map((v, i) => v + b[i] + (m ? q.mv[i] * m : 0)); };
const A = k => Math.max(a[k] || 0, View3D._.S.e), shift = () => { if (!D.unit) return [0, 0, 0]; const t = A(D.unit); return [D.shift[0] * sm(0, .45, t), (D.lift || 0) * Math.sin(Math.PI * t), D.shift[2] * sm(.4, 1, t)]; };
const where = k => { // إزاحة القطعة الآن وزاوية ميلها
  const base = home(k), t = pos[k] ? A(k) : 0; if (!t) return [base, 0]; const s = sm(0, .4, t), g = sm(.3, 1, t), o = D.out[k] || [0, 0, 0], c = geo[k].c;
  return [base.map((v, i) => mix(v + o[i] * s, pos[k][i] - c[i], g) + (i === 1 ? Math.sin(g * Math.PI) * .35 : 0)), (D.flat.includes(k) || (D.flatx || []).includes(k)) ? -Math.PI / 2 * g : 0]; };
const mat = k => { const [o, r] = where(k); if (!r) return T(...o); const c = geo[k].c; return mul(mul(T(o[0] + c[0], o[1] + c[1], o[2] + c[2]), ((D.flatx || []).includes(k) ? G.RX : RZ)(r)), T(-c[0], -c[1], -c[2])); };
const at = k => { if (k === D.unit) { const s = shift(); return D.uc.map((v, i) => v + s[i]); } const q = P(k); if (q && q.fc && !(pos[k] && A(k))) return q.fc; const o = where(k)[0], c = (geo[k] || { c: [0, 0, 0] }).c; return c.map((v, i) => v + o[i]); };
/* ---------- المجسم ---------- */
const real = k => (k === 'frame' && mode !== 'know' && out.has(D.unit) === (phase() === 'on') ? D.unit : k);
const model = () => {
  const L = D.build(View3D._h, View3D._.S.cut).map(([g, col, o]) => { const k = o.k, lit = () => hot === k || (hot === D.unit && D.inUnit.includes(k)); return [g, () => { const b = o.red && A(k) > .5 ? RED : col; return lit() ? b.map((v, i) => mix(v, HOT[i], !pulse() ? .6 : .4 + .35 * Math.sin(View3D._.S.t * 6))) : b; }, { metal: o.metal, k, m: o.wheel ? () => (P(k).mv || P(k).ride || D.inUnit.includes(k) ? mul(T(...home(k).map((v, i) => v - (P(k).mv ? P(k).mv[i] * A(k) : 0))), o.wheel(A(k))) : o.wheel(A(k))) : () => mat(k), show: o.off ? () => A(k) < .5 : o.show2 ? () => A(o.show2) > .5 : o.only ? () => A(k) > .5 : o.half ? () => A(k) < .02 : o.full ? () => A(k) >= .02 : null }]; });
  L.push([G.box(D.mat[0] - .15, D.mat[1] + .1, D.floor - .03, D.floor - .005, D.mat[2] - .08, D.zEnd + .02, .005), hex('#56646e'), { metal: 0, show: () => D.parts.some(p => pos[p.k] && A(p.k) > .1) }]); D.stand.forEach(b => L.push([G.box(...b, .01), hex('#8a6a45'), { metal: 0, show: () => A(D.unit) > .8 }]));
  return { P: L, L: [], R: 3, c: [0, 0, 0], yaw: D.yaw, el: D.el, cut: 1, nq: 1, ex: mode === 'know' ? 'تفكيك' : 0, cap: '', tap, tick, home: () => { hold = null; }, cam: q => ({ c: cam.c, R: cam.R / q }) };
};
const aim = () => { // ما يجب أن تراه الآن
  if (hold != null) { const v = D.views[hold]; return { c: v[1], R: v[2] }; } const all = { c: D.views[0][1], R: D.views[0][2] }, big = D.big; if (mode === 'know') return View3D._.S.E ? big : sel && geo[sel] ? { c: at(sel), R: 1.5 } : all; if (mode === 'test' || !hot) return out.size > 3 ? big : all;
  const c = at(hot), g = geo[hot], r = g ? Math.max(...g.s) : .6; if (hot === D.unit) return D.uv; if (phase() === 'on' && pos[hot]) { const h = home(hot), t = g.c.map((v, i) => v + h[i]), m = c.map((v, i) => (v + t[i]) / 2); return { c: m, R: Math.max(1, Math.hypot(...c.map((v, i) => v - t[i])) / 2 + .55) }; } return { c, R: cl(r * .9 + .35, .7, 1.7) };
};
const pulse = () => hot && !still && Date.now() - lit0 < 7000; // ينبض سبع ثوانٍ ثم يثبت اللون، فلا يستهلك الرسم البطارية
const tick = dt => {
  let mv = false; for (const p of D.parts) { const g = (out.has(p.k) ? 1 : 0) - (a[p.k] || 0); if (g) { a[p.k] = Math.abs(g) < .002 ? (a[p.k] || 0) + g : cl((a[p.k] || 0) + Math.sign(g) * Math.min(Math.abs(g), still ? 1 : dt / 1.1)); mv = true; } }
  if (!mv && dt) busy = 0; want = aim(); const k = still ? 1 : Math.min(1, dt * 3.2); let d = Math.abs(want.R - cam.R); for (let i = 0; i < 3; i++) { d = Math.max(d, Math.abs(want.c[i] - cam.c[i])); cam.c[i] = mix(cam.c[i], want.c[i], k); } cam.R = mix(cam.R, want.R, k);
  const pl = pulse(); if (pl) View3D._.S.t += dt; if (test && test.t0 && !test.end) { const e = $('fkt'), s = X.mmss((Date.now() - test.t0) / 1000); if (e && e.textContent !== s) e.textContent = s; } return mv || d > .003 || pl;
};
/* ---------- اللمس ---------- */
const tap = L => {
  if (!L.length) return; const ks = [...new Set(L.map(x => real(x[0])))]; if (mode === 'know') { pickInfo(ks[0]); return; }
  const al = D.also || {}; if (phase() !== 'know') ks.forEach((k, i) => { const q = al[k]; if (q && (phase() === 'off' ? !out.has(q) : out.has(q) && !out.has(k))) ks[i] = q; }); const inn = phase(), ok = k => X.by(D, k) && (inn === 'off' ? !out.has(k) : out.has(k)); // الصغيرة قرب الإصبع تُفضَّل إن كانت هي المطلوبة
  act(ks.includes(hot) ? hot : ks.find(k => ok(k)) || ks[0]);
};
const phase = () => (mode === 'test' ? test.ph : mode === 'job' ? (job ? job.ph : 'know') : mode);
const act = k => {
  const ph = phase(), p = X.by(D, k); if (Date.now() < busy || ph === 'know') return; if (p && job && !job.set.has(k)) { say('tip', `${p.n}: لا تحتاجها في هذه المهمة.`); return; } if (!p) { say('tip', (D.fixed[k] || {}).f || ''); return; }
  if (ph === 'off' ? out.has(k) : !out.has(k)) { say('tip', ph === 'off' ? `${p.n}: انتهت هذه الخطوة.` : `${p.n}: كل شيء في مكانه هنا.`); return; }
  if (test && !test.t0) { test.t0 = Date.now(); LearnLog.hit('ast'); } const b = (ph === 'off' ? X.blockOff : X.blockOn)(D, out, k);
  if (b) { U().vib(60); if (test) { test.err++; test.run++; if (test.run >= 3) { hot = ph === 'off' ? X.nextOff(D, out) : X.nextOn(D, out); test.hint++; } } say('bad', X.why(D, k, b, ph, out)); return; }
  U().vib(15); ph === 'off' ? out.add(k) : out.delete(k); hist.push(k); sel = k; msg = null; hold = mode === 'test' ? hold : null; busy = still ? 0 : Date.now() + 1300; if (test) { test.run = 0; hot = null; if (ph === 'off' && out.size === D.parts.length) test.ph = 'on'; else if (ph === 'on' && !out.size) done(); } else { next(); if (!hot) { if (job) { if (ph === 'off') job.ph = 'mid'; else { job.ph = 'end'; LearnLog.hit('jdn'); U().use('fk_job'); } } else { put({ [ph]: 1 }); U().use('fk_' + ph); } } } keep(); panel(); View3D.redraw();
};
const next = () => { const m = phase(); hot = m === 'off' ? X.nextOff(D, out, job && job.set) : m === 'on' ? X.nextOn(D, out) : null; };
const done = () => { const s = Math.round((Date.now() - test.t0) / 1000), b = mem().best, w = b && (b.e < test.err || (b.e === test.err && b.s <= s)); test.end = { s, rec: !w && !test.hint }; if (test.end.rec) put({ best: { s, e: test.err } }); U().use('fk_test'); LearnLog.finish(D.id, test.err, D.parts.length * 2); };
const keep = () => { if (mode === 'off' || mode === 'on') put({ cur: { m: mode, o: [...out] } }); };
const say = (c, t) => { msg = [c, t]; panel(); View3D.redraw(); };
const pickInfo = k => { if (!P(k)) return; sel = k; hot = geo[k] && k !== 'casing' ? k : k === D.unit ? k : null; const s = new Set(mem().seen || []); s.add(k); put({ seen: [...s] }); panel(); View3D.redraw(); };
/* ---------- الأوضاع ---------- */
const start = (m, o) => {
  mode = m; job = null; msg = null; sel = null; hot = null; hold = null; hist = []; busy = 0; test = null; View3D.explode(false); out = new Set(o || (m === 'on' ? D.parts.map(p => p.k) : []));
  if (m === 'test') { test = { ph: 'off', t0: 0, err: 0, run: 0, hint: 0, end: null }; hold = 0; } else next(); keep(); document.querySelectorAll('[data-fm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fm === m)); if (View3D.on) View3D.update({ m, n: Math.random() }); panel();
};
/* ---------- اللوحة تحت المجسم ---------- */
const info = q => `<div class="fki"><p><b>ما عملها؟</b> ${q.w}</p><p><b>ماذا تفحص؟</b> ${q.c}</p><p><b>متى تُبدّل؟</b> ${q.t}</p></div>`, name = q => `<h2>${q.n} <bdi class="fken" dir="ltr">${q.en}</bdi></h2>`;
const note = () => (msg ? `<p class="v ${msg[0]}" role="status">${msg[1]}</p>` : ''), views = () => `<div class="chips fkv" role="group" aria-label="اقترب من">${D.views.map((v, i) => `<button data-fv="${i}" aria-pressed="${hold === i}">${v[0]}</button>`).join('')}</div>`, bar = (n, t, N) => `<div class="fkb"><progress max="${N || D.parts.length}" value="${n}"></progress><span>${t}</span></div>`;
const verb = (p, ph) => (p.ti ? p.ti[ph === 'off' ? 0 : 1] : ph === 'off' ? 'أخرج القطعة' : 'ركّب القطعة'), title = (p, ph) => (p.ti ? verb(p, ph) : `${ph === 'off' ? 'أخرج' : 'ركّب'}: ${p.n}`);
const panel = () => {
  const e = $('fkp'); lit0 = Date.now(); if (!e) return; const N = D.parts.length, n = mode === 'on' || (test && test.ph === 'on') ? N - out.size : out.size; let h = mode === 'know' || mode === 'test' ? views() : '';
  if (mode === 'know') { const s = (mem().seen || []).filter(P), all = [...D.parts.map(p => p.k), ...Object.keys(D.fixed)], q = sel && P(sel); h += `<div class="c">${q ? name(q) + info(q) : '<h2>المس أي قطعة</h2><p>يظهر اسمها وعملها وماذا تفحص فيها. اضغط «تفكيك» لترى كل القطع أمامك.</p>'}</div><details class="c"><summary>📋 كل القطع <small>عرفت ${s.length} من ${all.length}</small></summary><div class="fkl">${all.map(k => `<button data-fi="${k}">${s.includes(k) ? '✅ ' : ''}${P(k).n}</button>`).join('')}</div></details><button class="go" data-fm="off">🔧 ابدأ الفك</button>`; }
  else if (mode === 'test') {
    if (test.end) { const b = mem().best; h += `<div class="c"><h2>🏁 أنهيت الفك والتركيب</h2><div class="kv"><span>الوقت</span><b>${X.mmss(test.end.s)}</b></div><div class="kv"><span>الأخطاء</span><b>${test.err}</b></div>${b ? `<div class="kv"><span>أفضل نتيجة لك</span><b>${X.mmss(b.s)}، الأخطاء ${b.e}</b></div>` : ''}<p>${test.end.rec ? 'نتيجة جديدة هي الأفضل لك.' : test.hint ? 'استعملت التلميح، فلم تُحسب أفضل نتيجة.' : 'الأخطاء الأقل أهم من الوقت.'}</p></div><button class="go" data-fm="test">أعد التحدي</button>${links()}`; }
    else { const L = D.parts.filter(p => (test.ph === 'off' ? !out.has(p.k) : out.has(p.k))).map(p => p.k).sort((x, y) => P(x).n.localeCompare(P(y).n, 'ar')); h += `<div class="c"><h2>${test.ph === 'off' ? '🔧 فُكّها وحدك' : '🧩 والآن ركّبها'}</h2>${bar(n, `${n} من ${N}`)}<div class="fks"><span>الوقت <b id="fkt">${test.t0 ? X.mmss((Date.now() - test.t0) / 1000) : '0:00'}</b></span><span>الأخطاء <b>${test.err}</b></span></div>${note() || `<p>${test.t0 ? 'المس القطعة التالية، أو اخترها بالاسم.' : 'المس أول شيء يجب فعله. يبدأ الوقت مع أول لمسة.'}</p>`}<div class="fkl">${L.map(k => `<button data-fa="${k}">${P(k).n}</button>`).join('')}</div></div>`; } }
  else if (mode === 'job' && (!job || job.ph === 'mid' || job.ph === 'end')) h = jobs() + views();
  else { const ph = phase(), p = hot && P(hot), last = sel && P(sel), off = ph === 'off', N2 = job ? job.set.size * 2 : N, n2 = job ? (off ? out.size : N2 - out.size) : n; h += `<div class="c">${bar(n2, p ? `الخطوة ${n2 + 1} من ${N2}` : 'انتهت كل الخطوات', N2)}${p ? `<h2>${title(p, ph)}</h2><p>${off ? p.o : p.i}</p>` : off ? `<h2>✅ ${D.fin[0]}</h2><p>${D.fin[1]}</p>` : `<h2>✅ ${D.fin[2]}</h2><p>${D.fin[3]}</p>`}${note()}${p ? `<div class="row"><button class="go" data-fa="${hot}">${verb(p, ph)}</button>${hist.length ? '<button class="b" data-fu="1">تراجع</button>' : ''}</div>` : `<button class="go" data-fm="${off ? 'on' : 'test'}">${off ? '🧩 ركّبها الآن' : '🏁 جرّب التحدي'}</button>`}</div>${last && p && off && hist.length ? `<details class="c" open><summary>🔎 القطعة التي أخرجتها: ${last.n}</summary>${info(last)}</details>` : ''}${views()}${p ? '' : links()}${n && !job ? '<button class="b w" data-fm="' + mode + '">من البداية</button>' : ''}`; }
  e.innerHTML = h;
};
const jobs = () => { const J = job && D.jobs[job.i]; if (!job) return `<div class="c"><h2>🧰 صيانة بلا فك كامل</h2><p>اختر العمل. ترى الخطوات التي يحتاجها فقط.</p>${D.jobs.map((j, i) => `<button class="li fkj" data-fj="${i}"><span class="e">🔧</span><div><b>${j.n}</b><span class="s">${U().n1(X.job(D, j.k).size * 2, 'خطوة', 'خطوتان', 'خطوات')} ذهاباً وإياباً</span></div></button>`).join('')}</div>`; return job.ph === 'mid' ? `<div class="c"><h2>🔁 ${J.n}</h2><p>${J.t}</p><button class="go" data-fb="1">🧩 ركّب من جديد</button></div>` : `<div class="c"><h2>✅ انتهت المهمة: ${J.n}</h2><p>${D.fin[3]}</p></div><button class="go" data-fm="job">مهمة أخرى</button>${links()}`; };
const links = () => `<div class="c">${D.links.map(x => `<a class="li" href="#${x[0]}"><span class="e">${x[1]}</span><div><b>${x[2]}</b></div></a>`).join('')}</div>`;
const click = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.fj) { job = { i: +d.fj, set: X.job(D, D.jobs[+d.fj].k), ph: 'off' }; LearnLog.hit('jst'); hist = []; next(); panel(); View3D.redraw(); scrollTo({ top: 0 }); } else if (d.fb) { job.ph = 'on'; hist = []; sel = null; next(); panel(); View3D.redraw(); } else if (d.fm) { start(d.fm); if (!b.closest('.fkm')) scrollTo({ top: 0 }); } else if (d.fa) act(d.fa); else if (d.fi) { pickInfo(d.fi); scrollTo({ top: 0 }); } else if (d.fv) { hold = hold === +d.fv ? null : +d.fv; panel(); View3D.redraw(); }
  else if (d.fu) { const k = hist.pop(); phase() === 'off' ? out.delete(k) : out.add(k); sel = null; msg = null; next(); keep(); panel(); View3D.redraw(); }
};
const page = id => {
  const L = list(), u = U(); if (!id || !L.some(m => m.id === id)) { if (!has()) { location.replace('#home'); return; } document.getElementById('view').innerHTML = u.head('🔧 فكّ وركّب', '#home') + `<div class="c">${L.map(m => { const s = u.store.get('fk', {})[m.id] || {}; return `<a class="li" href="#fk-${m.id}"><span class="e">${m.i}</span><div><b>${m.n}</b><span class="s">${m.d}، ${u.n1(m.parts.length, 'خطوة', 'خطوتان', 'خطوات')}${s.best ? `. أفضل نتيجة ${X.mmss(s.best.s)}` : ''}</span></div></a>`; }).join('')}</div><p class="s">الأرقام قيم شائعة للتعلم. كتيب الآلة هو الحكم.</p>`; return; }
  if (!has()) { location.replace('#home'); return; } D = L.find(m => m.id === id); u.use('fk_' + id); LearnLog.opened(id); const v = u.view; a = {}; out = new Set(); cam = { c: [...D.views[0][1]], R: D.views[0][2] }; mode = 'know'; hist = []; hold = null; hot = null; sel = null; test = null;
  v.innerHTML = u.head(`${D.i} ${D.n}`, L.length > 1 ? '#fk' : '#home') + `<div class="seg fkm">${MODES.filter(m => m[0] !== 'job' || D.jobs).map(m => `<button data-fm="${m[0]}">${m[1]}</button>`).join('')}</div><div id="fk3" class="fk3"></div>`; v.onclick = click;
  View3D.add('fk_' + id, model); const box = $('fk3'), p = document.createElement('div'); p.id = 'fkp'; let ok = false; try { plan(); ok = View3D.has('fk_' + id) && View3D.mount(box, 'fk_' + id, { m: 'new', n: Math.random() }); } catch (e) { ok = false; }
  if (ok) { View3D.face(D.yaw, D.el); } else box.innerHTML = '<p class="v warn">هاتفك لا يعرض المجسم الآن. تستطيع المتابعة بالأسماء.</p>'; box.append(p); const c = mem().cur; start(c && c.o.length && c.m === 'off' && c.o.length < D.parts.length ? 'off' : c && c.m === 'on' && c.o.length && c.o.length < D.parts.length ? 'on' : 'know', c && c.o.length && c.o.length < D.parts.length ? c.o : null);
  for (const k of out) a[k] = 1;
};
const card = () => { const L = has() ? list() : []; if (!L.length) return ''; const s = U().store.get('fk', {})[L[0].id] || {}; return `<a href="#${L.length > 1 ? 'fk' : 'fk-' + L[0].id}" class="fkc"><span>🔧</span><b>فكّ وركّب</b><small>${L.length > 1 ? U().n1(L.length, 'آلة', 'آلتان', 'آلات') + ' قطعة قطعة' : L[0].n + ' قطعة قطعة'}${L.length < 2 && s.best ? `، أفضل نتيجة ${X.mmss(s.best.s)}` : ''}</small></a>`; };
return { has, page, card, list, _: { act, start, job: i => { start('job'); job = { i, set: X.job(D, D.jobs[i].k), ph: 'off' }; next(); panel(); }, D: () => D, phase, tap: k => tap([[k, 0]]), get s() { return { mode, out: [...out], hot, msg, test, busy, cam, pos, geo }; }, at, fast: () => { D.parts.forEach(p => { a[p.k] = out.has(p.k) ? 1 : 0; }); busy = 0; const w = aim(); cam.c = [...w.c]; cam.R = w.R; } } };
})();
