// «محاكاة» التصميم: رباعية القضبان وتركيز الإجهاد. الحساب يُختبر في tests/simlab.test.js، والأرقام تعليمية
(function (root) {
'use strict';
const X = typeof module !== 'undefined' ? require('./simlogic.js') : root.SimX, { PI, max, min, abs, sqrt, acos, atan2, cos, sin } = Math, cl = (x, a, b) => max(a, min(b, x)), f = (x, d = 0) => { if (!Number.isFinite(x)) return '—'; const s = (abs(x) < .5 * 10 ** -d ? 0 : x).toFixed(d); return s[0] === '-' ? `\u2066${s}\u2069` : s; }, line = (a, b, n, fn) => [...Array(n + 1)].map((_, i) => { const x = a + (b - a) * i / n; return [x, fn(x)]; }), DG = 180 / PI;
/* ---------- رباعية القضبان ---------- */
// موضع المفصل بين الرابطة وذراع التأرجح عند زاوية t. القاعدة على المحور الأفقي
const at = (v, t) => { const B = [v.a * cos(t), v.a * sin(t)], dx = v.d - B[0], dy = -B[1], e = max(1e-6, Math.hypot(dx, dy)), g = acos(cl((v.b * v.b + e * e - v.c * v.c) / (2 * v.b * e), -1, 1)), q = atan2(dy, dx) + g, Cc = [B[0] + v.b * cos(q), B[1] + v.b * sin(q)]; return { B, C: Cc, o: atan2(Cc[1], Cc[0] - v.d), mu: acos(cl((v.b * v.b + v.c * v.c - e * e) / (2 * v.b * v.c), -1, 1)) * DG }; };
const mec = {
  id: 'mecsim', i: '🦾', n: 'رباعية القضبان', d: 'أطوال الوصلات والدوران والتأرجح', eng: 'me', at,
  S: [['a', 'ذراع المحرك', 'مم', 30, 220, 1, 80], ['b', 'الوصلة الرابطة', 'مم', 80, 400, 1, 260], ['c', 'ذراع التأرجح', 'مم', 60, 300, 1, 150], ['d', 'المسافة بين المثبتين', 'مم', 100, 400, 1, 280], ['n', 'سرعة المحرك', 'د/د', 0, 60, 1, 20]],
  calc(v) {
    const L = [v.a, v.b, v.c, v.d], M = max(...L), fit = M < L.reduce((x, y) => x + y) - M, c1 = (v.a ** 2 + v.d ** 2 - (v.b + v.c) ** 2) / (2 * v.a * v.d), c2 = (v.a ** 2 + v.d ** 2 - (v.b - v.c) ** 2) / (2 * v.a * v.d), full = fit && c1 <= -1 && c2 >= 1;
    const R = !fit ? [0, 0] : full ? [0, 2 * PI] : c2 >= 1 ? [-acos(max(-1, c1)), acos(max(-1, c1))] : c1 <= -1 ? [acos(c2), 2 * PI - acos(c2)] : [acos(c2), acos(c1)];
    let p = null, lo = 1e9, hi = -1e9, mu = 90; const O = []; if (fit) for (let i = 0; i <= 180; i++) { const t = R[0] + (R[1] - R[0]) * i / 180, q = at(v, t); let o = q.o; if (p != null) { while (o - p > PI) o -= 2 * PI; while (o - p < -PI) o += 2 * PI; } p = o; O.push([t * DG, o * DG]); lo = min(lo, o); hi = max(hi, o); mu = min(mu, q.mu, 180 - q.mu); }
    const sw = fit ? (hi - lo) * DG : 0; return { fit, full, R, O, sw, Y: [lo * DG, hi * DG], mu: fit ? mu : 0, spin: full && sw > 355 };
  },
  out: r => [['درجة الحرية', '1', ''], ['دورة كاملة', r.full ? 'نعم' : 'لا', ''], ['مدى ذراع الخرج', r.spin ? '360' : f(r.sw), '°'], ['أقل زاوية نقل', f(r.mu), '°']],
  warn(v, r) {
    if (!r.fit) return [['bad', 'الأطوال لا تلتقي: وصلة واحدة أطول من مجموع الثلاث الباقية. لا يمكن تركيب الآلية.']]; const o = [];
    if (!r.full) o.push(['bad', 'ذراع المحرك لا تكمل دورة: تصل إلى نقطة وتعلق. المحرك الدوّار سيكسر شيئاً.']); if (r.mu < 40) o.push(['warn', `زاوية النقل تنزل إلى ${f(r.mu)}°. الرابطة عندها تدفع المفصل بدل أن تدير الذراع. القاعدة العملية 40° فأكثر.`]); if (r.spin) o.push(['tip', 'القاعدة هي الأقصر، فالذراعان تدوران دورة كاملة.']); if (!v.n) o.push(['tip', 'المحرك واقف. ارفع السرعة.']); if (!o.length) o.push(['ok', `المحرك يدور والذراع تتأرجح ${f(r.sw)}° بنعومة.`]); return o;
  },
  chart(v, r) { const a = r.R[0] * DG, b = r.R[1] * DG, y0 = r.fit ? r.Y[0] - 10 : 0, y1 = r.fit ? r.Y[1] + 10 : 180; return { x: ['زاوية المحرك °', r.full ? 0 : Math.floor(min(a, b - 10)), r.full ? 360 : Math.ceil(b)], y: ['زاوية ذراع الخرج °', y0, max(y1, y0 + 20)], L: [['hq', 'ذراع الخرج', r.O]], pt: null, live: 1, tip: 'الشكل يتغير بالأطوال وحدها، لا بالسرعة. والخط الحاد يعني أن الذراع تقفز بسرعة في جزء من الدورة.' }; },
  T: [
    { t: 'ذراع المحرك تعلق. غيّر طولها وحدها حتى تكمل الدورة.', set: { a: 170, b: 260, c: 150, d: 280, n: 20 }, fix: ['b', 'c', 'd', 'n'], ok: (v, r) => r.full, hint: 'أقصر وصلة مع أطول وصلة يجب ألا يزيدا عن مجموع الباقيتين.', win: 'هذه قاعدة غراشوف. احسبها قبل أن تقص أي قطعة.' },
    { t: 'تريد ماسحة تتأرجح بين 75 و80 درجة والمحرك يدور بلا توقف. غيّر ذراع المحرك وحدها.', set: { a: 50, b: 260, c: 150, d: 280, n: 20 }, fix: ['b', 'c', 'd', 'n'], ok: (v, r) => r.full && r.sw >= 75 && r.sw <= 80, hint: 'كلما طالت ذراع المحرك اتسع التأرجح.', win: 'المدى يأتي من الأطوال، والسرعة من المحرك. لا تخلط بينهما.' },
    { t: 'الآلية تدور لكنها ثقيلة الحركة. ارفع زاوية النقل إلى 40° أو أكثر وأبقِ التأرجح 50° على الأقل.', set: { a: 80, b: 210, c: 150, d: 280, n: 20 }, fix: ['a', 'd', 'n'], ok: (v, r) => r.full && r.mu >= 40 && r.sw >= 50, hint: 'جرّب إطالة الرابطة قليلاً، ثم اضبط ذراع التأرجح.', win: 'زاوية النقل الجيدة تعني قوة أقل على المفاصل وعمراً أطول لها.' },
  ],
};
/* ---------- تركيز الإجهاد ---------- */
const kt = {
  id: 'ktsim', i: '🎯', n: 'تركيز الإجهاد', d: 'ثقب في صاج مشدود، وشكل حافته', eng: 'me',
  S: [['F', 'قوة الشد', 'كيلونيوتن', 0, 400, 1, 120], ['w', 'عرض الصاج', 'مم', 60, 200, 1, 120], ['t', 'السماكة', 'مم', 4, 30, 1, 12], ['d', 'ارتفاع الثقب', 'مم', 4, 80, 1, 30], ['p', 'استدارة الطرف (100 دائرة)', '%', 5, 300, 1, 100], ['y', 'خضوع المعدن', 'ميغاباسكال', 235, 690, 5, 355]],
  calc(v) { const d = min(v.d, v.w * .7), q = d / v.w, g = v.F * 1000 / (v.w * v.t), net = v.F * 1000 / ((v.w - d) * v.t), K0 = 3 - 3.14 * q + 3.667 * q * q - 1.527 * q ** 3, K = 1 + (K0 - 1) * sqrt(100 / v.p), rho = d / 2 * v.p / 100; return { d, g, net, K, mx: K * net, rho, sf: v.F ? v.y / (K * net) : 99 }; },
  out: (r) => [['متوسط الإجهاد', f(r.net), 'ميغاباسكال'], ['عند الحافة', f(r.mx), 'ميغاباسكال'], ['معامل التركيز', f(r.K, 2), ''], ['الأمان عند الحافة', r.sf > 50 ? 'فوق 50' : f(r.sf, 2), '']],
  warn(v, r) { const o = []; if (!v.F) return [['tip', 'لا حمل. ارفع القوة وراقب أين يبدأ اللون الأحمر.']]; if (v.d > r.d) o.push(['tip', 'الثقب أكبر من 70% من العرض، فحسبناه عند هذا الحد.']); if (r.net > v.y) o.push(['bad', 'المقطع كله تجاوز الخضوع: القطعة تتمدد وتنكسر.']); else if (r.mx > v.y) o.push(['warn', 'الحافة تجاوزت الخضوع والوسط سليم. مع حمل ثابت تستقر، ومع حمل متكرر يبدأ شق.']); if (r.K > 4) o.push(['bad', `الطرف حاد: الإجهاد عنده ${f(r.K, 1)} أضعاف المتوسط. هكذا يتصرف الشق.`]); if (v.p > 150) o.push(['ok', 'الثقب ممدود مع اتجاه الشد، فالقوة تنزلق حوله بهدوء.']); if (!o.length) o.push(['ok', `الحافة تحمل ${f(r.K, 1)} أضعاف المتوسط وما زالت تحت الخضوع.`]); return o; },
  chart(v, r) { const X1 = (v.w - r.d) / 2, s = x => r.g * (1 + (r.mx / max(1e-9, r.g) - 1) / (1 + 2 * x / max(.2, r.rho)) ** 2), y = max(v.y * 1.2, r.mx * 1.1, 10); return { x: ['البعد عن حافة الثقب مم', 0, X1], y: ['الإجهاد ميغاباسكال', 0, y], L: [['hq', 'الإجهاد', line(0, X1, 50, s)], ['lim', 'الخضوع', [[0, v.y], [X1, v.y]]], ['eff', 'المتوسط', [[0, r.net], [X1, r.net]]]], pt: [0, r.mx], tip: 'الإجهاد العالي محصور في مليمترات قليلة عند الحافة، وهناك يبدأ الشق. شكل المنحنى تقريبي.' }; },
  T: [
    { t: 'ثقب حاد الطرف يرفع الإجهاد فوق الخضوع. أنزله تحت 340 بتغيير شكل الطرف وحده.', set: { F: 150, w: 120, t: 12, d: 40, p: 15, y: 355 }, fix: ['F', 'w', 't', 'd', 'y'], ok: (v, r) => r.mx < 340, hint: 'جرّب ما بعد الدائرة أيضاً.', win: 'لم تضف غراماً واحداً. تغيير الشكل أرخص من تغيير المعدن.' },
    { t: 'أوصل الأمان عند الحافة إلى 1.5 بالسماكة وحدها.', set: { F: 150, w: 120, t: 8, d: 30, p: 100, y: 355 }, fix: ['F', 'w', 'd', 'p', 'y'], ok: (v, r) => r.sf >= 1.5, hint: 'الإجهاد ينقص بنسبة زيادة السماكة.', win: 'نجحت، لكن الوزن زاد بالنسبة نفسها. لهذا نبدأ بالشكل ثم بالسماكة.' },
    { t: 'المعدن أُبدل بأقوى والأمان ما زال قليلاً بسبب حز حاد. أوصله إلى 1.3 بلا لمس المعدن والسماكة.', set: { F: 180, w: 120, t: 12, d: 24, p: 6, y: 550 }, fix: ['F', 'w', 't', 'y'], ok: (v, r) => r.sf >= 1.3, hint: 'حز صغير حاد أخطر من ثقب كبير مستدير.', win: 'الحز الحاد يضيّع ثمن الفولاذ الغالي. اجلخ الحز ودوّر طرفه.' },
  ],
};
X.list.push(mec, kt); if (typeof module !== 'undefined') { module.exports = X; return; }
/* ---------- المجسمات ---------- */
const G = root.Geo, { T, RZ, mul, mix, C, hex } = G, { drops } = root.SimGeo.$, ramp = s => { const P = [[.08, .22, .75], [.1, .55, .6], [.25, .62, .15], [.95, .65, .05], [.8, .06, .03]], x = cl(s, 0, 1) * 4, i = min(3, Math.floor(x)); return P[i].map((a, j) => mix(a, P[i + 1][j], x - i)); };
Object.assign(root.SimGeo, {
  mecsim: {
    c: [0, .0, 0], R: 1.28, yaw: -.3, el: .2, key: v => [v.a, v.b, v.c, v.d].join(),
    build(K, L, st) {
      const v = L.v, k = 2.5 / max(v.d + max(v.a, v.c) * .9 + 60, v.b + v.a * .6, 300), ox = -(v.d * k) / 2, oy = -.38, w = .055, P = [], bar = (l, z) => K.many([G.ext([...[...Array(9)].map((_, i) => [l + w * sin(i * PI / 8), -w * cos(i * PI / 8)]), ...[...Array(9)].map((_, i) => [-w * sin(i * PI / 8), w * cos(i * PI / 8)])], z - .03, z + .03, G.mXY, .008)]), pin = z => K.toZ(G.cyl(-.13, z, .032, .005, 20)), pos = () => mec.at(v, st.t || 0), pt = q => [ox + q[0] * k, oy + q[1] * k], ang = (p, q) => atan2(q[1] - p[1], q[0] - p[0]), A = [0, 0], D = [v.d, 0];
      P.push([K.many([G.box(ox - .35, -ox + .35, oy - .5, oy - .42, -.35, .35, .01), G.box(ox - .07, ox + .07, oy - .42, oy + .07, -.16, -.08, .01), G.box(-ox - .07, -ox + .07, oy - .42, oy + .07, -.16, -.08, .01)]), hex('#5a6871'), { metal: .4 }], [K.toZ(G.cyl(-.5, -.17, .15, .02, 36), ox, oy), C.blue, {}]); if (!L.r.fit) return P;
      P.push([bar(v.a * k, 0), C.or, { metal: .3, m: () => { const q = pos(); return mul(T(...pt(A), 0), RZ(ang(A, q.B))); } }], [bar(v.b * k, .07), hex('#4a9be8'), { metal: .3, m: () => { const q = pos(); return mul(T(...pt(q.B), 0), RZ(ang(q.B, q.C))); } }], [bar(v.c * k, 0), C.green, { metal: .3, m: () => { const q = pos(); return mul(T(...pt(D), 0), RZ(ang(D, q.C))); } }]);
      P.push([K.many([K.mv(pin(.06), ...pt(A), 0), K.mv(pin(.06), ...pt(D), 0)]), C.steel, { metal: .9 }], [pin(.13), C.steel, { metal: .9, m: () => T(...pt(pos().B), .0) }], [pin(.13), C.steel, { metal: .9, m: () => T(...pt(pos().C), 0) }]);
      const tr = []; for (let i = 0; i < 48; i++) { const q = mec.at(v, mix(...L.r.R, i / 47)); tr.push(G.mv(G.sph(.013, 6), ox + (q.B[0] + q.C[0]) / 2 * k, oy + (q.B[1] + q.C[1]) / 2 * k, .1)); } P.push([K.many(tr), C.red, { metal: 0 }], [G.sph(.035, 12), C.red, { metal: 0, m: () => { const q = pos(); return T(ox + (q.B[0] + q.C[0]) / 2 * k, oy + (q.B[1] + q.C[1]) / 2 * k, .13); } }]); return P;
    },
    step(st, v, r, dt) { const w = v.n / 60 * 2 * PI * .7; if (!r.fit) { st.t = 0; return; } if (r.full) st.t = ((st.t || 0) + dt * w) % (2 * PI); else { st.s = (st.s || 1); st.t = (st.t ?? r.R[0]) + st.s * dt * w; if (st.t >= r.R[1]) { st.t = r.R[1]; st.s = -1; } if (st.t <= r.R[0]) { st.t = r.R[0]; st.s = 1; } } const d = (st.t || 0) * DG, O = r.O; let i = O.findIndex(p => p[0] >= d); if (i < 0) i = O.length - 1; st.dot = O[i]; }, init: { t: .6 },
  },
  ktsim: {
    c: [0, 0, 0], R: 1.45, yaw: -.22, el: .28, key: v => [v.w, v.t, v.d, v.p].join(),
    build(K, L, st) {
      const v = L.v, k = .01, h = v.w / 2 * k, a = L.r.d / 2 * k, b = min(1.1, sqrt(a * L.r.rho * k)), th = .02 + v.t / 30 * .16, X1 = 1.25, P = [], Kg = L.r.K * v.w / (v.w - L.r.d), N = Lite.on() ? 32 : 48, M = 7, BN = {}, rect = t => { const c = cos(t), s = sin(t), q = min(abs(c) < 1e-6 ? 9 : X1 / abs(c), abs(s) < 1e-6 ? 9 : h / abs(s)); return [q * c, q * s]; }, hole = t => { const q = rect(t), u = atan2(q[1] / a, q[0] / b); return [b * cos(u), a * sin(u)]; }, cr = atan2(h, X1), TT = [...Array(N)].map((_, i) => i * 2 * PI / N); [cr, PI - cr, PI + cr, 2 * PI - cr].forEach(c => { let m = 0; TT.forEach((t, i) => { if (abs(t - c) < abs(TT[m] - c)) m = i; }); TT[m] = c; }); // أركان الصاج على خطوط الشبكة
      const pt = (t, g) => { const p = hole(t), q = rect(t); return [mix(p[0], q[0], g), mix(p[1], q[1], g)]; }, gr = i => (i / M) ** 1.9; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const t0 = TT[i], t1 = i === N - 1 ? 2 * PI + TT[0] : TT[i + 1], A = pt(t0, gr(j)), B = pt(t1, gr(j)), Cc = pt(t1, gr(j + 1)), D = pt(t0, gr(j + 1)), tm = (t0 + t1) / 2, p = pt(tm, 0), m = pt(tm, (gr(j) + gr(j + 1)) / 2), ds = Math.hypot(m[0] - p[0], m[1] - p[1]) / k, u = atan2(p[1] / a, p[0] / b), de = 1 / (1 + 2 * ds / max(.4, L.r.rho)) ** 2, far = 1 / (1 + 1.2 * ds / (L.r.d / 2)) ** 2, fa = max(0, 1 + de * (Kg - 1) * abs(sin(u)) ** 5 - far * 1.05 * cos(u) ** 2), b0 = Math.round(min(fa, 12) * 6); (BN[b0] = BN[b0] || []).push(G.ext([A, D, Cc, B], -th, th, G.mXY, 0)); }
      for (const q in BN) P.push([K.many(BN[q]), () => ramp(q / 6 * L.r.g / v.y), { metal: .1 }]); P.push([K.many([G.box(-1.75, -X1, -h, h, -th, th, 0), G.box(X1, 1.75, -h, h, -th, th, 0)]), () => ramp(L.r.g / v.y), { metal: .1 }]);
      const gp = h + .1; P.push([K.many([-1, 1].flatMap(s => [G.box(s * 1.72 - .1, s * 1.72 + .1, -gp, gp, th, th + .1, .01), G.box(s * 1.72 - .1, s * 1.72 + .1, -gp, gp, -th - .1, -th, .01)])), C.dark, { metal: .5 }]); const ar = G.arrow([0, 0, 0], [.34, 0, 0], .035); P.push([ar, C.or, { metal: 0, show: () => v.F > 0, m: () => T(1.86 + .05 * sin(st.a), 0, 0) }], [ar, C.or, { metal: 0, same: true, show: () => v.F > 0, m: () => mul(T(-1.86 - .05 * sin(st.a), 0, 0), RZ(PI)) }]);
      P.push(...drops(K, 48, .014, () => [1, 1, 1], (u, i) => { const s = i % 2 ? 1 : -1, y0 = h * (.08 + .84 * (((i >> 1) % 6) / 5)), x = mix(-1.7, 1.7, (u + i * .137) % 1), e = Math.exp(-((x / max(b, .12)) ** 2) * .55), y = y0 + (h * .985 - y0) * (a * 1.04 / h) * e * (1 - y0 / h * .35); return [x, s * max(y, abs(x) < b ? a * sqrt(1 - (x / b) ** 2) + .012 : 0), th + .012]; }, st, 'u', () => v.F > 0)); return P;
    },
    step(st, v, r, dt) { st.u = (st.u + dt * cl(r.g / 250, .03, .3)) % 1; st.a = (st.a + dt * 4) % (2 * PI); },
  },
});
})(typeof window !== 'undefined' ? window : globalThis);
