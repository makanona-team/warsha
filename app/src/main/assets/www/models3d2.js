// مجسمات المضخات والأنابيب والتكييف وجيب المهندس
(() => {
'use strict';
const { PI, sin, cos, mix, cl, I, mul, T, RX, RZ, rev, cyl, ring, ext, mXY, mYZ, box, mv, xf, sph, arrow, hex, C } = Geo, { part, S, f, BAD } = View3D._h, N = View3D.add;
const UP = RZ(PI / 2), ST = { metal: .95 }, WATER = hex('#2f8fd0'), GLASS = hex('#9fd0ef'), PV = hex('#1b2f6b'), WHITE = hex('#f3f5f6'), near = () => 1 - S.e * 1.6;
const hexg = (s, x0, x1, hole) => ext([...Array(6)].map((_, i) => [s / Math.sqrt(3) * cos(i * PI / 3), s / Math.sqrt(3) * sin(i * PI / 3)]), x0, x1, mYZ, s * .03, hole);
const vcyl = (y0, y1, r, b, s) => xf(cyl(y0, y1, r, b, s), UP), cutv = (pr, s = 64) => { const q = pr[0] + '' === pr[pr.length - 1] + '' ? pr : [...pr, pr[0]]; return S.cut ? xf(part(q, .55 * PI, 2.05 * PI, s), UP) : xf(rev(q, s), UP); };

/* الفلنجة: فلنجتان متقابلتان على محور X مع الجوان والبراغي */
N('flange', r => {
  const OD = r.OD, ro = OD / 2, dm = r.dm, ID = Math.max(14, OD * .42 - 10), t = cl((r.L - 3.4 * dm - 6) / 2, 10, OD * .2), hub = ID / 2 + Math.max(6, t * .35), gp = 1.5, P = [], ex = s => () => T(s * S.e * (t + dm * 2), 0, 0), cut = q => S.cut ? part(q, .62 * PI, 2.12 * PI, 72) : rev(q, 80);
  for (const s of [-1, 1]) { const q = [[s * gp, ID / 2], [s * gp, ro * .62], [s * (gp + 2), ro * .62], [s * (gp + 2), ro], [s * (gp + t), ro], [s * (gp + t), hub], [s * (gp + t * 2.2), ID / 2 + 4], [s * (gp + t * 3.6), ID / 2 + 4], [s * (gp + t * 3.6), ID / 2], [s * gp, ID / 2]]; P.push([cut(s > 0 ? q.reverse() : q), s < 0 ? C.green : C.blue, { metal: .55, m: ex(s) }]); }
  P.push([cut([[-gp, ro * .6], [-gp, ro * .7], [gp, ro * .7], [gp, ro * .6], [-gp, ro * .6]]), C.yel, { metal: .3, m: () => T(0, S.e * ro * 1.2, 0) }]);
  const b = [], nu = [], Ls = r.L, s = r.s; for (let i = 0; i < r.n; i++) { const a = (i + .5) / r.n * 2 * PI; if (S.cut && a > .62 * PI && a < 2 * PI) continue; const y = r.bc / 2 * cos(a), z = r.bc / 2 * sin(a); b.push(...mv(cyl(-Ls / 2, Ls / 2, dm / 2, dm * .05, 18), 0, y, z)); for (const q of [-1, 1]) nu.push(...mv(hexg(s, q > 0 ? gp + t : -gp - t - dm, q > 0 ? gp + t + dm : -gp - t, 0), 0, y, z)); }
  P.push([b, C.steel, ST], [nu, C.dark, { metal: .6 }]);
  return { P, L: [[() => [0, ro * 1.18, 0], `<bdi>${r.n} × ${r.ds}" × ${r.L} mm</bdi>`, near], [() => [0, -ro * 1.18, 0], `Class <bdi>${r.c}</bdi>، شد <bdi>${f(r.Tq)} N·m</bdi>`]], R: Math.max(ro * 1.15, (t * 3.6 + gp) * 1.05), hy: ro * 1.3, R2: ro * 1.6, yaw: .95, el: .22, cut: 1, ex: 'تفكيك', cap: 'الجوان الأصفر بين وجهي الفلنجتين. سماكة الفلنجة تقريبية من طول البرغي.' };
});

/* الخزان بمنسوبه */
N('tank', r => {
  const v = r.v, P = [], Ht = r.Ht, k = 6 / Math.max(Ht, v.sh === 'vc' ? v.D : v.sh === 'bx' ? Math.max(v.A, v.B) : v.A, v.D || 0), h = Math.min(v.h, Ht) * k;
  if (v.sh === 'vc') { const R = v.D / 2 * k, H = Ht * k; P.push([cutv([[0, 0], [0, R], [H, R], [H, R * .98], [.04, R * .98], [.04, 0]]), C.sheet, { metal: .6 }], [cutv([[.05, 0], [.05, R * .975], [Math.max(.06, h), R * .975], [Math.max(.06, h), 0]]), WATER, { metal: .3 }], [cutv([[H, 0], [H + R * .12, R * .2], [H + .02, R]]), C.sheet, { metal: .6 }]); }
  else if (v.sh === 'bx') { const a = v.A * k / 2, b = v.B * k / 2, H = Ht * k; P.push([[...box(-a, a, 0, .05, -b, b, 0), ...box(-a, -a + .05, 0, H, -b, b, 0), ...box(-a, a, 0, H, -b, -b + .05, 0), ...box(a - .05, a, 0, H, -b, b, 0)], C.sheet, { metal: .5 }], [box(-a + .05, a - .05, .05, Math.max(.06, h), -b + .05, b - .02, 0), WATER, { metal: .3 }]); }
  else { const R = v.D / 2 * k, L = v.A * k / 2, hh = Math.min(h, 2 * R), q = []; const a0 = Math.acos(cl((R - hh) / R, -1, 1)); for (let i = 0; i <= 32; i++) { const a = mix(-a0, a0, i / 32); q.push([R * sin(a), R - R * cos(a)]); } P.push([S.cut ? part([[-L, R], [L, R]].map(p => [p[0], p[1]]).concat([[L, R * .97], [-L, R * .97], [-L, R]]), .6 * PI, 2.1 * PI, 64) : rev([[-L, 0], [-L, R], [L, R], [L, 0]], 64), C.sheet, { metal: .6, m: () => T(0, R, 0) }]); if (hh > .01) P.push([ext(q.map(([x, y]) => [x * .98, y + .01]), -L * .99, L * .99, (a, b, c) => [c, b, a], 0), WATER, { metal: .3 }]); }
  return { P, L: [[() => [0, (v.sh === 'hc' ? v.D : Ht) * k + .7, 0], `<bdi>${f(r.Vn)} / ${f(r.V)} m³</bdi>`]], R: 4.6, hy: 4.4, c: [0, (v.sh === 'hc' ? v.D : Ht) * k / 2, 0], yaw: .6, el: .3, cut: v.sh !== 'bx' ? 1 : 0, cap: 'الأزرق هو الماء عند منسوبك.' };
});

/* خزان الضغط */
N('ptank', r => { const P = [], R = .7, H = 2.4, w = .15 + (1 - r.fill) * .3; const sh = [[0, 0], [0, R * .55], [R * .45, R], [H - R * .45, R], [H, R * .55], [H, 0]]; P.push([cutv(sh.map(([y, x]) => [y, x])), C.blue, { metal: .3 }], [cutv([[.05, 0], [.05, R * .52], [R * .45, R * .97], [H * w + .4, R * .97], [H * w + .4, 0]]), WATER, { metal: .3 }], [cutv([[H * w + .4, 0], [H * w + .4, R * .96], [H * w + .45, R * .96], [H * w + .45, 0]]), C.black, { metal: .1 }], [[...box(-.5, -.42, -.4, .1, -.06, .06, 0), ...box(.42, .5, -.4, .1, -.06, .06, 0)], C.dark], [xf(cyl(-.3, .05, .07), UP), C.steel, ST]);
  return { P, L: [[() => [0, H + .45, 0], `<bdi>${r.pick || f(r.Vt)} L</bdi>`], [() => [R + .4, H * .8, 0], 'هواء مضغوط'], [() => [R + .4, .5, 0], 'ماء']], R: 1.9, hy: 1.8, c: [0, 1.1, 0], yaw: .5, el: .2, cut: 1, cap: 'الغشاء الأسود يفصل الماء عن الهواء. الهواء ينضغط فيدفع الماء دون تشغيل المضخة.' }; });

/* البئر والمضخة الغاطسة */
N('sub', r => { const v = r.v, k = 9 / Math.max(v.tw, 1), R = .55, Rm = R * r.mD / v.cs, P = [], Y = d => -d * k, top = .5;
  P.push([cutv([[Y(v.tw), R], [top, R], [top, R * 1.08], [Y(v.tw), R * 1.08], [Y(v.tw), R]]), C.steel, { metal: .6 }], [cutv([[Y(v.tw) + .02, 0], [Y(v.tw) + .02, R * .99], [Y(r.dyn), R * .99], [Y(r.dyn), 0]]), WATER, { metal: .2 }], [box(-2.5, 2.5, -.25, 0, -2.5, 2.5, 0), hex('#9b7f5b'), { metal: 0 }]);
  const ps = Y(r.set); P.push([vcyl(ps - .9, ps, Rm * .9, .02, 28), C.steel, ST], [vcyl(ps, ps + .9, Rm, .02, 28), C.sheet, ST], [vcyl(ps + .9, top + .9, Rm * .45, .01, 20), C.blue, { metal: .4 }], [box(-.6, .6, top + .6, top + 1.4, -.4, .4, .03), C.green], [mv(xf(cyl(0, 2.6, Rm * .45), I()), .6, top + 1.1, 0), C.blue, { metal: .4 }], [arrow([2.6, top + 1.1, 0], [3.1, top + 1.1, 0], .06), WATER, { flat: 1 }]);
  return { P, L: [[() => [R + .3, Y(v.sw), 0], `الساكن <bdi>${f(v.sw)} m</bdi>`], [() => [R + .3, Y(r.dyn), 0], `أثناء الضخ <bdi>${f(r.dyn)} m</bdi>`], [() => [R + .3, ps + .4, 0], `المضخة <bdi>${f(r.set)} m</bdi>`]], R: 5.4, hy: 5.8, c: [.8, Y(v.tw) / 2 + .9, 0], yaw: .35, el: .12, cut: 1, cap: 'الأعماق بنسبتها، والقطر مكبّر للتوضيح.' }; });

/* الألواح الشمسية */
N('solar', r => { const P = [], ser = r.ser, st = Math.min(r.st, 8), w = 1.13, h = 2.28, g = .03, tilt = .55, pan = [], fr = []; for (let i = 0; i < st; i++) for (let j = 0; j < ser; j++) { const x = (j - ser / 2) * (w + g), z = i * 2.6; { const n = [0, cos(tilt), -sin(tilt)], A = [x, .9, z], B = [x + w, .9, z], Cc = [x + w, .9 + h * sin(tilt), z + h * cos(tilt)], D = [x, .9 + h * sin(tilt), z + h * cos(tilt)]; pan.push(...A, ...n, ...B, ...n, ...Cc, ...n, ...A, ...n, ...Cc, ...n, ...D, ...n); } }
  for (let i = 0; i < st; i++) fr.push(...mv(box(-ser / 2 * (w + g), ser / 2 * (w + g), 0, .06, -.04, .04, 0), 0, .88, i * 2.6), ...mv(box(-ser / 2 * (w + g), ser / 2 * (w + g), 0, .06, -.04, .04, 0), 0, .9 + h * sin(tilt), i * 2.6 + h * cos(tilt)));
  P.push([pan, PV, { metal: .25 }], [fr, C.steel, ST], [box(-ser / 2 * (w + g) - 1, ser / 2 * (w + g) + 1, -.05, 0, -1, st * 2.6 + 1, 0), hex('#c9b38a'), { metal: 0 }], [box(ser / 2 * (w + g) + .4, ser / 2 * (w + g) + 1, .2, 1.2, -.6, -.1, .02), C.sheet, { metal: .3 }]);
  const W = ser * (w + g); return { P, L: [[() => [0, 3.4, st * 1.3], `<bdi>${r.st} × ${r.ser} = ${r.n}</bdi> لوح`], [() => [W / 2 + .7, 1.6, -.35], 'الإنفرتر']], R: Math.max(W / 2 + 1.5, st * 1.4 + 1), hy: 4, c: [0, 1, st * 1.2], yaw: 2.55, el: .45, cap: `كل صف سلسلة من ${r.ser} ألواح على التوالي${r.st > 8 ? '، والمعروض 8 صفوف فقط' : ''}.` }; });

/* الطرق المائي: موجة ضغط تتحرك في الأنبوب */
N('hammer', r => { const P = [], L = 9, R = .55, n = 60, o = []; for (let i = 0; i < n; i++) { const x0 = -L / 2 + L * i / n, x1 = x0 + L / n; o.push([x0, x1]); }
  P.push([part([[-L / 2, R], [-L / 2, R * 1.12], [L / 2, R * 1.12], [L / 2, R], [-L / 2, R]], .6 * PI, 2.1 * PI, 40), C.steel, { metal: .7 }], [[...box(L / 2, L / 2 + .25, -R * 1.4, R * 1.4, -R * 1.4, R * 1.4, .02), ...box(L / 2 + .05, L / 2 + .2, R * 1.4, R * 3.2, -.05, .05, 0)], C.red, { metal: .3 }]);
  const wave = i => () => { const t = (S.t * .6) % 2, pos = t < 1 ? 1 - t : t - 1, x = -L / 2 + L * (i + .5) / n, q = (x + L / 2) / L, hi = t < 1 ? q > pos : q < pos; return mul(T(x, 0, 0), [1, 0, 0, 0, 0, hi ? 1 : .001, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  for (let i = 0; i < n; i++) P.push([xf(ring(-L / n / 2, L / n / 2, 0, R * .98, 0, 24), I()), BAD, { metal: .1, ...(i ? { same: 1 } : {}), m: wave(i) }]);
  return { P, L: [[() => [0, R * 2.6, 0], `موجة <bdi>${f(r.a)} m/s</bdi>، زيادة <bdi>${f(r.dp)} bar</bdi>`], [() => [L / 2, R * 4, 0], 'صمام يُغلق']], R: L / 2 + .6, hy: 2.6, c: [.3, .4, 0], yaw: .45, el: .35, mo: 1, cap: 'الأحمر هو الماء المضغوط: الموجة ترتد بين الصمام وبداية الخط حتى تخمد.' }; });

/* غرفة التكييف */
N('acload', r => { const v = r.v, a = v.L / 2, b = v.W / 2, H = v.H, t = .2, P = [], gl = [], wa = [];
  wa.push(...box(-a, a, -t, 0, -b, b, 0), ...box(-a - t, -a, 0, H, -b, b, 0), ...box(-a, a, 0, H, -b - t, -b, 0)); P.push([wa, hex('#e7dccb'), { metal: 0 }], [box(-a - t, a, H, H + t, -b - t, b, 0), hex('#cfc6b6'), { metal: 0 }]);
  let x = -a + .6; (v.win || []).slice(0, 3).forEach(w => { const ww = Math.min(2.4, Math.sqrt(w.a * 1.3)), hh = w.a / ww; gl.push(...box(x, x + ww, H * .35, H * .35 + hh, -b - t * 1.05, -b + .02, 0)); x += ww + .5; }); if (gl.length) P.push([gl, GLASS, { metal: .9 }]);
  P.push([box(-a - .02, -a + .25, H - .7, H - .38, -.5, .5, .06), WHITE, { metal: .2 }], [box(-a - 1.1, -a - .25, .6, 1.3, -.4, .4, .04), WHITE, { metal: .2 }], [arrow([-a + .3, H - .6, 0], [-a + 1.8, H - 1.1, 0], .05), hex('#4cb6f5'), { flat: 1 }], [arrow([a + 2, H + 2.5, -b - 2], [a - .3, H - .2, -b + .4], .07), C.or, { flat: 1 }]);
  for (let i = 0; i < Math.min(v.n, 6); i++) P.push([mv(xf(cyl(0, 1.7, .2, .05, 16), UP), -a * .4 + i * .55, 0, b * .2), C.dark, { metal: .1 }]);
  return { P, L: [[() => [-a + .1, H - .1, .9], `<bdi>${r.pick ? f(r.pick) + ' BTU' : f(r.kW) + ' kW'}</bdi>`]], R: Math.max(a, b) * 1.35 + 1, hy: H * 1.2, c: [0, H / 2, 0], yaw: .6, el: .35, cap: 'جداران وسقف معروضة، والسهم البرتقالي هو الشمس.' }; });

/* غرفة التبريد */
N('cold', r => { const v = r.v, a = v.L / 2, b = v.W / 2, H = v.H, t = r.pt / 1000 * 2.5, P = [], wl = [], c = r.tr < -5 ? hex('#cfe5f5') : WHITE;
  wl.push(...box(-a - t, a + t, -t, 0, -b - t, b + t, .01), ...box(-a - t, -a, 0, H, -b - t, b + t, .01), ...box(-a, a, 0, H, -b - t, -b, .01), ...box(a, a + t, 0, H, -b - t, b + t, .01)); if (!S.cut) wl.push(...box(-a, a, 0, H, b, b + t, .01), ...box(-a - t, a + t, H, H + t, -b - t, b + t, .01));
  P.push([wl, c, { metal: .2 }], [box(a - .02, a + t + .05, .05, Math.min(2.1, H - .2), -.5, .5, .02), C.steel, { metal: .6 }], [box(-a * .6, a * .6, H - .45, H - .05, -b + .05, -b + .45, .02), WHITE, { metal: .3 }], [box(-.8, .8, H + t, H + t + .7, -.5, .5, .04), C.dark, { metal: .3 }]);
  const pal = []; for (let i = 0; i < Math.max(1, Math.min(6, Math.round(v.L * v.W / 2.5))); i++) { const x = -a + .7 + (i % 3) * Math.max(1.1, (2 * a - 1.4) / 3), z = -b + .7 + Math.floor(i / 3) * 1.3; if (x > a - .5 || z > b - .5) continue; pal.push(...box(x - .5, x + .5, 0, 1.2, z - .5, z + .5, .02)); } P.push([pal, C.brass, { metal: .1 }]);
  return { P, L: [[() => [0, H + t + 1.1, 0], `<bdi>${f(r.kW)} kW</bdi> عند <bdi>${f(r.tr)}°C</bdi>`], [() => [a + t, H * .3, b], `بانل <bdi>${r.pt} mm</bdi>`]], R: Math.max(a, b) * 1.4 + 1, hy: H * 1.3 + .5, c: [0, H / 2 + .3, 0], yaw: .7, el: .35, cut: 1, cap: 'الوحدة الداخلية تحت السقف، والوحدة الخارجية فوقه. سماكة البانل مكبّرة.' }; });

/* أوزان المعادن وجدول الأنابيب: المقطع ممدوداً */
const prof = (s, v) => { const { a, b, t, d } = v; switch (s) { case 'rd': return [cyl(0, 1, d / 2)]; case 'pp': return [rev([[0, d / 2 - t], [0, d / 2], [1, d / 2], [1, d / 2 - t], [0, d / 2 - t]], 48)]; case 'sq': return [box(0, 1, -a / 2, a / 2, -a / 2, a / 2, 0)]; case 'hx': return [ext([...Array(6)].map((_, i) => [a / Math.sqrt(3) * cos(i * PI / 3), a / Math.sqrt(3) * sin(i * PI / 3)]), 0, 1, mYZ, 0)]; case 'fb': return [box(0, 1, -t / 2, t / 2, -a / 2, a / 2, 0)]; case 'rt': return [ext([[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]], 0, 1, mYZ, 0, 0), ext([[-a / 2 + t, -b / 2 + t], [a / 2 - t, -b / 2 + t], [a / 2 - t, b / 2 - t], [-a / 2 + t, b / 2 - t]], 0, 1.001, mYZ, 0)]; case 'an': return [ext([[0, 0], [a, 0], [a, t], [t, t], [t, a], [0, a]], 0, 1, mYZ, 0)]; default: return [box(0, 1, -t / 2, t / 2, -a / 2, a / 2, 0)]; } };
N('wt', r => { const v = r.v, s = v.s, sz = s === 'pl' ? Math.max(v.a, v.b) : s === 'rd' || s === 'pp' ? v.d : s === 'rt' ? Math.max(v.a, v.b) : v.a, len = s === 'pl' ? v.a : Math.min(v.L * 1000, sz * 4), k = 6 / Math.max(sz, len), P = [];
  if (s === 'pl') P.push([box(0, v.b * k, 0, v.t * k, 0, v.a * k, .01), C.steel, ST]); else { const [g, hole] = prof(s, v); P.push([xf(g, mul(T(0, 0, 0), [len * k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1])), C.steel, ST]); if (hole) P.push([xf(hole, [len * k, 0, 0, 0, 0, k * .999, 0, 0, 0, 0, k * .999, 0, 0, 0, 0, 1]), C.dark, { metal: 0 }]); }
  const cx = s === 'pl' ? v.b * k / 2 : len * k / 2; return { P, L: [[() => [cx, 3.4, 0], `<bdi>${f(r.kgm)} ${s === 'pl' ? 'kg/m²' : 'kg/m'}</bdi>`]], R: 4, hy: 3.6, c: [cx, s === 'an' ? sz * k / 2 : 0, s === 'pl' ? v.a * k / 2 : 0], yaw: .7, el: .35, cap: s === 'pl' ? 'الصاج بأبعاده.' : len < v.L * 1000 ? 'الطول مختصر في الرسم.' : '' }; });
/* لحام PE: أنبوبان وحافتا اللحام. التفكيك يظهر الصفيحة الحرارية بينهما */
N('pefus', r => {
  const k = 3 / r.D * 2 / 2, R = r.D / 2 * k, t = Math.max(r.e * k, .1), L = 3, b = Math.max(.1, t * .4), BLK = hex('#2b3a46'), cut = q => S.cut ? part(q, .55 * PI, 2.05 * PI, 72) : rev(q, 80), P = [];
  for (const s of [-1, 1]) {
    const m = () => T(s * S.e * 1.1, 0, 0), q = [[s * .02, R - t], [s * .02, R], [s * L, R], [s * L, R - t], [s * .02, R - t]], w = a => { const o = []; for (let i = 0; i <= 14; i++) { const g = i / 14 * 2 * PI; o.push([s * (b * .8 + b * .8 * cos(g)), a - b * .75 * sin(g) * s]); } return o; };
    P.push([cut(s > 0 ? q.reverse() : q), BLK, { metal: .15, m }], [cut(w(R + b * .3)), C.blue, { metal: .1, m }], [cut(w(R - t - b * .3)), C.blue, { metal: .1, m }]);
  }
  P.push([cyl(-.09, .09, R * 1.25, .03, 64), C.red, { metal: .6, m: () => T(0, S.e > .3 ? 0 : -99, 0) }]);
  return { P, L: [[() => [L * .6, R * 1.35, 0], `<bdi>Ø${f(r.D)} × ${f(r.e)} mm</bdi>`], [() => [0, -R * 1.5, 0], `تبريد <bdi>${f(r.cool)}</bdi> دقيقة`]], R: 4, hy: R * 1.6, yaw: .7, el: .25, cut: 1, ex: 'التسخين', cap: 'الحافتان الزرقاوان تلتفان للخارج والداخل، وحجمهما مكبّر للتوضيح.' };
});
N('sch', r => (() => { const v = { d: r.OD, t: r.t }, k = 6 / r.OD, len = r.OD * 1.4, P = [[S.cut ? part([[0, (r.OD / 2 - r.t) * k], [0, r.OD / 2 * k], [len * k, r.OD / 2 * k], [len * k, (r.OD / 2 - r.t) * k], [0, (r.OD / 2 - r.t) * k]], .62 * PI, 2.12 * PI, 64) : rev([[0, (r.OD / 2 - r.t) * k], [0, r.OD / 2 * k], [len * k, r.OD / 2 * k], [len * k, (r.OD / 2 - r.t) * k], [0, (r.OD / 2 - r.t) * k]], 72), C.steel, ST]]; void v; return { P, L: [[() => [len * k / 2, 4, 0], `<bdi>Ø${f(r.OD)} × ${f(r.t)} mm</bdi>`]], R: 4.6, hy: 4, c: [len * k / 2, 0, 0], yaw: .9, el: .25, cut: 1, cap: 'سماكة الجدار بنسبتها الحقيقية.' }; })());
})();
