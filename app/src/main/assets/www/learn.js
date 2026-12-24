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
const lesson = id => Road.byId(id) || (Road.units.find(u => u.site.id === id) || {}).site, rev = () => store.get('rev', {}), day = () => Quiz.day(), dueN = () => Road.rev.due(rev(), day()).length;
const setRev = r => { store.set('rev', r); if (N) N.dirty(); }, miss = id => { if (on('road')) setRev(Road.rev.miss(rev(), id, day())); }, finish = id => { const d = done(); if (!(d[id] > 1)) { d[id] = Date.now(); store.set('road', d); if (N) N.dirty(); use('road_ok'); } };
const nextL = () => { const d = done(), [a, b] = Road.order(store.get('roadp', '')); for (const u of [...a, ...b]) for (const x of [...u.L, u.site]) if (!d[x.id]) return x; };
const nq = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : `${n} ${n % 100 > 2 && n % 100 < 11 ? 'أسئلة' : 'سؤالاً'}`;
const road = () => {
  if (!on('road')) return off('🎓 مسار التعلم', '#home'); if (st && st.end) st = null; const d = done(), n = Road.all.filter(x => d[x.id] > 1).length, sk = Road.all.filter(x => d[x.id] === 1).length, nx = nextL(), sp = store.get('roadp', ''), [A, B] = Road.order(sp), r = dueN(), nu = nx && Road.units.find(u => u.id === nx.u);
  const unit = u => { const k = u.L.filter(x => d[x.id]).length, sd = d[u.site.id] > 1; return `<details class="c ru" ${u === nu ? 'open' : ''}><summary><span class="e">${u.i}</span><div><b>${u.n}</b><small>${u.d}</small></div><em class="${k === u.L.length ? 'ok' : ''}">${k}/${u.L.length}</em></summary>${u.L.map((x, i) => `<a class="rl ${d[x.id] ? 'ok' : x === nx ? 'now' : ''}" href="#l-${x.id}"><i>${d[x.id] ? d[x.id] === 1 ? '↷' : '✓' : i + 1}</i><b>${x.t}</b><small>${Road.LV[x.lv]}</small></a>`).join('')}<a class="rl ${sd ? 'ok' : u.site === nx ? 'now' : ''}" href="#l-${u.site.id}"><i>${sd ? '✓' : '🧩'}</i><b>مسألة موقع: ${u.site.t}</b><small>تجمع الوحدة</small></a>${Road.unitDone(u, d) ? `<button class="go alt" data-cert="${u.id}" style="margin-top:10px">🎖️ شهادة إتمام الوحدة</button>` : ''}</details>`; };
  view.innerHTML = head('🎓 مسار التعلم', '#home') + `<div class="c"><div class="kv"><span>أنهيت</span><b>${n} / ${Road.all.length}</b></div>${sk ? `<div class="kv"><span>تخطيت باختبار المستوى</span><b>${sk}</b></div>` : ''}<progress max="${Road.all.length}" value="${n + sk}"></progress>${nx ? `<a class="go" href="#l-${nx.id}" style="margin-top:10px">${n ? 'تابع' : 'ابدأ'}: ${nx.t}</a>` : '<p class="v ok">🏆 أنهيت المسار كله.</p>'}${r ? `<a class="go alt" id="rvb" href="#l-rev" style="margin-top:8px">🔁 راجع ما أخطأت فيه: ${nq(r)}</a>` : ''}${n + sk ? '' : '<a class="b w" id="plb" href="#l-place" style="margin-top:8px;display:block;text-align:center">🎯 تعرف الأساسيات؟ اختبر مستواك</a>'}</div><h2 class="h3">ما تخصصك؟</h2><div class="chips qc" id="sps"><button data-sp="" aria-pressed="${!sp}">الكل</button>${Object.entries(Road.SP).map(([k, x]) => `<button data-sp="${k}" aria-pressed="${sp === k}">${x[0]} ${x[1]}</button>`).join('')}</div>${A.map(unit).join('')}${B.length ? `<h2 class="h3">بقية الوحدات</h2>${B.map(unit).join('')}` : ''}<p class="s">كل درس: رسم وفكرة ومثال ثم سؤالان. ما تخطئ فيه يعود إليك بعد يوم، ثم 3 أيام، ثم أسبوع.</p>`;
  view.onclick = e => { const b = e.target.closest('[data-sp]'), c = e.target.closest('[data-cert]'); if (b) { store.set('roadp', b.dataset.sp); const y = window.scrollY; road(); window.scrollTo(0, y); } else if (c) cert(c.dataset.cert); };
};
let st = null; // الجلسة المفتوحة {id, k: lesson|site|place|rev, L: الأسئلة، n، q، a، ok}: تبقى عند الذهاب إلى الأداة والعودة
const seed = () => Math.floor(Math.random() * 1e9), again = () => { st.q = Quiz.make(st.L[st.n], seed()); st.a = -1; };
const session = id => {
  if (!on('road')) { location.hash = 'road'; return; } const x = lesson(id), k = id === 'place' || id === 'rev' ? id : x && (x.p ? 'lesson' : 'site'); if (!k) { location.hash = 'road'; return; }
  if (!st || st.id !== id || (k === 'rev' && st.end)) { const L = k === 'place' ? Road.place : k === 'rev' ? Road.rev.due(rev(), day()).slice(0, 15) : x.q; st = { id, k, L, n: 0, ok: 0, end: !L.length }; if (L.length) again(); } paint();
};
const qcard = () => {
  const q = st.q, A = st.a, k = A >= 0, x = lesson(st.id), once = st.k === 'place' || st.k === 'rev', last = st.n === st.L.length - 1, g = st.k === 'lesson' && q.pc && x.pic && q.pc[0] === x.pic[0] ? '' : Play.pic(q), opt = o => typeof o.v !== 'number' ? tx(o.s) : /[\u0600-\u06ff]/.test(q.u) ? `${M(o.s)} ${q.u}` : M(`${o.s} ${q.u}`), good = k && q.o[A].ok;
  return `<div class="c qq" id="lq"><p class="qm"><span class="pill">سؤال ${st.n + 1} من ${st.L.length}</span></p>${q.t && st.k !== 'site' ? `<p>${tx(q.t)}</p>` : ''}${g ? `<div class="qp">${g}</div>` : ''}${q.g.length ? `<div class="qg">${q.g.map(y => `<div><span>${tx(y[0])}</span><b>${/[\u0600-\u06ff]/.test(y[1]) ? tx(y[1]) : M(esc(y[1]))}</b></div>`).join('')}</div>` : ''}<h2>${tx(q.a)}</h2><div class="qo">${q.o.map((o, j) => `<button data-lo="${j}" ${k ? 'disabled' : ''} class="${k ? o.ok ? 'r' : j === A ? 'x' : '' : ''}"><i>${k && o.ok ? '✓' : k && j === A ? '✕' : j + 1}</i><span>${opt(o)}</span></button>`).join('')}</div>${k ? `<div id="lr"><p class="v ${good ? 'ok' : 'bad'}">${good ? '✅ صحيح' : '❌ ' + tx(q.o[A].why)}</p><ol class="ql">${q.s.map(s => `<li>${tx(s)}</li>`).join('')}</ol><button class="go" id="ln">${!good && !once ? 'حاول مرة أخرى' : last ? 'النتيجة' : 'السؤال التالي'}</button></div>` : ''}</div>`;
};
const endCard = () => {
  const nx = (st.k === 'place' && st.ok < Road.pass && Road.byId(Road.basics.find(i => !done()[i]))) || nextL(), more = nx ? `<a class="go" href="#l-${nx.id}">التالي: ${nx.t}</a>` : '<a class="go" href="#road">🏆 عُد إلى المسار</a>', u = Road.units.find(y => y.site.id === st.id || y.L.some(z => z.id === st.id));
  const t = st.k === 'place' ? (st.ok >= Road.pass ? `<p class="v ok">✅ ${st.ok} من ${st.L.length}. تخطيت ${Road.basics.length} درساً أساسياً، ويمكنك فتحها متى شئت.</p>` : `<p class="v info">${st.ok} من ${st.L.length}. التخطي يحتاج ${Road.pass}، فابدأ من الأساس. ما أخطأت فيه أُضيف إلى المراجعة.</p>`)
    : st.k === 'rev' ? (st.L.length ? `<p class="v ok">🔁 انتهت المراجعة: ${nq(st.L.length)}، الصحيح ${st.ok}.</p>` : '<p class="v ok">لا أسئلة للمراجعة اليوم.</p>') : `<p class="v ok">✅ ${st.k === 'site' ? 'حللت مسألة الموقع.' : 'أتممت الدرس.'}</p>${u && Road.unitDone(u, done()) ? `<button class="go alt" data-cert="${u.id}" style="margin-bottom:8px">🎖️ شهادة إتمام الوحدة</button>` : ''}`;
  return `<div class="c" id="le">${t}${more}</div>`;
};
const paint = () => {
  const x = lesson(st.id), T = x && x.go && x.go[0][0] !== '#' && byId(x.go[0]), top = st.k === 'lesson' ? `<div class="c"><div class="dv">${Dict.draw(Dict.scenes.find(s => s.id === x.pic[0]), x.pic[1])}</div><ul class="rp">${x.p.map(s => `<li>${tx(s)}</li>`).join('')}</ul><p class="v info"><b>مثال:</b> ${tx(x.x)}</p>${x.src ? `<p class="s">📘 ${esc(x.src)}</p>` : ''}${!T || on('tool_' + T.id) ? `<button class="go alt" id="lt">${T ? T.icon : '👉'} ${x.go[1]} ←</button>` : ''}</div>` : st.k === 'site' ? `<div class="c"><h2>🧩 ${x.t}</h2><p>${tx(x.x)}</p></div>` : st.end ? '' : `<p class="s">${st.k === 'place' ? '10 أسئلة من الأساسيات. 8 صحيحة تنقلك إلى المستوى المتوسط.' : 'أسئلة أخطأت فيها سابقاً. الصحيح يبتعد موعده، والخطأ يعود غداً.'}</p>`;
  view.innerHTML = head(st.k === 'place' ? '🎯 اختبر مستواك' : st.k === 'rev' ? '🔁 المراجعة' : '🎓 ' + (st.k === 'site' ? 'مسألة موقع' : x.t), '#road') + top + (st.end ? endCard() : qcard());
  view.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'lt') { if (T) jump(x.go[0], x.go[2], 'l-' + x.id); else location.hash = x.go[0].slice(1); return; } if (b.dataset.cert) { cert(b.dataset.cert); return; }
    if (b.dataset.lo) { st.a = +b.dataset.lo; const good = st.q.o[st.a].ok; vib(good ? 12 : 40); if (good) st.ok++; if (!good) miss(st.q.id); else if (st.k === 'rev') setRev(Road.rev.hit(rev(), st.q.id, day())); paint(); $('lr').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    if (b.id === 'ln') {
      if (st.q.o[st.a].ok || st.k === 'place' || st.k === 'rev') st.n++;
      if (st.n >= st.L.length) { st.end = true; if (x) finish(x.id); else if (st.k === 'place') { use('road_pl'); if (st.ok >= Road.pass) { const d = done(); Road.basics.forEach(i => { d[i] = d[i] || 1; }); store.set('road', d); if (N) N.dirty(); } } else use('road_rv'); paint(); $('le').scrollIntoView({ block: 'nearest' }); return; }
      again(); paint(); $('lq').scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  };
};
/* ---------- شهادة إتمام الوحدة، صورة للمشاركة ---------- */
const certImg = (u, name) => {
  const W = 1400, H = 990, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.direction = 'rtl'; x.textAlign = 'center'; const F = '"Noto Sans Arabic","Noto Naskh UI",Tahoma,sans-serif';
  const t = (s, y, z, col = '#14211f', w = 400) => { do { x.font = `${w} ${z}px ${F}`; z -= 2; } while (x.measureText(s).width > W - 260 && z > 20); x.fillStyle = col; x.fillText(s, W / 2, y); }, box = (m, col, l) => { x.strokeStyle = col; x.lineWidth = l; x.strokeRect(m, m, W - 2 * m, H - 2 * m); };
  x.fillStyle = '#fbfcfa'; x.fillRect(0, 0, W, H); box(36, '#1553c7', 14); box(62, '#d96a06', 3); t('شهادة إتمام', 200, 84, '#1553c7', 700); t('تشهد «ورشة المهندس» أن', 300, 38, '#465652'); t(name, 410, 78, '#14211f', 700); x.fillStyle = '#d96a06'; x.fillRect(W / 2 - 220, 445, 440, 4);
  t(`أتم وحدة «${u.n}»`, 540, 54, '#14211f', 700); t(`${u.L.length} دروس ومسألة موقع: ${u.d}`, 610, 34, '#465652'); t(App.ui.dateY(Math.max(...u.L.map(l => done()[l.id]), done()[u.site.id])), 690, 34, '#465652'); t(`تجهيز: ${NEWS.by}`, 780, 34, '#14211f', 700); t('شهادة تعلّم ذاتي من التطبيق، وليست اعتماداً مهنياً أو أكاديمياً.', 880, 27, '#465652'); return c;
};
const cert = id => {
  const u = Road.units.find(x => x.id === id), P = store.get('prof', {}), go = name => { use('road_ct'); Play.send(certImg(u, name), `أتممت وحدة «${u.n}» في تطبيق ورشة المهندس.`, 'warsha-certificate.jpg'); }; if (!Road.unitDone(u, done())) return;
  dialog('🎖️ الاسم على الشهادة', `<label class="f"><span>اسمك</span><input id="ctn" maxlength="40" value="${esc(P.name || '')}" style="direction:rtl;text-align:start"></label><p class="s">${App.ui.certNote}</p>`, [['مشاركة الشهادة', () => { const v = $('ctn').value.trim(); if (!v) { App.toast('اكتب اسمك أولاً.'); return false; } App.ui.setName(v); go(v); }, 'go'], ['إلغاء']]);
};
const tile = () => { const n = Road.all.filter(x => done()[x.id] > 1).length, a = on('road') ? `<a href="#road"><span>🎓</span><b>مسار التعلم</b><small>${dueN() ? `🔁 ${nq(dueN())} للمراجعة` : n ? `أنهيت ${n} من ${Road.all.length}` : `${Road.all.length} درس، من الأساس إلى المتقدم`}</small></a>` : '', b = on('dict') ? `<a href="#dict"><span>🔤</span><b>القاموس الهندسي</b><small>${Dict.list.length} كلمة عربي وإنكليزي بالرسم</small></a>` : ''; return a || b ? `<div class="cats site learn">${a}${b}</div>` : ''; };
const find = q => (on('dict') ? Dict.list.filter(w => hit(w, q)).slice(0, 6).map(w => ['d-' + w.id, '🔤', w.a, w.e]) : []).concat(on('road') ? Road.all.filter(x => norm(x.t + ' درس ' + x.p.join(' ')).includes(q)).slice(0, 6).map(x => ['l-' + x.id, '🎓', x.t, `درس ${Road.LV[x.lv]}`]) : []);
const merge = (o, r) => { const ok = q => q && typeof q === 'object' && !Array.isArray(q); if (ok(o)) { const d = done(); Object.keys(o).forEach(k => { d[k] = Math.max(d[k] || 0, +o[k] || 0); }); store.set('road', d); } if (ok(r)) store.set('rev', { ...Object.fromEntries(Object.entries(r).filter(x => Array.isArray(x[1]) && x[1].length === 2)), ...rev() }); };
const route = h => { view.onclick = null; if (h === 'dict') { use('dict'); dict(); } else if (h.startsWith('d-')) dict(h.slice(2)); else if (h === 'road') { use('road'); road(); } else session(h.slice(2)); };
return { route, tile, find, merge, miss, certImg };
})();
