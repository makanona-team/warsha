// يعيد حساب كل سطر في كل حل، بأرقام كثيرة. التشغيل: node tests/solve.test.js
const W = '../app/src/main/assets/www/', S = require(W + 'solve.js'), Q = require(W + 'bank.js') && require(W + 'quiz.js'); let bad = 0, n = 0, eqs = 0; const seen = {};
const ok = (t, c, x) => { n++; if (!c) { bad++; if ((seen[t] = (seen[t] || 0) + 1) < 3) console.log('✗', t, x === undefined ? '' : JSON.stringify(x)); } };
const near = (a, b, e = .012) => Math.abs(a - b) <= e * Math.max(Math.abs(a), Math.abs(b)) + 1e-9;
const N = Q.T.filter(t => !t.st && t.id !== 'sym'); N.forEach(t => ok('حل موجود: ' + t.id, !!S.S[t.id])); Object.keys(S.S).forEach(k => ok('حل بلا سؤال: ' + k, !!Q.byId(k)));
for (const t of N) for (let k = 0; k < 300; k++) {
  const q = Q.make(t.id, k * 7919 + 13), r = S.get(q); if (!r) continue; let last = null;
  ok(t.id + ': فكرة ومعنى', r.i.length > 30 && r.m.length > 20, [r.i, r.m]); ok(t.id + ': بلا قيم فاسدة', !/NaN|undefined|Infinity|null/.test(JSON.stringify([r.i, r.s, r.m]).replace(/null\]/g, ']')), r); ok(t.id + ': خطوات', r.s.length >= 1 && r.s.length <= 5 && r.s.every(x => x[0].length > 2), r.s);
  r.s.forEach(([h, ...E]) => E.forEach(e => { eqs++; ok(t.id + ': أقواس متوازنة', (e.match(/\[/g) || []).length === (e.match(/\]/g) || []).length && !/<\/?undefined/.test(S.eq(e)), e); let p = null; S.split(e).forEach(x => { const v = S.val(x); if (v == null) return; if (p != null) ok(t.id + ': الطرفان متساويان', near(p, v), [e, p, v]); p = v; }); if (p != null) last = p; }));
  if (typeof q.v === 'number' && r.last !== 0) ok(t.id + ': آخر رقم هو الجواب', last != null && near(last, q.v), [last, q.v, r.s]);
}
const R = ['road.js', 'road-deep.js', 'road-new.js', 'full1.js', 'full2.js', 'full3.js', 'intro.js', 'road2.js'].map(f => require(W + f)) && require(W + 'road.js'), D = require(W + 'dict.js'), les = new Set(R.units.flatMap(u => u.L.map(l => l.id)));
Object.entries(S.LN).forEach(([q, l]) => ok('رابط درس: ' + q + ' ' + l, !!Q.byId(q) && les.has(l))); Object.keys(S.more).forEach(k => ok('توسيع لسؤال موجود: ' + k, !!Q.byId(k) && S.more[k].length > 40)); N.forEach(t => ok('لكل مسألة درس: ' + t.id, !!S.LN[t.id]));
console.log(`${n - bad}/${n} نجح، ${N.length} سؤالاً، ${eqs} معادلة`); process.exit(bad ? 1 : 0);
