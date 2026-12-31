// كمية البيتون: عنصر واحد أو عدة عناصر في طلبية واحدة. تُختبر في tests/conc.test.js
(function (root) {
'use strict';
const C = typeof module !== 'undefined' ? require('./calc.js') : root.Calc, { fail, fmt, T, Ln, svg } = C._h, PI = Math.PI;
const RHO = 2500; // كغ/م³ للبيتون المسلح، قيمة معتادة
// كل عنصر: [الاسم، الخانات، الحجم م³ للقطعة، نص الأبعاد]
const EL = {
  slab: ['بلاطة', 'L W t', v => v.L * v.W * v.t / 100, v => `${fmt(v.L)} × ${fmt(v.W)} m × ${fmt(v.t)} cm`],
  foot: ['أساس منفرد', 'L W t', v => v.L * v.W * v.t / 100, v => `${fmt(v.L)} × ${fmt(v.W)} m × ${fmt(v.t)} cm`],
  col: ['عمود مستطيل', 'a b H', v => v.a * v.b / 1e4 * v.H, v => `${fmt(v.a)} × ${fmt(v.b)} cm × ${fmt(v.H)} m`],
  cir: ['عمود دائري', 'D H', v => PI / 4 * (v.D / 100) ** 2 * v.H, v => `⌀${fmt(v.D)} cm × ${fmt(v.H)} m`],
  beam: ['جائز', 'a b L', v => v.a * v.b / 1e4 * v.L, v => `${fmt(v.a)} × ${fmt(v.b)} cm × ${fmt(v.L)} m`],
  strip: ['شيناج', 'a b L', v => v.a * v.b / 1e4 * v.L, v => `${fmt(v.a)} × ${fmt(v.b)} cm × ${fmt(v.L)} m`],
  wall: ['جدار بيتوني', 'L H t', v => v.L * v.H * v.t / 100, v => `${fmt(v.L)} × ${fmt(v.H)} m × ${fmt(v.t)} cm`],
};
const has = k => v => EL[v.ty][1].split(' ').includes(k);
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`, up = x => Math.ceil(x - 1e-9);
const bags = n => { const m = n % 100; return m >= 3 && m <= 10 ? 'أكياس' : m >= 11 ? 'كيساً' : 'كيس'; };
// توزيع الكمية على الخلاطات: العدد وما في الأخيرة
const split = (V, cap) => { const n = Math.max(1, up(V / cap)); return { n, last: V - (n - 1) * cap }; };
const m3 = x => `<bdi dir="ltr" style="white-space:nowrap">${fmt(x, 3)} m³</bdi>`;
const trucks = ({ n, last }, cap) => { const full = last > cap - 1e-6; return n === 1 ? (full ? 'خلاطة واحدة ممتلئة' : `خلاطة واحدة، فيها ${m3(last)}`) : full ? (n === 2 ? 'خلاطتان ممتلئتان' : `${cnt(n, '', '', 'خلاطات', 'خلاطة')} كلها ممتلئة`) : n === 2 ? `خلاطتان: الأولى ممتلئة، والثانية فيها ${m3(last)}` : n === 3 ? `3 خلاطات: اثنتان ممتلئتان، والثالثة فيها ${m3(last)}` : `${cnt(n, '', '', 'خلاطات', 'خلاطة')}: كلها ممتلئة إلا الأخيرة، وفيها ${m3(last)}`; };
/* ---------- الرسم: علبة مائلة بالأبعاد الثلاثة، والنسب مقرّبة حتى يبقى الشكل واضحاً ---------- */
const box = (lx, ly, lz, nx, ny, nz) => { // lx على اليمين، ly على اليسار، lz الارتفاع
  const m = Math.max(lx, ly, lz), k = (x, mn) => Math.max(mn, x / m), X = 135 * k(lx, .22), Y = 120 * k(ly, .22), Z = 120 * k(lz, .1), cx = (294 - X - Y) / 2 + Y, y0 = 34 + (X + Y) * .36 + Z, p = (a, b) => [cx + a, y0 - b], q = P => P.map((x, i) => (i ? 'L' : 'M') + x[0].toFixed(1) + ' ' + x[1].toFixed(1)).join('') + 'Z';
  const A = p(0, 0), B = p(X, X * .36), D = p(-Y, Y * .36), A1 = p(0, Z), B1 = p(X, X * .36 + Z), D1 = p(-Y, Y * .36 + Z), E1 = p(X - Y, (X + Y) * .36 + Z);
  const off = t => 22 + Math.max(0, t.length - 5) * 5, dim = (a, b, dx, dy, s, tx, ty) => `<path d="M${(a[0] + dx).toFixed(1)} ${(a[1] + dy).toFixed(1)}L${(b[0] + dx).toFixed(1)} ${(b[1] + dy).toFixed(1)}" class="d dl2" marker-start="url(#dt)" marker-end="url(#dt)"/>` + T((a[0] + b[0]) / 2 + dx + tx, (a[1] + b[1]) / 2 + dy + ty, s, { c: 'dn' });
  return [y0 + 34, `<defs><marker id="dt" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.4" class="dc2"/></marker></defs><path d="${q([D1, E1, B1, A1])}" class="ct"/><path d="${q([D, A, A1, D1])}" class="cl3"/><path d="${q([A, B, B1, A1])}" class="cr3"/>` + dim(A, B, 5, 13, nx, off(nx), 12) + dim(D, A, -5, 13, ny, -off(ny), 12) + dim(B, B1, 14, 0, nz, 30, 5)];
};
const cyl = (d, h, nd, nh) => { const m = Math.max(d, h), W = Math.max(44, 150 * d / m), Z = Math.max(24, 150 * h / m), e = W * .16, x = 180, y = 24 + e, r = W / 2; return [y + Z + e + 22, `<path d="M${x - r} ${y}V${y + Z}A${r} ${e} 0 0 0 ${x + r} ${y + Z}V${y}Z" class="cl3"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${e}" class="ct"/>` + Ln(x - r, y, x + r, y, 'd dl2') + T(x, y - e - 7, nd, { c: 'dn' }) + Ln(x + r + 14, y, x + r + 14, y + Z, 'd dl2') + Ln(x + r + 9, y, x + r + 19, y, 'd dl2') + Ln(x + r + 9, y + Z, x + r + 19, y + Z, 'd dl2') + T(x + r + 44, y + Z / 2 + 5, nh, { c: 'dn' })]; };
const draw = v => {
  const m = x => `${fmt(x)} m`, c = x => `${fmt(x)} cm`, g = { slab: () => box(v.L, v.W, v.t / 100, m(v.L), m(v.W), c(v.t)), foot: () => box(v.L, v.W, v.t / 100, m(v.L), m(v.W), c(v.t)), col: () => box(v.a / 100, v.b / 100, v.H, c(v.a), c(v.b), m(v.H)), cir: () => cyl(v.D / 100, v.H, '⌀' + c(v.D), m(v.H)), beam: () => box(v.L, v.a / 100, v.b / 100, m(v.L), c(v.a), c(v.b)), strip: () => box(v.L, v.a / 100, v.b / 100, m(v.L), c(v.a), c(v.b)), wall: () => box(v.L, v.t / 100, v.H, m(v.L), c(v.t), m(v.H)) }[v.ty]();
  return svg(Math.ceil(g[0]), g[1], `${EL[v.ty][0]}: ${EL[v.ty][3](v)}. الرسم للتوضيح وليس بمقياس`);
};
const conc = {
  id: 'conc', icon: '🧊', name: 'كمية البيتون', desc: 'كم متراً مكعباً وكم خلاطة تطلب', lv: 'g', kw: 'خرسانة باطون صب خلاطة جبالة بلاطة أساس قاعدة عمود جائز كمرة شيناج ميدة جدار إسمنت كيس concrete volume',
  fields: [
    { k: 'ty', l: 'العنصر', t: 'sel', o: Object.entries(EL).map(([k, x]) => [k, x[0]]), d: 'slab' },
    { k: 'L', l: 'الطول', u: 'm', d: 12, min: 0, ex: 1, max: 1000, show: has('L') },
    { k: 'W', l: 'العرض', u: 'm', d: 10, min: 0, ex: 1, max: 1000, show: has('W') },
    { k: 'a', l: 'عرض المقطع', u: 'cm', d: 30, min: 0, ex: 1, max: 500, show: has('a') },
    { k: 'b', l: 'ارتفاع المقطع', u: 'cm', d: 60, min: 0, ex: 1, max: 500, show: has('b') },
    { k: 'D', l: 'القطر', u: 'cm', d: 50, min: 0, ex: 1, max: 500, show: has('D') },
    { k: 'H', l: 'الارتفاع', u: 'm', d: 3, min: 0, ex: 1, max: 200, show: has('H') },
    { k: 't', l: 'السماكة', u: 'cm', d: 15, min: 0, ex: 1, max: 500, show: has('t') },
    { k: 'n', l: 'العدد', d: 1, min: 0, max: 10000, int: 1 },
    { k: 'w', l: 'الهدر', u: '%', d: 5, min: 0, max: 30, adv: 1, h: 'لما يضيع في المضخة والقالب. 3 إلى 7 معتاد' },
    { k: 'cap', l: 'سعة الخلاطة', u: 'm³', d: 8, min: 0, ex: 1, max: 20, adv: 1, h: 'اسأل المعمل. السيارات تختلف' },
    { k: 'ce', l: 'العيار', u: 'kg/m³', d: 350, min: 50, max: 800, adv: 1, h: 'كمية الإسمنت في المتر المكعب، وليست مقاومة البيتون' },
    { k: 'bg', l: 'وزن كيس الإسمنت', u: 'kg', d: 50, min: 0, ex: 1, max: 100, adv: 1 },
    { k: 'bag', l: 'عناصر الطلبية', t: 'bag' },
  ],
  calc(v) {
    const e = EL[v.ty], one = e[2](v), here = one * v.n, B = v.bag || [], sum = B.reduce((a, x) => a + x.V, 0), net = here + sum;
    if (!v.n && !B.length) fail('أدخل العدد: قطعة واحدة على الأقل.');
    const V = net * (1 + v.w / 100), tr = split(V, v.cap), order = up(V * 2) / 2, sacks = up(V * v.ce / v.bg), W = net * RHO / 1000, load = v.ty === 'slab' ? v.t / 100 * RHO : 0;
    const d = { slab: `${fmt(v.L)} × ${fmt(v.W)} × ${fmt(v.t / 100)}`, foot: `${fmt(v.L)} × ${fmt(v.W)} × ${fmt(v.t / 100)}`, col: `${fmt(v.a / 100)} × ${fmt(v.b / 100)} × ${fmt(v.H)}`, cir: `3.1416 / 4 × ${fmt(v.D / 100)}² × ${fmt(v.H)}`, beam: `${fmt(v.a / 100)} × ${fmt(v.b / 100)} × ${fmt(v.L)}`, strip: `${fmt(v.a / 100)} × ${fmt(v.b / 100)} × ${fmt(v.L)}`, wall: `${fmt(v.L)} × ${fmt(v.H)} × ${fmt(v.t / 100)}` }[v.ty];
    const steps = []; if (v.n) steps.push([`حجم ${e[0]}`, { cir: 'V = π / 4 · D² · H · n', col: 'V = a · b · H · n', beam: 'V = a · b · L · n', strip: 'V = a · b · L · n', wall: 'V = L · H · t · n' }[v.ty] || 'V = L · W · t · n', `${d} × ${fmt(v.n)} = ${fmt(here)} m³`]);
    if (B.length) steps.push(['مع عناصر الطلبية', 'V = V₁ + V₂ + …', `${[...(v.n ? [here] : []), ...B.map(x => x.V)].map(x => fmt(x)).join(' + ')} = ${fmt(net)} m³`]);
    steps.push(['مع الهدر', 'V = V · (1 + w)', `${fmt(net)} × ${fmt(1 + v.w / 100)} = ${fmt(V)} m³`], ['عدد الخلاطات، مقرّباً للأعلى', 'N = V / C', `${fmt(V)} / ${fmt(v.cap)} = ${fmt(V / v.cap, 3)} → ${tr.n}`], ['الوزن', `W = V · ${RHO} / 1000`, `${fmt(net)} × ${RHO} / 1000 = ${fmt(W)} t`], ['الإسمنت إن خلطت في الموقع', 'N = V · c / m', `${fmt(V)} × ${fmt(v.ce)} / ${fmt(v.bg)} = ${fmt(V * v.ce / v.bg)} → ${sacks}`]);
    return {
      main: [['الكمية المطلوبة', fmt(V), 'm³', 'big'], [B.length ? 'الحجم الصافي للكل' : 'الحجم الصافي', fmt(net), 'm³'], ['الوزن', fmt(W), 'طن'], ['إسمنت إن خلطت في الموقع', fmt(sacks), `${bags(sacks)} (${fmt(v.bg)} كغ)`]],
      verdict: ['info', trucks(tr, v.cap)], warn: [], next: [['mix', 'مكوّنات الخلطة في الموقع', { V: +Math.min(1e5, Math.max(.001, V)).toPrecision(4), ce: Math.min(600, Math.max(100, v.ce)) }]], steps, note: `الوزن على كثافة ${RHO} كغ/م³ للبيتون المسلح، ومن الحجم الصافي بلا هدر.`, svg: draw(v),
      raw: { V, net, here, one, tr, order, sacks, W, load, nb: B.length },
    };
  },
};
// ما يُضاف إلى الطلبية من العنصر الحالي
conc.item = (v, r) => ({ n: `${EL[v.ty][0]}${v.n > 1 ? ` × ${fmt(v.n)}` : ''}`, d: EL[v.ty][3](v), V: +r.raw.here.toPrecision(8) });
conc._ = { EL, split, trucks }; Object.assign(C._h, { box, cyl, bags, up, wpm: d => PI / 4 * d * d * 1e-6 * 7850 }); C.tools.push(conc); if (typeof module !== 'undefined') module.exports = C;
})(this);
