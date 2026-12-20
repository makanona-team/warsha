// اختبارات المسننات. التشغيل: node tests/gears.test.js
const C = require('../app/src/main/assets/www/gears.js'), _ = C._; let bad = 0, n = 0;
const near = (t, g, e, tol) => { n++; if (!(Math.abs(g - e) <= Math.abs(e) * tol)) { bad++; console.log('✗', t, g, 'المتوقع', e); } }, ok = (t, c) => { n++; if (!c) { bad++; console.log('✗', t); } };
const tool = i => C.tools.find(t => t.id === i), run = (i, o) => C.run(tool(i), { ...C.defaults(tool(i)), ...o });
// جدول YFa و YSa المعروف لأداة ha=1 و c=0.25 و ρ=0.38
for (const [z, f, s] of [[17, 2.97, 1.52], [20, 2.8, 1.55], [25, 2.62, 1.59], [30, 2.52, 1.625], [40, 2.4, 1.67], [50, 2.32, 1.7], [100, 2.18, 1.79], [200, 2.12, 1.865]]) { const t = _.tooth(z); near('YFa ' + z, t.YF, f, .01); near('YSa ' + z, t.YS, s, .01); }
// القياس على الأسنان، m=1، 20°: القيمة 10.7526 من Machinery's Handbook، والباقي من المعادلة المعيارية
for (const [z, k, W] of [[17, 2, 4.6663], [20, 3, 7.6604], [30, 4, 10.7526], [50, 6, 16.937]]) { const s = _.span(1, z, 0, Math.PI / 9); ok('k ' + z, s.k === k); near('W ' + z, s.W, W, 1e-4); }
// مثال محسوب يدوياً: m=3 z=20/60 b=35 T=40
{ const r = run('gear', { pre: 'own', mode: 't', T: 40, n: 1000, KA: 1, KH: 1, b: 35, q: 'hob' }).raw, v = Math.PI * 60 * 1000 / 60000, Kv = (3.56 + Math.sqrt(v)) / 3.56; near('Ft', r.Ft, 1333.33, 1e-4); near('Fr', r.Fr, 485.29, 1e-3); near('ZE', r.ZE, 189.8, .001); near('ZH', r.ZH, 2.495, .001); near('εα', r.ea, 1.671, .001);
  near('σF', r.g[0].sF, Kv * 1333.33 / 105 * 2.8 * 1.553 * (.25 + .75 / 1.671), .002); near('σH', r.sH, 2.495 * 189.8 * Math.sqrt((4 - 1.671) / 3) * Math.sqrt(Kv * 1333.33 / (35 * 60) * 4 / 3), .002); }
near('القدرة والعزم', run('gear', { mode: 'p', P: 5.5, n: 1450 }).raw.T1, 36.224, .001);
// كل حل مقترح يجب أن يحقق الأمان فعلاً
let fx = 0; for (const P of [2, 5, 9, 15, 30, 60]) for (const m of [1.5, 2, 3, 4]) for (const m1 of ['c45n', 'cr42', 'mn16', 'gg']) { const o = { pre: 'own', P, m, b: 10 * m, m1, m2: m1, ds1: 12, ds2: 20 }, r = run('gear', o); if (!r.main) { ok('خطأ غير متوقع ' + r.error, false); continue; } r.next.filter(x => x[0] === 'gear').forEach(x => { fx++; const q = run('gear', { ...o, ...x[2] }); ok('حل ' + x[1], q.raw && q.raw.q >= 1); }); }
ok('وُجدت حلول', fx > 50);
// كل الإعدادات الجاهزة آمنة وبلا تحذير
for (const [k] of tool('gear').fields[0].o) { if (k === 'own') continue; const v = C.defaults(tool('gear')); v.pre = k; tool('gear').fields[0].set(v); const r = C.run(tool('gear'), v); ok('جاهز ' + k, r.raw.q >= 1 && !r.warn.length); }
// التعرف: كل موديول قياسي وكل عدد أسنان، مع تآكل 0.05 موديول
for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) for (let z = 12; z < 90; z += 7) { const da = m * (z + 2) - .05 * m, M = z % 2 ? da * Math.cos(Math.PI / 2 / z) : da, r = run('gfind', { z, D: M, d: 2 }); ok(`تعرف ${m}/${z} → ${r.raw && (r.raw.p || r.raw.m)}`, r.raw && !r.raw.p && r.raw.m === m); }
ok('DP', run('gfind', { z: 24, D: 25.4 / 10 * 26 }).raw.p === 10); ok('زاوية 14.5', run('gfind', { Wa: 20, Wb: 20 + Math.PI * 3 * Math.cos(14.5 * Math.PI / 180) }).raw.al === '14.5'); ok('غير قياسي', run('gfind', { D: 80.2 }).raw.good === false);
// ورقة التصنيع
{ const r = run('gcut', { m: 2, z: 30, d: 15 }).raw; near('da', r.da, 64, 1e-9); near('df', r.df, 55, 1e-9); near('W', r.W, 21.5052, 1e-4); ok('فريزة', r.cut === 5); ok('تقسيم 1 و 1/3', r.w0 === 1 && r.hole === 15); } ok('تقسيم 40', run('gcut', { z: 40 }).raw.hole === 0); ok('z=127 تفاضلي', !run('gcut', { z: 127 }).raw.hole); ok('فريزة 135', run('gcut', { z: 135 }).raw.cut === 8);
for (let z = 8; z <= 200; z++) for (const x of [0, .4]) { const r = run('gcut', { z, x, d: 5 }); ok('gcut ' + z, r.main && r.main.every(q => !/NaN|undefined/.test(q[1])) && !/NaN|undefined/.test(r.svg)); }
// مدخلات خاطئة
ok('كسر أسنان', run('gear', { z1: 20.5 }).errs.z1); ok('محور كبير', /جذر/.test(run('gear', { ds1: 80 }).error)); ok('وصلة نقل الحركة', run('drive', {}).next[0][0] === 'gear');
for (const b of ['6306']) ok('مقاس البيرنغ معزول', tool('bearing').fields[0].o.find(o => o[0] === b)[1] === '\u20666306  (30×72×19)\u2069');
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
