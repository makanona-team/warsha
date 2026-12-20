// اختبارات محرك الحسابات مقابل قيم مرجعية أو حلول تحليلية. التشغيل: node tests/calc.test.js
const C = require('../app/src/main/assets/www/calc.js'), _ = C._;
let bad = 0, n = 0;
const near = (name, got, exp, tol = .005) => { n++; const ok = Math.abs(got - exp) <= Math.abs(exp) * tol + 1e-9; if (!ok) { bad++; console.log('✗', name, got, 'المتوقع', exp); } };
const eq = (name, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('✗', name, a, b); } };
const tool = id => C.tools.find(t => t.id === id), run = (id, o) => C.run(tool(id), { ...C.defaults(tool(id)), ...o });

// التوافقات: قيم جداول ISO 286-2
const S = (D, c, g, a, b) => eq(`${D}${c}${g}`, _.shaftTol(D, c, g), [a, b]), H = (D, c, g, a, b) => eq(`${D}${c}${g}`, _.holeTol(D, c, g), [a, b]);
S(50, 'g', 6, -9, -25); S(50, 'f', 7, -25, -50); S(50, 'k', 6, 18, 2); S(50, 'p', 6, 42, 26); S(50, 's', 6, 59, 43); S(25, 'h', 6, 0, -13); S(25, 'n', 6, 28, 15); S(100, 's', 6, 93, 71); S(60, 'r', 6, 60, 41); S(40, 'c', 11, -120, -280); S(20, 'e', 8, -40, -73); S(10, 'm', 6, 15, 6); S(200, 'u', 6, 265, 236); S(30, 'k', 8, 33, 0);
H(50, 'H', 7, 25, 0); H(25, 'K', 7, 6, -15); H(25, 'P', 7, -14, -35); H(25, 'N', 7, -7, -28); H(25, 'M', 7, 0, -21); H(25, 'S', 7, -27, -48); H(25, 'K', 8, 10, -23); H(50, 'G', 7, 34, 9); H(50, 'F', 8, 64, 25); H(50, 'JS', 7, 12.5, -12.5); H(50, 'N', 9, 0, -62); H(3, 'K', 7, 0, -10); H(3, 'P', 7, -6, -16); H(80, 'P', 7, -21, -51); H(300, 'M', 6, -9, -41); H(100, 'D', 10, 260, 120);
const f1 = run('fits', { D: 50 }); near('H7/g6 max', f1.raw.max, 50); near('H7/g6 min', f1.raw.min, 9);

// الأعمدة: مثال Shigley 7-1 (d=1.1in, M=1260, T=1100 lbf·in, Kf=1.58, Kfs=1.37, Sut=105, Sy=82 kpsi) => nf≈1.63, ny≈4.5
const IN = 25.4, LB = 112.985, KP = 6.894757;
const Se = _.endur(105 * KP, 1.1 * IN, 'mach', '99'); near('Se Shigley 7-1', Se / KP, 29.3, .015);
near('nf Shigley 7-1', _.goodman(1.1 * IN, 1260 * LB, 1100 * LB, 1.58, 1.37, 29.3 * KP, 105 * KP), 1.626, .005);
near('ny Shigley 7-1', _.yieldN(1.1 * IN, 1260 * LB, 1100 * LB, 1.58, 1.37, 82 * KP), 4.5, .005);
const s1 = run('shaft', { ld: [{ x: 200, Fv: 1000, Fh: 0 }], T: 0, d: 30 }); near('RA', s1.raw.RA, 500); near('M=PL/4', s1.raw.Mx, 100000);
near('سهم PL³/48EI', s1.raw.def, 1000 * 400 ** 3 / (48 * 210000 * Math.PI * 30 ** 4 / 64), .002);
const s2 = run('shaft', { L: 500, a: 0, b: 400, ld: [{ x: 500, Fv: 1000, Fh: 0 }], T: 0 }); near('كابولي RB', s2.raw.RB, 1250); near('كابولي RA', s2.raw.RA, 250); near('كابولي M', s2.raw.Mx, 100000);
near('سهم الكابولي Pa²(L+a)/3EI', s2.raw.def, 1000 * 1e4 * 500 / (3 * 210000 * Math.PI * 40 ** 4 / 64), .004);
const s3 = run('shaft', { d: s1.raw.dmin, ld: [{ x: 200, Fv: 1000, Fh: 0 }], T: 0 }); near('dmin يحقق الأمان', s3.raw.n, 2, .001);
const s4 = run('shaft', { ld: [{ x: 200, Fv: 600, Fh: 800 }], T: 0 }); near('محصلة المستويين', s4.raw.Mx, 100000);

// نقل الحركة
const d1 = run('drive', { P: 7.5, n: 1450, st: [{ ty: 'gear', i: 4, e: 98 }] }); near('T1', d1.raw.sh[0].T, 49.4, .001); near('n2', d1.raw.sh[1].n, 362.5); near('T2', d1.raw.sh[1].T, 193.6, .001);
// الخوابير: d=40 => 12×8, t1=5
const k1 = run('key', { T: 200, d: 40, L: 50, KA: 1 }); eq('12×8', [k1.raw.b, k1.raw.h], [12, 8]); near('p', k1.raw.p, 2 * 200000 / (40 * 3 * 38)); near('tau', k1.raw.tau, 2 * 200000 / (40 * 12 * 38));
eq('حد القطر 30 => 8×7', [run('key', { d: 30 }).raw.b, run('key', { d: 30.1 }).raw.b], [8, 10]); eq('قطر 6 مرفوض', !!run('key', { d: 6 }).errs, true);
// البيرنغات: مثال ISO 281: f0Fa/C0 مطابق لصف الجدول
const b1 = run('bearing', { b: '6206', Fr: 2500, n: 1450 }); near('L10h', b1.raw.h, (20300 / 2500) ** 3 * 1e6 / 60 / 1450);
const e1 = _.eqLoad(1000, 1000, 14000 / 1.03, 14); near('Y=1.55', e1.Y, 1.55, .001); near('P', e1.P, .56 * 1000 + 1.55 * 1000, .001);
near('تحت e يُهمل المحوري', _.eqLoad(1000, 200, 14000 * 200 / 1030, 14).P, 1000);
// الثني: t=2, r=2, K=0.44, 90° => BA=4.524, BD=3.476
const L1 = run('bend', { pr: 'L', t: 2, r: 2, km: 'own', K: .44, lg: [{ l: 50, a: 0 }, { l: 50, a: 90 }] }); near('فرد L', L1.raw.L, 100 - (8 - Math.PI / 2 * 2.88), 1e-5); near('خط الثني في المنتصف', L1.raw.lines[0], L1.raw.L / 2, 1e-6);
near('K عند r/t=1 (DIN 6935)', _.Kauto(2, 2), .325); near('K عند r/t=5', _.Kauto(10, 2), .4997, .002);
// الأرقام العربية والأخطاء
near('٢٫٥', C.num('٢٫٥'), 2.5); eq('نص', isNaN(C.num('abc')), true); eq('فارغ', !!run('drive', { P: '' }).errs.P, true); eq('ضلع قصير', !!run('bend', { lg: [{ l: 3, a: 0 }, { l: 50, a: 90 }] }).error, true);
// كل الحروف والدرجات والمدى بلا NaN
for (const D of [1, 3, 3.5, 10, 18, 24, 24.1, 80, 119, 250, 315, 499, 500]) for (const c of ['C', 'D', 'E', 'F', 'G', 'H', 'JS', 'K', 'M', 'N', 'P', 'R', 'S', 'U']) for (const g of [5, 6, 7, 8, 9, 10, 11, 12]) { n++; const t = [..._.shaftTol(D, c.toLowerCase(), g)]; try { t.push(..._.holeTol(D, c, g)); } catch (e) { if (!e.user) throw e; } if (t.some(x => !isFinite(x))) { bad++; console.log('✗ NaN', D, c, g); } }
C.tools.forEach(t => { n++; const r = C.run(t, C.defaults(t)); if (r.errs || r.error || !r.svg || /NaN|undefined/.test(JSON.stringify(r))) { bad++; console.log('✗ افتراضي', t.id, r.errs || r.error || 'NaN'); } });
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
