// اختبارات البراغي واللولبة واللحام والأسلاك. التشغيل: node tests/joints.test.js
const C = require('../app/src/main/assets/www/joints.js'), _ = C._; let bad = 0, n = 0;
const near = (t, g, e, tol) => { n++; if (!(Math.abs(g - e) <= Math.abs(e) * tol)) { bad++; console.log('✗', t, g, 'المتوقع', e); } }, ok = (t, c) => { n++; if (!c) { bad++; console.log('✗', t); } };
const tool = i => C.tools.find(t => t.id === i), run = (i, o) => C.run(tool(i), { ...C.defaults(tool(i)), ...o }), clean = r => r.main && !/NaN|undefined|Infinity/.test(JSON.stringify(r.main) + r.svg + JSON.stringify(r.steps) + r.verdict[1]);
// عزم الشد عند μ = 0.12: جدول منشور وفق VDI 2230:2014 (Designwerk DW009)
for (const [d, a, b] of [[6, 10.1, 14.9], [8, 24.6, 36.1], [12, 84, 123], [14, 133, 195], [16, 206, 302], [18, 295, 421], [20, 415, 592], [22, 567, 807]]) { near('8.8 M' + d, _.tight(d, _.TH[d][0], d > 16 ? 660 : 640, .12).MA, a, .025); near('10.9 M' + d, _.tight(d, _.TH[d][0], 940, .12).MA, b, .025); }
// مساحات الإجهاد ISO 898-1
for (const [d, A] of [[6, 20.1], [8, 36.6], [10, 58], [12, 84.3], [16, 157], [20, 245], [24, 353], [30, 561], [36, 817], [48, 1470]]) near('As M' + d, run('bolt', { d: '' + d }).raw.As, A, .005);
ok('المثقاب = d − P', Object.entries(_.TH).every(([d, q]) => Math.abs(q[5] - (d - q[0])) <= .11));
// اللحام: المقاومة حسب EN 1993-1-8 ثم مثال يدوي
for (const [m, f] of [['s235', 207.8], ['s275', 233.7], ['s355', 251.5]]) near(m, _.wcalc({ m, L: 100, sd: '2', F: 1, gf: 1, dir: 'p', e: 0 }, 5).fd, f, .001);
{ const r = run('weld', { F: 40, dir: 'v', e: 100, L: 150, a: 5, sd: '2', gf: 1.5 }), q = 60000 / 280, b = 6 * 60000 * 100 / (2 * 140 * 140); near('استخدام', r.raw.u, Math.hypot(q, b) / (207.85 * 5), .001); }
// الأسلاك: أنبوب 8 بوصة SCH40
{ const A = 2.5 * 8.2 + 6.7 * 6.7 * Math.tan(Math.PI / 6) + 2 / 3 * (2.5 + 2 * 6.7 * Math.tan(Math.PI / 6)) * 2, r = run('rod', {}); near('مساحة', r.raw.A, A, 1e-6); near('معدن', r.raw.kg, A * Math.PI * 210.9 / 1000 * 10 * .00785, 1e-6); ok('X أقل من V', run('rod', { ty: 'x', t: 25 }).raw.kg < run('rod', { ty: 'v', t: 25 }).raw.kg * .75); near('جذر TIG لا يغيّر المعدن', run('rod', { rt: 't' }).raw.kg, r.raw.kg, 1e-9); }
// كل حل مقترح يحقق الأمان فعلاً
let fx = 0; const fixes = (i, o, good) => { const r = run(i, o); if (!r.main) return; ok('نظيف ' + i + JSON.stringify(o), clean(r)); (r.next || []).filter(x => x[0] === i).forEach(x => { fx++; ok('حل ' + x[1] + JSON.stringify(o), good(run(i, { ...o, ...x[2] }))); }); };
for (const d of ['6', '10', '16', '24']) for (const g of ['4.6', '8.8', '10.9']) for (const FA of [0, 20, 120, 400]) for (const FQ of [0, 30]) for (const cy of ['n', 'y']) fixes('bolt', { d, g, FA, FQ, cy }, r => r.raw.good);
for (const F of [10, 60, 200, 500]) for (const L of [60, 150, 400]) for (const sd of ['1', '2']) for (const dir of ['v', 'p']) for (const a of [3, 5, 8]) fixes('weld', { F, L, sd, dir, a, t1: 15, t2: 15 }, r => r.raw && r.raw.ok);
ok('وُجدت حلول', fx > 60);
for (const d of Object.keys(_.TH)) for (const pt of ['c', 'f']) for (const ty of ['b', 't']) for (const m of ['st', 'al']) ok('tap ' + d, clean(run('tap', { d, pt, ty, m })));
for (const ty of ['p', 'v', 'x', 'f']) for (const pr of ['e25', 'e32', 'e50', 'mig', 'tig']) for (const t of [3, 10, 25]) for (const rt of ['s', 't']) ok('rod ' + ty + pr + t, clean(run('rod', { ty, pr, t, rt })));
ok('لحام قصير', /قصير/.test(run('weld', { L: 30, a: 8 }).error)); ok('أنبوب سميك', run('rod', { OD: 20, t: 12 }).error);
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
