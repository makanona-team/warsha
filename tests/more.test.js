// اختبارات المضخات الإضافية والفلنجات والتكييف وجيب المهندس. التشغيل: node tests/more.test.js
const W = '../app/src/main/assets/www/'; require(W + 'pumps.js'); require(W + 'gears.js'); require(W + 'joints.js'); const C = require(W + 'flow2.js'); require(W + 'hvac.js'); require(W + 'pocket.js'); const _ = C._; let bad = 0, n = 0;
const near = (t, g, e, tol) => { n++; if (!(Math.abs(g - e) <= Math.abs(e) * tol)) { bad++; console.log('✗', t, g, 'المتوقع', e); } }, ok = (t, c) => { n++; if (!c) { bad++; console.log('✗', t); } };
const tool = i => C.tools.find(t => t.id === i), run = (i, o) => C.run(tool(i), { ...C.defaults(tool(i)), ...o }), clean = r => r.main && !/NaN|undefined|Infinity/.test(JSON.stringify(r.main) + (r.svg || '') + JSON.stringify(r.steps) + JSON.stringify(r.table || '') + r.verdict[1]);
// الوحدات: مثال تطبيق rotor.zone: ‏180 غالون/د، 300 قدم، 65% → 16 kW
near('وحدات أمريكية', run('ppow', { Q: '180', 'Q~': 'US gpm', H: '300', 'H~': 'ft', eta: 65 }).raw.P, 15.6, .01); near('psi', run('p2h', { p: '14.5038', 'p~': 'psi' }).raw.p, 1, 1e-4);
// الفلنجات ASME B16.5
ok('عدد الصفوف', Object.entries(_.FT).every(([c, L]) => L.length === (c === '2500' ? 14 : 19))); ok('دائرة البراغي داخل القطر', Object.values(_.FT).flat().every(r => r.bc < r.OD && r.L > 80));
for (const [c, t, p] of [['150', 38, 19.6], ['150', 200, 13.8], ['300', 38, 51.1], ['300', 250, 41.9], ['600', 38, 102.2], ['900', 38, 153.3], ['1500', 38, 255.5], ['2500', 38, 425.8]]) near(`P ${c} ${t}`, _.rating(c, t), p, .002);
// ضغط اختبار الصمام مقابل بطاقة المهندس (مقرّبة): الجسم
for (const [c, b] of [['150', 30], ['300', 75], ['600', 150], ['900', 230], ['1500', 380]]) near('اختبار ' + c, run('flange', { c, n: '4' }).main.find(m => m[0] === 'اختبار جسم الصمام')[1], b, .03);
ok('6" 300: 12 برغي 3/4', (r => r.n === 12 && r.d === .75)(run('flange', {}).raw)); ok('2500 فوق 12 إنش مرفوض', run('flange', { c: '2500', n: '16' }).error); ok('ضغط زائد', run('flange', { c: '150', p: 30 }).verdict[0] === 'bad');
// الطرق المائي: فولاذ 150×7.1 → a قرابة 1300 م/ث، وجوكوفسكي
{ const r = run('hammer', { tc: 0 }).raw; ok('a فولاذ', r.a > 1200 && r.a < 1400); near('Δp', r.dp, 998 * r.a * 1.5 / 1e5, 1e-9); ok('PE أبطأ', run('hammer', { mt: 'pe', t: 13.6 }).raw.a < 450); }
// الخزانات
near('أسطواني قائم', run('tank', { sh: 'vc', D: 2, H: 4, h: 4 }).raw.V, Math.PI * 4, 1e-9); near('أفقي نصف', run('tank', { sh: 'hc', D: 2, A: 3, h: 1 }).raw.Vn, Math.PI * 3 / 2, 1e-6); near('صندوق', run('tank', { sh: 'bx', A: 2, B: 3, H: 2, h: 1 }).raw.Vn, 6, 1e-9);
near('خزان ضغط', run('ptank', { Q: 6, pon: 2.5, poff: 4, P: 1.5 }).raw.Vt, 6000 / 60 * 60 / 20 / 4 * 5 / 1.5, 1e-9);
// الشمسي: الجهد ضمن المجال
for (const P of [1.1, 3, 7.5, 15, 30, 55]) for (const sys of ['380', '220']) { const r = run('solar', { P, sys }); if (r.error) continue; ok('شمسي ' + P + sys, clean(r) && r.raw.n === r.raw.st * r.raw.ser); }
// التكييف
for (const ew of ['1', '2', '4']) for (const rf of ['top', 'mid', 'ins']) { const r = run('acload', { ew, rf }); ok('حمل ' + ew + rf, clean(r) && r.raw.kW * 1000 / 20 > 60 && r.raw.kW * 1000 / 20 < 450); }
ok('عزل السقف يقلل', run('acload', { rf: 'ins' }).raw.kW < run('acload', { rf: 'top' }).raw.kW);
for (const tr of [5, 2, -18, -25]) for (const pr of ['veg', 'meat', 'ice', 'gen']) { const r = run('cold', { tr, pr, pt: tr < -5 ? '150' : '100' }); ok('غرفة ' + tr + pr, clean(r) && r.raw.kW > .3 && r.raw.kW < 40); }
ok('التجميد أكبر', run('cold', { tr: -18, pt: '150' }).raw.kW > run('cold', { tr: 2 }).raw.kW);
ok('الإنفرتر أوفر', run('acrun', { ty: 'inv', src: 'g' }).raw.E < run('acrun', { ty: 'fix', src: 'g' }).raw.E);
// جيب المهندس
near('6" SCH40 وزن', run('sch', { n: '6', s: '40' }).raw.t, 7.11, 1e-9); near('وزن أنبوب', run('wt', { s: 'pp', d: 168.3, t: 7.11, L: 1 }).raw.kgm, 28.26, .003); near('صاج 10مم', run('wt', { s: 'pl', t: 10 }).raw.kgm, 78.5, 1e-9);
near('تحويل', +run('units', { u: 'p.bar', x: 1 }).main.find(m => m[0] === 'psi')[1], 14.504, 1e-4); near('حرارة', +run('units', { u: 'temp.f', x: 212 }).main[0][1], 100, 1e-9);
near('HRC 30 ← HB 285', +run('hard', { s: 'hb', x: 285 }).main[2][1], 29.8, .01);
for (const t of ['solar', 'sub', 'peco', 'hammer', 'ptank', 'tank', 'flange', 'p2h', 'acload', 'cold', 'acrun', 'units', 'wt', 'sch', 'hard', 'mats']) { const f = tool(t).fields.find(x => x.t === 'sel' && x.k !== 'win'); for (const o of f ? f.o : [[null]]) { const r = run(t, f ? { [f.k]: o[0] } : {}); ok(`نظيف ${t} ${o[0]}`, r.error || clean(r)); } }
for (const c of ['150', '300', '600', '900', '1500', '2500']) for (const s of ['1/2', '2', '6', '12', '24']) { const r = run('flange', { c, n: s }); ok('flange ' + c + s, (c === '2500' && s === '24') ? !!r.error : clean(r)); }
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
