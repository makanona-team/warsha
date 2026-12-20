// المسننات العدلة: تصميم زوج، التعرف على مسنن مكسور، وورقة تصنيع. يعتمد على calc.js و geo.js
(function (root) {
'use strict';
const C = typeof module !== 'undefined' ? require('./calc.js') : root.Calc, G = typeof module !== 'undefined' ? require('./geo.js') : root.Geo;
const { fail, fmt, T, Ln, svg, dimH } = C._h, PI = Math.PI, A20 = PI / 9, rad = d => d * PI / 180, inv = a => Math.tan(a) - a;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const M1 = [.5, .6, .8, 1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 16, 20, 25], M2 = [1.125, 1.375, 1.75, 2.25, 2.75, 3.5, 4.5, 5.5, 7, 9, 11, 14, 18, 22];
const DP = [3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24, 32];
// σFlim و σHlim تقريبية من علاقات القساوة في ISO 6336-5، جودة MQ. [الاسم, σFlim, σHlim, E, مقسّى السطح]
const GM = {
  gg: ['حديد زهر GJL-250', 60, 345, 118000], gs: ['حديد مطاوع GJS-600', 195, 540, 173000], c45n: ['C45 مُعاير (190 HB)', 155, 380, 206000], c45q: ['C45 مُقسّى ومراجع (210 HV)', 210, 550, 206000],
  cr42: ['42CrMo4 مُقسّى ومراجع (300 HV)', 310, 765, 206000], cr42h: ['42CrMo4 أسنان مقسّاة بالتحريض (53 HRC)', 360, 1150, 206000, 1], mn16: ['16MnCr5 مكربن ومقسّى (60 HRC)', 430, 1450, 206000, 1], own: ['مادة أخرى، أدخل قيمها', 0, 0, 0],
};
const QF = { grd: ['مجلّخ', v => Math.sqrt((5.56 + Math.sqrt(v)) / 5.56), .92, 40], hob: ['مفروز بالهوب', v => (3.56 + Math.sqrt(v)) / 3.56, .85, 15], mil: ['فريزة عادية', v => (6.1 + v) / 6.1, .85, 6] };

// معاملا شكل السن وتركيز الإجهاد عند جذره، تحميل عند الرأس: ISO 6336-3 الطريقة C، أداة hfP=1.25 و ρfP=0.38
const tooth = (z, x = 0) => {
  const t = Math.tan(A20), c = Math.cos(A20), r = .38, hf = 1.25, E = PI / 4 - hf * t - (1 - Math.sin(A20)) * r / c, g = r - hf + x, H = 2 / z * (PI / 2 - E) - PI / 3; let o = PI / 6; for (let i = 0; i < 60; i++) o = 2 * g / z * Math.tan(o) - H;
  const sF = z * Math.sin(PI / 3 - o) + Math.sqrt(3) * (g / Math.cos(o) - r), rF = r + 2 * g * g / (Math.cos(o) * (z * Math.cos(o) ** 2 - 2 * g)), da = z + 2 + 2 * x, aa = Math.acos(z * c / da), ga = (PI / 2 + 2 * x * t) / z + inv(A20) - inv(aa), aF = aa - ga;
  const hF = .5 * ((Math.cos(ga) - Math.sin(ga) * Math.tan(aF)) * da - z * Math.cos(PI / 3 - o) - (g / Math.cos(o) - r)), L = sF / hF, q = sF / 2 / rF;
  return { YF: 6 * hF * Math.cos(aF) / (sF * sF * c), YS: (1.2 + .13 * L) * Math.pow(q, 1 / (1.21 + 2.3 / L)) };
};
const eps = (z1, z2) => { const c = Math.cos(A20), f = z => Math.sqrt((z + 2) ** 2 - (z * c) ** 2); return (f(z1) + f(z2) - (z1 + z2) * Math.sin(A20)) / (2 * PI * c); };
const gm = (v, k) => v[k] === 'own' ? ['مادتك', v.oF, v.oH, v.oE] : GM[v[k]];
const rate = v => { // إجهادات الزوج وأمانه
  const { m, z1, z2, b } = v, d1 = m * z1, d2 = m * z2, T1 = v.mode === 't' ? v.T : 9550 * v.P / v.n, vel = PI * d1 * v.n / 60000, Ft = 2000 * T1 / d1, Q = QF[v.q], Kv = Q[1](vel), K = v.KA * Kv * v.KH, ea = eps(z1, z2), u = z2 / z1;
  const a = gm(v, 'm1'), w = gm(v, 'm2'), Ye = .25 + .75 / ea, Ze = Math.sqrt((4 - ea) / 3), ZE = Math.sqrt(1 / (PI * .91 * (1 / a[3] + 1 / w[3]))), ZH = Math.sqrt(2 / (Math.cos(A20) ** 2 * Math.tan(A20)));
  const sH = ZH * ZE * Ze * Math.sqrt(K * Ft / (b * d1) * (u + 1) / u), g = [[z1, a], [z2, w]].map(([z, M]) => { const y = tooth(z), sF = K * Ft / (b * m) * y.YF * y.YS * Ye, YX = m <= 5 ? 1 : M[4] ? Math.max(.8, 1.05 - .01 * m) : Math.max(.85, 1.03 - .006 * m); return { z, ...y, sF, SF: 2 * M[1] * YX * (v.idl === 'y' ? .7 : 1) / sF, SH: M[2] * Q[2] / sH }; });
  return { d1, d2, T1, vel, Ft, Fr: Ft * Math.tan(A20), Kv, K, ea, u, ZE, ZH, Ze, Ye, sH, g, q: Math.min(...g.map(x => Math.min(x.SF / v.SF, (x.SH / v.SH)))) };
};
const PRE = {
  def: ['افتراضي', { P: 5.5, n: 1450, m: 3, z1: 20, z2: 60, b: 40, ds1: 30, ds2: 45, m1: 'cr42', m2: 'cr42', q: 'hob', KA: 1.25 }],
  red: ['مخفّض سرعة', { P: 4, n: 1450, m: 3, z1: 18, z2: 90, b: 36, ds1: 28, ds2: 50, m1: 'cr42', m2: 'cr42', q: 'hob', KA: 1.25 }],
  fast: ['سرعة عالية', { P: 7.5, n: 2900, m: 2, z1: 27, z2: 54, b: 25, ds1: 28, ds2: 35, m1: 'mn16', m2: 'mn16', q: 'grd', KA: 1.1 }],
  hvy: ['حمل ثقيل', { P: 30, n: 970, m: 6, z1: 19, z2: 76, b: 70, ds1: 55, ds2: 90, m1: 'mn16', m2: 'mn16', q: 'hob', KA: 1.75 }],
  fine: ['دقة', { P: .75, n: 1450, m: 1.5, z1: 30, z2: 75, b: 15, ds1: 18, ds2: 25, m1: 'cr42', m2: 'cr42', q: 'grd', KA: 1 }],
};
const mats = Object.entries(GM).map(([k, v]) => [k, v[0]]), isOwn = v => v.m1 === 'own' || v.m2 === 'own';
const pth = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z', outl = (z, r, s = 1) => { const c = Math.cos(r), q = Math.sin(r), m = s; return G.gear(z, m, .006 + .15 / z / 4, z > 60 ? 2 : 4).map(([a, b]) => [a * c - b * q, a * q + b * c]); };

const gear = {
  id: 'gear', icon: '⚙️', name: 'تصميم المسننات', desc: 'زوج مسننات عدلة يدور أمامك، مع أمان الانحناء والتماس', kw: 'ترس تروس جير علبة سرعة gear', preset: 'pre',
  fields: [
    { k: 'pre', l: 'ابدأ من', t: 'sel', d: 'def', o: Object.entries(PRE).map(([k, v]) => [k, v[0]]).concat([['own', 'قيمي الخاصة']]), set: v => { if (PRE[v.pre]) Object.assign(v, PRE[v.pre][1], { mode: 'p' }); } },
    { k: 'mode', l: 'المعلوم عند المسنن القائد', t: 'sel', o: [['p', 'القدرة'], ['t', 'العزم']], d: 'p' },
    { k: 'P', l: 'القدرة', u: 'kW', d: 5.5, min: 0, ex: 1, show: v => v.mode === 'p' }, { k: 'T', l: 'العزم', u: 'N·m', d: 36, min: 0, ex: 1, show: v => v.mode === 't' }, { k: 'n', l: 'سرعة القائد', u: 'rpm', d: 1450, min: 0, ex: 1 },
    { k: 'm', l: 'الموديول', u: 'mm', d: 3, min: .3, max: 25 }, { k: 'b', l: 'عرض السن', u: 'mm', d: 40, min: 0, ex: 1 },
    { k: 'z1', l: 'أسنان القائد', u: 'z₁', d: 20, min: 12, max: 200, int: 1 }, { k: 'z2', l: 'أسنان التابع', u: 'z₂', d: 60, min: 12, max: 200, int: 1 },
    { k: 'ds1', l: 'قطر محور القائد', u: 'mm', d: 30, min: 1 }, { k: 'ds2', l: 'قطر محور التابع', u: 'mm', d: 45, min: 1 },
    { k: 'm1', l: 'مادة القائد', t: 'sel', o: mats, d: 'cr42' }, { k: 'm2', l: 'مادة التابع', t: 'sel', o: mats, d: 'cr42' },
    { k: 'oF', l: 'حد تعب الانحناء σFlim', u: 'MPa', d: 200, min: 10, show: isOwn }, { k: 'oH', l: 'حد تعب التماس σHlim', u: 'MPa', d: 550, min: 50, show: isOwn }, { k: 'oE', l: 'معامل المرونة E', u: 'MPa', d: 206000, min: 1000, show: isOwn },
    { k: 'KA', l: 'معامل الخدمة', u: 'KA', d: 1.25, min: 1, max: 4, h: '1 حمل منتظم، 1.25 صدمات خفيفة، 1.75 شديدة' },
    { k: 'q', l: 'طريقة التصنيع', t: 'sel', o: Object.entries(QF).map(([k, v]) => [k, v[0]]), d: 'hob', adv: 1 }, { k: 'idl', l: 'حمل السن', t: 'sel', o: [['n', 'باتجاه واحد'], ['y', 'باتجاهين (مسنن وسيط أو عكس دوران)']], d: 'n', adv: 1 },
    { k: 'KH', l: 'معامل توزع الحمل على العرض', u: 'KHβ', d: 1.3, min: 1, max: 3, adv: 1, h: '1.1 تركيب دقيق بين بيرنغين، 1.3 معتاد، 1.6 مسنن طرفي' }, { k: 'SF', l: 'الأمان المطلوب للانحناء', u: '', d: 1.5, min: 1, max: 6, adv: 1 }, { k: 'SH', l: 'الأمان المطلوب للتماس', u: '', d: 1.1, min: .8, max: 4, adv: 1 },
  ],
  calc(v) {
    const r = rate(v), { m, z1, z2, b } = v, a = m * (z1 + z2) / 2, n2 = v.n * z1 / z2, T2 = r.T1 * r.u, [g1, g2] = r.g, warn = [], fix = [], ok = r.q >= 1;
    if (v.ds1 >= m * (z1 - 2.5)) fail(`محور القائد ${fmt(v.ds1)} مم أكبر من قطر جذر المسنن ${fmt(m * (z1 - 2.5))} مم. صغّر المحور أو زد الأسنان أو الموديول.`); if (v.ds2 >= m * (z2 - 2.5)) fail(`محور التابع ${fmt(v.ds2)} مم أكبر من قطر جذر المسنن ${fmt(m * (z2 - 2.5))} مم.`);
    // حلول مقترحة: موديول أكبر بالنسبة نفسها للعرض، أو عرض أكبر، أو مادة أقوى
    const set = (o, l) => fix.push(['gear', l, { ...o, pre: 'own' }]), M = M1.slice(3);
    if (!ok) {
      const q = M.find(x => x > m && rate({ ...v, m: x, b: Math.ceil(b / m * x) }).q >= 1); if (q) set({ m: q, b: Math.ceil(b / m * q) }, `✅ موديول ${q} وعرض ${Math.ceil(b / m * q)}`);
      for (let w = Math.ceil(b / 5) * 5 + 5; w <= Math.min(1.2 * r.d1, 16 * m); w += 5) if (rate({ ...v, b: w }).q >= 1) { set({ b: w }, `✅ عرض ${w} مم`); break; }
      const s = ['c45q', 'cr42', 'cr42h', 'mn16'].find(x => GM[x][2] >= Math.min(gm(v, 'm1')[2], gm(v, 'm2')[2]) && rate({ ...v, m1: x, m2: x }).q >= 1); if (s) set({ m1: s, m2: s }, `✅ مادة ${GM[s][0].split(' (')[0]}`);
      if (!fix.length) warn.push('لا يكفي تغيير واحد. زد عدد أسنان القائد، أو قسّم التخفيض على مرحلتين، ثم أعد المحاولة.');
    } else if (r.q > 1.5) { const q = M.find(x => x < m && v.ds1 < x * (z1 - 2.5) - 6 && rate({ ...v, m: x, b: Math.ceil(b / m * x) }).q >= 1); if (q) set({ m: q, b: Math.ceil(b / m * q) }, `↘️ أصغر: موديول ${q} وعرض ${Math.ceil(b / m * q)}`); }
    if (z1 < 17 || z2 < 17) warn.push('أقل من 17 سناً: أداة القطع تأكل من جذر السن وتضعفه. زد الأسنان أو اطلب مسنناً مصحّحاً.');
    if (r.ea < 1.2) warn.push(`نسبة التعشيق ${fmt(r.ea, 3)} أقل من 1.2، فقد يضرب المسنن ويعلو صوته.`);
    if (b / m < 6) warn.push(`العرض ضيق: ${fmt(b / m, 2)} أضعاف الموديول، والمعتاد 8 إلى 14.`); if (b > 1.25 * r.d1) warn.push(`العرض أكبر من قطر القائد، فيتركز الحمل على طرف السن إن مال العمود.`); else if (b / m > 16) warn.push(`العرض ${fmt(b / m, 2)} أضعاف الموديول، وهذا يحتاج محاذاة دقيقة.`);
    if (r.u > 6 || r.u < 1 / 6) warn.push('النسبة أكبر من 6 لمرحلة واحدة. الأفضل تقسيمها على مرحلتين.'); if (r.vel > QF[v.q][3]) warn.push(`السرعة ${fmt(r.vel, 3)} م/ث عالية لهذا التصنيع (حتى ${QF[v.q][3]}). اختر دقة أعلى.`);
    if (!M1.includes(m) && !M2.includes(m)) warn.push(`الموديول ${fmt(m)} غير قياسي، وقد لا تجد له فريزة.`);
    const dm = [r.T1, T2].map(t => Math.cbrt(16 * t * v.KA * 1000 / (PI * 25))); [[v.ds1, 'القائد'], [v.ds2, 'التابع']].forEach(([d, s], i) => { if (d < dm[i]) warn.push(`محور ${s} ${fmt(d)} مم أصغر من القطر الأولي ${fmt(dm[i], 3)} مم على هذا العزم. افحصه في حاسبة الأعمدة.`); });
    [[v.ds1, z1, 'القائد'], [v.ds2, z2, 'التابع']].forEach(([d, z, s]) => { const t = (m * (z - 2.5) - d) / 2 - d * .09; if (t < 2 * m) warn.push(`المعدن بين مجرى الخابور وجذر السن في ${s} رقيق (${fmt(Math.max(0, t), 2)} مم تقريباً). الأفضل ضعفا الموديول أو مسنن قطعة واحدة مع العمود.`); });
    const g = gcd(z1, z2), W = (z1 + 2) / 2 + (z1 + z2) / 2 + (z2 + 2) / 2, s = Math.min(330 / W, 168 / (Math.max(z1, z2) + 2)), x1 = 180 - W * s / 2 + (z1 + 2) / 2 * s, x2 = x1 + (z1 + z2) / 2 * s, y = 112, bad = q => q.SF < v.SF || q.SH < v.SH;
    const wh = (x, z, ds, ph, cls, dur, rv) => `<g transform="translate(${x.toFixed(1)} ${y})"><g class="spin" style="animation-duration:${dur}s${rv ? ';animation-direction:reverse' : ''}"><path d="${pth(outl(z, ph, s))}" class="${cls}"/><circle r="${(ds / m / 2 * s).toFixed(1)}" class="w"/><rect x="${(-ds / m * .13 * s).toFixed(1)}" y="${(-ds / m * .6 * s).toFixed(1)}" width="${(ds / m * .26 * s).toFixed(1)}" height="${(ds / m * .2 * s).toFixed(1)}" class="pk"/></g><circle r="${(z / 2 * s).toFixed(1)}" style="fill:none;stroke:var(--bad);stroke-dasharray:5 4"/></g>`;
    const D = 5, body = wh(x1, z1, v.ds1, 0, bad(g1) ? 'p1 gbad' : 'p1', D, 0) + wh(x2, z2, v.ds2, PI + PI / z2, bad(g2) ? 'p2 gbad' : 'p2', D * z2 / z1, 1) + T(x1, 16, `z₁ = ${z1}`, { c: 'b' }) + T(x2, 16, `z₂ = ${z2}`, { c: 'b' }) + dimH(x1, x2, 222, `a = ${fmt(a)} mm`);
    const q = Math.min(g1.SF, g2.SF), h = Math.min(g1.SH, g2.SH), cl = (x, n) => x >= n ? 'big ok' : x >= 1 ? 'big warn' : 'big bad';
    return {
      main: [['أمان انحناء السن', fmt(q, 3), '', cl(q, v.SF)], ['أمان سطح السن', fmt(h, 3), '', cl(h, v.SH)], ['النسبة', fmt(r.u), ''], ['سرعة التابع', fmt(n2), 'rpm'], ['العزم الداخل', fmt(r.T1), 'N·m'], ['العزم الخارج (بلا فواقد)', fmt(T2), 'N·m'], ['القدرة', fmt(r.T1 * v.n / 9550), 'kW'], ['المسافة بين المركزين', fmt(a), 'mm'], ['القوة المحيطية Ft', fmt(r.Ft), 'N'], ['القوة القطرية Fr', fmt(r.Fr), 'N'], ['إجهاد التماس', fmt(r.sH), 'MPa'], ['سرعة المحيط', fmt(r.vel, 3), 'm/s'], ['نسبة التعشيق', fmt(r.ea, 3), ''], ['أكبر عزم آمن للقائد', fmt(r.T1 * Math.min(q / v.SF, (h / v.SH) ** 2)), 'N·m']],
      table: { h: ['', 'القائد', 'التابع'], r: [['قطر الخطوة', fmt(r.d1), fmt(r.d2)], ['القطر الخارجي', fmt(m * (z1 + 2)), fmt(m * (z2 + 2))], ['قطر الجذر', fmt(m * (z1 - 2.5)), fmt(m * (z2 - 2.5))], ['إجهاد الانحناء', fmt(g1.sF, 3), fmt(g2.sF, 3)], ['أمان الانحناء', fmt(g1.SF, 3), fmt(g2.SF, 3)], ['أمان التماس', fmt(g1.SH, 3), fmt(g2.SH, 3)], ['قطر محور أولي', fmt(dm[0], 3), fmt(dm[1], 3)]] },
      verdict: ok ? ['ok', 'الزوج آمن على هذا الحمل.'] : [Math.min(q, h) >= 1 ? 'warn' : 'bad', (q / v.SF < h / v.SH ? 'الأسنان معرّضة للكسر من الجذر.' : 'سطح الأسنان معرّض للتنقّر والتآكل.') + (fix.length ? ' اضغط حلاً لتطبيقه:' : '')],
      next: [...fix, ['gcut', 'ورقة القائد', { m, z: z1, b, d: v.ds1, x: 0 }], ['gcut', 'ورقة التابع', { m, z: z2, b, d: v.ds2, x: 0 }], ['shaft', 'افحص محور القائد', { L: 200, a: 0, b: 200, ld: [{ x: 100, Fv: Math.round(r.Fr * v.KA), Fh: Math.round(r.Ft * v.KA) }], T: +(r.T1 * v.KA).toFixed(1), t1: 0, t2: 100, d: v.ds1 }]],
      note: `مسننات عدلة خارجية بزاوية ضغط 20° بلا تصحيح. الحساب بمعادلات ISO 6336 المبسّطة لعمر طويل، وحدود المواد تقريبية لجودة عادية، فلا يغني عن فحص كامل لعلبة سرعة حرجة.${g > 1 ? ` عددا الأسنان لهما قاسم مشترك ${g}، ولتآكل أكثر انتظاماً جرّب ${z2 + 1} بدل ${z2}.` : ''}`,
      warn, steps: [['القوة المحيطية', 'Ft = 2000 · T₁ / d₁', `2000 × ${fmt(r.T1)} / ${fmt(r.d1)} = ${fmt(r.Ft)} N`], ['القوة القطرية', 'Fr = Ft · tan 20°', `${fmt(r.Fr)} N`], ['سرعة المحيط', 'v = π · d₁ · n / 60000', `${fmt(r.vel, 3)} m/s`], ['معاملات الحمل', 'K = KA · Kv · KHβ', `${fmt(v.KA)} × ${fmt(r.Kv, 3)} × ${fmt(v.KH)} = ${fmt(r.K, 3)}`], ['نسبة التعشيق', 'εα', fmt(r.ea, 3)],
        ['إجهاد انحناء القائد', 'σF = K · Ft / (b · m) · YFa · YSa · Yε', `${fmt(r.K, 3)} × ${fmt(r.Ft)} / (${fmt(b)} × ${fmt(m)}) × ${fmt(g1.YF, 3)} × ${fmt(g1.YS, 3)} × ${fmt(r.Ye, 3)} = ${fmt(g1.sF, 3)} MPa`], ['إجهاد انحناء التابع', '', `YFa = ${fmt(g2.YF, 3)} , YSa = ${fmt(g2.YS, 3)}  →  ${fmt(g2.sF, 3)} MPa`], ['أمان الانحناء', 'SF = 2 · σFlim / σF', `${fmt(g1.SF, 3)} , ${fmt(g2.SF, 3)}`], ['إجهاد التماس', 'σH = ZH · ZE · Zε · √(K · Ft / (b · d₁) · (u + 1) / u)', `${fmt(r.ZH, 3)} × ${fmt(r.ZE, 4)} × ${fmt(r.Ze, 3)} × √(…) = ${fmt(r.sH)} MPa`], ['أمان التماس', `SH = ${QF[v.q][2]} · σHlim / σH`, `${fmt(g1.SH, 3)} , ${fmt(g2.SH, 3)}`]],
      svg: svg(234, body, 'زوج المسننات المتعشق'), raw: { ...r, a, m, z1, z2, b, ds1: v.ds1, ds2: v.ds2, bad1: bad(g1), bad2: bad(g2) },
    };
  },
};

/* ========== القياس على عدة أسنان ========== */
const span = (m, z, x, al) => { // أكبر عدد أسنان مناسب يلامس الفكان فيه وسط جانب السن
  const rb = m * z * Math.cos(al) / 2, ra = m * (z + 2 + 2 * x) / 2, W = k => m * Math.cos(al) * (PI * (k - .5) + z * inv(al)) + 2 * x * m * Math.sin(al), at = k => Math.hypot(rb, W(k) / 2); let k = Math.max(2, Math.round(z * al / PI + .5 + 2 * x * Math.tan(al) / PI)); while (k > 2 && at(k) > ra - .1 * m) k--;
  return { k, W: W(k), rb, ra, fit: at(k) < ra };
};
// قطاع من المسنن مع فكي القدمة، الوسط للأعلى
const secSvg = (m, z, k, W, al, dims) => {
  const full = m * (z + 2), s = Math.max(210 / full, Math.min(300 / ((k + 3) * PI * m), 260 / full)), ra = full / 2 * s, cy = 46 + ra, rot = -PI / 2 + (k % 2 ? 0 : PI / z), rb = m * z * Math.cos(al) / 2 * s, yl = cy - rb, w = W / 2 * s, c = (r, cl) => `<circle cx="180" cy="${cy.toFixed(1)}" r="${(r * s).toFixed(1)}" ${cl}/>`;
  const p = G.gear(z, m * s, .004, z > 60 ? 2 : 5).map(([a, b]) => [180 + a * Math.cos(rot) - b * Math.sin(rot), cy + a * Math.sin(rot) + b * Math.cos(rot)]), jaw = (x, d) => `<rect x="${(d > 0 ? x : x - 12).toFixed(1)}" y="14" width="12" height="${(yl - 14 + m * s * .3).toFixed(1)}" class="pk"/>`;
  return `<path d="${pth(p)}" class="p1"/>` + c(m * z / 2, 'style="fill:none;stroke:var(--bad);stroke-dasharray:5 4"') + (dims.d ? c(dims.d / 2, 'class="w"') : '') + (W ? jaw(180 - w, -1) + jaw(180 + w, 1) + dimH(180 - w, 180 + w, 26, `W${k} = ${W.toFixed(2)}`) : '');
};
const gcut = {
  id: 'gcut', icon: '📋', name: 'ورقة تصنيع مسنن', desc: 'الأقطار وعمق السن والقياس بالقدمة ورقم الفريزة', kw: 'فريزة خراطة ترس تقسيم gear',
  fields: [
    { k: 'm', l: 'الموديول', u: 'mm', d: 3, min: .3, max: 25 }, { k: 'z', l: 'عدد الأسنان', u: 'z', d: 24, min: 8, max: 200, int: 1 }, { k: 'b', l: 'عرض السن', u: 'mm', d: 30, min: 0, ex: 1 }, { k: 'd', l: 'قطر الثقب', u: 'mm', d: 25, min: 0 },
    { k: 'al', l: 'زاوية الضغط', t: 'sel', o: [['20', '20° (المعتادة)'], ['14.5', '14.5° (قديمة)']], d: '20', adv: 1 }, { k: 'x', l: 'معامل التصحيح', u: 'x', d: 0, min: -.5, max: 1, adv: 1 }, { k: 'j', l: 'خلوص التعشيق', u: 'mm', d: 0, min: 0, max: 3, adv: 1, h: 'اتركه 0 ليُحسب تلقائياً' },
  ],
  calc(v) {
    const { m, z, x } = v, al = rad(+v.al), d = m * z, da = m * (z + 2 + 2 * x), df = m * (z - 2.5 + 2 * x), S = span(m, z, x, al), j = v.j || 2 / 3 * (.06 + .0005 * d + .03 * m), w = S.W - j / 2, warn = []; if (v.d >= df) fail(`الثقب ${fmt(v.d)} مم أكبر من قطر جذر المسنن ${fmt(df)} مم.`);
    const zm = 2 / Math.sin(al) ** 2 * (1 - x); if (z < zm - 3) warn.push(`أقل من ${Math.round(zm - 3)} سناً: يتآكل جذر السن أثناء القطع. زد التصحيح x إلى ${fmt(Math.max(0, (14 - z) / 17), 2)} أو أكثر.`); if (z < 12) warn.push('طقم الفرايز العادي يبدأ من 12 سناً. هذا المسنن يُقطع بالهوب.'); if (x) warn.push('المسنن المصحّح يُقطع بالهوب، ورقم الفريزة لا ينطبق عليه.'); if (!M1.includes(m) && !M2.includes(m)) warn.push(`الموديول ${fmt(m)} غير قياسي.`); if (!S.fit) warn.push('القياس على الأسنان غير موثوق لهذا العدد، فقس سماكة السن بدلاً منه.');
    const cut = z < 12 ? '—' : [[14, 1], [17, 2], [21, 3], [26, 4], [35, 5], [55, 6], [135, 7], [1e9, 8]].find(q => z < q[0])[1];
    const w0 = Math.floor(40 / z), rem = 40 % z, g = gcd(rem, z), q = z / g, hole = rem ? [15, 16, 17, 18, 19, 20, 21, 23, 27, 29, 31, 33, 37, 39, 41, 43, 47, 49].find(h => h % q === 0) : 0, idx = !rem ? `${w0} لفة كاملة` : hole ? `${w0 ? w0 + ' لفة و ' : ''}${rem / g * hole / q} فتحة على دائرة ${hole}` : 'يحتاج تقسيماً تفاضلياً';
    const kg = PI / 4 * (d * d - v.d * v.d) * v.b * 7.85e-6;
    return {
      main: [['القطر الخارجي', da.toFixed(2), 'mm', 'big'], [`القياس على ${S.k} أسنان`, w.toFixed(2), 'mm', 'big'], ['قطر الخطوة', d.toFixed(2), 'mm'], ['قطر الجذر', df.toFixed(2), 'mm'], ['قطر القاعدة', (2 * S.rb).toFixed(2), 'mm'], ['عمق السن', (2.25 * m).toFixed(2), 'mm'], ['سماكة السن عند الخطوة', (m * (PI / 2 + 2 * x * Math.tan(al)) - j / 2 / Math.cos(al)).toFixed(2), 'mm'], ['رقم فريزة الموديول', cut, ''], ['رأس التقسيم 40:1', idx, ''], ['القياس النظري بلا خلوص', S.W.toFixed(3), 'mm'], ['الوزن التقريبي (فولاذ)', fmt(kg, 3), 'kg']],
      verdict: ['info', `للتصنيع: خارجي ${da.toFixed(2)}، عمق ${(2.25 * m).toFixed(2)}، ثم افحص بالقدمة على ${S.k} أسنان: ${w.toFixed(2)} ± 0.02 مم.`],
      note: `خلوص التعشيق الكلي ${fmt(j, 2)} مم، نصفه من كل مسنن. ترقيم الفريزة من 1 إلى 8 هو ترقيم فرايز الموديول، أما فرايز DP فترقيمها معكوس.`, warn,
      steps: [['القطر الخارجي', 'da = m · (z + 2 + 2x)', `${fmt(m)} × ${fmt(z + 2 + 2 * x)} = ${da.toFixed(3)} mm`], ['قطر الجذر', 'df = m · (z − 2.5 + 2x)', `${df.toFixed(3)} mm`], ['عدد الأسنان بين الفكين', 'k ≈ z · α / 180° + 0.5', `${S.k}`], ['القياس النظري', 'W = m · cosα · [π(k − 0.5) + z · inv α] + 2·x·m·sinα', `${S.W.toFixed(3)} mm`], ['بعد خصم الخلوص', 'W − j / 2', `${S.W.toFixed(3)} − ${fmt(j / 2, 2)} = ${w.toFixed(3)} mm`], ['رأس التقسيم', '40 / z', `40 / ${z} = ${fmt(40 / z)}`]],
      svg: svg(220, secSvg(m, z, S.k, S.W, al, { d: v.d }), 'قياس المسنن على عدة أسنان'), raw: { m, z, x, b: v.b, ds1: v.d, k: S.k, W: S.W, rb: S.rb, da, df, cut, hole, w0, al },
    };
  },
};

/* ========== التعرف على مسنن مكسور ========== */
const gfind = {
  id: 'gfind', icon: '🔍', name: 'تعرّف على مسنن مكسور', desc: 'قس القطر الخارجي وعُدّ الأسنان فتعرف موديوله', kw: 'ترس بديل موديول صيانة gear',
  fields: [
    { k: 'z', l: 'عدد الأسنان', u: 'z', d: 24, min: 8, max: 200, int: 1, h: 'مع الأسنان المكسورة' }, { k: 'D', l: 'القطر الخارجي المقاس', u: 'mm', d: 77.9, min: 0, ex: 1 },
    { k: 'how', l: 'كيف قسته؟', t: 'sel', o: [['cal', 'بالقدمة من رأس سن إلى الرأس المقابل'], ['rad', 'من المركز إلى رأس سن، ثم ضربته باثنين']], d: 'cal' },
    { k: 'b', l: 'عرض السن', u: 'mm', d: 30, min: 0, ex: 1 }, { k: 'd', l: 'قطر الثقب', u: 'mm', d: 25, min: 0 },
    { k: 'a', l: 'المسافة بين المحورين', u: 'mm', d: 0, min: 0, adv: 1, h: 'للتأكيد، أو اتركها 0' }, { k: 'z2', l: 'أسنان المسنن الآخر', u: 'z₂', d: 0, min: 0, max: 500, int: 1, adv: 1 },
    { k: 'Wa', l: 'قياس على عدة أسنان', u: 'mm', d: 0, min: 0, adv: 1, h: 'مثلاً 3 أسنان سليمة' }, { k: 'Wb', l: 'القياس نفسه مع سن زائد', u: 'mm', d: 0, min: 0, adv: 1, h: 'الفرق بينهما يكشف زاوية الضغط' },
  ],
  calc(v) {
    const { z } = v, odd = z % 2 && v.how === 'cal', da = odd ? v.D / Math.cos(PI / 2 / z) : v.D, raw = da / (z + 2), warn = [], steps = [];
    if (odd) steps.push(['تصحيح العدد الفردي', 'da = M / cos(90° / z)', `${fmt(v.D, 5)} → ${fmt(da, 5)} mm`]); steps.push(['الموديول المحسوب', 'm = da / (z + 2)', `${fmt(da, 5)} / ${z + 2} = ${fmt(raw)} mm`]);
    const L = [...M1.map(m => ({ m, n: `موديول ${m}`, s: 0 })), ...M2.map(m => ({ m, n: `موديول ${m}`, s: .02 })), ...DP.map(p => ({ m: 25.4 / p, n: `DP ${p}`, s: .03, p }))].map(q => ({ ...q, da: q.m * (z + 2), e: (da - q.m * (z + 2)) / q.m })).sort((a, b) => Math.abs(a.e) + a.s - Math.abs(b.e) - b.s);
    const B = L[0], N = L[1], x = B.e / 2, good = Math.abs(B.e) <= .12; steps.push(['أقرب قياسي', 'الفرق / m', `${B.p ? 'DP ' + B.p : 'm = ' + B.m}  →  da = ${B.da.toFixed(2)} mm`]);
    if (good && Math.abs(N.e) < .15) warn.push(`${N.n} قريب أيضاً (قطره ${N.da.toFixed(2)} مم). أكّد بقياس المسافة بين المحورين من الخيارات المتقدمة.`); if (B.p) warn.push(`هذا مقاس إنكليزي (DP)، ولا يتعشق مع مسنن بالموديول ولو تقاربا.`);
    let al = '20'; if (v.Wa && v.Wb) { const pb = Math.abs(v.Wb - v.Wa), e = ['20', '14.5'].map(a => [a, Math.abs(pb - PI * B.m * Math.cos(rad(+a))) / pb]).sort((p, q) => p[1] - q[1])[0]; steps.push(['خطوة القاعدة', 'pb = W₂ − W₁ = π · m · cosα', `${fmt(pb)} mm  →  α = ${e[0]}°`]); if (e[1] < .012) al = e[0]; else warn.push('قياسا الأسنان لا يطابقان هذا الموديول. أعد القياس على أسنان سليمة.'); }
    if (v.a && v.z2) { const ma = 2 * v.a / (z + v.z2); steps.push(['من المسافة بين المحورين', 'm = 2a / (z₁ + z₂)', `${fmt(ma)} mm`]); if (Math.abs(ma - B.m) / B.m > .012) warn.push(`المسافة بين المحورين تعطي ${fmt(ma)} وليس ${fmt(B.m)}، فقد يكون الزوج مصحّحاً أو أن أحد القياسات خاطئ.`); else warn.push('المسافة بين المحورين تؤكد الموديول. ✓'); }
    const xs = good ? 0 : +x.toFixed(2), d = B.m * z; if (v.d >= B.m * (z - 2.5)) fail('قطر الثقب أكبر من جذر المسنن. راجع القياسات.');
    const S = span(B.m, z, 0, rad(+al));
    return {
      main: [['المقاس', B.p ? `DP ${B.p}` : fmt(B.m), B.p ? '' : 'موديول', good ? 'big ok' : 'big warn'], ['قطر الخطوة', d.toFixed(2), 'mm', 'big'], ...(B.p ? [['الموديول المكافئ', fmt(B.m, 5), 'mm']] : []), ['القطر الخارجي النظري', B.da.toFixed(2), 'mm'], ['الفرق عن قياسك', (da - B.da).toFixed(2), 'mm'], ['عمق السن', (2.25 * B.m).toFixed(2), 'mm'], ['زاوية الضغط', al + '°' + (v.Wa && v.Wb ? '' : ' (مفترضة)'), '']],
      table: { h: ['الاحتمال', 'القطر الخارجي', 'الفرق mm'], r: L.slice(0, 4).map(q => [q.p ? 'DP ' + q.p : 'm ' + q.m, q.da.toFixed(2), (da - q.da).toFixed(2)]) },
      verdict: good ? ['ok', `اطلب من الخراط: ${B.n}، ${z} سناً، زاوية ${al}°، عرض ${fmt(v.b)} مم، ثقب ${fmt(v.d)} مم.`] : ['warn', `لا يطابق قياسياً تماماً. الأقرب ${B.n}، وقد يكون مصحّحاً (x ≈ ${fmt(x, 2)}) أو متآكلاً أو أن القياس غير دقيق.`],
      next: [['gcut', 'ورقة التصنيع', { m: +B.m.toFixed(4), z, b: v.b, d: v.d, al, x: Math.max(-.5, Math.min(1, xs)) }]],
      note: 'للأسنان العدلة فقط. إن كانت الأسنان مائلة فلا تعتمد هذه النتيجة. السن المتآكل يعطي قطراً أصغر قليلاً من الأصلي.', warn, steps,
      svg: svg(220, secSvg(B.m, z, S.k, 0, rad(+al), { d: v.d }) + T(180, 22, `Ø ${fmt(da, 5)} mm   z = ${z}`, { c: 'b' }), 'المسنن المقاس'), raw: { m: B.m, p: B.p, z, b: v.b, ds1: v.d, al, good },
    };
  },
};
C.tools.splice(1, 0, gear, gfind, gcut);
Object.assign(C._, { tooth, eps, rate, span, GM });
if (typeof module !== 'undefined') module.exports = C;
})(this);
