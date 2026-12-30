// «جلسة اليوم»: مراجعة خفيفة ثم دروس قليلة ثم «يكفي لليوم». المنطق فقط، والعرض في learn.js. الاختبار: tests/daily.test.js
(function (root) {
'use strict';
const node = typeof module !== 'undefined', Road = node ? require('./road2.js') : root.Road;
// الإيقاع بالدقائق: [أسئلة المراجعة على الأكثر، عدد الدروس]
const PACE = { 5: [2, 1], 10: [3, 2], 20: [5, 4] }, pace = p => (PACE[p] ? +p : 10);
// الدروس التالية بترتيب الاختصاص. الاختبار يأتي وحده في يومه لأنه عشرة أسئلة
const ahead = (d, sp, k) => { const D = { ...d }, out = [], [a, b] = Road.order(sp), U = [...a, ...b]; while (out.length < k) { let x = null; for (const u of U) if ((x = Road.nextIn(u, D))) break; if (!x || (x.exam && out.length)) break; out.push(x.id); D[x.id] = 1; if (x.exam) break; } return out; };
/* o: جلسة محفوظة {n اليوم، g الإيقاع، sp الاختصاص، r أسئلة المراجعة، rd انتهت المراجعة، L الدروس، f ما لم ينجح فيه اليوم، ok أُعلن انتهاؤها}
   تبقى كما هي طوال اليوم. وعند تغيير الإيقاع أو الاختصاص يبقى المنجز ويتبدل الباقي */
const make = ({ o, day, g, sp, d, due }) => {
  g = pace(g); const [r, k] = PACE[g]; if (o && o.n === day && o.g === g && o.sp === sp && Array.isArray(o.L)) return o;
  const skip = L => ({ ...d, ...Object.fromEntries((L || []).map(id => [id, 1])) });
  if (o && o.n === day && Array.isArray(o.L)) { const was = o.L.filter(id => d[id] || (o.f || []).includes(id)); return { ...o, g, sp, r: o.rd ? o.r : due.slice(0, r), L: was.concat(ahead(skip(o.f), sp, Math.max(0, k - was.length))), ok: 0 }; }
  return { n: day, g, sp, r: due.slice(0, r), rd: 0, L: ahead(skip(o && o.f), sp, k), f: [], ok: 0 }; // اختبار لم ينجح فيه أمس لا يوقفه اليوم، ويعود غداً
};
const steps = (o, d) => [...(o.r.length ? [{ id: 'rev', ok: !!o.rd }] : []), ...o.L.map(id => ({ id, ok: !!d[id] || (o.f || []).includes(id) }))];
const next = (o, d) => { const s = steps(o, d).find(x => !x.ok); return s ? s.id : ''; };
const after = (o, d, sp) => ahead({ ...d, ...Object.fromEntries((o.f || []).map(id => [id, 1])) }, sp, 1)[0] || '';
const more = (o, d, sp) => { const x = after(o, d, sp); return x ? { ...o, L: o.L.concat(x), ok: 0 } : o; };
const E = { PACE, pace, ahead, after, make, steps, next, more, BREAK: 5 }; if (node) module.exports = E; else root.Daily = E;
})(this);
