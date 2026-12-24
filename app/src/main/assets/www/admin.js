// لوحة التحكم داخل التطبيق. المفتاح محفوظ في أندرويد ولا يصل إلى هذه الصفحة، والطلبات تمر عبر Native.api
const Admin = (() => {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), DAY = 864e5, wait = {};
const dt = t => t ? new Date(t).toLocaleString('ar-SY-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }) : '';
const TABS = [['sum', 'ملخص'], ['rel', 'النشر'], ['ctl', 'تحكم'], ['ann', 'إعلان'], ['err', 'أعطال']];
const EX = { pdf: 'تقارير PDF', v3: 'فتح 3D', exam_vernier: 'اختبار القدمة', exam_micro: 'اختبار الميكرومتر', share: 'مشاركة نتيجة', fix: 'أصلحها لي', cmp: 'مقارنة', order: 'طلب للمورّد', diag: 'تشخيص عطل', formpdf: 'محضر PDF', form_pump: 'نموذج مضخة', form_steel: 'نموذج لحام فولاذ', form_pe: 'نموذج لحام PE', form_hydro: 'نموذج اختبار ضغط', form_tank: 'نموذج خزان', quiz_day: 'أجاب سؤال اليوم', quiz_ok: 'مسابقة: صحيح', quiz_no: 'مسابقة: خطأ', quiz_share: 'مشاركة سؤال', quiz_try: 'من السؤال إلى الأداة', quiz_iv: 'أسئلة المقابلات', tour_home_ok: 'شرح الرئيسية: أكمله', tour_home_no: 'شرح الرئيسية: أوقفه', tour_tool_ok: 'شرح الأداة: أكمله', tour_tool_no: 'شرح الأداة: أوقفه', tour_forms_ok: 'شرح النماذج: أكمله', tour_forms_no: 'شرح النماذج: أوقفه', tour_prj_ok: 'شرح المشروع: أكمله', tour_prj_no: 'شرح المشروع: أوقفه' };
let el = null, S = null, tab = 'sum', seq = 0, busy = false, quiet = false;
const call = (path, body) => new Promise((ok, no) => {
  const id = 'r' + (++seq); wait[id] = r => { let j = {}; try { j = JSON.parse(r.body || '{}'); } catch (e) {} if (r.status >= 200 && r.status < 300) ok(j); else { const e = new Error(r.status === 401 ? 'كلمة السر تغيّرت. ادخل من جديد.' : j.error || (r.status ? 'رفض السيرفر الطلب (' + r.status + ').' : 'لا يوجد اتصال بالسيرفر. تأكد من الإنترنت.')); e.status = r.status; no(e); } };
  setTimeout(() => { if (wait[id]) { delete wait[id]; no(new Error('تأخر رد السيرفر. أعد المحاولة.')); } }, 40000); Native.api(id, path, body ? JSON.stringify(body) : '');
});
const reply = s => { const r = JSON.parse(s), f = wait[r.id]; if (f) { delete wait[r.id]; f(r); } };
const live = () => el && location.hash === '#admin';
const fail = e => { if (!live()) return; if (e.status === 401) { Native.admin(''); App.askAdmin(e.message); } else App.toast(e.message); };
const load = async () => { try { S = await call('state'); if (live()) draw(); } catch (e) { fail(e); if (live() && !S) el.querySelector('#ap').innerHTML = `<div class="c"><p class="v bad">${esc(e.message)}</p><button class="go" data-a="load">إعادة المحاولة</button></div>`; } };
const act = async (path, body, msg) => { if (busy) return false; busy = true; App.toast('جارٍ الحفظ…'); try { await call(path, body); App.toast(msg); await load(); quiet = true; Native.refresh(true); return true; } catch (e) { fail(e); return false; } finally { busy = false; } };
const ask = (t, p, btn, f, red) => App.dialog(t, `<p>${p}</p>`, [[btn, f, red ? 'b red' : 'go'], ['إلغاء']]);

const name = k => EX[k] || App.toolName(k) || k;
const bars = (o, nm) => { const L = Object.entries(o).sort((a, b) => b[1] - a[1]), m = Math.max(1, ...L.map(x => x[1])); return L.map(([k, n]) => `<div class="ab"><span>${esc(nm ? nm(k) : k)}</span><i><u style="width:${100 * n / m}%"></u></i><b>${n}</b></div>`).join('') || '<p class="s">لا بيانات بعد.</p>'; };
const V = {
  sum() {
    const D = S.devices, now = Date.now(), c = f => D.filter(f).length, sum = f => D.reduce((a, x) => { Object.entries(x.use || {}).forEach(([k, n]) => { const q = f(k); if (q) a[q] = (a[q] || 0) + n; }); return a; }, {}), vs = {}; D.forEach(x => { vs[x.vn] = (vs[x.vn] || 0) + 1; });
    const dl = (k, q) => S.downloads.filter(x => !q || x.key === 'dl:' + q).reduce((a, x) => a + (x[k] || 0), 0);
    return `<div class="c"><h2>📊 اليوم</h2><div class="kp">${[['أجهزة مثبّتة', D.length], ['نشطة خلال أسبوع', c(x => now - x.ts < 7 * DAY)], ['نشطة خلال شهر', c(x => now - x.ts < 30 * DAY)], ['جديدة اليوم', c(x => now - x.f < DAY)], ['تنزيلات جديدة', dl('new')], ['تنزيلات تحديث', dl('update')], ['تحت الحد الأدنى', c(x => x.vc < S.config.minVersion)], ['أعطال هذا الأسبوع', S.crashes.filter(x => now - x.ts < 7 * DAY).length], ['أجهزة مروّتة', c(x => x.rt)], ['إعلانات منشورة', S.ann.length]].map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div></div>
    <div class="c"><h2>🧰 استخدام الأدوات</h2>${bars(sum(k => k.startsWith('want_') ? 0 : k), name)}</div><div class="c"><h2>🗳️ ما يطلبه المستخدمون</h2>${bars(sum(k => k.startsWith('want_') ? k.slice(5) : 0), name)}</div>
    <div class="c"><h2>📱 الأجهزة حسب الإصدار</h2>${bars(vs)}<details><summary>قائمة الأجهزة</summary>${D.slice().sort((a, b) => b.ts - a.ts).slice(0, 200).map(x => `<div class="kv"><span>${esc(x.model)}${x.ad ? ' 🛠️' : ''}${x.rt ? ' 🔓' : ''}، أندرويد ${esc(x.a)}</span><b style="direction:rtl;font-weight:400;font-size:13px">${esc(x.vn)}، ${dt(x.ts)}</b></div>`).join('')}</details></div>
    <div class="c"><h2>📈 آخر 14 يوماً</h2><table class="tb"><thead><tr><th>اليوم</th><th>تثبيت جديد</th><th>تنزيلات</th></tr></thead><tbody>${[...Array(14)].map((_, i) => { const q = new Date(now - i * DAY).toISOString().slice(0, 10); return `<tr><td>${q}</td><td>${c(x => x.f && new Date(x.f).toISOString().slice(0, 10) === q)}</td><td>${dl('new', q) + dl('update', q)}</td></tr>`; }).join('')}</tbody></table></div>`;
  },
  rel() {
    const R = S.release, C = S.candidate, nw = C.code > (R.code || 0);
    return `<div class="c"><h2>📦 المنشور للمستخدمين</h2><div class="kp"><div><span>الإصدار</span><b>${esc(R.name || '—')}</b></div><div><span>رقم البناء</span><b>${R.code || 0}</b></div></div></div>
    ${nw ? `<div class="c"><h2>🆕 ${esc(C.name)} ينتظر النشر</h2><p class="s">تراه أنت فقط الآن. جرّبه على هاتفك ثم انشره.</p>${C.dev ? `<details><summary>ما الجديد للمطوّر</summary><p class="s" style="white-space:pre-line">${esc(C.dev)}</p></details>` : ''}<label class="f"><span>ما الجديد، كما يقرؤه المستخدم</span><textarea id="apn" style="height:150px">${esc(C.notes)}</textarea></label><button class="go" data-pub="${C.code}" style="margin-top:10px">نشر ${esc(C.name)} للجميع</button></div>` : '<div class="c"><p>لا يوجد إصدار ينتظر النشر.</p></div>'}
    <div class="c"><h2>🔗 رابط التنزيل الثابت</h2><p class="s">يعطي آخر إصدار منشور دائماً.</p><button class="b w" data-a="link">نسخ الرابط</button></div>
    <div class="c"><h2>🕘 كل الإصدارات</h2><p class="s">اختيار إصدار أقدم يجعله هو المتاح للتنزيل الجديد.</p>${S.history.map(h => `<div class="kv" style="align-items:center"><span>${esc(h.name)}، ${dt(h.ts)}</span>${h.code === R.code ? '<b style="direction:rtl">✅ منشور</b>' : `<button class="b" data-pub="${h.code}">اجعله المنشور</button>`}</div>`).join('')}</div>`;
  },
  ctl() {
    const H = S.history.filter(h => h.code <= (S.release.code || 0));
    return `<div class="c"><h2>🔄 إجبار التحديث</h2><p class="s">كل نسخة أقدم من المختارة تتوقف حتى تُحدَّث.</p><select id="amin"><option value="0">بلا إجبار</option>${H.map(h => `<option value="${h.code}" ${S.config.minVersion === h.code ? 'selected' : ''}>أقل نسخة مسموحة: ${esc(h.name)}</option>`).join('')}${S.config.minVersion && !H.some(h => h.code === S.config.minVersion) ? `<option value="${S.config.minVersion}" selected>رقم البناء ${S.config.minVersion}</option>` : ''}</select></div>
    <div class="c"><h2>🎛️ تشغيل وإيقاف الميزات</h2><p class="s">الإيقاف يصل للمستخدمين بدون إصدار جديد.</p>${Object.keys(S.labels).map(k => `<label class="kv" style="min-height:44px;align-items:center"><span style="color:inherit">${esc(S.labels[k])}</span><input type="checkbox" data-sw="${esc(k)}" ${S.config.switches[k] ? 'checked' : ''}></label>`).join('')}</div><button class="go" data-a="save" style="margin-bottom:12px">💾 حفظ التغييرات</button>
    <div class="c"><h2>✅ قائمة الفحص</h2>${[[S.release.code > 0, 'إصدار منشور للمستخدمين'], [S.devices.length > 0, 'وصلت إحصائيات من جهاز'], [S.history.length > 1, 'إصدار سابق محفوظ للرجوع'], [S.config.switches.telemetry, 'استقبال الإحصائيات يعمل'], [!S.crashes.length, 'لا أعطال مفتوحة']].map(x => `<div class="kv"><span>${x[1]}</span><b>${x[0] ? '✅' : '⚠️'}</b></div>`).join('')}</div>`;
  },
  ann: () => `<div class="c"><h2>🔔 إعلان جديد</h2><label class="f"><span>العنوان</span><input id="at" maxlength="120" style="direction:rtl"></label><label class="f" style="margin-top:8px"><span>النص</span><textarea id="ab" maxlength="2000"></textarea></label><label class="f" style="margin-top:8px"><span>رابط يبدأ بـ https (اختياري)</span><input id="au" inputmode="url"></label><button class="go" data-a="ann" style="margin-top:10px">إرسال للجميع</button></div>
    <div class="c"><h2>المنشورة</h2>${S.ann.map(a => `<div class="err"><b>${esc(a.title)}</b><p class="s" style="white-space:pre-line">${esc(a.body)}</p><p class="s">${dt(a.ts)}</p><button class="b red" data-del="${esc(a.id)}">حذف</button></div>`).join('') || '<p class="s">لا توجد إعلانات.</p>'}</div>`,
  err() {
    const F = s => { const f = S.fixes[s] || {}; return typeof f === 'string' ? { t: f } : f; }, G = {}; S.crashes.forEach(c => { const g = G[c.sig] = G[c.sig] || { n: 0, ts: 0, v: {} }; g.n++; g.v[c.vn] = 1; if (c.ts > g.ts) { g.ts = c.ts; g.c = c; } });
    return `<div class="c"><h2>💥 الأعطال</h2>${Object.entries(G).sort((a, b) => b[1].ts - a[1].ts).map(([s, g]) => `<div class="err" data-sig="${esc(s)}"><b>تكرر ${g.n} مرة</b> <span class="s">${esc(Object.keys(g.v).join('، '))}، <bdi>${esc(g.c.model)}</bdi>، <bdi dir="rtl">${dt(g.ts)}</bdi></span><pre>${esc(g.c.head)}</pre><input class="ft" placeholder="السبب والحل (لك)" value="${esc(F(s).t)}" style="direction:rtl"><input class="fm" placeholder="رسالة تظهر للمستخدم (اختياري)" value="${esc(F(s).m)}" style="direction:rtl"><label class="kv" style="border:0;align-items:center"><span>يحتاج تعديل كود</span><input type="checkbox" class="fc" ${F(s).c ? 'checked' : ''}></label><div class="row"><button class="b" data-a="fix">حفظ الحل</button><button class="b" data-cp="${esc(g.c.key)}">نسخ التفاصيل</button><button class="b red" data-a="cdel">حذف</button></div></div>`).join('') || '<p class="v ok">لا توجد أعطال.</p>'}</div>`;
  },
};
const draw = () => { el.querySelectorAll('[data-tb]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tb === tab)); const n = el.querySelector('[data-tb=rel]'); n.textContent = 'النشر' + (S && S.candidate.code > (S.release.code || 0) ? ' •' : ''); el.querySelector('#ap').innerHTML = S ? V[tab]() : '<div class="c"><p>جارٍ التحميل…</p></div>'; };
const click = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, g = i => document.getElementById(i);
  if (d.tb) { tab = d.tb; draw(); scrollTo(0, 0); }
  else if (d.pub) { const h = S.history.find(x => x.code === +d.pub) || S.candidate, ta = g('apn'), notes = ta && +d.pub === S.candidate.code ? ta.value : ''; ask('نشر ' + esc(h.name) + '؟', h.code < (S.release.code || 0) ? 'سيصبح هذا الإصدار الأقدم هو المتاح للتنزيل الجديد. من لديه نسخة أحدث لا يتغير عليه شيء.' : 'سيظهر التحديث لكل المستخدمين، ويصلهم إشعار به.', 'نشر', () => { act('publish', { code: +d.pub, notes }, 'نُشر ' + h.name + '.'); }); }
  else if (d.del) ask('حذف الإعلان؟', 'سيختفي من كل الهواتف.', 'حذف', () => { act('ann-del', { id: d.del }, 'حُذف الإعلان.'); }, 1);
  else if (d.cp) call('crash?key=' + encodeURIComponent(d.cp)).then(j => { Native.copy(j.trace || ''); App.toast('نُسخ.'); }, fail);
  else if (d.a === 'load') { draw(); load(); }
  else if (d.a === 'link') { call('state').then(s => { Native.copy((s.origin || '') + '/apk'); App.toast('نُسخ الرابط.'); }, fail); }
  else if (d.a === 'save') { const sw = {}; el.querySelectorAll('[data-sw]').forEach(i => { sw[i.dataset.sw] = i.checked; }); const v = +g('amin').value, go = () => { act('config', { minVersion: v, switches: sw }, 'حُفظت التغييرات.'); }, n = S.devices.filter(x => x.vc < v).length; if (v > S.config.minVersion) ask('إجبار التحديث؟', `سيتوقف التطبيق عند ${n} من ${S.devices.length} أجهزة حتى يُحدَّث.`, 'إجبار', go); else go(); }
  else if (d.a === 'ann') { const t = g('at').value.trim(), u = g('au').value.trim(); if (!t) { App.toast('اكتب عنوان الإعلان.'); return; } if (u && !/^https:\/\//.test(u)) { App.toast('الرابط يجب أن يبدأ بـ https://'); return; } const body = { title: t, body: g('ab').value, url: u }; ask('إرسال الإعلان؟', 'يصل إلى كل المستخدمين مع إشعار.', 'إرسال', () => { act('ann', body, 'أُرسل الإعلان.'); }); }
  else if (d.a === 'fix' || d.a === 'cdel') { const q = b.closest('[data-sig]'), s = q.dataset.sig; if (d.a === 'fix') act('fix', { sig: s, text: q.querySelector('.ft').value, msg: q.querySelector('.fm').value, code: q.querySelector('.fc').checked }, 'حُفظ الحل.'); else ask('حذف تقارير هذا العطل؟', 'لا يمكن استرجاعها.', 'حذف', () => { act('crash-del', { sig: s }, 'حُذفت.'); }, 1); }
  else if (d.a === 'out') ask('الخروج من لوحة التحكم؟', 'ستحتاج كلمة السر للدخول مرة أخرى.', 'خروج', () => { Native.admin(''); S = null; location.hash = 'home'; });
};
const open = v => { el = v; el.innerHTML = App.head('🛠️ لوحة التحكم', '#more') + `<div class="seg wrap">${TABS.map(t => `<button data-tb="${t[0]}">${t[1]}</button>`).join('')}</div><div id="ap"></div><div class="row"><button class="b" data-a="load">🔄 تحديث الأرقام</button><button class="b red" data-a="out">خروج</button></div>`; el.onclick = click; draw(); load(); };
return { open, reply, hush: () => { const q = quiet; quiet = false; return q; } };
})();
window.Admin = Admin;
