/* حساب المستخدم. يدخل بحساب غوغل، أو ببوت تلغرام الذي يوثّق رقمه، أو برمز من الأدمن. متى يُطلب: من لوحة التحكم (gate).
   المفتاح يحفظه أندرويد ولا تراه الصفحة. هنا نسخة للعرض فقط: store.acc {id,nm,lv,ln,ph,ok,ex,ban,dv,old} */
(function () {
'use strict';
const { N, store, dialog, toast, esc, on, ago, use, view, head, $, hears } = App.ui, TTL = 6e5, LVI = { u: '👤', f: '🌟', r: '🔎', p: '💎', c: '🏢' };
let timer = 0, busy = '', cfg = {}, tgOn = null, why = '';
const me = () => store.get('acc', null), pend = () => { const p = store.get('acp', null); return p && Date.now() - p.t < TTL ? p : null; };
const has = () => !!(N && N.acc) && (on('acc') || !!me()), here = () => location.hash === '#acct';
const ask = (o) => { if (o.a !== 'poll') busy = o.a; N.acc(JSON.stringify({ ...o, nm: ((store.get('prof', {}).name) || '').slice(0, 40) })); };
const ways = c => (c.tg ? 't' : '') + (c.gg ? 'g' : '');
const num = d => App.ui.dateY(d);

// الإعدادات فيها صلاحيات الحساب مدموجة. إن انتهت مدتها والهاتف بلا إنترنت، يعود كل مفتاح إلى أصله
const cut = c => { cfg = c || {}; const a = cfg.acc; if (!a || a.gone || !a.ex || a.ex > Date.now() || !a.old || !cfg.switches) return c; return { ...c, switches: { ...c.switches, ...a.old }, acc: { ...a, lv: 'u', ln: 'مستخدم', ex: 0 } }; };
const sync = c => { const a = c.acc; if (!a) { if (here() && tgOn !== ways(c) && !me() && !pend()) page(); return; } if (a.gone) { if (me()) { store.set('acc', null); toast('خرج هذا الجهاز من حسابك. بياناتك على الهاتف كما هي.'); } } else { const { old, ...v } = a, b = me(); store.set('acc', v); if (b && b.lv !== v.lv && v.lv !== 'u') toast(`صار مستوى حسابك: ${v.ln}.`); } if (here()) page(); };

const stop = () => { clearInterval(timer); timer = 0; }, tick = () => { const p = pend(); if (!p) { stop(); if (store.get('acp', null)) { store.set('acp', null); if (here()) page(); } return; } if (!document.hidden) ask({ a: 'poll', n: p.n }); };
const watch = () => { stop(); if (pend()) timer = setInterval(tick, 3000); };
const benefits = `<ul class="rp"><li>${N && N.autoPut ? 'تقدّمك المحفوظ ينتقل معك إن بدّلت هاتفك.' : 'حساب واحد على كل أجهزتك.'}</li><li>حسابك موثّق، فلا يدخل أحد باسمك.</li><li>نفتح لك أقساماً وخصائص حسب مستوى حسابك.</li></ul>`;
const back1 = '<p class="s">يصل إلى السيرفر اسمك، ومعه إيميلك إن دخلت بغوغل، أو رقم هاتفك إن دخلت بتلغرام. لا يراها بقية المستخدمين. تحذفها متى شئت من هنا. <a href="#privacy">التفاصيل</a></p>';
const page = () => {
  const a = me(), p = pend(), H = head('👤 حسابي', '#more');
  if (!has()) { view.innerHTML = H + '<div class="c"><p>الحسابات متوقفة مؤقتاً. التطبيق يعمل كاملاً بلا حساب.</p></div>'; return; }
  if (a && !p) {
    view.innerHTML = H + `<div class="c" id="acm"><h2>${LVI[a.lv] || '👤'} ${esc(a.nm || 'حسابك')}</h2>${a.ban ? '<p class="v bad">حسابك موقوف. الأدوات والدروس تعمل، والترتيب والمراسلة متوقفان.</p>' : ''}<div class="kv"><span>رقم الحساب</span><b>${esc(a.id)}</b></div><div class="kv"><span>المستوى</span><b style="direction:rtl">${esc(a.ln)}</b></div>${a.ph ? `<div class="kv"><span>الهاتف</span><b style="direction:rtl"><bdi dir="ltr">${esc(a.ph)}</bdi> ✅ موثّق</b></div>` : ''}${a.em ? `<div class="kv"><span>غوغل</span><b style="direction:rtl"><bdi dir="ltr">${esc(a.em)}</bdi> ✅</b></div>` : ''}${a.ex ? `<div class="kv"><span>صلاحياتك حتى</span><b style="direction:rtl">${num(a.ex)}</b></div>` : ''}${a.f ? `<div class="kv"><span>أُنشئ</span><b style="direction:rtl">${num(a.f)}</b></div>` : ''}${(!a.ph && cfg.tg) || (!a.em && cfg.gg) ? `<p class="s" style="margin-top:10px">أضف طريقة ثانية، فلا تفقد حسابك إن ضاعت الأولى:</p>${!a.ph && cfg.tg ? btn('t', '✈️ وثّق رقمك بتلغرام', 1) : ''}${!a.em && cfg.gg ? btn('g', 'اربط حساب غوغل', 1) : ''}` : ''}</div>
    <div class="c"><h2>📱 أجهزتك</h2><p class="s">حتى 3 أجهزة. عند الدخول من رابع يخرج الأقدم استعمالاً.</p>${(a.dv || []).map(d => `<div class="kv" style="align-items:center"><span style="color:inherit"><bdi>${esc(d.m || 'جهاز')}</bdi>${d.me ? ' <b>(هذا)</b>' : ''}<br><small class="s">${d.me ? 'الآن' : 'آخر استعمال ' + ago(d.t)}</small></span>${d.me ? '' : `<button class="b" data-xo="${d.i}">أخرجه</button>`}</div>`).join('')}</div>
    <button class="b w" id="aco">خروج من هذا الجهاز</button><button class="b w red" id="acd" style="margin-top:8px">احذف حسابي نهائياً</button>`;
    wireIn(); view.querySelectorAll('[data-xo]').forEach(b => { b.onclick = () => { b.disabled = true; ask({ a: 'out', i: +b.dataset.xo }); }; });
    $('aco').onclick = () => dialog('الخروج من الحساب؟', '<p>بياناتك على هذا الهاتف تبقى كما هي، وتعود إلى الحساب متى شئت.</p>', [['خروج', () => ask({ a: 'out' }), 'go'], ['إلغاء']]);
    $('acd').onclick = () => dialog('حذف الحساب نهائياً؟', '<p>يُحذف اسمك ورقمك وصلاحياتك من السيرفر، وتخرج كل أجهزتك. ما على هاتفك يبقى. لا يمكن التراجع.</p>', [['احذف حسابي', () => ask({ a: 'del' }), 'b red'], ['إلغاء']]); return;
  }
  if (p) {
    view.innerHTML = H + `<div class="c" id="acw" style="text-align:center">${p.v === 'g' ? `<h2>بانتظار غوغل…</h2><p>افتح الصفحة، وتأكد أن الرمز فيها هو:</p><div class="acn">${esc(p.c)}</div><p>ثم اختر حسابك، وارجع إلى هنا.</p><button class="go" id="acg">افتح صفحة غوغل</button>` : `<h2>بانتظار تلغرام…</h2><p>في البوت اضغط <b>«ابدأ»</b>، وتأكد أن الرمز هناك هو:</p><div class="acn">${esc(p.c)}</div><p>ثم اضغط <b>«مشاركة رقمي والدخول»</b>، وارجع إلى هنا.</p><button class="go" id="acg">افتح تلغرام</button>`}<button class="b w" id="acx" style="margin-top:8px">إلغاء</button><p class="s" style="margin-top:10px">لا تشارك هذا الرابط مع أحد. الطلب صالح 10 دقائق.</p></div>`;
    $('acg').onclick = () => N.openUrl(p.u); $('acx').onclick = () => { store.set('acp', null); stop(); page(); }; if (!timer) watch(); return;
  }
  tgOn = ways(cfg); view.innerHTML = H + `${why ? `<p class="v info" id="acy">${why}</p>` : ''}<div class="c" id="aci"><h2>ادخل أو أنشئ حسابك</h2><p>${gate() ? 'مجاني، ويأخذ نصف دقيقة. تحتاج الإنترنت هذه المرة فقط.' + (gate().m === 'feat' ? ' والأدوات الحسابية تبقى مفتوحة بلا حساب.' : '') : 'مجاني واختياري. التطبيق يعمل كاملاً بدونه.'}</p>${benefits}${cfg.gg ? btn('g', 'الدخول بحساب غوغل') : ''}${cfg.tg ? btn('t', '✈️ الدخول بتلغرام', cfg.gg) + '<p class="s" style="margin-top:10px">تلغرام يوثّق رقم هاتفك أيضاً: تشاركه بضغطة، فتدخل ويتوثّق معاً.</p>' : ''}${back1}</div>
  <div class="c"><h2>🔑 عندي رمز دخول</h2><label class="f"><span>الرمز من 8 أحرف</span><input id="acc" maxlength="12" autocapitalize="characters" autocomplete="off" spellcheck="false" dir="ltr"></label><button class="b w" id="ack" style="margin-top:10px">دخول بالرمز</button>${N.msg && on('contact') ? '<p class="s" style="margin-top:10px">ليس عندك تلغرام؟ <a href="#msg">راسلنا</a> لنرسل لك رمزاً.</p>' : ''}</div>`;
  wireIn();
  $('ack').onclick = () => { const c = $('acc').value.replace(/[^a-z0-9]/gi, ''); if (c.length !== 8) { toast('الرمز 8 أحرف وأرقام.'); return; } $('ack').disabled = true; ask({ a: 'code', c }); };
};
const btn = (v, t, alt) => `<button class="${alt ? 'b w' : 'go'}" data-in="${v}" style="margin-top:8px" ${busy === 'start' ? 'disabled' : ''}>${busy === 'start' ? 'لحظة…' : t}</button>`;
const wireIn = () => view.querySelectorAll('[data-in]').forEach(b => { b.onclick = () => { use(b.dataset.in === 'g' ? 'acc_gg' : 'acc_tg'); ask({ a: 'start', v: b.dataset.in }); page(); }; });
const entered = r => {
  const { old, ...v } = r.acc; store.set('acc', v); store.set('acp', null); stop(); use('acc_in'); if (v.nm && !store.get('prof', {}).name) App.ui.setName(v.nm); N.refresh(true); App.hi(); const to = store.get('gto', ''), had = r.copy; why = ''; store.set('gto', ''); if (to && to !== location.hash.slice(1)) { use('gate_ok'); location.hash = to; } else if (here()) page(); else location.hash = 'acct';
  if (had) setTimeout(() => dialog('👋 أهلاً بعودتك', `<p>وجدنا نسخة من هاتفك الآخر <b><bdi>${esc(r.copy.m || '')}</bdi></b>، حُفظت ${ago(r.copy.t)}.</p><p>تُضاف نقاطك ودروسك وحساباتك إلى ما على هذا الهاتف، ولا يُحذف شيء.</p>`, [['أضفها إلى هنا', () => { toast('جارٍ الجلب…'); ask({ a: 'pull' }); }, 'go'], ['ليس الآن']]), 300); else toast(to ? 'تم الدخول. أكمل من حيث كنت.' : 'تم الدخول إلى حسابك.');
};
const got = s => {
  let r = {}; try { r = JSON.parse(s); } catch (e) { r = { net: 1 }; } const a = r.a; if (a !== 'poll') busy = '';
  if (r.net) { if (a !== 'poll') { toast('لا يوجد اتصال. تأكد من الإنترنت وأعد المحاولة.'); if (here()) page(); } return; }
  if (a === 'start') { if (r.ok) { store.set('acp', { n: r.n, u: r.u, c: r.c, v: r.v || 't', t: Date.now() }); watch(); if (here()) page(); } else { toast(r.error || 'تعذّر البدء. أعد المحاولة.'); if (here()) page(); } return; }
  if (a === 'poll') { if (r.ok && r.acc) { if (store.get('acp', null)) entered(r); } else if (r.st === 'no' && pend()) { store.set('acp', null); stop(); dialog('لم يكتمل الربط', `<p>${esc(r.er || '')}</p>`, [['حسناً', null, 'go']]); if (here()) page(); } else if (r.st === 'gone' && pend()) { store.set('acp', null); stop(); toast('انتهت مدة الطلب. ابدأ من جديد.'); if (here()) page(); } return; }
  if (a === 'code') { if (r.ok) entered(r); else { toast(r.error || 'الرمز غير صحيح.'); if ($('ack')) $('ack').disabled = false; } return; }
  if (a === 'pull') { if (r.ok && r.data) { App.absorb(r.data); App.refresh(); toast('أُضيفت بياناتك من هاتفك الآخر.'); if (window.Play && Play.look) Play.look(1); } else toast('لم نجد النسخة.'); return; }
  if (r.gone) { store.set('acc', null); N.refresh(true); App.hi(); toast(r.del ? 'حُذف حسابك نهائياً.' : 'خرجت من حسابك.'); if (here()) page(); return; }
  if (r.acc) { const { old, ...v } = r.acc; store.set('acc', v); if (a === 'out') toast('خرج الجهاز.'); if (here()) page(); }
};
/* متى يُطلب الحساب. القرار من لوحة التحكم: feat للمزايا المختارة، late بعد d أيام من أول فتح، all لكل شيء.
   من كان عنده التطبيق قبل التشغيل له أسبوع. الأدوات الحسابية وتشخيص الأعطال والسلامة والقاموس لا تُقفل في feat أبداً */
const DAY = 864e5, WEEK = 7 * DAY, FREE = /^(acct|msg|privacy|terms|more|remind|admin|news)$/;
const NEW = {}; // كل صفحة جديدة بعد 4.4 تحتاج حساباً: {'t-duct': 1}
const born = () => store.get('born', Date.now()), gate = () => { const g = cfg.gate; return g && has() && !me() && ways(cfg) && !(N && N.isAdmin && N.isAdmin()) ? g : null; };
const graceEnd = g => (born() < g.t ? g.t + WEEK : 0);
const NAME = { quiz: 'تحدي اليوم والترتيب', pdf: 'التقارير والمحاضر', strip: 'فكّ وركّب', sim: 'المحاكاة', game: 'لعبة العطل', road: 'بقية الدروس', new: 'هذه الإضافة الجديدة' };
const kind = h => (h === 'qz-day' || h === 'qz-rank' ? 'quiz' : h === 'report' || h === 'order' || /^[fp]r-/.test(h) ? 'pdf' : h.startsWith('fk-') ? 'strip' : /^(sm|wr)-/.test(h) ? 'sim' : h.startsWith('gm-') ? 'game' : /^l-/.test(h) && h !== 'l-day' ? 'road' : '');
const need = h => {
  const g = gate(); if (!g || Date.now() < graceEnd(g)) return ''; h = h || 'home'; if (g.m === 'all' || (g.m === 'late' && Date.now() - born() > g.d * DAY)) return FREE.test(h) ? '' : 'all'; if (g.m !== 'feat') return '';
  const K = g.k || {}; if (NEW[h]) return K.new ? 'new' : ''; const k = kind(h); if (!k || !K[k]) return '';
  if (k === 'road') { const id = h.slice(2), x = typeof Road !== 'undefined' && Road.byId(id); return !x || store.get('road', {})[id] || Road.units.some(u => u.L[0] && u.L[0].id === id) ? '' : k; } // أول درس من كل مسار، وما فتحه سابقاً
  if (/strip|sim|game/.test(k)) { const t = store.get('gtr', {}), p = h.slice(0, 2); if (!t[p]) { store.set('gtr', { ...t, [p]: h }); return ''; } return t[p] === h ? '' : k; } // تجربة واحدة من كل نوع
  return k;
};
// يناديه التنقل قبل فتح أي صفحة. true: الصفحة تحتاج حساباً، وقد أُعيد إلى مكانه
const stopAt = (h, prev) => {
  const k = need(h); if (!k) return false; store.set('gto', h === 'report' || h === 'order' ? prev || '' : h); use('gate_see');
  if (k === 'all') { why = 'لتكمل استعمال التطبيق ادخل بحسابك. نقاطك ودروسك وحساباتك على هاتفك محفوظة كما هي.'; location.replace('#acct'); return true; }
  const to = prev && prev !== h && !need(prev) ? prev : 'home'; if ((location.hash || '#home') !== '#' + to) location.replace('#' + to);
  setTimeout(() => dialog('🔐 ادخل مجاناً لتكمل', `<p><b>${NAME[k]}</b> ${/strip|sim|game/.test(k) ? 'مفتوحة لك كاملة بعد الدخول. جرّبت واحدة، وبقي غيرها.' : 'لأصحاب الحسابات. الحساب مجاني، ويأخذ نصف دقيقة.'}</p><p class="s">بعدها تعود إلى المكان نفسه. الأدوات الحسابية تبقى مفتوحة للجميع.</p>`, [['دخول', () => { use('gate_go'); why = `بعد الدخول تعود إلى: ${NAME[k]}.`; setTimeout(() => { location.hash = 'acct'; }, 0); }, 'go'], ['ليس الآن', () => { store.set('gto', ''); }]]), 120); return true;
};
// سطر في الرئيسية أثناء أسبوع المهلة
const grace = () => { const g = gate(), e = g && graceEnd(g); if (!e || Date.now() >= e || Date.now() - store.get('gl', 0) < 2 * DAY) return ''; return `<div class="nc1" id="gln"><button id="gls">🔐 <b>من ${App.ui.date(e)}</b> ${g.m === 'feat' ? 'يحتاج التحدي والتقارير وبعض الأقسام حساباً مجانياً' : 'يحتاج التطبيق حساباً مجانياً'}. ادخل الآن</button><button id="glx">لاحقاً</button></div>`; };
const row = () => { if (!has()) return ''; const a = me(); return `<div class="c" id="acr"><a class="li" href="#acct"><span class="e">${a ? LVI[a.lv] || '👤' : '👤'}</span><div><b>${a ? esc(a.nm || 'حسابي') : 'حسابي'}</b><span class="s">${a ? `${esc(a.ln)}، رقم الحساب ${esc(a.id)}${a.ok ? '، ✅ رقمك موثّق' : a.em ? '، ✅ بحساب غوغل' : ''}` : N.autoPut ? 'ادخل لينتقل تقدّمك معك إن بدّلت هاتفك. اختياري' : 'ادخل برقمك الموثّق. اختياري'}</span></div></a></div>`; };
document.addEventListener('visibilitychange', () => { if (!document.hidden && pend()) tick(); });

/* سؤال واحد بعد يومين من أول فتح: ما الذي ينقصك؟ يصل مع «راسلنا» */
const want = () => hears() && N && N.msg && on('ask1') && on('contact') && !store.get('a1', 0) && Date.now() - store.get('born', Date.now()) > 2 * 864e5;
const wantCard = () => (want() ? '<div class="c ask" id="a1c"><button class="x" id="a1x" aria-label="إغلاق السؤال">✕</button><b>💬 ما الذي ينقصك في التطبيق؟</b><label class="f" style="margin-top:8px"><textarea id="a1t" maxlength="400" rows="2" dir="rtl" placeholder="أداة، أو موضوع، أو شيء لم يعجبك" aria-label="ما الذي ينقصك؟"></textarea></label><button class="b w" id="a1s" style="margin-top:8px">أرسل</button><p class="s" style="margin-top:6px">جوابك يحدد ما نبنيه أولاً. يصلك الرد في «راسلنا».</p></div>' : '');
const wantWire = () => { if ($('gln')) { $('gls').onclick = () => { location.hash = 'acct'; }; $('glx').onclick = () => { store.set('gl', Date.now()); $('gln').remove(); }; } if (!$('a1c')) return; const end = v => { store.set('a1', v); $('a1c').remove(); }; $('a1x').onclick = () => { use('a1_x'); end(2); }; $('a1s').onclick = () => { const t = $('a1t').value.trim(); if (t.length < 3) { toast('اكتب كلمتين على الأقل.'); return; } use('a1_ok'); App.sendMsg('ما الذي ينقصك؟ ' + t, 1); end(1); }; };
window.Acct = { stopAt, grace, need, NEW, page, got, sync, cut, row, has, chip: () => { const a = me(); return a && has() ? `${LVI[a.lv] || '👤'} ${a.ln}` : ''; }, me, want: wantCard, wantWire, boot: watch };
})();
