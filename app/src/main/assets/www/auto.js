// الحفظ التلقائي: نسخة واحدة على السيرفر لكل هاتف، تعود وحدها بعد حذف التطبيق وإعادة تثبيته.
// المفتاح بصمة مشفّرة يحسبها أندرويد وتبقى نفسها بعد الحذف. الصفحة لا تراها.
(function () {
'use strict';
const HOUR = 36e5, MAX = 8e5;
const { N, store, dialog, toast, esc, on, date, ago, use } = App.ui;
let pend = 0, wcb = null, timer = 0, asked = 0, sent = '', got0 = null, wt = 0;
const state = () => { try { return JSON.parse(N.autoState()) || {}; } catch (e) { return {}; } };
const have = () => !!(N && N.autoPut && on('autosave') && state().can);
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); };
const some = b => !!(b && ((b.quiz && b.quiz.n > 0) || (b.saved || []).length || (b.forms || []).length || Object.keys(b.road || {}).length || (b.prof || {}).name));
const cnt = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n < 11 ? few : many}`;
const go = () => { clearTimeout(timer); const w = wcb; wcb = null; if (w) w(); };

// day: بعد إكمال تحدي اليوم، مرة واحدة في اليوم. غير ذلك مرة كل 20 ساعة، وعند وجود تغيير فقط
const put = day => {
  if (!have() || pend || store.get('abOff', 0)) return false; const b = App.snap(); if (!some(b)) return false;
  let s = JSON.stringify(b); if (s.length > MAX) s = JSON.stringify({ ...b, forms: [] }); if (s.length > MAX) return false;
  const h = hash(s), t = new Date().toDateString(); if (h === store.get('abh', '')) return false; if (Math.abs(Date.now() - store.get('abt', 0)) < 20 * HOUR && !(day && store.get('abd', '') !== t)) return false;
  sent = h; if (day) store.set('abd', t); N.autoPut(s); return true;
};
const saved = ok => { if (ok && sent) { store.set('abh', sent); store.set('abt', Date.now()); } sent = ''; if (location.hash === '#more') App.more(); };

// أول تشغيل بعد التثبيت: هل للهاتف نسخة سابقة؟ شاشة الترحيب تنتظر الجواب 4 ثوانٍ على الأكثر
const boot = w => { if (!have() || state().ok) { w(); return; } pend = 1; wcb = w; timer = setTimeout(go, 4000); look(); };
const look = () => { asked = Date.now(); N.autoGet(); };
// عند كل اتصال بالسيرفر
const tick = () => { if (pend) { if (have() && !got0 && Date.now() - asked > 3e4) look(); } else put(); };
const done = () => { pend = 0; got0 = null; N.autoDone(); };
const got = d => {
  if (!pend) return; if (d === 'net') { go(); return; }
  let b = null; if (d !== 'none') { try { b = JSON.parse(d); } catch (e) { go(); return; } }
  if (!b || !some(b.data)) { done(); go(); put(); return; } got0 = b; clearTimeout(timer); offer();
};
const offer = () => {
  if (!got0) return; clearTimeout(wt); const o = document.getElementById('dlg'), n = document.getElementById('pn');
  if (o && !(o.dataset.wel && !(n && n.value.trim()))) { wt = setTimeout(offer, 1500); return; } // لا نقاطع نافذة مفتوحة، إلا الترحيب قبل الكتابة فيه
  const b = got0.data, q = b.quiz || {}, l = Object.values(b.road || {}).filter(x => x > 1).length, L = [q.p > 0 && `${cnt(q.p, 'نقطة', 'نقطتان', 'نقاط', 'نقطة')} في المسابقة`, (b.rk || {}).on && 'مكانك في الترتيب', l && cnt(l, 'درس مكتمل', 'درسان مكتملان', 'دروس مكتملة', 'درساً مكتملاً'), (b.saved || []).length && cnt(b.saved.length, 'حساب محفوظ', 'حسابان محفوظان', 'حسابات محفوظة', 'حساباً محفوظاً'), (b.forms || []).length && cnt(b.forms.length, 'نموذج استلام', 'نموذجا استلام', 'نماذج استلام', 'نموذج استلام')].filter(Boolean), nm = ((b.prof || {}).name || '').trim();
  dialog(`👋 أهلاً بعودتك${nm ? ' يا ' + esc(nm) : ''}`, `<img class="wic" src="${window.AppIcon}" alt="" width="72" height="72"><p>وجدنا بياناتك السابقة على هذا الهاتف:</p>${L.length ? `<ul class="rp">${L.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="s">آخر حفظ ${date(got0.ts)}. الصور لا تُحفظ في النسخة.</p>`, [['أعد بياناتي', () => { setTimeout(back, 0); }, 'go'], ['ابدأ من جديد', () => { setTimeout(fresh, 0); }]], true);
};
const back = () => { const b = got0.data; wcb = null; App.absorb(b); store.set('wel', 1); done(); use('ab_back'); App.refresh(); toast('عادت بياناتك كما كانت.'); if (window.Play) Play.look(1); };
const fresh = () => dialog('البدء من جديد؟', '<p>تُحذف نسختك السابقة من السيرفر، وتُحذف نقاطك القديمة من الترتيب. لا يمكن التراجع.</p>', [['احذف وابدأ', () => { const r = got0.data.rk; if (r && r.id && r.on && N.rank) N.rank(JSON.stringify({ id: String(r.id), name: '', off: 1 })); N.autoDel(); use('ab_new'); done(); setTimeout(go, 0); }, 'b red'], ['رجوع', () => { setTimeout(offer, 0); }]], true);

/* بطاقة «المزيد» */
const card = () => { const h = have(), off = store.get('abOff', 0), t = store.get('abt', 0); return `<div class="c" id="abc"><h2>☁️ حفظ بياناتك</h2>${h ? `<label class="kv" style="min-height:44px"><span style="color:inherit">الحفظ التلقائي</span><input type="checkbox" id="abx" style="width:24px;height:24px" ${off ? '' : 'checked'}></label><p class="s">${off ? 'متوقف. إن حذفت التطبيق ضاعت نقاطك ودروسك وحساباتك.' : `تُحفظ نقاطك ودروسك وحساباتك مرة في اليوم، بلا الصور. إن حذفت التطبيق وأعدته على هذا الهاتف عادت كلها. ${t ? 'آخر حفظ ' + ago(t) + '.' : 'لم يتم الحفظ بعد.'}`}</p>` : ''}<h2 style="margin-top:12px">📱 ستغيّر هاتفك؟</h2><p class="s">${h ? 'الحفظ التلقائي يخص هذا الهاتف، وينتهي بإعادة ضبط المصنع. ' : ''}احفظ رمزاً واكتبه في الهاتف الجديد. من يملك الرمز يستطيع قراءة نسختك.</p><div class="row"><button class="b" id="bk">احصل على رمز</button><button class="b" id="br">استرجاع برمز</button></div></div>`; };
const wire = () => { const x = document.getElementById('abx'); if (x) x.onchange = () => { if (x.checked) { store.set('abOff', 0); store.set('abh', ''); store.set('abt', 0); if (!put()) App.more(); toast('الحفظ التلقائي يعمل.'); } else { x.checked = true; dialog('إيقاف الحفظ التلقائي؟', '<p>تُحذف نسختك من السيرفر الآن. بياناتك على الهاتف تبقى، لكنها تضيع إن حذفت التطبيق.</p>', [['إيقاف وحذف النسخة', () => { store.set('abOff', 1); store.set('abh', ''); store.set('abt', 0); N.autoDel(); setTimeout(App.more, 0); }, 'b red'], ['إلغاء']]); } }; };
const deleted = ok => { if (ok) { toast('حُذفت نسختك من السيرفر.'); store.set('abdel', 0); } else store.set('abdel', 1); };
// حذف لم يصل إلى السيرفر بسبب انقطاع الإنترنت يُعاد عند الاتصال التالي
const retry = () => { if (store.get('abdel', 0) && have()) { if (store.get('abOff', 0)) N.autoDel(); else store.set('abdel', 0); } };
window.Auto = { boot, got, put, saved, deleted, card, wire, tick: () => { retry(); tick(); }, waiting: () => !!wcb };
})();
