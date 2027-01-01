// مجسمات «محاكاة»: كل نموذج يعيد قطعاً تتحرك بحالة st. الحساب في simlogic.js والشاشة في simlab.js
// build(K, L, st) قطع view3d ، step(st, v, r, dt) يحرّك ، key(v) متى يُبنى المجسم من جديد
window.SimGeo = (() => {
'use strict';
const G = Geo, { PI, T, RX, RZ, mul, mix, cl, hex, C } = G, WAT = hex('#2f8fe6'), W = [1, 1, 1], sc = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1], st9 = { metal: .9 };
// جزيئات تسير على مسار: pos(u، رقم) ، u من 0 إلى 1
const drops = (K, n, r, col, pos, st, key, show) => { if (Lite.on()) n = Math.ceil(n / 2); const g = K.many([G.sph(r, 7)]), c = typeof col === 'function' ? col : () => col; return [...Array(n)].map((_, i) => [i ? [] : g, () => c((st[key] + i / n) % 1, i), { metal: 0, same: i > 0, m: () => T(...pos((st[key] + i / n) % 1, i)), show }]); };
const jit = i => [Math.sin(i * 12.99) * .5, Math.sin(i * 78.2) * .5];
const pump = {
  c: [.15, .35, 0], R: 1.42, yaw: -.3, el: .3,
  build(K, L, st) {
    const M = (window.Machines || []).find(m => m.id === 'pump'), rot = ['imp', 'nut', 'key', 'sleeve', 'seal', 'shaft', 'hub', 'spacer'], ir = hex('#8d989f'), A0 = 1.75, A1 = 2 * PI + .32, P = M.build(View3D._h, true).filter(p => !['pipe', 'lock', 'vs'].includes(p[2].k) && !p[2].full && !p[2].only).map(([g, c, o]) => [g, c, { metal: o.metal, m: o.wheel ? () => o.wheel(1 - L.v.o / 100) : rot.includes(o.k) ? () => RX(st.a) : null }]);
    const pipe = (a, b) => K.part([[a, .1], [a, .125], [b, .125], [b, .1], [a, .1]], A0, A1); P.push([K.many([pipe(-1.5, -.86), G.ring(-.93, -.855, .1, .27, .01, 40), K.up(K.part([[1.12, .1], [1.12, .125], [1.3, .125], [1.3, .1], [1.12, .1]], PI / 2 + .6, PI / 2 + 2 * PI - .6), -.04), K.up(K.part([[1.66, .1], [1.66, .125], [2.1, .125], [2.1, .1], [1.66, .1]], PI / 2 + .6, PI / 2 + 2 * PI - .6), -.04), K.up(G.ring(1.055, 1.13, .1, .27, .01, 40), -.04)]), ir, { metal: .6 }]);
    const path = (u, i) => { const [a, b] = jit(i); if (u < .34) return [mix(-1.5, -.3, u / .34), a * .13, b * .13]; if (u < .52) { const t = (u - .34) / .18, r = mix(.1, .47, t), w = i * 2.4 + t * 2.2; return [mix(-.3, -.02, Math.min(1, t * 2)), r * Math.cos(w), r * Math.sin(w)]; } if (u < .7) { const t = (u - .52) / .18, w0 = i * 2.4 + 2.2, w1 = Math.ceil(w0 / (2 * PI)) * 2 * PI, w = mix(w0, w1, t); return [-.02 + a * .1, .5 * Math.cos(w), .5 * Math.sin(w)]; } const t = (u - .7) / .3; return [-.04 + a * .13, mix(.5, 2.1, t), b * .13]; };
    P.push(...drops(K, 46, .032, WAT, path, st, 'u', () => L.r.Q > 0 || L.v.o === 0)); P.push(...drops(K, 26, .034, () => W, (u, i) => { const w = i * 2.4 + st.a, r = .12 + .16 * u; return [-.24 + .12 * u, r * Math.cos(w), r * Math.sin(w)]; }, st, 'b', () => L.r.Q > 0 && L.r.m < 0)); return P;
  },
  step(st, v, r, dt) { st.a = (st.a + dt * v.n / 2900 * 9) % (2 * PI); st.u = (st.u + dt * r.Q / 50 * .36) % 1; st.b = (st.b + dt * 2.2) % 1; st.sh = r.Q && r.m < 0 ? Math.min(.02, -r.m * .008) : r.Q && r.x < .4 ? .006 : 0; },
};
const gears = {
  c: [0, -.02, 0], R: 1.55, yaw: .45, el: .3, key: v => v.a + ',' + v.b,
  build(K, L, st) {
    const v = L.v, m = 3.1 / (v.a + v.b), r1 = m * v.a / 2, r2 = m * v.b / 2, x1 = -1.5 + r1 + .02, x2 = x1 + r1 + r2, ph = v.b % 2 ? 0 : PI / v.b, seg = v.b > 60 ? 3 : 5, h = .2, dot = (r, z) => K.toZ(G.cyl(0, .012, .05, .003, 18), r, 0, z), P = [], h1 = Math.min(.09, r1 * .45);
    const g1 = G.ext(G.gear(v.a, m, .004, seg), -h, h, G.mXY, 0, h1), g2 = G.ext(G.gear(v.b, m, .004, seg), -h, h, G.mXY, 0, .12), M1 = () => mul(T(x1, 0, 0), RZ(st.a)), M2 = () => mul(T(x2, 0, 0), RZ(-st.a * v.a / v.b + PI + ph));
    P.push([g1, C.brass, { metal: .8, m: M1 }], [dot(r1 * .72, h), C.red, { metal: 0, m: M1 }], [g2, hex('#7f8f9a'), { metal: .45, m: M2 }], [dot(-r2 * .72, h), C.red, { metal: 0, m: M2 }], [K.toZ(G.ring(h - .01, h + .04, .12, .2, .01, 40)), hex('#6d7b85'), { metal: .8, m: M2 }]);
    P.push([K.toZ(G.cyl(-.95, .34, h1, .01, 32)), C.steel, { ...st9, m: M1 }], [K.toZ(G.cyl(-.95, .5, .12, .01, 32)), C.steel, { ...st9, m: M2 }], [K.toZ(K.many([G.cyl(-1.6, -.75, Math.max(.24, Math.min(.42, r1 * 1.5)), .03, 40)])), C.blue, { m: () => T(x1, 0, 0) }], [K.toZ(G.ring(-.75, -.5, .13, .28, .01, 36)), hex('#3d7a5f'), { m: () => T(x2, 0, 0) }]); return P;
  },
  step(st, v, r, dt) { st.a = (st.a + dt * Math.min(5, .5 + v.n / 1450 * 1.6)) % (2 * PI * v.b); },
};
const belt = {
  c: [0, .03, .1], R: 1.5, yaw: .4, el: .22, key: v => v.d,
  build(K, L, st) {
    const q = .00122, R1 = 125 * q, R2 = L.v.d * q, x1 = -1.02, x2 = .78, Z = [.07, .17, .27], P = [], a = Math.asin((R2 - R1) / (x2 - x1)), sh = (r, h) => { const p = [[0, h], [0, r + .03]]; Z.forEach(z => p.push([z - .045, r + .03], [z - .025, r - .05], [z + .025, r - .05], [z + .045, r + .03])); p.push([.34, r + .03], [.34, h], [0, h]); return K.toZ(G.rev(p, 64)); }, mk = (x, r, n) => K.many([...Array(n)].map((_, i) => K.toZ(G.cyl(.335, .35, Math.min(.03, r * .16), .002, 14), r * .7 * Math.cos(i * 2 * PI / n), r * .7 * Math.sin(i * 2 * PI / n), 0)));
    const A = () => mul(T(x1, 0, 0), RZ(-st.a)), B = () => mul(T(x2, 0, 0), RZ(-st.b)); P.push([sh(R1, .06), hex('#6d7b85'), { metal: .7, m: A }], [mk(0, R1, 3), C.red, { metal: 0, m: A }], [sh(R2, .09), hex('#6d7b85'), { metal: .7, m: B }], [mk(0, R2, 5), C.red, { metal: 0, m: B }]);
    const n = 26, pts = []; for (let i = 0; i <= n; i++) { const t = PI / 2 + a + (PI - 2 * a) * i / n; pts.push([x1 + R1 * Math.cos(t), R1 * Math.sin(t)]); } for (let i = 0; i <= n + 10; i++) { const t = -PI / 2 - a + (PI + 2 * a) * i / (n + 10); pts.push([x2 + R2 * Math.cos(t), R2 * Math.sin(t)]); } const len = [0]; pts.forEach((p, i) => { const e = pts[(i + 1) % pts.length]; len.push(len[i] + Math.hypot(e[0] - p[0], e[1] - p[1])); }); const tot = len[pts.length];
    const b = []; Z.forEach(z => pts.forEach((p, i) => { const e = pts[(i + 1) % pts.length], ox = e[0] - p[0], oy = e[1] - p[1], l = Math.hypot(ox, oy) || 1, h = .034, nx = -oy / l * h, ny = ox / l * h; b.push(G.ext([[p[0] + nx, p[1] + ny], [e[0] + nx, e[1] + ny], [e[0] - nx, e[1] - ny], [p[0] - nx, p[1] - ny]], z - .036, z + .036, G.mXY, 0)); })); P.push([K.many(b), () => (L.r.sl ? [.35, .09, .05] : hex('#23292c')), { metal: 0 }]);
    const at = u => { const s = (1 - u) * tot; let i = 0; while (i < pts.length - 1 && len[i + 1] < s) i++; const p = pts[i], e = pts[(i + 1) % pts.length], t = (s - len[i]) / (len[i + 1] - len[i] || 1); return [mix(p[0], e[0], t), mix(p[1], e[1], t), Math.atan2(e[1] - p[1], e[0] - p[0])]; }, tick = G.box(-.035, .035, .03, .042, .035, .305, .002); st.len = tot; st.r1 = R1; st.r2 = R2; for (let i = 0; i < 9; i++) P.push([i ? [] : tick, C.yel, { metal: 0, same: i > 0, m: () => { const [x, y, w] = at((st.u + i / 9) % 1); return mul(T(x, y, 0), RZ(w)); } }]);
    P.push([K.many([K.toZ(G.cyl(-1.3, -.3, .3, .03, 48), x1), K.toZ(G.cyl(-.3, .38, .055, .004, 24), x1), G.box(x1 - .3, x1 + .3, -.95, -.2, -1.2, -.4, .02)]), C.blue, {}], [K.toZ(G.cyl(-1.1, .42, .085, .004, 28), x2), C.steel, st9], [K.many([-.4, -1].flatMap(z => [K.toZ(G.ring(z - .09, z + .09, .088, .19, .01, 32), x2), G.box(x2 - .2, x2 + .2, -.95, -.14, z - .08, z + .08, .015)])), hex('#3d7a5f'), {}], [G.box(-1.5, 1.45, -1.02, -.94, -1.3, -.15, .02), C.dark, {}]); return P;
  },
  step(st, v, r, dt) { const w = Math.min(7, .8 + v.n / 1450 * 3); st.a += dt * w; const u = w * (st.r1 || .15) * (1 - r.s * .5); st.u = (st.u + dt * u / (st.len || 4)) % 1; st.b += dt * w * (st.r1 || .15) * (1 - r.s) / (st.r2 || .4); st.sh = r.sl ? .004 : 0; },
};
const cyl = {
  c: [.38, .02, 0], R: 2, yaw: -.3, el: .28, key: v => v.D + ',' + v.d,
  build(K, L, st) {
    const v = L.v, r = .17 + .25 * (v.D - 40) / 120, rr = r * v.d / 100, x0 = -1.5, x1 = .35, sh = (pr) => K.part(pr, PI / 2 + .9, PI / 2 + 2 * PI - .9), P = [], X = () => mix(x0 + .2, x1 - .2, st.x), red = [.78, .13, .09], blu = [.16, .42, .78];
    P.push([sh([[x0, r], [x0, r + .05], [x1, r + .05], [x1, r], [x0, r]]), hex('#8d989f'), { metal: .6 }], [K.many([G.cyl(x0 - .1, x0, r + .09, .01, 44), G.ring(x1, x1 + .12, rr + .004, r + .09, .01, 44), K.ty(r, r + .3, .05, x0 + .12), K.ty(r, r + .3, .05, x1 - .12), G.box(x0 - .3, x0 - .1, -.09, .09, -.05, .05, .02)]), hex('#3a4348'), { metal: .5 }]);
    P.push([K.many([G.cyl(-.09, .09, r - .003, .01, 44)]), C.brass, { metal: .7, m: () => T(X(), 0, 0) }], [G.cyl(.09, 1.95, rr, .008, 32), C.steel, { metal: .95, m: () => T(X(), 0, 0) }], [K.many([G.ring(1.9, 2.02, .02, rr + .06, .01, 28), G.box(2.02, 2.1, -.42, .42, -.35, .35, .02)]), hex('#5a6871'), { metal: .5, m: () => T(X(), 0, 0) }]);
    const unit = G.cyl(0, 1, r - .012, 0, 40), B = (f, a, b, c) => [unit, c, { metal: 0, m: () => { const A = a(), D = Math.max(.001, b() - A); return mul(T(A, 0, 0), sc(D, 1, 1)); } }]; P.push(B(0, () => x0 + .002, () => X() - .092, () => (st.dir > 0 ? red : blu)), B(0, () => X() + .092, () => x1 - .002, () => (st.dir > 0 ? blu : red)));
    P.push([G.box(-.16, .16, 0, 1, -.3, .3, .02), C.yel, { metal: .1, m: () => mul(T(X() + 2.28, -.45, 0), sc(1, .15 + .75 * L.v.F / 200, 1)) }], [K.many([G.box(-1.7, 3.1, -.56, -.46, -.5, .5, .02), G.box(x0 - .02, x0 + .12, -.48, -r, -.3, .3, .01), G.box(x1 - .05, x1 + .1, -.48, -r, -.3, .3, .01)]), C.dark, {}]);
    const y = r + .32; P.push([G.box(-.05, .05, 0, .16, -.05, .05, .005), () => (st.dir > 0 ? red : blu), { metal: 0, m: () => T(x0 + .12, y, 0) }], [G.box(-.05, .05, 0, .16, -.05, .05, .005), () => (st.dir > 0 ? blu : red), { metal: 0, m: () => T(x1 - .12, y, 0) }]); return P;
  },
  step(st, v, r, dt) { if (st.hold > 0) { st.hold -= dt; return; } const u = (st.dir > 0 ? r.v1 : r.v2) / 420; st.x += st.dir * dt * u; if (st.x >= 1) { st.x = 1; st.dir = -1; st.hold = .5; } else if (st.x <= 0) { st.x = 0; st.dir = 1; st.hold = .5; } st.sh = st.dir > 0 && !r.go ? .003 : 0; if (st.dir > 0 && !r.go && st.x > .45) st.dir = -1; },
  init: { x: .2, dir: 1, hold: 0 },
};
const rosim = {
  c: [0, .05, 0], R: 1.75, yaw: -.25, el: .3,
  build(K, L, st) {
    const P = [], sh = pr => K.part(pr, PI / 2 + .85, PI / 2 + 2 * PI - .85), gr = hex('#dfe6ea'); P.push([sh([[-1.3, 0], [-1.3, .4], [1.3, .4], [1.3, .36], [-1.24, .36], [-1.24, 0], [-1.3, 0]]), gr, { metal: .3 }], [K.many([G.cyl(1.3, 1.4, .43, .02, 48), G.ring(-1.42, -1.3, .05, .43, .02, 48)]), hex('#2b5f9e'), {}]);
    const leaf = []; for (let i = 0; i < 46; i++) { const a = i * .42, r = .1 + .2 * i / 46, b = a + .42, q = .1 + .2 * (i + 1) / 46, h = .008; leaf.push(G.ext([[r * Math.cos(a), r * Math.sin(a)], [q * Math.cos(b), q * Math.sin(b)], [(q + h) * Math.cos(b), (q + h) * Math.sin(b)], [(r + h) * Math.cos(a), (r + h) * Math.sin(a)]], -1.02, .55, G.mYZ, 0)); } P.push([K.many(leaf), hex('#f1ecd9'), { metal: 0 }], [G.cyl(-1.02, .3, .29, .004, 48), hex('#f6f3e6'), { metal: 0 }], [G.ring(-1.15, 1.9, .045, .075, .003, 28), hex('#9fd0f5'), { metal: .1 }]);
    P.push([K.many([G.cyl(-2.1, -1.4, .07, .004, 24), K.ty(-.95, -.36, .06, 1.05), G.cyl(1.05, 1.9, .06, .004, 24).map((v, i) => (i % 6 === 1 ? v - .95 : v))]), hex('#8d989f'), { metal: .7 }], [K.many([-.9, .9].map(x => G.box(x - .1, x + .1, -.8, -.38, -.3, .3, .02))), C.dark, {}]);
    const salt = hex('#e0912f'), pos = (u, i) => { const [a, b] = jit(i), w = i * 2.399, r = .325; if (u < .2) return [mix(-2.3, -1.2, u / .2), a * .1, b * .1]; if (u < .75) return [mix(-1.2, 1.1, (u - .2) / .55), r * Math.cos(w), r * Math.sin(w)]; const t = (u - .75) / .25; return t < .5 ? [1.05, mix(-.3, -.95, t * 2), .03] : [mix(1.05, 2.2, t * 2 - 1), -.95, .03]; };
    P.push(...drops(K, 44, .03, (u, i) => (i % 5 === 0 ? salt : WAT), pos, st, 'u')); P.push(...drops(K, 30, .03, WAT, (u, i) => { const w = i * 2.399, x = -1 + 1.9 * ((i * .618) % 1); return u < .45 ? [x, mix(.3, .06, u / .45) * Math.cos(w), mix(.3, .06, u / .45) * Math.sin(w)] : [mix(x, 2.3, (u - .45) / .55), .0, .0]; }, st, 'w', () => L.r.J > 0)); return P;
  },
  step(st, v, r, dt) { st.u = (st.u + dt * cl(.05 + r.Qf * .13, .05, .5)) % 1; st.w = (st.w + dt * cl(r.Q * .3, 0, .6)) % 1; },
};
const comp = {
  c: [0, .1, 0], R: 1.62, yaw: -.35, el: .2, key: v => v.c,
  build(K, L, st) {
    const P = [], cut = [PI / 2 + .85, PI / 2 + 2 * PI - .85], yc = -.95, cr = .34, rod = 1.02, top = yc + cr + rod + .19, hd = top + .02 + .68 * L.v.c / 100 * 1.0, blue = hex('#3f6f9f'), py = () => yc + cr * Math.cos(st.a) + Math.sqrt(rod * rod - (cr * Math.sin(st.a)) ** 2), fins = [...Array(7)].map((_, i) => [[-.42 + i * .13, .47], [-.42 + i * .13, .6], [-.38 + i * .13, .6], [-.38 + i * .13, .47], [-.42 + i * .13, .47]]);
    P.push([K.many([K.up(K.part([[-.5, .42], [-.5, .48], [hd, .48], [hd, .42], [-.5, .42]], ...cut)), ...fins.map(f => K.up(K.part(f, ...cut)))]), blue, {}], [K.many([K.up(K.part([[hd, 0], [hd, .6], [hd + .1, .6], [hd + .1, 0], [hd, 0]], ...cut)), K.up(G.ring(hd + .1, hd + .32, .1, .16, .01, 28), -.24), K.up(G.ring(hd + .1, hd + .32, .1, .16, .01, 28), .24)]), hex('#2c5378'), {}]);
    P.push([K.many([K.up(G.cyl(.02, .19, .415, .01, 48)), K.up(G.ring(-.16, .02, .36, .415, .008, 48)), K.toZ(G.cyl(-.3, .3, .07, .004, 20))]), hex('#c3cbd0'), { metal: .85, m: () => T(0, py(), 0) }], [K.many([K.up(G.ring(.1, .125, .4, .421, .003, 48)), K.up(G.ring(.05, .075, .4, .421, .003, 48))]), C.black, { m: () => T(0, py(), 0) }]);
    P.push([K.many([G.box(-.055, .055, -rod + .1, -.08, -.04, .04, .01), K.toZ(G.ring(-.06, .06, .07, .13, .008, 28)), K.toZ(G.ring(-.07, .07, .09, .17, .008, 32), 0, -rod)]), hex('#a9b3b9'), { metal: .8, m: () => mul(T(0, py(), 0), RZ(Math.asin(cr * Math.sin(st.a) / rod))) }]);
    const crank = K.many([K.toZ(G.cyl(-.5, .1, .1, .006, 28)), K.toZ(G.cyl(-.09, .09, .09, .004, 24), 0, cr), G.box(-.1, .1, -.28, cr + .1, -.2, -.09, .03), K.toZ(G.cyl(-.2, -.09, .24, .02, 32), 0, -.22)]); P.push([crank, C.steel, { metal: .8, m: () => mul(T(0, yc, 0), RZ(-st.a)) }], [K.toZ(K.many([G.ring(-1, -.8, .1, .62, .02, 56), G.ring(-.98, -.82, .62, .72, .02, 56)])), C.dark, { m: () => mul(T(0, yc, 0), RZ(-st.a)) }], [G.box(-.05, .05, .2, .6, -.79, -.77, .004), C.red, { metal: 0, m: () => mul(T(0, yc, 0), RZ(-st.a)) }], [K.many([G.box(-.7, .7, -1.62, -1.5, -.75, .5, .02), G.box(-.6, -.5, -1.5, -.5, -.7, .3, .02), G.box(.5, .6, -1.5, -.5, -.7, .3, .02)]), hex('#2c5378'), {}]);
    const gas = K.up(G.cyl(0, 1, .412, 0, 40)), col = () => { const t = cl((st.p - 1) / 9); return [mix(.25, .9, t), mix(.6, .22, t), mix(.95, .1, t)]; }; P.push([gas, col, { flat: 1, al: .38, m: () => { const a = py() + .19, h = Math.max(.01, hd - a); return mul(T(0, a, 0), sc(1, h, 1)); } }]);
    const vin = () => st.x < PI && st.p <= 1.001, vout = () => st.x >= PI && st.p >= L.r.r - .01, pl = K.up(G.cyl(-.012, .012, .12, .003, 28)); P.push([pl, () => (vin() ? C.green : C.steel), { metal: .6, m: () => T(-.24, hd - .02 - (vin() ? .035 : 0), 0) }], [pl, () => (vout() ? C.red : C.steel), { metal: .6, m: () => T(.24, hd + .11 + (vout() ? .035 : 0), 0) }]);
    P.push(...drops(K, 7, .028, hex('#58a8e8'), (u, i) => [-.24 + jit(i)[0] * .12, mix(hd + .6, hd + .02, u), jit(i)[1] * .12], st, 'u', vin), ...drops(K, 7, .028, hex('#e0532f'), (u, i) => [.24 + jit(i)[0] * .12, mix(hd + .05, hd + .65, u), jit(i)[1] * .12], st, 'u', vout)); return P;
  },
  step(st, v, r, dt) { st.a = (st.a + dt * (.9 + v.n / 900 * 1.6)) % (2 * PI); st.x = st.a; const q = SimX.by('comp').pv(r, st.a); st.p = q[1]; st.dot = q; st.u = (st.u + dt * 1.6) % 1; },
  init: { p: 1, x: 0 },
};
return { pump, gears, belt, cyl, rosim, comp, $: { drops, sc, jit, WAT, st9 } };
})();
