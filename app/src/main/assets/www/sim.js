// محاكيا القدمة والميكرومتر: رسم، سحب، تدريب، اختبار
(function (root) {
'use strict';
const L = (x1, y1, x2, y2, c = 'tk') => `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" class="${c}"/>`;
const N = (x, y, s, a = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="tn">${s}</text>`;
const rd = (v, r) => Math.round(v / r) * r, fx = (v, r) => v.toFixed(r === .1 ? 1 : 2);
const VD = { '0.1': [10, .9], '0.05': [20, 1.95], '0.02': [50, .98] };

/* القدمة: r القراءة الظاهرة بالمليمتر */
function vernier(r, res, o) {
  const z = o.zoom, s = 7.1 * z, [n, dv] = VD[res], k = Math.round((r - Math.floor(r + 1e-6)) / res) % n, span = n * dv * s, pan = o.pan * Math.max(0, span - 320), X = m => 20 + (m - r) * s - pan;
  let g = `<rect x="0" y="0" width="360" height="72" class="mt2"/><rect x="${(X(r) - 8 * z).toFixed(1)}" y="72" width="${(span + 20 * z).toFixed(1)}" height="66" class="mt"/>`;
  for (let m = Math.max(0, Math.floor(r - 22 / s * 1 + (pan - 20) / s)); X(m) < 362 && m <= 200; m++) { if (X(m) < -2) continue; const t = m % 10 === 0, h = t ? 30 : m % 5 === 0 ? 23 : 16; g += L(X(m), 72 - h, X(m), 72, o.aid && m === Math.floor(r + 1e-6) ? 'tk hl1' : 'tk'); if (t) g += N(X(m), 34, m); }
  const every = { '0.1': 5, '0.05': 2, '0.02': 5 }[res];
  for (let i = 0; i <= n; i++) { const x = X(r) + i * dv * s, big = i % every === 0; if (x < -2 || x > 362) continue; g += L(x, 72, x, 72 + (big ? 24 : 15), o.aid && i === k ? 'tk hl2' : 'tk'); if (big) g += N(x, 112, res === '0.1' ? i : i / n * 10); }
  return `<svg viewBox="0 0 360 138" aria-label="تدريج القدمة المكبر">${g}</svg>`;
}
function vernierTool(r) { const x = 46, d = Math.min(150, r) * 1.25; return `<svg viewBox="0 0 360 84" aria-hidden="true"><rect x="14" y="20" width="330" height="16" class="mt2"/><path d="M14 12h30v24l-4 42h-9l-17-30z" class="mt"/><path d="M${x + d} 12h52v28h-34l-9 14l-5 24h-4z" class="mt"/>${d > 4 ? `<rect x="${x - 4}" y="48" width="${d + 2}" height="22" rx="2" class="pk"/>` : ''}</svg>`; }

/* الميكرومتر */
function micro(r, o) {
  const z = o.zoom, s = 15 * z, R = 64 * z, e = 205, cy = 74, sl = 44 * Math.min(z, 1.35), X = m => e + (m - r) * s;
  const tot = Math.round(r * 100), half = Math.floor(tot / 50), t = tot - half * 50, mm = Math.floor(half / 2), hf = half % 2;
  let g = `<rect x="0" y="${cy - sl}" width="${e}" height="${2 * sl}" class="mt2"/>` + L(0, cy, e, cy);
  for (let i = Math.max(0, Math.ceil((r - 210 / s) * 2)); i <= half && i <= 50; i++) { const m = i / 2, x = X(m); if (i % 2) g += L(x, cy, x, cy + 13, o.aid && hf && i === half ? 'tk hl3' : 'tk'); else { g += L(x, cy, x, cy - (m % 5 ? 13 : 20), o.aid && m === mm ? 'tk hl1' : 'tk'); if (m % 5 === 0) g += N(x, cy - 25, m); } }
  g += `<path d="M${e} ${cy - R}h155v${2 * R}h-155z" class="mt"/>` + L(e, cy - R, e, cy + R);
  for (let k = -12; k <= 12; k++) { const q = ((t + k) % 50 + 50) % 50, a = k * 7.2 * Math.PI / 180; if (Math.abs(a) > 1.45) continue; const y = cy - R * Math.sin(a); if (y < 3 || y > 145) continue; const b = q % 5 === 0; g += L(e, y, e + (b ? 30 : 18), y, o.aid && k === 0 ? 'tk hl2' : 'tk'); if (b && Math.abs(a) < 1.1) g += N(e + 46, y + 5, q); }
  return `<svg viewBox="0 0 360 148" aria-label="تدريج الميكرومتر المكبر">${g}</svg>`;
}
function microTool(r) { const d = r * 2.6; return `<svg viewBox="0 0 360 84" aria-hidden="true"><path d="M60 8h18v14c0 60 92 60 92 0v-14h18v16c0 78-128 78-128 0z" class="sh" style="fill:var(--blue);stroke:var(--ink);stroke-width:1.2"/><rect x="78" y="11" width="12" height="9" class="mt"/><rect x="${90 + d}" y="11" width="${90 - d}" height="9" class="mt"/>${d > 1 ? `<rect x="90" y="4" width="${d}" height="24" class="pk"/>` : ''}<rect x="188" y="7" width="${40 + d}" height="17" class="mt2"/><path d="M${200 + d} 5l10-4h62v29h-62l-10-4z" class="mt"/><rect x="${272 + d * .5}" y="8" width="20" height="15" rx="2" class="mt2"/></svg>`; }

const SIM = {
  vernier: { id: 'vernier', icon: '📏', name: 'محاكي القدمة', desc: 'تدرّب على قراءة القدمة ذات الورنية', max: 150, lo: 3, hi: 118,
    split: (r, res) => { const w = Math.floor(r + 1e-6); return [[w, 'a1'], [r - w, 'a2']]; },
    how: res => [['المليمترات الصحيحة', 'آخر خط على المسطرة قبل صفر الورنية (الأزرق).'], ['الكسر', `خط الورنية الذي ينطبق تماماً على خط من المسطرة (الأخضر)، مضروباً بـ ${res}.`], ['القراءة', 'اجمع الاثنين. إن كان للأداة خطأ صفري فاطرحه.']] },
  micro: { id: 'micro', icon: '🔩', name: 'محاكي الميكرومتر', desc: 'تدرّب على قراءة الميكرومتر الخارجي 0–25', max: 25, lo: .6, hi: 24.4,
    split: r => { const t = Math.round(r * 100), w = Math.floor(t / 100), h = t % 100 >= 50 ? .5 : 0; return [[w, 'a1'], [h, 'a3'], [t / 100 - w - h, 'a2']]; },
    how: () => [['المليمترات الصحيحة', 'آخر خط ظاهر فوق الخط الأفقي (الأزرق).'], ['نصف المليمتر', 'إن ظهر بعده خط تحت الأفقي (البرتقالي) فأضف 0.50.'], ['الأجزاء', 'خط الأسطوانة الدوارة المقابل للأفقي (الأخضر)، كل خط 0.01.'], ['القراءة', 'اجمع الثلاثة. إن كان للأداة خطأ صفري فاطرحه.']] },
};
const pick = (id, level, res) => { const S = SIM[id]; let v; do { v = rd(S.lo + Math.random() * (S.hi - S.lo), res); if (level === 'easy' && id === 'micro') v = rd(v, .05); } while (v > S.hi); const E = id === 'micro' ? [-.03, -.02, -.01, .01, .02, .03] : [-2, -1, 1, 2].map(k => k * res); return { v: +v.toFixed(2), e: level === 'hard' ? +E[Math.floor(Math.random() * E.length)].toFixed(2) : 0 }; };
// تشخيص الخطأ الشائع حتى يتعلم المستخدم سببه
const diagnose = (id, ans, q, res) => { const d = ans - q.v, n = (a, b) => Math.abs(a - b) < res / 2 + 1e-6; if (n(d, 0)) return null; if (q.e && n(ans, q.v + q.e)) return 'قرأت التدريج صحيحاً، لكنك نسيت طرح الخطأ الصفري.'; if (q.e && n(ans, q.v + 2 * q.e)) return 'جمعت الخطأ الصفري بدل طرحه. القيمة الصحيحة = القراءة − الخطأ.'; if (id === 'micro' && n(Math.abs(d), .5)) return d < 0 ? 'نسيت خط نصف المليمتر الظاهر تحت الأفقي، وقيمته 0.50.' : 'أضفت نصف مليمتر غير ظاهر بعد.'; if (n(Math.abs(d), 1)) return 'الكسر صحيح، لكن المليمترات الصحيحة فيها فرق 1.'; if (Math.abs(d) < 1) return 'المليمترات قريبة، والخطأ في قراءة الأجزاء. دقق أي خط ينطبق.'; return 'راجع التدريج الرئيسي أولاً ثم الأجزاء.'; };
const api = { SIM, vernier, vernierTool, micro, microTool, pick, diagnose, rd, fx };
if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(this);
