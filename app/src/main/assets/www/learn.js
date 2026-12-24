// شاشتا القاموس ومسار التعلم. المحتوى في dict.js و road.js
const Learn = (() => {
'use strict';
const { $, N, esc, store, view, dialog, use, head, on, jump, byId, vib, norm } = App.ui, M = s => `<bdi>${s}</bdi>`, tx = s => esc(s).replace(/\u2066(.*?)\u2069/g, '<bdi dir="ltr">$1</bdi>');
const done = () => store.get('road', {}), off = (t, b) => { view.innerHTML = head(t, b) + '<div class="c"><p>هذا القسم متوقف مؤقتاً.</p></div>'; };
/* ---------- القاموس ---------- */
const hit = (w, q) => norm(`${w.a} ${w.e} ${w.sc.n}`).includes(q) || norm(w.a).replace(/(^|\s|\()ال/g, '$1').includes(q.replace(/(^|\s)ال/g, '$1'));
const term = id => {
  const w = Dict.byId(id); if (!w) return; const T = w.sc.t && byId(w.sc.t), L = w.sc.w, i = L.findIndex(x => x[0] === w.k), nx = L[(i + 1) % L.length][0];
  dialog(w.a, `<div class="dv">${Dict.draw(w.sc, w.k)}</div><p class="den">${esc(w.e)}</p><p>${esc(w.d)}</p>`, [['التالي في الرسم', () => { setTimeout(() => term(w.sc.id + '.' + nx), 0); }, 'go'], ...(T && on('tool_' + T.id) ? [[`${T.icon} ${T.name}`, () => { location.hash = 't-' + T.id; }]] : []), ['إغلاق']]);
};
let mode = 'pic';
const row = w => `<button class="dw" data-w="${w.id}"><b>${esc(w.a)}</b><span>${esc(w.e)}</span></button>`;
const dict = id => {
  if (!on('dict')) return off('🔤 القاموس الهندسي', '#home');
  view.innerHTML = head('🔤 القاموس الهندسي', '#home') + `<input id="dq" placeholder="🔍 عربي أو إنكليزي: صامولة، gasket…" autocomplete="off" style="margin-bottom:12px"><div class="seg" id="dm"><button data-dm="pic" aria-pressed="${mode === 'pic'}">🖼️ حسب الرسم</button><button data-dm="az" aria-pressed="${mode === 'az'}">A–Z</button></div><div id="dl"></div><p class="s">${Dict.list.length} كلمة تعمل بلا إنترنت. اضغط أي كلمة لترى مكانها على الرسم.</p>`;
  const dr = () => { const q = norm($('dq').value.trim()), H = q ? Dict.list.filter(w => hit(w, q)) : Dict.list; $('dl').innerHTML = !H.length ? '<div class="c"><p>لا توجد هذه الكلمة. جرّب جزءاً منها.</p></div>' : q || mode === 'az' ? `<div class="c">${(q ? H : H.slice().sort((a, b) => a.e.localeCompare(b.e, 'en'))).map(row).join('')}</div>` : Dict.scenes.map(s => `<div class="c"><h2>${s.n}</h2><button class="dc" data-w="${s.id}.${s.w[0][0]}" aria-label="افتح رسم ${s.n}">${Dict.draw(s)}</button>${s.w.map(x => row(Dict.byId(s.id + '.' + x[0]))).join('')}</div>`).join(''); };
  dr(); $('dq').oninput = dr; view.onclick = e => { const b = e.target.closest('[data-w]'), m = e.target.closest('[data-dm]'); if (b) { use('dict_w'); term(b.dataset.w); } else if (m) { mode = m.dataset.dm; $('dm').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === m)); dr(); } };
  if (id) term(id);
};
/* ---------- مسار التعلم ---------- */
const road = () => {
  if (!on('road')) return off('🎓 مسار التعلم', '#home'); if (st && st.end) st = null; const d = done(), n = Road.all.filter(x => d[x.id]).length, nx = Road.next(d);
  view.innerHTML = head('🎓 مسار التعلم', '#home') + `<div class="c"><div class="kv"><span>أنهيت</span><b>${n} / ${Road.all.length}</b></div><progress max="${Road.all.length}" value="${n}"></progress>${nx ? `<a class="go" href="#l-${nx.id}" style="margin-top:10px">${n ? 'تابع' : 'ابدأ'}: ${nx.t}</a>` : '<p class="v ok">🏆 أنهيت المسار كله.</p>'}</div>` + Road.units.map(u => `<div class="c"><h2>${u.i} ${u.id}. ${u.n}</h2><p class="s">${u.d}</p>${u.L.map(x => `<a class="rl ${d[x.id] ? 'ok' : x === nx ? 'now' : ''}" href="#l-${x.id}"><i>${d[x.id] ? '✓' : u.L.indexOf(x) + 1}</i><b>${x.t}</b><small>دقيقتان</small></a>`).join('')}</div>`).join('') + '<p class="s">كل درس: رسم وفكرة ومثال، ثم سؤالان. يكتمل حين تجيب عنهما صحيحاً.</p>';
};
let st = null; // الدرس المفتوح: يبقى عند الذهاب إلى الأداة والعودة
const seed = () => Math.floor(Math.random() * 1e9);
const lesson = id => {
  const x = Road.byId(id); if (!x || !on('road')) { location.hash = 'road'; return; } if (!st || st.id !== id) st = { id, n: 0, q: Quiz.make(x.q[0], seed()), a: -1, end: false }; paint();
};
const paint = () => {
  const x = Road.byId(st.id), T = byId(x.go[0]), sc = Dict.scenes.find(s => s.id === x.pic[0]), q = st.q, A = st.a, k = A >= 0, i = Road.all.indexOf(x), nx = Road.all[i + 1], g = Play.pic(q);
  const opt = o => typeof o.v !== 'number' ? tx(o.s) : /[\u0600-\u06ff]/.test(q.u) ? `${M(o.s)} ${q.u}` : M(`${o.s} ${q.u}`);
  view.innerHTML = head('🎓 ' + x.t, '#road') + `<div class="c"><div class="dv">${Dict.draw(sc, x.pic[1])}</div><ul class="rp">${x.p.map(s => `<li>${esc(s)}</li>`).join('')}</ul><p class="v info"><b>مثال:</b> ${esc(x.x)}</p>${on('tool_' + T.id) ? `<button class="go alt" id="lt">${T.icon} ${x.go[1]} ←</button>` : ''}</div>` +
    (st.end ? `<div class="c" id="le"><p class="v ok">✅ أتممت الدرس.</p>${nx ? `<a class="go" href="#l-${nx.id}">الدرس التالي: ${nx.t}</a>` : '<a class="go" href="#road">🏆 عُد إلى المسار</a>'}</div>`
      : `<div class="c qq" id="lq"><p class="qm"><span class="pill">سؤال ${st.n + 1} من 2</span></p>${q.t ? `<p>${tx(q.t)}</p>` : ''}${g ? `<div class="qp">${g}</div>` : ''}${q.g.length ? `<div class="qg">${q.g.map(y => `<div><span>${tx(y[0])}</span><b>${/[\u0600-\u06ff]/.test(y[1]) ? tx(y[1]) : M(esc(y[1]))}</b></div>`).join('')}</div>` : ''}<h2>${tx(q.a)}</h2><div class="qo">${q.o.map((o, j) => `<button data-lo="${j}" ${k ? 'disabled' : ''} class="${k ? o.ok ? 'r' : j === A ? 'x' : '' : ''}"><i>${k && o.ok ? '✓' : k && j === A ? '✕' : j + 1}</i><span>${opt(o)}</span></button>`).join('')}</div>${k ? `<div id="lr"><p class="v ${q.o[A].ok ? 'ok' : 'bad'}">${q.o[A].ok ? '✅ صحيح' : '❌ ' + tx(q.o[A].why)}</p><ol class="ql">${q.s.map(s => `<li>${tx(s)}</li>`).join('')}</ol><button class="go" id="ln">${q.o[A].ok ? (st.n ? 'أكمل الدرس' : 'السؤال الثاني') : 'حاول مرة أخرى'}</button></div>` : ''}</div>`);
  view.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'lt') { jump(x.go[0], x.go[2], 'l-' + x.id); return; }
    if (b.dataset.lo) { st.a = +b.dataset.lo; vib(q.o[st.a].ok ? 12 : 40); paint(); $('lr').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    if (b.id === 'ln') { if (q.o[st.a].ok) st.n++; if (st.n === 2) { st.end = true; const d = done(); if (!d[x.id]) { d[x.id] = Date.now(); store.set('road', d); if (N) N.dirty(); use('road_ok'); } paint(); $('le').scrollIntoView({ block: 'nearest' }); return; } st.q = Quiz.make(x.q[st.n], seed()); st.a = -1; paint(); $('lq').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  };
};
const tile = () => { const n = Road.all.filter(x => done()[x.id]).length, a = on('road') ? `<a href="#road"><span>🎓</span><b>مسار التعلم</b><small>${n ? `أنهيت ${n} من ${Road.all.length}` : `${Road.all.length} درساً، دقيقتان لكل درس`}</small></a>` : '', b = on('dict') ? `<a href="#dict"><span>🔤</span><b>القاموس الهندسي</b><small>${Dict.list.length} كلمة عربي وإنكليزي بالرسم</small></a>` : ''; return a || b ? `<div class="cats site learn">${a}${b}</div>` : ''; };
const find = q => (on('dict') ? Dict.list.filter(w => hit(w, q)).slice(0, 6).map(w => ['d-' + w.id, '🔤', w.a, w.e]) : []).concat(on('road') ? Road.all.filter(x => norm(x.t + ' درس').includes(q)).map(x => ['l-' + x.id, '🎓', x.t, 'درس قصير']) : []);
const merge = o => { if (o && typeof o === 'object' && !Array.isArray(o)) store.set('road', { ...o, ...done() }); };
const route = h => { view.onclick = null; if (h === 'dict') { use('dict'); dict(); } else if (h.startsWith('d-')) dict(h.slice(2)); else if (h === 'road') { use('road'); road(); } else lesson(h.slice(2)); };
return { route, tile, find, merge };
})();
