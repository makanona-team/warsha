// اختبار النصائح والحلول وورقة الطلب والمصطلحات. التشغيل: node tests/advice.test.js
const W = '../app/src/main/assets/www/'; let C; for (const f of ['calc', 'pumps', 'gears', 'joints', 'flow2', 'hvac', 'pocket', 'fuse', 'struct', 'site2', 'shop', 'inst', 'water', 'meta', 'advice', 'extras']) C = require(W + f + '.js');
let bad = 0, n = 0; const seen = new Set(), ok = (t, c) => { n++; if (!c) { bad++; if (!seen.has(t)) { seen.add(t); console.log('✗', t); } } }, BAD = /NaN|undefined|Infinity|∞|null/;
let sd = 777; const R = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648, copy = o => JSON.parse(JSON.stringify(o));
const tool = i => C.tools.find(t => t.id === i), run = (i, o) => C.run(tool(i), { ...C.defaults(tool(i)), ...o }), adv = (i, o) => C.advise(tool(i), run(i, o)), lvl = (i, o, k) => (adv(i, o).find(x => x.k === k) || {}).l;
const pick = f => { if (f.t === 'sel') return f.o[Math.floor(R() * f.o.length)][0]; const b = +f.d || 10 ** (R() * 3); let x = b * 10 ** (R() * 1.6 - .8); if (f.min != null) x = Math.max(x, f.min + (f.ex ? .001 : 0)); if (f.max != null) x = Math.min(x, f.max); return f.int ? Math.round(x) : +x.toPrecision(4); };
let fixed = 0;
for (const t of C.tools) {
  const D = C.defaults(t), r0 = C.run(t, D); ok(`${t.id}: له نصائح`, C.advise(t, r0).length > 0); ok(`${t.id}: المثال ليس أحمر`, C.state(t, r0) !== 'bad');
  for (let k = 0; k < 900; k++) {
    const v = copy(D); if (k) t.fields.forEach(f => { if (R() < .55) return; if (f.t === 'list') v[f.k].forEach(r => f.f.forEach(g => { if (R() < .4) r[g.k] = pick(g); })); else v[f.k] = pick(f); }); const r = C.run(t, copy(v)); if (!r.main) continue;
    const L = C.advise(t, r), T = JSON.stringify(L); ok(`${t.id}: نص سليم ${(T.match(BAD) || [''])[0]}`, !BAD.test(T)); ok(`${t.id}: موضوع مكرر`, new Set(L.map(x => x.k)).size === L.length); ok(`${t.id}: عنوان لكل بطاقة`, L.every(x => x.t && x.l));
    if (r.verdict && r.verdict[0] === 'ok') ok(`${t.id}: حكم أخضر مع بطاقة حمراء`, !L.some(x => x.l === 'bad'));
    L.filter(x => x.go).forEach(x => { const Q = tool(x.go[0]); ok(`${t.id}: انتقال ${x.go[0]}`, !!Q); const q = C.run(Q, { ...C.defaults(Q), ...x.go[2] }); ok(`${t.id} ← ${Q.id}: ${JSON.stringify(q.errs || '')}`, !q.errs && Object.keys(x.go[2]).every(k => Q.fields.some(f => f.k === k))); });
    C.fixes(t, v, r).forEach(x => { fixed++; const q = C.run(t, { ...v, ...x.set }), rank = { ok: 0, warn: 1, bad: 2 }; ok(`${t.id}: الحل «${x.label.split(':')[0]}» يعمل`, q.main && rank[q.verdict ? { info: 'ok' }[q.verdict[0]] || q.verdict[0] : 'ok'] <= rank[r.verdict ? { info: 'ok' }[r.verdict[0]] || r.verdict[0] : 'ok']); });
    const o = C.order(t, r); if (o) ok(`${t.id}: ورقة الطلب`, o.rows.length > 2 && o.ask.length > 1 && !BAD.test(JSON.stringify(o)));
  }
}
ok('حلول جُرّبت', fixed > 200);
// حدود السرعة النوعية
const at = nq => { const Q = 100, n = 2900; return { Q, n, H: +((n * Math.sqrt(Q / 3600) / nq) ** (4 / 3)).toFixed(6) }; };
for (const [q, l] of [[9.9, 'bad'], [10.1, 'ok'], [39, 'ok'], [79, 'ok'], [81, 'warn'], [161, 'warn']]) ok('nq ' + q, lvl('ppow', at(q), 'nq') === l);
ok('الصمام: قطرية نصيحة', lvl('ppow', at(20), 'valve') === 'tip'); ok('الصمام: محورية تحذير', lvl('ppow', at(170), 'valve') === 'warn'); ok('الصمام: مكبسية تحذير', lvl('ppow', { pt: 'rc' }, 'valve') === 'warn');
ok('لا يُنصح بخفض السرعة عند nq القليل', !/1450/.test(JSON.stringify(adv('ppow', at(5)).filter(x => x.k === 'nq')))); ok('خفض السرعة ينقص nq', run('ppow', { n: 1450 }).raw.nq < run('ppow', { n: 2900 }).raw.nq);
ok('اللائحة الأوروبية', Math.abs(C.etaEU(50, 21.5, 2900) - 68.5) < .5); ok('مردود متفائل', lvl('ppow', { ...at(15), eta: 85 }, 'eta') === 'warn'); ok('مردود منطقي', lvl('ppow', {}, 'eta') === 'ok');
for (const [P, s] of [[3, 'مباشر'], [8, 'ستار'], [20, 'سوفت']]) ok('إقلاع ' + P, adv('motor', { P, st: 'dol' }).concat(adv('motor', { P, st: { مباشر: 'dol', ستار: 'sd', سوفت: 'soft' }[s] })).some(x => x.k === 'start'));
for (const [d, k, l] of [[78, 'vd', undefined], [102, 'vd', 'ok']]) ok('سرعة الدفع ' + d, lvl('tdh', { Dd: d }, k) === l); ok('تحذير سرعة 2.5', adv('tdh', { Dd: 78 }).some(x => x.l === 'warn' && /سرعة الدفع/.test(x.t)));
{ const r = run('tdh', { Dd: 63 }), f = C.fixes(tool('tdh'), C.defaults(tool('tdh')), r); ok('حل قطر الدفع', f.length === 1 && +f[0].set.Dd > 78); }
C.terms.forEach(t => ok('مصطلح ' + t[1], t[2].length > 30 && t[2].length < 260)); ok('مصطلح في أداة', C.terms[C.term('NPSH المتوفر')][1] === 'NPSH' && C.term('عدد الأشخاص') === -1);
const used = new Set(); C.tools.forEach(t => { const r = C.run(t, C.defaults(t)); [...t.fields.map(f => f.l), ...r.main.map(m => m[0] + ' ' + m[2])].forEach(s => used.add(C.term(s))); }); C.terms.forEach((t, i) => { if (!used.has(i)) console.log('(مصطلح غير مستعمل:', t[1] + ')'); });
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
