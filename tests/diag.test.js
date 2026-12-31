// كل سبب يجب أن يصل إليه من يجيب كما يناسبه، وكل مسار ينتهي. التشغيل: node tests/diag.test.js
const W = '../app/src/main/assets/www/', G = require(W + 'diag.js'); let C; for (const f of ['calc', 'pumps', 'gears', 'joints', 'flow2', 'hvac', 'pocket', 'fuse', 'struct', 'site2', 'shop', 'inst', 'water', 'meta']) C = require(W + f + '.js');
let bad = 0, n = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('✗', t); } };
ok('معرّفات فريدة', new Set(G.list.map(d => d.id)).size === G.list.length);
for (const d of G.list) {
  d.q.forEach((q, j) => { ok(`${d.id} س${j}: أسباب صحيحة`, q[1].length && [...q[1], ...q[2]].every(i => i < d.c.length) && !q[1].some(i => q[2].includes(i))); ok(`${d.id} س${j}: سؤال`, /؟$/.test(q[0])); });
  d.c.forEach((c, i) => { ok(`${d.id} سبب ${i} مكتمل`, c.length >= 4 && c[1] > 0 && c[2].length > 8 && c[3].length > 8); if (c[4]) { const T = C.tools.find(t => t.id === c[4][0]); ok(`${d.id} سبب ${i}: أداة`, !!T && Object.keys(c[4][2]).every(k => T.fields.some(f => f.k === k))); }
    // من يعرف كل الأجوبة، ثم من لا يعرف أي سؤال منها واحداً
    const go = skip => { const A = {}; let k = 0, j; while ((j = G.nextQ(d, A)) >= 0 && k++ < 20) A[j] = j === skip ? '?' : d.q[j][1].includes(i) ? 'y' : 'n'; return [G.rank(d, A), k]; };
    const [r, k] = go(-1); ok(`${d.id}: «${c[0]}» يظهر أولاً (${r[0].c[0]})`, r[0].i === i); ok(`${d.id}: ينتهي خلال ${k}`, k <= d.q.length);
    d.q.forEach((_, s) => ok(`${d.id}: «${c[0]}» يبقى بين أول 3 بلا س${s}`, go(s)[0].slice(0, 3).some(x => x.i === i))); });
  { const A = {}; let j, k = 0; while ((j = G.nextQ(d, A)) >= 0 && k++ < 20) A[j] = '?'; ok(`${d.id}: لا أعرف لكل شيء ينتهي`, k <= d.q.length); ok(`${d.id}: مجموع الاحتمالات 1`, Math.abs(G.rank(d, A).reduce((s, x) => s + x.p, 0) - 1) < 1e-9); }
  ok(`${d.id}: تحذير الكهرباء`, !['المحرك الكهربائي'].includes(d.g) || !!d.s);
}
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
