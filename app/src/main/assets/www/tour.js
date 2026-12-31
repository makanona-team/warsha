// الفقاعات التعليمية: أربع جولات قصيرة. تظهر عند كل فتح للتطبيق حتى يضغط المستخدم «لا تظهر لي مرة أخرى» أو يكملها
const Tour = (() => {
'use strict';
const { $, store, on, use, vib } = App.ui;
// كل فقاعة: [العنصر، العنوان، الشرح]. ما لا يوجد في الصفحة يُتخطى
const T = {
  home: [['#q', '🔍 ابحث عن أي شيء', Eng.x('t1', 'اكتب اسم أداة أو قطعة أو عطل، مثل: كابل، مسنن، لا يبرّد.')], Eng.me.train ? ['#qh', '🎯 تدريب', 'أسئلة بلا حد، ومع كل جواب شرح يبيّن لماذا.'] : ['#qh', '🏆 تحدي اليوم', 'خمسة أسئلة كل يوم، ومركزك بين المتسابقين في البطاقة نفسها، والحل خطوة بخطوة.'], ['.lrn', '🎓 جلسة اليوم', 'درس أو درسان ثم تتوقف، ومكانك محفوظ دائماً. وبجانبها قاموس يريك القطعة على الرسم.'], ['a[href="#fix"]', '🩺 عندي ' + Eng.x('fault', 'عطل'), Eng.x('t2', 'اختر ما تراه، وأجب عن أسئلة قصيرة، فتصل إلى السبب الأرجح وطريقة إصلاحه.')], ['a[href="#forms"]', '✅ استلام عمل', Eng.x('t3', 'نماذج فحص جاهزة للمضخات واللحام والخزانات، مع صور وتوقيع ومحضر PDF.')], ['#cts a', '🧰 أقسام الأدوات', 'كل الحاسبات مرتبة حسب نوع العمل. اضغط القسم لترى أدواته.'], ['#tabs', '🧭 الشريط السفلي', '«المحفوظات» فيها حساباتك ومشاريعك، و«المزيد» فيها المظهر والنسخة الاحتياطية.']],
  tool: [['#form', '✍️ أدخل أرقامك', 'غيّر الأرقام هنا، والنتيجة تتغير مباشرة. لا يوجد زر حساب.'], ['#adv', '⚙️ الوضع المتقدم', 'خانات إضافية بقيم معتادة. افتحها فقط إن كانت عندك أرقام أدق.'], ['#r1', '🎯 النتيجة والحكم', 'الأخضر مناسب، والأصفر يحتاج انتباهاً، والأحمر غير مناسب. عند الأحمر قد يظهر زر «أصلحها لي» بحل جاهز.'], ['#r3', '📐 الرسم والشروحات', 'الرسم هنا بنوعيه 2D و3D، وتحته معنى النتيجة وخطوات الحساب.']],
  forms: [['.iq .tri', '✅ افحص كل بند', 'اختر مقبول أو مرفوض أو لا ينطبق. كل ما تكتبه يُحفظ وحده.'], ['.iq .mini', '📷 صورة وملاحظة', 'أضف صورة أو ملاحظة لأي بند، وتظهر كلها في المحضر.'], ['#sn', '✍️ التوقيع والمحضر', 'اختر القرار ثم وقّع بإصبعك، فيُقفل النموذج. بعدها اضغط «محضر PDF».']],
  prj: [['#pl', '📁 ملف المشروع', 'كل حساب أو نموذج تكتب فيه اسم هذا المشروع يجتمع هنا.'], ['.btns .go', '📄 تقرير واحد', 'يجمع حسابات المشروع ونماذجه وتنبيهاته في ملف PDF واحد.']],
};
let cur = null, timer = 0, seen = {}, away = 0;
const all = () => store.get('tour', {}), put = (id, o) => { const s = all(); s[id] = { ...s[id], ...o }; store.set('tour', s); };
const vis = q => [...document.querySelectorAll(q)].find(e => e.getClientRects().length);
const end = () => { clearTimeout(timer); if (!cur) return; cur.el.remove(); removeEventListener('resize', place); cur = null; };
const fixed = e => { for (; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
const place = () => {
  const { t, el } = cur, H = innerHeight, W = document.documentElement.clientWidth, b = el.querySelector('.tb1'), s = el.querySelector('.ts1');
  if (!t.isConnected) { later(); return; } if (!fixed(t)) window.scrollBy(0, t.getBoundingClientRect().top - Math.min(90, H * .12));
  const r = t.getBoundingClientRect(), bh = b.offsetHeight, room = H - bh - 28, y = Math.max(4, r.top - 6), h = Math.max(30, Math.min(r.bottom + 6, H - 4) - y), x = Math.max(4, r.left - 6), w = Math.min(W - 4, r.right + 6) - x;
  const up = y + h + 12 + bh > H - 8 && y - 12 - bh >= 8, hh = up ? h : Math.max(44, Math.min(h, room - y)), top = up ? y - 12 - bh : Math.min(y + hh + 12, H - bh - 8);
  s.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; b.style.top = Math.max(8, top) + 'px'; b.classList.toggle('up', up); b.style.setProperty('--ax', Math.max(24, Math.min(b.offsetWidth - 24, r.left + r.width / 2 - b.getBoundingClientRect().left)) + 'px');
};
const show = () => {
  const { L, n, el } = cur, [i, s] = L[n], last = n === L.length - 1; cur.t = vis(s[0]); if (!cur.t) { next(); return; }
  el.querySelector('.tb1').innerHTML = `<small>${n + 1} من ${L.length}</small><h2 id="tth">${s[1]}</h2><p>${s[2]}</p><div class="row"><button class="go" data-tr="${last ? 'done' : 'next'}">${last ? 'فهمت' : 'التالي'}</button>${last ? '' : '<button class="b" data-tr="later">لاحقاً</button>'}</div><button class="tno" data-tr="never">✅ لا تظهر لي مرة أخرى</button>`;
  put(cur.id, { i }); place(); el.querySelector('.go').focus({ preventScroll: true });
};
const next = () => { if (++cur.n >= cur.L.length) finish('ok'); else show(); };
const finish = how => { const id = cur.id; put(id, { done: 1 }); use(`tour_${id}_${how}`); later(); };
const later = () => { const y = cur.y; end(); window.scrollTo(0, y); }; // يعود المستخدم إلى مكانه
const start = id => {
  const from = (all()[id] || {}).i || 0, L = T[id].map((s, i) => [i, s]).filter(x => vis(x[1][0])), k = L.findIndex(x => x[0] >= from); if (!L.length) return; seen[id] = 1;
  const el = document.createElement('div'); el.id = 'tour'; el.innerHTML = '<div class="ts1"></div><div class="tb1" role="dialog" aria-modal="true" aria-labelledby="tth"></div>'; document.body.append(el);
  cur = { id, L, y: window.scrollY, n: Math.max(0, k), el, t: null }; addEventListener('resize', place);
  el.onclick = e => { const b = e.target.closest('[data-tr]'); if (!b || !cur) return; vib(8); ({ next, later, done: () => finish('ok'), never: () => finish('no') })[b.dataset.tr](); };
  el.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); el.addEventListener('wheel', e => e.preventDefault(), { passive: false }); show();
};
// تنتظر حتى تُغلق أي نافذة، ولا تقاطع من بدأ الكتابة
const check = h => {
  end(); const id = h === 'home' ? 'home' : h.startsWith('t-') && $('form') ? 'tool' : h.startsWith('fm-') ? 'forms' : /^p-/.test(h) ? 'prj' : ''; if (!id) return;
  const go = () => { if (!on('tour') || seen[id] || (all()[id] || {}).done) return; if ($('dlg') || /INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName) || document.hidden || (window.Auto && Auto.waiting())) { timer = setTimeout(go, 900); return; } start(id); }; timer = setTimeout(go, 600);
};
// فتح التطبيق من جديد بعد نصف ساعة في الخلفية يُعدّ فتحاً جديداً
document.addEventListener('visibilitychange', () => { if (document.hidden) away = Date.now(); else { if (away && Date.now() - away > 18e5) seen = {}; away = 0; } });
return { check, back: () => cur ? (later(), true) : false, reset: () => { seen = {}; store.set('tour', {}); }, defs: T };
})();
window.Tour = Tour;
