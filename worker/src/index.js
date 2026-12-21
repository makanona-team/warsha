// سيرفر «ورشة المهندس»: إعدادات بعيدة، إجبار تحديث، نشر يدوي للإصدارات، إعلانات، إحصائيات، أعطال، نسخ احتياطي.
const REPO = 'makanona-team/warsha';
const apk = (name) => `https://github.com/${REPO}/releases/download/v${name}/warsha.apk`;
const LABELS = {
  telemetry: 'استقبال الإحصائيات والأعطال', view3d: 'العرض ثلاثي الأبعاد', tool_drive: 'نقل الحركة', tool_gear: 'تصميم المسننات', tool_gfind: 'التعرف على مسنن', tool_gcut: 'ورقة تصنيع مسنن', tool_bolt: 'شد البراغي', tool_tap: 'ثقب اللولبة', tool_weld: 'قوة اللحام', tool_rod: 'كمية أسلاك اللحام', tool_p2h: 'الضغط إلى رفع', tool_sub: 'المضخة الغاطسة', tool_solar: 'الضخ الشمسي', tool_flange: 'الفلنجات والصمامات', tool_peco: 'القطر الاقتصادي', tool_hammer: 'الطرق المائي', tool_ptank: 'خزان الضغط', tool_tank: 'الخزانات', tool_sch: 'جدول الأنابيب', tool_acload: 'حمل التكييف', tool_cold: 'غرف التبريد', tool_acrun: 'تشغيل التكييف', tool_units: 'تحويل الوحدات', tool_wt: 'أوزان المعادن', tool_hard: 'القساوة', tool_mats: 'مكافئات المواد', tool_shaft: 'الأعمدة والعزوم', tool_key: 'الخوابير', tool_bearing: 'عمر البيرنغ',
  tool_tdh: 'الرفع الكلي', tool_ppow: 'قدرة المضخة', tool_npsh: 'التكهف', tool_popt: 'نقطة التشغيل', tool_paff: 'تغيير السرعة أو المروحة', tool_ptest: 'فحص استلام مضخة', tool_motor: 'محرك المضخة', tool_cable: 'كابل المحرك', tool_energy: 'كلفة الضخ',
  tool_fits: 'التوافقات', tool_bend: 'ثني الصاج', tool_vernier: 'محاكي القدمة', tool_micro: 'محاكي الميكرومتر',
};
const DAY = 86400;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
const get = async (env, k, d) => (await env.KV.get(k, 'json')) || d;
const put = (env, k, v, o) => env.KV.put(k, JSON.stringify(v), o);
const config = async (env) => { const c = await get(env, 'config', {}), sw = {}; for (const k in LABELS) sw[k] = !(c.switches && c.switches[k] === false); return { minVersion: c.minVersion || 0, switches: sw }; };
const isAdmin = (req, env) => { const a = req.headers.get('x-key') || '', b = env.ADMIN_KEY || ''; if (!b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const sigOf = (t) => { const l = String(t).split('\n').slice(1).map((x) => x.trim()).filter(Boolean).slice(0, 2).join(' | ').replace(/\d{4,}/g, '#'); let h = 5381; for (let i = 0; i < l.length; i++) h = ((h * 33) ^ l.charCodeAt(i)) >>> 0; return [h.toString(36), clip(l, 260)]; };
const code = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map((x) => A[x % A.length]).join(''); };
const telegram = async (env, text) => { if (!env.TG_TOKEN || !env.TG_CHAT) return; try { await fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: env.TG_CHAT, text }) }); } catch (e) {} };
const listAll = async (env, prefix) => { let all = [], cursor; do { const r = await env.KV.list({ prefix, cursor, limit: 1000 }); all = all.concat(r.keys.map((k) => ({ key: k.name, ...(k.metadata || {}) }))); cursor = r.list_complete ? null : r.cursor; } while (cursor && all.length < 8000); return all; };
const body = async (req, max) => { const t = await req.text(); if (t.length > max) return null; try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };
const today = () => new Date().toISOString().slice(0, 10);

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname.replace(/\/+$/, '') || '/', m = req.method;

    if (p === '/config' && m === 'GET') {
      const admin = isAdmin(req, env), [c, rel, cand, ann] = await Promise.all([config(env), get(env, 'release', {}), admin ? get(env, 'candidate', {}) : {}, get(env, 'ann', [])]);
      const l = admin && (cand.code || 0) > (rel.code || 0) ? cand : rel;
      return json({ minVersion: c.minVersion, switches: c.switches, latestVersion: l.code || 0, latestName: l.name || '', latestUrl: l.name ? `${url.origin}/apk?v=${encodeURIComponent(l.name)}` : '', whatsNew: l.notes || '', ...(admin && l.dev ? { devNotes: l.dev } : {}), announcements: ann.slice(0, 30) });
    }
    // الرابط الثابت للتنزيل: يحوّل إلى آخر إصدار منشور للمستخدمين ويعدّ التنزيلات
    if (p === '/apk' && m === 'GET') {
      const [rel, cand] = await Promise.all([get(env, 'release', {}), get(env, 'candidate', {})]), v = url.searchParams.get('v');
      const name = v && (v === rel.name || v === cand.name) ? v : rel.name; if (!name) return json({ error: 'لا يوجد إصدار منشور بعد' }, 404);
      ctx.waitUntil((async () => { const k = 'dl:' + today(), d = await get(env, k, {}); const w = v ? 'update' : 'new'; d[w] = (d[w] || 0) + 1; await env.KV.put(k, JSON.stringify(d), { metadata: d, expirationTtl: 400 * DAY }); })());
      return new Response(null, { status: 302, headers: { location: apk(name), 'cache-control': 'no-store' } });
    }
    if (p === '/ping' && m === 'POST') {
      const b = await body(req, 8000); if (!b || !/^[\w-]{8,40}$/.test(b.id || '')) return json({ ok: false }, 400);
      const use = {}; let sz = 0; Object.entries(b.use && typeof b.use === 'object' ? b.use : {}).filter(([k, n]) => /^\w{2,14}$/.test(k) && Number.isFinite(n)).sort((x, y) => y[1] - x[1]).some(([k, n]) => { n = Math.min(n | 0, 99999); sz += k.length + String(n).length + 4; if (sz > 720) return true; use[k] = n; }); // حد بيانات KV 1024 بايت
      await env.KV.put('dev:' + b.id, '1', { metadata: { vc: b.vc | 0, vn: clip(b.vn, 12), model: clip(b.model, 40), a: clip(b.android, 6), f: +b.first || Date.now(), ts: Date.now(), ad: b.admin ? 1 : 0, rt: b.root ? 1 : 0, use }, expirationTtl: 180 * DAY });
      return json({ ok: true });
    }
    if (p === '/crash' && m === 'POST') {
      const b = await body(req, 20000); if (!b || !b.trace) return json({ ok: false }, 400);
      const [sig, head] = sigOf(b.trace); await env.KV.put(`crash:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`, clip(b.trace, 8000), { metadata: { vn: clip(b.vn, 12), model: clip(b.model, 40), sig, head: clip(head, 200), ts: Date.now() }, expirationTtl: 60 * DAY });
      const fx = (await get(env, 'fixes', {}))[sig];
      if (!(await env.KV.get('mute:' + sig))) { await env.KV.put('mute:' + sig, '1', { expirationTtl: DAY / 2 }); ctx.waitUntil(telegram(env, `💥 ورشة المهندس ${clip(b.vn, 12)}\n${clip(b.model, 40)}\n${head}${fx ? `\nالحل المسجّل: ${fx.t || fx}` : ''}`)); }
      return json({ ok: true, msg: (fx && fx.m) || '' });
    }
    if (p === '/backup' && m === 'POST') {
      const b = await body(req, 900000); if (!b || !b.data || typeof b.data !== 'object') return json({ ok: false }, 400);
      const c = /^[A-Z2-9]{12}$/.test(b.code || '') && (await env.KV.get('bk:' + b.code)) ? b.code : code();
      await put(env, 'bk:' + c, { data: b.data, ts: Date.now() }, { expirationTtl: 730 * DAY }); return json({ code: c });
    }
    if (p === '/restore' && m === 'POST') { const b = await body(req, 500); const v = b && /^[A-Z2-9]{12}$/.test(b.code || '') && (await get(env, 'bk:' + b.code, null)); return v ? json(v) : json({ ok: false }, 404); }

    if (p === '/' && m === 'GET') return Response.redirect(url.origin + '/apk', 302);
    if (p === '/admin') return new Response(ADMIN, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY' } });
    if (!p.startsWith('/admin/api/')) return json({ error: 'not found' }, 404);
    if (!isAdmin(req, env)) return json({ error: 'المفتاح خاطئ' }, 401);
    const a = p.slice(11);

    if (a === 'check') return json({ ok: true });
    if (a === 'state' && m === 'GET') {
      const [c, rel, cand, hist, ann, fixes, devices, crashes, dls] = await Promise.all([config(env), get(env, 'release', {}), get(env, 'candidate', {}), get(env, 'history', []), get(env, 'ann', []), get(env, 'fixes', {}), listAll(env, 'dev:'), listAll(env, 'crash:'), listAll(env, 'dl:')]);
      return json({ config: c, release: rel, candidate: cand, history: hist, ann, fixes, devices, crashes, downloads: dls, labels: LABELS, origin: url.origin, repo: REPO, tg: !!(env.TG_TOKEN && env.TG_CHAT) });
    }
    if (a === 'crash' && m === 'GET') { const k = url.searchParams.get('key') || ''; return k.startsWith('crash:') ? json({ trace: await env.KV.get(k) }) : json({ error: 'bad key' }, 400); }
    const b = m === 'POST' ? await body(req, 20000) : null; if (!b) return json({ error: 'طلب غير صالح' }, 400);
    if (a === 'build') { // من GitHub Actions بعد كل بناء
      const r = { code: b.code | 0, name: clip(b.name, 12), notes: clip(b.notes, 2000), dev: clip(b.dev, 2000), ts: Date.now() }; if (!r.code || !/^[\d.]+$/.test(r.name)) return json({ error: 'code و name مطلوبان' }, 400);
      await put(env, 'candidate', r); const h = (await get(env, 'history', [])).filter((x) => x.code !== r.code); h.unshift(r); await put(env, 'history', h.slice(0, 60));
      const rel = await get(env, 'release', {}); if (!rel.code || rel.code === r.code) await put(env, 'release', { ...r, notes: rel.code ? rel.notes : r.notes });
      return json({ ok: true, published: !rel.code });
    }
    if (a === 'publish') { // نشر إصدار للمستخدمين، أو الرجوع إلى إصدار أقدم للتنزيل الجديد
      const r = (await get(env, 'history', [])).find((x) => x.code === (b.code | 0)); if (!r) return json({ error: 'الإصدار غير موجود في السجل' }, 404);
      const c = await config(env); if (c.minVersion > r.code) return json({ error: `الحد الأدنى الحالي (${c.minVersion}) أعلى من هذا الإصدار. خفّضه أولاً.` }, 400);
      await put(env, 'release', { ...r, notes: clip(b.notes, 2000) || r.notes || 'تحسينات في الأداء والاستقرار.' }); return json({ ok: true });
    }
    if (a === 'config') {
      const rel = await get(env, 'release', {}), v = b.minVersion | 0; if (v < 0 || v > (rel.code || 0)) return json({ error: `الحد الأدنى لا يمكن أن يتجاوز الإصدار المنشور للمستخدمين (${rel.code || 0}).` }, 400);
      const sw = {}; for (const k in LABELS) sw[k] = !(b.switches && b.switches[k] === false); await put(env, 'config', { minVersion: v, switches: sw }); return json({ ok: true });
    }
    if (a === 'ann') { if (!clip(b.title, 1).trim()) return json({ error: 'اكتب عنواناً' }, 400); const u = clip(b.url, 300), l = await get(env, 'ann', []); l.unshift({ id: Date.now().toString(36), title: clip(b.title, 120), body: clip(b.body, 2000), url: /^https:\/\//.test(u) ? u : '', ts: Date.now() }); await put(env, 'ann', l.slice(0, 50)); return json({ ok: true }); }
    if (a === 'ann-del') { await put(env, 'ann', (await get(env, 'ann', [])).filter((x) => x.id !== b.id)); return json({ ok: true }); }
    if (a === 'fix') { const f = await get(env, 'fixes', {}); if (b.text || b.msg) f[clip(b.sig, 12)] = { t: clip(b.text, 500), m: clip(b.msg, 300), c: !!b.code }; else delete f[b.sig]; await put(env, 'fixes', f); return json({ ok: true }); }
    if (a === 'crash-del') { await Promise.all((await listAll(env, 'crash:')).filter((c) => c.sig === b.sig).slice(0, 400).map((c) => env.KV.delete(c.key))); return json({ ok: true }); }
    return json({ error: 'not found' }, 404);
  },
  // ملخص يومي على تلغرام إن أُضيف البوت
  async scheduled(ev, env) {
    if (!env.TG_TOKEN || !env.TG_CHAT) return;
    const [d, c, dl] = await Promise.all([listAll(env, 'dev:'), listAll(env, 'crash:'), listAll(env, 'dl:')]), day = Date.now() - DAY * 1000, y = new Date(day).toISOString().slice(0, 10), q = dl.find((x) => x.key === 'dl:' + y) || {};
    await telegram(env, `📊 ورشة المهندس، آخر 24 ساعة\nأجهزة نشطة: ${d.filter((x) => x.ts > day).length} من ${d.length}\nتثبيتات جديدة: ${d.filter((x) => x.f > day).length}\nتنزيلات أمس: ${(q.new || 0)} جديد، ${(q.update || 0)} تحديث\nأعطال: ${c.filter((x) => x.ts > day).length}`);
  },
};

const ADMIN = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>لوحة ورشة المهندس</title>
<style>:root{--bg:#eef1ec;--c:#fff;--t:#14211f;--s:#465652;--a:#1553c7;--on:#fff;--w:#b3261e;--g:#12703f;--l:#cbd4cf}@media(prefers-color-scheme:dark){:root{--bg:#101b1a;--c:#182725;--t:#eef4f1;--s:#a9bab5;--a:#7fb0ff;--on:#0b1a33;--w:#ff9d93;--g:#6fdca0;--l:#2f4440}}
*{box-sizing:border-box;min-width:0}body{margin:0;font:16px/1.6 system-ui,Tahoma,sans-serif;background:var(--bg);color:var(--t)}main{max-width:760px;margin:auto;padding:14px}h1{font-size:21px}h2{font-size:17px;margin:0 0 8px}.c{background:var(--c);border:1px solid var(--l);border-radius:16px;padding:14px;margin-bottom:12px}
input,textarea{width:100%;padding:10px;border-radius:12px;border:1px solid var(--l);background:var(--bg);color:var(--t);font:inherit;margin:4px 0}input[type=checkbox]{width:22px;height:22px}button{background:var(--a);color:var(--on);border:0;border-radius:12px;min-height:44px;padding:8px 14px;font:inherit;font-weight:700;margin:4px 0;cursor:pointer}button.g{background:none;color:var(--a);border:1px solid var(--a)}button.r{background:none;color:var(--w);border:1px solid var(--w)}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--l);overflow-wrap:anywhere}.row:last-child{border:0}.s{color:var(--s);font-size:14px}.ok{color:var(--g)}.bad{color:var(--w)}.k{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}.k div{background:var(--bg);border-radius:12px;padding:8px 12px}.k b{display:block;font-size:24px}.bar{flex:1;height:10px;border-radius:5px;background:var(--bg);overflow:hidden}.bar i{display:block;height:100%;background:var(--a)}.n{width:110px;font-size:14px}pre{white-space:pre-wrap;direction:ltr;text-align:left;font-size:12px;background:var(--bg);padding:8px;border-radius:8px;overflow-wrap:anywhere}</style></head><body><main><h1>⚙️ لوحة ورشة المهندس</h1><p class="s">تجهيز: م. فراس الموسى</p>
<div class="c" id="login"><h2>الدخول</h2><input id="key" type="password" placeholder="مفتاح الأدمن (APP_SECRET)"><button id="in">دخول</button><p id="er" class="bad"></p></div>
<div id="app" hidden><div class="c"><h2>📊 اليوم</h2><div class="k" id="kp"></div></div><div class="c"><h2>📦 الإصدارات</h2><div id="rel"></div></div><div class="c"><h2>🧰 استخدام الأدوات</h2><div id="use"></div></div><div class="c"><h2>🗳️ الأدوات المطلوبة</h2><div id="want"></div></div>
<div class="c"><h2>📱 الأجهزة</h2><div id="ver"></div><details><summary>قائمة الأجهزة</summary><div id="dev"></div></details></div><div class="c"><h2>📈 آخر 14 يوماً</h2><p class="s">تثبيتات جديدة / تنزيلات</p><div id="days"></div></div>
<div class="c"><h2>🎛️ التحكم عن بعد</h2><label class="s">الحد الأدنى للإصدار (versionCode). النسخ الأقدم تُجبر على التحديث.</label><input id="minv" type="number" min="0"><div id="sw"></div><button id="sc">حفظ</button></div>
<div class="c"><h2>🔔 الإعلانات</h2><input id="at" placeholder="العنوان"><textarea id="ab" rows="3" placeholder="النص"></textarea><input id="au" placeholder="رابط https (اختياري)" dir="ltr"><button id="aa">نشر الإعلان</button><div id="anns"></div></div><div class="c"><h2>💥 الأعطال</h2><div id="cr"></div></div><div class="c"><h2>✅ قائمة الفحص</h2><div id="ck"></div></div><button class="g" id="re">تحديث</button> <button class="g" id="out">خروج</button></div></main>
<script>
let K='',S;try{K=localStorage.getItem('wk')||''}catch(e){}
const $=i=>document.getElementById(i),e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),d=t=>t?new Date(t).toLocaleString('ar-SY-u-nu-latn',{dateStyle:'medium',timeStyle:'short'}):'';
const NM={tdh:'الرفع الكلي',ppow:'قدرة المضخة',npsh:'التكهف',popt:'نقطة التشغيل',paff:'تغيير السرعة',ptest:'فحص استلام',motor:'محرك المضخة',cable:'الكابل',energy:'كلفة الضخ',drive:'نقل الحركة',shaft:'الأعمدة',key:'الخوابير',bearing:'البيرنغات',fits:'التوافقات',bend:'ثني الصاج',vernier:'القدمة',micro:'الميكرومتر',pdf:'تقارير PDF',exam_vernier:'اختبار القدمة',exam_micro:'اختبار الميكرومتر',gear:'المسننات',gfind:'مسنن مكسور',gcut:'ورقة مسنن',v3:'فتح 3D',beam:'الجوائز',cam:'الكامات',road:'مسار التعلم',belt:'السيور',bolt:'البراغي',tap:'ثقب اللولبة',weld:'اللحام',rod:'أسلاك اللحام',cutp:'التشغيل',pipe:'الأنابيب',hyd:'الهيدروليك',solar:'الطاقة الشمسية',hvac:'التكييف',lift:'الرفع',maint:'الصيانة',form:'نماذج الاستلام',pocket:'جيب المهندس',quiz:'أسئلة المقابلات',dict:'القاموس'};
async function api(p,b){const r=await fetch('/admin/api/'+p,{method:b?'POST':'GET',headers:{'x-key':K,'content-type':'application/json'},body:b?JSON.stringify(b):undefined}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||r.status);return j}
const act=async(p,b)=>{try{await api(p,b);await load()}catch(x){alert(x.message)}};
async function load(){try{S=await api('state')}catch(x){$('login').hidden=false;$('app').hidden=true;if(K)$('er').textContent=x.message;return}$('login').hidden=true;$('app').hidden=false;draw()}
const bars=(o,nm)=>{const L=Object.entries(o).sort((a,b)=>b[1]-a[1]),m=Math.max(1,...L.map(x=>x[1]));return L.map(([k,n])=>'<div class="row"><span class="n">'+e(nm?nm[k]||k:k)+'</span><span class="bar"><i style="width:'+100*n/m+'%"></i></span><b>'+n+'</b></div>').join('')||'<p class="s">لا بيانات بعد.</p>'};
function draw(){const D=S.devices,now=Date.now(),day=864e5,R=S.release,C=S.candidate,sum=f=>D.reduce((a,x)=>{Object.entries(x.use||{}).forEach(([k,n])=>{const q=f(k);if(q)a[q]=(a[q]||0)+n});return a},{});
$('kp').innerHTML=[['أجهزة مثبّتة',D.length],['نشطة اليوم',D.filter(x=>now-x.ts<day).length],['نشطة خلال أسبوع',D.filter(x=>now-x.ts<7*day).length],['جديدة اليوم',D.filter(x=>now-x.f<day).length],['كل التنزيلات',S.downloads.reduce((a,x)=>a+(x.new||0),0)],['أجهزة مروّتة',D.filter(x=>x.rt).length],['تحت الحد الأدنى',D.filter(x=>x.vc<S.config.minVersion).length],['أعطال خلال أسبوع',S.crashes.filter(x=>now-x.ts<7*day).length]].map(x=>'<div><span class="s">'+x[0]+'</span><b>'+x[1]+'</b></div>').join('');
$('rel').innerHTML='<p>المنشور للمستخدمين: <b>'+e(R.name||'لا يوجد')+'</b> <span class="s">(versionCode '+(R.code||0)+')</span></p>'+(C.code>(R.code||0)?'<p class="ok">نسخة جديدة للتجربة: <b>'+e(C.name)+'</b> (versionCode '+C.code+'). تراها أنت فقط حتى تنشرها.</p><p class="s">للمطوّر: '+e(C.dev||'—')+'</p><label class="s">ما الجديد للمستخدمين</label><textarea id="pn" rows="4">'+e(C.notes)+'</textarea><button data-pub="'+C.code+'">نشر '+e(C.name)+' للمستخدمين</button>':'')+'<p class="s">رابط التنزيل الثابت: <a href="/apk">'+e(location.origin)+'/apk</a></p><details><summary>كل الإصدارات والرجوع</summary>'+S.history.map(h=>'<div class="row"><span>'+e(h.name)+' <span class="s">('+h.code+') '+d(h.ts)+'</span></span>'+(h.code===R.code?'<b class="ok">منشور</b>':'<button class="g" data-pub="'+h.code+'">اجعله المنشور</button>')+'</div>').join('')+'</details>';
$('use').innerHTML=bars(sum(k=>k.startsWith('want_')?0:k),NM);$('want').innerHTML=bars(sum(k=>k.startsWith('want_')?k.slice(5):0),NM);
const V={};D.forEach(x=>V[x.vn]=(V[x.vn]||0)+1);$('ver').innerHTML=bars(V);$('dev').innerHTML=D.sort((a,b)=>b.ts-a.ts).slice(0,200).map(x=>'<div class="row"><span>'+e(x.model)+(x.ad?' 🛠️':'')+(x.rt?' 🔓':'')+' <span class="s">أندرويد '+e(x.a)+'</span></span><span class="s">'+e(x.vn)+'، '+d(x.ts)+'</span></div>').join('');
$('days').innerHTML=[...Array(14)].map((_,i)=>{const q=new Date(now-i*day).toISOString().slice(0,10),n=D.filter(x=>new Date(x.f).toISOString().slice(0,10)===q).length,w=S.downloads.find(x=>x.key==='dl:'+q)||{};return'<div class="row"><span>'+q+'</span><b>'+n+' / '+((w.new||0)+(w.update||0))+'</b></div>'}).join('');
$('minv').value=S.config.minVersion;$('sw').innerHTML=Object.keys(S.labels).map(k=>'<label class="row"><span>'+S.labels[k]+'</span><input type="checkbox" data-sw="'+k+'" '+(S.config.switches[k]?'checked':'')+'></label>').join('');
$('anns').innerHTML=S.ann.map(a=>'<div class="row"><div><b>'+e(a.title)+'</b><div class="s">'+e(a.body)+'<br>'+d(a.ts)+'</div></div><button class="r" data-ad="'+e(a.id)+'">حذف</button></div>').join('');
const F=s=>{const f=S.fixes[s]||{};return typeof f==='string'?{t:f,m:''}:{t:f.t||'',m:f.m||'',c:f.c}},G={};S.crashes.forEach(c=>{const g=G[c.sig]=G[c.sig]||{n:0,ts:0,v:{}};g.n++;g.v[c.vn]=1;if(c.ts>g.ts){g.ts=c.ts;g.c=c}});$('cr').innerHTML=Object.entries(G).sort((a,b)=>b[1].ts-a[1].ts).map(([s,g])=>'<div style="border-bottom:1px solid var(--l);padding:8px 0"><b>'+g.n+'×</b> <span class="s">'+e(Object.keys(g.v).join('، '))+'، '+e(g.c.model)+'، '+d(g.ts)+'</span><pre>'+e(g.c.head)+'</pre><input data-fx="'+e(s)+'" placeholder="السبب والحل" value="'+e(F(s).t)+'"><input data-fm="'+e(s)+'" placeholder="رسالة تظهر للمستخدم (اختياري)" value="'+e(F(s).m)+'"><label class="row"><span>يحتاج تعديل كود</span><input type="checkbox" data-fc="'+e(s)+'" '+(F(s).c?'checked':'')+'></label><button class="g" data-sv="'+e(s)+'">حفظ الحل</button> <button class="g" data-cp="'+e(g.c.key)+'">نسخ التفاصيل</button> <button class="r" data-cd="'+e(s)+'">حذف</button></div>').join('')||'<p class="ok">لا توجد أعطال.</p>';
$('ck').innerHTML=[[R.code>0,'إصدار منشور للمستخدمين'],[true,'الحد الأدنى للإصدار مفعّل'],[true,'الإعلانات والجرس'],[true,'مفاتيح إيقاف الأدوات'],[D.length>0,'وصلت إحصائيات من جهاز'],[S.history.length>0,'الإصدارات محفوظة للرجوع'],[!S.crashes.length,'لا أعطال مفتوحة']].map(x=>'<div class="row"><span>'+x[1]+'</span><b class="'+(x[0]?'ok':'bad')+'">'+(x[0]?'✓':'ناقص')+'</b></div>').join('')}
$('in').onclick=()=>{K=$('key').value.trim();try{localStorage.setItem('wk',K)}catch(x){}load()};$('out').onclick=()=>{try{localStorage.removeItem('wk')}catch(x){}location.reload()};$('re').onclick=load;
$('sc').onclick=()=>{const sw={};document.querySelectorAll('[data-sw]').forEach(i=>sw[i.dataset.sw]=i.checked);const v=+$('minv').value||0;if(v>S.config.minVersion&&!confirm('سيُجبر كل من نسخته أقدم من '+v+' على التحديث. متابعة؟'))return;act('config',{minVersion:v,switches:sw})};
$('aa').onclick=()=>act('ann',{title:$('at').value,body:$('ab').value,url:$('au').value}).then(()=>{$('at').value=$('ab').value=$('au').value=''});
document.addEventListener('click',async ev=>{const t=ev.target.dataset;if(t.pub){if(confirm('نشر هذا الإصدار لكل المستخدمين؟'))act('publish',{code:+t.pub,notes:$('pn')?$('pn').value:''})}else if(t.ad){if(confirm('حذف الإعلان؟'))act('ann-del',{id:t.ad})}else if(t.sv)act('fix',{sig:t.sv,text:document.querySelector('[data-fx="'+t.sv+'"]').value,msg:document.querySelector('[data-fm="'+t.sv+'"]').value,code:document.querySelector('[data-fc="'+t.sv+'"]').checked});else if(t.cd){if(confirm('حذف تقارير هذا العطل؟'))act('crash-del',{sig:t.cd})}else if(t.cp){try{const j=await api('crash?key='+encodeURIComponent(t.cp));await navigator.clipboard.writeText(j.trace);alert('نُسخ')}catch(x){alert(x.message)}}});
if(K)load();
</script></body></html>`;
