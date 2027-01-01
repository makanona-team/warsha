// منطق «فكّ وركّب»: ما الذي يخرج الآن، وما الذي يعود، ولماذا لا. بلا رسم، فيُختبر وحده في tests/strip.test.js
// القطعة: { k, n, need: [ما يجب أن يخرج قبلها] }. والتركيب عكسه: لا تعود قطعة قبل كل ما كان خلفها
(function (root) {
'use strict';
const by = (D, k) => D.parts.find(p => p.k === k), behind = (D, k) => D.parts.filter(p => p.need.includes(k)).map(p => p.k);
// يعيد null إن كانت مسموحة، أو معرّف القطعة التي تمنع
const blockOff = (D, out, k) => by(D, k).need.find(n => !out.has(n)) || null;
const blockOn = (D, out, k) => (by(D, k).in || behind(D, k)).find(n => out.has(n)) || null; // in: شرط خاص للعودة، كأن يأتي الشطف بعد فتح الماء
// الترتيب المقترح: ترتيب القائمة في الفك، وعكسه في التركيب
const nextOff = (D, out, set) => (D.parts.find(p => !out.has(p.k) && (!set || set.has(p.k))) || {}).k || null, nextOn = (D, out) => (D.seq ? D.seq.find(k => out.has(k)) : D.parts.filter(p => out.has(p.k)).map(p => p.k).pop()) || null;
// مهمة صيانة: القطع المطلوبة ومعها كل ما يجب أن يخرج قبلها، بترتيب الفك
const job = (D, L) => { const s = new Set(), go = k => { if (s.has(k)) return; s.add(k); by(D, k).need.forEach(go); }; L.forEach(go); return new Set(D.parts.filter(p => s.has(p.k)).map(p => p.k)); };
const why = (D, k, b, mode, out) => { if (mode === 'off' && D.first && out && !out.has(D.first[0])) return D.first[1]; const p = by(D, k), q = by(D, b); return mode === 'off' ? (p.why || {})[b] || `${q.act ? 'قبلها' : 'تمنعها'}: ${q.n}. ${q.act ? q.todo + ' أولاً.' : 'أخرجها أولاً.'}` : (p.whyIn || {})[b] || (D.make ? `${q.n} أولاً. هذه الخطوة تأتي بعدها.` : '') || `${q.n}: ${q.act ? 'أعدها إلى وضعها أولاً.' : 'مكانها خلف هذه القطعة، فركّبها أولاً.'}`; };
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const X = { by, behind, blockOff, blockOn, nextOff, nextOn, job, why, mmss }; if (typeof module !== 'undefined') module.exports = X; else root.StripX = X;
})(typeof window !== 'undefined' ? window : globalThis);
