// التذكير اليومي. الصفحة تحسب خطة الأيام القادمة كاملة (الموعد والنص)، وأندرويد يعرضها في وقتها بلا إنترنت. تُعاد الخطة مع كل استعمال.
// Remind.plan(حالة) دالة صرفة تُختبر في tests/remind.test.js. الواجهة في RemindUI آخر الملف
(function (root) {
'use strict';
const DAYMS = 864e5, dayOf = t => Math.floor((t + 108e5) / DAYMS), weekOf = d => Math.floor((d - 2) / 7); // يوم المسابقة وأسبوعها بتوقيت دمشق، كما في play.js
const best5 = L => L.filter(v => v > 0).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0), score = (h, w) => best5([...Array(7)].map((_, i) => (h || {})[w * 7 + 2 + i] || 0));
const days = n => n === 1 ? 'يوم' : n === 2 ? 'يومان' : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'أيام' : 'يوماً'}`, qs = n => n === 1 ? 'سؤال واحد' : n === 2 ? 'سؤالان' : `${n} ${n % 100 >= 3 && n % 100 <= 10 ? 'أسئلة' : 'سؤالاً'}`;
/* كل نوع: [العنوان، النص]. لا لوم ولا تخويف، والأرقام كلها من سجل المستخدم نفسه */
const T = {
  streak: s => [[`🔥 سلسلتك ${days(s)}`, `5 أسئلة وتصبح ${s + 1}.`], [s === 2 ? '🔥 يومان متتاليان' : `🔥 ${days(s)} متتالية`, 'تحدي اليوم جاهز ليكملها.'], ['🔥 السلسلة بانتظارك', `وصلت إلى ${days(s)}. أكملها بخمسة أسئلة.`], [`بنيت سلسلة من ${days(s)} 🔥`, 'خمسة أسئلة تكفي لتستمر.'], ['🗓️ تحدي اليوم فُتح', `ومعه يومك رقم ${s + 1} في السلسلة.`], ['🔥 يوم جديد في سلسلتك', `${days(s)} حتى الآن، والتالي على بعد 5 أسئلة.`]],
  half: n => [[`🗓️ بقي لك ${qs(n)}`, 'أكمل تحدي اليوم من حيث توقفت.'], ['تحديك مفتوح ✍️', `بقي ${qs(n)} لتعرف نتيجتك.`], [`${qs(n)} فقط 🏁`, 'وتكتمل نتيجة اليوم.'], ['🗓️ نصف الطريق وراءك', `أكمل ما بقي من التحدي: ${qs(n)}.`]].slice(0, n <= 2 ? 4 : 3),
  beat: n => [[`📈 ${n} نقطة فقط`, 'وتتجاوز نتيجة أسبوعك الماضي.'], ['📈 أنت قريب من رقمك السابق', `ينقصك ${n} نقطة لتتجاوز الأسبوع الماضي.`], ['نافس نفسك 💪', `${n} نقطة تفصلك عن نتيجة الأسبوع الماضي.`], ['📈 أسبوع أفضل من سابقه', `تحتاج ${n} نقطة، وتحدي اليوم فيه 90.`]],
  rev: n => [[`🔁 ${qs(n)} للمراجعة`, 'أخطأت فيها سابقاً، واليوم موعدها.'], ['🔁 راجعها وهي قريبة', `${qs(n)} جاهزة للمراجعة اليوم.`], ['دقيقتان للتثبيت 🧠', `${qs(n)} تعود إليك لتتأكد أنك حفظتها.`], ['🔁 هل تعرف الجواب الآن؟', `${qs(n)} أخطأت فيها من قبل.`], ['🧠 المراجعة تثبّت المعلومة', `عندك ${qs(n)} اليوم.`]],
  road: t => [['🎓 درسك التالي', `${t}، في دقيقتين.`], ['🎓 تابع من حيث وصلت', `التالي: ${t}.`], [`📖 ${t}`, 'رسم وفكرة ومثال ثم سؤالان.'], ['🎓 درس قصير اليوم؟', `${t} بانتظارك.`], ['خطوة في مسارك 🎓', `الدرس التالي: ${t}.`], ['☕ مع القهوة', `درس دقيقتين: ${t}.`]],
  curio: q => [['🤔 هل تعرف الجواب؟', q], ['❓ سؤال من الموقع', q], ['🧐 اختبر نفسك', q], ['💡 سؤال سريع', q], ['🔧 ماذا تقول؟', q]],
  day: () => [['🗓️ تحدي اليوم جاهز', '5 أسئلة من السهل إلى المتقدم.'], ['🏆 90 نقطة اليوم', 'كم ستجمع منها؟'], ['5 أسئلة، 3 دقائق ⏱️', 'تحدي اليوم للمهندسين بانتظارك.'], ['🗓️ أسئلة لم ترها من قبل', 'تحدي اليوم مختلف عن كل ما سبق.'], ['⚙️ استراحة هندسية', 'خمسة أسئلة قصيرة وحلولها خطوة بخطوة.'], ['🎯 العلامة الكاملة؟', 'خمس إجابات صحيحة تعطيك 90 نقطة.'], ['🏗️ من المضخات إلى اللحام', 'أسئلة اليوم من أقسام مختلفة.'], ['🧠 تمرين اليوم', 'رسم ومسألة وسؤال من الموقع.']],
  sat: () => [['🏁 بدأ أسبوع جديد', 'الجميع من الصفر. ابدأ بأول 90 نقطة.'], ['📅 سبت جديد، سباق جديد', 'أفضل 5 أيام من الأسبوع هي التي تُحسب.'], ['🏁 صفحة جديدة', 'نقاط الأسبوع تبدأ من تحدي اليوم.'], ['🚀 انطلاقة الأسبوع', 'من يبدأ السبت يملك أياماً أكثر للاختيار.']],
  fri: () => [['⏳ آخر يوم في الأسبوع', 'تحدي اليوم قد يرفع مجموعك.'], ['📅 الجمعة، ختام الأسبوع', 'فرصة أخيرة لتحسين نقاطك.'], ['🏁 ختام الأسبوع اليوم', '5 أسئلة قبل أن يبدأ أسبوع جديد.'], ['⏳ قبل أن يُغلق الأسبوع', 'أضف يوماً جيداً إلى نتيجتك.']],
  back: () => [['👷 ورشتك كما تركتها', 'حساباتك ونقاطك محفوظة، ومعها أسئلة جديدة.'], ['🗓️ تحدٍّ قصير اليوم؟', 'خمسة أسئلة لم ترها من قبل.'], ['🔧 سؤال واحد يكفي للعودة', 'جرّب تحدي اليوم.'], ['🏁 ابدأ من جديد', 'كل أسبوع يبدأ من الصفر للجميع.'], ['📚 عندك أسئلة لم ترها', 'الأرشيف فيه المئات بانتظارك.'], ['⚙️ دقيقتان للهندسة', 'درس قصير أو خمسة أسئلة.']],
};
const PAGE = { streak: 'qz-day', half: 'qz-day', beat: 'qz-day', day: 'qz-day', sat: 'qz-day', fri: 'qz-day', back: 'quiz', rev: 'l-rev', road: 'road' };
// كل يوم أول 4 أيام، ثم كل 3 أيام، ثم أسبوعياً، ثم توقف بعد شهر من آخر فتح
const GAPS = [0, 1, 2, 3, 6, 9, 12, 19, 26];
/* s: {now, h, m, k:{quiz,learn}, quiz: سجل المسابقة، due: يوم => عدد أسئلة المراجعة، tr: اختصاص تدريب بلا تحدٍّ يومي، next: عنوان الدرس التالي، curio: [[id، نص]]} */
const plan = s => {
  const Z = s.quiz || {}, out = [], q = s.k.quiz !== false, l = s.k.learn !== false, ch = q && !s.tr, base = new Date(s.now); let cur = 0; if (!q && !l) return out;
  GAPS.forEach((g, i) => {
    const at = new Date(base.getFullYear(), base.getMonth(), base.getDate() + g, s.h, s.m).getTime(); if (at <= s.now + 6e4) return;
    const D = dayOf(at), W = weekOf(D), wd = (D - 2) % 7, last = Z.lastc || 0, part = Z.ch && Z.ch.n === D && Z.ch.a.length && Z.ch.a.length < 5 ? 5 - Z.ch.a.length : 0; if (last >= D) return; // أكمل تحدي ذلك اليوم
    const now7 = score(Z.hist, W), old7 = score(Z.hist, W - 1), need = old7 - now7 + 10, due = l && s.due ? s.due(D) : 0, C = []; let e;
    if (ch && part) e = ['half', part];
    else if (ch && last === D - 1 && Z.str >= 2) e = ['streak', Z.str];
    else if (g > 3) { C.push(...(q ? [['back']] : []), ...(q && s.curio.length ? [['curio']] : []), ...(l && s.next ? [['road', s.next]] : [])); e = C[(i - 4) % C.length]; }
    else if (ch && wd === 0) e = ['sat'];
    else if (ch && wd === 6 && now7 > 0 && now7 < 450) e = ['fri'];
    else if (ch && old7 && need > 0 && need <= 90 && now7 > 0) e = ['beat', need];
    else { if (due) C.push(['rev', due]); if (ch) C.push(['day']); if (q && s.curio.length) C.push(['curio']); if (l && s.next) C.push(['road', s.next]); e = C[D % C.length]; }
    if (!e) return; let cid = ''; if (e[0] === 'curio') { const c = s.curio[(D + cur++) % s.curio.length]; cid = c[0]; e = ['curio', c[1]]; }
    const L = T[e[0]](e[1]), v = L[(D + i) % L.length]; out.push({ at, k: e[0], t: v[0], b: v[1], p: cid ? 'qz-one-' + cid : PAGE[e[0]] });
  }); return out;
};
// أسماء الشركات التي توقف التطبيقات، وخطواتها إن لم تُفتح الصفحة وحدها
const MK = [[/xiaomi|redmi|poco/i, 'شاومي', 'الأمان ← الأذونات ← التشغيل التلقائي ← فعّل «ورشة المهندس». ثم معلومات التطبيق ← موفّر البطارية ← بلا قيود.'], [/huawei|honor/i, 'هواوي وهونر', 'الإعدادات ← البطارية ← تشغيل التطبيقات ← «ورشة المهندس» ← إدارة يدوية، وفعّل الخيارات الثلاثة.'], [/oppo|realme|oneplus/i, 'أوبو وريلمي', 'الإعدادات ← البطارية ← «ورشة المهندس» ← اسمح بالتشغيل التلقائي وبالعمل في الخلفية.'], [/vivo|iqoo/i, 'فيفو', 'مدير الهاتف ← الأذونات ← التشغيل التلقائي ← فعّل «ورشة المهندس».'], [/samsung/i, 'سامسونغ', 'الإعدادات ← البطارية ← حدود استخدام الخلفية ← تأكد أن «ورشة المهندس» ليس ضمن التطبيقات النائمة.'], [/tecno|infinix|itel/i, 'تكنو وإنفينكس', 'مدير الهاتف ← التشغيل التلقائي ← فعّل «ورشة المهندس».']];
const maker = m => MK.find(x => x[0].test(m || '')) || null;
const X = { plan, dayOf, T, maker, GAPS }; if (typeof module !== 'undefined') module.exports = X; else root.Remind = X;
})(this);

if (typeof App !== 'undefined') window.RemindUI = (() => {
'use strict';
const { $, N, esc, store, view, dialog, toast, use, head, on } = App.ui, ok = () => !!(N && N.plan) && on('remind');
const rem = () => ({ on: 0, h: 20, m: 0, k: {}, ...store.get('rem', {}) }), put = o => { store.set('rem', { ...rem(), ...o }); push(); };
// يرسل الخطة إلى أندرويد. نستعمل بيانات المسابقة والمراجعة والمسار كما هي الآن
const build = () => { const R = rem(), z = store.get('quiz', {}), rv = store.get('rev', {}), dl = Quiz.day() - Remind.dayOf(Date.now()), k = store.get('rk', {}); return { on: R.on && on('remind') ? 1 : 0, items: R.on && on('remind') ? Remind.plan({ now: Date.now(), h: R.h, m: R.m, k: { quiz: R.k.quiz !== false && on('quiz'), learn: R.k.learn !== false && on('road') }, quiz: z, tr: !!Eng.me.train, due: D => Learn.cap(Road.rev.due(rv, D + dl).length), next: Learn.nextTitle(), curio: (L => window.Fy ? Fy.sortQ(L).slice(0, 12) : L.slice(0, 12))(Quiz.curio(z.seen || {}, App.qoff(), 36, Remind.dayOf(Date.now()))) }) : [], rk: R.on && R.k.rank !== false && on('rank') && k.on ? { id: k.id, name: k.name, ...(Eng.id === 'me' ? {} : { e: Eng.id }) } : null }; };
let last = '', tm = 0; const push = () => { if (!N || !N.plan || Eng.id !== store.get('eng0', 'me')) return; try { const s = JSON.stringify(build()); if (s === last) return; last = s; N.plan(s); } catch (e) { if (N.jsError) N.jsError('remind ' + e.message); } }, soon = () => { clearTimeout(tm); tm = setTimeout(push, 400); };
document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
const st = () => { try { return JSON.parse(N.remind() || '{}'); } catch (e) { return {}; } }; // {perm, model, missed, auto}
const hm = R => `${(R.h + 11) % 12 + 1}:${String(R.m).padStart(2, '0')} ${R.h < 12 ? 'صباحاً' : 'مساءً'}`;
/* ---------- صفحة التذكير ---------- */
const page = () => {
  if (!ok()) { view.innerHTML = head('🔔 التذكير اليومي', '#more') + `<div class="c"><p>${N ? 'التذكير متوقف مؤقتاً.' : 'يعمل داخل تطبيق أندرويد.'}</p></div>`; return; }
  const R = rem(), S = st(), no = N.notifOk(), ba = N.batteryOk(), mk = Remind.maker(S.model), old = App.cfgAt() && Date.now() - App.cfgAt() > 2 * 864e5, row = (g, t, s, b) => `<div class="rmr"><span>${g ? '✅' : '⬜'}</span><div><b>${t}</b><small class="s">${s}</small></div>${b}</div>`, tg = (k, t, s) => `<label class="rmr"><span>${{ quiz: '🗓️', learn: '🎓', rank: '🥇' }[k]}</span><div><b>${t}</b><small class="s">${s}</small></div><input type="checkbox" data-rk="${k}" ${R.k[k] !== false ? 'checked' : ''}></label>`;
  view.innerHTML = head('🔔 التذكير اليومي', '#more') + `<div class="c"><label class="rmr" style="border:0;padding-top:0"><div><b>ذكّرني كل يوم</b><small class="s">إشعار واحد يومياً على الأكثر، ولا يصل إن أكملت تحدي اليوم.</small></div><input type="checkbox" id="rmo" ${R.on ? 'checked' : ''}></label>${R.on ? `<label class="f" style="margin-top:6px"><span>في أي ساعة؟</span><input type="time" id="rmt" value="${String(R.h).padStart(2, '0')}:${String(R.m).padStart(2, '0')}"></label>` : ''}</div>
    ${R.on ? `<div class="c"><h2>بماذا نذكّرك؟</h2>${tg('quiz', 'المسابقة', 'تحدي اليوم وسلسلتك وأسئلة سريعة')}${tg('learn', 'التعلم', 'درسك التالي وما حان وقت مراجعته')}${tg('rank', 'نتيجة الأسبوع', 'مركزك بعد انتهاء الأسبوع، إن كنت مشتركاً في الترتيب')}</div>` : ''}
    <div class="c" id="rmd"><h2>🔋 حتى تصل الإشعارات</h2><p class="s">تشمل إعلانات التطبيق وتحديثاته أيضاً. هذه الخطوات لا تستهلك البطارية: الهاتف يوقظ التطبيق لحظة ثم ينام.</p>${old ? '<p class="v warn">⚠️ لم يتصل التطبيق بالسيرفر منذ أكثر من يومين. قد يكون الهاتف يوقفه في الخلفية، أو لا يوجد إنترنت.</p>' : ''}
    ${row(no, 'السماح بالإشعارات', no ? 'مفعّل' : 'بدونه لا يصل شيء', no ? '' : '<button class="b" id="rm1">السماح</button>')}${row(ba, 'الاستثناء من توفير البطارية', ba ? 'مفعّل' : 'حتى لا يؤخر الهاتف الموعد', ba ? '' : '<button class="b" id="rm2">تفعيل</button>')}${mk ? row(store.get('rauto', 0), `التشغيل التلقائي في ${mk[1]}`, 'هذه الهواتف توقف التطبيقات بعد إغلاقها', '<button class="b" id="rm3">فتح</button>') : ''}
    <button class="go alt" id="rm4">🔔 جرّب الآن: إشعار بعد 10 ثوانٍ</button></div><p class="s">إذا أوقفت التطبيق بـ«إيقاف إجباري» فلن يصلك شيء حتى تفتحه مرة. هذا من نظام أندرويد.</p>`;
  const c = (i, f) => { const e = $(i); if (e) e.onclick = f; }; $('rmo').onchange = e => { put({ on: e.target.checked ? 1 : 0, asked: 1 }); use(e.target.checked ? 'rem_on' : 'rem_off'); if (e.target.checked && !N.notifOk()) N.askPerm(); page(); };
  if ($('rmt')) $('rmt').onchange = e => { const [h, m] = e.target.value.split(':').map(Number); if (!(h >= 0)) return; put({ h, m }); toast(`سنذكّرك ${hm({ h, m })}.`); }; view.querySelectorAll('[data-rk]').forEach(i => { i.onchange = () => put({ k: { ...rem().k, [i.dataset.rk]: i.checked } }); });
  c('rm1', () => N.askPerm()); c('rm2', () => N.askBattery()); c('rm3', steps); c('rm4', () => { if (!N.notifOk()) { toast('اسمح بالإشعارات أولاً.'); N.askPerm(); return; } N.remindTest(); toast('اخرج إلى الشاشة الرئيسية وانتظر 10 ثوانٍ.'); });
};
const steps = () => { const m = Remind.maker(st().model); if (!m) return; dialog(`🔋 ${m[1]}`, `<p>${m[2]}</p><p class="s">قد تختلف الأسماء قليلاً بين الهواتف.</p>`, [['فتح الصفحة', () => { store.set('rauto', 1); N.autostart(); }, 'go'], ['فعلتها', () => { store.set('rauto', 1); if (location.hash === '#remind') page(); }], ['إغلاق']]); };
/* ---------- السؤال بعد أول تحدٍّ، أو في اليوم الثاني من الاستعمال ---------- */
const need = () => ok() && !rem().on && !rem().asked && Date.now() - store.get('rlater', 0) > 7 * 864e5;
const yes = () => { put({ on: 1, asked: 1 }); use('rem_on'); if (!N.notifOk()) N.askPerm(); location.hash = 'remind'; toast(`سنذكّرك كل يوم ${hm(rem())}. أكمل الخطوات حتى تصل.`); };
const card = () => need() ? '<div class="c" id="rmc"><h2>🔔 هل نذكّرك غداً؟</h2><p>إشعار واحد في المساء حتى لا تفوتك السلسلة. تغيّر الوقت أو توقفه متى شئت.</p><div class="row"><button class="go" id="rmy">نعم، ذكّرني</button><button class="b" id="rmn">لاحقاً</button></div></div>' : '';
const line = () => { const f = store.get('d1', 0); return f && need() && Date.now() - f > 20 * 36e5 ? '<div class="nc1" id="rmc"><button id="rmy">🔔 <b>فعّل التذكير اليومي</b> بتحدي المهندسين</button><button id="rmn">لاحقاً</button></div>' : ''; };
document.addEventListener('click', e => { if (e.target.closest('#rmy')) yes(); else if (e.target.closest('#rmn')) { store.set('rlater', Date.now()); const c = $('rmc'); if (c) c.remove(); } });
/* ---------- عند فتح التطبيق: الإحصاء، وكشف موعد فات ولم يصل ---------- */
const start = () => { if (!store.get('d1', 0)) store.set('d1', Date.now()); if (!N || !N.remind) return; const S = st(), u = S.shown || {}; if (Object.keys(u).length) { const x = store.get('use', {}); Object.entries(u).forEach(([k, n]) => { x['ns_' + k] = (x['ns_' + k] || 0) + n; }); store.set('use', x); try { N.usage(JSON.stringify(x)); } catch (e) {} } if (N.remindSeen) N.remindSeen(); soon(); if (rem().on && S.missed && (!N.batteryOk() || !N.notifOk() || Remind.maker(S.model)) && Date.now() - store.get('rmiss', 0) > 7 * 864e5 && !$('dlg')) { store.set('rmiss', Date.now()); dialog('🔔 لم يصلك تذكيرنا', '<p>فات موعد التذكير ولم يعرضه الهاتف. غالباً يوقف التطبيق لتوفير البطارية.</p>', [['أصلح المشكلة', () => { location.hash = 'remind'; }, 'go'], ['لاحقاً']]); } };
const tap = k => { if (/^[a-z]{2,8}$/.test(k || '')) use('nt_' + k); };
return { page, card, line, start, soon, push, tap, build, rem, hm };
})();
