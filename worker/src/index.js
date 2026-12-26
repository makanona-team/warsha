// سيرفر «ورشة المهندس»: إعدادات بعيدة، إجبار تحديث، نشر يدوي للإصدارات، إعلانات، إحصائيات، أعطال، نسخ احتياطي. لوحة التحكم داخل التطبيق فقط.
const REPO = 'makanona-team/warsha';
const apk = (name) => `https://github.com/${REPO}/releases/download/v${name}/warsha.apk`;
const LABELS = {
  telemetry: 'استقبال الإحصائيات والأعطال', view3d: 'العرض ثلاثي الأبعاد', advice: 'تفسير النتائج والنصائح', diag: 'تشخيص الأعطال', photos: 'الصور التوضيحية', rank: 'ترتيب المتسابقين', tool_loop: 'إشارة \u20664-20 mA\u2069', forms: 'نماذج الاستلام', tour: 'الفقاعات التعليمية', tool_pefus: 'لحام أنابيب PE', tool_beam: 'الجوائز', tool_torsion: 'الالتواء', tool_spindle: 'المغزل اللولبي', tool_sym: 'رموز الهيدروليك', dict: 'القاموس الهندسي', road: 'مسار التعلم', tool_sling: 'الرفع بالحبال', tool_cog: 'مركز الثقل', tool_vib: 'تقييم الاهتزاز', tool_align: 'المحاذاة', tool_grease: 'شحم البيرنغ', tool_cyl: 'الأسطوانات', tool_air: 'الضاغط والخزان', tool_vbelt: 'سيور V', tool_chain: 'الجنازير', tool_cutp: 'التشغيل', tool_hx: 'المبادل الحراري', tool_cam: 'الكامات', quiz: 'مسابقة المهندس', tool_drive: 'نقل الحركة', tool_gear: 'تصميم المسننات', tool_gfind: 'التعرف على مسنن', tool_gcut: 'ورقة تصنيع مسنن', tool_bolt: 'شد البراغي', tool_tap: 'ثقب اللولبة', tool_weld: 'قوة اللحام', tool_rod: 'كمية أسلاك اللحام', tool_p2h: 'الضغط إلى رفع', tool_sub: 'المضخة الغاطسة', tool_solar: 'الضخ الشمسي', tool_flange: 'الفلنجات والصمامات', tool_peco: 'القطر الاقتصادي', tool_hammer: 'الطرق المائي', tool_ptank: 'خزان الضغط', tool_tank: 'الخزانات', tool_sch: 'جدول الأنابيب', tool_acload: 'حمل التكييف', tool_cold: 'غرف التبريد', tool_acrun: 'تشغيل التكييف', tool_units: 'تحويل الوحدات', tool_wt: 'أوزان المعادن', tool_hard: 'القساوة', tool_mats: 'مكافئات المواد', tool_shaft: 'الأعمدة والعزوم', tool_key: 'الخوابير', tool_bearing: 'عمر البيرنغ',
  tool_tdh: 'الرفع الكلي', tool_ppow: 'قدرة المضخة', tool_npsh: 'التكهف', tool_popt: 'نقطة التشغيل', tool_paff: 'تغيير السرعة أو المروحة', tool_ptest: 'فحص استلام مضخة', tool_motor: 'محرك المضخة', tool_cable: 'كابل المحرك', tool_energy: 'كلفة الضخ',
  tool_fits: 'التوافقات', tool_bend: 'ثني الصاج', tool_vernier: 'محاكي القدمة', tool_micro: 'محاكي الميكرومتر',
};
const DAY = 86400;
const SINCE = 6; // 1.5: أول إصدار بمفتاح التوقيع الجديد. ما قبله لا يُنشر ولا يُحدَّث فوقه
const rel_ = async (env) => { const r = await get(env, 'release', {}); return (r.code || 0) >= SINCE ? r : {}; };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
const get = async (env, k, d) => (await env.KV.get(k, 'json')) || d;
const put = (env, k, v, o) => env.KV.put(k, JSON.stringify(v), o);
const config = async (env) => { const c = await get(env, 'config', {}), sw = {}; if (c.minVersion < SINCE) c.minVersion = 0; for (const k in LABELS) sw[k] = !(c.switches && c.switches[k] === false); return { minVersion: c.minVersion || 0, switches: sw }; };
const isAdmin = (req, env) => { const a = req.headers.get('x-key') || '', b = env.ADMIN_KEY || ''; if (!b || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const sigOf = (t) => { const l = String(t).split('\n').slice(1).map((x) => x.trim()).filter(Boolean).slice(0, 2).join(' | ').replace(/\d{4,}/g, '#'); let h = 5381; for (let i = 0; i < l.length; i++) h = ((h * 33) ^ l.charCodeAt(i)) >>> 0; return [h.toString(36), clip(l, 260)]; };
const code = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(12)); return [...r].map((x) => A[x % A.length]).join(''); };
const listAll = async (env, prefix) => { let all = [], cursor; do { const r = await env.KV.list({ prefix, cursor, limit: 1000 }); all = all.concat(r.keys.map((k) => ({ key: k.name, ...(k.metadata || {}) }))); cursor = r.list_complete ? null : r.cursor; } while (cursor && all.length < 8000); return all; };
const body = async (req, max) => { const t = await req.text(); if (t.length > max) return null; try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } };
const today = () => new Date().toISOString().slice(0, 10);

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname.replace(/\/+$/, '') || '/', m = req.method;

    if (p === '/config' && m === 'GET') {
      const admin = isAdmin(req, env), [c, rel, cand, ann] = await Promise.all([config(env), rel_(env), admin ? get(env, 'candidate', {}) : {}, get(env, 'ann', [])]);
      const l = admin && (cand.code || 0) > (rel.code || 0) ? cand : rel;
      return json({ minVersion: c.minVersion, switches: c.switches, latestVersion: l.code || 0, latestName: l.name || '', latestUrl: l.name ? `${url.origin}/apk?v=${encodeURIComponent(l.name)}` : '', whatsNew: l.notes || '', ...(admin && l.dev ? { devNotes: l.dev } : {}), announcements: ann.slice(0, 30) });
    }
    // الرابط الثابت للتنزيل: يحوّل إلى آخر إصدار منشور للمستخدمين ويعدّ التنزيلات
    if (p === '/apk' && m === 'GET') {
      const [rel, cand] = await Promise.all([rel_(env), get(env, 'candidate', {})]), v = url.searchParams.get('v');
      const name = v && (v === rel.name || v === cand.name) ? v : rel.name; if (!name) return json({ error: 'لا يوجد إصدار منشور بعد' }, 404);
      ctx.waitUntil((async () => { const k = 'dl:' + today(), d = await get(env, k, {}); const w = v ? 'update' : 'new'; d[w] = (d[w] || 0) + 1; await env.KV.put(k, JSON.stringify(d), { metadata: d, expirationTtl: 400 * DAY }); })());
      return new Response(null, { status: 302, headers: { location: apk(name), 'cache-control': 'no-store' } });
    }
    if (p === '/ping' && m === 'POST') {
      const b = await body(req, 8000); if (!b || !/^[\w-]{8,40}$/.test(b.id || '')) return json({ ok: false }, 400);
      const now = Date.now(), nm = clip(b.name, 40).trim(), o = Math.min(+b.open || 0, now); // o آخر فتح للتطبيق، nm الاسم الذي كتبه المستخدم
      const old = (await env.KV.getWithMetadata('dev:' + b.id)).metadata; if (old && old.vc === (b.vc | 0) && !old.ad === !b.admin && (old.nm || '') === nm && now - old.ts < (o > (old.o || 0) ? 5 : 20) * 3600e3) return json({ ok: true }); // لا كتابة بلا داعٍ: الحد المجاني 1000 كتابة يومياً
      const use = {}; let sz = 0; Object.entries(b.use && typeof b.use === 'object' ? b.use : {}).filter(([k, n]) => /^\w{2,14}$/.test(k) && Number.isFinite(n)).sort((x, y) => y[1] - x[1]).some(([k, n]) => { n = Math.min(n | 0, 99999); sz += k.length + String(n).length + 4; if (sz > 560) return true; use[k] = n; }); // حد بيانات KV 1024 بايت
      await env.KV.put('dev:' + b.id, '1', { metadata: { vc: b.vc | 0, vn: clip(b.vn, 12), model: clip(b.model, 40), a: clip(b.android, 6), f: +b.first || now, ts: now, ...(o ? { o } : {}), ...(nm ? { nm } : {}), ad: b.admin ? 1 : 0, rt: b.root ? 1 : 0, use }, expirationTtl: 180 * DAY });
      return json({ ok: true });
    }
    // ترتيب المتسابقين: لمن انضم بنفسه. المعرّف لا يظهر لأحد غير الأدمن. القائمة تُحسب مرة كل ربع ساعة لأن حد KV المجاني 1000 قراءة قوائم و1000 كتابة يومياً
    if (p === '/rank' && m === 'POST') {
      const b = await body(req, 2000), adm = isAdmin(req, env); if (!b || !/^[\w-]{8,40}$/.test(b.id || '')) return json({ ok: false }, 400);
      if (!(await config(env)).switches.rank) return json({ ok: false }, 403);
      const now = Date.now(), wk = Math.floor((Math.floor((now + 108e5) / 864e5) - 2) / 7), key = 'rk:' + b.id, old = (await env.KV.getWithMetadata(key)).metadata; let fresh = false;
      if (b.hide) { if (!adm || !/^rk:[\w-]{8,40}$/.test(b.hide)) return json({ ok: false }, 401); const h = (await env.KV.getWithMetadata(b.hide)).metadata; if (h) await env.KV.put(b.hide, '1', { metadata: { ...h, hid: 1 }, expirationTtl: 180 * DAY }); fresh = b.hide; }
      if (b.off) { if (old && old.hid) await env.KV.put(key, '1', { metadata: { n: '', p: 0, w: 0, wk, ts: now, hid: 1 }, expirationTtl: 180 * DAY }); else if (old) await env.KV.delete(key); fresh = key; }
      const cap = (x, n) => Math.max(0, Math.min(+x | 0, n)), nm = clip(b.name, 24).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim(), q = { n: nm, p: cap(b.p, 1e6), w: b.wk === wk ? cap(b.w, 20000) : 0, wk, ts: now, ...(old && old.hid ? { hid: 1 } : {}) };
      if (!b.off && nm.length >= 2 && (!old || old.n !== q.n || ((old.p !== q.p || old.wk !== wk) && now - old.ts > 9e5))) await env.KV.put(key, '1', { metadata: q, expirationTtl: 180 * DAY });
      let c = await get(env, 'rkboard', null);
      if (!c || now - c.ts > 9e5 || c.wk !== wk) { const L = (await listAll(env, 'rk:')).filter((x) => !x.hid && x.n), top = (f) => L.map((x) => ({ k: x.key, n: x.n, p: f(x) })).filter((x) => x.p > 0).sort((x, y) => y.p - x.p).slice(0, 300); c = { ts: now, wk, week: top((x) => (x.wk === wk ? x.w : 0)), all: top((x) => x.p) }; await put(env, 'rkboard', c); }
      else if (fresh) { c.week = c.week.filter((x) => x.k !== fresh); c.all = c.all.filter((x) => x.k !== fresh); await put(env, 'rkboard', c); }
      const out = { me: {} }; for (const [t, v] of [['week', q.w], ['all', q.p]]) { const L = c[t].filter((x) => x.k !== key && x.k !== fresh); if (!b.off && !q.hid && nm.length >= 2 && v > 0) L.push({ k: key, n: nm, p: v }); L.sort((x, y) => y.p - x.p); const i = L.findIndex((x) => x.k === key); out.me[t] = i + 1; out[t] = L.slice(0, 20).map((x) => ({ n: x.n, p: x.p, ...(x.k === key ? { me: 1 } : adm ? { k: x.k } : {}) })); }
      return json(out);
    }
    if (p === '/crash' && m === 'POST') {
      const b = await body(req, 20000); if (!b || !b.trace) return json({ ok: false }, 400);
      const [sig, head] = sigOf(b.trace); await env.KV.put(`crash:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`, clip(b.trace, 8000), { metadata: { vn: clip(b.vn, 12), model: clip(b.model, 40), sig, head: clip(head, 200), ts: Date.now() }, expirationTtl: 60 * DAY });
      const fx = (await get(env, 'fixes', {}))[sig];
      return json({ ok: true, msg: (fx && fx.m) || '' });
    }
    if (p === '/backup' && m === 'POST') {
      const b = await body(req, 900000); if (!b || !b.data || typeof b.data !== 'object') return json({ ok: false }, 400);
      const c = /^[A-Z2-9]{12}$/.test(b.code || '') && (await env.KV.get('bk:' + b.code)) ? b.code : code();
      await put(env, 'bk:' + c, { data: b.data, ts: Date.now() }, { expirationTtl: 730 * DAY }); return json({ code: c });
    }
    if (p === '/restore' && m === 'POST') { const b = await body(req, 500); const v = b && /^[A-Z2-9]{12}$/.test(b.code || '') && (await get(env, 'bk:' + b.code, null)); return v ? json(v) : json({ ok: false }, 404); }

    if (p === '/' && m === 'GET') return Response.redirect(url.origin + '/apk', 302);
    if (!p.startsWith('/admin/api/')) return json({ error: 'not found' }, 404);
    if (!isAdmin(req, env)) return json({ error: 'المفتاح خاطئ' }, 401);
    const a = p.slice(11);

    if (a === 'check') return json({ ok: true });
    if (a === 'state' && m === 'GET') {
      const [c, rel, cand, hist, ann, fixes, devices, crashes, dls] = await Promise.all([config(env), rel_(env), get(env, 'candidate', {}), get(env, 'history', []), get(env, 'ann', []), get(env, 'fixes', {}), listAll(env, 'dev:'), listAll(env, 'crash:'), listAll(env, 'dl:')]);
      return json({ config: c, release: rel, candidate: cand, history: hist.filter((h) => h.code >= SINCE), ann, fixes, devices, crashes, downloads: dls, labels: LABELS, origin: url.origin, repo: REPO });
    }
    if (a === 'crash' && m === 'GET') { const k = url.searchParams.get('key') || ''; return k.startsWith('crash:') ? json({ trace: await env.KV.get(k) }) : json({ error: 'bad key' }, 400); }
    const b = m === 'POST' ? await body(req, 20000) : null; if (!b) return json({ error: 'طلب غير صالح' }, 400);
    if (a === 'build') { // من GitHub Actions بعد كل بناء
      const r = { code: b.code | 0, name: clip(b.name, 12), notes: clip(b.notes, 2000), dev: clip(b.dev, 2000), ts: Date.now() }; if (!r.code || !/^[\d.]+$/.test(r.name)) return json({ error: 'code و name مطلوبان' }, 400);
      await put(env, 'candidate', r); const h = (await get(env, 'history', [])).filter((x) => x.code !== r.code); h.unshift(r); await put(env, 'history', h.slice(0, 60));
      const rel = await rel_(env); if (rel.code === r.code) await put(env, 'release', { ...r, notes: rel.notes }); // لا يُنشر شيء تلقائياً، ولا حتى الأول
      return json({ ok: true, published: rel.code === r.code });
    }
    if (a === 'publish') { // نشر إصدار للمستخدمين، أو الرجوع إلى إصدار أقدم للتنزيل الجديد
      const r = (await get(env, 'history', [])).find((x) => x.code === (b.code | 0) && x.code >= SINCE); if (!r) return json({ error: 'الإصدار غير موجود في السجل' }, 404);
      const c = await config(env); if (c.minVersion > r.code) return json({ error: `الحد الأدنى الحالي (${c.minVersion}) أعلى من هذا الإصدار. خفّضه أولاً.` }, 400);
      await put(env, 'release', { ...r, notes: clip(b.notes, 2000) || r.notes || 'تحسينات في الأداء والاستقرار.' }); return json({ ok: true });
    }
    if (a === 'config') {
      const rel = await rel_(env), v = b.minVersion | 0; if (v < 0 || v > (rel.code || 0)) return json({ error: `الحد الأدنى لا يمكن أن يتجاوز الإصدار المنشور للمستخدمين (${rel.code || 0}).` }, 400);
      const sw = {}; for (const k in LABELS) sw[k] = !(b.switches && b.switches[k] === false); await put(env, 'config', { minVersion: v, switches: sw }); return json({ ok: true });
    }
    if (a === 'ann') { if (!clip(b.title, 1).trim()) return json({ error: 'اكتب عنواناً' }, 400); const u = clip(b.url, 300), l = await get(env, 'ann', []); l.unshift({ id: Date.now().toString(36), title: clip(b.title, 120), body: clip(b.body, 2000), url: /^https:\/\//.test(u) ? u : '', ts: Date.now() }); await put(env, 'ann', l.slice(0, 50)); return json({ ok: true }); }
    if (a === 'ann-del') { await put(env, 'ann', (await get(env, 'ann', [])).filter((x) => x.id !== b.id)); return json({ ok: true }); }
    if (a === 'fix') { const f = await get(env, 'fixes', {}); if (b.text || b.msg) f[clip(b.sig, 12)] = { t: clip(b.text, 500), m: clip(b.msg, 300), c: !!b.code }; else delete f[b.sig]; await put(env, 'fixes', f); return json({ ok: true }); }
    if (a === 'crash-del') { await Promise.all((await listAll(env, 'crash:')).filter((c) => c.sig === b.sig).slice(0, 400).map((c) => env.KV.delete(c.key))); return json({ ok: true }); }
    return json({ error: 'not found' }, 404);
  },
};
