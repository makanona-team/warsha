// محرك المسابقة: بناء السؤال من قالب وبذرة، والاختيار بلا تكرار. المحتوى في banknum.js و bank.js و road.js. بلا واجهة، ويُختبر في tests/quiz.test.js
// القالب: {id, c القسم, l المستوى 1-3, st ثابت, pic على رسم, q(R) → {t القصة, g المعطيات, a السؤال, u الوحدة, v الجواب, w [[خطأ، سببه]...], s الشرح, go [أداة، قيم], pc [مشهد، جزء], sol حل المسألة}}
(function (root) {
'use strict';
const C = typeof module !== 'undefined' ? require('./calc.js') : root.Calc;
const CAT = { conc: ['🧊', 'البيتون'], steel: ['🔩', 'الحديد'], arch: ['📐', 'المخطط والمعماري'], qty: ['📦', 'الكميات'], soil: ['🌉', 'التربة والأساسات'], fin: ['🎨', 'الإكساء والعزل'], site: ['👷', 'الموقع والسلامة'] }, LV = { 1: ['مبتدئ', 10], 2: ['متوسط', 20], 3: ['متقدم', 30] };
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
if (typeof module !== 'undefined') module.exports = Q; else root.Quiz = Q;
})(this);
