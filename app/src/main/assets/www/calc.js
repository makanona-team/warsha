// ورشة المهندس: محرك الحسابات. بلا واجهة، ويُختبر وحده في tests/calc.test.js
// كل أداة: fields للمدخلات، calc(v) تعيد {main, warn, steps, svg} أو ترمي خطأ بالعربية.
(function (root) {
'use strict';
const PI = Math.PI, sq = x => x * x, cbrt = Math.cbrt;
const fail = m => { const e = new Error(m); e.user = true; throw e; };
// تنسيق رقم بعدد خانات معنوية مناسب
const fmt = (x, sig = 4) => {
  if (!isFinite(x)) return '∞';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e7) return x.toExponential(2).replace('e+', '×10^');
  const d = Math.max(0, Math.min(6, sig - 1 - Math.floor(Math.log10(a))));
  const s = x.toFixed(a >= 1000 ? 0 : d);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};
const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace(/\.0+$/, '');

/* ================= مواد ================= */
const MATS = {
  s235: ['S235 (فولاذ إنشائي)', 360, 235], s355: ['S355', 490, 355],
  c45n: ['C45 مُعاير (+N)', 580, 305], c45q: ['C45 مُقسّى ومراجع (+QT)', 650, 430],
  cr42: ['42CrMo4 (+QT)', 900, 650], own: ['مادة أخرى، أدخل قيمها', 0, 0],
};
const matOpts = Object.entries(MATS).map(([k, v]) => [k, v[0]]);
const mat = v => v.mat === 'own' ? [v.sut, v.sy] : MATS[v.mat].slice(1);

/* ================= رسم ================= */
const T = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${o.a || 'middle'}" class="${o.c || ''}" ${o.r ? `transform="rotate(${o.r} ${x} ${y})"` : ''} ${o.ar ? 'direction="rtl"' : ''}>${s}</text>`;
const Ln = (x1, y1, x2, y2, c = 'l') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${c}"/>`;
const svg = (h, body, label) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const arrowV = (x, y0, y1, c) => { const s = Math.sign(y1 - y0); return Ln(x, y0, x, y1 - s * 6, c) + `<path d="M${x - 5} ${y1 - s * 8}L${x + 5} ${y1 - s * 8}L${x} ${y1}Z" class="${c} f"/>`; };
const dimH = (x1, x2, y, s) => Ln(x1, y, x2, y, 'd') + Ln(x1, y - 4, x1, y + 4, 'd') + Ln(x2, y - 4, x2, y + 4, 'd') + T((x1 + x2) / 2, y - 5, s);

/* ================= 1) نقل الحركة ================= */
const STG = { gear: ['مسننات', .98], belt: ['سير', .95], chain: ['جنزير', .97], worm: ['دودة', .75] };
const drive = {
  id: 'drive', icon: '⚡', name: 'نقل الحركة', desc: 'السرعة والعزم على كل عمود من المحرك حتى الآلة',
  fields: [
    { k: 'mode', l: 'المعلوم عند المحرك', t: 'sel', o: [['p', 'القدرة'], ['t', 'العزم']], d: 'p' },
    { k: 'P', l: 'قدرة المحرك', u: 'kW', d: 5.5, min: 0, ex: 1, show: v => v.mode === 'p' },
    { k: 'Tm', l: 'عزم المحرك', u: 'N·m', d: 36, min: 0, ex: 1, show: v => v.mode === 't' },
    { k: 'n', l: 'سرعة المحرك', u: 'rpm', d: 1450, min: 0, ex: 1 },
    { k: 'st', l: 'المراحل', t: 'list', add: 'مرحلة', max: 5, d: [{ ty: 'belt', i: 2, e: 95 }, { ty: 'gear', i: 4, e: 98 }], f: [
      { k: 'ty', l: 'النوع', t: 'sel', o: Object.entries(STG).map(([k, v]) => [k, v[0]]), d: 'gear', set: r => { r.e = STG[r.ty][1] * 100; } },
      { k: 'i', l: 'نسبة التخفيض', u: 'i', d: 3, min: 0, ex: 1 }, { k: 'e', l: 'المردود', u: '%', d: 98, min: 0, max: 100, ex: 1 }] },
    { k: 'KA', l: 'معامل الخدمة', u: 'KA', d: 1.25, min: 1, max: 4, adv: 1, h: '1 حمل منتظم، 1.25 صدمات خفيفة، 1.5 متوسطة، 1.75 فأكثر شديدة' },
    { k: 'tau', l: 'إجهاد الفتل المسموح للقطر الأولي', u: 'MPa', d: 25, min: 0, ex: 1, adv: 1, h: '20 إلى 30 شائع كبداية للفولاذ قبل معرفة الانحناء' },
  ],
  calc(v) {
    const T1 = v.mode === 'p' ? 9550 * v.P / v.n : v.Tm, P1 = T1 * v.n / 9550;
    const sh = [{ n: v.n, T: T1, P: P1 }];
    const steps = [v.mode === 'p' ? ['عزم المحرك', 'T₁ = 9550 · P / n', `9550 × ${fmt(v.P)} / ${fmt(v.n)} = ${fmt(T1)} N·m`] : ['قدرة المحرك', 'P = T · n / 9550', `${fmt(v.Tm)} × ${fmt(v.n)} / 9550 = ${fmt(P1)} kW`]];
    v.st.forEach((s, k) => {
      const a = sh[k], b = { n: a.n / s.i, T: a.T * s.i * s.e / 100, P: a.P * s.e / 100 }; sh.push(b);
      steps.push([`سرعة العمود ${k + 2}`, `n = n / i`, `${fmt(a.n)} / ${fmt(s.i)} = ${fmt(b.n)} rpm`]);
      steps.push([`عزم العمود ${k + 2} (${STG[s.ty][0]})`, 'T = T · i · η', `${fmt(a.T)} × ${fmt(s.i)} × ${fmt(s.e / 100)} = ${fmt(b.T)} N·m`]);
    });
    const L = sh[sh.length - 1], i = v.st.reduce((p, s) => p * s.i, 1), e = v.st.reduce((p, s) => p * s.e / 100, 1);
    sh.forEach(s => { s.d = cbrt(16 * s.T * v.KA * 1000 / (PI * v.tau)); });
    steps.push(['القطر الأولي للعمود الأخير', 'd = ∛(16 · KA · T / (π · τ))', `∛(16 × ${fmt(v.KA)} × ${fmt(L.T * 1000)} / (π × ${fmt(v.tau)})) = ${fmt(L.d, 3)} mm`]);
    const warn = [];
    v.st.forEach((s, k) => {
      if (s.ty === 'gear' && s.i > 6) warn.push(`المرحلة ${k + 1}: نسبة ${fmt(s.i)} كبيرة على زوج مسننات واحد، والأفضل تقسيمها على مرحلتين (حتى 6 لكل مرحلة).`);
      if (s.ty === 'belt' && s.i > 5) warn.push(`المرحلة ${k + 1}: نسبة السير ${fmt(s.i)} عالية، والمعتاد حتى 5.`);
      if (s.ty === 'chain' && s.i > 7) warn.push(`المرحلة ${k + 1}: نسبة الجنزير ${fmt(s.i)} عالية، والمعتاد حتى 7.`);
    });
    // رسم: عمود لكل محور، ودائرتان بينهما لكل مرحلة
    const N = sh.length, gap = 300 / N, y = 74; let b = '';
    sh.forEach((s, k) => {
      const x = 30 + gap * (k + .5), r1 = k ? Math.min(gap * .42, 34) : 0, next = v.st[k];
      if (k) b += `<circle cx="${x}" cy="${y}" r="${r1}" class="p2"/>`;
      if (next) { const r = Math.max(7, Math.min(16, r1 * .5 || 13)), X = x + gap, R = Math.min(gap * .42, 34);
        b += next.ty === 'gear' || next.ty === 'worm' ? Ln(x, y, X, y, 'd') : Ln(x, y - r, X, y - R, 'b2') + Ln(x, y + r, X, y + R, 'b2'); b += T((x + X) / 2, 40, STG[next.ty][0], { ar: 1 }) + `<circle cx="${x}" cy="${y}" r="${r}" class="p1"/>`; }
      b += `<circle cx="${x}" cy="${y}" r="3" class="k"/>` + T(x, 22, k ? `العمود ${k + 1}` : 'المحرك', { ar: 1, c: 'b' }) + T(x, 128, fmt(s.n) + ' rpm') + T(x, 145, fmt(s.T) + ' N·m', { c: 'o' });
    });
    return {
      main: [['العزم الخارج', fmt(L.T), 'N·m', 'big'], ['السرعة الخارجة', fmt(L.n), 'rpm', 'big'], ['النسبة الكلية', fmt(i), ''], ['المردود الكلي', fmt(e * 100), '%'], ['القدرة الخارجة', fmt(L.P), 'kW'], ['العزم التصميمي مع معامل الخدمة', fmt(L.T * v.KA), 'N·m']],
      table: { h: ['العمود', 'rpm', 'N·m', 'قطر أولي mm'], r: sh.map((s, k) => [k ? k + 1 : 'المحرك', fmt(s.n), fmt(s.T), fmt(s.d, 3)]) },
      warn, steps, svg: svg(152, b, 'مخطط مراحل نقل الحركة'), raw: { sh, i, e },
      next: v.st.map((s, k) => s.ty === 'gear' && s.i <= 10 && s.i >= .6 ? ['gear', `صمّم مسننات المرحلة ${k + 1}`, { pre: 'own', mode: 't', T: +sh[k].T.toFixed(2), n: +sh[k].n.toFixed(1), KA: v.KA, z1: 20, z2: Math.max(12, Math.round(20 * s.i)) }] : 0).filter(Boolean),
    };
  },
};

/* ================= 2) الأعمدة ================= */
const SURF = { ground: ['مجلّخ', 1.58, -.085], mach: ['مخروط', 4.51, -.265], hot: ['مدلفن على الساخن', 57.7, -.718] };
const REL = { '50': 1, '90': .897, '95': .868, '99': .814, '99.9': .753 };
const size = d => d <= 2.79 ? 1 : d <= 51 ? 1.24 * Math.pow(d, -.107) : 1.51 * Math.pow(d, -.157);
const endur = (sut, d, s, rel) => Math.min(1, SURF[s][1] * Math.pow(sut, SURF[s][2])) * size(d) * REL[rel] * Math.min(700, .5 * sut);
// DE-Goodman لعمود دوّار: انحناء متناوب Ma وفتل ثابت Tm (N·mm)
const goodman = (d, M, Tq, Kf, Kfs, Se, sut) => 1 / (16 / (PI * d ** 3) * (2 * Kf * M / Se + Math.sqrt(3) * Kfs * Tq / sut));
const yieldN = (d, M, Tq, Kf, Kfs, sy) => sy / Math.sqrt(sq(32 * Kf * M / (PI * d ** 3)) + 3 * sq(16 * Kfs * Tq / (PI * d ** 3)));
const beam = (xA, xB, loads) => { // قوى للأسفل موجبة
  let m = 0, F = 0; loads.forEach(l => { m += l.F * (l.x - xA); F += l.F; });
  const RB = m / (xB - xA), RA = F - RB;
  const M = x => { let s = 0; if (x > xA) s += RA * (x - xA); if (x > xB) s += RB * (x - xB); loads.forEach(l => { if (x > l.x) s -= l.F * (x - l.x); }); return s; };
  return { RA, RB, M };
};
const deflect = (xA, xB, x0, x1, M, EI) => { // تكامل مزدوج مع صفر عند المسندين
  const N = 600, h = (x1 - x0) / N, y = [0]; let s = 0, yy = 0, pm = M(x0);
  for (let i = 1; i <= N; i++) { const mm = M(x0 + i * h), s2 = s + (pm + mm) / 2 * h / EI; yy += (s + s2) / 2 * h; s = s2; pm = mm; y.push(yy); }
  const at = x => { const q = (x - x0) / h, i = Math.min(N - 1, Math.max(0, Math.floor(q))); return y[i] + (y[i + 1] - y[i]) * (q - i); };
  const a = at(xA), b = at(xB); return y.map((v, i) => v - a - (b - a) * (x0 + i * h - xA) / (xB - xA));
};
const shaft = {
  id: 'shaft', icon: '📐', name: 'الأعمدة والعزوم', desc: 'ردود الأفعال والعزوم وعامل الأمان وأصغر قطر آمن',
  fields: [
    { k: 'L', l: 'طول العمود', u: 'mm', d: 400, min: 0, ex: 1 },
    { k: 'a', l: 'موضع البيرنغ الأول', u: 'mm', d: 0, min: 0 }, { k: 'b', l: 'موضع البيرنغ الثاني', u: 'mm', d: 400, min: 0 },
    { k: 'ld', l: 'القوى على العمود', t: 'list', add: 'قوة', max: 6, d: [{ x: 200, Fv: 2000, Fh: 800 }], f: [
      { k: 'x', l: 'الموضع', u: 'mm', d: 100, min: 0 }, { k: 'Fv', l: 'شاقولية ↓', u: 'N', d: 500 }, { k: 'Fh', l: 'أفقية', u: 'N', d: 0 }] },
    { k: 'T', l: 'عزم الفتل', u: 'N·m', d: 120, min: 0 },
    { k: 't1', l: 'الفتل يبدأ من', u: 'mm', d: 0, min: 0, adv: 1 }, { k: 't2', l: 'وينتهي عند', u: 'mm', d: 400, min: 0, adv: 1 },
    { k: 'd', l: 'قطر العمود المراد فحصه', u: 'mm', d: 40, min: 1 },
    { k: 'mat', l: 'المادة', t: 'sel', o: matOpts, d: 'c45n' },
    { k: 'sut', l: 'مقاومة الشد Rm', u: 'MPa', d: 600, min: 50, show: v => v.mat === 'own' }, { k: 'sy', l: 'حد الخضوع Re', u: 'MPa', d: 350, min: 50, show: v => v.mat === 'own' },
    { k: 'nd', l: 'عامل الأمان المطلوب', u: '', d: 2, min: 1, max: 10 },
    { k: 'Kf', l: 'تركيز الإجهاد للانحناء Kf', u: '', d: 1.7, min: 1, max: 6, adv: 1, h: 'كتف بنصف قطر جيد 1.7، مجرى خابور 2.2، كتف حاد 2.7' },
    { k: 'Kfs', l: 'تركيز الإجهاد للفتل Kfs', u: '', d: 1.5, min: 1, max: 6, adv: 1, h: 'كتف جيد 1.5، مجرى خابور 3، كتف حاد 2.2' },
    { k: 'sf', l: 'تشطيب السطح', t: 'sel', o: Object.entries(SURF).map(([k, v]) => [k, v[0]]), d: 'mach', adv: 1 },
    { k: 'rel', l: 'الموثوقية', t: 'sel', o: Object.keys(REL).map(k => [k, k + '%']), d: '99', adv: 1 },
  ],
  calc(v) {
    if (v.a === v.b) fail('البيرنغان في الموضع نفسه، باعد بينهما.');
    const xA = Math.min(v.a, v.b), xB = Math.max(v.a, v.b);
    if (xB > v.L) fail('موضع البيرنغ خارج طول العمود.');
    if (v.ld.some(l => l.x > v.L)) fail('إحدى القوى خارج طول العمود.');
    const t1 = Math.min(v.t1, v.t2), t2 = Math.min(v.L, Math.max(v.t1, v.t2));
    const [sut, sy] = mat(v);
    if (sy > sut) fail('حد الخضوع أكبر من مقاومة الشد، راجع القيمتين.');
    const V = beam(xA, xB, v.ld.map(l => ({ x: l.x, F: l.Fv }))), H = beam(xA, xB, v.ld.map(l => ({ x: l.x, F: l.Fh })));
    const M = x => Math.hypot(V.M(x), H.M(x)), Tq = x => x >= t1 && x <= t2 ? v.T * 1000 : 0;
    const pts = [...new Set([0, xA, xB, t1, t2, v.L, ...v.ld.map(l => l.x)])].sort((a, b) => a - b);
    let c = null;
    const chk = (x, d) => { const Se = endur(sut, d, v.sf, v.rel); return { x, M: M(x), T: Tq(x), nf: goodman(d, M(x), Tq(x), v.Kf, v.Kfs, Se, sut), ny: yieldN(d, M(x), Tq(x), v.Kf, v.Kfs, sy), Se }; };
    pts.forEach(x => { const q = chk(x, v.d); if (!c || Math.min(q.nf, q.ny) < Math.min(c.nf, c.ny)) c = q; });
    if (c.M === 0 && c.T === 0) fail('لا يوجد عزم على العمود. أضف قوة أو عزم فتل.');
    // أصغر قطر بالتنصيف لأن معامل الحجم يتغير مع القطر
    let lo = .5, hi = 2000; const ok = d => pts.every(x => { const q = chk(x, d); return Math.min(q.nf, q.ny) >= v.nd; });
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; ok(m) ? hi = m : lo = m; }
    const dmin = hi, RA = Math.hypot(V.RA, H.RA), RB = Math.hypot(V.RB, H.RB), EI = 210000 * PI * v.d ** 4 / 64;
    const dv = deflect(xA, xB, 0, v.L, V.M, EI), dh = deflect(xA, xB, 0, v.L, H.M, EI), def = Math.max(...dv.map((q, i) => Math.hypot(q, dh[i])));
    const Mx = Math.max(...pts.map(M)), n = Math.min(c.nf, c.ny), warn = [];
    if (v.d > 254) warn.push('معامل الحجم المستخدم مخصص للأقطار حتى 254 مم، فالنتيجة تقريبية فوق ذلك.');
    if (def > (xB - xA) / 3000) warn.push(`السهم ${fmt(def, 3)} مم أكبر من L/3000، وقد يؤثر على المسننات والبيرنغات.`);
    const steps = [
      ['رد فعل البيرنغ الثاني (شاقولي)', 'R_B = Σ F · (x − a) / (b − a)', `${fmt(V.RB)} N`],
      ['رد فعل البيرنغ الأول (شاقولي)', 'R_A = Σ F − R_B', `${fmt(V.RA)} N`],
      ['محصلة ردي الفعل مع الأفقي', 'R = √(Rv² + Rh²)', `A = ${fmt(RA)} N ,  B = ${fmt(RB)} N`],
      ['عزم الانحناء عند المقطع الحرج', 'M = √(Mv² + Mh²)', `x = ${fmt(c.x)} mm  →  M = ${fmt(c.M / 1000)} N·m ,  T = ${fmt(c.T / 1000)} N·m`],
      ['حد التعب للعمود', "Se = ka · kb · ke · 0.5 · Rm", `${fmt(Math.min(1, SURF[v.sf][1] * Math.pow(sut, SURF[v.sf][2])), 3)} × ${fmt(size(v.d), 3)} × ${REL[v.rel]} × ${fmt(Math.min(700, .5 * sut))} = ${fmt(c.Se)} MPa`],
      ['أمان التعب (DE-Goodman)', '1/n = 16/(πd³) · [2·Kf·M/Se + √3·Kfs·T/Rm]', `n = ${fmt(c.nf, 3)}`],
      ['أمان الخضوع (فون ميزس)', 'n = Re / √(σ² + 3τ²)', `n = ${fmt(c.ny, 3)}`],
      ['أصغر قطر يحقق الأمان المطلوب', `n ≥ ${fmt(v.nd)}`, `d = ${fmt(dmin, 3)} mm`]];
    // رسم العمود والمخططين
    const X = x => 24 + x / v.L * 312; let b = '', y = 62;
    b += `<rect x="24" y="${y - 6}" width="312" height="12" rx="2" class="p1"/>`;
    const Fm = Math.max(1, ...v.ld.map(l => Math.abs(l.Fv)));
    v.ld.forEach((l, i) => { if (l.Fv) { const h = 14 + 22 * Math.abs(l.Fv) / Fm; l.Fv > 0 ? b += arrowV(X(l.x), y - 8 - h, y - 8, 'ro') : b += arrowV(X(l.x), y + 8 + h, y + 8, 'ro'); } b += T(Math.min(318, Math.max(42, X(l.x))), 10 + (i % 2) * 0, fmt(Math.hypot(l.Fv, l.Fh)) + ' N', { c: 'o' }); });
    for (const [x, s, r] of [[xA, 'A', RA], [xB, 'B', RB]]) b += `<path d="M${X(x)} ${y + 7}l-9 14h18z" class="p2"/>` + T(Math.min(318, Math.max(42, X(x))), y + 36, `${s}: ${fmt(r)} N`);
    const N = 120, my = 176, sc = 54 / Math.max(Mx, 1e-9); let p = `M${X(0)} ${my}`;
    const xs = [...Array(N + 1)].map((_, i) => i / N * v.L).concat(pts).sort((a, b) => a - b); xs.forEach(x => { p += `L${X(x).toFixed(1)} ${(my - M(x) * sc).toFixed(1)}`; });
    b += `<path d="${p}L${X(v.L)} ${my}Z" class="fo"/>` + Ln(24, my, 336, my, 'd') + T(336, 112, 'عزم الانحناء', { a: 'start', ar: 1, c: 'b' }) + T(24, 112, `${fmt(Mx / 1000)} N·m`, { a: 'start', c: 'o' });
    b += `<rect x="${X(t1)}" y="${my + 22}" width="${Math.max(0, X(t2) - X(t1))}" height="${v.T ? 18 : 0}" class="fv"/>` + Ln(24, my + 22, 336, my + 22, 'd') + T(336, my + 56, 'عزم الفتل', { a: 'start', ar: 1, c: 'b' }) + T(24, my + 56, `${fmt(v.T)} N·m`, { a: 'start', c: 'v' });
    b += Ln(X(c.x), 50, X(c.x), my + 22, 'cr');
    return {
      main: [['عامل الأمان للقطر ' + fmt(v.d) + ' مم', fmt(n, 3), '', n >= v.nd ? 'big ok' : n >= 1 ? 'big warn' : 'big bad'], ['أصغر قطر آمن', fmt(Math.ceil(dmin * 10) / 10, 4), 'mm', 'big'], ['أمان التعب', fmt(c.nf, 3), ''], ['أمان الخضوع', fmt(c.ny, 3), ''], ['رد الفعل A', fmt(RA), 'N'], ['رد الفعل B', fmt(RB), 'N'], ['أكبر انحناء', fmt(Mx / 1000), 'N·m'], ['أكبر سهم', fmt(def, 3), 'mm']],
      verdict: n >= v.nd ? ['ok', `القطر ${fmt(v.d)} مم آمن للمطلوب.`] : n >= 1 ? ['warn', `يتحمل، لكن أمانه أقل من المطلوب. استخدم ${fmt(Math.ceil(dmin))} مم أو أكثر.`] : ['bad', `القطر غير كافٍ وسينكسر بالتعب أو يتشوه. استخدم ${fmt(Math.ceil(dmin))} مم أو أكثر.`],
      note: 'الحساب لعمود دوّار بقطر واحد وفتل ثابت. القوى المحورية غير محسوبة.',
      warn, steps, svg: svg(238, b, 'مخطط القوى وعزم الانحناء والفتل'), raw: { c, dmin, RA, RB, def, n, Mx, pts: xs.map(x => [x, M(x)]) },
    };
  },
};

/* ================= 3) الخوابير DIN 6885 ================= */
const KEYS = [[6, 8, 2, 2, 1.2, 1], [8, 10, 3, 3, 1.8, 1.4], [10, 12, 4, 4, 2.5, 1.8], [12, 17, 5, 5, 3, 2.3], [17, 22, 6, 6, 3.5, 2.8], [22, 30, 8, 7, 4, 3.3], [30, 38, 10, 8, 5, 3.3], [38, 44, 12, 8, 5, 3.3], [44, 50, 14, 9, 5.5, 3.8], [50, 58, 16, 10, 6, 4.3], [58, 65, 18, 11, 7, 4.4], [65, 75, 20, 12, 7.5, 4.9], [75, 85, 22, 14, 9, 5.4], [85, 95, 25, 14, 9, 5.4], [95, 110, 28, 16, 10, 6.4], [110, 130, 32, 18, 11, 7.4]];
const KLEN = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100, 110, 125, 140, 160, 180, 200, 220, 250];
const key = {
  id: 'key', icon: '🔑', name: 'الخوابير', desc: 'مقاس الخابور DIN 6885 وضغط السطح والقص',
  fields: [
    { k: 'T', l: 'العزم المنقول', u: 'N·m', d: 200, min: 0, ex: 1 }, { k: 'd', l: 'قطر العمود', u: 'mm', d: 40, min: 6, max: 130, minEx: 1 },
    { k: 'L', l: 'طول الخابور', u: 'mm', d: 50, min: 0, ex: 1 },
    { k: 'form', l: 'شكل النهايات', t: 'sel', o: [['A', 'مدورة (A)'], ['B', 'مستقيمة (B)']], d: 'A' },
    { k: 're', l: 'حد الخضوع لأضعف قطعة', u: 'MPa', d: 235, min: 20, h: 'العمود أو الخابور أو السرة. حديد الزهر حوالي 150، S235 هو 235، خابور C45 حوالي 350' },
    { k: 'KA', l: 'معامل الخدمة', u: 'KA', d: 1.25, min: 1, max: 4 }, { k: 'nd', l: 'عامل الأمان المطلوب', u: '', d: 1.5, min: 1, max: 10 },
  ],
  calc(v) {
    const r = KEYS.find(q => v.d > q[0] && v.d <= q[1]); if (!r) fail('القطر خارج جدول DIN 6885 المدعوم: أكبر من 6 وحتى 130 مم.');
    const [, , b, h, t1, t2] = r, lt = v.form === 'A' ? v.L - b : v.L;
    if (lt <= 0) fail(`الطول ${fmt(v.L)} مم أقصر من عرض الخابور ${b} مم.`);
    const T_ = v.T * v.KA * 1000, p = 2 * T_ / (v.d * (h - t1) * lt), tau = 2 * T_ / (v.d * b * lt), pa = .9 * v.re, ta = .577 * v.re;
    const np = pa / p, nt = ta / tau, n = Math.min(np, nt), need = lt * v.nd / n + (v.form === 'A' ? b : 0), std = KLEN.find(x => x >= need), warn = [];
    if (lt > 1.3 * v.d) warn.push(`الطول الفعّال ${fmt(lt)} مم أكبر من 1.3d، والزيادة بعدها لا تحمل فعلياً. الأفضل خابوران أو عمود أكبر.`);
    if (!KLEN.includes(v.L)) warn.push(`الطول ${fmt(v.L)} مم ليس من الأطوال القياسية. الأقرب ${KLEN.reduce((a, q) => Math.abs(q - v.L) < Math.abs(a - v.L) ? q : a)} مم.`);
    const R = 62, cx = 110, cy = 92, s = R / (v.d / 2), bw = b * s, top = cy - R;
    const g = `<circle cx="${cx}" cy="${cy}" r="${R + 22}" class="p2"/><circle cx="${cx}" cy="${cy}" r="${R}" class="p1"/><rect x="${cx - bw / 2}" y="${top + t1 * s - h * s}" width="${bw}" height="${h * s}" class="pk"/>` + Ln(cx - 8, cy, cx + 8, cy, 'd') + Ln(cx, cy - 8, cx, cy + 8, 'd') + T(cx, cy + 28, 'Ø' + fmt(v.d)) +
      `<g transform="translate(212 46)">` + T(128, 0, 'مقاس الخابور', { a: 'start', ar: 1, c: 'b' }) + T(0, 24, `b × h = ${b} × ${h}`, { a: 'start' }) + T(0, 46, `t₁ = ${t1} mm`, { a: 'start' }) + T(0, 68, `t₂ = ${t2} mm`, { a: 'start' }) + T(0, 90, `L = ${fmt(v.L)} mm`, { a: 'start' }) + '</g>';
    return {
      main: [['مقاس الخابور', `${b}×${h}×${fmt(v.L)}`, 'mm', 'big'], ['عامل الأمان', fmt(n, 3), '', n >= v.nd ? 'big ok' : n >= 1 ? 'big warn' : 'big bad'], ['ضغط السطح', fmt(p), 'MPa'], ['إجهاد القص', fmt(tau), 'MPa'], ['عمق المجرى في العمود t₁', t1, 'mm'], ['عمق المجرى في السرة t₂', t2, 'mm'], ['أقصر طول قياسي كافٍ', std || '—', std ? 'mm' : '']],
      verdict: n >= v.nd ? ['ok', 'الخابور كافٍ.'] : ['bad', std ? `الخابور قصير على هذا العزم. استخدم طول ${std} مم أو أكثر.` : 'لا يكفي خابور واحد. كبّر العمود أو استخدم خابورين.'],
      warn, steps: [['الطول الفعّال', v.form === 'A' ? 'lt = L − b' : 'lt = L', `${fmt(lt)} mm`], ['العزم التصميمي', 'T·KA', `${fmt(v.T)} × ${fmt(v.KA)} = ${fmt(T_ / 1000)} N·m`], ['ضغط السطح', 'p = 2T / (d · (h − t₁) · lt)', `2 × ${fmt(T_)} / (${fmt(v.d)} × ${fmt(h - t1)} × ${fmt(lt)}) = ${fmt(p)} MPa`], ['المسموح', 'p ≤ 0.9 · Re', `${fmt(pa)} MPa  →  n = ${fmt(np, 3)}`], ['القص', 'τ = 2T / (d · b · lt)', `${fmt(tau)} MPa ≤ 0.577·Re = ${fmt(ta)}  →  n = ${fmt(nt, 3)}`]],
      svg: svg(184, g, 'مقطع العمود والخابور'), raw: { p, tau, n, b, h, t1, t2 },
    };
  },
};

/* ================= 4) البيرنغات ISO 281 ================= */
const BRG = `6000 10 26 8 4.75 1.96|6001 12 28 8 5.4 2.36|6002 15 32 9 5.85 2.85|6003 17 35 10 6.37 3.25|6004 20 42 12 9.95 5|6005 25 47 12 11.9 6.55|6006 30 55 13 13.8 8.3|6007 35 62 14 16.8 10.2|6008 40 68 15 17.8 11|6009 45 75 16 22.1 14.6|6010 50 80 16 22.9 16|6200 10 30 9 5.4 2.36|6201 12 32 10 7.28 3.1|6202 15 35 11 8.06 3.75|6203 17 40 12 9.95 4.75|6204 20 47 14 13.5 6.55|6205 25 52 15 14.8 7.8|6206 30 62 16 20.3 11.2|6207 35 72 17 27 15.3|6208 40 80 18 32.5 19|6209 45 85 19 35.1 21.6|6210 50 90 20 37.1 23.2|6304 20 52 15 16.8 7.8|6305 25 62 17 23.4 11.6|6306 30 72 19 29.6 16|6307 35 80 21 35.1 19|6308 40 90 23 42.3 24|6309 45 100 25 55.3 31.5|6310 50 110 27 65 38`.split('|').map(s => { const q = s.split(' '); return { id: q[0], d: +q[1], D: +q[2], B: +q[3], C: +q[4], C0: +q[5] }; });
const EY = [[.172, .19, 2.3], [.345, .22, 1.99], [.689, .26, 1.71], [1.03, .28, 1.55], [1.38, .3, 1.45], [2.07, .34, 1.31], [3.45, .38, 1.15], [5.17, .42, 1.04], [6.89, .44, 1]];
const ey = q => { if (q <= EY[0][0]) return EY[0].slice(1); for (let i = 1; i < EY.length; i++) if (q <= EY[i][0]) { const a = EY[i - 1], b = EY[i], t = (q - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return EY[8].slice(1); };
const eqLoad = (Fr, Fa, C0, f0) => { if (!Fa) return { P: Fr, e: 0, X: 1, Y: 0 }; const [e, Y] = ey(f0 * Fa / C0); return Fr > 0 && Fa / Fr <= e ? { P: Fr, e, X: 1, Y: 0 } : { P: Math.max(Fr, .56 * Fr + Y * Fa), e, X: .56, Y }; };
const bearing = {
  id: 'bearing', icon: '🛞', name: 'عمر البيرنغ', desc: 'العمر L10h حسب ISO 281 واقتراح بيرنغ مناسب',
  fields: [
    { k: 'b', l: 'البيرنغ', t: 'sel', o: BRG.map(b => [b.id, `\u2066${b.id}  (${b.d}×${b.D}×${b.B})\u2069`]).concat([['own', 'بيرنغ آخر، أدخل حمله']]), d: '6306' },
    { k: 'ty', l: 'النوع', t: 'sel', o: [['3', 'كريات'], ['r', 'أسطوانات (حمل قطري فقط)']], d: '3', show: v => v.b === 'own' },
    { k: 'C', l: 'الحمل الديناميكي C', u: 'kN', d: 20, min: 0, ex: 1, show: v => v.b === 'own' }, { k: 'C0', l: 'الحمل الستاتيكي C₀', u: 'kN', d: 11, min: 0, ex: 1, show: v => v.b === 'own' },
    { k: 'Fr', l: 'الحمل القطري', u: 'N', d: 2400, min: 0 }, { k: 'Fa', l: 'الحمل المحوري', u: 'N', d: 0, min: 0 }, { k: 'n', l: 'السرعة', u: 'rpm', d: 1450, min: 0, ex: 1 },
    { k: 'Lh', l: 'العمر المطلوب', u: 'ساعة', d: 20000, min: 0, ex: 1, h: '8 ساعات يومياً: 20,000 تقريباً. عمل مستمر: 50,000 فأكثر' },
    { k: 'KA', l: 'معامل الصدمات', u: '', d: 1, min: 1, max: 4, adv: 1 }, { k: 'f0', l: 'معامل f₀ من الكتالوج', u: '', d: 14, min: 5, max: 20, adv: 1, h: 'بين 12 و16 لمعظم البيرنغات ذات المجرى العميق' },
  ],
  calc(v) {
    const own = v.b === 'own', B = own ? { id: 'بيرنغك', C: v.C, C0: v.C0 } : BRG.find(b => b.id === v.b), roller = own && v.ty === 'r';
    if (!v.Fr && !v.Fa) fail('أدخل حملاً قطرياً أو محورياً.');
    if (roller && v.Fa) fail('حساب الأسطوانات هنا للحمل القطري فقط. اجعل الحمل المحوري صفراً.');
    const p = roller ? 10 / 3 : 3, Fr = v.Fr * v.KA, Fa = v.Fa * v.KA;
    const life = b => { const q = roller ? { P: Fr, e: 0, X: 1, Y: 0 } : eqLoad(Fr, Fa, b.C0 * 1000, v.f0); q.L10 = Math.pow(b.C * 1000 / q.P, p); q.h = q.L10 * 1e6 / (60 * v.n); q.s0 = b.C0 * 1000 / Math.max(Fr, .6 * Fr + .5 * Fa); return q; };
    const q = life(B), need = Math.pow(v.Lh * 60 * v.n / 1e6, 1 / p) * q.P / 1000, warn = [];
    if (q.P > .5 * B.C * 1000) warn.push('الحمل أكبر من نصف C، وعندها لا تُعتمد معادلة العمر. اختر بيرنغ أكبر.');
    if (q.s0 < 1) warn.push(`الأمان الستاتيكي ${fmt(q.s0, 2)} أقل من 1، وقد تنطبع الكريات في المجرى.`);
    const fl = B.id.startsWith('60') ? .25 : .5; // حد الكتالوج: ربع C₀ للسلسلة الخفيفة 6000، ونصفه لـ 6200 و6300
    if (!roller && Fa > fl * B.C0 * 1000) warn.push(`الحمل المحوري أكبر من ${fl === .25 ? 'ربع' : 'نصف'} C₀، وهو الحد المعتاد لهذه السلسلة. اختر بيرنغ أكبر أو نوعاً يتحمل الحمل المحوري.`);
    if (q.P < .01 * B.C * 1000) warn.push('الحمل خفيف جداً (أقل من 1% من C). قد تنزلق الكريات بدل أن تتدحرج.');
    let alt = null; if (!own) { const L = BRG.filter(b => b.d === B.d).map(b => ({ b, h: life(b).h })).filter(x => x.h >= v.Lh && life(x.b).P <= .5 * x.b.C * 1000).sort((a, b) => a.b.C - b.b.C); alt = L[0]; }
    const good = q.h >= v.Lh, cx = 92, cy = 88; let g = `<circle cx="${cx}" cy="${cy}" r="74" class="p1"/><circle cx="${cx}" cy="${cy}" r="58" class="w"/>`;
    for (let i = 0; i < 9; i++) g += `<circle cx="${cx + 49 * Math.sin(i * PI / 4.5)}" cy="${cy + 49 * Math.cos(i * PI / 4.5)}" r="10" class="p2"/>`;
    g += `<circle cx="${cx}" cy="${cy}" r="40" class="p1"/><circle cx="${cx}" cy="${cy}" r="27" class="w"/>` + (v.Fr ? arrowV(cx, cy - 20, cy + 24, 'ro') : '');
    const w = Math.min(1, q.h / (v.Lh * 2)) * 150; g += T(350, 40, 'العمر مقابل المطلوب', { a: 'start', ar: 1, c: 'b' }) + `<rect x="200" y="54" width="150" height="16" rx="4" class="bg"/><rect x="200" y="54" width="${Math.max(2, w)}" height="16" rx="4" class="${good ? 'gg' : 'gb'}"/>` + Ln(275, 48, 275, 76, 'l') + T(275, 92, fmt(v.Lh) + ' h') + T(275, 122, `P = ${fmt(q.P)} N`) + T(275, 142, `C/P = ${fmt(B.C * 1000 / q.P, 3)}`);
    return {
      main: [['العمر المتوقع L10h', q.h > 1e6 ? 'أكثر من مليون' : fmt(q.h), 'ساعة', good ? 'big ok' : 'big bad'], ['الحمل المكافئ P', fmt(q.P), 'N', 'big'], ['يوازي', q.h > 8760e2 ? 'أكثر من 100' : fmt(q.h / 8760, 3), 'سنة تشغيل مستمر'], ['الأمان الستاتيكي s₀', fmt(q.s0, 3), ''], ['الحمل C المطلوب للعمر المحدد', fmt(need, 3), 'kN']],
      verdict: good ? ['ok', `${B.id} يحقق العمر المطلوب.`] : ['bad', alt ? `العمر أقل من المطلوب. جرّب ${alt.b.id} بنفس القطر الداخلي، عمره ${fmt(alt.h)} ساعة.` : `العمر أقل من المطلوب. تحتاج بيرنغ حمله C لا يقل عن ${fmt(need, 3)} kN.`],
      note: own ? 'L10h هو العمر الذي يبلغه 90% من البيرنغات.' : `قيم ${B.id}: C = ${B.C} kN و C₀ = ${B.C0} kN، وهي قيم كتالوج شائعة تختلف قليلاً بين الشركات. طابقها مع كتالوج بيرنغك.`,
      warn, steps: [['الحمل المكافئ', q.Y ? 'P = 0.56 · Fr + Y · Fa' : 'P = Fr', q.Y ? `0.56 × ${fmt(Fr)} + ${fmt(q.Y, 3)} × ${fmt(Fa)} = ${fmt(q.P)} N  (e = ${fmt(q.e, 2)})` : `${fmt(q.P)} N`], ['العمر بملايين الدورات', `L10 = (C / P)^${roller ? '10/3' : '3'}`, `(${fmt(B.C * 1000)} / ${fmt(q.P)})^${roller ? '3.33' : '3'} = ${fmt(q.L10)}`], ['العمر بالساعات', 'L10h = 10⁶ · L10 / (60 · n)', `10⁶ × ${fmt(q.L10)} / (60 × ${fmt(v.n)}) = ${fmt(q.h)} h`]],
      svg: svg(176, g, 'البيرنغ والعمر المتوقع'), raw: { ...q, alt, B: own ? null : B, roller, Fr: v.Fr, Fa: v.Fa, good },
    };
  },
};

/* ================= 5) التوافقات ISO 286 ================= */
const RG = [3, 6, 10, 18, 30, 50, 80, 120, 180, 250, 315, 400, 500];
const IT = { 4: [3, 4, 4, 5, 6, 7, 8, 10, 12, 14, 16, 18, 20], 5: [4, 5, 6, 8, 9, 11, 13, 15, 18, 20, 23, 25, 27], 6: [6, 8, 9, 11, 13, 16, 19, 22, 25, 29, 32, 36, 40], 7: [10, 12, 15, 18, 21, 25, 30, 35, 40, 46, 52, 57, 63], 8: [14, 18, 22, 27, 33, 39, 46, 54, 63, 72, 81, 89, 97], 9: [25, 30, 36, 43, 52, 62, 74, 87, 100, 115, 130, 140, 155], 10: [40, 48, 58, 70, 84, 100, 120, 140, 160, 185, 210, 230, 250], 11: [60, 75, 90, 110, 130, 160, 190, 220, 250, 290, 320, 360, 400], 12: [100, 120, 150, 180, 210, 250, 300, 350, 400, 460, 520, 570, 630] };
const SUB = [3, 6, 10, 18, 24, 30, 40, 50, 65, 80, 100, 120, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500];
const DEV = { // es للأحرف c..h و ei للأحرف k..u (ميكرون)
  d: [-20, -30, -40, -50, -65, -80, -100, -120, -145, -170, -190, -210, -230], e: [-14, -20, -25, -32, -40, -50, -60, -72, -85, -100, -110, -125, -135], f: [-6, -10, -13, -16, -20, -25, -30, -36, -43, -50, -56, -62, -68], g: [-2, -4, -5, -6, -7, -9, -10, -12, -14, -15, -17, -18, -20], h: Array(13).fill(0),
  k: [0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5], m: [2, 4, 6, 7, 8, 9, 11, 13, 15, 17, 20, 21, 23], n: [4, 8, 10, 12, 15, 17, 20, 23, 27, 31, 34, 37, 40], p: [6, 12, 15, 18, 22, 26, 32, 37, 43, 50, 56, 62, 68],
};
const DEVS = {
  c: [-60, -70, -80, -95, -110, -110, -120, -130, -140, -150, -170, -180, -200, -210, -230, -240, -260, -280, -300, -330, -360, -400, -440, -480],
  r: [10, 15, 19, 23, 28, 28, 34, 34, 41, 43, 51, 54, 63, 65, 68, 77, 80, 84, 94, 98, 108, 114, 126, 132],
  s: [14, 19, 23, 28, 35, 35, 43, 43, 53, 59, 71, 79, 92, 100, 108, 122, 130, 140, 158, 170, 190, 208, 232, 252],
  u: [18, 23, 28, 33, 41, 48, 60, 70, 87, 102, 124, 144, 170, 190, 210, 236, 258, 284, 315, 350, 390, 435, 490, 540],
};
const it = (D, g) => IT[g][RG.findIndex(r => D <= r)];
const fund = (D, c) => DEV[c] ? DEV[c][RG.findIndex(r => D <= r)] : DEVS[c][SUB.findIndex(r => D <= r)];
const shaftTol = (D, c, g) => { const t = it(D, g); if (c === 'js') return [t / 2, -t / 2]; if ('cdefgh'.includes(c)) { const es = fund(D, c); return [es, es - t]; } let ei = fund(D, c); if (c === 'k' && (g < 4 || g > 7)) ei = 0; return [ei + t, ei]; };
const holeTol = (D, C, g) => {
  const c = C.toLowerCase(), t = it(D, g); if (c === 'js') return [t / 2, -t / 2];
  if ('cdefgh'.includes(c)) { const EI = -fund(D, c); return [EI + t, EI]; }
  let ES; const dl = D > 3 ? t - it(D, g - 1) : 0;
  if (c === 'k') { if (g > 8) fail('K متاح حتى الدرجة 8.'); ES = -fund(D, c) + dl; }
  else if (c === 'm') { ES = -fund(D, c) + (g <= 8 ? dl : 0); if (g === 6 && D > 250 && D <= 315) ES = -9; }
  else if (c === 'n') ES = g <= 8 ? -fund(D, c) + dl : D > 3 ? 0 : -4;
  else ES = -fund(D, c) + (g <= 7 ? dl : 0);
  return [ES, ES - t];
};
const HL = ['C', 'D', 'E', 'F', 'G', 'H', 'JS', 'K', 'M', 'N', 'P', 'R', 'S', 'U'];
const ADV = { run: ['H8', 'f7', 'دوران حر مع تزييت'], slide: ['H7', 'g6', 'انزلاق دقيق بلا اهتزاز'], loc: ['H7', 'h6', 'تركيب باليد وفك سهل'], trans: ['H7', 'k6', 'تمركز دقيق، طرق خفيف'], tight: ['H7', 'n6', 'تثبيت جيد، كبس خفيف'], press: ['H7', 'p6', 'كبس دائم بلا حمل كبير'], shrink: ['H7', 's6', 'كبس قوي أو تركيب بالتسخين'], bi: ['H7', 'k6', ''], own: null };
const grades = [5, 6, 7, 8, 9, 10, 11, 12];
const fits = {
  id: 'fits', icon: '🎯', name: 'التوافقات ISO 286', desc: 'حدود الثقب والعمود ونوع التوافق حتى 500 مم',
  fields: [
    { k: 'D', l: 'القطر الاسمي', u: 'mm', d: 50, min: 0, ex: 1, max: 500 },
    { k: 'adv', l: 'ماذا تريد من التركيب؟', t: 'sel', d: 'slide', o: [['run', 'يدور بحرية'], ['slide', 'ينزلق بدقة'], ['loc', 'يُركّب باليد'], ['trans', 'تمركز دقيق (بيرنغ على عمود)'], ['tight', 'كبس خفيف'], ['press', 'كبس دائم'], ['shrink', 'كبس قوي بالتسخين'], ['own', 'أختار الرموز بنفسي']], set: v => { const a = ADV[v.adv]; if (a) { v.H = a[0].replace(/\d+/, ''); v.Hg = a[0].replace(/\D+/, ''); v.s = a[1].replace(/\d+/, ''); v.sg = a[1].replace(/\D+/, ''); } } },
    { k: 'H', l: 'حرف الثقب', t: 'sel', o: HL.map(x => [x, x]), d: 'H', own: 1 }, { k: 'Hg', l: 'درجة الثقب', t: 'sel', o: grades.map(g => ['' + g, 'IT' + g]), d: '7', own: 1 },
    { k: 's', l: 'حرف العمود', t: 'sel', o: HL.map(x => [x.toLowerCase(), x.toLowerCase()]), d: 'g', own: 1 }, { k: 'sg', l: 'درجة العمود', t: 'sel', o: grades.map(g => ['' + g, 'IT' + g]), d: '6', own: 1 },
    { k: 'al', l: 'معامل تمدد القطعة الخارجية', u: '×10⁻⁶/°C', d: 11.5, min: 0, ex: 1, adv: 1, h: 'فولاذ 11.5، زهر 10، ألمنيوم 23.5، نحاس أصفر 18.5' }, { k: 't0', l: 'حرارة الورشة', u: '°C', d: 20, min: -40, max: 80, adv: 1 },
  ],
  calc(v) {
    const D = v.D, [ES, EI] = holeTol(D, v.H, +v.Hg), [es, ei] = shaftTol(D, v.s, +v.sg), max = ES - ei, min = EI - es;
    const ty = min >= 0 ? 'خلوص' : max <= 0 ? 'تداخل' : 'انتقالي', f3 = x => (D + x / 1000).toFixed(Number.isInteger(x) ? 3 : 4), warn = [], code = `${v.H}${v.Hg}/${v.s}${v.sg}`;
    const steps = [['درجة السماح للثقب', `IT${v.Hg}`, `${it(D, +v.Hg)} µm`], ['حدود الثقب', 'ES / EI', `${sgn(ES, 1)} / ${sgn(EI, 1)} µm  →  ${f3(EI)} … ${f3(ES)} mm`], ['درجة السماح للعمود', `IT${v.sg}`, `${it(D, +v.sg)} µm`], ['حدود العمود', 'es / ei', `${sgn(es, 1)} / ${sgn(ei, 1)} µm  →  ${f3(ei)} … ${f3(es)} mm`], ['أكبر خلوص', 'ES − ei', `${sgn(max, 1)} µm`], ['أصغر خلوص (السالب تداخل)', 'EI − es', `${sgn(min, 1)} µm`]];
    let heat = null; if (min < 0) { const c = Math.max(10, D * .5); heat = v.t0 + (-min + c) / (v.al * D) * 1000; steps.push(['حرارة تسخين القطعة الخارجية', 't = t₀ + (تداخل + خلوص تركيب) / (α · D)', `${fmt(v.t0)} + (${fmt(-min)} + ${fmt(c)}) µm → ${fmt(heat, 3)} °C`]); if (heat > 300) warn.push(`التسخين المطلوب ${fmt(heat, 3)}°C عالٍ وقد يضر المعالجة الحرارية. برّد العمود أيضاً أو اختر تداخلاً أقل.`); else if (heat > 110 && v.adv === 'trans') warn.push('لا تسخّن البيرنغ أكثر من 110°C.'); }
    if (v.H !== 'H' && v.s !== 'h') warn.push('لا يوجد H أو h في التوافق، فقد تحتاج عدداً وأدوات قطع غير قياسية.');
    if (+v.Hg < +v.sg) warn.push('درجة الثقب أدق من العمود، والمعتاد العكس لأن خراطة العمود أسهل.');
    // رسم مناطق السماح
    const all = [ES, EI, es, ei, 0], hi = Math.max(...all), lo = Math.min(...all), k = 120 / Math.max(hi - lo, 1), Y = u => 28 + (hi - u) * k;
    const bx = (x, a, b, c, n) => `<rect x="${x}" y="${Y(a).toFixed(1)}" width="74" height="${Math.max(2, (a - b) * k).toFixed(1)}" class="${c}"/>` + T(x + 37, Math.min(168, Math.max(20, (Y(a) + Y(b)) / 2 + 5)), n, { c: 'b' });
    const lab = (x, a, b, an) => { let y1 = Y(a) + 4, y2 = Y(b) + 4; if (y2 - y1 < 14) { const m = (y1 + y2) / 2; y1 = m - 7; y2 = m + 7; } return (a ? T(x, y1, sgn(a, 1), { a: an }) : '') + (b ? T(x, y2, sgn(b, 1), { a: an }) : ''); }; // الصفر مكتوب مرة واحدة على خط الأساس
    const g = Ln(16, Y(0), 344, Y(0), 'cr') + T(16, Y(0) - 4, '0', { a: 'start' }) + bx(92, ES, EI, 'fh', v.H + v.Hg) + bx(194, es, ei, 'fs', v.s + v.sg) + lab(86, ES, EI, 'end') + lab(274, es, ei, 'start') + T(129, 182, 'الثقب', { ar: 1 }) + T(231, 182, 'العمود', { ar: 1 }) + T(344, 14, 'µm', { a: 'end' });
    return {
      main: [['التوافق', `Ø${fmt(D)} ${code}`, '', 'big'], ['نوعه', ty, '', 'big'], ['الثقب', `${f3(EI)} – ${f3(ES)}`, 'mm'], ['العمود', `${f3(ei)} – ${f3(es)}`, 'mm'], ...(max > 0 ? [[min >= 0 ? 'أكبر خلوص' : 'أكبر خلوص ممكن', fmt(max), 'µm']] : [['أصغر تداخل', fmt(-max), 'µm']]), ...(min >= 0 ? [['أصغر خلوص', fmt(min), 'µm']] : [['أكبر تداخل', fmt(-min), 'µm']]), ...(heat && ty === 'تداخل' ? [['تسخين القطعة الخارجية إلى', fmt(heat, 3), '°C']] : [])],
      verdict: ['info', ty === 'خلوص' ? 'يبقى فراغ دائماً: القطعة تدور أو تنزلق.' : ty === 'تداخل' ? 'العمود أكبر من الثقب دائماً: يحتاج كبساً أو تسخيناً.' : 'قد يخرج فراغ بسيط أو شد بسيط حسب القطعتين.'],
      note: v.adv !== 'own' && ADV[v.adv] ? `الاقتراح ${code}: ${ADV[v.adv][2]}.` + (v.adv === 'trans' ? ' الحلقة الداخلية للبيرنغ سماحها أدق من H7، فالشد الفعلي أكبر قليلاً من الظاهر.' : '') : '',
      warn, steps, svg: svg(190, g, 'مناطق السماح للثقب والعمود'), raw: { ES, EI, es, ei, max, min, D, code, hn: v.H + v.Hg, sn: v.s + v.sg },
    };
  },
};

/* ================= 6) ثني الصاج ================= */
const SHEET = { st: ['فولاذ طري', 400, 7.85], ss: ['ستانلس 304', 600, 7.93], al: ['ألمنيوم', 200, 2.7], ga: ['مجلفن', 400, 7.85] };
const PROF = { L: ['زاوية L', [[50], [50, 90]]], U: ['مجرى U', [[40], [60, 90], [40, 90]]], Z: ['حرف Z', [[40], [60, 90], [40, -90]]], hat: ['قبعة', [[25], [40, 90], [60, -90], [40, -90], [25, 90]]] };
const Kauto = (r, t) => Math.min(.5, Math.max(.25, (.65 + .5 * Math.log10(Math.max(r, 1e-6) / t)) / 2)); // DIN 6935: k/2
const bend = {
  id: 'bend', icon: '📄', name: 'ثني الصاج', desc: 'طول الفرد ومواضع خطوط الثني وقوة المكبس',
  fields: [
    { k: 'pr', l: 'الشكل', t: 'sel', d: 'U', o: Object.entries(PROF).map(([k, v]) => [k, v[0]]).concat([['own', 'شكل خاص']]), set: v => { if (PROF[v.pr]) v.lg = PROF[v.pr][1].map(([l, a]) => ({ l, a: a || 0 })); } },
    { k: 't', l: 'السماكة', u: 'mm', d: 2, min: 0, ex: 1, max: 30 }, { k: 'r', l: 'نصف القطر الداخلي', u: 'mm', d: 2, min: 0, ex: 1 },
    { k: 'lg', l: 'الأضلاع (المقاس الخارجي)', t: 'list', add: 'ضلع', max: 9, minN: 2, d: PROF.U[1].map(([l, a]) => ({ l, a: a || 0 })), f: [{ k: 'l', l: 'الطول', u: 'mm', d: 30, min: 0, ex: 1 }, { k: 'a', l: 'ثني قبله', u: '°', d: 90, min: -135, max: 135, notFirst: 1 }] },
    { k: 'w', l: 'عرض القطعة (طول خط الثني)', u: 'mm', d: 1000, min: 0, ex: 1 }, { k: 'm', l: 'المادة', t: 'sel', o: Object.entries(SHEET).map(([k, v]) => [k, v[0]]), d: 'st' },
    { k: 'km', l: 'معامل K', t: 'sel', o: [['auto', 'تلقائي حسب DIN 6935'], ['own', 'أدخله بنفسي']], d: 'auto', adv: 1 }, { k: 'K', l: 'قيمة K', u: '', d: .44, min: .2, max: .5, adv: 1, show: v => v.km === 'own' },
    { k: 'V', l: 'فتحة القالب V', u: 'mm', d: 0, min: 0, adv: 1, h: 'اتركها 0 ليحسبها 8 أضعاف السماكة' },
  ],
  calc(v) {
    const { t, r } = v, K = v.km === 'own' ? v.K : Kauto(r, t), V = v.V || 8 * t, [, Rm, rho] = SHEET[v.m], lg = v.lg, steps = [['معامل K', v.km === 'own' ? 'من إدخالك' : 'K = (0.65 + 0.5·log(r/t)) / 2', `r/t = ${fmt(r / t, 3)}  →  K = ${fmt(K, 3)}`]], warn = [];
    const B = lg.slice(1).map(q => { const a = Math.abs(q.a) * PI / 180; if (!a) fail('زاوية الثني لا يمكن أن تكون صفراً. احذف الضلع أو أدخل زاويته.'); const BA = a * (r + K * t), sb = Math.tan(a / 2) * (r + t); return { a, BA, sb, BD: 2 * sb - BA }; });
    const flat = [...lg.keys()].map(i => lg[i].l - (i ? B[i - 1].sb : 0) - (i < B.length ? B[i].sb : 0));
    flat.forEach((f, i) => { if (f <= 0) fail(`الضلع ${i + 1} قصير جداً: لا يبقى منه جزء مستقيم بعد الثني.`); });
    const L = flat.reduce((a, b) => a + b, 0) + B.reduce((a, b) => a + b.BA, 0), sum = lg.reduce((a, q) => a + q.l, 0);
    const seen = new Set(); B.forEach((b, i) => { const k = Math.abs(lg[i + 1].a); if (seen.has(k)) return; seen.add(k); steps.push([`طول القوس لثني ${fmt(k)}°`, 'BA = θ · (r + K·t)', `${fmt(b.a)} × (${fmt(r)} + ${fmt(K, 3)} × ${fmt(t)}) = ${fmt(b.BA)} mm`], [`الخصم لثني ${fmt(k)}°`, 'BD = 2·tan(θ/2)·(r + t) − BA', `${fmt(b.BD)} mm`]); });
    const F = 1.42 * Rm * t * t * v.w / V / 1000;
    steps.push(['طول الفرد', 'L = Σ الأضلاع − Σ BD', `${fmt(sum)} − ${fmt(sum - L)} = ${L.toFixed(2)} mm`], ['قوة الثني الحر', 'F = 1.42 · Rm · t² · w / V', `1.42 × ${Rm} × ${fmt(t)}² × ${fmt(v.w)} / ${fmt(V)} = ${fmt(F)} kN`]);
    if (r < t * (v.m === 'al' ? 1.5 : .8)) warn.push('نصف القطر صغير على هذه السماكة، وقد يتشقق الصاج. تأكد من توصية المورّد.');
    [0, lg.length - 1].forEach(i => { if (lg[i].l < .7 * V) warn.push(`الضلع ${i + 1} (${fmt(lg[i].l)} مم) أقصر من الحد العملي ${fmt(.7 * V)} مم لفتحة V${fmt(V)}، وقد ينزلق في القالب.`); });
    let x = 0; const lines = flat.map((f, i) => { x += f; if (i >= B.length) return 0; const c = x + B[i].BA / 2; x += B[i].BA; return c; }).slice(0, -1);
    // رسم المقطع: خط خارجي تقريبي بسماكة مكبرة
    let px = 0, py = 0, an = 0; const P = [[0, 0]]; lg.forEach((q, i) => { if (i) an += q.a * PI / 180; px += q.l * Math.cos(an); py -= q.l * Math.sin(an); P.push([px, py]); });
    const X = P.map(p => p[0]), Yy = P.map(p => p[1]), wx = Math.max(...X) - Math.min(...X) || 1, hy = Math.max(...Yy) - Math.min(...Yy) || 1, s = Math.min(230 / wx, 100 / hy), ox = 180 - (Math.max(...X) + Math.min(...X)) / 2 * s, oy = 80 - (Math.max(...Yy) + Math.min(...Yy)) / 2 * s, Q = P.map(p => [ox + p[0] * s, oy + p[1] * s]);
    let g = `<polyline points="${Q.map(p => p.map(z => z.toFixed(1)).join()).join(' ')}" class="sh" style="stroke-width:${Math.max(4, Math.min(10, t * s)).toFixed(1)}"/>`, cxm = (Math.max(...Q.map(p => p[0])) + Math.min(...Q.map(p => p[0]))) / 2, cym = 80;
    lg.forEach((q, i) => { const a = Q[i], b = Q[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; let nx = -dy / l, ny = dx / l; if (nx * (mx - cxm) + ny * (my - cym) < 0) { nx = -nx; ny = -ny; } g += T(mx + nx * 18, my + ny * 15 + 5, fmt(q.l)); });
    const fx = z => 24 + z / L * 312; g += `<rect x="24" y="186" width="312" height="30" class="p1"/>` + lines.map(z => Ln(fx(z), 180, fx(z), 222, 'cr')).join('') + dimH(24, 336, 240, `${L.toFixed(2)} mm`) + T(336, 174, 'الفرد وخطوط الثني', { a: 'start', ar: 1, c: 'b' });
    return {
      main: [['طول الفرد', L.toFixed(2), 'mm', 'big'], ['قوة المكبس', fmt(F / 9.81, 3), 'طن', 'big'], ['الخصم الكلي', fmt(sum - L), 'mm'], ['معامل K', fmt(K, 3), ''], ['فتحة القالب V', fmt(V), 'mm'], ['وزن القطعة', fmt(L * v.w * t * rho / 1e6, 3), 'kg']],
      table: { h: ['خط الثني', 'من الحافة mm', 'الزاوية'], r: lines.map((z, i) => [i + 1, z.toFixed(2), (lg[i + 1].a < 0 ? 'عكسي ' : '') + fmt(Math.abs(lg[i + 1].a)) + '°']) },
      note: 'المقاس الخارجي يُقاس إلى نقطة تقاطع السطحين الخارجيين. اثنِ قطعة تجربة واحدة، فمعامل K يتغير مع القالب والمادة.',
      warn, steps, svg: svg(252, g, 'مقطع القطعة والفرد'), raw: { L, K, lines, F },
    };
  },
};

/* ================= فحص المدخلات ================= */
const digits = s => String(s).trim().replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٫,،]/g, '.').replace(/−/g, '-');
const num = s => { const q = digits(s); return /^-?(\d+\.?\d*|\.\d+)$/.test(q) ? parseFloat(q) : NaN; };
const check = (f, raw) => { // يعيد [قيمة, خطأ]
  const x = num(raw); if (isNaN(x)) return [0, 'أدخل رقماً'];
  if (f.min != null && (f.ex && x <= f.min || f.minEx && x <= f.min || x < f.min)) return [x, f.ex || f.minEx ? `يجب أن يكون أكبر من ${f.min}` : `أقل قيمة ${f.min}`];
  if (f.int && !Number.isInteger(x)) return [x, 'أدخل عدداً صحيحاً'];
  if (f.max != null && x > f.max) return [x, `أكبر قيمة ${f.max}`]; return [x, null];
};
const defaults = tool => { const v = {}; tool.fields.forEach(f => { v[f.k] = f.t === 'list' ? f.d.map(r => ({ ...r })) : f.d; }); return v; };
// وحدات اختيارية بجانب الخانة: القيمة تُحوّل إلى الوحدة الأساسية قبل الفحص والحساب
const UK = { q: [['m³/h', 1], ['L/min', .06], ['L/s', 3.6], ['US gpm', .227125], ['برميل/يوم', .0066245]], h: [['m', 1], ['ft', .3048]], p: [['bar', 1], ['psi', .0689476], ['kPa', .01], ['kg/cm²', .980665]] };
const ukOf = f => f.uk || (f.u === 'm³/h' ? 'q' : f.u === 'bar' ? 'p' : f.u === 'm' && /رفع/.test(f.l) ? 'h' : null);
const unitF = (f, raw) => { const k = ukOf(f), u = k && raw[f.k + '~'], q = u && UK[k].find(x => x[0] === u); return q ? q[1] : 1; };
const run = (tool, raw) => { // يفحص ثم يحسب
  const v = {}, errs = {}; tool.fields.forEach(f => { if (f.t === 'sel') v[f.k] = raw[f.k]; });
  tool.fields.forEach(f => {
    if (f.t === 'sel') return; if (f.t === 'list') { v[f.k] = raw[f.k].map((r, i) => { const o = {}; f.f.forEach(g => { if (g.t === 'sel') { o[g.k] = r[g.k]; return; } if (g.notFirst && !i) { o[g.k] = 0; return; } const [x, e] = check(g, r[g.k]); o[g.k] = x; if (e) errs[`${f.k}.${i}.${g.k}`] = e; }); return o; }); return; }
    if (f.show && !f.show({ ...raw, ...v })) { const q = num(raw[f.k]); v[f.k] = isNaN(q) ? f.d : q; return; }
    const uf = unitF(f, raw), q = num(raw[f.k]); const [x, e] = check(f, uf !== 1 && !isNaN(q) ? String(q * uf) : raw[f.k]); v[f.k] = x; if (e) errs[f.k] = e;
  });
  if (Object.keys(errs).length) return { errs };
  try { const o = tool.calc(v); if (o.raw) o.raw.v = v; return o; } catch (e) { if (e.user) return { error: e.message }; throw e; }
};
// مدخلات الأداة نصاً كما أدخلها المستخدم وبوحدته: [الاسم، القيمة، هل هي نص عربي]
const inputs = (tool, raw) => { const out = [], lab = (g, x) => (g.o.find(o => String(o[0]) === String(x)) || ['', ''])[1];
  tool.fields.forEach(f => { if (f.show && !f.show(raw)) return;
    if (f.t === 'sel') { out.push([f.l, lab(f, raw[f.k]), true]); return; }
    if (f.t === 'list') { raw[f.k].forEach((r, i) => out.push([`${f.add} ${i + 1}`, f.f.filter(g => !(g.notFirst && !i)).map(g => g.t === 'sel' ? lab(g, r[g.k]) : `\u2066${num(r[g.k])}${g.u ? ' ' + g.u : ''}\u2069`).join('، '), true])); return; }
    const k = ukOf(f), q = unitF(f, raw), x = num(raw[f.k]), u = f.u || ''; out.push([f.l, q === 1 ? `${x} ${u}`.trim() : `${x} ${raw[f.k + '~']} = ${fmt(x * q)} ${UK[k][0][0]}`, false]); }); return out; };
const api = { inputs, _h: { fail, fmt, T, Ln, svg, arrowV, dimH }, tools: [drive, shaft, key, bearing, fits, bend], run, defaults, fmt, num, UK, ukOf, _: { goodman, yieldN, endur, beam, deflect, holeTol, shaftTol, eqLoad, Kauto, BRG } };
if (typeof module !== 'undefined') module.exports = api; else root.Calc = api;
})(this);
