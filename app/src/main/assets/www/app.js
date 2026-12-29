// واجهة ورشة المهندس. Native هو جسر أندرويد، وكل شيء يعمل بدونه في المتصفح عدا ما يخص النظام.
const App = (() => {
'use strict';
const $ = i => document.getElementById(i), N = window.Native || null, C = window.Calc, M = window.Sim;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = {}, store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } }, set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} if (KEEP.includes(k)) keep(k); } };
// نسخة ثانية من بيانات المستخدم في ملف على الهاتف، تُستعاد وحدها إن ضاع تخزين المتصفح
const KEEP = ['saved', 'forms', 'quiz', 'prof', 'road', 'rev', 'rk'], kq = new Set(); let kt = 0;
const flush = () => { clearTimeout(kt); if (N && N.keep) kq.forEach(k => N.keep(k, JSON.stringify(mem[k]))); kq.clear(); }, keep = k => { kq.add(k); clearTimeout(kt); kt = setTimeout(flush, 1500); };
const unlose = () => { if (N && N.kept) KEEP.forEach(k => { try { if (localStorage.getItem(k) == null) { const s = N.kept(k); if (s && typeof s === 'string') { JSON.parse(s); localStorage.setItem(k, s); } } } catch (e) {} }); };
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
const tools = [...C.tools, M.SIM.vernier, M.SIM.micro, { id: 'sym', icon: '💨', name: 'رموز الهيدروليك', desc: 'رموز المخططات للزيت والهواء مع شرحها', kw: 'هواء مضغوط نيوماتيك بنوماتيك صمام اسطوانة iso 1219 pneumatic hydraulic', page: () => Play.symbols() }], byId = id => tools.find(t => t.id === id);
const OLD = { cam: 'الكامات', belt: 'السيور والجنازير', cutp: 'التشغيل', hyd: 'الهيدروليك والهواء', lift: 'الرفع', maint: 'الصيانة', hx: 'المبادلات الحرارية', road: 'مسار التعلم', dict: 'قاموس هندسي' }; // أسماء أصوات الإصدارات السابقة
// أقسام القائمة: كل أداة حالية أو قادمة في قسم واحد. المضخات أولاً
const CATS = [
  { id: 'flow', i: '💧', n: 'المضخات', d: 'رفع وقدرة وشمسي وغاطسة', t: ['ppow', 'tdh', 'npsh', 'p2h', 'popt', 'paff', 'ptest', 'sub', 'solar'] },
  { id: 'pipe', i: '🛢️', n: 'الأنابيب والخزانات', d: 'فلنجات وطرق مائي وخزانات', t: ['flange', 'peco', 'hammer', 'ptank', 'tank', 'sch'] },
  { id: 'power', i: '⚡', n: 'المحركات والطاقة', d: 'محرك وكابل وكلفة', t: ['motor', 'cable', 'energy'] },
  { id: 'hvac', i: '❄️', n: 'التكييف والحرارة', d: 'مكيفات وغرف تبريد ومبادلات', t: ['acload', 'cold', 'acrun', 'hx'] },
  { id: 'mach', i: '⚙️', n: 'عناصر الآلات', d: 'مسننات وسيور وأعمدة وبيرنغات', t: ['drive', 'vbelt', 'chain', 'gear', 'gfind', 'gcut', 'shaft', 'key', 'bearing', 'fits', 'cam'] },
  { id: 'lift', i: '🏗️', n: 'الرفع', d: 'حبال وسلاسل وشواكل ومركز ثقل', t: ['sling', 'cog'] },
  { id: 'maint', i: '🛠️', n: 'الصيانة', d: 'اهتزاز ومحاذاة وتشحيم', t: ['vib', 'align', 'grease'] },
  { id: 'hyd', i: '💨', n: 'الهيدروليك والهواء', d: 'أسطوانات وضواغط ورموز', t: ['cyl', 'air', 'sym'] },
  { id: 'str', i: '🌉', n: 'الجوائز والمتانة', d: 'انحناء والتواء ولولب رفع', t: ['beam', 'torsion', 'spindle'] },
  { id: 'make', i: '🏭', n: 'التصنيع والورشة', d: 'براغي ولحام وتشغيل وPE', t: ['bolt', 'tap', 'cutp', 'weld', 'rod', 'pefus', 'bend'] },
  { id: 'meas', i: '📏', n: 'القياس', d: 'إشارة \u20664-20\u2069 وتدريب على القدمة', t: ['loop', 'vernier', 'micro'] },
  { id: 'pocket', i: '📚', n: 'جيب المهندس', d: 'وحدات وأوزان ومواد', t: ['units', 'wt', 'hard', 'mats'] },
];
const catOf = id => CATS.find(c => c.t.includes(id)) || CATS[0];
const date = t => new Intl.DateTimeFormat('ar-SY-u-nu-latn', { day: 'numeric', month: 'long' }).format(new Date(t || Date.now()));
const dateY = t => new Intl.DateTimeFormat('ar-SY-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t || Date.now()));
const view = $('view');
let cfg = {}, info = { vc: 0, vn: 'نسخة الويب' }, toastT;

/* ---------- عام ---------- */
const toast = m => { let t = $('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = m; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2800); };
const close = () => { const d = $('dlg'); if (d) d.remove(); };
// نافذة: buttons = [[النص, الدالة, الصنف]]
const dialog = (title, html, buttons, lock) => { close(); const d = document.createElement('div'); d.id = 'dlg'; if (lock) d.dataset.lock = 1; d.innerHTML = `<div role="dialog" aria-modal="true"><h2>${title}</h2>${html}<div class="row">${buttons.map((b, i) => `<button class="${b[2] || 'b'}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`; d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const f = buttons[b.dataset.i][1]; if (!f || f() !== false) close(); } else if (e.target === d && !lock) close(); }; document.body.append(d); const q = d.querySelector('input,button'); if (q) q.focus(); };
// تكبير الصور: لمسة للتقريب ولمسة للعودة، وزر الرجوع يغلقها
const zoom = (k, m) => { close(); const d = document.createElement('div'); d.id = 'dlg'; d.className = 'lb'; d.innerHTML = `<div class="lbx" role="dialog" aria-modal="true" aria-label="صورة مكبّرة"><div class="lbi"><img src="img/${k}.webp" alt="${Pics.CAP[k] || ''}">${m ? Pics.dial(m) : ''}</div></div><p>${Pics.CAP[k] || ''} <small>${Pics.AI}</small></p><button class="b">إغلاق</button>`; const x = d.querySelector('.lbx'), i = d.querySelector('.lbi'); d.querySelector('button').onclick = () => close(); i.onclick = e => { const r = i.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; if (i.classList.toggle('zin')) { const q = i.getBoundingClientRect(), b = x.getBoundingClientRect(); x.scrollBy(q.left + fx * q.width - (b.left + b.width / 2), q.top + fy * q.height - (b.top + b.height / 2)); } }; document.body.append(d); d.querySelector('button').focus(); use('photo'); };
document.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) { e.preventDefault(); e.stopPropagation(); zoom(b.dataset.ph, +b.dataset.pm || 0); } }, true);
const use = id => { const u = store.get('use', {}); u[id] = (u[id] || 0) + 1; store.set('use', u); if (N) try { N.usage(JSON.stringify(u)); } catch (e) {} if (window.Fy) Fy.saw(id); };
const on = k => !(cfg.switches && cfg.switches[k] === false);
const enabled = t => on('tool_' + t.id);
const open = u => { if (N) N.openUrl(u); else window.open(u, '_blank'); };
const vib = ms => { if (N) try { N.vibrate(ms); } catch (e) {} };
const share = s => { use('share'); if (N && N.share) N.share(s); else if (navigator.share) navigator.share({ text: s }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => toast('نُسخت النتيجة.'), () => toast('المشاركة غير متاحة هنا.')); else toast('المشاركة غير متاحة هنا.'); };
const lb = s => { const i = C.term(s); return i < 0 ? s : `<u class="q" role="button" data-q="${i}">${s}</u>`; };
document.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (!q) return; e.preventDefault(); e.stopPropagation(); const T = C.terms[q.dataset.q]; dialog('❓ ' + T[1], `<p>${T[2]}</p>`, [['فهمت', null, 'go']]); }, true);
const cardBtn = id => `<a class="go" href="#t-${id}">${byId(id).icon} ${{ drive: 'افتح الحاسبة', gear: 'تصميم زوج', gfind: 'مسنن مكسور', shaft: 'الأعمدة', key: 'الخوابير', fits: 'التوافقات', bearing: 'البيرنغات', bend: 'افتح الحاسبة', vernier: 'القدمة', micro: 'الميكرومتر', tdh: 'الرفع الكلي', ppow: 'قدرة المضخة' }[id]}</a>`;

/* ---------- المظهر ---------- */
const mq = matchMedia('(prefers-color-scheme:dark)');
const theme = () => { const t = store.get('theme', 'auto'), r = t === 'auto' ? ((N ? info.night : mq.matches) ? 'dark' : 'light') : t; document.documentElement.dataset.theme = r; if (N) try { N.bars(r === 'dark'); } catch (e) {} };
if (mq.addEventListener) mq.addEventListener('change', theme);

/* ---------- حاسبة عامة ---------- */
const fieldHtml = (f, v, path, er) => {
  const id = 'f-' + path.replace(/\./g, '-');
  if (f.t === 'sel') return `<label class="f ${path.includes('.') || f.own ? '' : 'full'}"><span>${lb(f.l)}</span><select id="${id}" data-p="${path}">${f.o.map(o => `<option value="${o[0]}" ${String(v) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>`;
  const uk = !path.includes('.') && C.ukOf(f), uu = uk && (cur.v[f.k + '~'] || C.UK[uk][0][0]);
  return `<label class="f ${er ? 'bad' : ''} ${uk ? 'full' : ''}"><span>${lb(f.l)} ${f.u && !uk ? `<em>${f.u}</em>` : ''}</span>${uk ? '<span class="uw">' : ''}<input id="${id}" data-p="${path}" inputmode="${f.min != null && f.min >= 0 ? 'decimal' : 'text'}" autocomplete="off" value="${esc(v)}">${uk ? `<select class="uu" data-u="${f.k}" aria-label="وحدة ${f.l}">${C.UK[uk].map(o => `<option ${o[0] === uu ? 'selected' : ''}>${o[0]}</option>`).join('')}</select></span>` : ''}${f.h ? `<small>${f.h}</small>` : ''}<small class="er" id="${id}-e" ${er ? '' : 'hidden'}>${er || ''}</small></label>`;
};
const srcHtml = t => t.src ? `<p class="src"><b class="${t.src[0]}">${C.SRCN[t.src[0]]}</b> ${t.src[1]}</p>` : '';
const ICO = { bad: '🔴', warn: '🟡', ok: '🟢', tip: '💡' }, advice = (t, r) => on('advice') ? C.advise(t, r) : r.warn.map((w, i) => ({ k: 'w' + i, l: 'warn', t: w, w: '', d: '' }));
const adBody = (a, i) => (a.w ? `<p>${a.w}</p>` : '') + (a.d ? `<p class="do">${a.d}</p>` : '') + (a.go && enabled(byId(a.go[0])) ? `<button data-go2="${i}">${a.go[1]} ←</button>` : '');
const adOpen = (a, i) => `<div class="ad ${a.l}"><b>${ICO[a.l]} ${a.t}</b>${adBody(a, i)}</div>`, adRow = (a, i) => a.w || a.d ? `<details class="ad ${a.l}" data-k="${a.k}"><summary>${ICO[a.l]} ${a.t}</summary>${adBody(a, i)}</details>` : `<div class="ad ${a.l}">${ICO[a.l]} ${a.t}</div>`;
// الأحمر والأصفر مفتوحان (3 على الأكثر)، ثم الحلول، ثم الباقي سطراً سطراً
const advHtml = (t, r) => { const L = cur.ads = advice(t, r), hot = L.filter(a => a.l === 'bad' || a.l === 'warn'), top = hot.slice(0, 3), rest = L.filter(a => !top.includes(a)), ix = a => L.indexOf(a); cur.fx = [...(r.next || []).filter(n => n[0] === t.id).map(n => ({ label: n[1], set: n[2] }))]; if (!cur.fx.length) cur.fx = C.fixes(t, cur.v, r).map(f => ({ ...f, label: '🔧 أصلحها لي، ' + f.label }));
  return [top.map(a => adOpen(a, ix(a))).join('') + cur.fx.map((f, i) => `<button class="fixb" data-fx="${i}">${f.label}</button>`).join(''), (rest.length ? `<details id="why" ${store.get('why', true) ? 'open' : ''}><summary>🧭 ماذا تعني النتيجة؟ <small class="s">(${rest.length})</small></summary>${rest.map(a => adRow(a, ix(a))).join('')}</details>` : '')]; };
const ST = { ok: '✅ مناسب', warn: '⚠️ انتبه', bad: '⛔ غير مناسب' }, NOST = ['loop', 'air', 'gfind', 'cog', 'grease']; // حالة الرقم الأساسي
const resHtml = (r, t) => { // [الرسم، النتيجة والحكم، بقية النتائج، الشروحات]
  if (r.errs) return ['', '<p class="v bad">أكمل الخانات المعلّمة بالأحمر لتظهر النتيجة.</p>', '', '']; if (r.error) return ['', `<p class="v bad">${esc(r.error)}</p>`, '', ''];
  const big = r.main.filter(m => (m[3] || '').startsWith('big')), small = r.main.filter(m => !(m[3] || '').startsWith('big')), [hot, why] = advHtml(t, r);
  return [r.svg, `<div class="big">${big.map((m, i) => { const k = m[3].slice(4); return `<div class="${k}${i ? '' : ' dm1'}"><span>${lb(m[0])}</span><div class="dm"><i></i><strong${/[\u0600-\u06ff]/.test(m[1]) ? ' style="direction:rtl"' : ''}>${m[1]} <small>${/[\u0600-\u06ff]/.test(m[2]) ? `<bdi dir="rtl">${m[2]}</bdi>` : m[2]}</small></strong><i></i></div>${ST[k] && (k !== 'ok' || (!i && !NOST.includes(t.id))) ? `<em>${ST[k]}</em>` : ''}</div>`; }).join('')}</div>` + (r.verdict ? `<p class="v ${r.verdict[0]}">${r.verdict[1]}</p>` : '') + hot + (r.next ? `<div class="nx">${r.next.map((n, i) => n[0] !== t.id && enabled(byId(n[0])) ? `<button data-nx="${i}">${n[1]} ←</button>` : '').join('')}</div>` : ''),
    small.map(m => `<div class="kv"><span>${lb(m[0])}</span><b${ar(m[1] + m[2])}>${m[1]} ${m[2]}</b></div>`).join('') + tableHtml(r.table),
    why + `<details id="stp"><summary>🧮 خطوات الحساب</summary>${stepsHtml(r)}</details>` + (r.note ? `<p class="s" style="margin-top:8px">${r.note}</p>` : '') + srcHtml(t)];
};
const val = m => /[\u0600-\u06ff]/.test(m[1] + m[2]) ? `<bdi dir="rtl" style="direction:rtl">${m[1]} ${m[2]}</bdi>` : `<bdi>${m[1]} ${m[2]}</bdi>`;
const ar = u => /[\u0600-\u06ff]/.test(u) ? ' style="direction:rtl;white-space:normal"' : '';
const tableHtml = t => t ? `<table class="tb"><thead><tr>${t.h.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.r.map(r => `<tr>${r.map(c => `<td${/[\u0600-\u06ff]/.test(c) ? ' dir="rtl"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
const stepsHtml = r => r.steps.map(s => `<div class="st"><b>${s[0]}</b><code>${esc(s[1])}</code><code>${esc(s[2])}</code></div>`).join('');
let cur = null; // الأداة المفتوحة
const draft = t => { const d = C.defaults(t), s = store.get('d-' + t.id, null); if (s) t.fields.forEach(f => { if (!(f.k in s)) return; if (f.t === 'sel' && !f.o.some(o => String(o[0]) === String(s[f.k]))) return; if (f.t === 'list' && !Array.isArray(s[f.k])) return; d[f.k] = s[f.k]; }); t.fields.forEach(f => { const k = C.ukOf(f); if (!k) return; const u = (s && s[f.k + '~']) || store.get('u-' + k, ''); if (!u || u === C.UK[k][0][0] || !C.UK[k].some(x => x[0] === u)) return; d[f.k + '~'] = u; if (!s || !(f.k in s)) d[f.k] = String(+(C.num(d[f.k]) / C.UK[k].find(x => x[0] === u)[1]).toPrecision(4)); }); return d; };
const n1 = (n, a, b, c) => n === 1 ? a + ' واحدة' : n === 2 ? b : n > 10 ? `${n} ${a}` : `${n} ${c}`;
const shown = (f, v) => !f.show || f.show(v);
const form = () => {
  const { t, v } = cur, r = C.run(t, v), er = r.errs || {}, one = f => {
    if (!shown(f, v)) return '';
    if (f.t !== 'list') return fieldHtml(f, v[f.k], f.k, er[f.k]);
    const rows = v[f.k]; return `<div class="ls"><b>${f.l}</b>${rows.map((row, i) => `<div class="it">${f.f.map(g => g.notFirst && !i ? '<span class="f"></span>' : fieldHtml(g, row[g.k], `${f.k}.${i}.${g.k}`, er[`${f.k}.${i}.${g.k}`])).join('')}<button class="x" data-del="${f.k}.${i}" aria-label="حذف" ${rows.length <= (f.minN || 1) ? 'disabled style="opacity:.3"' : ''}>✕</button></div>`).join('')}${rows.length < f.max ? `<button class="b" data-add="${f.k}">＋ أضف ${f.add}</button>` : ''}</div>`;
  };
  const adv = t.fields.filter(f => f.adv), det = $('adv');
  $('form').innerHTML = `<div class="fg">${t.fields.filter(f => !f.adv).map(one).join('')}</div>` + (adv.length ? `<details id="adv" ${det && det.open ? 'open' : ''}><summary>⚙️ الوضع المتقدم <small class="s">(${n1(adv.filter(f => shown(f, v)).length, 'خانة', 'خانتان', 'خانات')} بقيم معتادة)</small></summary><div class="fg">${adv.map(one).join('')}</div></details>` : '');
};
const recalc = () => {
  const { t, v } = cur, r = cur.r = C.run(t, v), [g, a, b, w] = resHtml(r, t), op = $('stp') && $('stp').open; draw3(r, g); const kp = [...document.querySelectorAll('#xp details.ad[open]')].map(x => x.dataset.k); $('res').innerHTML = a; $('xp').innerHTML = w; $('xp').hidden = !w; $('r3').hidden = !g; kp.forEach(k => { const x = document.querySelector(`#xp details.ad[data-k="${k}"]`); if (x) x.open = true; }); { const y = $('why'); if (y) y.ontoggle = () => store.set('why', y.open); } cmpDraw(); if (r.main) store.set('last', { id: t.id, s: r.main.filter(m => (m[3] || '').startsWith('big')).slice(0, 1).map(m => `${m[0]} ${plain(m[1] + ' ' + m[2])}`).join('') }); $('r2').innerHTML = b; $('r2').hidden = !b; if (op && $('stp')) $('stp').open = true;
  document.querySelectorAll('#form [data-p]').forEach(i => { const e = $(i.id + '-e'); if (!e) return; const m = (r.errs || {})[i.dataset.p]; e.hidden = !m; e.textContent = m || ''; i.parentNode.classList.toggle('bad', !!m); });
  const det = $('adv'); if (det && !det.open && r.errs && t.fields.some(f => f.adv && Object.keys(r.errs).some(k => k.split('.')[0] === f.k))) det.open = true; bar(r);
  ['sv', 'rp', 'sh', 'cm', 'od'].forEach(i => { if (!$(i)) return; $(i).disabled = !r.main; $(i).style.opacity = r.main ? 1 : .45; }); store.set('d-' + t.id, v);
};
// شريط النتيجة: يظهر أسفل الشاشة عندما لا تكون النتيجة ظاهرة، حتى تراها وأنت تكتب
const bar = r => { const s = $('sb'); if (!s) return; if (r) { const big = (r.main || []).filter(m => (m[3] || '').startsWith('big')).slice(0, 2), k = (r.main || []).map(m => m[3] || '').join(' '); s.className = !r.main || / bad/.test(k) ? 'bad' : / warn/.test(k) || (r.verdict && r.verdict[0] === 'warn') ? 'warn' : ''; s.innerHTML = big.length ? big.map(m => `<span>${m[0]}<b>${val(m)}</b></span>`).join('') : `<span>${r.errs ? 'أكمل الخانات المعلّمة بالأحمر' : esc(r.error || '')}</span>`; } const q = $('res'); if (!q) { s.hidden = true; return; } const z = (q.querySelector('.big') || q).getBoundingClientRect(); s.hidden = z.bottom > 12 && z.top + Math.min(70, z.height) < innerHeight - (document.documentElement.classList.contains('kb') ? 8 : 72); };
// الرسم 2D أو المجسم 3D. الاختيار محفوظ، و2D يبقى في التقرير دائماً
let t3 = 0;
const can3 = t => window.View3D && on('view3d') && View3D.has(t.id);
const draw3 = (r, g) => {
  const P = $('pic'), is3 = can3(cur.t) && store.get('v3', false), sg = $('seg3'); sg.hidden = !can3(cur.t); sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.m === '3') === !!is3)); clearTimeout(t3);
  if (!is3) { if (window.View3D) View3D.stop(); P.innerHTML = g; return; } if (!r.raw) return;
  if (View3D.on && P.querySelector('.v3')) { t3 = setTimeout(() => View3D.update(r.raw), 90); return; }
  if (!View3D.mount(P, cur.t.id, r.raw)) { store.set('v3', false); draw3(r, g); toast('هاتفك لا يدعم العرض ثلاثي الأبعاد.'); }
};
const setP = (p, val) => { const q = p.split('.'), { t, v } = cur, f = t.fields.find(x => x.k === q[0]); if (q.length === 1) { v[q[0]] = val; if (f.own) v.adv = 'own'; if (t.preset && f.k !== t.preset) v[t.preset] = 'own'; if (f.set) f.set(v); return f; } const row = v[q[0]][+q[1]]; row[q[2]] = val; const g = f.f.find(x => x.k === q[2]); if (g.set) g.set(row); if (t.id === 'bend') v.pr = 'own'; return g; };
// قيم الأدوات الأخرى تصل بالوحدة الأساسية
const baseU = (T, o) => Object.fromEntries(Object.keys(o).map(k => { const u = C.ukOf(T.fields.find(f => f.k === k) || {}); return [k + '~', u && C.UK[u][0][0]]; }).filter(x => x[1]));
const jump = (id, set, ret) => { const T = byId(id); store.set('d-' + id, { ...draft(T), ...set, ...baseU(T, set) }); pend = { prj: ret ? lastPrj : cur.prj, ret }; location.hash = 't-' + id; if (Object.keys(set).length) toast('انتقلت القيم إلى ' + T.name + '.'); };
const cmpRows = (A, B) => A.main.filter(m => B.main.some(q => q[0] === m[0])).map(m => [m[0], m, B.main.find(q => q[0] === m[0])]);
const cmpTable = (rows, h) => `<table class="tb cmp"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${val(r[1])}</td><td class="${val(r[1]) !== val(r[2]) ? 'new' : ''}">${val(r[2])}</td></tr>`).join('')}</tbody></table>`;
const inDiff = (t, v, w) => { const a = C.inputs(t, v), b = C.inputs(t, w); return b.map(x => { const y = a.find(q => q[0] === x[0]); return !y || y[1] !== x[1] ? [x[0], ['', y ? esc(y[1]) : '—', ''], ['', esc(x[1]), '']] : 0; }).filter(Boolean); };
// أصلحها لي: يعرض النتيجة قبل اعتمادها
const fixDlg = f => { const { t, v, r } = cur, w = { ...JSON.parse(JSON.stringify(v)), ...f.set, ...baseU(t, f.set) }, q = C.run(t, w); if (!q.main) { toast(q.error || 'هذا الحل لا يصلح مع بقية القيم.'); return; }
  dialog('🔧 قبل وبعد', cmpTable(inDiff(t, v, w), ['ما سيتغير', 'الآن', 'بعد']) + cmpTable(cmpRows(r, q).filter(x => (x[1][3] || '').startsWith('big') || val(x[1]) !== val(x[2])).slice(0, 6), ['النتيجة', 'الآن', 'بعد']) + (q.verdict ? `<p class="v ${q.verdict[0]}" style="margin-top:10px">${q.verdict[1].replace(/\s*اضغط حلاً.*$/, '')}</p>` : ''), [['اعتمد الحل', () => { cur.v = w; use('fix'); form(); recalc(); toast('طُبّق الحل.'); }, 'go'], ['إلغاء']]); };
// قارن: يثبّت النتيجة الحالية بجانب الجديدة
const cmpDraw = () => { const P = $('cmp'); if (!P) return; P.hidden = !cur.pin; if (!cur.pin) return; const { t, v, r, pin } = cur, d = inDiff(t, pin.v, v); P.innerHTML = `<h2>⚖️ مقارنة</h2>${!r.main ? '<p class="s">أكمل الخانات لتظهر المقارنة.</p>' : !d.length ? '<p class="s">النتيجة مثبّتة. غيّر أي رقم أدناه لترى الفرق هنا.</p>' : cmpTable(d, ['غيّرت', 'المثبّتة', 'الآن']) + cmpTable(cmpRows(pin.r, r).filter((x, i) => (x[1][3] || '').startsWith('big') || val(x[1]) !== val(x[2])).slice(0, 10), ['النتيجة', 'المثبّتة', 'الآن'])}<div class="row" style="margin-top:10px"><button class="b" data-cm="back">↩️ ارجع للمثبّتة</button><button class="b" data-cm="end">إنهاء</button></div>`; };
const calcView = t => {
  const kp = cur && cur.t === t && (prev === 'report' || prev === 'order') ? { prj: cur.prj, name: cur.name, sid: cur.sid, ret: cur.ret, pin: cur.pin } : {};
  cur = { t, v: draft(t), ...kp, ...pend }; pend = {};
  view.innerHTML = head(t.icon + ' ' + t.name, '#' + (cur.ret || 'c-' + catOf(t.id).id)).replace('</h1>', '</h1><button class="ib" id="gp">📐 الرسم</button>') + `<div class="c" id="cmp" hidden></div><div class="c" id="form"></div><div class="c" id="r1"><div id="res" aria-live="polite"></div></div><div class="c" id="r2"></div><div class="c" id="r3"><div class="seg m3" id="seg3"><button data-m="2">📐 رسم 2D</button><button data-m="3">🧊 مجسم 3D</button></div><div id="pic"></div></div><div class="c" id="xp"></div><div class="btns pb"><button class="go" id="rp">📄 تقرير PDF</button><button class="b" id="sh">📤 مشاركة</button><button class="b" id="sv">💾 حفظ</button><button class="b" id="cm">⚖️ قارن</button>${C.order(t, C.run(t, C.defaults(t))) ? '<button class="b" id="od">🛒 طلب للمورّد</button>' : ''}<button class="b" id="rs">↺ البداية</button></div><button id="sb" hidden aria-label="ارجع إلى النتيجة"></button>`;
  const onS = () => bar(), to = i => $(i).scrollIntoView({ block: 'start', behavior: 'smooth' }); addEventListener('scroll', onS, { passive: true }); addEventListener('resize', onS); $('sb').onclick = () => { if (document.activeElement) document.activeElement.blur(); to('r1'); }; $('gp').onclick = () => to($('r3').hidden ? 'r1' : 'r3');
  leave = () => { removeEventListener('scroll', onS); removeEventListener('resize', onS); clearTimeout(t3); if (window.View3D) View3D.stop(); };
  view.onclick = e => { const z = e.target.closest('[data-m]'); if (z) { store.set('v3', z.dataset.m === '3'); if (z.dataset.m === '3') use('v3'); recalc(); return; } const fx = e.target.closest('[data-fx]'); if (fx) { fixDlg(cur.fx[fx.dataset.fx]); return; } const g2 = e.target.closest('[data-go2]'); if (g2) { const x = cur.ads[g2.dataset.go2].go; jump(x[0], x[2]); return; } const b = e.target.closest('[data-nx]'); if (b) { const n = cur.r.next[b.dataset.nx]; jump(n[0], n[2]); } };
  const F = $('form'); form(); recalc();
  F.oninput = e => { const p = e.target.dataset.p; if (!p || e.target.tagName === 'SELECT') return; const K = t.preset || 'pr', pr = cur.v[K]; setP(p, e.target.value); if (pr !== cur.v[K]) { const s = $('f-' + K); if (s) s.value = 'own'; } recalc(); };
  F.onchange = e => { const u = e.target.dataset.u; if (u) { const f = t.fields.find(x => x.k === u), L = C.UK[C.ukOf(f)], a = L.find(x => x[0] === (cur.v[u + '~'] || L[0][0]))[1], b = L.find(x => x[0] === e.target.value)[1], q = C.num(cur.v[u]); cur.v[u + '~'] = e.target.value; if (!isNaN(q)) cur.v[u] = String(+(q * a / b).toPrecision(5)); store.set('u-' + C.ukOf(f), e.target.value); form(); recalc(); return; } const p = e.target.dataset.p; if (!p || e.target.tagName !== 'SELECT') return; setP(p, e.target.value); form(); recalc(); };
  F.onclick = e => { const a = e.target.closest('[data-add]'), d = e.target.closest('[data-del]'); if (a) { const f = t.fields.find(x => x.k === a.dataset.add), o = {}; f.f.forEach(g => { o[g.k] = g.d; }); cur.v[f.k].push(o); if (t.id === 'bend') cur.v.pr = 'own'; form(); recalc(); } else if (d && !d.disabled) { const [k, i] = d.dataset.del.split('.'); cur.v[k].splice(+i, 1); if (t.id === 'bend') { cur.v.pr = 'own'; cur.v[k][0].a = 0; } form(); recalc(); } };
  $('cm').onclick = () => { if (!cur.r.main) return; cur.pin = { v: JSON.parse(JSON.stringify(cur.v)), r: cur.r }; use('cmp'); cmpDraw(); $('cmp').scrollIntoView({ block: 'start', behavior: 'smooth' }); };
  $('cmp').onclick = e => { const b = e.target.closest('[data-cm]'); if (!b) return; if (b.dataset.cm === 'back') { cur.v = cur.pin.v; } cur.pin = null; form(); recalc(); };
  if ($('od')) $('od').onclick = () => { if (!cur.r.main) return; if (!C.order(t, cur.r)) { toast('ورقة الطلب غير متاحة لهذا الاختيار.'); return; } location.hash = 'order'; };
  $('rs').onclick = () => dialog('إرجاع القيم الأولى؟', '<p>ستُستبدل القيم التي أدخلتها بالمثال الأصلي.</p>', [['إرجاع', () => { cur.v = C.defaults(t); form(); recalc(); }, 'go'], ['إلغاء']]);
  $('sv').onclick = () => { if (cur.r.main) saveDlg(); };
  $('sh').onclick = () => { if (cur.r.main) share(shareText(t, cur.v, cur.r, cur.prj)); };
  $('rp').onclick = () => { if (cur.r.main) location.hash = 'report'; };
};

/* ---------- الحفظ والمشاريع ---------- */
let pend = {}, lastPrj = ''; // pend: الاسم والمشروع ورقم المحفوظ للأداة التي ستُفتح
const saved = () => store.get('saved', []), setSaved = L => { store.set('saved', L.slice(0, 500)); if (N) N.dirty(); };
const forms = () => window.Site ? Site.all() : [];
const projects = () => { const m = {}, at = n => m[n] = m[n] || { n, L: [], F: [] }; saved().forEach(s => { if (s.prj) at(s.prj).L.push(s); }); forms().forEach(f => { if (f.prj) at(f.prj).F.push(f); }); return Object.values(m).map(p => ({ ...p, L: p.L.sort((a, b) => a.id - b.id), F: p.F.sort((a, b) => a.id - b.id), t: Math.max(...p.L.concat(p.F).map(x => x.id)) })).sort((a, b) => b.t - a.t); };
const pst = p => worst(p.L.map(stOf).concat(p.F.map(Site.state))), pcn = p => [p.L.length && n1(p.L.length, 'حساب', 'حسابان', 'حسابات').replace('واحدة', 'واحد'), p.F.length && n1(p.F.length, 'نموذج', 'نموذجان', 'نماذج').replace('واحدة', 'واحد')].filter(Boolean).join('، ');
const rtl = 'style="text-align:start;direction:rtl"';
const saveDlg = () => {
  const { t } = cur, P = projects().slice(0, 6), ex = cur.sid && saved().some(x => x.id === cur.sid);
  const put = id => { const L = saved(), m = cur.r.main.filter(x => (x[3] || '').startsWith('big')).map(x => `${x[0]}: ${x[1]} ${x[2]}`), it = { id: id || Date.now(), tool: t.id, name: $('nm').value.trim() || t.name, prj: $('pj').value.trim(), v: JSON.parse(JSON.stringify(cur.v)), sum: m }; cur.name = it.name; cur.prj = lastPrj = it.prj; cur.sid = it.id; setSaved(id ? L.map(x => x.id === id ? it : x) : [it, ...L]); toast(it.prj ? `حُفظ في مشروع «${it.prj}».` : 'حُفظ في المحفوظات.'); };
  dialog('💾 حفظ الحساب', `<label class="f full"><span>اسم الحساب</span><input id="nm" maxlength="80" value="${esc(cur.name || t.name)}" ${rtl}></label><label class="f full" style="margin-top:10px"><span>المشروع (اختياري)</span><input id="pj" maxlength="80" value="${esc(cur.prj != null ? cur.prj : lastPrj)}" placeholder="مثال: محطة ضخ القرية" ${rtl}></label>${P.length ? `<div class="chips">${P.map(p => `<button type="button" data-pj="${esc(p.n)}">${esc(p.n)}</button>`).join('')}</div>` : '<p class="s" style="margin-top:6px">حسابات المشروع الواحد تجتمع في تقرير PDF واحد.</p>'}`,
    ex ? [['تحديث المحفوظ', () => put(cur.sid), 'go'], ['حفظ كنسخة جديدة', () => put(0)], ['إلغاء']] : [['حفظ', () => put(0), 'go'], ['إلغاء']]);
  $('dlg').addEventListener('click', e => { const b = e.target.closest('[data-pj]'); if (b) $('pj').value = b.dataset.pj; });
};
const plain = s => String(s).replace(/<[^>]*>/g, '').trim();
const shareText = (t, v, r, prj) => [`${t.icon} *${t.name}*${prj ? ` (${prj})` : ''}`, '', 'المعطيات:', ...C.inputs({ fields: t.fields.filter(f => !f.adv) }, v).map(i => `• ${i[0]}: ${i[1]}`), '', 'النتيجة:', ...r.main.filter(m => (m[3] || '').startsWith('big')).concat(r.main.filter(m => !(m[3] || '').startsWith('big')).slice(0, 4)).map(m => `• ${m[0]}: ${plain(m[1] + ' ' + m[2])}`), ...(r.verdict ? ['', plain(r.verdict[1])] : []), ...advice(t, r).filter(a => a.l === 'bad' || a.l === 'warn').map(a => `${ICO[a.l]} ${plain(a.t)}${a.d ? '. ' + plain(a.d) : ''}`), ...(L => L.length ? ['', 'نصائح:', ...L] : [])(advice(t, r).filter(a => a.l === 'tip' && a.d).slice(0, 3).map(a => `💡 ${plain(a.t)}: ${plain(a.d)}`)), ...(t.src && t.src[0] === 'apx' ? ['', 'حساب تقريبي للتصميم الأولي.'] : []), '', 'ورشة المهندس'].map(x => x && '\u200f' + x).join('\n');
const openSaved = s => { store.set('d-' + s.tool, s.v); pend = { name: s.name, prj: s.prj || '', sid: s.id }; location.hash = 't-' + s.tool; };
const calcSaved = s => { const t = byId(s.tool); if (!t || !t.calc) return null; const d = C.defaults(t), v = { ...d }; t.fields.forEach(f => { if (f.k in s.v && !(f.t === 'list' && !Array.isArray(s.v[f.k]))) v[f.k] = s.v[f.k]; if (s.v[f.k + '~']) v[f.k + '~'] = s.v[f.k + '~']; }); return { t, v, r: C.run(t, v), s }; };

/* ---------- التقرير ---------- */
const kvs = L => `<div class="two">${L.join('')}</div>`;
const adSheet = (t, r, H) => { const L = advice(t, r); return L.length ? `<${H}>التفسير والتوصيات</${H}>${L.map(a => `<p class="adl">${ICO[a.l]} <b>${a.t}.</b> ${a.w} ${a.d}</p>`).join('')}` : ''; };
const sheetPart = (t, v, r, H) => `<${H}>المعطيات</${H}>${kvs(C.inputs(t, v).map(i => `<div class="kv"><span>${i[0]}</span><b style="white-space:normal${i[2] ? ';direction:rtl' : ''}">${esc(i[1])}</b></div>`))}${r.svg}
  <${H}>النتائج</${H}>${kvs(r.main.map(m => `<div class="kv"><span>${m[0]}</span><b${ar(m[1] + m[2])}>${m[1]} ${m[2]}</b></div>`))}${tableHtml(r.table)}${r.verdict ? `<p class="v ${r.verdict[0]}">${r.verdict[1]}</p>` : ''}${adSheet(t, r, H)}
  ${r.steps.length ? `<${H}>خطوات الحساب</${H}>${stepsHtml(r)}` : ''}${r.note ? `<p class="s">${r.note}</p>` : ''}${srcHtml(t)}`;
const foot = () => `<p class="s">النتائج للمساعدة في التصميم الأولي، ويراجعها مهندس مسؤول قبل التنفيذ. </p><p class="s">ورشة المهندس ${esc(info.vn)}</p>`;
const sheet = (back, title, prj, body, after, txt) => {
  const P = store.get('prof', {}), file = () => `${title} - ${$('rj').value.trim() || date()}`;
  view.innerHTML = `<div class="np">${head('📄 التقرير', back)}<div class="c"><div class="fg"><label class="f"><span>المشروع</span><input id="rj" value="${esc(prj || '')}" ${rtl}></label><label class="f"><span>إعداد</span><input id="re" value="${esc(P.name || '')}" ${rtl}></label></div></div><button class="go" id="pr" style="margin-bottom:12px">🖨️ طباعة أو حفظ PDF</button>${txt ? '<button class="go alt" id="shs" style="margin:0 0 12px">📤 إرسال كرسالة</button>' : ''}</div>
  <article class="sheet"><h1>${esc(title)}</h1><div class="meta"><span>المشروع: <b id="oj"></b></span><span>إعداد: <b id="oe"></b></span>${P.org ? `<span>الجهة: <b>${esc(P.org)}</b></span>` : ''}<span>التاريخ: <b>${dateY()}</b></span></div>${body}${txt ? `<p class="s">أُعدّت بتطبيق ورشة المهندس ${esc(info.vn)}</p>` : foot()}</article>`; if (txt) $('shs').onclick = () => share(txt($('rj').value.trim(), $('re').value.trim()));
  const sync = () => { $('oj').textContent = $('rj').value || '—'; $('oe').textContent = $('re').value || '—'; if (after) after($('rj').value); }; sync(); $('rj').oninput = $('re').oninput = sync;
  $('pr').onclick = async () => { await Promise.all([...view.querySelectorAll('.sheet img')].map(i => i.decode().catch(() => {}))); use('pdf'); if (N) N.print(file()); else if (window.top !== window) toast('الطباعة غير متاحة في هذه المعاينة. استخدم النسخة غير المتصلة أو التطبيق.'); else { const o = document.title; document.title = file(); window.print(); document.title = o; } };
};
const report = () => { if (!cur || !cur.r || !cur.r.main) { location.hash = 'home'; return; } const c = cur; sheet('#t-' + c.t.id, c.t.name, c.prj, sheetPart(c.t, c.v, c.r, 'h2'), x => { c.prj = x; }); };
const order = () => { const o = cur && cur.r && cur.r.main && C.order(cur.t, cur.r); if (!o) { location.hash = 'home'; return; } use('order'); const c = cur;
  sheet('#t-' + c.t.id, 'طلب عرض سعر: ' + o.title, c.prj, `<p style="margin-top:14px">نرجو تزويدنا بعرض سعر حسب المواصفات التالية:</p><h2>المواصفات</h2>${kvs(o.rows.map(r => `<div class="kv"><span>${r[0]}</span><b style="white-space:normal${/[\u0600-\u06ff]/.test(r[1]) ? ';direction:rtl' : ''}">${esc(r[1])}</b></div>`))}<h2>يرجى أن يتضمن العرض</h2><ul>${o.ask.map(a => `<li>${a}</li>`).join('')}</ul>`, x => { c.prj = x; },
    (prj, by) => [`🛒 *طلب عرض سعر: ${o.title}*`, ...(prj ? [`المشروع: ${prj}`] : []), '', 'نرجو تزويدنا بعرض سعر حسب المواصفات التالية:', ...o.rows.map(r => `• ${r[0]}: ${r[1]}`), '', 'يرجى أن يتضمن العرض:', ...o.ask.map(a => '• ' + a), ...(by ? ['', by] : [])].map(x => x && '\u200f' + x).join('\n')); };
const stOf = s => { const x = calcSaved(s); return x ? C.state(x.t, x.r) : 'ok'; }, worst = L => L.includes('bad') ? 'bad' : L.includes('warn') ? 'warn' : 'ok', STN = { ok: 'سليم', warn: 'فيه تنبيه', bad: 'فيه مشكلة' }, dot = k => `<i class="dot ${k}" title="${STN[k]}"></i>`;
const enc = n => encodeURIComponent(n), prjOf = n => projects().find(p => p.n === n);
const prjReport = n => {
  const p = prjOf(n); if (!p) { location.hash = 'saved'; return; } const L = p.L.map(calcSaved).filter(Boolean), good = L.filter(x => x.r.main), skip = L.length - good.length;
  sheet('#p-' + enc(n), 'تقرير المشروع', n, `${good.length ? '<h2>الخلاصة</h2>' : ''}<table class="tb sm" ${good.length ? '' : 'hidden'}><thead><tr><th>#</th><th>الحساب</th><th>النتيجة</th><th>الحالة</th></tr></thead><tbody>${good.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.s.name)}${x.s.name !== x.t.name ? `<br><small>${x.t.name}</small>` : ''}</td><td>${x.r.main.filter(m => (m[3] || '').startsWith('big')).slice(0, 3).map(m => `${m[0]}: ${val(m)}`).join('<br>')}</td><td>${{ ok: '🟢', warn: '🟡', bad: '🔴' }[C.state(x.t, x.r)]} ${STN[C.state(x.t, x.r)]}</td></tr>`).join('')}</tbody></table>${(L => L.length ? `<h2>تنبيهات المشروع</h2>${L.join('')}` : good.length ? '<p class="v ok">لا تنبيهات على أي حساب.</p>' : '')(good.flatMap(x => { const A = advice(x.t, x.r).filter(a => a.l === 'bad' || a.l === 'warn').map(a => `<p class="adl">${ICO[a.l]} <b>${esc(x.s.name)}:</b> ${a.t}. ${a.d}</p>`); return A.length || C.state(x.t, x.r) === 'ok' || !x.r.verdict ? A : [`<p class="adl">${ICO[C.state(x.t, x.r)]} <b>${esc(x.s.name)}:</b> ${x.r.verdict[1]}</p>`]; }))}${skip ? `<p class="v warn">${n1(skip, 'حساب', 'حسابان', 'حسابات').replace('واحدة', 'واحد')} لم يظهر في التقرير لأن أرقامه غير مكتملة.</p>` : ''}${p.F.length ? `<h2>نماذج الاستلام</h2><table class="tb sm"><tbody>${p.F.map(f => `<tr><td>${{ ok: '🟢', warn: '🟡', bad: '🔴' }[Site.state(f)]}</td><td>${Site.name(f)}${f.loc ? `<br><small>${esc(f.loc)}</small>` : ''}</td><td>${Site.label(f)}</td><td>${date(f.id)}</td></tr>`).join('')}</tbody></table>` : ''}` + good.map((x, i) => `<section class="part"><h2 class="ph">${i + 1}. ${esc(x.s.name)}</h2>${sheetPart(x.t, x.v, x.r, 'h3')}</section>`).join(''));
};
const prjView = n => {
  const p = prjOf(n); if (!p) { location.hash = 'saved'; return; } lastPrj = n;
  view.innerHTML = head('📁 ' + esc(n), '#saved') + `<div class="btns"><a class="go" href="#pr-${enc(n)}">📄 تقرير واحد للمشروع</a><button class="b" id="ps">📤 مشاركة الخلاصة</button><button class="b" id="pn2">✏️ تغيير الاسم</button></div><div id="pl">${p.F.length ? `<div class="c"><h2>✅ نماذج الاستلام</h2>${p.F.map(Site.card).join('')}</div>` : ''}<div id="ls">${p.L.map(savedCard).join('')}</div></div><a class="go alt" href="#home">＋ أضف حساباً آخر</a><p class="s" style="margin-top:8px">احسب ثم اضغط حفظ، وسيكون هذا المشروع مختاراً تلقائياً.</p>`;
  $('ls').onclick = savedClick(() => prjView(n));
  $('ps').onclick = () => share([`📁 *${n}*`, ...p.L.flatMap(s => ['', `${(byId(s.tool) || {}).icon || ''} ${s.name}`, ...s.sum.map(x => '• ' + plain(x))]), ...(p.F.length ? ['', '✅ نماذج الاستلام:', ...p.F.map(f => `• ${Site.name(f)}${f.loc ? ` (${f.loc})` : ''}: ${Site.label(f)}`)] : []), '', 'ورشة المهندس'].map(x => x && '\u200f' + x).join('\n'));
  $('pn2').onclick = () => dialog('✏️ اسم المشروع', `<label class="f"><input id="nn" maxlength="80" value="${esc(n)}" ${rtl}></label>`, [['حفظ', () => { const x = $('nn').value.trim(); if (!x) { toast('اكتب اسماً.'); return false; } setSaved(saved().map(s => s.prj === n ? { ...s, prj: x } : s)); Site.setAll(forms().map(f => { if (f.prj === n) f.prj = x; return f; })); Site.forget(); lastPrj = x; location.replace('#p-' + enc(x)); }, 'go'], ['إلغاء']]);
};

/* ---------- المحاكيات ---------- */
const simView = S => {
  const id = S.id, isM = id === 'micro', K = 'sim-' + id, o = Object.assign({ mode: 'practice', level: 'mid', res: '0.05', zoom: 1, pan: 0 }, store.get(K, {})), st = () => store.get('st-' + id, { n: 0, ok: 0, streak: 0, best: 0, exam: 0 });
  let q = null, r = isM ? 7.28 : 24.35, done = false, aid = false, ex = null, tm = null, msg = '';
  const res = () => isM ? .01 : +(o.mode === 'explore' ? o.res : o.level === 'easy' ? '0.1' : o.level === 'hard' ? '0.02' : '0.05'), rs = () => isM ? '0.01' : String(res());
  const val = () => o.mode === 'explore' ? r : q.v + q.e;
  const next = () => { q = M.pick(id, ex ? (ex.i % 2 ? 'hard' : 'mid') : o.level, res()); done = false; aid = false; msg = ''; o.pan = 0; };
  const scr = () => { const x = Math.max(0, val()), p = { zoom: o.zoom, pan: o.pan, aid: aid || o.mode === 'explore' }; $('scr').innerHTML = isM ? M.micro(x, p) : M.vernier(x, rs(), p); $('tool').innerHTML = isM ? M.microTool(Math.min(25, x)) : M.vernierTool(x); if (o.mode === 'explore') $('sum').innerHTML = sum(x, 0); };
  const sum = (x, e) => S.split(x, res()).map(([v, c], i) => `${i ? '<span>+</span>' : ''}<span class="${c}">${M.fx(v, res())}</span>`).join('') + (e ? `<span>${e > 0 ? '−' : '+'}</span><span class="a4">${M.fx(Math.abs(e), res())}</span>` : '') + `<span>= ${M.fx(x - e, res())} mm</span>`;
  const draw = () => {
    const s = st(), seg = (k, L) => `<div class="seg">${L.map(([v, l]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${l}</button>`).join('')}</div>`;
    view.innerHTML = head(S.icon + ' ' + S.name, '#c-' + catOf(S.id).id) + (ex ? `<div class="c"><div class="kv"><span>السؤال ${ex.i + 1} من 10</span><b id="tm"></b></div></div>` : seg('mode', [['practice', '🎯 تدريب'], ['explore', '✋ استكشاف']]) + (o.mode === 'practice' ? seg('level', isM ? [['easy', 'سهل'], ['mid', 'متوسط'], ['hard', 'خطأ صفري']] : [['easy', 'دقة 0.1'], ['mid', 'دقة 0.05'], ['hard', '0.02 وخطأ صفري']]) : isM ? '' : seg('res', [['0.1', '0.1'], ['0.05', '0.05'], ['0.02', '0.02']]))) +
      `<div class="c"><div class="scr" id="scr"></div>${!isM && o.zoom > 1 ? '<label class="f" style="margin-top:8px"><span>حرّك العدسة على الورنية</span><input type="range" id="pan" min="0" max="100" style="padding:0;direction:rtl"></label>' : ''}<div id="tool" style="margin-top:8px"></div><div class="row" style="margin-top:8px"><button class="b" id="zm">${o.zoom > 1 ? '🔎 تصغير' : '🔎 تكبير'}</button>${o.mode === 'practice' && !ex ? `<button class="b" id="aid" aria-pressed="${aid}">🎨 ${aid ? 'إخفاء الألوان' : 'لوّن الخطوط'}</button>` : ''}</div></div>` +
      (o.mode === 'explore' ? `<div class="c"><div class="sum" id="sum"></div><div class="pad">${[-1, -res(), res(), 1].map(d => `<button data-d="${d}">${d > 0 ? '+' : '−'}${M.fx(Math.abs(d), res())}</button>`).join('')}</div><p class="s">اسحب التدريج بإصبعك، أو استخدم الأزرار للحركة الدقيقة.</p></div>`
        : `<div class="c">${q.e ? `<p class="v info">الخطأ الصفري لهذه الأداة: <bdi>${q.e > 0 ? '+' : '−'}${M.fx(Math.abs(q.e), res())} mm</bdi></p>` : ''}<label class="f"><span>كم القراءة${q.e ? ' بعد التصحيح' : ''}؟ <em>mm</em></span><input id="ans" inputmode="decimal" autocomplete="off" ${done ? 'disabled' : ''}></label>${msg}<div class="row" style="margin-top:10px">${done ? '<button class="go" id="nx">التالي</button>' : '<button class="go" id="ck" style="flex:2">تحقق</button>' + (ex ? '' : '<button class="b" id="sh">أظهر الجواب</button>')}</div></div>`) +
      (ex ? '<button class="b w" id="qt">إنهاء الاختبار</button>' : `<div class="c"><h2>📊 إحصائياتك</h2><div class="kv"><span>قراءات</span><b>${s.n}</b></div><div class="kv"><span>الصحيحة</span><b>${s.n ? Math.round(s.ok / s.n * 100) + '%' : '—'}</b></div><div class="kv"><span>متتالية الآن / الأفضل</span><b>${s.streak} / ${s.best}</b></div><div class="kv"><span>أفضل اختبار</span><b>${s.exam ? s.exam + ' / 10' : '—'}</b></div><button class="go alt" id="xm">⏱️ اختبار: 10 قراءات في 4 دقائق</button></div><div class="c"><h2>📖 كيف تقرأ؟</h2>${S.how(rs()).map(h => `<div class="st"><b style="color:inherit;font-weight:700">${h[0]}</b>${h[1]}</div>`).join('')}</div>`);
    if (ex) tick(); scr(); bind();
  };
  const tick = () => { const e = $('tm'); if (!ex || !e) return; const s = Math.max(0, Math.ceil((ex.end - Date.now()) / 1000)); e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) finish(); };
  const finish = () => { const k = ex.ok, n = ex.i; clearInterval(tm); ex = null; const s = st(); s.exam = Math.max(s.exam, k); store.set('st-' + id, s); next(); draw(); dialog('⏱️ نتيجة الاختبار', `<p>أجبت ${k} صحيحة من 10${n < 10 ? `، ووصلت إلى السؤال ${Math.min(10, n + 1)}` : ''}.\n${k >= 9 ? 'ممتاز، قراءتك جاهزة للعمل.' : k >= 7 ? 'جيد. راجع أخطاء الخطأ الصفري.' : 'تدرّب أكثر على المستوى المتوسط ثم أعد الاختبار.'}</p>`, [['حسناً', null, 'go']]); };
  const answer = () => {
    const a = C.num($('ans').value); if (isNaN(a)) { toast('اكتب القراءة أولاً.'); return; } const why = M.diagnose(id, a, q, res()), s = st(), ok = !why; s.n++; if (ok) { s.ok++; s.streak++; s.best = Math.max(s.best, s.streak); } else s.streak = 0; store.set('st-' + id, s); vib(ok ? 20 : 60);
    if (ex) { if (ok) ex.ok++; ex.i++; if (ex.i >= 10) { finish(); return; } next(); draw(); $('ans').focus(); return; }
    done = true; aid = true; msg = `<p class="v ${ok ? 'ok' : 'bad'}" style="margin-top:10px">${ok ? '✅ صحيح.' : '❌ كتبت <bdi>' + C.fmt(a, 6) + '</bdi>. ' + why}</p><div class="sum">${sum(q.v + q.e, q.e)}</div>`; draw();
  };
  const bind = () => {
    view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { o[b.dataset.k] = b.dataset.v; store.set(K, o); if (o.mode === 'explore') r = M.rd(r, res()); else next(); draw(); });
    const c = (i, f) => { const e = $(i); if (e) e.onclick = f; };
    c('zm', () => { o.zoom = o.zoom > 1 ? 1 : isM ? 1.5 : 2.2; o.pan = 0; const a = $('ans') && $('ans').value; draw(); if (a && $('ans')) $('ans').value = a; }); c('aid', () => { const a = $('ans').value; aid = !aid; draw(); $('ans').value = a; });
    c('ck', answer); c('nx', () => { next(); draw(); }); c('sh', () => { done = true; aid = true; msg = `<div class="sum">${sum(q.v + q.e, q.e)}</div>`; draw(); });
    c('xm', () => { ex = { i: 0, ok: 0, end: Date.now() + 240000 }; o.mode = 'practice'; if (!isM) o.level = 'mid'; next(); draw(); tm = setInterval(tick, 500); use('exam_' + id); window.scrollTo(0, 0); }); c('qt', () => { clearInterval(tm); ex = null; next(); draw(); });
    const a = $('ans'); if (a) a.onkeydown = e => { if (e.key === 'Enter' && !done) answer(); };
    const p = $('pan'); if (p) { p.value = o.pan * 100; p.oninput = () => { o.pan = p.value / 100; scr(); }; }
    view.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { r = Math.min(S.max, Math.max(0, +M.rd(r + +b.dataset.d, res()).toFixed(2))); vib(8); scr(); });
    const z = $('scr'); if (o.mode === 'explore') { let g = null; z.onpointerdown = e => { g = { x: e.clientX, y: e.clientY, r }; try { z.setPointerCapture(e.pointerId); } catch (x) {} }; z.onpointermove = e => { if (!g) return; const w = z.clientWidth / 360, k = isM ? (Math.abs(e.clientX - g.x) > Math.abs(e.clientY - g.y) ? (e.clientX - g.x) / w / (15 * o.zoom) : (e.clientY - g.y) / w / 64 / o.zoom / (2 * Math.PI) * .5) : (e.clientX - g.x) / w / (7.1 * o.zoom); const nr = Math.min(S.max, Math.max(0, +M.rd(g.r + k, res()).toFixed(2))); if (nr !== r) { r = nr; scr(); } }; z.onpointerup = z.onpointercancel = () => { g = null; }; } else z.style.touchAction = 'pan-y';
  };
  leave = () => clearInterval(tm); next(); draw();
};

/* ---------- الصفحات ---------- */
const head = (t, back) => `<div class="top">${back ? `<a class="ib" href="${back}" aria-label="رجوع">→</a>` : ''}<h1>${t}</h1></div>`;
const toolLi = t => `<a class="li" href="#t-${t.id}"><span class="e">${window.Icons && Icons.has(t.id) ? Icons.svg(t.id) : t.icon}</span><div><b>${t.name}</b><span class="s">${t.desc}</span></div></a>`;
const norm = s => s.toLowerCase().replace(/[\u064b-\u0652\u2066-\u2069]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
// الاسم والشركة: بطاقة في الرئيسية حتى يُكتب الاسم، ثم التعديل من التحية في الأعلى
const pf = () => { const P = store.get('prof', {}), x = (i, l, v) => `<label class="f"><span>${l}</span><input id="${i}" maxlength="${i === 'pn' ? 40 : 60}" value="${esc(v || '')}" style="direction:rtl;text-align:start"></label>`; return `<div class="fg">${x('pn', 'اسمك', P.name)}${x('po', 'الشركة أو الجهة', P.org)}</div>${telBox(P.wa)}<p class="s">${NAME_NOTE}</p>`; };
// رقم الواتساب اختياري. يُقبل المحلي السوري أو الدولي، ويُحفظ بصيغة دولية
const telBox = v => `<label class="f full" style="margin-top:10px"><span>رقم واتساب (اختياري)</span><input id="pw" inputmode="tel" maxlength="20" value="${esc(v || '')}" placeholder="09xxxxxxxx"><small>ليتواصل معك صاحب التطبيق فقط. لا يظهر لأحد غيره، وتحذفه بمسحه من هنا.</small></label>`;
const telOf = s => { let v = String(s || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s().-]/g, ''); if (!v) return ''; if (/^00\d/.test(v)) v = '+' + v.slice(2); if (/^09\d{8}$/.test(v)) v = '+963' + v.slice(1); if (/^963\d{9}$/.test(v)) v = '+' + v; return /^\+[1-9]\d{7,14}$/.test(v) ? v : null; };
const telBad = () => { toast('الرقم غير مكتمل. اكتبه مثل 09xxxxxxxx أو مع رمز البلد، أو اتركه فارغاً.'); $('pw').focus(); return false; };
const saveProf = () => { store.set('prof', { ...store.get('prof', {}), name: $('pn').value.trim(), org: $('po').value.trim(), wa: telOf($('pw').value) || '' }); tellName(); hello(); if (window.Play) Play.syncName(1); };
const editProf = () => dialog('👤 اسمك وشركتك', '<p>يظهران على كل تقرير تصدّره، ويظهر اسمك وحده في ترتيب المتسابقين.</p>' + pf(), [['حفظ', () => { const was = store.get('prof', {}).name; if (!was && !$('pn').value.trim()) { toast('اكتب اسمك أولاً.'); $('pn').focus(); return false; } if (telOf($('pw').value) === null) return telBad(); saveProf(); if (!was) use('name_ok'); setTimeout(() => { if (!$('q') || !$('q').value) { if (/^#?(home)?$/.test(location.hash)) homeView(); } }, 0); toast('حُفظت بياناتك.'); }, 'go'], ['إلغاء']]);
const nameCard = () => store.get('prof', {}).name || Date.now() - store.get('nlater', 0) < 3 * 864e5 ? '' : `<div class="nc1" id="nc"><button id="ns">👷 <b>اكتب اسمك وشركتك</b> لتظهر في تقاريرك</button><button id="nl">لاحقاً</button></div>`;
const homeView = () => {
  const u = store.get('use', {}), top = tools.filter(t => enabled(t) && u[t.id] > 1).sort((a, b) => u[b.id] - u[a.id]).slice(0, 6), la = store.get('last', null), lt = la && byId(la.id);
  view.innerHTML = `<input id="q" placeholder="🔍 ابحث: مسنن، كابل، لا يبرّد…" autocomplete="off"><div id="ls"></div>`;
  const draw = () => {
    const q = norm($('q').value.trim()); if (q) { const hit = s => norm(s).includes(q), A = tools.filter(t => enabled(t) && hit(`${t.name} ${t.desc} ${t.kw || ''} ${t.id}`)); const X = (on('diag') ? Diag.list.filter(d => hit(`${d.n} ${d.kw || ''} ${d.g} عطل`)).map(d => ['fx-' + d.id, d.i, d.n, 'تشخيص عطل']) : []).concat(on('forms') ? Forms.list.filter(f => hit(`${f.n} ${f.d} نموذج فحص`)).map(f => ['forms', f.i, f.n, 'نموذج استلام']) : []).concat(on('quiz') ? [['quiz', '🏆', 'مسابقة المهندس', 'تحدي اليوم وتدريب'], ['qz-iv', '🎤', 'أسئلة المقابلات', 'لحام وتفتيش وأنابيب']].filter(x => hit(x[2] + ' ' + x[3])) : []), Y = Learn.find(q); $('ls').innerHTML = (A.length ? `<div class="c">${A.map(toolLi).join('')}</div>` : '') + (X.length ? `<div class="c"><h2>🏗️ في الموقع والتدريب</h2>${X.map(x => `<a class="li" href="#${x[0]}"><span class="e">${x[1]}</span><div><b>${x[2]}</b><span class="s">${x[3]}</span></div></a>`).join('')}</div>` : '') + (Y.length ? `<div class="c"><h2>🎓 القاموس والدروس</h2>${Y.map(x => `<a class="li" href="#${x[0]}"><span class="e">${x[1]}</span><div><b>${x[2]}</b><span class="s">${x[3]}</span></div></a>`).join('')}</div>` : '') || '<p class="s">لا يوجد شيء بهذا الاسم. جرّب كلمة أقصر.</p>'; return; }
    $('ls').innerHTML = (nameCard() || (window.RemindUI ? RemindUI.line() : '')) + (on('quiz') || on('road') || on('dict') ? `<h2 class="h3">🎓 تعلّم وتدرّب</h2><div class="edu">${on('quiz') ? Play.tile() : ''}${Learn.tile()}</div>` : '') + (window.Fy ? Fy.html() : '') + Play.board() + (lt && enabled(lt) ? `<a class="last" href="#t-${lt.id}"><b>⏱️ تابع: ${lt.name}</b><span>${esc(la.s || '')}</span></a>` : '') + (on('diag') || on('forms') ? `<div class="cats site">${on('diag') ? '<a href="#fix"><span>🩺</span><b>عندي عطل</b><small>أسئلة قصيرة تصل للسبب</small></a>' : ''}${on('forms') ? '<a href="#forms"><span>✅</span><b>استلام عمل</b><small>نماذج فحص وصور وتوقيع</small></a>' : ''}</div>` : '') + `<h2 class="h3">🧰 الأدوات</h2><div class="cats" id="cts">${CATS.map(c => { const n = c.t.map(byId).filter(enabled).length; return n ? `<a href="#c-${c.id}"><span>${c.i}</span><b>${c.n}</b><small>${c.d}</small><em>${n1(n, 'أداة', 'أداتان', 'أدوات')}</em></a>` : ''; }).join('')}</div>` + (top.length ? `<h2 class="h3">⭐ الأكثر استخداماً عندك</h2><div class="top4">${top.map(t => `<a href="#t-${t.id}">${t.icon} ${t.name}</a>`).join('')}</div>` : '') + (on('photos') ? '<a class="hero" href="#scene"><img src="img/hero.webp" width="800" height="353" alt="آلة ميكانيكية: محرك وعمود وكامة"><b>🧊 ادخل إلى الآلة 3D</b></a>' : '') + `<p class="by">تجهيز: <b>${NEWS.by}</b></p>`;
    if ($('nc')) { $('ns').onclick = editProf; $('nl').onclick = () => { store.set('nlater', Date.now()); $('nc').remove(); }; }
  }; draw(); $('q').oninput = draw; Play.look();
};
const catView = id => { const c = CATS.find(x => x.id === id); if (!c) { location.hash = 'home'; return; } const L = c.t.map(byId).filter(enabled); view.innerHTML = head(c.i + ' ' + c.n, '#home') + (L.length ? `<div class="c">${L.map(toolLi).join('')}</div>` : '<div class="c"><p>أدوات هذا القسم متوقفة مؤقتاً.</p></div>'); };
const savedCard = s => { const t = byId(s.tool); return t ? `<div class="c"><h2>${dot(stOf(s))}${t.icon} ${esc(s.name)}</h2><p class="s">${t.name}، ${date(s.id)}</p><p>${s.sum.map(x => esc(plain(x))).join('<br>')}</p><div class="row"><button class="go" data-o="${s.id}" style="flex:2">فتح</button><button class="b red" data-x="${s.id}">حذف</button></div></div>` : ''; };
const savedClick = again => e => { const o = e.target.closest('[data-o]'), x = e.target.closest('[data-x]'); if (o) openSaved(saved().find(i => i.id == o.dataset.o)); if (x) dialog('حذف الحساب؟', '<p>لا يمكن استرجاعه بعد الحذف.</p>', [['حذف', () => { setSaved(saved().filter(i => i.id != x.dataset.x)); again(); }, 'b red'], ['إلغاء']]); };
const savedView = () => {
  const L = saved(), P = projects(), one = L.filter(s => !s.prj);
  view.innerHTML = head('💾 المحفوظات') + (L.length || P.length ? `<input id="q" placeholder="🔍 ابحث بالاسم" style="margin-bottom:12px"><div id="ls"></div>` : '<div class="c"><p>لا توجد حسابات محفوظة بعد.</p><p class="s">افتح أي حاسبة واضغط «حفظ»، فترجع إليها من هنا مع كل أرقامها. وإذا كتبت اسم مشروع، تجتمع حساباته في تقرير واحد.</p><a class="go" href="#home">🧰 افتح الأدوات</a></div>');
  if (!L.length && !P.length) return; const draw = () => { const q = norm($('q').value.trim()), hit = s => norm(`${s.name} ${(byId(s.tool) || {}).name} ${s.prj || ''}`).includes(q); $('ls').innerHTML = (q ? L.filter(hit).map(savedCard).join('') : (P.length ? `<div class="c"><h2>📁 المشاريع</h2>${P.map(p => `<a class="li" href="#p-${enc(p.n)}"><span class="e">📁</span><div><b>${esc(p.n)}</b><span class="s">${dot(pst(p))}${STN[pst(p)]}، ${pcn(p)}، آخرها ${date(p.t)}</span></div></a>`).join('')}</div>` : '') + one.map(savedCard).join('')) || '<p class="s">لا نتائج بهذا الاسم.</p>'; };
  draw(); $('q').oninput = draw; $('ls').onclick = savedClick(savedView);
};
const news = () => (cfg.announcements || []).slice().sort((a, b) => b.ts - a.ts), unread = () => { const r = store.get('read', []); return news().filter(n => !r.includes(n.id)).length; };
const newsView = () => { const L = news(); view.innerHTML = head('🔔 الإعلانات', '#home') + (hasUpdate() ? `<div class="c"><h2>🔄 متوفر إصدار ${esc(cfg.latestName)}</h2><p class="s">نسختك الحالية ${esc(info.vn)}</p><p style="white-space:pre-line">${esc(cfg.whatsNew || '')}</p>${isAdm() && cfg.devNotes ? `<h2>🛠️ للمطوّر</h2><p class="s" style="white-space:pre-line">${esc(cfg.devNotes)}</p>` : ''}<button class="go" id="nu">تحديث الآن</button></div>` : '') + (L.map(n => `<div class="c"><h2>${esc(n.title)}</h2><p style="white-space:pre-line">${esc(n.body)}</p><p class="s">${date(n.ts)}</p>${/^https:\/\//.test(n.url || '') ? `<button class="b" data-u="${esc(n.url)}">فتح الرابط</button>` : ''}</div>`).join('') || (hasUpdate() ? '' : '<div class="c"><p>لا توجد إعلانات.</p></div>')); if ($('nu')) $('nu').onclick = update; store.set('read', L.map(n => n.id)); if (N) N.newsRead(JSON.stringify(L.map(n => n.id))); badge(); view.onclick = e => { const u = e.target.closest('[data-u]'); if (u) open(u.dataset.u); }; };
const NAME_NOTE = 'الاسم والشركة يظهران في تقاريرك، والاسم في ترتيب المتسابقين أيضاً. ويصل الاسم والرقم، إن كتبته، إلى مطوّر التطبيق مع نوع هاتفك. لمنع ذلك أوقف إرسال الإحصائيات من «المزيد».', CERT_NOTE = 'يظهر على الشهادة وفي ترتيب المتسابقين إن شاركت، ويصل أيضاً إلى مطوّر التطبيق مع نوع هاتفك. لمنع ذلك أوقف إرسال الإحصائيات من «المزيد» أولاً.', tellName = () => { const P = store.get('prof', {}); if (N && N.who) N.who((P.name || '').slice(0, 40)); if (N && N.tel) N.tel(P.wa || ''); };
const snap = () => ({ saved: store.get('saved', []), forms: forms(), quiz: store.get('quiz', null), rk: store.get('rk', null), road: store.get('road', null), rev: store.get('rev', null), prof: store.get('prof', {}), theme: store.get('theme', 'auto'), roadp: store.get('roadp', ''), lk: store.get('lk', []), taste: store.get('taste', {}), tour: store.get('tour', {}), vn: info.vn });
const backup = () => { if (!N) { toast('تعمل داخل تطبيق أندرويد.'); return; } toast('جارٍ الحفظ…'); const b = snap(); N.backup(JSON.stringify({ ...b, prof: { ...b.prof, wa: undefined } })); };
// يضم نسخة محفوظة إلى الموجود، ولا يحذف شيئاً. يعيد عدد الحسابات المضافة
const absorb = b => {
  const arr = x => Array.isArray(x) ? x : [], L = store.get('saved', []), ids = new Set(L.map(x => x.id)), add = arr(b.saved).filter(x => x && x.id && !ids.has(x.id)); store.set('saved', L.concat(add).sort((a, c) => c.id - a.id)); const F = forms(), fi = new Set(F.map(x => x.id)); Site.setAll(F.concat(arr(b.forms).filter(x => x && !fi.has(x.id) && Forms.byId(x.f))).sort((a, c) => c.id - a.id));
  Play.merge(b.quiz); Play.mergeRk(b.rk); Learn.merge(b.road, b.rev); if (b.prof && typeof b.prof === 'object' && !(store.get('prof', {}).name)) { store.set('prof', { ...b.prof, wa: telOf(b.prof.wa) || store.get('prof', {}).wa || '' }); tellName(); }
  if (/^(light|dark)$/.test(b.theme || '') && store.get('theme', 'auto') === 'auto') { store.set('theme', b.theme); theme(); } if (Road.SP[b.roadp] && !store.get('roadp', '')) store.set('roadp', b.roadp); if (arr(b.lk).length) store.set('lk', [...new Set(arr(b.lk).filter(x => typeof x === 'string').concat(store.get('lk', [])))].slice(-300)); if (b.taste && typeof b.taste === 'object' && !Array.isArray(b.taste) && !Object.keys(store.get('taste', {})).length) store.set('taste', b.taste); if (b.tour && typeof b.tour === 'object' && !Array.isArray(b.tour)) store.set('tour', { ...b.tour, ...store.get('tour', {}) });
  return add.length;
};
const moreView = () => {
  const P = store.get('prof', {}), th = store.get('theme', 'auto'), row = (i, e, t, s) => `<button class="li" id="${i}"><span class="e">${e}</span><div><b>${t}</b><span class="s">${s}</span></div></button>`;
  const ba = N ? N.batteryOk() : true, no = N ? N.notifOk() : true;
  view.innerHTML = head('☰ المزيد') + `<div class="c"><h2>🎨 المظهر</h2><div class="seg" style="margin:0">${[['auto', 'تلقائي'], ['light', '☀️ فاتح'], ['dark', '🌙 داكن']].map(([v, l]) => `<button data-th="${v}" aria-pressed="${th === v}">${l}</button>`).join('')}</div></div>
  <div class="c"><h2>📦 التطبيق</h2>${row('mw', '✨', 'ما الجديد', `تغييرات نسختك ${esc(info.vn)}`)}${on('tour') ? row('tr', '❓', 'أعد الشرح', 'فقاعات تشرح القوائم والأزرار') : ''}${N ? `<a class="li" href="#remind" id="mg"><span class="e">🔔</span><div><b>التذكير اليومي والإشعارات</b><span class="s">${ba && no ? store.get('rem', {}).on ? '✅ مفعّل ' + RemindUI.hm(RemindUI.rem()) : 'التذكير متوقف، والإشعارات جاهزة' : '⚠️ يحتاج خطوة منك حتى تصل الإشعارات'}</span></div></a>` : ''}</div>
  ${N && window.Auto ? Auto.card() : ''}
  <div class="c"><h2>🔒 الخصوصية</h2><p class="s">حساباتك على هاتفك، ومنها نسخة على السيرفر ما دام الحفظ التلقائي مفعّلاً. يعرف السيرفر هاتفك ببصمة مشفّرة، لا برقمه الأصلي. يرسل التطبيق فقط نوع الجهاز والإصدار وهل الجهاز مروّت وآخر وقت فتحت فيه التطبيق وعدد مرات فتح كل أداة وتقارير الأعطال، واسمك إن كتبته في الصفحة الرئيسية. أوقف الإحصائيات فلا يُرسل شيء منها. ترتيب المتسابقين منفصل: يدخله من يكمل تحدي اليوم، ويخرج منه متى شاء.</p>${N ? `<label class="kv" style="min-height:44px"><span style="color:inherit">إرسال الإحصائيات</span><input type="checkbox" id="tl" style="width:24px;height:24px" ${store.get('tele', true) ? 'checked' : ''}></label>` : ''}</div>
  <div class="c"><h2>ℹ️ عن التطبيق</h2><p>ورشة المهندس، أدوات تصميم ميكانيكي بالعربي تعمل بدون إنترنت.</p><p>👷 تجهيز: <b>${NEWS.by}</b></p><p class="s">🖼️ الصور الواقعية في الرئيسية والدروس وخامات المجسمات مولّدة بالذكاء الاصطناعي للتوضيح، وجهّزها م. فراس الموسى. الرسوم الملوّنة والمجسمات من التطبيق نفسه.</p><p class="s">نتائج الحاسبات للمساعدة في التصميم الأولي، ولا تغني عن المعيار الأصلي ومراجعة مهندس مسؤول.</p><p class="s">أداء المشهد: ${esc(api.perf || 'افتح «الآلة 3D» بضع ثوانٍ لقياسه')}</p><p class="s">الإصدار ${esc(info.vn)}</p>${N && N.isAdmin() ? '<button class="go alt" id="ad">🛠️ لوحة الأدمن</button><button class="b w" id="ao" style="margin-top:8px">الخروج من وضع المطوّر</button>' : ''}</div>`;
  view.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { store.set('theme', b.dataset.th); theme(); moreView(); });
  const c = (i, f) => { const e = $(i); if (e) e.onclick = f; };
  c('mw', whatsNew); c('tr', () => { Tour.reset(); location.hash = 'home'; });
  c('bk', backup); if (window.Auto) Auto.wire();
  c('br', () => dialog('☁️ استرجاع نسخة', '<p>تُضاف الحسابات المسترجعة إلى الموجودة عندك.</p><label class="f"><span>الرمز</span><input id="rc" autocapitalize="characters"></label>', [['استرجاع', () => { const k = $('rc').value.trim().toUpperCase(); if (k.length < 8) { toast('الرمز غير مكتمل.'); return false; } N.restore(k); }, 'go'], ['إلغاء']]));
  const tl = $('tl'); if (tl) tl.onchange = () => { store.set('tele', tl.checked); N.telemetry(tl.checked); };
  c('ad', () => { location.hash = 'admin'; }); c('ao', () => { N.admin(''); hello(); moreView(); });
};

/* ---------- التحديث والتحكم عن بعد ---------- */
const askAdmin = msg => { if (!N) { toast('لوحة التحكم تعمل داخل تطبيق أندرويد.'); return; } if (isAdm() && !msg) { location.hash = 'admin'; return; } dialog('🔐 لوحة التحكم', `${msg ? `<p class="v bad">${msg}</p>` : ''}<label class="f"><span>كلمة السر</span><input id="ak" type="password" autocomplete="off"></label>`, [['دخول', () => { const k = $('ak').value.trim(); if (!k) return false; N.admin(k); toast('جارٍ التحقق…'); }, 'go'], ['إلغاء']]); $('ak').onkeydown = e => { if (e.key === 'Enter') $('dlg').querySelector('.go').click(); }; };
const isAdm = () => !!(N && N.isAdmin());
const whatsNew = () => dialog('✨ الجديد في ' + esc(info.vn), `<p>${esc(NEWS.user)}</p>${isAdm() ? `<h2>🛠️ للمطوّر</h2><p class="s">${esc(NEWS.dev)}</p>` : ''}`, [['حسناً', null, 'go']]);
// شاشة الترحيب: مرة واحدة، ولا شيء فيها إجباري
const welcome = () => {
  if (!on('welcome') || store.get('wel', 0)) return false; const P = store.get('prof', {}), SP = Object.entries(Road.SP); let sp = store.get('roadp', '');
  const end = how => { store.set('wel', 1); use('wel_' + how); if (sp) { store.set('roadp', sp); if (window.Fy) Fy.spec(sp); } setTimeout(() => { hello(); if (/^#?(home)?$/.test(location.hash)) homeView(); if (window.Tour) Tour.check('home'); }, 0); };
  dialog('👋 أهلاً بك في ورشة المهندس', `<img class="wic" src="${window.AppIcon}" alt="" width="72" height="72"><p>ثلاثة أسئلة لنعرض عليك ما يناسبك. كلها اختيارية.</p><label class="f full"><span>اسمك</span><input id="pn" maxlength="40" value="${esc(P.name || '')}" ${rtl}><small>يظهر في تقاريرك وفي ترتيب المتسابقين.</small></label><p class="wq">ما اختصاصك؟</p><div class="chips wsp">${SP.map(([k, x]) => `<button type="button" data-ws="${k}" aria-pressed="${sp === k}">${x[0]} ${x[1]}</button>`).join('')}<button type="button" data-ws="" aria-pressed="${!sp}">🎓 طالب أو عام</button></div>${telBox(P.wa)}<p class="s">يصل الاسم والرقم إلى مطوّر التطبيق مع نوع هاتفك. تعدّلهما أو تحذفهما بالضغط على اسمك أعلى الشاشة. تُحفظ بياناتك تلقائياً لتعود إن أعدت التثبيت، وتوقف ذلك من «المزيد».</p>`,
    [['ابدأ', () => { const w = telOf($('pw').value); if (w === null) return telBad(); const n = $('pn').value.trim(); store.set('prof', { ...P, name: n, wa: w }); tellName(); if (window.Play) Play.syncName(); if (n && !P.name) use('name_ok'); if (w && w !== P.wa) use('tel_ok'); end('ok'); }, 'go'], ['تخطّي', () => end('skip')]], true);
  $('dlg').addEventListener('click', e => { const b = e.target.closest('[data-ws]'); if (!b) return; sp = b.dataset.ws; $('dlg').querySelectorAll('[data-ws]').forEach(x => x.setAttribute('aria-pressed', x === b)); }); return true;
};
const hello = () => { const n = (store.get('prof', {}).name || '').trim(); $('hi').textContent = n ? `مرحباً ${n} 👋 ✏️` : 'مرحباً بك 👋'; $('hi').onclick = editProf; $('hi').setAttribute('aria-label', n ? `مرحباً ${n}. اضغط لتعديل اسمك وشركتك` : 'اكتب اسمك'); $('role').textContent = isAdm() ? '🛠️ مطوّر' : '👤 مستخدم'; };
const check = () => { if (hasUpdate()) { update(); return; } if (!N) { toast('التحديث يعمل داخل تطبيق أندرويد.'); return; } $('sync').classList.add('busy'); N.refresh(true); };
const ago = t => { if (!t) return 'لم تتم بعد'; const m = Math.round((Date.now() - t) / 6e4), u = (n, a, b, c, d) => 'قبل ' + (n < 2 ? a : n === 2 ? b : `${n} ${n < 11 ? c : d}`); return m < 2 ? 'الآن' : m < 60 ? u(m, '', 'دقيقتين', 'دقائق', 'دقيقة') : m < 1410 ? u(Math.round(m / 60), 'ساعة', 'ساعتين', 'ساعات', 'ساعة') : u(Math.round(m / 1440), 'يوم', 'يومين', 'أيام', 'يوماً'); };
const hasUpdate = () => N && info.vc < (cfg.latestVersion || 0), must = () => N && info.vc < (cfg.minVersion || 0);
const badge = () => { const n = unread() + (hasUpdate() ? 1 : 0), b = $('unread'); b.hidden = !n; b.textContent = n; };
const update = () => { if (N) N.update(); };
const apply = () => {
  badge(); hello(); $('updot').hidden = !hasUpdate(); $('sync').classList.toggle('on', !!hasUpdate()); const u = $('up'), hid = store.get('later', {}), showUp = hasUpdate() && !must() && !(hid.v === cfg.latestVersion && Date.now() - hid.t < 864e5);
  u.hidden = !showUp; if (showUp) { u.innerHTML = `<span>نسختك ${esc(info.vn)}، متوفر ${esc(cfg.latestName)}</span><button id="ug">تحديث</button><button class="n" id="ul">لاحقاً</button>`; $('ug').onclick = update; $('ul').onclick = () => { store.set('later', { v: cfg.latestVersion, t: Date.now() }); apply(); }; } if (window.Scene) Scene.size();
  const d = $('dlg'); if (must() && !(d && d.dataset.up)) { dialog('🔄 يلزم تحديث التطبيق', `<p>نسختك ${esc(info.vn)} لم تعد مدعومة. التحديث يأخذ دقيقة، وحساباتك المحفوظة تبقى كما هي.</p><p class="s">${esc(cfg.whatsNew || '')}</p>`, [['تحديث الآن', () => { update(); return false; }, 'go']], true); $('dlg').dataset.up = 1; }
};
const onNative = (type, data) => {
  if (type === 'config') { try { cfg = JSON.parse(data) || {}; } catch (e) { return; } apply(); Play.sync(); if (window.Auto) Auto.tick(); if (location.hash === '#more') moreView(); }
  else if (type === 'cfgAt') { info.cfgAt = +data; }
  else if (type === 'fixmsg') dialog('🔧 بخصوص العطل السابق', `<p>${esc(data)}</p>`, [['حسناً', null, 'go']]);
  else if (type === 'checked') { $('sync').classList.remove('busy'); if (window.Admin && Admin.hush()) return; if (location.hash === '#more') moreView(); toast(data === 'ok' ? (hasUpdate() ? `متوفر إصدار ${cfg.latestName}.` : `نسختك ${info.vn} هي الأحدث.`) : 'تعذّر الاتصال. تأكد من الإنترنت.'); }
  else if (type === 'dl') { const p = +data; if (!$('pg')) { dialog('🔄 جارٍ التنزيل', '<progress id="pg" max="100"></progress><p id="pp" class="s"></p>', [], true); $('dlg').dataset.up = 1; } $('pg').value = p; $('pp').textContent = p + '%'; }
  else if (type === 'dlend') { close(); apply(); }
  else if (type === 'dlfail') { close(); dialog('تعذّر التحديث', `<p>${esc(data)}</p>`, [['إعادة المحاولة', update, 'go'], ['التنزيل من المتصفح', () => N.openApk()], ['إغلاق', () => setTimeout(apply, 0)]]); }
  else if (type === 'backup') { if (!data) toast('تعذّر الحفظ. تأكد من الإنترنت.'); else dialog('☁️ حُفظت النسخة', `<p>احتفظ بهذا الرمز، فهو الطريقة الوحيدة لاسترجاعها على هاتف آخر:</p><div class="sum">${esc(data)}</div>`, [['نسخ الرمز', () => { N.copy(data); toast('نُسخ.'); }, 'go'], ['إغلاق']]); }
  else if (type === 'restore') { if (!data) { toast('لم نجد نسخة بهذا الرمز، أو لا يوجد إنترنت.'); return; } try { const n = absorb(JSON.parse(data)); hello(); toast(n ? `عادت حساباتك (${n}) مع نقاطك ودروسك.` : 'استُرجعت نقاطك ودروسك.'); route(); } catch (e) { toast('النسخة غير صالحة.'); } }
  else if (type === 'auto') Auto.got(data); else if (type === 'autoput') Auto.saved(data === 'ok'); else if (type === 'autodel') Auto.deleted(data === 'ok');
  else if (type === 'admin') { hello(); if (data === 'ok') { toast('أهلاً بك في لوحة التحكم.'); if (location.hash === '#admin') route(); else location.hash = 'admin'; } else askAdmin(data === 'net' ? 'لا يوجد اتصال بالسيرفر. تأكد من الإنترنت.' : 'كلمة السر خاطئة.'); }
  else if (type === 'api') Admin.reply(data);
  else if (type === 'rank') Play.rankIn(data);
  else if (type === 'report') Play.reported(data);
  else if (type === 'night') { info.night = data === '1'; theme(); }
  else if (type === 'photo') { Site.takeShots(); if (data) toast(data); }
  else if (type === 'toast') toast(data);
  else if (type === 'ntap') RemindUI.tap(data);
  else if (type === 'resume') { if (location.hash === '#more') moreView(); else if (location.hash === '#remind') RemindUI.page(); }
};

/* ---------- التنقل ---------- */
const bare = b => { const c = document.documentElement.classList; if (c.contains('bare') === b) return; c.toggle('bare', b); $('bare').innerHTML = b ? '<span>📖</span>إظهار' : '<span>👁️</span>إخفاء'; $('bare').setAttribute('aria-pressed', b); if (window.Scene) Scene.size(); };
let leave = null, pos = {}, prev = null;
const dec = s => { try { return decodeURIComponent(s); } catch (e) { return s; } };
const route = () => {
  const h = (location.hash || '#home').slice(1), home = h === 'home' || h === ''; if (leave) { leave(); leave = null; } const d = $('dlg'); if (d && !d.dataset.lock) close();
  if (prev !== null) pos[prev] = window.scrollY; view.onclick = null;
  const sc = h === 'scene'; if (!sc) bare(false); $('front').hidden = !home; $('mach').hidden = !sc; view.hidden = sc; document.documentElement.classList.toggle('mach', sc);
  if (sc && !window.Scene) { try { SceneStart(); } catch (e) { window.Scene = { show() {}, hide() {}, size() {} }; if (N) N.jsError('scene ' + e.message); } } if (window.Scene) sc ? Scene.show() : Scene.hide();
  if (h === 'tools') { location.replace('#home'); return; } if (home) homeView(); else if (sc) { /* المشهد يرسم نفسه */ } else if (h === 'dict' || h === 'road' || /^[dl]-/.test(h)) Learn.route(h); else if (h === 'remind') RemindUI.page(); else if (h === 'order') order(); else if (h === 'fix') Site.fixList(); else if (h.startsWith('fx-')) Site.fixRun(h.slice(3)); else if (h === 'forms') Site.formsView(); else if (h.startsWith('fm-')) { Site.formEdit(h.slice(3)); leave = () => { if (Site.leave) Site.leave(); }; } else if (h.startsWith('fr-')) Site.formReport(h.slice(3)); else if (h === 'quiz' || h.startsWith('qz-')) Play.route(h); else if (h.startsWith('c-')) catView(h.slice(2)); else if (h === 'admin') { if (isAdm()) { view.innerHTML = ''; Admin.open(view); } else { location.hash = 'more'; askAdmin(); return; } } else if (h === 'saved') savedView(); else if (h === 'more') moreView(); else if (h === 'news') newsView(); else if (h === 'report') report(); else if (h.startsWith('p-')) prjView(dec(h.slice(2))); else if (h.startsWith('pr-')) prjReport(dec(h.slice(3)));
  else if (h.startsWith('t-')) { const t = byId(h.slice(2)); if (!t) { location.hash = 'home'; return; } if (!enabled(t)) view.innerHTML = head(t.icon + ' ' + t.name, '#c-' + catOf(t.id).id) + '<div class="c"><p>هذه الأداة متوقفة مؤقتاً للصيانة، وستعود قريباً.</p></div>'; else { if (prev !== 'report' && prev !== 'order') use(t.id); t.calc ? calcView(t) : t.page ? t.page() : simView(t); } }
  const tab = sc ? 'scene' : h === 'saved' || h === 'more' ? h : /^pr?-/.test(h) ? 'saved' : h === 'admin' || h === 'remind' ? 'more' : 'home'; document.querySelectorAll('#tabs a').forEach(a => { a.hash === '#' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  window.scrollTo({ top: home || sc || h === 'saved' || h.startsWith('c-') ? pos[h] || 0 : h.startsWith('fm-') && prev && prev !== 'forms' ? pos[h] || 0 : 0, behavior: 'auto' }); prev = home ? 'home' : h; if (window.Tour) Tour.check(prev);
};
// يعيد true إذا عالجت الصفحة زر الرجوع
const back = () => { if (Tour.back()) return true; const d = $('dlg'); if (d) { if (!d.dataset.lock) close(); return true; } const h = location.hash.slice(1); if (!h || h === 'home') return false; if (document.documentElement.classList.contains('bare')) { bare(false); return true; } location.hash = (h === 'report' || h === 'order') && cur ? 't-' + cur.t.id : h.startsWith('t-') ? (cur && cur.t.id === h.slice(2) && cur.ret) || 'c-' + catOf(h.slice(2)).id : h.startsWith('c-') ? 'home' : h.startsWith('qz-') ? 'quiz' : h.startsWith('l-') ? 'road' : h.startsWith('fx-') ? 'fix' : h.startsWith('fr-') ? 'fm-' + h.slice(3) : h.startsWith('fm-') ? 'forms' : h.startsWith('pr-') ? 'p-' + h.slice(3) : h.startsWith('p-') ? 'saved' : h === 'admin' || h === 'remind' ? 'more' : 'home'; return true; };
window.addEventListener('error', e => { if (N) try { N.jsError(`${e.message} @ ${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}\n${e.error && e.error.stack || ''}`); } catch (x) {} });
let maxH = 0; const kb = () => { maxH = innerWidth !== kb.w ? innerHeight : Math.max(maxH, innerHeight); kb.w = innerWidth; document.documentElement.classList.toggle('kb', innerHeight < maxH * .75); }; addEventListener('resize', kb); // لوحة المفاتيح مفتوحة
const start = () => { kb(); unlose(); $('date').textContent = date(); if (N) { try { info = JSON.parse(N.info()); cfg = JSON.parse(N.config() || '{}'); } catch (e) {} N.telemetry(store.get('tele', true)); tellName(); if (window.Play) Play.syncName(); } theme(); $('sync').onclick = check; { let k = 0, w; $('ttl').onclick = () => { clearTimeout(w); w = setTimeout(() => { k = 0; }, 1500); if (++k >= 5) { k = 0; askAdmin(); } }; }
  $('bare').onclick = () => bare(!document.documentElement.classList.contains('bare')); if (window.View3D) View3D.onFail = () => { if (cur && $('pic')) { store.set('v3', false); recalc(); } }; window.addEventListener('hashchange', route); route(); apply(); if (N) { const sv = store.get('seenV', 0); if (sv && sv < info.vc && !$('dlg')) whatsNew(); store.set('seenV', info.vc); N.refresh(false); } if (window.RemindUI) RemindUI.start(); const w = () => { if (!$('dlg') && welcome()) $('dlg').dataset.wel = 1; }; if (window.Auto) Auto.boot(w); else w(); };
const ui = { $, N, esc, store, view, dialog, toast, share, use, head: (...a) => head(...a), date, dateY, n1, byId, on, jump, sheet, kvs, projects, rtl, ICO, vib, norm, ago, telOf, nameNote: NAME_NOTE, certNote: CERT_NOTE, setName: v => { store.set('prof', { ...store.get('prof', {}), name: v }); tellName(); hello(); if (window.Play) Play.syncName(); }, lastPrj: () => lastPrj };
// فرق ساعة الهاتف عن السيرفر، من آخر اتصال. الأقل من 10 دقائق يُهمل
const skew = () => { const d = cfg.now && info.cfgAt ? cfg.now - info.cfgAt : 0; return Math.abs(d) > 6e5 ? d : 0; };
const api = { cfgAt: () => info.cfgAt, skew, backup, snap, absorb, more: () => { if (location.hash === '#more') moreView(); }, refresh: () => { hello(); route(); }, qoff: () => cfg.qoff || {}, link: () => cfg.link || '', share: () => cfg.share || 'https://warsha.eng-feras8585.workers.dev/q/', ui, cats: CATS, toolName: id => (byId(id) || {}).name || OLD[id], head, askAdmin, cardBtn, start, onNative, back, dialog, toast, perf: '' };
return api;
})();
window.App = App;
