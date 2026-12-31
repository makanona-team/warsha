// يُشغَّل عند نشر السيرفر: ملف صغير لكل سؤال تقرؤه صفحة الرابط، وأسئلة المدني تبدأ بـ cv-. node worker/tools/questions.js <المجلد>
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '../../app/src/main/assets/www/'), out = process.argv[2] || path.join(__dirname, '../pub');
const { load, E } = require('../../tools/engidx.js'), same = (a) => a.every((x) => x === a[0]) ? a[0] : '';
fs.rmSync(path.join(out, 'w'), { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'w'), { recursive: true });
let n = 0, num = 0;
for (const e of E.IDS.filter((i) => i === 'me' || !(E.L[i].no || []).includes('link'))) { const Q = load(e).Q; for (const t of Q.T) {
  const L = [1, 2, 3, 77, 4242, 99991].map((s) => Q.make(t.id, s)), q = L[0], opt = L.map((x) => JSON.stringify(x.o.map((o) => o.s).sort()) + JSON.stringify(x.g) + x.t), fix = typeof q.v !== 'number' && !!same(opt);
  // سؤال بأرقام: النص فقط، والأرقام في صورة الرسالة. الخيارات بلا إشارة إلى الجواب، مرتبة أبجدياً
  const o = { c: Q.CAT[q.c][1], a: same(L.map((x) => x.a)), t: same(L.map((x) => x.t)), ...(fix ? { o: q.o.map((x) => x.s).sort() } : { n: 1 }), ...(q.pc || q.sv || q.ph ? { p: 1 } : {}) }; if (!fix) num++;
  fs.writeFileSync(path.join(out, 'w', E.pre(e) + t.id + '.json'), JSON.stringify(o)); n++;
} }
console.log(`${n} سؤالاً، منها ${num} بأرقام أو بصيغ متغيرة`);
