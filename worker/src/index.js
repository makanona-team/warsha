// سيرفر «ورشة المهندس»: إعدادات بعيدة، إجبار تحديث، نشر يدوي للإصدارات، إعلانات، إحصائيات، أعطال، نسخ احتياطي. لوحة التحكم داخل التطبيق فقط.
import { accounts } from './acc.js';
const REPO = 'makanona-team/warsha';
const apk = (name) => `https://github.com/${REPO}/releases/download/v${name}/warsha.apk`;
const LABELS = {
  telemetry: 'استقبال الإحصائيات والأعطال', feedback: 'هل أفادتك النتيجة؟ 👍👎', rating: 'طلب التقييم بالنجوم', langq: 'سؤال الإنكليزية لغير العربي', view3d: 'العرض ثلاثي الأبعاد', advice: 'تفسير النتائج والنصائح', diag: 'تشخيص الأعطال', photos: 'الصور التوضيحية', rank: 'ترتيب المتسابقين', contact: 'راسلنا', acc: 'حسابات المستخدمين', ask1: 'سؤال «ما الذي ينقصك؟»', terms: 'طلب قبول الشروط', soon: 'مخطط لها مستقبلاً', revst: 'حالة مراجعة الأدوات الخطرة', qr: 'رمز التطبيق أسفل المحاضر', remind: 'التذكير اليومي', foryou: 'لك اليوم', session: 'جلسة اليوم', strip: 'فكّ وركّب', simlab: 'محاكاة', enrep: 'التقرير بالإنكليزية', simbig: 'الشاشة المكبّرة في المحاكاة', wirelab: 'تمرين التوصيل (الكهرباء)', links: 'مرتبط بهذا وابدأ من المهمة', game: 'لعبة العطل', taptest: 'المس القطعة', lite: 'الوضع الخفيف في المزيد', welcome: 'شاشة الترحيب', tool_ro: 'محطة تحلية RO', tool_mmf: 'الفلتر الرملي', tool_lsi: 'خطر القشور', tool_homero: 'فلتر ماء المنزل', tool_loop: 'إشارة \u20664-20 mA\u2069', forms: 'نماذج الاستلام', tour: 'الفقاعات التعليمية', tool_pefus: 'لحام أنابيب PE', tool_beam: 'الجوائز', tool_torsion: 'الالتواء', tool_spindle: 'المغزل اللولبي', tool_sym: 'رموز الهيدروليك', dict: 'القاموس الهندسي', road: 'مسار التعلم', tool_sling: 'الرفع بالحبال', tool_cog: 'مركز الثقل', tool_vib: 'تقييم الاهتزاز', tool_align: 'المحاذاة', tool_grease: 'شحم البيرنغ', tool_cyl: 'الأسطوانات', tool_air: 'الضاغط والخزان', tool_vbelt: 'سيور V', tool_chain: 'الجنازير', tool_cutp: 'التشغيل', tool_hx: 'المبادل الحراري', tool_cam: 'الكامات', quiz: 'مسابقة المهندس', link: 'رابط التحدي', autosave: 'الحفظ التلقائي', tool_drive: 'نقل الحركة', tool_gear: 'تصميم المسننات', tool_gfind: 'التعرف على مسنن', tool_gcut: 'ورقة تصنيع مسنن', tool_bolt: 'شد البراغي', tool_tap: 'ثقب اللولبة', tool_weld: 'قوة اللحام', tool_rod: 'كمية أسلاك اللحام', tool_p2h: 'الضغط إلى رفع', tool_sub: 'المضخة الغاطسة', tool_solar: 'الضخ الشمسي', tool_flange: 'الفلنجات والصمامات', tool_peco: 'القطر الاقتصادي', tool_hammer: 'الطرق المائي', tool_ptank: 'خزان الضغط', tool_tank: 'الخزانات', tool_sch: 'جدول الأنابيب', tool_acload: 'حمل التكييف', tool_cold: 'غرف التبريد', tool_acrun: 'تشغيل التكييف', tool_units: 'تحويل الوحدات', tool_wt: 'أوزان المعادن', tool_hard: 'القساوة', tool_mats: 'مكافئات المواد', tool_shaft: 'الأعمدة والعزوم', tool_key: 'الخوابير', tool_bearing: 'عمر البيرنغ',
  tool_tdh: 'الرفع الكلي', tool_ppow: 'قدرة المضخة', tool_npsh: 'التكهف', tool_popt: 'نقطة التشغيل', tool_paff: 'تغيير السرعة أو المروحة', tool_ptest: 'فحص استلام مضخة', tool_motor: 'محرك المضخة', tool_cable: 'كابل المحرك', tool_energy: 'كلفة الضخ',
  tool_lev: 'التسوية بالميزان', tool_foot: 'الأساس المنفرد', tool_wtk: 'خزان الماء الأرضي', tool_sept: 'جورة الصرف (سبتيك)', tool_asph: 'الإسفلت', tool_prel: 'أبعاد أولية للجائز والبلاطة', tool_trafo: 'حجم المحول', tool_gen: 'حجم المولدة', tool_isc: 'تيار القصر', tool_pvh: 'شمسي للمنزل', tool_batt: 'كم تدوم البطارية؟', tool_pfc: 'مكثفات معامل القدرة', tool_lux: 'إنارة غرفة', tool_mst: 'إقلاع المحرك', tool_sucr: 'إنتاج المضخة الماصة', tool_cmt: 'إسمنت التغليف', tool_fillt: 'زمن ملء الخزان', tool_pigt: 'رحلة الكاشطة', tool_chemi: 'حقن المواد الكيميائية', tool_kick: 'ورقة الرفسة (للتعلم)', tool_gasv: 'حجم الغاز القياسي',
  eng_cv: 'مدني ومعماري: مفتوح للناس', eng_el: 'كهرباء: مفتوح للناس', eng_og: 'نفط وغاز: مفتوح للناس', eng_cr: 'سيارات: مفتوح للناس',
  tool_conc: 'كمية البيتون', tool_rebar: 'وزن الحديد', tool_block: 'البلوك', tool_plast: 'الطينة', tool_tile: 'البلاط', tool_paint: 'الدهان', tool_dig: 'الحفر والردم', tool_mix: 'خلطة بالعيار', tool_lap: 'تراكب الحديد', tool_cover: 'التغطية', tool_ties: 'الأساور', tool_strike: 'فك القالب', tool_cubes: 'نتائج المكعبات', tool_stair: 'الدرج', tool_ramp: 'المنحدر', tool_room: 'الغرفة والأثاث', tool_park: 'المواقف', tool_area: 'مساحات البناء', tool_lamp: 'لمبة الطبلون', tool_obd: 'كود OBD2', tool_chrg: 'فحص البطارية والدينمو', tool_drain: 'البطارية تفرغ', tool_fuse12: 'سلك وفيوز 12 فولت', tool_tyre: 'سلامة الإطار', tool_tsize: 'مقاس الإطار', tool_serv: 'موعد الصيانة', tool_fuelc: 'استهلاك الوقود', tool_mcb: 'القاطع ومقطع السلك', tool_vdrop: 'هبوط الجهد', tool_earth: 'مقاومة التأريض', tool_house: 'حمولة المنزل', tool_amps: 'كيلوواط وأمبير وkVA', tool_strap: 'كمية الخزان من القياس', tool_api: 'كثافة API والبرميل', tool_hsp: 'ضغط عمود السائل في البئر', tool_sep: 'حجم الفاصل', tool_trk: 'النقل بالصهاريج',
  tool_fits: 'التوافقات', tool_bend: 'ثني الصاج', tool_vernier: 'محاكي القدمة', tool_micro: 'محاكي الميكرومتر',
};
const swOf = (k, w) => (k.startsWith('eng_') ? !!w && w[k] === true : !(w && w[k] === false)); // الاختصاص الجديد مخفي حتى يفتحه الأدمن، وكل ما عداه مفتوح حتى يوقفه
const DAY = 86400, DAYMS = 864e5;
const CHMAX = 90, MINP = 3, Z7 = [-1, -1, -1, -1, -1, -1, -1]; // تحدي اليوم 90 نقطة، ولا تظهر المراكز قبل 3 مشاركين
const best5 = (s) => s.filter((v) => v > 0).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0);
const code3 = (k) => { let h = 5381; for (let i = 0; i < k.length; i++) h = ((h * 33) ^ k.charCodeAt(i)) >>> 0; const A = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; return A[h % 32] + A[(h >>> 5) % 32] + A[(h >>> 10) % 32]; }; // رمز ثابت بجانب الاسم
const SINCE = 6; // 1.5: أول إصدار بمفتاح التوقيع الجديد. ما قبله لا يُنشر ولا يُحدَّث فوقه
const rel_ = async (env) => { const r = await get(env, 'release', {}); return (r.code || 0) >= SINCE ? r : {}; };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
const today = (n = 0) => new Date(Date.now() - n * DAYMS).toISOString().slice(0, 10);
/* التخزين: قاعدة D1 بجدولين. kv مفتاح وقيمة ووصف وانتهاء، بنفس واجهة KV القديمة، و cnt عدّادات يومية تزيد دفعة واحدة بلا ضياع.
   ما دام النقل لم يكتمل (sys:moved) يُقرأ الناقص من KV القديمة، والكتابة كلها إلى الجديدة. القديمة لا يُكتب فيها ولا يُحذف منها شيء */
const HOT = new Set(['rev', 'notes', 'config', 'release', 'ann', 'qoff', 'candidate', 'poll', 'soon', 'rvd']), MEM = new WeakMap(), UP = 'INSERT INTO kv(k,v,m,x) VALUES(?,?,?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v,m=excluded.m,x=excluded.x';
const dbkv = (db, old, fresh) => {
  if (!MEM.has(db)) MEM.set(db, { hot: new Map(), moved: !old }); const M = MEM.get(db), sec = () => Math.floor(Date.now() / 1000), dead = (r) => r.x > 0 && r.x <= sec();
  const moved = async () => M.moved || (M.moved = !!(await db.prepare("SELECT 1 a FROM kv WHERE k='sys:moved'").first()));
  const row = async (k) => { const h = HOT.has(k); if (h && !fresh) { const c = M.hot.get(k); if (c && Date.now() - c.t < 2e4) return c.r; }
    let r = await db.prepare('SELECT v,m,x FROM kv WHERE k=?').bind(k).first(); if (r) r = dead(r) ? { v: null, m: null } : r; else if (!(await moved())) { const o = await old.getWithMetadata(k); r = { v: o.value, m: o.metadata ? JSON.stringify(o.metadata) : null }; } else r = { v: null, m: null };
    if (h) M.hot.set(k, { t: Date.now(), r }); return r; };
  const put = async (k, v, o) => { M.hot.delete(k); await db.prepare(UP).bind(k, v, o && o.metadata ? JSON.stringify(o.metadata) : null, o && o.expirationTtl ? sec() + o.expirationTtl : 0).run(); };
  return { get: async (k, t) => { const r = await row(k); return r.v == null ? null : t === 'json' ? JSON.parse(r.v) : r.v; }, getWithMetadata: async (k) => { const r = await row(k); return { value: r.v, metadata: r.m ? JSON.parse(r.m) : null }; }, put,
    delete: async (k) => { M.hot.delete(k); if (await moved()) await db.prepare('DELETE FROM kv WHERE k=?').bind(k).run(); else await db.prepare(UP).bind(k, null, null, 1).run(); },
    list: async ({ prefix }) => { const a = (await db.prepare('SELECT k,m,x FROM kv WHERE k>=? AND k<? ORDER BY k LIMIT 20000').bind(prefix, prefix + '\uffff').all()).results, K = a.filter((r) => !dead(r)).map((r) => ({ name: r.k, metadata: r.m ? JSON.parse(r.m) : null }));
      if (!(await moved())) { const S = new Set(a.map((r) => r.k)); let c; do { const o = await old.list({ prefix, cursor: c, limit: 1000 }); o.keys.forEach((x) => { if (!S.has(x.name)) K.push(x); }); c = o.list_complete ? null : o.cursor; } while (c); K.sort((x, y) => (x.name < y.name ? -1 : 1)); } return { keys: K, list_complete: true }; } };
};
const tick = async (env, o, d = today()) => { const L = Object.entries(o).filter(([, n]) => n > 0); if (env.DB && L.length) await env.DB.batch(L.map(([k, n]) => env.DB.prepare('INSERT INTO cnt(d,k,n) VALUES(?,?,?) ON CONFLICT(d,k) DO UPDATE SET n=n+excluded.n').bind(d, k, n))); };
const countOf = async (env, k, d = today()) => { const r = env.DB && await env.DB.prepare('SELECT n FROM cnt WHERE d=? AND k=?').bind(d, k).first(); return r ? r.n : 0; };
// سقف يومي لكل ما يكتبه المجهولون، حتى لا يستهلك أحد حصة اليوم. true إن بقي مكان
const room = async (env, k, max) => { if (!env.DB) return true; if (await countOf(env, 'cap.' + k) >= max) return false; await tick(env, { ['cap.' + k]: 1 }); return true; };
// حد لكل عنوان إنترنت في الدقيقة. واسع لأن مشتركي الشبكة الواحدة يظهرون بعنوان واحد
const HITS = new Map(); const flood = (req, k, max) => { const ip = req.headers.get('cf-connecting-ip'); if (!ip) return false; const m = Math.floor(Date.now() / 6e4), q = k + ip, h = HITS.get(q); if (HITS.size > 5000) HITS.clear(); if (!h || h[0] !== m) { HITS.set(q, [m, 1]); return false; } return ++h[1] > max; };
const get = async (env, k, d) => (await env.KV.get(k, 'json')) || d;
const put = (env, k, v, o) => env.KV.put(k, JSON.stringify(v), o);
const config = async (env) => { const c = await get(env, 'config', {}), sw = {}; if (c.minVersion < SINCE) c.minVersion = 0; for (const k in LABELS) sw[k] = swOf(k, c.switches); return { minVersion: c.minVersion || 0, switches: sw }; };
const isAdmin = (req, env) => { const a = req.headers.get('x-key') || '', b = env.ADMIN_KEY || ''; if (!b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const sigOf = (t) => { const l = String(t).split('\n').slice(1).map((x) => x.trim()).filter((x) => x && !x.startsWith('·')).slice(0, 2).join(' | ').replace(/\d{4,}/g, '#'); let h = 5381; for (let i = 0; i < l.length; i++) h = ((h * 33) ^ l.charCodeAt(i)) >>> 0; return [h.toString(36), clip(l, 260)]; };
const code = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map((x) => A[x % A.length]).join(''); };
const listAll = async (env, prefix) => { let all = [], cursor; do { const r = await env.KV.list({ prefix, cursor, limit: 1000 }); all = all.concat(r.keys.map((k) => ({ key: k.name, ...(k.metadata || {}) }))); cursor = r.list_complete ? null : r.cursor; } while (cursor && all.length < 8000); return all; };
const body = async (req, max) => { const t = await req.text(); if (t.length > max) return null; try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };
const h_ = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HOMEVC = 26; // أول إصدار يفتح روابط الأسئلة على العنوان الجديد (HOME). قبل نشره تبقى روابط الأسئلة على القديم
const ENGVC = 31, LINKVC = 19; // أول إصدار يفتح روابط الأسئلة
const CERT = 'F5:52:6A:C6:79:F8:05:98:40:E6:5F:49:A1:7B:47:50:0E:27:10:89:FA:6B:FF:F0:66:D2:D6:F2:DA:41:D7:60'; // بصمة شهادة التوقيع العامة، وليست سراً
// عدّاد يومي: كل مرة حتى المئة، ثم عيّنة من كل عشر، كي لا تُستهلك كتابات KV المجانية
const bump = async (env, k, big, fn) => { const d = (await env.KV.getWithMetadata(k)).metadata || {}, w = big(d) < 100 ? 1 : Math.random() < 0.1 ? 10 : 0; if (!w) return; fn(d, w); await env.KV.put(k, '1', { metadata: d, expirationTtl: 400 * DAY }); };
// زيادة عدّاد: fam عائلة (pg زيارات، dl تنزيلات، ln روابط الأسئلة)، f الخانة. عند وجود D1 عدد دقيق، وإلا الطريقة القديمة
const add = (env, fam, f, q) => (env.DB ? tick(env, { [`${fam}.${f}`]: 1, ...(q ? { [`${fam}.q.${q}`]: 1 } : {}) }) : bump(env, `${fam}:${today()}`, (d) => d[f] || 0, (d, w) => { d[f] = (d[f] || 0) + w; if (q) { const t = d.q || {}; if (t[q] || Object.keys(t).length < 40) t[q] = (t[q] || 0) + w; d.q = t; } })).catch(() => {});
// يضم عدّادات D1 إلى سجلات الأيام القديمة بنفس الشكل: [{key:'pg:اليوم', a:.., q:{..}}]
const family = (fam, old, C) => { const o = {}; old.forEach((x) => { o[x.key] = { ...x, ...(x.q ? { q: { ...x.q } } : {}) }; }); C.forEach((r) => { if (!r.k.startsWith(fam + '.')) return; const key = `${fam}:${r.d}`, t = o[key] = o[key] || { key }, f = r.k.slice(fam.length + 1); if (f.startsWith('q.')) { t.q = t.q || {}; t.q[f.slice(2)] = (t.q[f.slice(2)] || 0) + r.n; } else t[f] = (t[f] || 0) + r.n; }); return Object.values(o); };
/* النشر المتدرّج: rel.pct نسبة الأجهزة، و rel.prev الإصدار المستقر للبقية. الهاتف نفسه يبقى في مجموعته كلما زادت النسبة */
const part = (id) => { let h = 5381; for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0; return (h >>> 3) % 100; };
const stable = (r) => ((r.pct || 100) < 100 ? r.prev || {} : r), pick = (r, id) => ((r.pct || 100) < 100 && !(id && part(id) < r.pct) ? r.prev || {} : r);
const SRC = { fb: 'فيسبوك', wa: 'واتساب', tg: 'تلغرام', ig: 'إنستغرام', yt: 'يوتيوب', in: 'لينكدإن', s: 'مشاركة من التطبيق', p: 'محضر مطبوع (QR)', q: 'سؤال تحدٍّ', g: 'بحث غوغل', x: 'مواقع أخرى', d: 'مباشر' };
const srcOf = (req, url, p) => { const a = p.slice(1); if (p !== '/' && SRC[a]) return a; const f = url.searchParams.get('f'); if (SRC[f]) return f; if (url.searchParams.get('s') === 'q') return 'q'; if (url.searchParams.has('fbclid')) return 'fb'; const h = (req.headers.get('referer') || '').replace(/^https?:\/\//, '').split('/')[0]; return !h || h === url.host ? 'd' : /facebook|fb\./.test(h) ? 'fb' : /whatsapp|wa\.me/.test(h) ? 'wa' : /telegram|t\.me/.test(h) ? 'tg' : /instagram/.test(h) ? 'ig' : /youtu/.test(h) ? 'yt' : /linkedin|lnkd/.test(h) ? 'in' : /google/.test(h) ? 'g' : 'x'; };
// أرقام صفحة التحميل: [الاسم، الأدوات، الدروس]. tests/eng.test.js يتأكد أنها مطابقة للتطبيق. القسم المغلق لا يُذكر
const ENGN = { me: ['الميكانيك', 62, 190], cv: ['المدني والمعماري', 24, 58], el: ['الكهرباء', 18, 34], og: ['النفط والغاز', 25, 39], cr: ['السيارات', 10, 21] };
const landText = (sw, vc) => {
  const on = Object.keys(ENGN).filter((i) => i === 'me' || (vc >= 32 && sw['eng_' + i] === true)), [t, l] = vc >= 32 ? on.reduce((a, i) => [a[0] + ENGN[i][1], a[1] + ENGN[i][2]], [0, 0]) : [58, 159], n = on.slice(1).map((i) => ENGN[i][0]), nl = vc >= 32 ? l - (vc < 49 ? 17 : 0) - (vc < 50 && on.includes('og') ? 9 : 0) : l; // دروس 3.9.9 و4.0 لا تُذكر قبل نشرها
  return { ttl: n.length ? 'تطبيق المهندس العربي' : 'تطبيق المهندس الميكانيكي بالعربي', ntl: t, nls: nl, forw: n.length ? 'للمهندسين' : 'للمهندس الميكانيكي', cov: n.length ? `${ENGN.me[0]} و${n.join(' و')}، ولكل اختصاص مسابقته وترتيبه` : 'مضخات ومسننات ولحام وأنابيب وتكييف' };
};
const ID = /^[\w-]{8,40}$/;
// صفحة السؤال لمن ليس لديه التطبيق. من لديه الإصدار الجديد يفتح أندرويد السؤال داخله قبل أن يصل إلى هنا
const qpage = ({ id, seed, q, on, rel, no, origin, old }) => {
  const ok = on && q, T = ok && q.a ? q.a : 'سؤال هندسي من زميلك', ready = (rel.code || 0) >= (/^(cv|el|og|cr)-/.test(id) ? ENGVC : LINKVC), url = `${origin}/q/${id}.${seed}`, tx = (s) => h_(s).replace(/\u2066(.*?)\u2069/g, '<bdi dir="ltr">$1</bdi>');
  const back = encodeURIComponent(url + '?no=1'), open = `intent://${`${old}/q/${id}.${seed}`.replace(/^https:\/\//, '')}#Intent;scheme=https;package=com.makanona.warsha;S.browser_fallback_url=${back};end`;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>هل تعرف الجواب؟ ورشة المهندس</title><meta name="robots" content="noindex"><meta property="og:title" content="🏆 هل تعرف الجواب؟"><meta property="og:description" content="${h_(T.replace(/[\u2066\u2069]/g, ''))}"><meta property="og:image" content="${origin}/icon.png"><link rel="icon" href="/icon.png">
<style>:root{color-scheme:light dark;--bg:#eef1ec;--card:#fff;--ink:#14211f;--mut:#465652;--line:#cbd4cf;--blue:#1553c7;--on:#fff;--info:#dcebfa}@media(prefers-color-scheme:dark){:root{--bg:#101b1a;--card:#182624;--ink:#eef4f2;--mut:#a9bab5;--line:#33443f;--blue:#7fb0ff;--on:#0f1a19;--info:#12324f}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.7 system-ui,"Noto Sans Arabic",Tahoma,sans-serif}main{max-width:520px;margin:0 auto;padding:16px}header{display:flex;align-items:center;gap:12px;margin-bottom:12px}header img{width:52px;height:52px;border-radius:14px}header b{font-size:20px}header span{display:block;color:var(--mut);font-size:15px;line-height:1.4}.c{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:12px}h1{font-size:21px;line-height:1.6;margin:0}ol{list-style:none;margin:12px 0 0;padding:0;counter-reset:o}li{counter-increment:o;display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin-top:8px;font-weight:600}li::before{content:counter(o);color:var(--blue);font-weight:700}p{margin:0 0 8px}.s{color:var(--mut);font-size:15px}.v{background:var(--info);border-radius:12px;padding:10px 14px;margin:12px 0 0}a.b{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:14px;font-weight:700;text-decoration:none;margin-bottom:10px;border:1px solid var(--blue);color:var(--blue)}a.go{background:var(--blue);color:var(--on)}</style></head><body><main>
<header><img src="/icon.png" alt=""><div><b>ورشة المهندس</b><span>${ok ? 'زميلك يتحداك: ' + tx(q.c) : 'أدوات ودروس ومسابقات هندسية بالعربي'}</span></div></header>
${no ? '<div class="c"><p><b>نسختك من التطبيق لا تفتح الروابط بعد.</b></p><p class="s">افتح التطبيق واضغط «تحديث» أعلى الشاشة، ثم اضغط الرابط مرة ثانية.</p></div>' : ''}
<div class="c">${ok ? `${q.t ? `<p>${tx(q.t)}</p>` : ''}<h1>${tx(T)}</h1>${q.o ? `<ol>${q.o.map((x) => `<li><span>${tx(x)}</span></li>`).join('')}</ol>` : ''}${q.n ? '<p class="v">الأرقام والخيارات في الصورة التي وصلتك مع الرابط.</p>' : q.p ? '<p class="v">رسم السؤال في الصورة التي وصلتك مع الرابط.</p>' : ''}` : '<h1>هذا السؤال غير متاح الآن</h1><p class="s">في التطبيق مئات الأسئلة غيره.</p>'}</div>
${rel.name ? `<a class="b go" href="/?s=q">📥 احصل على التطبيق${ok ? ' وأجب' : ''}</a>` : '<div class="c"><p>التطبيق لم يُنشر للجميع بعد. اطلبه من زميلك.</p></div>'}${ok ? `<a class="b" href="${h_(open)}">عندي التطبيق، افتح السؤال</a>` : ''}
<p class="s">${rel.name && ok && ready ? 'على أندرويد: بعد التثبيت ارجع إلى الرسالة واضغط الرابط مرة ثانية، فيفتح السؤال نفسه. ' : ''}مجاني، لأندرويد وآيفون.</p></main></body></html>`;
};
// رابط التجربة الخاص: يعرض للأدمن ومن يرسله إليهم النسخة التي تنتظر النشر. مشتق من كلمة سر اللوحة ولا يكشفها
const peek = async (env) => { if (!env.ADMIN_KEY) return ''; const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.ADMIN_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('warsha preview link')); return [...new Uint8Array(s)].slice(0, 9).map((x) => x.toString(16).padStart(2, '0')).join(''); };
const asset = async (env, origin, f) => { try { const r = env.ASSETS && await env.ASSETS.fetch(new Request(origin + f)); return r && r.ok ? r : null; } catch (e) { return null; } };
// نسخة المتصفح المطابقة للإصدار المنشور، أو أحدث نسخة أقدم منه. لا تسبق النشر أبداً
const webOf = async (env, origin, vc) => { if (!vc) return null; const r = await asset(env, origin, '/l/list.json'); try { return r ? (await r.json()).filter((x) => x.c <= vc).sort((a, b) => b.c - a.c)[0] || null : null; } catch (e) { return null; } };
// ما يراه الزائر: المنشور، أو المنتظر لمن معه رابط التجربة
/* روابط المراجعة. rev: {og:{k الرمز، t}, .., all}. rv:<رقم المراجع> سجله، و rn:<رقم المراجع>:<رقم> ملاحظة: s 0 جديدة، 1 أُصلحت، 2 مرفوضة، و r الرد */
const SECT = ['og', 'cv', 'el', 'cr', 'all'], OFFRV = ['telemetry', 'feedback', 'rating', 'langq', 'rank', 'contact', 'acc', 'ask1', 'remind', 'autosave', 'welcome', 'tour', 'link'], NMS = { og: 'قسم النفط والغاز', cv: 'قسم المدني والمعماري', el: 'قسم الكهرباء', cr: 'قسم السيارات', all: 'كل الأقسام' };
const revOf = async (env, k) => { if (!/^[A-Z2-9]{12}$/.test(k || '')) return null; const R = await get(env, 'rev', {}), e = SECT.find((x) => R[x] && R[x].k === k); return e ? { e, k } : null; };
const revWeb = async (env, origin) => { const [r, c] = await Promise.all([rel_(env), get(env, 'candidate', {})]); return webOf(env, origin, Math.max(r.code || 0, c.code || 0)); };
const revCfg = async (env, web) => { const c = await config(env), sw = { ...c.switches }; OFFRV.forEach((k) => { sw[k] = false; }); ['cv', 'el', 'og', 'cr'].forEach((k) => { sw['eng_' + k] = true; }); return { now: Date.now(), web, link: '', share: '', qoff: await get(env, 'qoff', {}), minVersion: 0, switches: sw, latestVersion: 0, latestName: '', latestUrl: '', whatsNew: '', announcements: [], rvd: await get(env, 'rvd', {}), ...(((await get(env, 'soon', null)) || {}).L ? { soon: (await get(env, 'soon', null)).L } : {}) }; };
const vals = async (env, p) => (await rows(env, 'SELECT k,v FROM kv WHERE k>=? AND k<? ORDER BY k', p, p + '\uffff')).filter((r) => r.v).map((r) => ({ key: r.k, ...JSON.parse(r.v) }));
const live = async (req, env, url) => { const t = url.searchParams.get('t') || '', own = !!t && t === await peek(env), [rel, cand] = await Promise.all([rel_(env), own ? get(env, 'candidate', {}) : {}]), r = own ? ((cand.code || 0) > (rel.code || 0) ? cand : rel) : stable(rel); return { own, t: own ? t : '', r, web: await webOf(env, url.origin, r.code) }; };
const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram/i;
// «ما الجديد» لصاحب الإصدار vc حتى المنشور: كل ما فاته دفعة واحدة. نص الأدمن إن عدّله يحل محل ما بعد الإصدار الذي نُشر قبله
const fresh = (N, l, vc, sw) => {
  const since = (to) => { const R = N.filter((r) => r.c > vc && r.c <= to).reverse().map((r) => ({ n: r.n, u: [...(r.u || []), ...Object.entries(r.x || {}).filter(([k]) => sw['eng_' + k] === true).map((q) => q[1])] })).filter((r) => r.u.length); return R.map((r) => (R.length > 1 ? `الإصدار ${r.n}\n` : '') + r.u.map((x) => '• ' + x).join('\n')).join('\n\n'); };
  if (!vc || vc >= l.code) return l.notes || ''; if (l.own) return [l.notes, vc < l.base ? since(l.base) : ''].filter(Boolean).join('\n\n'); return since(l.code) || l.notes || '';
};
const page = (env, k) => add(env, 'pg', k);
// البلد من عنوان الإنترنت. x-cc يضعه عنوان الصفحة العام عند التمرير
const ccOf = (req) => { const c = String((req.cf && req.cf.country) || req.headers.get('x-cc') || req.headers.get('cf-ipcountry') || '').toUpperCase(); return /^[A-Z]{2}$/.test(c) && c !== 'XX' ? c : ''; };

// حذف طلبه صاحب البيانات: من القاعدتين، حتى لا تبقى نسخة في القديمة
const purge = async (env, k) => { await env.KV.delete(k); if (env.OLDKV) await env.OLDKV.delete(k).catch(() => {}); };
const rows = async (env, q, ...v) => (env.DB ? (await env.DB.prepare(q).bind(...v).all()).results : []);
// ملخص الأمس لهاتف الأدمن
const digest = async (env) => { const d = today(1), [C, ms, cr] = await Promise.all([rows(env, "SELECT k,n FROM cnt WHERE d=? AND k NOT LIKE 'ln.%' AND k NOT LIKE 'cap.%'", d), listAll(env, 'ms:'), listAll(env, 'crash:')]), n = (r) => C.filter((x) => r.test(x.k)).reduce((a, x) => a + x.n, 0); return { d, rv: ((await rows(env, "SELECT COUNT(*) n FROM kv WHERE k>='rn:' AND k<'rn;' AND v LIKE '{\"s\":0,%'"))[0] || {}).n || 0, new: n(/^new$/), act: n(/^act$/), vis: n(/^pg\.[aio]$/), dl: n(/^dl\.(new|link)$/), msg: ms.reduce((a, x) => a + (x.un || 0), 0), crash: cr.filter((x) => Date.now() - x.ts < DAYMS).length }; };

const ACC = accounts({ json, get, put, clip, code, room, purge, vals, LABELS });
// التنزيل الواحد يبدأ أحياناً مرات: محاولة معاد، أو مدير تنزيل، أو برنامج يعاين الرابط. يُحسب مرة كل نصف ساعة للعنوان والمتصفح نفسيهما
const GOT = new Map(); const again = (req) => { const ip = req.headers.get('cf-connecting-ip'), ua = req.headers.get('user-agent') || ''; if (BOT.test(ua)) return true; if (!ip) return false; const k = ip + ua, t = GOT.get(k) || 0; if (GOT.size > 5000) GOT.clear(); GOT.set(k, Date.now()); return Date.now() - t < 18e5; };

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), HOME = env.HOME || url.origin, OLD = env.OLD || url.origin, admin0 = isAdmin(req, env), p = url.pathname.replace(/\/+$/, '') || '/', m = req.method;
    if (env.DB) env = { ...env, OLDKV: env.KV, KV: dbkv(env.DB, env.KV, admin0) };
    if (m === 'POST' && !p.startsWith('/admin/') && p !== '/tg/hook' && flood(req, 'w', 90)) return json({ ok: false, error: 'طلبات كثيرة' }, 429);

    // دعوة مراجعة: صفحة المتصفح بآخر إصدار ولو لم يُنشر، وكل الأقسام مفتوحة، بذاكرة منفصلة وبلا إحصائيات
    const rv = /^\/r\/([A-Z2-9]{12})(\/(?:img|font)\/[\w.-]+)?$/.exec(p);
    if (rv && m === 'GET') {
      const w = await revWeb(env, url.origin); if (rv[2]) { const r = w && await asset(env, url.origin, `/a/${w.b}${rv[2]}`); return r ? new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'public, max-age=3600' } }) : json({ error: 'not found' }, 404); }
      if (!url.pathname.endsWith('/')) return Response.redirect(`${url.origin}${p}/`, 302); const R = await revOf(env, rv[1]), H = { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex' } }, ti = R ? `دعوة لمراجعة ${NMS[R.e]}` : 'انتهت هذه الدعوة';
      const f = R && w && w.c > 46 && !BOT.test(req.headers.get('user-agent') || '') && await asset(env, url.origin, `/a/${w.b}/shell.txt`);
      if (!f) return new Response(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${ti}</title><meta property="og:title" content="${ti}"><meta property="og:description" content="ورشة المهندس: افتح الرابط واكتب ملاحظاتك، بلا تثبيت."><meta property="og:image" content="${HOME}/m/og.jpg"><body style="font:18px/1.8 Tahoma,sans-serif;padding:32px;text-align:center"><h1 style="font-size:24px">${ti}</h1><p>${R ? 'المراجعة غير متاحة الآن. جرّب بعد قليل.' : 'اطلب رابطاً جديداً ممن دعاك.'}</p><p><a href="/">صفحة التطبيق</a></p>`, { ...H, status: R ? 200 : 410 });
      const V = JSON.stringify({ k: R.k, e: R.e, cfg: await revCfg(env, w) }).replace(/</g, '\\u003c');
      return new Response((await f.text()).replace('<script>window.WEB=', () => `<script>window.REV=${V}</script><script src="/a/${w.b}/review.js"></script><script>window.WEB=`).replace(/<link rel="manifest"[^>]*>/, '').replace(/<title>[^<]*<\/title>/, `<title>${ti}</title>`), H);
    }
    if (p === '/rv' && m === 'POST') {
      const b = await body(req, 5000), R = b && await revOf(env, b.k); if (!b || !ID.test(b.id || '')) return json({ ok: false }, 400); if (!R) return json({ ok: false, gone: 1 }, 410);
      const K = 'rv:' + b.id, now = Date.now(), int = (v, a, z) => Math.max(a, Math.min(z, v | 0)); let r = await get(env, K, null); const save = () => put(env, K, r), sn = () => { if (b.seen && typeof b.seen === 'object') { r.seen = {}; for (const k of ['me', 'cv', 'el', 'og', 'cr']) if (b.seen[k] > 0) r.seen[k] = int(b.seen[k], 0, 999); } };
      if (b.a === 'join') { const nm = clip(b.nm, 40).trim(), sp = clip(b.sp, 40).trim(); if (!nm || !sp) return json({ ok: false, error: 'اكتب اسمك واختصاصك.' }, 400); if (!r && !(await room(env, 'rvj', 200))) return json({ ok: false, error: 'العدد مكتمل اليوم. جرّب غداً.' }, 429); r = { ts: now, n: 0, ...(r || {}), e: R.e, nm, sp, yr: int(b.yr, 0, 2), o: now }; await save(); }
      else if (!r) return json({ ok: false, error: 'أعد فتح الرابط واكتب اسمك.' }, 404);
      else if (b.a === 'note') { const x = clip(b.x, 600).trim(); if (x.length < 3) return json({ ok: false, error: 'اكتب الملاحظة أولاً.' }, 400); if (r.n >= 300 || !(await room(env, 'rvn', 2000))) return json({ ok: false, error: 'وصلت ملاحظاتك. أكمل غداً من فضلك.' }, 429);
        await put(env, `rn:${b.id}:${now.toString(36)}${Math.random().toString(36).slice(2, 5)}`, { s: 0, ts: now, e: ['me', 'cv', 'el', 'og', 'cr'].includes(b.e) ? b.e : 'me', p: clip(b.p, 60).replace(/[^\w-]/g, ''), t: clip(b.t, 160), y: int(b.y, 0, 3), x }); r.n++; r.o = now; await save(); }
      else if (b.a === 'done') { r.done = { st: int(b.st, 1, 5), rd: int(b.rd, 0, 2), x: clip(b.x, 600).trim(), ts: now }; r.o = now; sn(); await save(); }
      else if (b.a === 'seen' || b.a === 'hi') { sn(); if (b.a === 'seen' || now - (r.o || 0) > 6e5) { r.o = now; await save(); } }
      else return json({ ok: false }, 400);
      return json({ ok: true, list: (await vals(env, `rn:${b.id}:`)).map(({ e, t, y, x, s, r: q }) => ({ e, t, y, x, s, r: q })) });
    }

    if (p === '/config' && m === 'GET') {
      if (url.searchParams.has('rv')) { const R = await revOf(env, url.searchParams.get('rv')); return json(R ? await revCfg(env, await revWeb(env, url.origin)) : { gone: 1, switches: {}, announcements: [] }); }
      const admin = admin0, Q = url.searchParams, id = req.headers.get('x-dev') || '', pv = Q.has('t') ? await live(req, env, url) : null, [c, full, cand, ann, qoff, poll, ms, soon, rvd] = await Promise.all([config(env), rel_(env), admin ? get(env, 'candidate', {}) : {}, get(env, 'ann', []), get(env, 'qoff', {}), get(env, 'poll', null), req.headers.get('x-ms') && ID.test(id) ? env.KV.getWithMetadata('ms:' + id) : null, get(env, 'soon', null), get(env, 'rvd', {})]), N = await get(env, 'notes', []);
      const l = admin ? ((cand.code || 0) > (full.code || 0) ? cand : full) : pv ? pv.r : pick(full, id), web = pv ? pv.web : await webOf(env, url.origin, pick(full, id).code), vc = +Q.get('vc') || 0, os = Q.get('os') || 'android', sp = Q.get('sp'), es = (Q.get('e') || '').split('.');
      const mine = (a) => { const t = a.to; return !t || admin || ((!t.sp || t.sp === sp) && (!t.e || es.includes(t.e)) && (!t.os || t.os === os) && (!t.lt || (vc > 0 && vc < t.lt))); }; // الإعلان الموجّه لا يصل إلى إصدار قديم لا يخبرنا بالاختصاص
      const out = { now: Date.now(), link: full.name ? HOME + '/s' : '', ...(web ? { web } : {}), share: `${(l.code || 0) >= HOMEVC ? HOME : OLD}/q/`, qoff, minVersion: c.minVersion, switches: c.switches, latestVersion: l.code || 0, latestName: l.name || '', latestUrl: l.name ? `${url.origin}/apk?v=${encodeURIComponent(l.name)}` : '', whatsNew: fresh(N, l, vc, c.switches || {}), ...(admin && l.dev ? { devNotes: l.dev } : {}), announcements: ann.filter(mine).slice(0, 30), ...(soon && soon.L ? { soon: soon.L } : {}), ...(Object.keys(rvd).length ? { rvd } : {}), ...(poll && poll.id ? { poll: { id: poll.id, q: poll.q, o: poll.o } } : {}), ...(ms && ms.metadata && ms.metadata.ur ? { msg: ms.metadata.ur } : {}), ...(admin && env.DB ? { adm: await digest(env) } : {}), ...(await ACC.pub(env, c.switches.acc)) }, tok = req.headers.get('x-acc');
      return json(tok && id ? await ACC.apply(env, ctx, id, tok, out) : out);
    }
    // يخبر أندرويد أن التطبيق هو صاحب هذه الروابط
    if (p === '/.well-known/assetlinks.json') return json([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: 'com.makanona.warsha', sha256_cert_fingerprints: [CERT] } }]);
    const ql = m === 'GET' && p.match(/^\/q\/([\w-]{1,30})\.(\d{1,10})$/);
    if (ql) {
      const [c, rel, off, r] = await Promise.all([config(env), rel_(env), get(env, 'qoff', {}), env.ASSETS ? env.ASSETS.fetch(new Request(`${url.origin}/w/${ql[1]}.json`)).catch(() => null) : null]);
      let q = null; try { q = r && r.ok && !off[ql[1]] ? await r.json() : null; } catch (e) { /* سؤال غير معروف */ }
      const bot = BOT.test(req.headers.get('user-agent') || ''), no = url.searchParams.has('no');
      if (!bot && !no && q) ctx.waitUntil(add(env, 'ln', 'op', ql[1]));
      return new Response(qpage({ id: ql[1], seed: ql[2], q, on: c.switches.link && c.switches.quiz && (!/^(cv|el|og|cr)-/.test(ql[1]) || c.switches['eng_' + ql[1].slice(0, 2)]), rel, no, origin: url.origin, old: OLD }), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'", 'referrer-policy': 'no-referrer' } });
    }
    // الرابط الثابت للتنزيل. الزائر يستلم الملف من هنا مباشرة، والتحديث من داخل التطبيق (v) يحوَّل إلى المستودع
    if (p === '/apk' && m === 'GET') {
      const [L, cand] = await Promise.all([live(req, env, url), get(env, 'candidate', {})]), rel = await rel_(env), v = url.searchParams.get('v');
      const name = v && (v === rel.name || v === cand.name || (rel.prev && v === rel.prev.name)) ? v : L.r.name; if (!name) return Response.redirect(url.origin + '/', 302);
      const rg = req.headers.get('range'), w = v ? 'update' : url.searchParams.get('s') === 'q' ? 'link' : 'new';
      if (!L.own && (!rg || /^bytes=0-/.test(rg)) && !again(req)) ctx.waitUntil(Promise.all([add(env, 'dl', w), v ? 0 : tick(env, { ['srd.' + srcOf(req, url, '/')]: 1, ['cd.' + (ccOf(req) || '??')]: 1 }).catch(() => {})]));
      if (!v) try {
        const r = await fetch(apk(name), { headers: { 'user-agent': 'warsha', ...(rg ? { range: rg } : {}) } });
        if (r.ok) { const h = new Headers({ 'content-type': 'application/vnd.android.package-archive', 'content-disposition': `attachment; filename="warsha-${name}.apk"`, 'cache-control': 'no-store', 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' }); for (const k of ['content-length', 'content-range', 'etag']) if (r.headers.get(k)) h.set(k, r.headers.get(k)); return new Response(r.body, { status: r.status, headers: h }); }
      } catch (e) { /* يبقى التحويل */ }
      return new Response(null, { status: 302, headers: { location: apk(name), 'cache-control': 'no-store' } });
    }
    // صفحة التحميل لأندرويد وآيفون. نصها في worker/web/land.html
    if ((p === '/' || (p !== '/q' && SRC[p.slice(1)])) && m === 'GET') {
      if (url.origin === OLD && HOME !== OLD) return Response.redirect(`${HOME}${p}${url.search}`, 302); // العنوان القديم يوصل إلى الجديد
      const [L, f] = await Promise.all([live(req, env, url), asset(env, url.origin, '/l/land.txt')]); if (!f) return L.r.name ? new Response(null, { status: 302, headers: { location: '/apk' } }) : json({ error: 'لا يوجد إصدار منشور بعد' }, 404);
      const ua = req.headers.get('user-agent') || '', os = /iPhone|iPad|iPod/.test(ua) ? 'ios' : 'android', tq = L.t ? '?t=' + L.t : '', nonce = code(), src = srcOf(req, url, p), q = src === 'q';
      if (!BOT.test(ua) && !L.own) ctx.waitUntil(Promise.all([page(env, os === 'ios' ? 'i' : /Android/.test(ua) ? 'a' : 'o'), tick(env, { ['src.' + src]: 1, ['cv.' + (ccOf(req) || '??')]: 1 }).catch(() => {})]));
      const V = { ...landText((await config(env)).switches, L.r.code || 0), os, st: L.r.name ? 'ready' : 'soon', web: L.web ? 1 : 0, vn: h_(L.r.name || ''), origin: url.origin, tq, ta: (src === 'd' || q ? '' : '&f=' + src) + (L.t ? '&t=' + L.t : ''), nonce, robots: L.r.name && !L.own ? '' : '<meta name="robots" content="noindex">', manifest: os === 'ios' && L.web ? `<link rel="manifest" href="/app/m.json${tq}"><meta name="apple-mobile-web-app-capable" content="yes">` : '', chrome: `intent://${url.host}/${tq}#Intent;scheme=https;package=com.android.chrome;end` };
      let t = await f.text(); if (q) t = t.replaceAll('/apk?s=p', '/apk?s=q'); t = t.replace(/\{\{(\w+)\}\}/g, (x, k) => (k in V ? V[k] : ''));
      return new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': `default-src 'none'; img-src 'self'; media-src 'self'; font-src 'self'; manifest-src 'self'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'` } });
    }
    if (p === '/terms' && m === 'GET') { const f = await asset(env, url.origin, '/l/terms.txt'); return f ? new Response(await f.text(), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600' } }) : json({ error: 'not found' }, 404); }
    if (p === '/privacy' && m === 'GET') { const f = await asset(env, url.origin, '/l/privacy.txt'); return f ? new Response(await f.text(), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600', 'content-security-policy': "default-src 'none'; img-src 'self'; font-src 'self'; style-src 'unsafe-inline'" } }) : json({ error: 'not found' }, 404); }
    // سفاري لا يشغّل الفيديو إلا إذا أجاب السيرفر على الأجزاء
    if (p === '/ad.mp4' && m === 'GET') {
      const f = await asset(env, url.origin, '/m/ad.bin'); if (!f) return json({ error: 'not found' }, 404); const b = await f.arrayBuffer(), n = b.byteLength, r = (req.headers.get('range') || '').match(/^bytes=(\d*)-(\d*)$/), h = { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400' };
      if (!r || (!r[1] && !r[2])) return new Response(b, { headers: h }); const s = r[1] ? +r[1] : Math.max(0, n - +r[2]), e = r[1] && r[2] ? Math.min(+r[2], n - 1) : n - 1; if (s > e || s >= n) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
      return new Response(b.slice(s, e + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${s}-${e}/${n}` } });
    }
    // نسخة المتصفح والآيفون. ملفاتها ثابتة في /a/ وتُصنع بالأداة tools/web.js
    if ((p === '/app' || p.startsWith('/app/')) && m === 'GET') {
      if (url.pathname === '/app') return Response.redirect(`${url.origin}/app/${url.search}`, 302); const L = await live(req, env, url), q = L.t ? '?t=' + L.t : '';
      if (p === '/app/m.json') return new Response(JSON.stringify({ name: 'ورشة المهندس', short_name: 'ورشة المهندس', lang: 'ar', dir: 'rtl', id: '/app/', start_url: '/app/' + q, scope: '/app/', display: 'standalone', background_color: '#f6f8fc', theme_color: '#f6f8fc', icons: [192, 512].map((x) => ({ src: `/m/i${x}.png`, sizes: `${x}x${x}`, type: 'image/png' })) }), { headers: { 'content-type': 'application/manifest+json; charset=utf-8', 'cache-control': 'no-store' } });
      if (p === '/app') { const f = L.web && await asset(env, url.origin, `/a/${L.web.b}/shell.txt`); if (!f) return Response.redirect(url.origin + '/', 302); if (!L.own && !BOT.test(req.headers.get('user-agent') || '')) ctx.waitUntil(page(env, 'w')); const t = (await f.text()).replace('/app/m.json', '/app/m.json' + q); return new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } }); }
      const f = L.web || (await webOf(env, url.origin, 1e9)); const r = f && /^\/app\/(img|font)\/[\w.-]+$/.test(p) && await asset(env, url.origin, `/a/${f.b}${p.slice(4)}`); return r ? new Response(r.body, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'cache-control': 'public, max-age=3600' } }) : json({ error: 'not found' }, 404);
    }
    if (p === '/ping' && m === 'POST') {
      const b = await body(req, 8000); if (!b || !/^[\w-]{8,40}$/.test(b.id || '')) return json({ ok: false }, 400);
      const cc = ccOf(req), now = Date.now(), nm = clip(b.name, 40).trim(), wa = /^\+[1-9]\d{7,14}$/.test(b.tel || '') ? b.tel : '', lg = /^[a-z]{2,3}$/.test(b.lg || '') ? b.lg : '', o = Math.min(+b.open || 0, now); // o آخر فتح للتطبيق، nm الاسم الذي كتبه المستخدم
      const prev = /^[\w-]{8,40}$/.test(b.prev || '') && b.prev !== b.id ? 'dev:' + b.prev : '', first = Math.min(+b.first || now, now); let old = (await env.KV.getWithMetadata('dev:' + b.id)).metadata;
      const po = prev ? (await env.KV.getWithMetadata(prev)).metadata : null; // انتقال من الرقم العشوائي القديم إلى رقم الهاتف الثابت
      const f = Math.min(...[old, po].filter(Boolean).map((x) => x.f || now), first), li = old ? old.fi || old.f : 0, re = !po && old && first > li + 6e4, rn = ((old && old.rn) || 0) + ((po && po.rn) || 0) + (re ? 1 : 0); // re: تثبيت جديد لهاتف نعرفه
      // أجوبة الأسئلة والدروس المفتوحة، مجمّعة بلا اسم ولا رقم. عند الازدحام عيّنة من الأجهزة تكفي للنسب
      if (env.DB && b.qa && typeof b.qa === 'object') {
        const L = Object.entries(b.qa).filter(([k, n]) => /^[oxlfrvgk]\.[\w-]{1,30}$/.test(k) && n > 0).slice(0, 40), few = L.filter(([k]) => /^[frvgk]/.test(k)), many = L.filter(([k]) => !/^[frvgk]/.test(k)), a = many.length ? await countOf(env, 'act') : 0;
        // الآراء (f 👍👎، r نجوم، v استطلاع، g الإنكليزية) تُعد كلها بلا عيّنة، وصوت واحد في المرة
        const T = Object.fromEntries([...few.map(([k, n]) => [k, k[0] === 'f' ? Math.min(n | 0, 3) : k[0] === 'k' ? Math.min(n | 0, 500) : 1]) // k قياس التعلم: مجموع لا صوت
         , ...(Math.random() < 500 / Math.max(500, a) ? many.map(([k, n]) => [k, Math.min(n | 0, 50)]) : [])]); if (Object.keys(T).length) ctx.waitUntil(tick(env, T, today().slice(0, 7)).catch(() => {}));
      }
      if (old && !po && !re && (old.c || !cc) && old.vc === (b.vc | 0) && !old.ad === !b.admin && (old.nm || '') === nm && (old.wa || '') === wa && (!lg || old.lg === lg) && now - old.ts < (o > (old.o || 0) ? 5 : 20) * 3600e3) return json({ ok: true }); // لا كتابة بلا داعٍ: الحد المجاني 1000 كتابة يومياً
      const use = {}; let sz = 0; Object.entries(b.use && typeof b.use === 'object' ? b.use : {}).filter(([k, n]) => /^\w{2,14}$/.test(k) && Number.isFinite(n)).sort((x, y) => y[1] - x[1]).some(([k, n]) => { n = Math.min(n | 0, 99999); sz += k.length + String(n).length + 4; if (sz > 500) return true; use[k] = n; }); // حد بيانات KV 1024 بايت
      await env.KV.put('dev:' + b.id, '1', { metadata: { vc: b.vc | 0, vn: clip(b.vn, 12), model: clip(b.model, 40), a: clip(b.android, 6), f, ...(first !== f ? { fi: first } : {}), ...(rn ? { rn } : {}), ts: now, ...(o ? { o } : {}), ...(nm ? { nm } : {}), ...(wa ? { wa } : {}), ...(lg ? { lg } : {}), ad: b.admin ? 1 : 0, rt: b.root ? 1 : 0, ...(cc || (old && old.c) ? { c: cc || old.c } : {}), use }, expirationTtl: 180 * DAY }); if (po) await env.KV.delete(prev);
      ctx.waitUntil(tick(env, { new: old || po ? 0 : 1, act: old && new Date(old.ts).toISOString().slice(0, 10) === today() ? 0 : 1 }).catch(() => {}));
      if (env.DB && Math.random() < 0.002) ctx.waitUntil(env.DB.batch([env.DB.prepare('DELETE FROM kv WHERE x>0 AND x<=?').bind(Math.floor(now / 1000)), env.DB.prepare("DELETE FROM cnt WHERE k LIKE 'cap.%' AND d<?").bind(today(3))]).catch(() => {}));
      return json({ ok: true });
    }
    /* ترتيب المتسابقين: يدخله من أكمل تحدي اليوم باسم طراز هاتفه (au) حتى يكتب اسمه، فأول اسم حر بلا انتظار. المعرّف عشوائي ولا يظهر لأحد غير الأدمن.
       يرسل الهاتف نقاط أيامه {يوم: نقاط}، والسيرفر يحسب: أول نتيجة لليوم ثابتة، والحد 90 لليوم، وأفضل 5 أيام من 7. الأسبوع يبدأ السبت بتوقيت دمشق.
       القائمة تُحسب مرة كل ربع ساعة: حد KV المجاني 1000 كتابة و1000 قراءة قوائم يومياً */
    if (p === '/rank' && m === 'POST') {
      const b = await body(req, 3000), adm = isAdmin(req, env); if (!b || !/^[\w-]{8,40}$/.test(b.id || '')) return json({ ok: false }, 400);
      const SW = (await config(env)).switches, e = /^(cv|el|og|cr)$/.test(b.e) ? '.' + b.e : ''; if (!SW.rank || (e && !adm && !SW['eng_' + b.e])) return json({ ok: false }, 403); // e: لكل اختصاص قائمته، والميكانيك بلا لاحقة
      const RP = `rk${e}:`, BK = 'rkboard' + e, WK = 'rkwin' + e, isK = (k) => typeof k === 'string' && k.startsWith(RP) && /^[\w-]{8,40}$/.test(k.slice(RP.length));
      const now = Date.now(), td = Math.floor((now + 108e5) / DAYMS), wk = Math.floor((td - 2) / 7), d0 = wk * 7 + 2, late = now + 108e5 - d0 * DAYMS < 2 * DAYMS, key = RP + b.id; let gone = '', mg = null;
      if (Array.isArray(b.merge)) { const [f, t] = b.merge.map(String); if (!adm || f === t || !isK(f) || !isK(t)) return json({ ok: false }, 401); const F = (await env.KV.getWithMetadata(f)).metadata, T = (await env.KV.getWithMetadata(t)).metadata; if (F && F.s && T && T.s) { const at = (x, w) => x.w === w ? x.s : x.w === w + 1 ? x.p7 || Z7 : Z7, mix = (w) => at(F, w).map((v, i) => (v >= 0 ? v : at(T, w)[i])); mg = { ...T, ...(T.au && !F.au ? { n: F.n, au: undefined } : {}), w: wk, s: mix(wk), p7: mix(wk - 1), ts: now }; mg = [t, JSON.parse(JSON.stringify(mg))]; await env.KV.put(t, '1', { metadata: mg[1], expirationTtl: 180 * DAY }); await env.KV.delete(f); gone = f; const W = await get(env, WK, []); if (W.some((x) => x.top.some((y) => y.k === f))) await put(env, WK, W.map((x) => ({ ...x, top: x.top.map((y) => (y.k === f ? { ...y, k: t } : y)) }))); } }
      const old = mg && mg[0] === key ? mg[1] : (await env.KV.getWithMetadata(key)).metadata, had = old && old.s ? old : null;
      if (b.hide) { if (!adm || !isK(b.hide)) return json({ ok: false }, 401); const h = (await env.KV.getWithMetadata(b.hide)).metadata; if (h) await env.KV.put(b.hide, '1', { metadata: { ...h, hid: 1 }, expirationTtl: 180 * DAY }); gone = b.hide; }
      if (b.off) { if (had && had.hid) await env.KV.put(key, '1', { metadata: { n: '', w: wk, s: Z7, ps: 0, ts: now, hid: 1 }, expirationTtl: 180 * DAY }); else await purge(env, key); gone = key; }
      let q = null, wait = 0; if (!b.off) {
        const nm = clip(b.name, 24).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069#]/g, '').trim(); if (nm.length >= 2) {
          const cur = had && had.w === wk ? had.s.slice() : Z7.slice(), prv = had ? (had.w === wk ? (had.p7 || Z7) : had.w === wk - 1 ? had.s : Z7).slice() : Z7.slice();
          Object.entries(b.d && typeof b.d === 'object' ? b.d : {}).slice(0, 20).forEach(([k, v]) => { k = +k; v = +v; if (!Number.isInteger(k) || k > td || !(v >= 0 && v <= CHMAX && v % 10 === 0)) return; const i = k - d0; if (i >= 0 && i < 7) { if (cur[i] < 0) cur[i] = v; } else if (late && i >= -7 && i < 0 && prv[i + 7] < 0) prv[i + 7] = v; });
          q = { n: nm, w: wk, s: cur, p7: prv, ts: now, ...(had && had.hid ? { hid: 1 } : {}), ...(had && had.cn ? { cn: had.cn, on: had.on } : {}), ...((b.auto && (!had || had.au)) || (had && had.au && had.n === nm) ? { au: 1 } : {}) };
          if (had && had.n && had.n !== nm && !had.au) { const left = (had.cn || 0) + 7 * DAYMS - now; if (left > 0) { q.n = had.n; wait = Math.ceil(left / DAYMS); } else { q.cn = now; q.on = had.n; } }
          if (!had || had.n !== q.n || !had.au !== !q.au || had.w !== wk || JSON.stringify([had.s, had.p7]) !== JSON.stringify([cur, prv])) await env.KV.put(key, '1', { metadata: q, expirationTtl: 180 * DAY });
        } }
      let c = await get(env, BK, null);
      if (!c || mg || now - c.ts > 9e5 || c.wk !== wk) {
        const L = (await listAll(env, RP)).map((x) => (mg && x.key === mg[0] ? { key: x.key, ...mg[1] } : x)).filter((x) => x.key !== gone).filter((x) => x.s && !x.hid && x.n), row = (x, p) => ({ k: x.key, n: x.n, p, ...(x.cn && now - x.cn < 7 * DAYMS ? { ch: 1, on: x.on } : {}) }), srt = (l) => l.sort((x, y) => y.p - x.p);
        c = { ts: now, wk, n: 0, week: srt(L.filter((x) => x.w === wk && x.s.some((v) => v >= 0)).map((x) => row(x, best5(x.s)))) }; c.n = c.week.length; c.week = c.week.slice(0, 300);
        // أبطال الأسبوع الماضي: يُثبّتون بعد مهلة 48 ساعة للنتائج المتأخرة
        const W = await get(env, WK, []); if (!late && !W.some((x) => x.w === wk - 1)) { const P = srt(L.map((x) => row(x, best5(x.w === wk ? x.p7 || Z7 : x.w === wk - 1 ? x.s : Z7))).filter((x) => x.p > 0)); W.forEach((x) => { delete x.ps; }); W.unshift({ w: wk - 1, n: P.length, ps: P.slice(0, 300).map((x) => x.p), top: P.length >= MINP ? P.filter((x) => 1 + P.filter((y) => y.p > x.p).length <= 3).slice(0, 6).map((x) => ({ k: x.k, n: x.n, p: x.p, r: 1 + P.filter((y) => y.p > x.p).length })) : [] }); await put(env, WK, W.slice(0, 12)); }
        c.lw = W[0] && W[0].w === wk - 1 ? { n: W[0].n, ps: W[0].ps || [] } : null; c.win = W.filter((x) => x.top.length).slice(0, 4); await put(env, BK, c);
      } else if (gone) { c.week = c.week.filter((x) => x.k !== gone); c.n = c.week.length; c.win = c.win.map((x) => ({ ...x, top: x.top.filter((y) => y.k !== gone) })); await put(env, BK, c); }
      if (gone) { const W = await get(env, WK, []); if (W.some((x) => x.top.some((y) => y.k === gone))) await put(env, WK, W.map((x) => ({ ...x, top: x.top.filter((y) => y.k !== gone) }))); }
      const L = c.week.filter((x) => x.k !== key && x.k !== gone), mine = q && !q.hid && q.s.some((v) => v >= 0) ? { k: key, n: q.n, p: best5(q.s), ...(q.cn && now - q.cn < 7 * DAYMS ? { ch: 1, on: q.on } : {}) } : null; if (mine) L.push(mine); L.sort((x, y) => y.p - x.p);
      const n = Math.max(c.n - (c.week.some((x) => x.k === key) ? 1 : 0) + (mine ? 1 : 0), L.length), rk = (x) => 1 + L.filter((y) => y.p > x.p).length, out = (x) => ({ r: rk(x), n: x.n, c: code3(x.k), p: x.p, ...(x.ch ? { ch: 1 } : {}), ...(x.k === key ? { me: 1 } : {}), ...(adm ? { k: x.k, ...(x.on ? { on: x.on } : {}) } : {}) }), show = n >= MINP || adm;
      const lp = q ? best5(q.p7) : 0, last = lp ? { w: wk - 1, p: lp, n: c.lw ? c.lw.n : 0, r: c.lw && c.lw.n >= MINP && !q.hid ? 1 + c.lw.ps.filter((v) => v > lp).length : 0 } : null; // نتيجته في الأسبوع الماضي، لإشعار نهاية الأسبوع
      return json({ now, wk, last, fin: !late, n, min: MINP, code: code3(key), name: q ? q.n : '', wait, at: c.ts, me: mine ? (show ? rk(mine) : 0) : 0, week: show ? L.slice(0, 20).map(out) : [], win: (c.win || []).map((x) => ({ w: x.w, top: x.top.map((y) => ({ r: y.r, n: y.n, c: code3(y.k), p: y.p })) })) });
    }
    // بلاغ عن سؤال في المسابقة: مفتاح واحد لكل سؤال فيه العدد وآخر 3 ملاحظات
    if (p === '/qr' && m === 'POST') {
      const b = await body(req, 2000); if (!b || !/^[\w-]{1,30}$/.test(b.q || '')) return json({ ok: false }, 400);
      const k = 'qr:' + b.q, o = (await env.KV.getWithMetadata(k)).metadata || { n: 0, w: [0, 0, 0, 0], t: [] }; if (o.n && Date.now() - o.ts < 2e4) return json({ ok: false }, 429);
      const w = o.w.slice(); w[Math.max(0, Math.min(3, b.why | 0))]++; const t = clip(b.note, 80).trim(); await env.KV.put(k, '1', { metadata: { n: o.n + 1, w, ts: Date.now(), s: b.s >>> 0, vn: clip(b.vn, 12), t: (t ? [t] : []).concat(o.t).slice(0, 3) }, expirationTtl: 180 * DAY }); return json({ ok: true });
    }
    if (p === '/crash' && m === 'POST') {
      const b = await body(req, 20000); if (!b || !b.trace) return json({ ok: false }, 400); if (!(await room(env, 'crash', 3000))) return json({ ok: false }, 429);
      const [sig, head] = sigOf(b.trace); await env.KV.put(`crash:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`, clip(b.trace, 8000), { metadata: { vn: clip(b.vn, 12), model: clip(b.model, 40), sig, head: clip(head, 200), pg: clip(String(b.trace).split('\n').map((x) => x.trim()).filter((x) => x.startsWith('·')).map((x) => x.slice(1).trim()).join('، '), 200), ts: Date.now() }, expirationTtl: 60 * DAY });
      const fx = (await get(env, 'fixes', {}))[sig];
      return json({ ok: true, msg: (fx && fx.m) || '' });
    }
    if (p === '/backup' && m === 'POST') {
      const b = await body(req, 900000); if (!b || !b.data || typeof b.data !== 'object') return json({ ok: false }, 400); if (!(await room(env, 'bk', 2000))) return json({ ok: false }, 429);
      const c = /^[A-Z2-9]{12}$/.test(b.code || '') && (await env.KV.get('bk:' + b.code)) ? b.code : code();
      await put(env, 'bk:' + c, { data: b.data, ts: Date.now() }, { expirationTtl: 730 * DAY }); return json({ code: c });
    }
    if (p === '/restore' && m === 'POST') { const b = await body(req, 500); const v = b && /^[A-Z2-9]{12}$/.test(b.code || '') && (await get(env, 'bk:' + b.code, null)); return v ? json(v) : json({ ok: false }, 404); }

    /* راسلنا: محادثة واحدة لكل هاتف. ms:رقم الهاتف، القيمة رسائل [{t, f:'u' المستخدم أو 'a' الإدارة, x النص, k النوع}]، والوصف للقائمة: un غير مقروء عند الإدارة، ur عند المستخدم */
    if (p === '/msg' && m === 'POST') {
      const b = await body(req, 4000); if (!b || !ID.test(b.id || '')) return json({ ok: false }, 400); const k = 'ms:' + b.id, r = await env.KV.getWithMetadata(k), now = Date.now(), M = r.metadata || {}; let L = r.value ? JSON.parse(r.value) : []; const x = clip(b.text, 800).trim();
      if (x) { if (!(await config(env)).switches.contact) return json({ ok: false, error: 'المراسلة متوقفة مؤقتاً.' }, 403); if (L.filter((y) => y.f === 'u' && now - y.t < DAYMS).length >= 15 || !(await room(env, 'msg', 2000))) return json({ ok: false, error: 'وصلت رسائلك. أكمل غداً من فضلك.' }, 429); L = L.concat({ t: now, f: 'u', x, k: Math.max(0, Math.min(2, b.kind | 0)) }).slice(-60); }
      if (x || M.ur) await env.KV.put(k, JSON.stringify(L), { metadata: { ...M, ...(x ? { nm: clip(b.nm, 40).trim(), vn: clip(b.vn, 12), model: clip(b.model, 40), ts: now, last: clip(x, 90), un: (M.un || 0) + 1 } : {}), ur: 0 }, expirationTtl: 400 * DAY }); return json({ ok: true, list: L });
    }
    if (p === '/acc' && m === 'POST') return ACC.client(env, await body(req, 2000), (await config(env)).switches.acc, req.headers.get('x-acc'), url.origin);
    if (p === '/back' && m === 'GET') return ACC.back();
    if (p.startsWith('/g/') && m === 'GET') return ACC.google(env, req, url, (await config(env)).switches.acc);
    if (p === '/tg/hook' && m === 'POST') return ACC.hook(env, req, (await config(env)).switches.acc);
    // حذف كل ما يخص هاتفاً: سجله ومحادثته ونسخه. الترتيب يحذفه التطبيق بطلب /rank
    if (p === '/forget' && m === 'POST') { const b = await body(req, 1000); if (!b || !ID.test(b.id || '')) return json({ ok: false }, 400); const w = await ACC.who(env, b.id, req.headers.get('x-acc')); if (w) await ACC.erase(env, w.u, w.a); await Promise.all(['dev:' + b.id, 'ms:' + b.id, /^[0-9a-f]{40,64}$/.test(b.k || '') && 'ab:' + b.k, /^[A-Z2-9]{12}$/.test(b.bk || '') && 'bk:' + b.bk].filter(Boolean).map((k) => purge(env, k))); return json({ ok: true }); }

    // الحفظ التلقائي: نسخة واحدة لكل هاتف. المفتاح بصمة طويلة لا يعرفها إلا الهاتف، ولا تظهر في لوحة الأدمن
    if (p === '/auto' && m === 'POST') {
      const b = await body(req, 900000); if (!b || !/^[0-9a-f]{40,64}$/.test(b.k || '')) return json({ ok: false }, 400); const k = 'ab:' + b.k;
      if (b.del) { await env.KV.delete(k); return json({ ok: true }); } if (!(await config(env)).switches.autosave) return json({ ok: false }, 403);
      if (b.data && typeof b.data === 'object') { await put(env, k, { data: b.data, ts: Date.now() }, { expirationTtl: 400 * DAY }); return json({ ok: true }); }
      const v = await get(env, k, null); return json(v || { none: 1 });
    }
    if (!p.startsWith('/admin/api/')) return json({ error: 'not found' }, 404);
    if (!admin0) return flood(req, 'a', 15) ? json({ error: 'محاولات كثيرة. انتظر دقيقة.' }, 429) : json({ error: 'المفتاح خاطئ' }, 401);
    const a = p.slice(11);

    if (a === 'check') return json({ ok: true });
    if (a === 'state' && m === 'GET') {
      const [c, rel, cand, hist, ann, fixes, devices, crashes, dls, qoff, reports, links, pages, pk, msgs, C, qs, poll, polls, soon, rvd] = await Promise.all([config(env), rel_(env), get(env, 'candidate', {}), get(env, 'history', []), get(env, 'ann', []), get(env, 'fixes', {}), listAll(env, 'dev:'), listAll(env, 'crash:'), listAll(env, 'dl:'), get(env, 'qoff', {}), listAll(env, 'qr:'), listAll(env, 'ln:'), listAll(env, 'pg:'), peek(env), listAll(env, 'ms:'), rows(env, "SELECT CASE WHEN d>=? THEN d ELSE 'old' END dd,k,SUM(n) n FROM cnt WHERE length(d)=10 AND k NOT LIKE 'cap.%' GROUP BY dd,k", today(60)), rows(env, 'SELECT k,SUM(n) n FROM cnt WHERE length(d)=7 AND d>=? GROUP BY k', today(90).slice(0, 7)), get(env, 'poll', null), get(env, 'polls', []), get(env, 'soon', null), get(env, 'rvd', {})]), [notes, plan, rev, rvs, rns] = await Promise.all([get(env, 'notes', []), get(env, 'plan', {}), get(env, 'rev', {}), vals(env, 'rv:'), vals(env, 'rn:')]);
      C.forEach((x) => { x.d = x.dd; });
      return json({ ...(await ACC.state(env)), notes, plan, rev, rvs, rns, config: c, release: rel, candidate: cand, history: hist.filter((h) => h.code >= SINCE), ann, fixes, devices, crashes, downloads: family('dl', dls, C), qoff, reports, links: family('ln', links, C), pages: family('pg', pages, C), days: C.filter((x) => /^(new|act|src\.|srd\.|cv\.|cd\.)/.test(x.k)).map(({ d, k, n }) => ({ d, k, n })), qs, msgs, poll: poll && poll.id ? poll : null, polls, soon: soon && soon.L ? soon.L : null, rvd, src: SRC, peek: pk, labels: LABELS, origin: HOME, repo: REPO });
    }
    if (a === 'crash' && m === 'GET') { const k = url.searchParams.get('key') || ''; return k.startsWith('crash:') ? json({ trace: await env.KV.get(k) }) : json({ error: 'bad key' }, 400); }
    const b = m === 'POST' ? await body(req, 60000) : null; if (!b) return json({ error: 'طلب غير صالح' }, 400);
    if (a === 'acc') return ACC.admin(env, b, url.origin);
    if (a === 'build') { // من GitHub Actions بعد كل بناء
      const r = { code: b.code | 0, name: clip(b.name, 12), notes: clip(b.notes, 2000), dev: clip(b.dev, 2000), ts: Date.now() }; if (Array.isArray(b.all) && JSON.stringify(b.all).length < 30000) await put(env, 'notes', b.all.filter((x) => x && x.c > 0 && typeof x.n === 'string')); if (!r.code || !/^[\d.]+$/.test(r.name)) return json({ error: 'code و name مطلوبان' }, 400);
      await put(env, 'candidate', r); const h = (await get(env, 'history', [])).filter((x) => x.code !== r.code); h.unshift(r); await put(env, 'history', h.slice(0, 60));
      const rel = await rel_(env); if (rel.code === r.code) await put(env, 'release', { ...rel, ...r, notes: rel.notes }); // لا يُنشر شيء تلقائياً، ولا حتى الأول
      return json({ ok: true, published: rel.code === r.code });
    }
    if (a === 'publish') { // نشر إصدار للمستخدمين، أو الرجوع إلى إصدار أقدم للتنزيل الجديد
      const r = (await get(env, 'history', [])).find((x) => x.code === (b.code | 0) && x.code >= SINCE); if (!r) return json({ error: 'الإصدار غير موجود في السجل' }, 404);
      const c = await config(env); if (c.minVersion > r.code) return json({ error: `الحد الأدنى الحالي (${c.minVersion}) أعلى من هذا الإصدار. خفّضه أولاً.` }, 400);
      const cur = await rel_(env), prev = cur.code === r.code ? cur.prev : stable(cur), pct = [10, 25, 50].includes(b.pct) && prev && prev.code >= SINCE && prev.code < r.code ? b.pct : 100;
      if (pct < 100 && c.minVersion > prev.code) return json({ error: 'الحد الأدنى أعلى من الإصدار المستقر. خفّضه أولاً.' }, 400);
      const same = cur.code === r.code, own = clip(b.notes, 2000), P = await get(env, 'plan', {}), day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // التاريخ الحقيقي بتوقيت دمشق
      if (cur.pct && r.code < cur.code && P[cur.code]) P[cur.code] = { ...P[cur.code], ok: 0 }; if (!(P[r.code] || {}).ok) P[r.code] = { d: day, ok: 1 }; await put(env, 'plan', P);
      await put(env, 'release', { ...r, notes: own || (same && cur.notes) || r.notes || 'تحسينات في الأداء والاستقرار.', ...(own ? { own: 1, base: same ? cur.base || (prev && prev.code) || 0 : (prev && prev.code) || 0 } : same && cur.own ? { own: 1, base: cur.base } : {}), ...(pct < 100 ? { pct, prev: { code: prev.code, name: prev.name, notes: prev.notes } } : {}) }); return json({ ok: true, pct });
    }
    if (a === 'rev') { // روابط المراجعة وملاحظاتها
      if (['link', 'new', 'off'].includes(b.op)) { if (!SECT.includes(b.e)) return json({ error: 'قسم غير معروف' }, 400); const R = await get(env, 'rev', {}); if (b.op === 'off') delete R[b.e]; else if (b.op === 'new' || !R[b.e]) R[b.e] = { k: code(), t: Date.now() }; await put(env, 'rev', R); return json({ ok: true, rev: R }); }
      const k = String(b.key || ''); if (b.op === 'note' && /^rn:[\w-]{8,40}:\w+$/.test(k)) { const x = await get(env, k, null); if (!x) return json({ error: 'الملاحظة محذوفة' }, 404); if ([0, 1, 2].includes(b.s)) x.s = b.s; if (b.r !== undefined) x.r = clip(b.r, 600).trim(); await put(env, k, x); return json({ ok: true }); }
      if (b.op === 'del' && /^rv:[\w-]{8,40}$/.test(k)) { for (const x of await vals(env, 'rn:' + k.slice(3) + ':')) await env.KV.delete(x.key); await env.KV.delete(k); return json({ ok: true }); }
      return json({ error: 'طلب غير صالح' }, 400);
    }
    if (a === 'plan') { // موعد نشر إصدار أو فتح قسم. لا ينشر شيئاً وحده
      const k = String(b.k || ''), d = String(b.d || ''); if (!/^(\d{1,4}|eng_(cv|el|og|cr))$/.test(k) || (d && !(/^20\d\d-\d\d-\d\d$/.test(d) && Date.parse(d)))) return json({ error: 'تاريخ غير صالح' }, 400);
      const P = await get(env, 'plan', {}); if (d) P[k] = { ...(P[k] || {}), d }; else delete P[k]; await put(env, 'plan', P); return json({ ok: true, plan: P });
    }
    if (a === 'config') {
      const rel = await rel_(env), v = b.minVersion | 0; if (v < 0 || v > (stable(rel).code || 0)) return json({ error: `الحد الأدنى لا يمكن أن يتجاوز الإصدار المنشور للجميع (${stable(rel).code || 0}).` }, 400);
      const sw = {}; for (const k in LABELS) sw[k] = swOf(k, b.switches); await put(env, 'config', { minVersion: v, switches: sw }); return json({ ok: true });
    }
    if (a === 'ann') { const T = b.to || {}, t0 = { ...(/^[a-z]{2,8}$/.test(T.sp || '') ? { sp: T.sp } : {}), ...(/^(cv|el|og|cr)$/.test(T.e || '') ? { e: T.e } : {}), ...(/^(android|ios)$/.test(T.os || '') ? { os: T.os } : {}), ...(T.lt > 0 ? { lt: T.lt | 0 } : {}) }, to = Object.keys(t0).length ? t0 : null; if (!clip(b.title, 1).trim()) return json({ error: 'اكتب عنواناً' }, 400); const u = clip(b.url, 300), l = await get(env, 'ann', []); l.unshift({ id: Date.now().toString(36), title: clip(b.title, 120), body: clip(b.body, 2000), url: /^https:\/\//.test(u) ? u : '', ts: Date.now(), ...(to ? { to } : {}) }); await put(env, 'ann', l.slice(0, 50)); return json({ ok: true }); }
    if (a === 'merge') { // سجلان لهاتف واحد: يبقى to
      const K = /^dev:[\w-]{8,40}$/; if (!K.test(b.from || '') || !K.test(b.to || '') || b.from === b.to) return json({ error: 'اختر جهازين مختلفين' }, 400);
      const F = (await env.KV.getWithMetadata(b.from)).metadata, T = (await env.KV.getWithMetadata(b.to)).metadata; if (!F || !T) return json({ error: 'السجل غير موجود. حدّث القائمة.' }, 404);
      const S0 = { ...(F.use || {}) }; Object.entries(T.use || {}).forEach(([k, n]) => { S0[k] = Math.min((S0[k] || 0) + n, 99999); }); const use = {}; let sz = 0; Object.entries(S0).sort((x, y) => y[1] - x[1]).some(([k, n]) => { sz += k.length + String(n).length + 4; if (sz > 500) return true; use[k] = n; });
      await env.KV.put(b.to, '1', { metadata: { ...T, f: Math.min(F.f || T.f, T.f || F.f), fi: T.fi || T.f, rn: (T.rn || 0) + (F.rn || 0) + 1, ...(T.nm || !F.nm ? {} : { nm: F.nm }), ...(T.wa || !F.wa ? {} : { wa: F.wa }), use }, expirationTtl: 180 * DAY }); await env.KV.delete(b.from); return json({ ok: true });
    }
    if (a.startsWith('msg-')) { // قراءة محادثة، رد، حذف
      const k = 'ms:' + b.id; if (!ID.test(b.id || '')) return json({ error: 'محادثة غير صالحة' }, 400); if (a === 'msg-del') { await env.KV.delete(k); return json({ ok: true }); } const r = await env.KV.getWithMetadata(k); if (!r.value) return json({ error: 'المحادثة غير موجودة.' }, 404); let L = JSON.parse(r.value); const x = clip(b.text, 1500).trim(); if (a === 'msg-reply') { if (!x) return json({ error: 'اكتب الرد.' }, 400); L = L.concat({ t: Date.now(), f: 'a', x }).slice(-60); }
      await env.KV.put(k, JSON.stringify(L), { metadata: { ...r.metadata, un: 0, ...(a === 'msg-reply' ? { ur: (r.metadata.ur || 0) + 1, rp: Date.now() } : {}) }, expirationTtl: 400 * DAY }); return json({ ok: true, list: L });
    }
    /* نقل البيانات من KV القديمة على دفعات. INSERT OR IGNORE: ما كُتب في الجديدة أثناء النقل أحدث فلا يُستبدل. check يقارن الأعداد */
    if (a === 'migrate') {
      if (!env.DB || !env.OLDKV) return json({ error: 'لا توجد قاعدة' }, 400); const fam = (k) => (k.includes(':') ? k.split(':')[0] : 'عام');
      if (b.check) { const o = {}, n = {}, miss = []; let c; const have = new Set((await env.DB.prepare('SELECT k FROM kv').all()).results.map((r) => r.k)); do { const r = await env.OLDKV.list({ cursor: c, limit: 1000 }); r.keys.forEach((x) => { o[fam(x.name)] = (o[fam(x.name)] || 0) + 1; if (have.has(x.name)) n[fam(x.name)] = (n[fam(x.name)] || 0) + 1; else miss.push(fam(x.name)); }); c = r.list_complete ? null : r.cursor; } while (c); return json({ old: o, copied: n, missing: miss.length, total: have.size, moved: have.has('sys:moved') }); }
      if (await env.DB.prepare("SELECT 1 a FROM kv WHERE k='sys:moved'").first()) return json({ n: 0, cursor: '', done: true }); // مرة واحدة فقط، وإلا عاد ما حُذف بعدها
      const r = await env.OLDKV.list({ cursor: b.cursor || undefined, limit: 30 }), Q = await Promise.all(r.keys.map(async (x) => env.DB.prepare('INSERT OR IGNORE INTO kv(k,v,m,x) VALUES(?,?,?,?)').bind(x.name, /^(dev|rk|pg|ln|qr):/.test(x.name) ? '1' : await env.OLDKV.get(x.name), x.metadata ? JSON.stringify(x.metadata) : null, x.expiration || 0)));
      if (Q.length) await env.DB.batch(Q); if (r.list_complete) await env.DB.prepare("INSERT OR IGNORE INTO kv(k,v,m,x) VALUES('sys:moved',?,NULL,0)").bind(String(Date.now())).run(); return json({ n: Q.length, cursor: r.list_complete ? '' : r.cursor, done: r.list_complete });
    }
    // من راجع الأدوات الخطرة: {الأداة: {s الاختصاص، n الاسم إن وافق، d الشهر}}
    if (a === 'rvd') {
      const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter((k) => /^[a-z0-9]{1,20}$/.test(k) && Object.hasOwn(LABELS, 'tool_' + k)).slice(0, 100), o = { ...await get(env, 'rvd', {}) }, n = clip(b.n, 60).trim(), q = clip(b.s, 60).trim();
      if (!ids.length) return json({ error: 'اختر أداة واحدة على الأقل' }, 400); if (!b.off && !q) return json({ error: 'اكتب اختصاص المراجع' }, 400);
      const m = new Date(Date.now() + 108e5); ids.forEach((k) => { if (b.off) delete o[k]; else o[k] = { s: q, ...(n ? { n } : {}), d: `${m.getUTCMonth() + 1}/${m.getUTCFullYear()}` }; });
      await put(env, 'rvd', o); return json({ ok: true });
    }
    // «مخطط لها مستقبلاً»: قائمة كاملة تحل محل الأصلية التي في التطبيق، أو reset للعودة إليها
    if (a === 'soon') {
      if (b.reset) { await put(env, 'soon', {}); return json({ ok: true }); }
      const seen = new Set(), L = (Array.isArray(b.L) ? b.L : []).slice(0, 60).map((x) => ({ k: clip(x && x.k, 12), e: clip(x && x.e, 2), i: clip(x && x.i, 8).trim() || '💡', n: clip(x && x.n, 60).trim(), d: clip(x && x.d, 240).trim() })).filter((x) => /^[a-z0-9]{1,12}$/.test(x.k) && /^(me|cv|el|og|cr|\*)$/.test(x.e) && x.n && !seen.has(x.k) && seen.add(x.k));
      if (!Array.isArray(b.L) || L.length !== b.L.length) return json({ error: 'في القائمة فكرة ناقصة أو مكررة' }, 400);
      await put(env, 'soon', { L }); return json({ ok: true });
    }
    // استطلاع واحد فعّال. عند إيقافه تُحفظ أرقامه في السجل
    if (a === 'poll') {
      const cur = await get(env, 'poll', null);
      if (cur && cur.id) { const R = await rows(env, 'SELECT k,SUM(n) n FROM cnt WHERE length(d)=7 AND k>=? AND k<? GROUP BY k', `v.${cur.id}_`, `v.${cur.id}_~`), n = cur.o.map((_, i) => (R.find((x) => x.k === `v.${cur.id}_${i}`) || { n: 0 }).n); await put(env, 'polls', [{ ...cur, n, end: Date.now() }, ...await get(env, 'polls', [])].slice(0, 12)); }
      if (b.stop) { await put(env, 'poll', {}); return json({ ok: true }); }
      const q = clip(b.q, 140).trim(), o = (Array.isArray(b.o) ? b.o : []).map((x) => clip(x, 60).trim()).filter(Boolean).slice(0, 4); if (!q || o.length < 2) return json({ error: 'اكتب السؤال وخيارين على الأقل' }, 400);
      await put(env, 'poll', { id: Date.now().toString(36), q, o, ts: Date.now() }); return json({ ok: true });
    }
    if (a === 'ann-del') { await put(env, 'ann', (await get(env, 'ann', [])).filter((x) => x.id !== b.id)); return json({ ok: true }); }
    if (a === 'qoff') { if (!/^[\w-]{1,30}$/.test(b.id || '')) return json({ error: 'سؤال غير صالح' }, 400); const f = await get(env, 'qoff', {}); if (b.off) f[b.id] = 1; else delete f[b.id]; await put(env, 'qoff', f); return json({ ok: true }); } // إيقاف سؤال خاطئ عند الجميع
    if (a === 'qr-del') { if (/^[\w-]{1,30}$/.test(b.id || '')) await env.KV.delete('qr:' + b.id); return json({ ok: true }); }
    if (a === 'fix') { const f = await get(env, 'fixes', {}); if (b.text || b.msg) f[clip(b.sig, 12)] = { t: clip(b.text, 500), m: clip(b.msg, 300), c: !!b.code }; else delete f[b.sig]; await put(env, 'fixes', f); return json({ ok: true }); }
    if (a === 'crash-del') { await Promise.all((await listAll(env, 'crash:')).filter((c) => c.sig === b.sig).slice(0, 400).map((c) => env.KV.delete(c.key))); return json({ ok: true }); }
    return json({ error: 'not found' }, 404);
  },
};
