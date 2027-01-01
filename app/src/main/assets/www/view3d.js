// عارض الأدوات ثلاثي الأبعاد: مجسم يُبنى من أرقام المستخدم. لمس: تدوير بإصبع، تكبير بإصبعين.
// View3D.has(id) ، View3D.mount(عنصر, id, raw) ، View3D.update(raw) ، View3D.stop()
const View3D = (() => {
'use strict';
const { PI, sin, cos, mix, cl, I, mul, T, Sc, RX, RZ, sub, cross, norm, look, rev, cyl, ring, ext, mXY, mYZ, box, mv, xf, sph, gear, arrow, hex, C } = Geo;
const ZR = mul(RZ(0), [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1]); // يحوّل المحور X إلى محور Z
const f = x => Calc.fmt(x, 4), OK = hex('#3fae74'), GLASS = hex('#9fb4bd'), BAD = hex('#d8432b');
// جزء من جسم دوراني بين زاويتين مع سد وجهي القطع
const part = (pr, a0, a1, seg = 56) => { const o = [], p = (x, r, t) => [x, r * cos(t), r * sin(t)], tr = (A, B, D, n, m, q) => o.push(...A, ...n, ...B, ...m, ...D, ...q); for (let i = 0; i + 1 < pr.length; i++) { const [x0, r0] = pr[i], [x1, r1] = pr[i + 1], dx = x1 - x0, dr = r1 - r0, l = Math.hypot(dx, dr); if (!l) continue; for (let k = 0; k < seg; k++) { const a = mix(a0, a1, k / seg), b = mix(a0, a1, (k + 1) / seg), n = t => [-dr / l, dx / l * cos(t), dx / l * sin(t)]; tr(p(x0, r0, a), p(x1, r1, a), p(x1, r1, b), n(a), n(a), n(b)); tr(p(x0, r0, a), p(x1, r1, b), p(x0, r0, b), n(a), n(b), n(b)); } }
  let q = pr.slice(0, -1); if (Geo.area(q) < 0) q = q.reverse(); for (const [t, s] of [[a0, 1], [a1, -1]]) { const n = [0, s * sin(t), -s * cos(t)]; for (const k of Geo.ear(q)) tr(p(...q[k[0]], t), p(...q[k[1]], t), p(...q[k[2]], t), n, n, n); } return o; };
const dim = (a, b, r) => { const m = a.map((v, i) => (v + b[i]) / 2); return [...arrow(m, b, r), ...arrow(m, a, r)]; };

/* ---------- النماذج: تعيد الأجزاء بوحدة mm تقريباً مع R نصف قطر الإطار ---------- */
// كل جزء: [هندسة, لون, {metal, m:()=>مصفوفة, a:شفافية, col:()=>لون, flat}]
const S = { t: 0, e: 0, E: 0, cut: true, st: 0, zoom: 0 }; // الزمن، التفكيك الحالي والمطلوب، القطع، الحالة
const models = {
  bearing(r) {
    const b = r.B || { d: 30, D: 72, B: 19 }, Dw = .3 * (b.D - b.d), Dp = (b.D + b.d) / 2, Z = Math.max(7, Math.floor(PI * Dp / (Dw * 1.48))), h = b.B / 2, ro = b.D / 2, ri = b.d / 2, sh = .25 * Dw, ch = Math.min(1.2, b.B * .06), P = [], rol = r.roller;
    const groove = s => { const R = .52 * Dw, yc = Dp / 2, lim = Math.acos(sh / R), o = []; for (let i = 0; i <= 14; i++) { const a = mix(-lim, lim, i / 14); o.push([-s * R * sin(a), yc + s * R * cos(a)]); } return o; }, hl = Dw * .5;
    const fl = s => rol ? [[s * hl * 1.05, Dp / 2 + s * Dw / 2], [-s * hl * 1.05, Dp / 2 + s * Dw / 2]] : groove(s), so = rol ? Dp / 2 + Dw * .32 : Dp / 2 + sh, si = rol ? Dp / 2 - Dw * .5 : Dp / 2 - sh;
    const out = [[-h, so], [-h, ro - ch], [-h + ch, ro], [h - ch, ro], [h, ro - ch], [h, so], ...fl(1), [-h, so]], inn = [[-h, ri + ch], [-h, si], ...fl(-1), [h, si], [h, ri + ch], [h - ch, ri], [-h + ch, ri], [-h, ri + ch]];
    const ex = k => S.e * b.D * .62 * k, w = () => S.t * 1.1, wb = () => w() * .5 * (1 - Dw / Dp);
    P.push([S.cut ? part(out, .12 * PI, 1.62 * PI) : rev(out, 72), C.steel, { metal: .95, m: () => T(-ex(1), 0, 0) }], [rev(inn, 64), C.steel, { metal: .95, m: () => mul(T(ex(1), 0, 0), RX(w())) }]);
    const bg = rol ? cyl(-hl, hl, Dw / 2, .4, 24) : sph(Dw / 2 * .985, 12), hot = hex('#ff7a1a');
    for (let i = 0; i < Z; i++) { const a = () => wb() + i / Z * 2 * PI, q = { metal: 1, m: () => mul(RX(a()), T(0, Dp / 2, 0)), col: () => { const k = r.Fr && S.e < .3 ? Math.pow(Math.max(0, -cos(a())), 1.5) : 0; return C.sheet.map((c, j) => mix(c, hot[j], k * .9)); } }; if (i) q.same = 1; P.push([bg, C.sheet, q]); }
    const cg = []; for (const s of [-1, 1]) cg.push(...mv(ring(-Dw * .05, Dw * .05, Dp / 2 - Dw * .07, Dp / 2 + Dw * .07, .05, 64), s * Dw * .46, 0, 0)); for (let i = 0; i < Z; i++) cg.push(...xf(box(-Dw * .46, Dw * .46, Dp / 2 - Dw * .12, Dp / 2 + Dw * .12, -Dw * .07, Dw * .07, 0), RX((i + .5) / Z * 2 * PI))); P.push([cg, C.brass, { metal: .8, m: () => RX(wb()) }]);
    const L = [], near = () => 1 - S.e * 1.6;
    if (r.Fr) { P.push([arrow([0, ri * .8, 0], [0, -ri * .78, 0], b.D * .016), C.or, { flat: 1, a: near }]); L.push([() => [0, ri * .1, 0], `<bdi>${f(r.Fr)} N</bdi>`, near]); } if (r.Fa) { P.push([arrow([h + b.D * .5, ri * 1.1, 0], [h + b.D * .06, ri * 1.1, 0], b.D * .016), C.vio, { flat: 1, a: near }]); L.push([() => [h + b.D * .5, ri * 1.1 + b.D * .07, 0], `<bdi>${f(r.Fa)} N</bdi>`, near]); }
    if (r.B) L.push([() => [-ex(1), ro * 1.08, 0], `الخارجي <bdi>${b.D}</bdi>`], [() => [ex(1), -ro * 1.12, 0], `الداخلي <bdi>${b.d}</bdi> والعرض <bdi>${b.B} mm</bdi>`]);
    return { P, L, R: b.D * .65, R2: b.D * .9, yaw: 1.02, el: .2, cut: 1, ex: 'تفكيك', mo: 1, cap: (r.B ? '' : 'شكل عام، فمقاسات بيرنغك غير معروفة. ') + (r.Fr ? 'الكريات البرتقالية هي التي تحمل الآن.' : '') + (rol ? '' : ' عدد الكريات تقريبي.') };
  },
  fits(r) {
    const R = 10, k = 1.5 / Math.max(1, Math.abs(r.max), Math.abs(r.min)), c = S.st ? r.min : r.max, rs = R - c * k, Ro = 18.5, H = 11, P = [], out = () => S.e * 24;
    const spin = () => c > 0 ? RX(S.t * 1.2) : I(), m = () => mul(T(out(), 0, 0), spin());
    P.push([part([[-H, R], [-H, Ro - .5], [-H + .5, Ro], [H - .5, Ro], [H, Ro - .5], [H, R], [-H, R]], PI / 2, 3 * PI / 2), C.green, { metal: .25, }]); if (!S.cut) P.push([part([[-H, R], [-H, Ro - .5], [-H + .5, Ro], [H - .5, Ro], [H, Ro - .5], [H, R], [-H, R]], -PI / 2, PI / 2), C.green, { metal: .25 }]);
    const r0 = Math.min(rs, R); P.push([rev([[-H - 5, 0], [-H - 5, r0 - .6], [-H - 4.4, r0], [H + 13, r0], [H + 13.6, r0 - .6], [H + 13.6, 0]], 64), C.steel, { metal: .95, m }], [box(H + 13.55, H + 13.75, -r0 * .75, r0 * .75, -.5, .5, 0), C.dark, { m }]);
    if (rs > R + .02) P.push([rev([[-H, R - .05], [-H, rs], [H, rs], [H, R - .05]], 64), BAD, { metal: .1, m }]);
    const L = [[() => S.cut ? [-H * .3, -R * 1.2, Ro * .8] : [0, Ro + 2.4, 0], `الثقب <bdi>${r.hn}</bdi>`], [() => [H + 9 + out(), -r0 - 3, 0], `العمود <bdi>${r.sn}</bdi>`], [() => [-H * .2, R * .99, 0], `${c >= 0 ? 'فراغ' : 'تداخل'} <bdi>${f(Math.abs(c))} µm</bdi>`, () => 1 - S.e * 2]];
    const nm = x => x >= 0 ? `فراغ <bdi>${f(x)} µm</bdi>` : `تداخل <bdi>${f(-x)} µm</bdi>`;
    return { P, L, R: 25, R2: 37, yaw: .5, el: .26, cut: 1, ex: 'إخراج العمود', mo: c > 0, st: [nm(r.max), nm(r.min)], c2: [17, 0, 0], cap: `الفرق مكبّر ${Math.max(1, Math.round(k * 100 * r.D))} مرة للتوضيح. ` + (c < 0 ? 'الأحمر هو المعدن الزائد الذي ينضغط عند الكبس.' : 'يبقى فراغ حول العمود.') };
  },
  gear(r) {
    const { m, z1, z2, b, a } = r, P = [], st = z => z > 70 ? 3 : 6, hb = (z, ds) => Math.min(m * (z - 3.2) / 2, ds * .8), D = m * (z1 + z2 + 2), A = () => S.t * Math.min(.9, 14 / z1);
    const one = (z, ds, M, bad) => { const c = bad ? BAD : C.steel, rf = m * (z / 2 - 1.25), big = rf - ds / 2 > 6 * m, rim = big ? rf - 2.2 * m : ds / 2, h = big ? hb(z, ds) : 0; P.push([ext(gear(z, m, .006 + .04 / z, st(z)), -b / 2, b / 2, mXY, Math.min(.06 * m, b * .1), rim), c, { metal: bad ? .4 : .95, m: M }]);
      if (big) P.push([xf(rev([[-b / 2, rim], [-b * .18, rim - m * .3], [-b * .18, h + m * .3], [-b / 2, h], [-b / 2, ds / 2], [b / 2, ds / 2], [b / 2, h], [b * .18, h + m * .3], [b * .18, rim - m * .3], [b / 2, rim]], 64), ZR), bad ? BAD : C.dark, { metal: .5, m: M }]);
      P.push([xf(cyl(-b * .95, b * .95, ds / 2, ds * .05, 40), ZR), C.sheet, { metal: .9, m: M }], [box(-ds * .13, ds * .13, ds * .4, ds * .62, -b / 2 - .2, b / 2 + .2, 0), C.brass, { metal: .8, m: M }]); };
    one(z1, r.ds1, () => RZ(A()), r.bad1); one(z2, r.ds2, () => mul(T(a, 0, 0), RZ(PI + PI / z2 - A() * z1 / z2)), r.bad2);
    const p = m * z1 / 2, u = [-sin(PI / 9), -cos(PI / 9)], l = Math.max(6 * m, D * .1) * (S.zoom ? .5 : 1), zf = b / 2 + m * .4; // القائد يدور عكس الساعة فيدفع سن التابع للأعلى
    P.push([arrow([p, 0, zf], [p - u[0] * l, -u[1] * l, zf], l * .035), C.or, { flat: 1 }]);
    const L = [[() => [0, -m * (z1 / 2 + 1) - D * .035, 0], `القائد <bdi>${z1}</bdi>`, () => 1 - S.zoom], [() => [a, -m * (z2 / 2 + 1) - D * .035, 0], `التابع <bdi>${z2}</bdi>`, () => 1 - S.zoom], [() => [p - u[0] * l, -u[1] * l * 1.12, zf], `قوة السن <bdi>${f(Math.hypot(r.Ft, r.Fr))} N</bdi>`, () => S.zoom * 2 - 1]];
    const cx = (a + m * (z2 - z1) / 2) / 2; return { P, L, R: D / 2 * 1.02, hy: m * (Math.max(z1, z2) / 2 + 1) * 1.15, c: [cx, 0, 0], near: { c: [p, 0, b / 2], R: 5.5 * m }, yaw: .3, el: .22, mo: 1, cap: (r.bad1 || r.bad2 ? 'المسنن الأحمر هو الذي لا يحقق الأمان المطلوب. ' : '') + 'شكل السن حقيقي، والسهم البرتقالي هو القوة على سن التابع.' };
  },
  gcut(r) {
    const { m, z, b } = r, rf = m * (z / 2 - 1.25), P = [], rot = PI / 2 + (r.k % 2 ? 0 : PI / z) , ra = m * (z / 2 + 1);
    P.push([ext(gear(z, m, .003, z > 70 ? 3 : 6), -b / 2, b / 2, mXY, Math.min(.05 * m, b * .1), Math.max(r.ds1 / 2, m * .5)), C.steel, { metal: .95, m: () => RZ(rot) }]);
    const near = { c: [0, ra - 2 * m, b / 2], R: Math.max(r.W || 0, 6 * m) }, L = [[() => [0, -ra - ra * .09, 0], `<bdi>z = ${z}</bdi>، الخارجي <bdi>${(2 * ra).toFixed(1)}</bdi>`, () => 1 - S.zoom]];
    if (r.W) { const w = r.W / 2, t = m * 1.3, H = ra + m * 2.6; for (const s of [-1, 1]) P.push([box(s > 0 ? w : -w - t, s > 0 ? w + t : -w, r.rb - m * .5, H + t, -m * .9, m * .9, .04 * m), C.blue, { metal: .5 }]); P.push([box(-w - t, w + t, H + t * .6, H + t * 1.6, -m * .9, m * .9, .04 * m), C.blue, { metal: .5 }], [dim([-w, H, 0], [w, H, 0], m * .13), C.or, { flat: 1 }]); L.push([() => [0, H + t * 2.6, 0], `على ${r.k} أسنان <bdi>${r.W.toFixed(2)} mm</bdi>`]); }
    return { P, L, R: ra * 1.12 + (r.W ? 3.6 * m : 0), near, c: [0, r.W ? 1.8 * m : 0, 0], yaw: .45, el: .2, cap: r.W ? 'الأزرق فكّا القدمة: يلمسان جانبي السنين الطرفيين ولا يلمسان الجذر.' : 'هكذا يبدو المسنن الأصلي قبل الكسر.' };
  },
};
models.gfind = r => models.gcut({ ...r, k: 1, W: 0 });

/* ---------- المحرك ---------- */
let cv, gl, pr, box2, labs, cap, bar, parts = [], M = null, id = null, raw = null, on = false, dpr = Lite.dpr(), skip = 0, yaw = 0, el = 0, zm = 1, run = !matchMedia('(prefers-reduced-motion:reduce)').matches, dirty = 3, pt = 0, acc = 0, n = 0, V, eye, fail = false, zoomT = 0, raf = 0, tx = false;
const VS = '#version 300 es\nprecision highp float;in vec3 p,n;uniform mat4 V,M;out vec3 w,N,P,O;void main(){vec4 q=M*vec4(p,1.);w=q.xyz;P=p;O=n;N=mat3(M)*n;gl_Position=V*q;}';
const FS = `#version 300 es
precision highp float;in vec3 w,N,P,O;out vec4 o;uniform mat4 M;uniform vec3 col,eye;uniform float al,metal,flat_,hq,tk;${Mat.GLSL}
vec3 env(vec3 r){float s=smoothstep(-.35,.9,r.y);vec3 c=mix(vec3(.12,.14,.15),vec3(.62,.68,.72),s);c+=vec3(1.4)*smoothstep(.72,.86,dot(r,normalize(vec3(.5,.75,.45))));c+=vec3(.25,.3,.38)*smoothstep(.6,.95,-r.x);return c;}
void main(){if(flat_>.5){o=vec4(pow(col,vec3(1./2.2)),al);return;}if(hq>.5){o=vec4(film(solid(col,metal,P,O,mat3(M),normalize(eye-w),1.,tk)),al);return;}vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;float nl=max(dot(n,normalize(vec3(.45,.75,.6))),0.),fr=pow(1.-max(dot(n,v),0.),5.);
vec3 d=col*(mix(vec3(.24),vec3(.54,.57,.6),n.y*.5+.5)+nl*1.2+max(dot(n,normalize(vec3(-.7,.2,.4))),0.)*.2),s0=mix(vec3(.045),col,metal),sp=env(reflect(-v,n))*(s0+(1.-s0)*fr*.5),c=d*(1.-metal*.72)+sp*mix(.8,1.,metal);
o=vec4(pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2)),al);}`;
const init = () => {
  cv = document.createElement('canvas'); cv.className = 'v3c'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'مجسم ثلاثي الأبعاد للقطعة، اسحب لتدويره'); gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: false }); if (!gl) { fail = true; return false; }
  const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) { fail = true; console.warn(gl.getShaderInfoLog(q)); return false; } gl.attachShader(p, q); } gl.bindAttribLocation(p, 0, 'p'); gl.bindAttribLocation(p, 1, 'n'); gl.linkProgram(p); pr = { p }; for (const k of ['V', 'M', 'col', 'eye', 'al', 'metal', 'flat_', 'hq', 'tk', 'det', 'wenv']) pr[k] = gl.getUniformLocation(p, k);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); fail = true; stop(); if (api.onFail) api.onFail(); });
  Mat.load().then(() => { if (Mat.bind(gl)) { tx = true; dirty = 3; } });
  const pts = new Map(); let d0 = 0, z0 = 1; const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  cv.onpointerdown = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); tp = pts.size === 1 ? [e.clientX, e.clientY, 0] : null; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (pts.size === 2) { d0 = dist(); z0 = zm; } };
  cv.onpointermove = e => { const q = pts.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; if (tp) tp[2] += Math.hypot(dx, dy); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { yaw -= dx * .011; el = cl(el + dy * .009, -1.2, 1.35); } else if (pts.size === 2) zm = cl(z0 * dist() / d0, .6, 5); dirty = 3; };
  cv.addEventListener('pointerup', () => { if (tp && tp[2] < 9 && M && M.tap) { const b = cv.getBoundingClientRect(); M.tap(pick(tp[0] - b.left, tp[1] - b.top)); } tp = null; });
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => pts.delete(e.pointerId); cv.onwheel = e => { e.preventDefault(); zm = cl(zm * Math.exp(-e.deltaY * .0012), .6, 5); dirty = 3; }; addEventListener('resize', () => { dirty = 3; });
  return true;
};
// القطع القريبة من اللمسة، الأقرب أولاً. يرسم كل قطعة بلون رقمها في لوحة مخفية بلا تنعيم حواف
let tp = null, fbo = null, fsz = '';
const pick = (x, y, rad = 18, spot) => {
  const w = cv.clientWidth, h = cv.clientHeight, K = [...new Set(parts.map(q => q.k).filter(Boolean))]; frame();
  if (!fbo) { fbo = gl.createFramebuffer(); fbo.c = gl.createRenderbuffer(); fbo.d = gl.createRenderbuffer(); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); if (fsz !== w + 'x' + h) { fsz = w + 'x' + h; for (const [b, f, a] of [[fbo.c, gl.RGBA8, gl.COLOR_ATTACHMENT0], [fbo.d, gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT]]) { gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorage(gl.RENDERBUFFER, f, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, b); } }
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(pr.flat_, 1); gl.uniform1f(pr.al, 1);
  parts.forEach(q => { if (q.flat || (q.show && !q.show())) return; gl.uniformMatrix4fv(pr.M, false, q.m ? q.m() : I()); gl.uniform3f(pr.col, q.k ? ((K.indexOf(q.k) + 1) * 6 / 255) ** 2.2 : 0, 0, 0); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); });
  const n = rad * 2 + 1, x0 = Math.round(x) - rad, y0 = Math.round(h - y) - rad, px = new Uint8Array(n * n * 4), D = {}; gl.readPixels(x0, y0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = K[Math.round(px[(j * n + i) * 4] / 6) - 1]; if (k) { const d = Math.hypot(i - rad, j - rad); if (d <= rad && !(D[k] <= d)) D[k] = d; } } dirty = 2;
  if (spot) { const at = (i, j) => K[Math.round((px[(j * n + i) * 4] || 0) / 6) - 1] === spot; for (const m of [7, 4, 2, 1, 0]) for (let j = m; j < n - m; j++) for (let i = m; i < n - m; i++) if (at(i, j) && at(i - m, j) && at(i + m, j) && at(i, j - m) && at(i, j + m)) return [x0 + i, h - (y0 + j), m]; return null; } // للاختبار: أين تظهر القطعة
  return Object.entries(D).sort((a, b) => a[1] - b[1]);
};
const free = () => { const seen = new Set(); parts.forEach(q => { if (seen.has(q.vao)) return; seen.add(q.vao); gl.deleteVertexArray(q.vao); gl.deleteBuffer(q.buf); }); parts = []; };
const build = () => {
  free(); M = models[id](raw); let last = null;
  M.P.forEach(([g, col, o = {}]) => { const q = { col, metal: .2, ...o }; if (o.same) Object.assign(q, { vao: last.vao, buf: last.buf, n: last.n }); else { q.vao = gl.createVertexArray(); q.buf = gl.createBuffer(); gl.bindVertexArray(q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); q.n = g.length / 6; } last = q; parts.push(q); });
  labs.innerHTML = ''; M.L.forEach(l => { const e = document.createElement('div'); e.innerHTML = l[1]; labs.append(e); l.el = e; }); cap.textContent = M.cap || ''; buttons(); dirty = 3;
};
const buttons = () => {
  const b = (k, t, p) => `<button data-v3="${k}" ${p == null ? '' : `aria-pressed="${p}"`}>${t}</button>`;
  bar.innerHTML = (M.st ? `<div class="seg">${M.st.map((s, i) => `<button data-st="${i}" aria-pressed="${S.st === i}"><bdi dir="rtl">${s}</bdi></button>`).join('')}</div>` : '') + `<div class="v3b">${M.mo ? b('run', run ? '⏸️ إيقاف' : '▶️ تشغيل') : ''}${M.ex ? b('ex', '🧩 ' + M.ex, !!S.E) : ''}${M.cut ? b('cut', '✂️ قطع', S.cut) : ''}${M.near ? b('zoom', '🔍 ' + (M.nz || 'الأسنان'), !!zoomT) : ''}${b('home', '↺ الوضع')}${M.nq ? '' : b('q', Mat.hi() ? '✨ عالية' : '⚡ عادية')}${b('big', '⛶ تكبير', box2.classList.contains('tall'))}</div>`;
};
const home = () => { yaw = M.yaw || 0; el = M.el || .2; zm = 1; dirty = 3; };
const frame = () => {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  let d, ext_; const tf = Math.tan(.22), asp = w / h, R0 = M.R2 ? mix(M.R, M.R2, S.e) : M.R, fit = M.hy ? Math.max(R0 / asp, M.hy) : R0 / Math.min(1, asp), nr = M.near, R = (nr ? Math.exp(mix(Math.log(fit), Math.log(nr.R), S.zoom)) : fit) * 1.1 / zm, c0 = (M.c || [0, 0, 0]).map((v, i) => M.c2 ? mix(v, M.c2[i], S.e) : v), c = nr ? c0.map((v, i) => mix(v, nr.c[i], S.zoom)) : c0; d = R / tf; ext_ = fit * 3;
  if (M.cam) { const q = M.cam(Math.min(1, asp)); c.splice(0, 3, ...q.c); d = q.R / zm / tf; ext_ = Math.max(q.R * 3, 8); }
  eye = [c[0] + d * sin(yaw) * cos(el), c[1] + d * sin(el), c[2] + d * cos(yaw) * cos(el)]; const a = Math.max(d * .02, d - ext_), z = d + ext_; V = mul([1 / tf / asp, 0, 0, 0, 0, 1 / tf, 0, 0, 0, 0, -(z + a) / (z - a), -1, 0, 0, -2 * z * a / (z - a), 0], look(eye, c));
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.V, false, V); gl.uniform3fv(pr.eye, eye); gl.uniform1i(pr.det, 1); gl.uniform1i(pr.wenv, 2); gl.uniform1f(pr.hq, tx && Mat.hi() ? 1 : 0); gl.uniform1f(pr.tk, 3 / M.R);
  const go = (q, al) => { gl.uniformMatrix4fv(pr.M, false, q.m ? q.m() : I()); gl.uniform3fv(pr.col, q.col.call ? q.col() : q.col); gl.uniform1f(pr.metal, q.metal); gl.uniform1f(pr.flat_, q.flat ? 1 : 0); gl.uniform1f(pr.al, al); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
  gl.disable(gl.BLEND); parts.forEach(q => { if (!q.flat && !(q.show && !q.show())) go(q, 1); }); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); parts.forEach(q => { const k = q.a ? cl(q.a()) : 1; if (q.flat && k > .02) go(q, k * (q.al || 1)); });
  M.L.forEach(l => { const p = l[0](), q = [0, 1, 3].map(r => V[r] * p[0] + V[4 + r] * p[1] + V[8 + r] * p[2] + V[12 + r]), k = l[2] ? cl(l[2]()) : 1, e = l.el, hw = e.offsetWidth / 2, hh = e.offsetHeight / 2, x = (q[0] / q[2] * .5 + .5) * w, y = (.5 - q[1] / q[2] * .5) * h; e.style.opacity = k; e.style.transform = `translate(${cl(x, hw + 4, w - hw - 4) - hw}px,${cl(y, hh + 2, h - hh - 2) - hh}px)`; });
};
const loop = now => {
  raf = 0; if (!on) return; if (!cv.isConnected) { stop(); return; } const raw_ = (now - pt) / 1000, dt = Math.min(.05, raw_); pt = now;
  if (run && M.mo) S.t += dt; for (const [k, t] of [['e', S.E], ['zoom', zoomT]]) { const g = t - S[k]; if (Math.abs(g) > .002) { S[k] += g * Math.min(1, dt * 5); dirty = 2; if (k === 'e' && M.dyn) build(); } else if (g) { S[k] = t; dirty = 2; if (k === 'e' && M.dyn) build(); } }
  if (M.tick && M.tick(dt)) dirty = 2;
  const b = cv.getBoundingClientRect(), vis = b.bottom > 0 && b.top < innerHeight; const mv = run && M.mo || M.live && M.live(); if (vis && (mv || dirty > 0)) { if (Lite.on() && mv && (skip = !skip)) { if (raw_ < .5) { acc += raw_; n++; } raf = requestAnimationFrame(loop); return; } frame(); dirty--; if (mv && raw_ < .5) { acc += raw_; n++; if (acc > 1.5) { const fps = n / acc; api.fps = fps; if (fps < (Lite.on() ? 0 : 36)) { if (dpr > 1) dpr = Math.max(1, dpr - .4); else if (Mat.pref() === 'auto' && Mat.hi()) { Mat.drop(); buttons(); } else if (fps < 24) Lite.slow(); } if (api.onFps) api.onFps(fps); acc = n = 0; } } } raf = requestAnimationFrame(loop);
};
const stop = () => { on = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
const click = e => {
  const q = e.target.closest('[data-v3]'), s = e.target.closest('[data-st]'); if (s) { S.st = +s.dataset.st; build(); return; } if (!q) return; const k = q.dataset.v3;
  if (k === 'run') run = !run; else if (k === 'ex') S.E = S.E ? 0 : 1; else if (k === 'cut') { S.cut = !S.cut; build(); } else if (k === 'zoom') { zoomT = zoomT ? 0 : 1; zm = 1; } else if (k === 'home') { S.E = 0; zoomT = 0; home(); if (M.home) M.home(); } else if (k === 'q') Mat.set(Mat.hi() ? 'lo' : 'hi'); else if (k === 'big') box2.classList.toggle('tall'); buttons(); dirty = 4;
};
const api = {
  _h: { part, dim, S, ZR, f, OK, BAD, GLASS }, add: (i, fn) => { models[i] = fn; },
  has: i => !!models[i] && !fail && typeof WebGL2RenderingContext !== 'undefined',
  mount(elm, i, r) {
    if (!gl && !init()) return false; stop(); const fresh = id !== i; id = i; raw = r; if (fresh) Object.assign(S, { e: 0, E: 0, cut: true, st: 0, zoom: 0 }), zoomT = 0;
    elm.innerHTML = '<div class="v3"><div class="v3l" aria-hidden="true"></div></div><p class="s v3p"></p><div class="v3k"></div>'; box2 = elm.firstChild; box2.prepend(cv); labs = box2.querySelector('.v3l'); cap = elm.querySelector('.v3p'); bar = elm.querySelector('.v3k'); bar.onclick = click; dpr = Math.min(dpr, Lite.dpr()); if (!Lite.on() && dpr === 1) dpr = Lite.dpr(); acc = n = 0; build(); if (fresh || !V) home(); on = true; pt = performance.now(); raf = requestAnimationFrame(loop); return true;
  },
  update(r) { if (JSON.stringify(r) === JSON.stringify(raw)) return; raw = r; if (on) build(); },
  redraw() { dirty = 3; }, face(y, e) { yaw = y; el = e; zm = 1; dirty = 3; }, explode(v) { S.E = v ? 1 : 0; if (on) buttons(); dirty = 3; },
  stop, get on() { return on; }, _: { S, frame: (t, o) => { run = false; if (t != null) S.t = t; Object.assign(S, o || {}); S.E = S.e; zoomT = S.zoom; build(); frame(); }, get tx() { return tx; }, pick, spot: k => pick(cv.clientWidth / 2, cv.clientHeight / 2, Math.ceil(Math.max(cv.clientWidth, cv.clientHeight) / 2), k) },
};
return api;
})();
window.View3D = View3D;
