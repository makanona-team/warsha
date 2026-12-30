// يلتقط أخطاء الصفحة قبل أن تصل إلى المتصفح، لأنه يخفي سببها ومكانها في الصفحات المحفوظة على الهاتف («Script error.»).
// يُحمّل قبل كل الملفات. لا يبتلع الخطأ: يسجله ثم يرميه كما كان. الاختبار: tests/trap.py
(function () {
'use strict';
const seen = new Set(), map = new WeakMap(), T0 = Date.now(); let known = 0, tap = '', at = '', was = '', since = T0;
const page = () => (location.hash.slice(1) || 'home').slice(0, 40), move = () => { const p = page(); if (p !== at) { was = at; at = p; since = Date.now(); } }; at = page();
const text = e => { const m = e && e.message !== undefined ? `${e.name || 'Error'}: ${e.message}` : 'رُمي: ' + String(e), s = String((e && e.stack) || ''); return (s.startsWith(m.split('\n')[0]) ? s : m + '\n' + s).replace(/(file|https?):\/\/[^\s)]*\/(?=[\w.-]+\.(js|html))/g, ''); };
// أسطر الحالة تبدأ بنقطة، والسيرفر لا يعدّها جزءاً من العطل عند جمع المتشابه
const ctx = () => { const a = (/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1]; return `\n· الصفحة: ${page()}${was ? `، وقبلها: ${was}` : ''}، منذ ${Math.round((Date.now() - since) / 1000)} ث\n· آخر ضغطة: ${tap || 'لا شيء'}\n· التطبيق مفتوح منذ ${Math.round((Date.now() - T0) / 1000)} ث${a ? `، متصفح ${a}` : ''}، شاشة ${innerWidth}×${innerHeight}`; };
// كل خطأ يُرسل مرة واحدة في الفتحة، وعشرة على الأكثر، حتى لا يكتب خطأ متكرر على الهاتف بلا توقف
const send = t => { const k = t.split('\n').slice(0, 2).join('|'); if (seen.has(k) || seen.size >= 10) return; seen.add(k); try { if (window.Native && Native.jsError) Native.jsError(t.slice(0, 4000) + ctx()); } catch (x) {} };
const report = e => { known = 1; setTimeout0(() => { known = 0; }, 0); send(text(e)); };
const setTimeout0 = window.setTimeout.bind(window);
const wrap = f => { if (typeof f !== 'function') return f; let w = map.get(f); if (!w) { w = function () { try { return f.apply(this, arguments); } catch (e) { if (!known) report(e); throw e; } }; map.set(f, w); } return w; };
for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame']) { const o = window[k]; if (o) window[k] = function (f) { const a = [...arguments]; a[0] = wrap(f); return o.apply(window, a); }; }
const P = EventTarget.prototype, add = P.addEventListener, rem = P.removeEventListener;
P.addEventListener = function (t, f, o) { return add.call(this || window, t, wrap(f), o); }; P.removeEventListener = function (t, f, o) { return rem.call(this || window, t, (typeof f === 'function' && map.get(f)) || f, o); };
const back = new WeakMap(); // القراءة تعيد الدالة الأصلية
for (const O of [window, Document.prototype, HTMLElement.prototype, window.SVGElement && SVGElement.prototype, window.FileReader && FileReader.prototype, window.MediaQueryList && MediaQueryList.prototype]) if (O) for (const k of Object.getOwnPropertyNames(O)) {
  if (!/^on[a-z]+$/.test(k) || k === 'onerror') continue; const d = Object.getOwnPropertyDescriptor(O, k); if (!d || !d.set || !d.get || !d.configurable) continue;
  try { Object.defineProperty(O, k, { ...d, get() { const w = d.get.call(this || window); return back.get(w) || w; }, set(f) { const w = wrap(f); if (w !== f) back.set(w, f); d.set.call(this || window, w); } }); } catch (e) {}
}
add.call(window, 'hashchange', move, true);
add.call(document, 'click', e => { const b = e.target && e.target.closest && e.target.closest('button,a,input,select,summary,canvas'); if (!b) return; const D = Object.entries(b.dataset || {})[0]; tap = `${b.tagName.toLowerCase()}${b.id ? '#' + b.id : D ? `[${D[0]}=${String(D[1]).slice(0, 20)}]` : ''}، صفحة ${page()}`; }, true); // اسم الزر فقط، لا ما كتبه المستخدم
// ما لم يُلتقط أعلاه: خطأ أثناء تحميل ملف. قد يبقى بلا تفاصيل
add.call(window, 'error', e => { if (known || !e.message || /ResizeObserver loop/.test(e.message)) return; send(e.error ? text(e.error) : `${e.message} في صفحة ${page()}\n@ ${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}`); });
add.call(window, 'unhandledrejection', e => send('وعد لم يكتمل، ' + text(e.reason)));
window.Trap = { wrap };
})();
