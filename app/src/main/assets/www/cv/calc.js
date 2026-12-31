// ورشة العمران: محرك الحسابات المشترك. بلا أدوات وبلا واجهة. الأدوات في ملفاتها، وتضيف نفسها إلى C.tools
// كل أداة: id, icon, name, desc, lv, code (للإنشائية), fields، و calc(v) تعيد {main, warn, steps, svg} أو ترمي خطأ بالعربية.
// lv إلزامي: 'g' حساب نهائي، 'y' حساب أولي يؤكده المهندس الدارس. code: الكود وسنة طبعته
(function (root) {
'use strict';
const PI = Math.PI, sq = x => x * x, cbrt = Math.cbrt;
const fail = m => { const e = new Error(m); e.user = true; throw e; };
// تنسيق رقم بعدد خانات معنوية مناسب
const fmt = (x, sig = 4) => {
  if (!isFinite(x)) return '∞';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e7) return x.toExponential(2).replace('e+', '×10^');
  const d = Math.max(0, Math.min(6, sig - 1 - Math.floor(Math.log10(a))));
  const s = x.toFixed(a >= 1000 ? 0 : d);
  return s.includes('.') ? s.replace(/\.?0+$/, '') : s;
};
const sgn = (x, d = 0) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace(/\.0+$/, '');

/* ================= رسم ================= */
const T = (x, y, s, o = {}) => `<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${o.a || 'middle'}" class="${o.c || ''}" ${o.r ? `transform="rotate(${o.r} ${x} ${y})"` : ''} ${o.ar ? 'direction="rtl"' : ''}>${s}</text>`;
const Ln = (x1, y1, x2, y2, c = 'l') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${c}"/>`;
const svg = (h, body, label) => `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const arrowV = (x, y0, y1, c) => { const s = Math.sign(y1 - y0); return Ln(x, y0, x, y1 - s * 6, c) + `<path d="M${x - 5} ${y1 - s * 8}L${x + 5} ${y1 - s * 8}L${x} ${y1}Z" class="${c} f"/>`; };
const dimH = (x1, x2, y, s) => Ln(x1, y, x2, y, 'd') + Ln(x1, y - 4, x1, y + 4, 'd') + Ln(x2, y - 4, x2, y + 4, 'd') + T((x1 + x2) / 2, y - 5, s);
/* ================= فحص المدخلات ================= */
const digits = s => String(s).trim().replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٫,،]/g, '.').replace(/−/g, '-');
const num = s => { const q = digits(s); return /^-?(\d+\.?\d*|\.\d+)$/.test(q) ? parseFloat(q) : NaN; };
const check = (f, raw) => { // يعيد [قيمة, خطأ]
  const x = num(raw); if (isNaN(x)) return [0, 'أدخل رقماً'];
  if (f.min != null && (f.ex && x <= f.min || f.minEx && x <= f.min || x < f.min)) return [x, f.ex || f.minEx ? `يجب أن يكون أكبر من ${f.min}` : `أقل قيمة ${f.min}`];
  if (f.int && !Number.isInteger(x)) return [x, 'أدخل عدداً صحيحاً'];
  if (f.max != null && x > f.max) return [x, `أكبر قيمة ${f.max}`]; return [x, null];
};
const defaults = tool => { const v = {}; tool.fields.forEach(f => { v[f.k] = f.t === 'list' ? f.d.map(r => ({ ...r })) : f.t === 'bag' ? [] : f.d; }); return v; };
// وحدات اختيارية بجانب الخانة: القيمة تُحوّل إلى الوحدة الأساسية قبل الفحص والحساب
// كل وحدة تُضاف عند أول أداة تحتاجها
const UK = { q: [['m³/h', 1], ['L/min', .06], ['L/s', 3.6], ['US gpm', .227125], ['برميل/يوم', .0066245]], h: [['m', 1], ['ft', .3048]], p: [['bar', 1], ['psi', .0689476], ['kPa', .01], ['kg/cm²', .980665]] };
const ukOf = f => f.uk || (f.u === 'm³/h' ? 'q' : f.u === 'bar' ? 'p' : f.u === 'm' && /رفع/.test(f.l) ? 'h' : null);
const unitF = (f, raw) => { const k = ukOf(f), u = k && raw[f.k + '~'], q = u && UK[k].find(x => x[0] === u); return q ? q[1] : 1; };
// bag: عناصر أضيفت من الأداة نفسها إلى طلبية واحدة: [{n الاسم، d الأبعاد، V الحجم الصافي}]
const bagOf = L => (Array.isArray(L) ? L : []).filter(x => x && typeof x.n === 'string' && x.V > 0 && isFinite(x.V)).slice(0, 40).map(x => ({ n: x.n, d: String(x.d || ''), V: +x.V }));
const run = (tool, raw) => { // يفحص ثم يحسب
  const v = {}, errs = {}; tool.fields.forEach(f => { if (f.t === 'sel') v[f.k] = raw[f.k]; });
  tool.fields.forEach(f => {
    if (f.t === 'sel') return; if (f.t === 'bag') { v[f.k] = bagOf(raw[f.k]); return; } if (f.t === 'list') { v[f.k] = raw[f.k].map((r, i) => { const o = {}; f.f.forEach(g => { if (g.t === 'sel') { o[g.k] = r[g.k]; return; } if (g.notFirst && !i) { o[g.k] = 0; return; } const [x, e] = check(g, r[g.k]); o[g.k] = x; if (e) errs[`${f.k}.${i}.${g.k}`] = e; }); return o; }); return; }
    if (f.show && !f.show({ ...raw, ...v })) { const q = num(raw[f.k]); v[f.k] = isNaN(q) ? f.d : q; return; }
    const uf = unitF(f, raw), q = num(raw[f.k]); const [x, e] = check(f, uf !== 1 && !isNaN(q) ? String(q * uf) : raw[f.k]); v[f.k] = x; if (e) errs[f.k] = e;
  });
  if (Object.keys(errs).length) return { errs };
  try { const o = tool.calc(v); if (o.raw) o.raw.v = v; return o; } catch (e) { if (e.user) return { error: e.message }; throw e; }
};
// مدخلات الأداة نصاً كما أدخلها المستخدم وبوحدته: [الاسم، القيمة، هل هي نص عربي]
const inputs = (tool, raw) => { const out = [], lab = (g, x) => (g.o.find(o => String(o[0]) === String(x)) || ['', ''])[1];
  tool.fields.forEach(f => { if (f.show && !f.show(raw)) return; if (f.t === 'bag') { bagOf(raw[f.k]).forEach((x, i) => out.push([`عنصر مضاف ${i + 1}`, `${x.n}، \u2066${x.d}\u2069: \u2066${fmt(x.V)} m³\u2069`, true])); return; }
    if (f.t === 'sel') { out.push([f.l, lab(f, raw[f.k]), true]); return; }
    if (f.t === 'list') { raw[f.k].forEach((r, i) => out.push([`${f.add} ${i + 1}`, f.f.filter(g => !(g.notFirst && !i)).map(g => g.t === 'sel' ? lab(g, r[g.k]) : `\u2066${num(r[g.k])}${g.u ? ' ' + g.u : ''}\u2069`).join('، '), true])); return; }
    const k = ukOf(f), q = unitF(f, raw), x = num(raw[f.k]), u = f.u || ''; out.push([f.l, q === 1 ? `${x} ${u}`.trim() : `${x} ${raw[f.k + '~']} = ${fmt(x * q)} ${UK[k][0][0]}`, false]); }); return out; };
const ltr = s => `\u2066${s}\u2069`, pl = (n, few, many) => n % 100 >= 3 && n % 100 <= 10 ? few : many;
const api = { inputs, _h: { ltr, pl, fail, fmt, T, Ln, svg, arrowV, dimH }, tools: [], run, defaults, fmt, num, UK, ukOf, bagOf, LV: { g: 'حساب نهائي', y: 'حساب أولي، يؤكده المهندس الدارس' }, _: {} };
if (typeof module !== 'undefined') module.exports = api; else root.Calc = api;
})(this);
