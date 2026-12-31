// الاختصاصات الأربعة في تطبيق واحد. يُحمَّل ملف كل اختصاص وحده، والتبديل يعيد فتح الصفحة، فلا يختلط محتوى باختصاص آخر ولا تزيد الذاكرة.
// me يبقى بلا بادئة في كل ما يُحفظ أو يُرسل، حتى لا يضيع تقدم أحد. البقية: cv مدني ومعماري، el كهرباء، og نفط وغاز
(function (root) {
'use strict';
const MECH = 'calc pumps gears joints flow2 hvac pocket fuse struct site2 shop inst water';
const L = {
  me: { n: 'ميكانيك', i: '⚙️', q: 'مسنن، كابل، لا يبرّد…', sc: 'الآلة 3D', iv: 'لحام وتفتيش وأنابيب وخزانات',
    f: 'geo ' + MECH + ' meta advice extras diag pics forms symbols quiz sim tex icons view3d models3d models3d2 models3d3 dict road road-deep road-new full1 full2 full3 intro anim road2 bank2 bank solve gloss daily scene', late: 'foryou', no: [], x: {} },
  cv: { n: 'مدني ومعماري', i: '🏢', q: 'بيتون، صب، خلاطة…', sc: 'المبنى', iv: 'بيتون وحديد وتربة وإدارة موقع',
    f: 'geo ' + 'calc code conc qty rc arch meta advice extras diag forms dict quiz banknum bank road solve gloss icons'.split(' ').map(x => 'cv/' + x).join(' ') + ' daily cv/scene', late: '', no: ['foryou', 'photos'],
    x: { fault: 'مشكلة', faults: 'المشاكل', where: 'في المكان', con: 'المتعهد', dict: 'قاموس البناء', dq: 'جائز أو كمرة أو beam…', dh: 'اكتب الاسم الذي تعرفه: السوري أو المصري أو الخليجي أو العراقي أو الإنكليزي.', prj: 'بناء السكن الشبابي',
      t1: 'اكتب اسم أداة أو مادة أو عنصر، مثل: بيتون، بلاطة، خلاطة.', t2: 'أسئلة قصيرة عن المشكلة، ثم الأسباب مرتبة والإصلاح.', t3: 'نماذج فحص جاهزة للتسليح والقالب ويوم الصب، مع صور وتوقيع.' } },
  el: { n: 'كهرباء', i: '⚡', q: 'قاطع، كابل، هبوط جهد…', sc: '', iv: '', f: 'geo ' + MECH + ' meta advice extras icons kit el/pack cv/solve daily', late: '', no: ['foryou', 'photos', 'rank', 'link', 'scene'], train: 1,
    x: { t1: 'اكتب اسم أداة أو قطعة أو عطل، مثل: قاطع، كابل، تأريض.', t3: 'نموذج فحص جاهز للوحة الكهربائية، مع صور وتوقيع.', dq: 'قاطع أو breaker…', prj: 'لوحة محطة الضخ' } },
  og: { n: 'نفط وغاز', i: '🛢️', q: 'خزان، كثافة API، رأس بئر…', sc: '', iv: '', f: 'geo ' + MECH + ' meta advice extras icons kit og/pack cv/solve daily', late: '', no: ['foryou', 'photos', 'rank', 'link', 'scene'], train: 1,
    x: { t1: 'اكتب اسم أداة أو قطعة أو عطل، مثل: برميل، خزان، فاصل.', t3: 'نموذج جاهز لقياس الخزان واستلام الحمولة، مع صور وتوقيع.', dq: 'فاصل أو separator…', prj: 'محطة التجميع' } },
};
// ما يخص اختصاصاً واحداً من المحفوظ على الهاتف. كل ما عداه مشترك: الاسم والمحفوظات والإعدادات والرسائل
const OWN = new Set(['quiz', 'road', 'rev', 'rk', 'rb', 'taste', 'fy', 'last', 'lk', 'lst', 'ses', 'roadp', 'qlv', 'qkd', 'qrs']);
const IDS = Object.keys(L), pre = id => (id === 'me' ? '' : id + '-');
// رقم سؤال أو درس أو رابط: cv-b12 ← [cv, b12]
const cut = s => { const m = /^(cv|el|og)-(.+)$/.exec(s || ''); return m ? [m[1], m[2]] : ['me', s]; };
// أداة ← اختصاصها. الأدوات المشتركة تُفتح في القسم الحالي إن كانت فيه
const E = { L, IDS, OWN, pre, cut, id: 'me', has: k => IDS.includes(k), key: (k, id = E.id) => (id !== 'me' && OWN.has(k) ? id + ':' + k : k) };
if (typeof module !== 'undefined') { module.exports = E; return; }
let id = 'me'; try { const v = JSON.parse(localStorage.getItem('eng') || '"me"'); if (L[v]) id = v; } catch (e) {}
if (/^eng:/.test(window.name)) { const v = window.name.slice(4); window.name = ''; if (L[v]) { id = v; try { localStorage.setItem('eng', JSON.stringify(v)); } catch (e) {} } } // التخزين قد يتأخر لحظة عند إعادة الفتح، فالاسم يصل قبله
const m = /^#qz-l-(?:(cv|el|og)-)?/.exec(location.hash); if (m) id = m[1] || 'me'; // رابط سؤال يفتح اختصاصه
E.id = id; E.me = L[id]; E.p = pre(id); E.x = (k, d) => E.me.x[k] || d; document.documentElement.dataset.eng = id;
const go = (to, h) => { try { localStorage.setItem('eng', JSON.stringify(to)); } catch (e) {} window.name = 'eng:' + to; if (h != null) history.replaceState(null, '', '#' + h); setTimeout(() => location.reload(), 50); }; E.go = go;
root.Eng = E; if (id !== 'me') root.Pics = { CAP: {}, AI: '', D: {}, fig: () => '', dial: () => '' }; const dir = document.currentScript.src.replace(/[^/]*$/, '');
E.load = k => document.write(k.split(' ').filter(Boolean).map(f => `<script src="${dir}${f}.js"><\/script>`).join('')); E.load(E.me.f);
})(typeof window !== 'undefined' ? window : globalThis);
