// التقرير بالإنكليزية: يترجم نص التقرير العربي قطعة قطعة من قاموس enw.js. الأرقام # تُعاد بترتيبها، أو {2} لرقم بعينه
// EN.has(أداة) ، EN.t(نص) ، EN.html(صفحة). ما ليس في القاموس يبقى عربياً، والاختبار tests/en.test.js يكشفه
(function (root) {
'use strict';
const AR = /[\u0600-\u06ff]/, MARK = /[\u200e\u200f\u2066-\u2069]/g, NUM = /[-−]?\d+(?:[.,٬]\d+)*(?:×10\^[-−]?\d+)?/g, D = {}, miss = new Set();
const norm = s => s.replace(MARK, '').replace(/[📘📐]\s*/gu, '').replace(/\s+/g, ' ').trim();
// جملة كاملة، ثم جُمل، ثم قطع بين الفواصل والأقواس وإشارات المعادلة
const CUT = [/((?<=[.؟!])\s+)/, /(\s*[:؛،]\s+|\s*:$|\.$)/, /(\s*[()«»\[\]]\s*)/, /(\s+[·+=×÷/−→–|<>≤≥-]\s+|\s*[·×÷=]\s*|،)/];
const PU = s => s.replace(/،/g, ',').replace(/؛/g, ';').replace(/؟/g, '?').replace(/«|»/g, '"');
const one = s => { const q = [], k = s.replace(NUM, x => (q.push(x), '#')), e = D[k]; if (e == null) return null; let i = 0; return e.replace(/\{(\d)\}|#/g, (m, n) => (n ? q[n - 1] : q[i++])); };
const tr = (s, lv = 0) => {
  if (!AR.test(s)) return s; const a = one(s); if (a != null) return a; const f = /^(الاقتراح|قيم|جرّب) ([A-Za-z]*\d\S*)$/.exec(s); if (f) return { 'الاقتراح': 'suggested fit', 'قيم': 'values for', 'جرّب': 'try' }[f[1]] + ' ' + f[2];
  for (let i = lv; i < CUT.length; i++) { const P = s.split(CUT[i]); if (P.filter(Boolean).length > 1) return P.map((p, j) => (j % 2 ? PU(p) : tr(p, p === s ? i + 1 : i))).join(''); }
  const t = s.trim(); if (t !== s) return s.replace(t, () => tr(t, lv)); miss.add(s.replace(NUM, '#')); return s;
};
const t = s => { const c = norm(String(s)); return AR.test(c) ? tr(c).replace(AR.test(c[0]) ? /(^|[.?!]\s+)([a-z])/g : /([.?!]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()) : String(s).replace(/[\u200f\u2067]/g, ''); };
const turn = m => m.replace(/direction="rtl"/, '').replace(/text-anchor="(start|end)"/, (q, x) => `text-anchor="${x === 'start' ? 'end' : 'start'}"`); // نص الرسم العربي يبدأ من اليمين
const html = h => h.replace(/<text[^>]*direction="rtl"[^>]*>/g, turn).replace(/>([^<]+)</g, (m, x) => (AR.test(x) ? '>' + (/^\s/.test(x) ? ' ' : '') + t(x) + (/\s$/.test(x) ? ' ' : '') + '<' : m)).replace(/aria-label="[^"]*"/g, '').replace(/direction:rtl/g, 'direction:ltr').replace(/dir="rtl"/g, 'dir="ltr"');
const T = new Set('drive gear gfind gcut shaft key bearing fits bend tdh ppow npsh popt paff ptest motor cable energy p2h bolt tap weld rod solar sub peco hammer ptank tank flange acload cold acrun units wt sch hard mats pefus beam torsion spindle sling cog vib align grease cyl air vbelt chain cutp hx cam loop ro mmf lsi homero'.split(' '));
const E = { D, T, t, html, miss, AR, has: id => T.has(id) }; if (typeof module !== 'undefined') { module.exports = E; return; }
const dir = document.currentScript.src.replace(/[^/]*$/, ''); let w; E.load = () => w || (w = new Promise((ok, no) => { const s = document.createElement('script'); s.src = dir + 'enw.js'; s.onload = ok; s.onerror = () => { w = null; no(); }; document.head.append(s); })); root.EN = E;
})(typeof window !== 'undefined' ? window : globalThis);
