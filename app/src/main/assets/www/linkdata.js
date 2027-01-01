// الربط: كل مجموعة صفحات عن موضوع واحد، وكل صفحة تعرض أخواتها. والمهمات: طريق جاهز من أول سؤال إلى آخر فحص. تُختبر في tests/link.test.js
// الأنواع: fk- فكّ وركّب، sm- محاكاة، gm- لعبة العطل، l- درس، t- أداة، fx- تشخيص، fm- نموذج، wr توصيل
(function (root) {
'use strict';
const G = {
  me: [
    'fk-pump sm-pump gm-p1 l-6c l-6h l-6d t-popt t-ppow fx-plow', 'sm-pump gm-p3 l-6n t-npsh fx-pnoise fx-psuc', 'fk-pump gm-p2 l-6m l-15m fx-pleak', 'fk-pump l-6z t-ptest fm-pump', 'l-6v t-paff l-17i', 'fk-pump l-15a t-align', 'fk-sb gm-s1 l-22z t-sub fx-snow fx-sol t-solar l-17s',
    'sm-mecsim l-23a l-23f l-i15a', 'sm-ktsim l-23e l-4s l-2f t-beam', 'l-23c t-beam l-23b t-bend', 'l-23d l-14o l-14r', 'l-24k sm-comp fk-cm t-air', 'l-24t t-hx sm-hxsim', 'l-24w l-20w l-20t', 'l-24l l-21l t-loop', 'l-25g l-12g fk-fl t-flange', 'l-25b l-12t fk-fl t-bolt', 'l-25h l-11t',
    'fk-gb sm-gears gm-g1 l-3g l-3w l-3n t-gear fx-gnoise', 'fk-bt sm-belt gm-t1 l-3v t-vbelt t-drive', 'fk-br gm-b1 l-4m l-4d l-4b t-bearing t-grease fx-bhot fx-bfail', 'fk-hy sm-cyl gm-h1 l-7h l-7v t-cyl', 'fk-cm sm-comp gm-c1 t-air', 't-ptank t-tank fx-cyc',
    'fk-sp sm-acsim gm-a1 l-16c l-16z l-16s t-acrun fx-accool fx-ice fx-acwet fx-comp fx-acfan', 'l-16l t-acload', 'sm-hxsim l-7c t-hx', 'sm-hamsim t-hammer l-12v', 'fk-fl l-12t l-12g l-12f t-flange t-bolt', 'fk-gv l-12v', 'fk-ro l-22h l-22w t-homero fx-hlow fx-htaste fx-hdrain fx-hleak', 'sm-rosim l-22m l-22s l-22c t-ro fx-rosal fx-rolow fx-rodp fm-roday',
    'l-5w t-weld t-rod fm-steel', 'l-11e t-pefus fm-pe', 'l-11t fm-hydro', 'l-10p l-10h t-tank fm-tank', 'l-5b t-bolt', 'l-4f t-fits', 'l-8l l-8h t-sling t-cog', 'l-15s t-vib fx-pnoise', 'l-7m l-17p t-motor fx-mstart fx-mtrip fx-mhot', 'l-17c t-cable',
  ],
  el: [
    'fk-mo sm-mstart gm-m1 l-5d l-2e t-mst fx-motn fm-motfrm', 'fk-mo l-5c', 'fk-ko wr gm-k1 l-2d l-2g', 'fk-pn sm-brk gm-n1 l-1c l-1b l-2h t-mcb fx-trip fx-hotp', 'fk-pn gm-n2 l-1d l-1e t-earth fx-rcdt fx-shock fm-panel', 'sm-vdsim l-2b t-vdrop fx-dim', 'fk-si gm-v1 l-4g l-2f l-4c t-batt fx-btsh', 'sm-pvsim gm-v2 l-4b l-4d l-4f t-pvh fx-pvlow fm-solsys', 'sm-pfsim l-3f t-pfc', 'l-3b l-3c t-trafo t-isc', 'l-3d l-3g l-3e t-gen fx-gnst fx-gnvl fm-genset', 'l-5e t-lux', 'l-2c t-amps', 'fk-si l-4e',
  ],
  og: [
    'sm-dessim l-6d l-5a fx-dsbw t-chemi', 'sm-hcsim l-6e l-5b fx-oiwt', 'sm-sepsim l-6c t-gasv', 'l-6b t-sep', 'l-6f t-fillt t-strap', 'l-6g t-npsh fx-shcv', 'l-6h t-strap t-api', 'l-6i t-align fx-shcv', 'l-5c fx-hydr', 'fk-wh gm-w1 l-1b l-1e l-1f t-hsp fm-wellr', 'fk-sr sm-rodsim gm-r1 l-1c t-sucr fx-wlow fx-pjkn', 'sm-sepsim l-1d l-5a t-sep fx-sepw fx-htrw', 'fk-pt sm-linesim gm-l1 l-4c l-4f t-pigt fx-lprs fm-pigf', 'sm-corsim l-4d l-4e l-5d t-chemi fx-lkln', 'fk-pc gm-y1 l-1c', 'l-2a t-api', 'l-2b l-2c t-strap fm-gauge fx-tdif', 'l-2e t-trk t-fillt', 'l-3c fx-mudl', 'l-3d t-cmt', 'l-3e t-kick', 'l-5f fm-csent', 'l-2f l-4a sm-linesim',
  ],
  cv: [
    'fk-ft sm-soilsim gm-f1 l-1f l-5d l-5e l-5f t-foot fx-setl fm-exca', 'fk-ft fk-hr l-3i fm-rebar', 'fk-hr sm-gainsim gm-z1 l-2g l-3h t-strike fm-form', 'sm-gainsim l-2f l-2h l-2j t-cubes fx-weak', 'sm-mixsim l-2b l-2c t-mix t-conc fx-honey fm-pour', 'sm-beamsim l-3c l-3e t-prel t-ties fx-crack', 'fk-st l-1g t-stair', 'fk-bw gm-q1 l-4e l-6b t-block t-plast fx-crkw fm-wall', 'fk-rf gm-u1 l-6c l-6e fx-roofl fx-hotc fm-watp', 'l-3d t-lap', 'l-3f l-3j t-cover fx-rust', 'l-3b t-rebar', 'l-4b l-5b l-5c t-dig', 'l-4g t-tile t-paint fm-tile fx-holl fx-sink', 'l-6d fx-fall fx-smel', 'l-7b t-lev', 'l-7f t-asph fx-potz', 'l-6f fm-aprt', 'l-6e fx-damp fx-peel',
  ],
  cr: [
    'l-2a t-lamp l-2b', 'l-2b l-2c t-obd fx-fueh', 'l-2d l-2e t-obd fx-smoke', 'l-3a t-chrg fx-nost fx-batd', 'l-3b fx-nost', 't-drain fx-batd l-3d', 'l-3c t-fuse12', 'l-3e t-obd', 'l-1c t-serv l-4a', 'l-1d fx-heat', 'l-1e fx-smoke', 'l-1f t-serv', 'l-4b t-tyre fm-trip', 'l-4c t-tsize fx-vib t-tyre', 'l-4d fx-brks', 'l-4e t-bolt', 't-fuelc fx-fueh fm-trip', 'fx-cacn l-4a', 'l-4b l-2a fm-used', 'l-1b t-obd',
  ],
};
// المهمات: [المعرّف، الرمز، الاسم، متى، الخطوات]
const P = {
  me: [
    ['pbuy', '🛒', 'أريد شراء مضخة', 'من الرفع إلى فحص الاستلام', [['t-tdh', 'احسب الرفع الكلي'], ['t-npsh', 'تأكد أن السحب آمن'], ['t-popt', 'ارسم نقطة التشغيل'], ['l-6d', 'اقرأ ورقة بيانات العرض'], ['t-motor', 'اختر المحرك'], ['fm-pump', 'استلمها بالنموذج']]],
    ['pleak', '💧', 'المضخة تسرّب', 'من السبب إلى التبديل', [['fx-pleak', 'حدد السبب بأسئلة قصيرة'], ['l-15m', 'لماذا يتلف السيل؟'], ['fk-pump', 'تدرّب على تبديله'], ['l-6m', 'اختر المانع والمطاط'], ['t-align', 'صحّح المحاذاة حتى لا يعود']]],
    ['brgs', '⚪', 'بيرنغ يسخن أو يصدر صوتاً', 'قبل أن يقف الخط', [['fx-bhot', 'حدد السبب'], ['l-4d', 'اقرأ شكل التلف'], ['fk-br', 'تدرّب على التبديل'], ['t-grease', 'كم شحماً؟ وكل متى؟'], ['t-vib', 'قِس الاهتزاز بعد العمل']]],
    ['acno', '❄️', 'المكيف لا يبرّد', 'نظافة أولاً ثم الغاز', [['fx-accool', 'حدد السبب'], ['fk-sp', 'تدرّب على التنظيف العميق'], ['sm-acsim', 'افهم الضغطين'], ['t-acrun', 'قارن قراءاتك'], ['t-acload', 'هل حجمه يناسب الغرفة؟']]],
    ['flng', '🔩', 'تسريب من فلنجة', 'تبديل الحشية', [['l-12g', 'اختر الحشية'], ['fk-fl', 'تدرّب على الفك والشد'], ['t-flange', 'عدد البراغي ومقاسها'], ['t-bolt', 'العزم'], ['fm-hydro', 'اختبر الخط']]],
    ['homf', '🚰', 'فلتر ماء البيت', 'اختيار وتبديل', [['t-homero', 'هل تحتاج غشاء؟'], ['l-22h', 'ما وظيفة كل مرحلة؟'], ['fk-ro', 'تدرّب على التبديل'], ['fx-hlow', 'ماؤه قليل؟']]],
    ['well', '☀️', 'بئر على الطاقة الشمسية', 'من العمق إلى الألواح', [['t-sub', 'اختر الغاطسة'], ['t-solar', 'عدد الألواح'], ['t-cable', 'مقطع الكابل'], ['fk-sb', 'تعرّف على أجزائها'], ['fx-sol', 'الضخ قليل؟']]],
    ['belts', '➰', 'سيور تصفر أو تنقطع', 'الشد والمحاذاة', [['gm-t1', 'جرّب العطل كلعبة'], ['sm-belt', 'افهم الانزلاق'], ['t-vbelt', 'كم سيراً تحتاج؟'], ['fk-bt', 'تدرّب على التبديل']]],
  ],
  el: [
    ['hpan', '🏡', 'لوحة بيت جديد', 'من الأحمال إلى الاستلام', [['t-house', 'اجمع الأحمال'], ['t-mcb', 'اختر القاطع والسلك'], ['l-1d', 'أين يوضع التفاضلي؟'], ['t-earth', 'احسب التأريض'], ['fk-pn', 'تعرّف على ترتيب اللوحة'], ['fm-panel', 'استلمها بالنموذج']]],
    ['trips', '⚡', 'القاطع يفصل كل يوم', 'السبب قبل التبديل', [['fx-trip', 'حدد السبب'], ['sm-brk', 'افهم متى يفصل'], ['l-2h', 'أين تنظر في اللوحة؟'], ['t-mcb', 'هل القاطع مناسب للسلك؟']]],
    ['mstr', '🔌', 'تشغيل محرك جديد', 'الإقلاع والحماية', [['t-mst', 'طريقة الإقلاع'], ['sm-mstart', 'شاهد تيار الإقلاع'], ['wr', 'وصّل دارة التحكم'], ['t-vdrop', 'هبوط الجهد'], ['fm-motfrm', 'افحصه قبل التشغيل']]],
    ['solh', '☀️', 'نظام شمسي للبيت', 'الألواح والبطارية', [['t-pvh', 'حجم النظام'], ['t-batt', 'كم تدوم البطارية؟'], ['sm-pvsim', 'الظل والحرارة والجهد'], ['l-4e', 'خطر التيار المستمر'], ['fk-si', 'ترتيب الفصل والوصل'], ['fm-solsys', 'استلمه بالنموذج']]],
    ['gens', '🏭', 'مولدة لا تقوم وقت الحاجة', 'فحص وصيانة', [['fx-gnst', 'حدد السبب'], ['l-3g', 'جدول الصيانة'], ['t-gen', 'هل حجمها مناسب؟'], ['fm-genset', 'نموذج الفحص']]],
  ],
  og: [
    ['stn', '🏭', 'أول يوم في محطة العزل', 'من المجمع إلى العداد', [['l-6a', 'الخريطة في خمس دقائق'], ['l-6b', 'كيف تُختبر البئر؟'], ['l-6c', 'لماذا مرحلتا ضغط؟'], ['sm-dessim', 'جرّب الديسولتر بيدك'], ['sm-hcsim', 'ونظّف الماء قبل الحقن'], ['l-6h', 'كيف يصبح النفط فاتورة؟']]],
    ['wrnd', '🛢️', 'جولة على بئر', 'السلامة ثم القراءات', [['l-1e', 'الغاز القاتل أولاً'], ['l-1b', 'صمامات رأس البئر'], ['fk-wh', 'تدرّب على الترتيب'], ['fm-wellr', 'املأ نموذج الجولة']]],
    ['wlow', '📉', 'إنتاج بئر الماصة نقص', 'السطح ثم القاع', [['fx-wlow', 'حدد السبب'], ['t-sucr', 'احسب الإنتاج النظري'], ['sm-rodsim', 'اقرأ بطاقة الحمل'], ['fk-sr', 'الحشوة ومضخة القاع']]],
    ['wsep', '💧', 'ماء مع النفط بعد الفاصل', 'المستوى والحرارة', [['fx-sepw', 'حدد السبب'], ['sm-sepsim', 'جرّب المستويين والحرارة'], ['t-sep', 'هل الفاصل كافٍ؟'], ['l-5a', 'كسر المستحلب']]],
    ['pigg', '🚪', 'كشط خط', 'من الإرسال إلى المحضر', [['l-4c', 'لماذا وكيف؟'], ['t-pigt', 'متى يصل؟'], ['fk-pt', 'تدرّب على فتح المصيدة'], ['fm-pigf', 'اكتب المحضر']]],
    ['corr', '🧪', 'ثقوب متكررة في خط', 'من السبب إلى الجرعة', [['fx-lkln', 'حدد السبب'], ['l-4d', 'التآكل من الداخل'], ['sm-corsim', 'جرّب الجرعة والسرعة'], ['t-chemi', 'اضبط مضخة الحقن']]],
  ],
  cv: [
    ['fndn', '🏛️', 'أساس وعمود', 'من التربة إلى الردم', [['l-5d', 'اقرأ تقرير التربة'], ['t-foot', 'مساحة الأساس'], ['fk-ft', 'شاهد الترتيب كاملاً'], ['t-lap', 'طول التراكب'], ['fm-rebar', 'استلم الحديد']]],
    ['slab', '🧱', 'صب سقف', 'من القالب إلى الفك', [['fk-hr', 'شاهد الترتيب كاملاً'], ['t-conc', 'كمية البيتون'], ['fm-form', 'استلم القالب'], ['fm-pour', 'نموذج يوم الصب'], ['sm-gainsim', 'كم صارت مقاومته؟'], ['t-strike', 'متى تفك؟']]],
    ['weak', '🧊', 'نتيجة المكعبات ضعيفة', 'ماذا تفعل الآن', [['fx-weak', 'حدد السبب'], ['t-cubes', 'قيّم النتائج'], ['sm-mixsim', 'شاهد أثر الماء'], ['l-2h', 'معنى الأرقام']]],
    ['wall', '🧱', 'جدار وطينة بلا شقوق', 'بناء وإكساء', [['t-block', 'كمية البلوك'], ['fk-bw', 'شاهد الترتيب'], ['l-6b', 'الطينة التي لا تتشقق'], ['fm-wall', 'استلم العمل']]],
    ['roof', '☔', 'السطح يسرّب', 'السبب ثم العزل', [['fx-roofl', 'حدد السبب'], ['fk-rf', 'كل طبقات العزل'], ['l-6c', 'عزل السطح'], ['fm-watp', 'استلم العزل']]],
  ],
  cr: [
    ['buyc', '🔍', 'شراء سيارة مستعملة', 'قبل أن تدفع', [['l-2a', 'راقب اللمبات عند فتح السويتش'], ['t-tyre', 'عمر الإطارات'], ['l-1e', 'لون الدخان'], ['t-chrg', 'البطارية والدينمو'], ['fm-used', 'املأ نموذج الفحص']]],
    ['lmpc', '🚨', 'أضاءت لمبة المحرك', 'من اللمبة إلى السبب', [['t-lamp', 'قف أم أكمل؟'], ['l-2b', 'ثابتة أم تومض؟'], ['t-obd', 'اقرأ الكود'], ['l-2c', 'الكود عنوان لا حكم']]],
    ['deadc', '🔋', 'السيارة لا تشتغل صباحاً', 'بطارية أم دينمو أم تسريب؟', [['fx-nost', 'حدد السبب'], ['l-3b', 'شغّلها بكابل بأمان'], ['t-chrg', 'ثلاث قراءات'], ['t-drain', 'هل شيء يسحب ليلاً؟']]],
    ['travc', '🧳', 'سفر طويل غداً', 'عشر دقائق تكفي', [['t-serv', 'هل اقترب موعد الزيت؟'], ['t-tyre', 'الإطارات'], ['t-fuelc', 'وقود الرحلة'], ['fm-trip', 'افحص بالنموذج']]],
    ['accs', '🧵', 'تركيب ملحق كهربائي', 'كشاف أو شاشة أو كاميرا', [['t-fuse12', 'الفيوز والسلك'], ['l-3c', 'الفيوز والريليه'], ['l-3d', 'الأرضي'], ['t-drain', 'تأكد أنه ينام']]],
  ],
};
const X = { G: Object.fromEntries(Object.entries(G).map(([k, L]) => [k, L.map(s => s.split(' '))])), P }, ORD = ['fk', 'sm', 'gm', 'wr', 'l', 't', 'fx', 'fm'], kind = r => r.split('-')[0];
// أخوات صفحة، بترتيب النوع، وواحدة أو اثنتان من كل نوع
X.of = (e, r, max = 6) => { const s = []; (X.G[e] || []).forEach(g => g.includes(r) && g.forEach(x => x !== r && !s.includes(x) && s.push(x))); const c = {}; return s.sort((a, b) => ORD.indexOf(kind(a)) - ORD.indexOf(kind(b))).filter(x => (c[kind(x)] = (c[kind(x)] || 0) + 1) <= 2 && !(kind(x) === kind(r) && c[kind(x)] > 1)).slice(0, max); };
if (typeof module !== 'undefined') module.exports = X; else root.LinkX = X;
})(typeof window !== 'undefined' ? window : globalThis);
