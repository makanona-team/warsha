// يبني اختصاصاً كاملاً من ملف بيانات واحد (el/pack.js، og/pack.js): المسابقة والقاموس والدروس والتشخيص والنماذج. المحركات هي نفسها في cv/
(function (root) {
'use strict';
const node = typeof module !== 'undefined', C = node ? require('./extras.js') : root.Calc, Icons = node ? require('./icons.js') : root.Icons;
// أدوات الرسم في القاموس
const r = (x, y, w, h, k, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" class="${k}"/>`, c = (x, y, q, k) => `<circle cx="${x}" cy="${y}" r="${q}" class="${k}"/>`, l = (a, b, d, e, k) => `<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" class="${k}"/>`, p = (d, k) => `<path d="${d}" class="${k}"/>`, tt = (x, y, s, k = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="${k}">${s}</text>`, rep = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
const quiz = (CAT) => {
const LV = { 1: ['مبتدئ', 10], 2: ['متوسط', 20], 3: ['متقدم', 30] };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const f = (x, n = 3) => C._h.fmt(x, n), iso = s => String(s).replace(/\{([^}]*)\}/g, '\u2066$1\u2069'); // {..} يعزل الرموز اللاتينية داخل العربي
const T = [], byId = i => T.find(t => t.id === i);
// سؤال ثابت: [السؤال، الجواب، [[خطأ، سببه]×3]، الشرح]
const fixed = (id, c, l, [a, v, w, s], pc) => T.push({ id, c, l, st: 1, q: () => ({ t: '', g: [], a: iso(a), u: '', v: iso(v), w: w.map(x => x.map(iso)), s: [iso(s)], go: null, ...(pc ? { pc } : {}) }) });
// يبني سؤالاً جاهزاً من قالب وبذرة: الخيارات مرتبة عشوائياً، وبلا خيارين متقاربين
const make = (id, seed) => {
  const t = byId(id), R = rng(seed), q = t.q(R), num = typeof q.v === 'number', out = [], NO = 'هذا الرقم لا ينتج عن المعطيات.', add = (v, why, ok) => { const s = num ? f(v) : v; if (num && (!isFinite(v) || v <= 0 || out.some(o => Math.abs(o.v / v - 1) < .04))) return; if (out.some(o => o.s === s)) return; out.push({ v, s, why, ok }); };
  add(q.v, '', true); q.w.forEach(w => add(w[0], w[1])); if (num) for (const k of [1.6, .6, 2.4, .4]) if (out.length < 4) add(q.int ? Math.max(1, Math.round(q.v * k)) : q.v * k, NO); if (num) for (let k = 1; out.length < 4 && k < 9; k++) add(q.v + k, NO); out.length = Math.min(4, out.length);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return { id, seed, c: t.c, l: t.l, ...q, o: out };
};
const day = d => Math.floor(((d ? +new Date(d) : Date.now()) + 108e5) / 864e5); // اليوم بتوقيت دمشق
const Q = { CAT, LV, T, byId, make, day, fixed, iso, IV: [], ivg: [] };
/* ===== الاختيار بلا تكرار =====
   كل متسابق له سجل بما رآه: seen {سؤال: مرات}. الثابت لا يعود قبل أن تنتهي كل أسئلة مستواه، والحسابي يعود بأرقام جديدة.
   60% من الثابت محجوز لتحدي اليوم، فلا يستهلكه التدريب الحر. أسئلة الدروس (L وS) للتدريب فقط لأن المتعلم رآها في المسار. */
const h = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = (x * 33 ^ s.charCodeAt(i)) >>> 0; return x; }, road = t => /^[LS]\d/.test(t.id), res = t => t.st && !road(t) && h(t.id) % 5 < 3;
const live = off => T.filter(t => !t.hide && !(off && off[t.id])), low = (L, seen) => { if (!L.length) return []; const m = Math.min(...L.map(t => seen[t.id] || 0)); return L.filter(t => (seen[t.id] || 0) === m); };
// بصمة الأرقام: السؤال الحسابي لا يعود بالمعطيات نفسها
Q.sig = q => { const t = byId(q.id); return t && !t.st ? { [h(q.id + q.t + JSON.stringify(q.g)).toString(36)]: 1 } : {}; };
const roll = (t, sg, rnd) => { let s = 0; for (let i = 0; i < 40; i++) { s = Math.floor(rnd() * 1e9); if (t.st || !sg || !sg[Object.keys(Q.sig(make(t.id, s)))[0]]) return [t.id, s, 1]; } return [t.id, s, 0]; };
const draw = (P, sg, rnd) => { const L = P.slice(); let last = null; while (L.length) { const t = L.splice(Math.floor(rnd() * L.length), 1)[0]; last = roll(t, sg, rnd); if (last[2]) return last; } return last; };
// النوع: n حسابي، p على رسم، t نظري
const kind = t => !t.st ? 'n' : t.pic ? 'p' : 't'; Q.kind = kind;
const pick = (L, okSt, seen, sg, rnd, num1) => { const fresh = L.filter(t => t.st && okSt(t) && !seen[t.id]), num = L.filter(t => !t.st); let r = null; if (fresh.length && !(num1 && num.length && rnd() < num1)) return draw(fresh, sg, rnd); if (num.length) { r = draw(low(num, seen), sg, rnd); if (!r[2]) r = draw(num, sg, rnd); if (r[2]) return r; } return fresh.length ? draw(fresh, sg, rnd) : draw(low(L, seen), sg, rnd) || r; };
Q.next = (c, l, seen, off, sg, k) => { const A = live(off).filter(t => (!c || t.c === c) && (!l || t.l === l) && (!k || kind(t) === k)), B = A.filter(t => !res(t)), L = B.length ? B : A; if (!L.length) return null; const r = pick(L, () => true, seen, sg, Math.random, 1 / 3); return make(r[0], r[1]); };
// تحدي اليوم: نظريان، وحسابيان، وواحد على رسم، من أقسام مختلفة ما أمكن. المجموع 90 نقطة دائماً
Q.CH = [[1, 't'], [1, 'n'], [2, 'p'], [2, 't'], [3, 'n']]; Q.CHMAX = Q.CH.reduce((a, x) => a + LV[x[0]][1], 0);
Q.challenge = (seen, off, sg, rnd = Math.random) => { const used = {}, out = []; for (const [l, p] of Q.CH) { const F = live(off).filter(t => t.l === l && !out.some(o => o[0] === t.id)), L0 = F.filter(t => kind(t) === p), sp = F.filter(t => t.st && !seen[t.id]), L = p === 'n' || L0.some(t => !seen[t.id]) || !sp.length ? L0 : sp, A = L.filter(t => !used[t.c]), good = A.some(t => t.st ? res(t) && !seen[t.id] : 1), r = pick(good ? A : L, res, seen, sg, rnd); used[byId(r[0]).c] = 1; out.push([r[0], r[1]]); } return out; };
// أسئلة قصيرة للإشعارات: من حصة التدريب، لم يرها المستخدم
Q.curio = (seen, off, n, d) => { const L = live(off).filter(t => t.st && !t.pic && !road(t) && !res(t) && !seen[t.id] && t.q(Math.random).a.length <= 85); const o = []; for (let i = 0; i < Math.min(n, L.length); i++) { const t = L[(d * 7 + i * 5) % L.length]; if (!o.some(x => x[0] === t.id)) o.push([t.id, t.q(Math.random).a]); } return o; };
Q.archive = () => { const o = { n: 0, st: 0, num: 0, pic: 0, 1: 0, 2: 0, 3: 0 }; live().forEach(t => { o.n++; o[t.l]++; if (t.pic) o.pic++; else if (t.st) o.st++; else o.num++; }); return o; };
return Q;
};
const road = (U, P, Q) => {
const { iso } = Q;
const all = [], units = U.map(([id, i, n, d, c, L, S]) => {
  const Ls = L.map(([k, lv, t, pic, m, w, st, bad, p, x, go, q]) => {
    const lid = id + k, [sc, pt] = pic.split('.'); q.forEach((y, j) => Q.fixed(`L${lid}${j + 1}`, c, Math.max(1, lv), y, [sc, pt]));
    const l = { id: lid, u: id, lv, intro: lv ? 0 : 1, t: iso(t), pic: [sc, pt], p: p.map(iso), x: iso(x), go: [go[0], go[1], {}], q: q.map((_, j) => `L${lid}${j + 1}`), full: { m: iso(m), w: iso(w), s: st.map(([z, y]) => [z.includes('.') ? z.split('.') : [sc, z], iso(y)]), bad: bad.map(iso), ph: (P.ph || {})[lid] || '', a: (P.an || {})[lid] || '' } }; all.push(l); return l; });
  S[2].forEach((y, j) => Q.fixed(`S${id}${j + 1}`, c, 2, y));
  return { id, i, n, d, c, cov: (P.cov || {})[id] || '', L: Ls, sites: [{ id: 'z' + id, u: id, ou: (P.cov || {})[id] || '', t: S[0], x: iso(S[1]), q: [1, 2, 3].map(j => `S${id}${j}`) }], test: { id: 'e' + id, t: 'اختبار المسار', u: id, exam: 1 } };
});
const Road = { units, all, byId: i => all.find(x => x.id === i), LV: { 0: 'عام', 1: 'أساسي', 2: 'متوسط', 3: 'متقدم' } };
Road.unitOf = id => units.find(u => u.test.id === id || u.sites.some(z => z.id === id) || u.L.some(x => x.id === id));
Road.ofQ = (q, u) => (u ? u.L : all).find(x => x.q.includes(q));
const shuf = (L, r) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// اختبار المسار: حتى 10 أسئلة، من السؤال الثاني لكل درس فيه. والنجاح 80%
Road.exam = (u, r = Math.random) => shuf(u.L.filter(x => x.q.length > 1).map(x => x.q[1]), r).slice(0, 10); Road.examOk = (ok, n) => ok >= Math.ceil(n * .8);
Road.learned = d => all.filter(x => d[x.id] > 1).flatMap(x => x.q);
// الدرس التالي في المسار: من بدأ الدروس الأساسية لا يُعاد إلى العام
Road.nextIn = (u, d) => { const deep = u.L.some(x => !x.intro && d[x.id]); return [...u.L.filter(x => !(x.intro && deep)), ...u.sites, u.test].find(x => !d[x.id]); };
// التخصصات: مساراتها بترتيب الأهمية
Road.SP = P.sp || {};
Road.order = sp => { const s = Road.SP[sp]; if (!s) return [units, []]; return [s[2].split(' ').map(i => units.find(u => u.id === i)), []]; };
// اختبار المستوى: 10 أسئلة من الدروس الأساسية في المسارات الأربعة. 8 صحيحة تتخطاها
Road.basics = all.filter(x => x.lv === 1).map(x => x.id); Road.pass = 8; Road.place = all.filter(x => x.q.length).slice(0, 10).map(x => x.q[0]);
// المراجعة: ما أخطأت فيه يعود بعد يوم، ثم 3، ثم 7، ثم يخرج. المخزون: {سؤال: [المرحلة، يوم الاستحقاق]}
const GAP = [1, 3, 7];
Road.rev = {
  miss: (R, id, day) => ({ ...R, [id]: [0, day + GAP[0]] }),
  hit: (R, id, day) => { const r = R[id], o = { ...R }; if (!r || r[1] > day) return o; if (r[0] >= GAP.length - 1) delete o[id]; else o[id] = [r[0] + 1, day + GAP[r[0] + 1]]; return o; },
  due: (R, day) => Object.keys(R).filter(k => R[k][1] <= day && Q.byId(k)).sort((a, b) => R[a][1] - R[b][1]),
};
// d: {درس: وقت الإنهاء، أو 1 إن تُخطي باختبار}
Road.unitDone = (u, d) => [...u.L, ...u.sites, u.test].every(x => d[x.id] > 1);
return Road;
};
const PY = .88, P0 = .1; // احتمال «نعم» للسبب المرتبط ولغير المرتبط
const like = (q, i, a) => { const y = q[1].includes(i) ? PY : q[2].includes(i) ? .5 : P0; return a === 'y' ? y : a === 'n' ? 1 - y : 1; };
const post = (d, A) => { const w = d.c.map((c, i) => d.q.reduce((p, q, j) => p * (A[j] ? like(q, i, A[j]) : 1), c[1])), s = w.reduce((a, b) => a + b, 0); return w.map(x => x / s); };
const H = p => -p.reduce((s, x) => s + (x > 0 ? x * Math.log2(x) : 0), 0);
// السؤال الأنفع: أكبر نقص متوقع في الحيرة. يعيد -1 إذا كفى
const nextQ = (d, A) => {
  const p = post(d, A), top = Math.max(...p), n = Object.keys(A).length; if (top > .82 && n >= 2) return -1; let best = -1, g = .04; const h = H(p);
  d.q.forEach((q, j) => { if (A[j]) return; const py = p.reduce((s, x, i) => s + x * like(q, i, 'y'), 0), e = py * H(post(d, { ...A, [j]: 'y' })) + (1 - py) * H(post(d, { ...A, [j]: 'n' })); if (h - e > g) { g = h - e; best = j; } }); return best;
};
const rank = (d, A) => post(d, A).map((p, i) => ({ i, p, c: d.c[i] })).sort((a, b) => b.p - a.p);
const num = s => { const x = parseFloat(String(s == null ? '' : s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/g, '.')); return isFinite(x) ? x : NaN; }, has = (...a) => a.every(x => !isNaN(x)), f = (x, n = 3) => String(+x.toPrecision(n));
const Kit = P => {
  const Q = quiz(P.cat), D0 = P.dict.map(([id, n, t, cat, s, w]) => ({ id, n, t, c: cat, s, w }));
  const draw = (typeof module !== 'undefined' ? require('./mono.js') : root.Mono).draw;
  const list = D0.flatMap(sc => sc.w.map(([k, e, a, d]) => ({ id: sc.id + '.' + k, k, e, a, d, o: '', sc }))), D = { scenes: D0, list, draw, byId: i => list.find(x => x.id === i) };
  const f = (x, n = 4) => C._h.fmt(x, n), pk = (R, L) => L[Math.floor(R() * L.length)];
  P.bank.forEach(([id, c, l, a, v, w, s]) => Q.fixed('b' + id, c, l, [a, v, w, s]));
  P.nums(f, pk).forEach(([c, l, id, ln, pc, fn]) => Q.T.push({ id, c, l, ln, q: R => { const x = fn(R); return { t: Q.iso(x.t), a: Q.iso(x.a), u: x.u, v: x.v, g: x.g.map(y => [y[0], String(y[1])]), w: x.w.map(y => [y[0], Q.iso(y[1])]), s: [], ...(x.int ? { int: 1 } : {}), ...(x.last === 0 ? { last: 0 } : {}), go: x.go || null, pc: pc.split('.'), sol: { i: Q.iso(x.i), s: x.s, m: Q.iso(x.m), y: x.y || [] } }; } }));
  D0.forEach(sc => sc.w.forEach((w, i) => Q.T.push({ id: `d_${sc.id}_${w[0]}`, c: sc.c, l: 1 + i % 2, st: 1, pic: 1, q: R => { const O = sc.w.filter(x => x[0] !== w[0]); for (let i = O.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [O[i], O[j]] = [O[j], O[i]]; } return { t: `انظر إلى الرسم: ${sc.n}.`, g: [], a: 'ما اسم الجزء الملوّن بالأحمر؟', u: '', v: w[2], w: O.slice(0, 3).map(x => [x[2], x[3]]), s: [`${w[2]} (\u2066${w[1]}\u2069): ${w[3]}`], go: null, pc: [sc.id, w[0]] }; } })));
  const R = road(P.road, P, Q), G = { list: P.diag, byId: i => P.diag.find(d => d.id === i), nextQ, rank, groups: [...new Set(P.diag.map(d => d.g))] }, F = P.forms({ num, has, f: (x, n = 3) => String(+x.toPrecision(n)) }), RES = [['', '—'], ['ok', 'مقبول'], ['no', 'مرفوض'], ['re', 'أُصلح وقُبل']];
  const Forms = { list: F, byId: i => F.find(x => x.id === i), num,
  items: t => t.s.flatMap((s, i) => s[1].map((q, j) => ({ k: `${i}.${j}`, t: q[0], h: q[1] || '', s: s[0] }))),
  check: (t, d) => { try { return t.chk(d.h || {}, d.r || []).filter(Boolean); } catch (e) { return []; } },
  stat: (t, d) => { const I = Forms.items(t), a = d.a || {}, c = s => I.filter(x => (a[x.k] || {}).s === s).length, n = c('ok') + c('no') + c('na'); return { all: I.length, done: n, ok: c('ok'), no: c('no'), na: c('na'), bad: Forms.check(t, d).filter(x => x[0] === 'bad').length }; },
  // اقتراح القرار: لا يُقترح القبول قبل اكتمال البنود
  suggest: (t, d) => { const s = Forms.stat(t, d), row = (d.r || []).some(x => Object.values(x).includes('no')); return s.no || row || s.bad ? 'no' : s.done < s.all ? '' : 'ok'; } };
  // الأدوات الجديدة: تُضاف إلى أدوات الميكانيك المشتركة، ومعها المصدر والنصائح والرسم والمصطلحات
  (P.tools || []).forEach(t => { t.fields.forEach(f => { if ((t.advk || '').split(' ').includes(f.k)) f.adv = 1; }); if (!C.tools.some(x => x.id === t.id)) C.tools.push(t); }); Icons.add(P.icons || {}); (P.terms || []).forEach(t => { if (!C.terms.some(x => x[1] === t[1])) C.terms.push(t); });
  const GL = P.gloss || []; GL.no = {}; C.cats = P.cats; Q.IV = (P.IV || []).map(([g, q, a], i) => ({ id: i, g, q, a })); Q.ivg = [...new Set(Q.IV.map(x => x.g))]; const An = P.anim ? { has: k => !!P.anim[k], title: k => P.anim[k][0], svg: k => P.anim[k] ? `<svg viewBox="0 0 360 172" role="img" aria-label="${P.anim[k][0]}">${P.anim[k][1]()}</svg>` : '', keys: Object.keys(P.anim) } : null, map = { tt: P.tt || {}, tx: P.tx || {}, qt: P.qt || {}, fm: P.fm || {} }; const out = { C, cats: P.cats, Q, D, R, G, Forms, Gloss: GL, An, map, dph: P.dph || {} };
  if (!node) { Object.assign(root, { Quiz: Q, Dict: D, Road: R, Diag: G, Forms, Gloss: GL, FyMap: map }); if (An) root.Anim = An; if (root.Pics) root.Pics.D = P.dph || {}; } return out;
};
// يدمج تتمة الاختصاص في حزمته الأولى: ما في more يُضاف بعد القديم، فلا يتغير معرّف نُشر
Kit.join = (P, M) => {
  if (!M) return P; const O = { ...P, ...['cats', 'sp', 'IV', 'anim', 'an', 'ph', 'dph', 'cov', 'tt', 'tx', 'qt', 'fm'].reduce((o, k) => (M[k] ? { ...o, [k]: M[k] } : o), {}) };
  ['tools', 'dict', 'road', 'bank', 'diag', 'terms'].forEach(k => { O[k] = [...(P[k] || []), ...(M[k] || [])]; }); O.gloss = [...P.gloss, ...M.gloss.filter(g => !P.gloss.some(x => x[1] === g[1]))]; O.cat = { ...P.cat, ...M.cat }; O.icons = { ...P.icons, ...M.icons }; O.nums = (f, pk) => [...P.nums(f, pk), ...M.nums(f, pk)]; O.forms = h => [...P.forms(h), ...M.forms(h)]; return O;
};
// دروس تُلحق بمسارات موجودة: {رقم المسار: [دروس]}
Kit.more = (P, A) => { P.road.forEach(u => { if (A && A[u[0]]) u[5].push(...A[u[0]]); }); return P; };
// دفعة لاحقة من أي نوع: تُضاف في آخر كل قائمة، فلا يتغير معرّف نُشر
Kit.add = (P, M) => { if (!M) return P; ['tools', 'dict', 'road', 'bank', 'diag', 'terms'].forEach(k => { if (M[k]) P[k] = [...(P[k] || []), ...M[k]]; }); ['anim', 'an', 'ph', 'dph', 'cov'].forEach(k => { if (M[k]) P[k] = { ...P[k], ...M[k] }; }); if (M.gloss) P.gloss = [...P.gloss, ...M.gloss.filter(g => !P.gloss.some(x => x[1] === g[1]))]; for (const k in M.sp || {}) P.sp[k] = [...P.sp[k].slice(0, 2), M.sp[k]]; return P; };
Kit.h = { r, c, l, p, tt, rep, C }; if (node) module.exports = Kit; else root.Kit = Kit;
})(this);
