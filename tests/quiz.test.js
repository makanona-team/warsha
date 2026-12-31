// اختبار المسابقة: كل قالب بأرقام كثيرة، والجواب يطابق محرك الأدوات. التشغيل: node tests/quiz.test.js
const W = '../app/src/main/assets/www/'; let C; for (const f of ['calc', 'pumps', 'gears', 'joints', 'flow2', 'hvac', 'pocket', 'fuse', 'struct', 'site2', 'shop', 'inst', 'water', 'meta']) C = require(W + f + '.js');
const Q = require(W + 'quiz.js'), S = require(W + 'symbols.js'); let n = 0, bad = 0; const seen = new Set(), ok = (t, c, x) => { n++; if (!c) { bad++; if (!seen.has(t)) { seen.add(t); console.log('✗', t, x === undefined ? '' : x); } } }, BAD = /NaN|undefined|Infinity|∞|null/;
let eng = 0; for (const t of Q.T) {
  ok(t.id + ': قسم ومستوى', Q.CAT[t.c] && Q.LV[t.l]); for (let s = 0; s < (t.st ? 12 : 150); s++) {
    const q = Q.make(t.id, s * 97 + 5), j = JSON.stringify(q); ok(t.id + ': نص سليم', !BAD.test(j), (j.match(BAD) || [])[0]); ok(t.id + ': 4 خيارات', q.o.length === 4, q.o.map(o => o.s)); ok(t.id + ': جواب واحد', q.o.filter(o => o.ok).length === 1); ok(t.id + ': خيارات مختلفة', new Set(q.o.map(o => o.s)).size === 4); ok(t.id + ': سبب لكل خطأ', q.o.every(o => o.ok || o.why.length > 5)); ok(t.id + ': خطوات', q.s.length > 0);
    ok(t.id + ': نفس البذرة نفس السؤال', JSON.stringify(Q.make(t.id, s * 97 + 5)) === j); if (q.sv) ok(t.id + ': رمز', !!S.byId(q.sv));
    if (q.go && !['sym', 'vernier', 'micro'].includes(q.go[0])) { const T = C.tools.find(x => x.id === q.go[0]); ok(t.id + ': الأداة موجودة', !!T); if (!T) continue; Object.keys(q.go[1]).forEach(k => ok(`${t.id}: خانة ${k}`, T.fields.some(f => f.k === k))); const r = C.run(T, { ...C.defaults(T), ...q.go[1] }); ok(t.id + ': الأداة تحسب', !!r.raw, JSON.stringify(r)); if (q.k && r.raw) { eng++; const a = q.k(r.raw); ok(t.id + ': يطابق المحرك', Math.abs(a / q.v - 1) < (q.e || .004), `${a} ≠ ${q.v}`); } }
  }
}
ok('مطابقات المحرك', eng > 2500, eng); const N = Q.T.length, D = [...Array(N)].map((_, i) => Q.daily(N * 300 + i).id); ok('سؤال اليوم لا يتكرر في الدورة', new Set(D).size === N); Object.keys(Q.CAT).forEach(c => ok('قسم فيه أسئلة ' + c, Q.T.filter(t => t.c === c).length >= 4)); ok('التالي', !!Q.next('hyd', 1, {}) && Q.next('zz', 0, {}) === null);
// صور الأسئلة الأصلية التي عرضها فراس
const Fi = 80 / (.2 * 12); ok('برغي 17.3', Math.abs(Fi - .8 * 20 - 17.33) < .01);
ok('الرموز', S.list.length === 40 && new Set(S.list.map(x => x.id)).size === 40 && S.list.every(x => !BAD.test(x.s) && x.d.length > 15 && /^[\x20-\x7e]+$/.test(x.e))); ok('المقابلات', Q.IV.length >= 40 && Q.IV.every(x => x.a.length > 40));
console.log(`${n - bad}/${n} نجح، ${N} قالباً، ${eng} مطابقة مع المحرك، ${Q.IV.length} سؤال مقابلة`); process.exit(bad ? 1 : 0);
