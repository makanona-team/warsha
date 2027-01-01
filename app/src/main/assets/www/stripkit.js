// أدوات مشتركة لمجسمات «فكّ وركّب» و«محاكاة»: أسطوانة رأسية أو عميقة، مسدس، أنبوب، يد صمام، قفل كهرباء
(function (root) {
'use strict';
root.StripKit = V => {
  const G = root.Geo, { PI, rev, cyl, ring, ext, mYZ, mXY, box, mv, xf, RX, RZ, T, mul, hex, C } = G, { part } = V, ZX = [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1];
  const many = L => L.reduce((o, g) => { for (let i = 0; i < g.length; i++) o.push(g[i]); return o; }, []), up = (g, x = 0, y = 0, z = 0) => mv(xf(g, RZ(PI / 2)), x, y, z), toZ = (g, x = 0, y = 0, z = 0) => mv(xf(g, ZX), x, y, z);
  const hexa = (r, x0, x1) => ext([...Array(6)].map((_, i) => [r * Math.cos(i * PI / 3), r * Math.sin(i * PI / 3)]), x0, x1, mYZ, .006), FV = [PI / 2 + .8, PI / 2 + 2 * PI - .8], sec = (cut, pr, a = FV[0], b = FV[1]) => (cut ? part(pr, a, b) : rev(pr, 56));
  const tx = (a, b, r, y, z = 0) => mv(cyl(a, b, r, .003, 20), 0, y, z), ty = (a, b, r, x, z = 0) => up(cyl(a, b, r, .003, 20), x, 0, z), tz = (a, b, r, x, y) => toZ(cyl(a, b, r, .003, 20), x, y, 0);
  const ringM = (x, y, z, a, r) => { const L = []; for (let i = 0; i < a; i++) L.push([x, y + r * Math.cos(i * 2 * PI / a), z + r * Math.sin(i * 2 * PI / a)]); return L; };
  const wheel = (r = .18) => many([ring(-.018, .018, r * .82, r, .008, 36), ring(-.014, .014, 0, r * .25, .005, 20), ...[0, 1, 2].map(i => xf(box(-.009, .009, -r * .88, r * .88, -.013, .013, 0), RX(i * PI / 3)))]); // محورها X
  const valve = (B, k, x, y, r, a0 = 0) => { const b = [[-.2, r], [-.2, r * 1.9], [-.15, r * 1.9], [-.12, r * 1.35], [0, r * 1.6], [.12, r * 1.35], [.15, r * 1.9], [.2, r * 1.9], [.2, r]]; B.push([many([mv(rev(b, 36), x, y, 0), ty(y + r, y + r + .36, .028, x)]), hex('#3a4348'), { k, metal: .4 }]); B.push([wheel(), C.green, { k, metal: .2, red: 1, wheel: a => mul(mul(T(x, y + r + .36, 0), RZ(PI / 2)), RX(a0 + a * 9)) }]); };
  const lockBox = (B, k, x, y, z) => { B.push([box(x - .18, x + .18, y, y + .44, z - .08, z + .08, .015), hex('#8d989f'), { k, metal: .3 }]); B.push([box(x - .05, x + .05, y + .2, y + .34, z + .08, z + .12, .01), C.green, { k, metal: .2, red: 1 }]); B.push([many([box(x - .05, x + .05, y + .06, y + .16, z + .09, z + .14, .01), toZ(ring(-.012, .012, .028, .042, .003, 20), x, y + .17, z + .115), box(x + .07, x + .17, y + .02, y + .17, z + .09, z + .1, .002)]), C.red, { k, metal: .2, only: 1 }]); };
  const lerp = (p, q, r0 = 0, r1 = 0) => a => mul(T(p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a, p[2] + (q[2] - p[2]) * a), RZ(r0 + (r1 - r0) * a));
  // كابل أو خرطوم يمر على نقاط، بانحناء ناعم
  const rope = (P, r, n = 5, sd = 10) => { const at = (i, t) => { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)); }, L = [], g = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) L.push(at(i, k / n)); L.push(P[P.length - 1]);
    for (let i = 1; i < L.length; i++) { const d = L[i].map((v, j) => v - L[i - 1][j]), l = Math.hypot(...d); if (l < 1e-6) continue; const u = d.map(v => v / l), w = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0], c = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], q = Math.hypot(...c), v = c.map(y => y / q), t = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; g.push(mv(xf(cyl(-r * .15, l + r * .15, r, 0, sd), [...u, 0, ...v, 0, ...t, 0, 0, 0, 0, 1]), ...L[i - 1])); } return many(g); };
  // جهاز قياس على حامل: شاشته خضراء حين يقرأ صفراً
  const meter = (B, k, x, y, z) => { B.push([many([box(x - .13, x + .13, y, y + .42, z - .05, z + .05, .03)]), C.yel, { k, metal: .1 }]); B.push([box(x - .09, x + .09, y + .25, y + .37, z + .05, z + .06, .004), hex('#d8432b'), { k, metal: 0, off: 1 }]); B.push([box(x - .09, x + .09, y + .25, y + .37, z + .05, z + .06, .004), C.green, { k, metal: 0, only: 1 }]); B.push([toZ(cyl(.05, .075, .055, .006, 24), x, y + .13, z), C.dark, { k, metal: .2 }]); };
  return { ...G, part, rope, meter, many, up, toZ, hexa, FV, sec, tx, ty, tz, ringM, wheel, valve, lockBox, lerp, ZX };
};
root.StripKit.reg = D => { if (typeof module !== 'undefined') return D; (root.Machines = root.Machines || []).push(D); return D; };
// عنصر بناء: steps بترتيب التنفيذ، ولكل خطوة af (ما يجب أن يسبقها، والافتراضي الخطوة السابقة). يتحول إلى شكل الآلات نفسه
root.StripKit.make = D => {
  const S = D.steps.map((p, i) => ({ ...p, af: p.af || (i ? [D.steps[i - 1].k] : []), o: p.i })); S.forEach(p => { p.need = S.filter(q => q.af.includes(p.k)).map(q => q.k); if (p.act) { p.todo = p.todo || p.n; p.ti = p.ti || ['تراجع', p.n]; } });
  return root.StripKit.reg({ make: 1, eng: 'cv', fin: ['الموقع فارغ', 'ابدأ من أول خطوة.', ...D.end], parts: S.slice().reverse(), seq: S.map(p => p.k), inUnit: [], stand: [], flat: [], floor: -1.3, mat: [-1.9, 1.9, 1.6], out: {}, big: { c: D.views[0][1], R: D.views[0][2] }, ...D, steps: undefined });
};
if (typeof module !== 'undefined') module.exports = root.StripKit;
})(typeof window !== 'undefined' ? window : globalThis);
