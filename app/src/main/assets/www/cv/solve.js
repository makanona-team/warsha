// رسم المعادلات بلا إنترنت. الحل مكتوب مع كل سؤال في banknum.js. tests/quiz.test.js يعيد حساب كل سطر
// لغة المعادلة: [بسط|مقام] كسر، √[..] جذر، x_1 دليل سفلي، x^2 أس
(function (root) {
'use strict';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const close = (s, i) => { let d = 0; for (; i < s.length; i++) { if (s[i] === '[') d++; else if (s[i] === ']' && !--d) return i; } return -1; };
let Y = null; // رموز هذا السؤال: تصير أزراراً في المعادلة
const symAt = (s, i) => { if (!Y || /[A-Za-zα-ωΔ°_^]/.test(s[i - 1] || '') || /(\d ?|N·|\/)$/.test(s.slice(0, i))) return null; for (const [k, t] of Y) if (s.startsWith(k, i) && !/[A-Za-zα-ωφΦ·\/²³]/.test(s[i + k.length] || '')) return [k, t]; return null; };
const tex = s => {
  let o = '';
  for (let i = 0; i < s.length;) {
    const y = symAt(s, i); if (y) { const [b, u] = y[0].split('_'); let j = i + y[0].length, x = u || ''; if (!u) { const m = s.slice(j).match(/^_(\w)/); if (m) { x = m[1]; j += m[0].length; } } o += `<button type="button" class="sym" data-sy="${y[1]}">${b}${x ? `<sub>${x}</sub>` : ''}</button>`; i = j; continue; }
    if (s[i] === '√' && s[i + 1] === '[') { const e = close(s, i + 1); o += `<span class="rt"><i>√</i><span>${tex(s.slice(i + 2, e))}</span></span>`; i = e + 1; continue; }
    if (s[i] === '[') { const e = close(s, i), b = s.slice(i + 1, e); let d = 0, k = -1; for (let j = 0; j < b.length; j++) { if (b[j] === '[') d++; else if (b[j] === ']') d--; else if (b[j] === '|' && !d) { k = j; break; } } o += `<span class="fr"><span>${tex(b.slice(0, k))}</span><span>${tex(b.slice(k + 1))}</span></span>`; i = e + 1; continue; }
    const m = s.slice(i).match(/^([_^])(−?\d+|[A-Za-zφΦα]{1,2})/); if (m) { o += m[1] === '_' ? `<sub>${m[2]}</sub>` : `<sup>${m[2]}</sup>`; i += m[0].length; continue; }
    if (s[i] === '\u2066' || s[i] === '\u2069') { i++; continue; } o += esc(s[i++]);
  }
  return o;
};
// تنكسر المعادلة الطويلة عند علامة المساواة إلى سطر ثانٍ، ولا تخرج عن الشاشة. الناتج الأخير بارز
const split = s => { const o = ['']; let d = 0; for (const w of s.split(/( = )/)) { const t = d; for (const c of w) { if (c === '[' || c === '(') d++; else if (c === ']' || c === ')') d--; } if (w === ' = ' && !t) o.push('= '); else o[o.length - 1] += w; } return o; };
const eq = (s, big, y) => { Y = y && y.length ? y.slice().sort((a, b) => b[0].length - a[0].length) : null; const L = split(s); return `<div class="eq" dir="ltr">${L.map((x, i) => `<span class="${big && i === L.length - 1 && L.length > 1 && /\d/.test(x) ? 'res' : ''}">${tex(x)}</span>`).join('')}</div>`; };
// قيمة تعبير رقمي، أو null إن كان فيه رموز. للاختبار
const val = s => { let t = s.replace(/[\u2066\u2069]/g, '').replace(/^= /, '').trim(); const conv = x => { let o = ''; for (let i = 0; i < x.length;) { if (x[i] === '√' && x[i + 1] === '[') { const e = close(x, i + 1); o += `Math.sqrt(${conv(x.slice(i + 2, e))})`; i = e + 1; } else if (x[i] === '[') { const e = close(x, i), b = x.slice(i + 1, e); let d = 0, k = -1; for (let j = 0; j < b.length; j++) { if (b[j] === '[') d++; else if (b[j] === ']') d--; else if (b[j] === '|' && !d) { k = j; break; } } o += `((${conv(b.slice(0, k))})/(${conv(b.slice(k + 1))}))`; i = e + 1; } else o += x[i++]; } return o; };
  t = t.replace(/([\d\])])\s+(?:[a-zA-Z°Ωµ%][^\s×+−=]*(?:\s[A-Z]+)?)$/, '$1').replace(/^(\d+(?:\.\d+)?)°$/, '$1'); t = conv(t).replace(/(sin|cos)\(([\d.]+)°\)/g, 'Math.$1($2*Math.PI/180)').replace(/ln\(/g, 'Math.log(').replace(/π/g, 'Math.PI').replace(/×/g, '*').replace(/−/g, '-').replace(/\^/g, '**'); if (/[a-zA-Zα-ωΑ-Ω]/.test(t.replace(/Math\.(sqrt|sin|cos|log|PI)/g, ''))) return null; try { const v = Function(`return (${t})`)(); return typeof v === 'number' && isFinite(v) ? v : null; } catch (e) { return null; } };
const Solve = { get: q => q.sol || null, tex, eq, split, val, more: {} };
if (typeof module !== 'undefined') module.exports = Solve; else root.Solve = Solve;
})(this);
