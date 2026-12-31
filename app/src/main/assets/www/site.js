// شاشات الموقع: تشخيص الأعطال ونماذج الاستلام. المحتوى في diag.js و forms.js
const Site = (() => {
'use strict';
const U = App.ui, { $, N, esc, store, view, dialog, toast, share, use, head, date, dateY, n1, byId, on, jump, sheet, kvs, projects, rtl } = U;
const RLM = L => L.filter(x => x != null).map(x => x && '\u200f' + x).join('\n'), by = () => 'ورشة المهندس';

/* ========== تشخيص الأعطال ========== */
const li = (h, i, n, s) => `<a class="li" href="#${h}"><span class="e">${i}</span><div><b>${n}</b><span class="s">${s}</span></div></a>`;
const fixList = () => { view.innerHTML = head('🩺 تشخيص ' + Eng.x('faults', 'الأعطال'), '#home') + (on('diag') ? '<p class="s">اختر ما تراه، ثم أجب عن أسئلة قصيرة. إن لم تعرف الجواب فاضغط «لا أعرف».</p>' + Diag.groups.map(g => `<div class="c"><h2>${g}</h2>${Diag.list.filter(d => d.g === g).map(d => li('fx-' + d.id, d.i, d.n, `${d.c.length} أسباب محتملة`)).join('')}</div>`).join('') : '<div class="c"><p>التشخيص متوقف مؤقتاً.</p></div>'); };
let fx = null;
const word = p => p >= .75 ? 'مرجّح جداً' : p >= .5 ? 'مرجّح' : 'محتمل';
const fixRun = id => {
  const d = Diag.byId(id); if (!d || !on('diag')) { location.hash = 'fix'; return; } if (!fx || fx.id !== id) { fx = { id, A: {}, L: [], out: [] }; use('diag'); }
  const draw = () => {
    const { A, L, out } = fx, j = Diag.nextQ(d, A), R = Diag.rank(d, A).filter(x => !out.includes(x.i)), safe = (d.s ? `<p class="v warn">⚠️ ${d.s}</p>` : '') + (Pics.D && Pics.D[id] && on('photos') && !L.length ? Pics.fig(Pics.D[id]) : '');
    if (j >= 0 && !out.length) {
      const q = d.q[j]; view.innerHTML = head(d.i + ' ' + d.n, '#fix') + safe + `<div class="c qz"><p class="s">السؤال ${L.length + 1}</p><h2>${q[0]}</h2>${q[3] ? `<p class="s">${q[3]}</p>` : ''}<div class="tri"><button data-an="y">نعم</button><button data-an="n">لا</button><button data-an="?">لا أعرف</button></div>${L.length ? '<button class="b w" data-an="back" style="margin-top:10px">↩️ السؤال السابق</button>' : ''}</div>` + (L.length ? `<div class="c"><h2>الأرجح حتى الآن</h2>${R.slice(0, 3).map(x => `<div class="kv"><span style="color:inherit">${x.c[0]}</span><b>${Math.round(x.p * 100)}%</b></div>`).join('')}</div>` : '');
    } else if (!R.length) view.innerHTML = head(d.i + ' ' + d.n, '#fix') + '<div class="c"><h2>جرّبت كل الأسباب المعروفة هنا</h2><p>الخطوة التالية فحص فني في الموقع. شارك الملخص معه حتى لا يعيد ما جرّبته.</p></div>' + tail();
    else { const x = R[0], c = x.c, T = c[4] && byId(c[4][0]);
      view.innerHTML = head(d.i + ' ' + d.n, '#fix') + safe + `<div class="c"><p class="s">${out.length ? 'السبب التالي' : 'السبب الأرجح'}</p><h2>${c[0]} <span class="pill ${x.p >= .5 ? 'ok' : ''}">${word(x.p)}</span></h2><div class="ad tip"><b>🔍 كيف تتأكد؟</b><p>${c[2]}</p></div><div class="ad ok"><b>🔧 الحل</b><p>${c[3]}</p></div>${T ? `<button class="go alt" data-an="go">${T.icon} ${c[4][1]} ←</button>` : ''}<button class="b w" data-an="out" style="margin-top:8px">جرّبته ولم ينفع، ما التالي؟</button></div>` + (R.length > 1 ? `<div class="c"><h2>أسباب أخرى</h2>${R.slice(1, 4).map(y => `<details class="ad tip"><summary>${y.c[0]} <small class="s">(${word(y.p)})</small></summary><p>🔍 ${y.c[2]}</p><p>🔧 ${y.c[3]}</p></details>`).join('')}</div>` : '') + tail(); }
    window.scrollTo(0, 0);
  };
  const tail = () => `<div class="btns"><button class="b" data-an="share">📤 مشاركة الملخص</button><button class="b" data-an="new">↺ من البداية</button></div><p class="s">التشخيص يرجّح الاحتمالات من إجاباتك، والتأكد يكون بالفحص ${Eng.x('where', 'على الآلة')}.</p>`;
  view.onclick = e => {
    const b = e.target.closest('[data-an]'); if (!b) return; const a = b.dataset.an, R = Diag.rank(d, fx.A).filter(x => !fx.out.includes(x.i));
    if (a === 'back') { delete fx.A[fx.L.pop()]; } else if (a === 'new') fx = { id, A: {}, L: [], out: [] }; else if (a === 'out') fx.out.push(R[0].i); else if (a === 'go') { const g = R[0].c[4]; jump(g[0], g[2], 'fx-' + id); return; }
    else if (a === 'share') { share(RLM([`🩺 *${d.n}*`, '', ...fx.L.filter(j => fx.A[j] !== '?').map(j => `• ${d.q[j][0]} ${fx.A[j] === 'y' ? 'نعم' : 'لا'}`), ...(fx.out.length ? ['', 'جُرّب ولم ينفع:', ...fx.out.map(i => '• ' + d.c[i][0])] : []), ...(R.length ? ['', `الأرجح: ${R[0].c[0]}`, `للتأكد: ${R[0].c[2]}`, `الحل: ${R[0].c[3]}`] : []), '', by()])); return; }
    else { const j = Diag.nextQ(d, fx.A); fx.A[j] = a; fx.L.push(j); } draw();
  };
  draw();
};

/* ========== نماذج الاستلام ========== */
const all = () => store.get('forms', []), setAll = L => { store.set('forms', L.slice(0, 200)); if (N) N.dirty(); };
let rec = null; const mem = {}; // mem: صور المتصفح المؤقتة، أما في أندرويد فالصور ملفات
const save = () => { const L = all(), i = L.findIndex(x => x.id === rec.id); if (i < 0) L.unshift(rec); else L[i] = rec; setAll(L); };
const DEC = { ok: ['مقبول', 'ok'], co: ['مقبول مع ملاحظات', 'warn'], no: ['مرفوض حتى المعالجة', 'bad'] }, SG = ['المستلم', Eng.x('con', 'المقاول أو المورّد')], ST = { ok: ['✅', 'مقبول'], no: ['❌', 'مرفوض'], na: ['➖', 'لا ينطبق'] };
const state = r => { const t = Forms.byId(r.f); if (!t) return 'warn'; const s = Forms.stat(t, r); return r.dec === 'no' || (!r.dec && Forms.suggest(t, r) === 'no') ? 'bad' : r.dec === 'ok' && s.done === s.all ? 'ok' : 'warn'; };
const label = r => { const t = Forms.byId(r.f), s = Forms.stat(t, r); return r.dec ? DEC[r.dec][0] : `${s.done} من ${s.all}`; };
const card = r => { const t = Forms.byId(r.f); return t ? `<a class="li" href="#fm-${r.id}"><span class="e">${t.i}</span><div><b>${esc(r.loc || t.n)}</b><span class="s"><i class="dot ${state(r)}"></i>${r.loc ? t.n + '، ' : ''}${label(r)}، ${date(r.id)}</span></div></a>` : ''; };
const formsView = () => {
  if (!on('forms')) { view.innerHTML = head('✅ نماذج الاستلام', '#home') + '<div class="c"><p>النماذج متوقفة مؤقتاً.</p></div>'; return; } const L = all();
  view.innerHTML = head('✅ نماذج الاستلام', '#home') + `<div class="c"><h2>نموذج جديد</h2>${Forms.list.map(t => `<button class="li" data-new="${t.id}"><span class="e">${t.i}</span><div><b>${t.n}</b><span class="s">${t.d}</span></div></button>`).join('')}</div>` + (L.length ? `<div class="c"><h2>نماذجك</h2>${L.map(card).join('')}</div>` : '') + '<p class="s">تعمل بلا إنترنت. الصور تبقى على هذا الهاتف ولا تُرفع إلى السيرفر ولا تدخل في النسخة الاحتياطية.</p>';
  view.onclick = e => { const b = e.target.closest('[data-new]'); if (!b) return; rec = { id: Date.now(), f: b.dataset.new, ...(Eng.id === 'me' ? {} : { e: Eng.id }), prj: U.lastPrj(), loc: '', con: '', h: {}, a: {}, r: [], sg: {}, dec: '' }; use('form_' + rec.f); location.hash = 'fm-' + rec.id; };
};
const src = p => mem[p] || `https://photo.warsha/${p}.jpg`;
const locked = () => Object.keys(rec.sg).length > 0;
const itemHtml = q => { const a = rec.a[q.k] || {}, L = locked(); return `<div class="iq ${a.s || ''}" data-q2="${q.k}"><b>${q.t}</b>${q.h ? `<small>${q.h}</small>` : ''}<div class="tri">${Object.entries(ST).map(([k, v]) => `<button data-s="${k}" aria-pressed="${a.s === k}" ${L ? 'disabled' : ''}>${v[0]} ${v[1]}</button>`).join('')}</div>${a.s === 'no' || a.n || a.o ? `<textarea data-nt rows="2" placeholder="الملاحظة وما المطلوب" ${L ? 'disabled' : ''}>${esc(a.n || '')}</textarea>` : ''}${(a.p || []).length ? `<div class="ph2">${a.p.map(p => `<button data-ph="${p}" aria-label="عرض الصورة"><img src="${src(p)}" alt="صورة البند" onerror="this.parentNode.classList.add('lost')"></button>`).join('')}</div>` : ''}${L ? '' : `<div class="mini"><button data-cam>📷 صورة</button>${a.s === 'no' || a.n || a.o ? '' : '<button data-no>📝 ملاحظة</button>'}</div>`}</div>`; };
const sigSvg = p => `<svg viewBox="0 0 300 110" class="sig"><path d="${esc(p)}"/></svg>`;
const formEdit = id => {
  if (!rec || rec.id !== +id) rec = all().find(x => x.id === +id) || null; const t = rec && Forms.byId(rec.f); if (!t || !on('forms')) { location.hash = 'forms'; return; } takeShots();
  const I = Forms.items(t), L = locked(), dis = L ? 'disabled' : '', P = projects().slice(0, 5), tx = (k, l, v, x) => `<label class="f ${x || ''}"><span>${l}</span><input data-t="${k}" value="${esc(v || '')}" maxlength="120" ${rtl} ${dis}></label>`;
  view.innerHTML = head(t.i + ' ' + t.n, '#forms') + (L ? '<div class="c"><p>🔒 النموذج موقّع ومقفل.</p><button class="b w" id="ul2">🔓 تعديل (يلغي التوقيعات)</button></div>' : '') +
    `<div class="c"><h2>البيانات</h2><div class="fg">${tx('loc', 'الموقع أو اسم العمل', rec.loc, 'full')}${tx('prj', 'المشروع', rec.prj)}${tx('con', Eng.x('con', 'المقاول أو المورّد'), rec.con)}</div>${P.length && !L ? `<div class="chips">${P.map(p => `<button data-pj="${esc(p.n)}">${esc(p.n)}</button>`).join('')}</div>` : ''}</div>
    <div class="c"><h2>القراءات</h2><div class="fg">${t.n_.map(q => Array.isArray(q[2]) ? `<label class="f full"><span>${q[1]}</span><select data-h="${q[0]}" ${dis}>${q[2].map(o => `<option value="${o[0]}" ${(rec.h[q[0]] || '') === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label>` : `<label class="f ${q[2] ? '' : 'full'}"><span>${q[1]} ${q[2] ? `<em>${q[2]}</em>` : ''}</span><input data-h="${q[0]}" ${q[2] ? 'inputmode="decimal"' : rtl} autocomplete="off" value="${esc(rec.h[q[0]] || '')}" ${dis}></label>`).join('')}</div><button class="go alt" id="ft" style="margin-top:10px">${byId(t.go[0]).icon} ${t.go[1]} ←</button></div>` +
    (t.t ? `<div class="c"><h2>${t.t.n}</h2><div id="tb2"></div></div>` : '') + '<div id="ck2"></div>' + t.s.map((s, i) => `<div class="c"><h2>${s[0]} <small class="s" data-c="${i}"></small></h2>${I.filter(q => q.k.startsWith(i + '.')).map(itemHtml).join('')}</div>`).join('') +
    `<div class="c"><h2>القرار</h2><div id="sg2"></div><div class="seg col">${Object.entries(DEC).map(([k, v]) => `<button data-dc="${k}" aria-pressed="${rec.dec === k}" ${dis}>${v[0]}</button>`).join('')}</div><h2>التوقيع</h2><div id="sn"></div></div>
    <div class="btns"><a class="go" href="#fr-${rec.id}">📄 محضر PDF</a><button class="b" id="fs">📤 مشاركة الخلاصة</button><button class="b red" id="fd">حذف النموذج</button></div><div id="sb" class="prog"></div>`;
  const rows = () => { const B = $('tb2'); if (B) B.innerHTML = rec.r.map((r, i) => `<div class="jt">${t.t.c.map(c => `<label class="f"><span>${c[1]}</span>${c[2] ? `<select data-r="${i}.${c[0]}" ${dis}>${c[2].map(o => `<option value="${o[0]}" ${(r[c[0]] || '') === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>` : `<input data-r="${i}.${c[0]}" value="${esc(r[c[0]] || '')}" autocomplete="off" maxlength="40" ${dis}>`}</label>`).join('')}${L ? '' : `<button class="jx" data-rd="${i}">✕ حذف</button>`}</div>`).join('') + (L ? '' : `<button class="b" id="ra">＋ أضف ${t.t.add}</button>`); };
  const live = () => { const K = Forms.check(t, rec), s = Forms.stat(t, rec), g = Forms.suggest(t, rec); $('ck2').innerHTML = K.length ? `<div class="c"><h2>🧭 الفحص الآلي</h2>${K.map(k => `<div class="ad ${k[0]}">${U.ICO[k[0]]} ${k[1]}</div>`).join('')}</div>` : ''; $('sb').innerHTML = `<span>${s.done} من ${s.all}${s.no ? `، ${s.no} مرفوض` : ''}</span><progress max="${s.all}" value="${s.done}"></progress>`; view.querySelectorAll('[data-c]').forEach(e => { const Q = I.filter(q => q.k.startsWith(e.dataset.c + '.')); e.textContent = `(${Q.filter(q => (rec.a[q.k] || {}).s).length}/${Q.length})`; });
    $('sg2').innerHTML = rec.dec === 'ok' && g !== 'ok' ? `<p class="v warn">⚠️ اخترت القبول ${g === 'no' ? 'مع وجود بند أو قراءة مرفوضة. ربما «مقبول مع ملاحظات» أدق.' : `وبقي ${s.all - s.done} من البنود بلا جواب.`}</p>` : !rec.dec ? `<p class="s">${g === 'ok' ? 'كل البنود سليمة، ويمكنك القبول.' : g === 'no' ? 'يوجد مرفوض، والأنسب معالجته قبل القبول.' : `بقي ${s.all - s.done} من البنود.`}</p>` : ''; };
  const signs = () => { $('sn').innerHTML = SG.map((n, i) => { const x = rec.sg[i]; return x ? `<div class="sgn"><span>${n}: <b>${esc(x.n)}</b>، ${date(x.t)}</span>${sigSvg(x.p)}</div>` : `<button class="b w" data-sn="${i}" style="margin-bottom:8px">✍️ توقيع ${n}</button>`; }).join(''); };
  const redo = k => { const e = view.querySelector(`[data-q2="${k}"]`); if (e) e.outerHTML = itemHtml(I.find(q => q.k === k)); live(); }; Site.redo = redo;
  rows(); live(); signs();
  const typed = e => { const d = e.target.dataset, v = e.target.value; if (d.t) rec[d.t] = v.trim(); else if (d.h) rec.h[d.h] = v; else if (d.r) { const [i, c] = d.r.split('.'); rec.r[i][c] = v; } else if ('nt' in d) { const k = e.target.closest('[data-q2]').dataset.q2; (rec.a[k] = rec.a[k] || {}).n = v; } else return; save(); live(); };
  view.oninput = typed; Site.leave = () => { view.oninput = null; Site.redo = null; };
  view.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, w = b.closest('[data-q2]'), k = w && w.dataset.q2, a = k && (rec.a[k] = rec.a[k] || {});
    if (d.s) { a.s = a.s === d.s ? '' : d.s; save(); redo(k); } else if ('no' in d) { a.o = 1; redo(k); view.querySelector(`[data-q2="${k}"] textarea`).focus(); } else if ('cam' in d) shoot(k); else if (d.ph) zoom(k, d.ph);
    else if (d.pj) { rec.prj = d.pj; view.querySelector('[data-t=prj]').value = d.pj; save(); } else if (d.dc) { rec.dec = rec.dec === d.dc ? '' : d.dc; save(); view.querySelectorAll('[data-dc]').forEach(x => x.setAttribute('aria-pressed', x.dataset.dc === rec.dec)); live(); }
    else if (b.id === 'ra') { const n = rec.r.length + 1, last = rec.r[n - 2] || {}; rec.r.push(rec.f === 'rebar' ? { no: last.no || '' } : { no: rec.f === 'tank' ? String(n) : '', ...(last.w != null ? { w: last.w } : {}) }); save(); rows(); live(); } else if (d.rd) { rec.r.splice(+d.rd, 1); save(); rows(); live(); }
    else if (d.sn) sign(+d.sn); else if (b.id === 'ft') { save(); jump(t.go[0], {}, 'fm-' + rec.id); } else if (b.id === 'fs') share(text());
    else if (b.id === 'ul2') dialog('فتح للتعديل؟', '<p>ستُحذف التوقيعات، ويحتاج النموذج توقيعاً جديداً بعد التعديل.</p>', [['فتح', () => { rec.sg = {}; save(); setTimeout(() => formEdit(id), 0); }, 'go'], ['إلغاء']]);
    else if (b.id === 'fd') dialog('حذف النموذج؟', '<p>يُحذف مع صوره، ولا يمكن استرجاعه.</p>', [['حذف', () => { drop(Object.values(rec.a).flatMap(x => x.p || [])); setAll(all().filter(x => x.id !== rec.id)); rec = null; location.hash = 'forms'; }, 'b red'], ['إلغاء']]);
  };
};
/* الصور */
const drop = ids => { if (ids.length && N && N.photoDel) N.photoDel(JSON.stringify(ids)); ids.forEach(i => delete mem[i]); };
const put = (id, k, p) => { const r = rec && rec.id === id ? rec : all().find(x => x.id === id); if (!r) return drop([p]); const a = r.a[k] = r.a[k] || {}; a.p = [...(a.p || []), p]; const L = all(), i = L.findIndex(x => x.id === id); if (i < 0) L.unshift(r); else L[i] = r; setAll(L); if (r === rec && Site.redo) Site.redo(k); };
// الصور التي حفظها أندرويد، حتى لو أُغلق التطبيق أثناء فتح الكاميرا
const takeShots = () => { if (!N || !N.shots) return; let L = []; try { L = JSON.parse(N.shots() || '[]'); } catch (e) {} L.forEach(s => { const [id, k, p] = s.split('|'); put(+id, k, p); }); };
const shoot = k => {
  const n = ((rec.a[k] || {}).p || []).length; if (n >= 6) { toast('6 صور تكفي لكل بند.'); return; } save(); const p = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  if (N && N.photo) dialog('📷 إضافة صورة', '', [['📷 التقاط بالكاميرا', () => N.photo(`${rec.id}|${k}|${p}`, true), 'go'], ['🖼️ من المعرض', () => N.photo(`${rec.id}|${k}|${p}`, false)], ['إلغاء']]);
  else { const f = document.createElement('input'), id = rec.id; f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { const im = new Image(); im.onload = () => { const z = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * z; c.height = im.height * z; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); mem[p] = c.toDataURL('image/jpeg', .8); URL.revokeObjectURL(im.src); put(id, k, p); toast('في المتصفح تبقى الصورة حتى إغلاق الصفحة فقط.'); }; im.src = URL.createObjectURL(f.files[0]); }; f.click(); }
};
const zoom = (k, p) => dialog('الصورة', `<img src="${src(p)}" class="big2" alt="">`, [['إغلاق', null, 'go'], ...(locked() ? [] : [['حذف الصورة', () => { rec.a[k].p = rec.a[k].p.filter(x => x !== p); drop([p]); save(); Site.redo(k); }, 'b red']])]);
/* التوقيع: مسار مضغوط يُحفظ داخل النموذج */
const sign = i => {
  if (!rec.dec) { toast('اختر القرار أولاً، فالتوقيع يقفل النموذج.'); return; } let path = '', len = 0, down = false;
  dialog('✍️ توقيع ' + SG[i], `<label class="f"><span>الاسم</span><input id="sgn" maxlength="60" value="${esc(i ? '' : store.get('prof', {}).name || '')}" ${rtl}></label><svg viewBox="0 0 300 110" class="sig pad2" id="sgp"><path d=""/></svg><p class="s">وقّع بإصبعك داخل المربع. بعد التوقيع يُقفل النموذج.</p>`, [['حفظ', () => { const n = $('sgn').value.trim(); if (!n || len < 12) { toast(n ? 'التوقيع فارغ.' : 'اكتب الاسم.'); return false; } rec.sg[i] = { n, p: path, t: Date.now() }; save(); setTimeout(() => { const y = window.scrollY; formEdit(rec.id); window.scrollTo(0, y); }, 0); }, 'go'], ['مسح', () => { path = ''; len = 0; $('sgp').firstChild.setAttribute('d', ''); return false; }], ['إلغاء']]);
  const s = $('sgp'), at = e => { const b = s.getBoundingClientRect(); return `${Math.round(Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * 300)} ${Math.round(Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)) * 110)}`; };
  s.onpointerdown = e => { down = true; try { s.setPointerCapture(e.pointerId); } catch (x) {} path += 'M' + at(e); }; s.onpointermove = e => { if (!down || path.length > 9000) return; const c = at(e), [x, y] = c.split(' ').map(Number), l = path.split(/[ML]/).pop().split(' '); if (Math.hypot(x - l[0], y - l[1]) < 3) return; path += 'L' + c; len++; s.firstChild.setAttribute('d', path); }; s.onpointerup = s.onpointercancel = () => { down = false; };
};
/* المحضر */
const cols = (t, r) => t.t.c.map(c => c[2] ? (c[2].find(o => o[0] === (r[c[0]] || '')) || ['', '—'])[1] : esc(r[c[0]] || '—'));
const text = () => { const t = Forms.byId(rec.f), s = Forms.stat(t, rec), I = Forms.items(t); const ln = (l, v) => v ? [`${l}: ${v}`] : [], K = Forms.check(t, rec).filter(k => k[0] === 'bad');
  return RLM([`${t.i} *${t.n}*`, ...ln('الموقع', rec.loc), ...ln('المشروع', rec.prj), ...ln(Eng.x('con', 'المقاول'), rec.con), `التاريخ: ${dateY(rec.id)}`, '', `القرار: ${rec.dec ? DEC[rec.dec][0] : 'لم يُحدد بعد'}`, `البنود: ${s.ok} مقبول، ${s.no} مرفوض، ${s.na} لا ينطبق، ${s.all - s.done} بلا جواب`, ...(s.no ? ['', 'المرفوض:', ...I.filter(q => (rec.a[q.k] || {}).s === 'no').map(q => `❌ ${q.t}${rec.a[q.k].n ? ': ' + rec.a[q.k].n : ''}`)] : []), ...(K.length ? ['', ...K.map(k => '🔴 ' + k[1])] : []), '', by()]); };
const formReport = id => {
  if (!rec || rec.id !== +id) rec = all().find(x => x.id === +id) || null; const t = rec && Forms.byId(rec.f); if (!t) { location.hash = 'forms'; return; } use('formpdf');
  const I = Forms.items(t), s = Forms.stat(t, rec), K = Forms.check(t, rec), ph = I.flatMap(q => ((rec.a[q.k] || {}).p || []).map(p => [p, q.t])), kv = (a, b, ar) => `<div class="kv"><span>${a}</span><b style="white-space:normal${ar ? ';direction:rtl' : ''}">${b}</b></div>`, H = t.n_.filter(q => rec.h[q[0]]);
  const body = kvs([kv('الموقع أو اسم العمل', esc(rec.loc || '—'), 1), kv(Eng.x('con', 'المقاول أو المورّد'), esc(rec.con || '—'), 1), kv('تاريخ الفحص', dateY(rec.id), 1), kv('البنود', `${s.ok} مقبول، ${s.no} مرفوض، ${s.na} لا ينطبق`, 1)]) + `<p class="v ${rec.dec ? DEC[rec.dec][1] : 'info'}"><b>القرار: ${rec.dec ? DEC[rec.dec][0] : 'لم يُحدد بعد'}</b>${s.done < s.all ? `، وبقي ${s.all - s.done} من البنود بلا جواب` : ''}</p>` +
    (H.length ? `<h2>القراءات</h2>${kvs(H.map(q => { const o = Array.isArray(q[2]), v = o ? q[2].find(x => x[0] === rec.h[q[0]])[1] : `${rec.h[q[0]].replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))} ${q[2] || ''}`; return kv(q[1], esc(v), /[\u0600-\u06ff]/.test(v)); }))}` : '') + (K.length ? `<h2>الفحص الآلي للقراءات</h2>${K.map(k => `<p class="adl">${U.ICO[k[0]]} ${k[1]}</p>`).join('')}` : '') +
    (rec.r.length ? `<h2>${t.t.n}</h2><table class="tb sm"><thead><tr>${t.t.c.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${rec.r.map(r => `<tr>${cols(t, r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '') +
    t.s.map((x, i) => `<h2>${x[0]}</h2><table class="tb sm fr"><tbody>${I.filter(q => q.k.startsWith(i + '.')).map(q => { const a = rec.a[q.k] || {}; return `<tr><td>${ST[a.s] ? ST[a.s][0] : '◻️'}</td><td>${q.t}${a.n ? `<br><small>${esc(a.n)}</small>` : ''}</td><td>${ST[a.s] ? ST[a.s][1] : 'بلا جواب'}</td></tr>`; }).join('')}</tbody></table>`).join('') +
    (ph.length ? `<h2>الصور</h2><div class="phs">${ph.map((p, i) => `<figure><img src="${src(p[0])}" alt="" onerror="this.replaceWith('الصورة غير موجودة على هذا الهاتف')"><figcaption>${i + 1}. ${p[1]}</figcaption></figure>`).join('')}</div>` : '') +
    `<div class="sgs">${SG.map((n, i) => { const x = rec.sg[i]; return `<div><span>${n}</span><b>${x ? esc(x.n) : '................'}</b>${x ? sigSvg(x.p) : '<div class="sig"></div>'}<small>${x ? dateY(x.t) : 'التاريخ:'}</small></div>`; }).join('')}</div>`;
  sheet('#fm-' + rec.id, 'محضر ' + t.n, rec.prj, body, x => { if (!locked() && x !== rec.prj) { rec.prj = x.trim(); save(); } }, text);
};
const Site = { fixList, fixRun, formsView, formEdit, formReport, takeShots, all, setAll, card, state, label, name: r => Forms.byId(r.f).n, forget: () => { rec = null; }, redo: null, leave: null };
return Site;
})();
window.Site = Site;
