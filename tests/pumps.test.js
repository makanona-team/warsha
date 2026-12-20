// اختبارات المضخات والمحركات. التشغيل: node tests/pumps.test.js
const C = require('../app/src/main/assets/www/pumps.js'), _ = C._; let bad = 0, n = 0;
const near = (name, g, e, t = .005) => { n++; if (!(Math.abs(g - e) <= Math.abs(e) * t + 1e-9)) { bad++; console.log('✗', name, g, 'المتوقع', e); } }, ok = (name, c) => { n++; if (!c) { bad++; console.log('✗', name); } };
const tool = id => C.tools.find(t => t.id === id), run = (id, o = {}) => C.run(tool(id), { ...C.defaults(tool(id)), ...o });
// كولبروك: المعادلة الضمنية نفسها، والجريان الصفحي، وقيمة مخطط مودي
for (const [Re, rr] of [[5e3, .01], [1e5, 4.5e-4], [1e6, 1e-5], [1e7, .02]]) { const f = _.colebrook(Re, rr); near('كولبروك ' + Re, 1 / Math.sqrt(f), -2 * Math.log10(rr / 3.7 + 2.51 / (Re * Math.sqrt(f))), 1e-9); } near('صفحي', _.colebrook(1000, .01), .064); near('مودي Re=1e5 e/D=0.001', _.colebrook(1e5, .001), .0222, .01);
// حساب يدوي: 50 م³/س في 100 مم => v=1.768
const p = _.pipe(50, 100, 100, 0, .045, 1); near('السرعة', p.v, 1.7684, .001); near('رينولدز', p.Re, 176839, .001); near('ضياع 100م', p.hf, p.f * 1000 * 1.7684 ** 2 / 19.62, .001);
const t = run('tdh', { sm: 0 }); near('الساكن', t.raw.st, 22); near('المجموع', t.raw.H, 22 + t.raw.hs + t.raw.hd, 1e-9); near('ضغط كرفع', run('tdh', { pd: 2 }).raw.st - 22, 2e5 / 998 / 9.81); ok('جاذبية', !!run('tdh', { zs: 50, zd: 0 }).error);
// القدرة: 50 م³/س × 40 م => 5.44 kW
const w = run('ppow'); near('هيدروليكية', w.raw.Ph, 998 * 9.81 * 50 * 40 / 3.6e6); near('عمود', w.raw.P, 7.77, .002); ok('محرك 11', w.raw.k === 11); near('nq', w.raw.nq, 2900 * Math.sqrt(50 / 3600) / 40 ** .75);
// جداول بخار الماء: 20° 0.02339، 60° 0.1995، 80° 0.4741 بار. والجو: 1500م 0.8456
near('بخار 20', _.pvap(20), .02339, .01); near('بخار 60', _.pvap(60), .1995, .01); near('بخار 80', _.pvap(80), .4741, .01); near('جو 1500', _.patm(1500), .8456, .001); const s = run('npsh', { alt: 0, t: 20, z: 0, hf: 0 }); near('NPSH على البحر 20°', s.raw.A, 10.1, .01); const q = run('npsh'); near('عمق السحب الحدّي', run('npsh', { z: q.raw.zm }).raw.A, 4, 1e-6); ok('غليان', !!run('npsh', { fl: 'own', pv: 2 }).error);
// نقطة التشغيل: منحنى H=60−0.01Q² وخط H=20+0.006Q² => Q=50، H=35
const P0 = [0, 20, 40, 60].map(x => ({ q: x, h: 60 - .01 * x * x, e: 3 * x - .03 * x * x })), o = { pt: P0, Hst: 20, Q0: 50, h0: 15 }; const a = run('popt', o); near('Q', a.raw.Q, 50, 1e-4); near('H', a.raw.H, 35, 1e-4); near('BEP', a.raw.bep, 50, 1e-4); near('η', a.raw.eta, 75, 1e-4);
const par = run('popt', { ...o, arr: 'p' }); near('توازي', par.raw.Q, Math.sqrt(40 / .0085), 1e-4); near('واحدة وحدها', par.raw.one, 50, 1e-4); near('توالي', run('popt', { ...o, arr: 's', }).raw.Q || 0, Math.sqrt(100 / .026), 1e-4); ok('رفع غير كاف', !!run('popt', { ...o, Hst: 70 }).error); ok('نقاط مكررة', !!run('popt', { pt: [{ q: 1, h: 1, e: 0 }, { q: 1, h: 2, e: 0 }, { q: 2, h: 1, e: 0 }] }).error);
const f = run('paff', { a: 50, b: 40 }); near('تشابه Q', f.raw.Q, 40); near('تشابه H', f.raw.H, 25.6); near('تشابه P', f.raw.P, 7.8 * .512); ok('تكبير مروحة', !!run('paff', { m: 'd', a: 200, b: 210 }).error);
// الفحص: مضخة مطابقة تماماً ثم رفع ناقص 6%
const g = (H, x = {}) => run('ptest', { Q: 50, n: 2900, dz: 0, Ds: 80, Dd: 80, ps: 0, pd: H * 998 * 9.81 / 1e5, I: 0, ...x }); near('رفع الفحص', g(40).raw.H, 40, 1e-6); ok('مقبول', g(40).raw.ver === 'ok'); ok('مرفوض 2B', g(37.6).raw.ver === 'bad'); ok('مقبول 3B', g(37.6, { gr: '3B' }).raw.ver === 'ok'); ok('تدفق بعيد', g(40, { Q: 40 }).raw.ver === 'warn'); near('تحويل السرعة', g(40, { n: 2800 }).raw.H2, 40 * (2900 / 2800) ** 2, 1e-6);
// المحرك: IE3 المنشور، وتيار 7.5 kW بأربعة أقطاب قرابة 15 A
[[.75, 80.7, 82.5, 78.9], [1.1, 82.7, 84.1, 81], [1.5, 84.2, 85.3, 82.5], [2.2, 85.9, 86.7, 84.3], [3, 87.1, 87.7, 85.6], [4, 88.1, 88.6, 86.8], [5.5, 89.2, 89.6, 88]].forEach(([k, ...e]) => [2, 4, 6].forEach((pl, i) => near(`IE3 ${k}/${pl}`, _.ie3(k, pl), e[i], 1e-9)));
const m = run('motor', { P: 5.8, poles: '4', ta: 40, alt: 0 }); ok('7.5 kW', m.raw.k === 7.5); near('تيار 7.5', m.raw.In, 14.5, .05); near('سرعة', m.raw.n, 1455); ok('تخفيض يرفع الحجم', run('motor', { P: 5.8, poles: '4', ta: 55, alt: 2000 }).raw.k === 11); near('تخفيض 50° و2000م (Nidec 0.85)', run('motor', { ta: 50, alt: 2000 }).raw.kt, .85, .01); ok('أكبر من الجدول', !!run('motor', { P: 400 }).error);
// الكابل: جداول منشورة وهبوط يدوي
ok('XLPE مدفون', _.AMP.xD.slice(1, 8).join() === '28,36,44,58,75,96,115'); ok('PVC مدفون', _.AMP.pD.slice(1, 8).join() === '24,30,38,50,64,82,98'); ok('XLPE هواء', _.AMP.xE.slice(1, 13).join() === '32,42,54,75,100,127,158,192,246,298,346,399'); ok('PVC هواء', _.AMP.pE.slice(1, 13).join() === '25,34,43,60,80,101,126,153,196,238,276,319'); ok('جداول كاملة', Object.values(_.AMP).every(x => x.length === 16));
const c1 = run('cable', { I: 30, L: 10, ta: 30, mg: 1, st: 'vfd' }); ok('حمولة تحدد', c1.raw.S === 2.5); const c2 = run('cable', { I: 30, L: 300, ta: 30, mg: 1, st: 'vfd' }); ok('هبوط يحدد', c2.raw.S > 10 && c2.raw.d <= 3); near('هبوط يدوي', c2.raw.d, Math.sqrt(3) * 30 * 300 * (.0225 / c2.raw.S * .85 + 8e-5 * Math.sqrt(1 - .7225)) / 4, 1e-6); ok('لا يكفي', !!run('cable', { I: 900 }).error);
const e = run('energy'); near('طاقة نوعية', e.raw.sp, 998 * 9.81 * 40 / 3.6e6 / .63); near('سنوي', e.raw.E, e.raw.P * 3300, 1e-9);
C.tools.forEach(x => ok('صنف زر داخل رسم ' + x.id, !/class="(go|b|row|c|s|f|li|big)"[^>]*\/>/.test(run(x.id).svg)));
// كل الأدوات: القيم الأولى بلا NaN، والانتقالات إلى حقول موجودة
C.tools.filter(x => x.grp).forEach(x => { const r = run(x.id); ok('افتراضي ' + x.id + ' ' + (r.error || JSON.stringify(r.errs) || ''), r.main && !/NaN|undefined|∞/.test(JSON.stringify(r))); (r.next || []).forEach(([id, , v]) => { const T = tool(id), D = C.defaults(T); ok('انتقال ' + id, T && Object.keys(v).every(k => k in D)); const z = C.run(T, { ...D, ...v }); ok(`قيم ${x.id}→${id}`, !!z.main); }); });
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
