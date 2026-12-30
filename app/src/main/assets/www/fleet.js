// تلخيص الأجهزة للوحة التحكم: شركة، أندرويد، إصدار، أعطال، وبحث. بلا واجهة، ويُختبر في tests/learn.test.js
(function (root) {
'use strict';
const DAY = 864e5, B = [['Apple', 'apple'], ['متصفح', 'web'], ['Xiaomi', 'xiaomi redmi poco blackshark'], ['Samsung', 'samsung'], ['Huawei', 'huawei'], ['Honor', 'honor hihonor'], ['Oppo', 'oppo'], ['Realme', 'realme'], ['Vivo', 'vivo iqoo'], ['OnePlus', 'oneplus'], ['Infinix', 'infinix'], ['Tecno', 'tecno'], ['itel', 'itel'], ['Google', 'google'], ['Motorola', 'motorola moto'], ['Nokia', 'nokia hmd'], ['Lenovo', 'lenovo'], ['Sony', 'sony'], ['LG', 'lge lg'], ['ZTE', 'zte nubia'], ['Asus', 'asus'], ['Nothing', 'nothing'], ['TCL', 'tcl alcatel']];
const first = m => String(m || '').trim().split(/\s+/)[0] || '', brand = m => { const w = first(m).toLowerCase(), b = B.find(x => x[1].split(' ').includes(w)); return b ? b[0] : w ? w[0].toUpperCase() + w.slice(1) : 'غير معروف'; };
const model = m => String(m || '').trim().split(/\s+/).slice(1).join(' ') || String(m || '').trim() || 'غير معروف';
const count = (L, f) => { const o = {}; L.forEach(x => { const k = f(x); o[k] = (o[k] || 0) + 1; }); return Object.entries(o).map(([k, n]) => ({ k, n, p: Math.round(n / L.length * 100) })).sort((a, b) => b.n - a.n || (a.k < b.k ? -1 : 1)); };
const seen = d => d.o || d.ts, active = (D, now) => D.filter(x => now - seen(x) < 30 * DAY); // آخر فتح، أو آخر اتصال للإصدارات القديمة
const sum = (D, X) => ({ n: D.length, brands: count(D, d => brand(d.model)).map(b => ({ ...b, models: count(D.filter(d => brand(d.model) === b.k), d => model(d.model)) })), android: count(D, d => osn(d.a)).sort((a, b) => (parseFloat((b.k.match(/[\d.]+/) || [0])[0]) - parseFloat((a.k.match(/[\d.]+/) || [0])[0])) || 0), ver: count(D, d => d.vn || '؟'),
  crash: count(X, x => brand(x.model)).map(b => { const L = X.filter(x => brand(x.model) === b.k); return { ...b, models: count(L, x => model(x.model)), dev: D.filter(d => brand(d.model) === b.k).length }; }) });
const find = (D, { q = '', only = '', now, rel = 0 }) => { const s = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return D.filter(d => { const t = `${d.nm || ''} ${d.model} ${brand(d.model)} ${d.vn} android ${d.a}`.toLowerCase(); return s.every(w => t.includes(w)) && (only !== 'act' || now - seen(d) < 30 * DAY) && (only !== 'old' || rel > 0 && d.vc < rel); }).sort((a, b) => seen(b) - seen(a)); };
const osn = a => /^iOS /.test(a) ? a : a === 'Web' ? 'متصفح هاتف' : a === 'PC' ? 'حاسوب' : 'أندرويد ' + (a || '؟');
// من بقي: من الأجهزة التي مرّ على تثبيتها n يوماً على الأقل، كم جهازاً فتح التطبيق بعد ذلك اليوم
const stay = (D, n, now) => { const L = D.filter(d => !d.ad && d.f && now - d.f >= n * DAY), k = L.filter(d => seen(d) - d.f >= n * DAY).length; return { n: L.length, k, p: L.length ? Math.round(k / L.length * 100) : 0 }; };
// أصعب الأسئلة: من 5 إجابات فأكثر، حسب نسبة الخطأ. rows: [{k:'o.b12', n}]
const hard = (rows, min = 5) => { const q = {}; rows.forEach(r => { const m = r.k.match(/^([ox])\.(.+)$/); if (!m) return; const x = q[m[2]] = q[m[2]] || { id: m[2], o: 0, x: 0 }; x[m[1]] += r.n; }); return Object.values(q).map(x => ({ ...x, n: x.o + x.x, p: Math.round(x.x / (x.o + x.x) * 100) })).filter(x => x.n >= min).sort((a, b) => b.p - a.p || b.n - a.n); };
const F = { stay, hard, osn, seen, brand, model, active, sum, find }; if (typeof module !== 'undefined') module.exports = F; else root.Fleet = F;
})(this);
