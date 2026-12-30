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
const F = { osn, seen, brand, model, active, sum, find }; if (typeof module !== 'undefined') module.exports = F; else root.Fleet = F;
})(this);
