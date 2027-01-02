/* حسابات المستخدمين. الدخول بحساب غوغل، أو ببوت تلغرام الذي يوثّق رقم الهاتف، أو برمز يصنعه الأدمن لمن ليس عنده تلغرام.
   ac:<رقم الحساب> الحساب: nm الاسم، ph الهاتف الموثّق، tg رقم تلغرام، tu معرّفه، lv المستوى، ex انتهاء الصلاحيات، sw ما فُتح أو أُغلق له وحده، ban موقوف، dv أجهزته، log السجل
   em إيميل غوغل، gs رقمه الثابت. ap:<هاتف> و ag:<تلغرام> و agg:<غوغل> تدل على الحساب. ad:<جهاز> {u, h بصمة مفتاح الدخول، k مفتاح نسخته التلقائية}
   al:<رمز> طلب دخول لعشر دقائق، at:<تلغرام> أي طلب فتحه هذا الشخص، ai:<رمز> رمز دخول من الأدمن، lvl صلاحيات كل مستوى
   gate متى يُطلب الحساب: m (off مطفأ، feat للمزايا، late بعد d أيام، all للجميع)، k المزايا، t وقت التشغيل */
const LV = { u: 'مستخدم', f: 'مؤسس', r: 'مراجع', p: 'مميّز', c: 'شركة' }, MAXDEV = 3, TTL = 600, WEEK = 7 * 86400, NM = 'ورشة المهندس';
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const DEV = /^[\w-]{8,40}$/, UID = /^\d{4,9}$/, KEY = /^(eng|tool)_\w{2,10}$/;
const GK = ['quiz', 'pdf', 'strip', 'sim', 'game', 'road', 'new'], GM = ['off', 'feat', 'late', 'all'];
const h_ = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const maskE = (e) => { const [a, b] = String(e || '').split('@'); return b ? a.slice(0, 2) + '•••@' + b : ''; };
const mask = (p) => (p ? p.slice(0, 4) + ' ••• ' + p.slice(-3) : '');

export const accounts = ({ json, get, put, clip, code, room, purge, vals, LABELS }) => {
  const now = () => Date.now(), ac = (env, u) => get(env, 'ac:' + u, null), save = (env, u, a) => put(env, 'ac:' + u, a);
  const note = (a, x) => { a.log = [{ t: now(), x }, ...(a.log || [])].slice(0, 30); };
  const keys = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => KEY.test(k) && k in LABELS && typeof v === 'boolean').slice(0, 60));
  const done = (a) => !!a.ex && a.ex < now(); // انتهت المدة: يعود إلى المستوى العادي
  const view = (u, a, dev) => ({ id: u, nm: a.nm || '', lv: done(a) ? 'u' : a.lv || 'u', ln: LV[done(a) ? 'u' : a.lv] || LV.u, ph: mask(a.ph), ok: a.ph ? 1 : 0, ...(a.em ? { em: maskE(a.em) } : {}), ...(a.tg ? { tg: 1 } : {}), f: a.f, ...(a.ex && !done(a) ? { ex: a.ex } : {}), ...(a.ban ? { ban: 1 } : {}), dv: Object.entries(a.dv || {}).sort((x, y) => y[1].t - x[1].t).map(([k, d]) => ({ i: d.i, m: d.m, t: d.t, ...(k === dev ? { me: 1 } : {}) })) });

  // الحساب الذي يملك هذا الجهاز مفتاحه، أو null
  const who = async (env, dev, tok) => { if (!DEV.test(dev || '') || !/^[0-9a-f]{64}$/.test(tok || '')) return null; const d = await get(env, 'ad:' + dev, null); if (!d || !same(d.h, await sha(tok))) return null; const a = await ac(env, d.u); return a && (a.dv || {})[dev] ? { u: d.u, a, d } : null; };
  // ما يتغير عند هذا الحساب من مفاتيح التحكم: صلاحيات مستواه ثم ما خُصّ به. الموقوف يُغلق عنه الترتيب والمراسلة
  const rights = async (env, a) => (a.ban ? { rank: false, contact: false, link: false } : done(a) ? {} : { ...keys((await get(env, 'lvl', {}))[a.lv]), ...keys(a.sw) });
  // يضيف الحساب وصلاحياته إلى رد /config. old القيم الأصلية، ليعود إليها الهاتف وحده إن انتهت المدة وهو بلا إنترنت
  const apply = async (env, ctx, dev, tok, res) => {
    const w = await who(env, dev, tok); if (!w) return { ...res, acc: { gone: 1 } }; const R = await rights(env, w.a), old = {}; for (const k in R) if (res.switches[k] !== R[k]) old[k] = res.switches[k];
    const me = w.a.dv[dev]; if (now() - me.t > 12 * 36e5) ctx.waitUntil((async () => { const a = await ac(env, w.u); if (a && a.dv[dev]) { a.dv[dev].t = now(); a.o = now(); await save(env, w.u, a); } })().catch(() => {}));
    return { ...res, switches: { ...res.switches, ...R }, acc: { ...view(w.u, w.a, dev), old } };
  };
  const drop = async (env, a, dev) => { if (a.dv) delete a.dv[dev]; await env.KV.delete('ad:' + dev); };
  const erase = async (env, u, a) => { await Promise.all([...Object.keys(a.dv || {}).map((d) => 'ad:' + d), a.ph && 'ap:' + a.ph, a.tg && 'ag:' + a.tg, a.gs && 'agg:' + a.gs, 'ac:' + u].filter(Boolean).map((k) => purge(env, k))); };
  const fresh = async (env, o) => { const r = await env.DB.prepare("INSERT INTO cnt(d,k,n) VALUES('seq','acc',1) ON CONFLICT(d,k) DO UPDATE SET n=n+1 RETURNING n").first(), u = String(1000 + r.n); await save(env, u, { f: now(), lv: 'u', dv: {}, ...o }); return u; };

  // يربط الجهاز بالحساب ويعطيه مفتاح دخول جديداً. المفتاح نفسه لا يُحفظ على السيرفر، بل بصمته
  const enter = async (env, u, b, how) => {
    const a = await ac(env, u); if (!a) return null; const tok = hex(crypto.getRandomValues(new Uint8Array(32))), was = await get(env, 'ad:' + b.id, null); if (was && was.u !== u) { const o = await ac(env, was.u); if (o) { await drop(env, o, b.id); await save(env, was.u, o); } }
    a.dv = a.dv || {}; const prev = a.dv[b.id], ids = Object.keys(a.dv).filter((d) => d !== b.id).sort((x, y) => a.dv[x].t - a.dv[y].t); while (ids.length >= MAXDEV) await drop(env, a, ids.shift());
    a.dv[b.id] = { i: prev ? prev.i : Math.max(0, ...Object.values(a.dv).map((d) => d.i || 0)) + 1, m: clip(b.model, 40), vn: clip(b.vn, 12), t: now() }; a.o = now(); const nm = clip(b.nm, 40).trim(); if (nm) a.nm = nm; if (!prev) note(a, `دخل من ${clip(b.model, 40) || 'جهاز'} (${how})`);
    await put(env, 'ad:' + b.id, { u, h: await sha(tok), ...(/^[0-9a-f]{40,64}$/.test(b.k || '') ? { k: b.k } : {}) }); await save(env, u, a);
    const c = await copyOf(env, a, b.id); return { ok: 1, tok, acc: { ...view(u, a, b.id), old: {} }, ...(c ? { copy: { t: c.ts, m: c.m } } : {}) };
  };
  // أحدث نسخة تلقائية من أجهزته الأخرى: هكذا ينتقل تقدّمه إلى هاتفه الجديد
  const copyOf = async (env, a, dev) => { let best = null; for (const d of Object.keys(a.dv || {})) { if (d === dev) continue; const r = await get(env, 'ad:' + d, null), c = r && r.k && await get(env, 'ab:' + r.k, null); if (c && c.data && (!best || c.ts > best.ts)) best = { ...c, m: a.dv[d].m }; } return best; };

  /* طلبات التطبيق */
  const client = async (env, b, on, tok, origin) => {
    if (!b || !DEV.test(b.id || '')) return json({ ok: 0 }, 400); const bad = (error, s = 400) => json({ ok: 0, error }, s);
    if (b.a === 'start') {
      const G = b.v === 'g', bot = G ? null : await get(env, 'tgbot', null); if (!on || (G ? !gready(env) : !env.TG_BOT_TOKEN || !bot || !bot.u)) return bad(`الدخول ب${G ? 'غوغل' : 'تلغرام'} متوقف مؤقتاً.`, 403); const own = await who(env, b.id, tok); // له حساب: نربط به ولا ننشئ غيره if (!(await room(env, 'acs', 3000))) return bad('طلبات كثيرة اليوم. جرّب غداً.', 429);
      const n = code() + code(), c = String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000)); await put(env, 'al:' + n, { id: b.id, c, m: clip(b.model, 40), st: 'new', ...(G ? { g: 1 } : {}), ...(own ? { link: own.u } : {}) }, { expirationTtl: TTL }); return json({ ok: 1, n, c, v: G ? 'g' : 't', u: G ? `${env.HOME || origin}/g/${n}` : `https://t.me/${bot.u}?start=${n}`, ttl: TTL });
    }
    if (b.a === 'poll') {
      const k = 'al:' + String(b.n || ''), l = /^[A-Z2-9]{24}$/.test(b.n || '') ? await get(env, k, null) : null; if (!l || l.id !== b.id) return json({ ok: 0, st: 'gone' }); if (l.st !== 'ok') return json({ ok: 0, st: l.st, ...(l.er ? { er: l.er } : {}) });
      await env.KV.delete(k); const r = await enter(env, l.u, b, l.g ? 'غوغل' : 'تلغرام'); return r ? json(r) : json({ ok: 0, st: 'gone' });
    }
    if (b.a === 'code') {
      const c = String(b.c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!on) return bad('الدخول متوقف مؤقتاً.', 403); if (!/^[A-Z2-9]{8}$/.test(c)) return bad('الرمز 8 أحرف وأرقام.'); if (!(await room(env, 'acc', 1000))) return bad('محاولات كثيرة اليوم. جرّب غداً.', 429);
      const i = await get(env, 'ai:' + c, null); if (!i) return bad('الرمز غير صحيح، أو انتهت مدته، أو استُعمل من قبل.', 404); await env.KV.delete('ai:' + c); const r = await enter(env, i.u, b, 'رمز'); return r ? json(r) : bad('الحساب محذوف.', 404);
    }
    const w = await who(env, b.id, tok); if (!w) return json({ ok: 0, gone: 1 }, 401); const { u, a } = w;
    if (b.a === 'pull') { const c = await copyOf(env, a, b.id); return json(c ? { ok: 1, data: c.data } : { ok: 0 }); }
    if (b.a === 'nm') { const nm = clip(b.nm, 40).trim(); if (nm && nm !== a.nm) { a.nm = nm; await save(env, u, a); } return json({ ok: 1, acc: { ...view(u, a, b.id), old: {} } }); }
    if (b.a === 'out') { const d = b.i ? Object.keys(a.dv).find((x) => a.dv[x].i === b.i) : b.id; if (d) { note(a, `خرج ${a.dv[d].m}`); await drop(env, a, d); await save(env, u, a); } return json(d === b.id ? { ok: 1, gone: 1 } : { ok: 1, acc: { ...view(u, a, b.id), old: {} } }); }
    if (b.a === 'del') { await erase(env, u, a); return json({ ok: 1, gone: 1, del: 1 }); }
    return json({ ok: 0 }, 400);
  };

  /* البوت */
  const tg = async (env, m, o) => { try { const r = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o || {}) }); return await r.json(); } catch (e) { return { ok: false }; } };
  const hookKey = (env) => sha('warsha tg hook ' + env.ADMIN_KEY + env.TG_BOT_TOKEN);
  const KB = { keyboard: [[{ text: '📱 مشاركة رقمي والدخول', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true }, OFF = { remove_keyboard: true };
  const hook = async (env, req, on) => {
    if (!env.TG_BOT_TOKEN || !env.ADMIN_KEY || !same(req.headers.get('x-telegram-bot-api-secret-token') || '', await hookKey(env))) return json({ ok: false }, 401);
    let x = null; try { x = JSON.parse(await req.text()); } catch (e) { /* لا شيء */ } const m = x && x.message; if (!m || !m.from || m.from.is_bot || !m.chat || m.chat.type !== 'private') return json({ ok: true });
    const say = async (text, kb) => { await tg(env, 'sendMessage', { chat_id: m.chat.id, text, ...(kb ? { reply_markup: kb } : {}) }); return json({ ok: true }); }, from = String(m.from.id), st = /^\/start(?:@\w+)?(?:\s+([A-Z2-9]{24}))?\s*$/.exec(m.text || '');
    if (!on) return say('الدخول متوقف مؤقتاً. جرّب لاحقاً.', OFF);
    if (st && st[1]) {
      const l = await get(env, 'al:' + st[1], null); if (!l || l.st === 'ok') return say(`⌛ انتهت مدة هذا الطلب. ارجع إلى «${NM}» واضغط الدخول من جديد.`, OFF);
      await put(env, 'at:' + from, { n: st[1] }, { expirationTtl: TTL }); await put(env, 'al:' + st[1], { ...l, st: 'open' }, { expirationTtl: TTL });
      return say(`🔐 الدخول إلى «${NM}»\n\nالجهاز: ${l.m || 'غير معروف'}\nالرمز: ${l.c}\n\nتأكد أن الرمز نفسه ظاهر الآن في تطبيقك، ثم اضغط الزر في الأسفل لمشاركة رقمك.\n\n⚠️ إن أرسل لك أحد هذا الرابط ولم تطلب الدخول بنفسك، فلا تضغط الزر.`, KB);
    }
    if (m.contact) {
      const t = await get(env, 'at:' + from, null), l = t && await get(env, 'al:' + t.n, null); if (!l || l.st === 'ok') return say(`⌛ لا يوجد طلب مفتوح. ابدأ من «${NM}»: المزيد، ثم «حسابي».`, OFF);
      if (String(m.contact.user_id || '') !== from || m.forward_date || m.forward_origin) return say('❌ أرسل رقمك أنت بالزر في الأسفل، لا رقم شخص آخر.', KB);
      const ph = '+' + String(m.contact.phone_number || '').replace(/\D/g, ''); if (!/^\+[1-9]\d{6,14}$/.test(ph)) return say('❌ لم نستطع قراءة الرقم. أعد المحاولة.', KB);
      const [gu, pu] = await Promise.all([get(env, 'ag:' + from, null), get(env, 'ap:' + ph, null)]), tu = /^\w{3,32}$/.test(m.from.username || '') ? m.from.username : ''; let u = (gu && gu.u) || (pu && pu.u) || '', a = u && await ac(env, u), nw = false;
      if (l.link && await ac(env, l.link)) { const oth = [gu, pu].find((q) => q && q.u !== l.link); if (oth && await ac(env, oth.u)) return say(`❌ هذا الرقم مربوط بحساب آخر (${oth.u}). اخرج من حسابك الحالي وادخل بتلغرام، أو راسلنا.`, OFF); u = l.link; a = await ac(env, u); }
      if (!a) { u = await fresh(env, { nm: clip([m.from.first_name, m.from.last_name].filter(Boolean).join(' '), 40), ph, tg: from, ...(tu ? { tu } : {}), via: 'tg' }); a = await ac(env, u); note(a, 'أُنشئ الحساب بتلغرام'); nw = true; }
      else { if (a.tg !== from) { if (a.tg) await env.KV.delete('ag:' + a.tg); a.tg = from; note(a, 'رُبط بتلغرام'); } if (a.ph !== ph && !(pu && pu.u !== u && await ac(env, pu.u))) { if (a.ph) await env.KV.delete('ap:' + a.ph); note(a, `الرقم الموثّق ${ph}`); a.ph = ph; } if (tu) a.tu = tu; }
      await save(env, u, a); await put(env, 'ag:' + from, { u }); if (a.ph === ph) await put(env, 'ap:' + ph, { u }); await put(env, 'al:' + t.n, { ...l, st: 'ok', u }, { expirationTtl: TTL }); await env.KV.delete('at:' + from);
      await say(`✅ ${nw ? 'تم إنشاء حسابك' : 'أهلاً بعودتك'}، ورقمك موثّق.\nرقم حسابك: ${u}`, OFF); return say(`ارجع الآن إلى «${NM}»، وسيكتمل الدخول وحده.`, { inline_keyboard: [[{ text: '↩️ ارجع إلى التطبيق', url: (env.HOME || 'https://warsha-team.pages.dev') + '/back' }]] });
    }
    return say(`👋 أهلاً بك في بوت «${NM}».\nيُستعمل للدخول إلى حسابك وتوثيق رقمك فقط.\n\nابدأ من التطبيق: المزيد، ثم «حسابي»، ثم «الدخول بتلغرام».`, OFF);
  };
  /* غوغل: يُفتح في المتصفح لا داخل التطبيق، لأن غوغل تمنع غير ذلك. لا نحفظ كلمة سر ولا نطلب غير الاسم والإيميل */
  const gready = (env) => !!(env.GOOGLE_ID && env.GOOGLE_SECRET);
  const html = (t, body, o = {}) => new Response(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t}: ${NM}</title><link rel="icon" href="/icon.png"><style>:root{color-scheme:light dark;--bg:#f6f8fc;--card:#fff;--ink:#1a1c20;--mut:#4b5160;--blue:#0b57d0;--on:#fff;--line:#d7dbe4}@media(prefers-color-scheme:dark){:root{--bg:#121316;--card:#1d1f24;--ink:#e6e7ec;--mut:#b3b8c5;--blue:#a8c7fa;--on:#062e6f;--line:#3a3e48}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.8 system-ui,"Noto Sans Arabic",Tahoma,sans-serif}main{max-width:440px;margin:0 auto;padding:24px 16px;text-align:center}img{width:64px;height:64px;border-radius:16px}h1{font-size:22px;margin:12px 0 4px}.c{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0}.n{font-size:40px;font-weight:700;letter-spacing:8px;direction:ltr;color:var(--blue)}.s{color:var(--mut);font-size:15px}a.b{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:26px;background:var(--blue);color:var(--on);text-decoration:none;font-weight:700;margin:12px 0}</style></head><body><main><img src="/icon.png" alt=""><h1>${t}</h1>${body}</main></body></html>`, { status: o.s || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'", ...(o.ck ? { 'set-cookie': o.ck } : {}) } });
  const BACK = '<a class="b" href="warsha://back">↩️ ارجع إلى التطبيق</a><p class="s">من المتصفح أو الآيفون: أغلق هذه الصفحة وارجع إلى التطبيق بيدك.</p>';
  const back = () => html('ارجع إلى التطبيق', BACK);
  const google = async (env, req, url, on) => {
    const cb = (env.HOME || url.origin) + '/g/cb', fin = (t, x, s) => html(t, `<div class="c"><p>${x}</p></div>${BACK}`, { s, ck: 'wg=; Path=/g; Max-Age=0; Secure; HttpOnly; SameSite=Lax' }), late = () => fin('انتهت مدة الطلب', 'ارجع إلى التطبيق واضغط الدخول من جديد.', 410); if (!on || !gready(env)) return fin('الدخول متوقف', 'الدخول بغوغل متوقف مؤقتاً.', 403);
    const q = url.searchParams, n0 = /^\/g\/([A-Z2-9]{24})$/.exec(url.pathname);
    if (n0) { // صفحة التأكد: الرمز نفسه يظهر في التطبيق، كي لا يدخل أحد بدل غيره برابط مرسل إليه
      const n = n0[1], l = await get(env, 'al:' + n, null); if (!l || !l.g || l.st === 'ok') return late(); const ck = hex(crypto.getRandomValues(new Uint8Array(16))), st = n + '.' + (await sha(ck + n)).slice(0, 32);
      const to = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: env.GOOGLE_ID, redirect_uri: cb, response_type: 'code', scope: 'openid email profile', state: st, nonce: n, prompt: 'select_account' });
      return html('الدخول بحساب غوغل', `<div class="c"><p>الجهاز: <b>${h_(l.m || 'غير معروف')}</b></p><p>تأكد أن هذا الرمز ظاهر الآن في تطبيقك:</p><div class="n">${h_(l.c)}</div></div><a class="b" href="${h_(to)}">نعم، تابع بحساب غوغل</a><p class="s">إن أرسل لك أحد هذا الرابط ولم تطلب الدخول بنفسك، فأغلق الصفحة.</p><p class="s">نأخذ اسمك وإيميلك فقط، لنعرف حسابك. <a href="/privacy" style="color:inherit">الخصوصية</a></p>`, { ck: `wg=${ck}; Path=/g; Max-Age=600; Secure; HttpOnly; SameSite=Lax` });
    }
    if (url.pathname !== '/g/cb') return late(); const [n, sig] = String(q.get('state') || '').split('.'), ck = (/(?:^|;\s*)wg=([0-9a-f]{32})(?:;|$)/.exec(req.headers.get('cookie') || '') || [])[1]; if (!/^[A-Z2-9]{24}$/.test(n || '') || !ck || !same(String(sig || ''), (await sha(ck + n)).slice(0, 32))) return late();
    const l = await get(env, 'al:' + n, null); if (!l || !l.g || l.st === 'ok') return late(); if (!q.get('code')) return fin('لم يكتمل الدخول', 'ألغيت الدخول، أو رفضته غوغل. ارجع إلى التطبيق وأعد المحاولة.', 400);
    let c = null; try { const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: q.get('code'), client_id: env.GOOGLE_ID, client_secret: env.GOOGLE_SECRET, redirect_uri: cb, grant_type: 'authorization_code' }).toString() }), t = await r.json(); const p = String(t.id_token || '').split('.')[1]; c = p ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)))) : null; } catch (e) { /* يبقى فارغاً */ }
    // الهوية جاءت من غوغل مباشرة باتصال مشفّر ومعه سرّنا، فنتأكد من صاحبها ومدتها ومن أنها لهذا الطلب نفسه
    if (!c || c.aud !== env.GOOGLE_ID || !/^(https:\/\/)?accounts\.google\.com$/.test(c.iss || '') || !(c.exp * 1000 > now()) || c.nonce !== n || !/^\d{5,40}$/.test(c.sub || '') || c.email_verified !== true) return fin('لم يكتمل الدخول', 'لم تؤكد غوغل هذا الحساب. أعد المحاولة.', 400);
    const gu = await get(env, 'agg:' + c.sub, null), em = clip(c.email, 120).toLowerCase(); let u = gu && await ac(env, gu.u) ? gu.u : '', nw = false;
    if (l.link && await ac(env, l.link)) { if (u && u !== l.link) { const er = `حساب غوغل هذا مربوط بحساب آخر (${u}).`; await put(env, 'al:' + n, { ...l, st: 'no', er }, { expirationTtl: 120 }); return fin('هذا الحساب مربوط بغيرك', `${er} اخرج من حسابك الحالي وادخل بغوغل، أو اختر حساب غوغل آخر.`, 409); } u = l.link; }
    let a = u && await ac(env, u); if (!a) { u = await fresh(env, { nm: clip(c.name, 40), em, gs: c.sub, via: 'g' }); a = await ac(env, u); note(a, 'أُنشئ الحساب بغوغل'); nw = true; } else if (a.gs !== c.sub) { if (a.gs) await env.KV.delete('agg:' + a.gs); a.gs = c.sub; note(a, `رُبط بغوغل ${em}`); } a.em = em; if (!a.nm) a.nm = clip(c.name, 40);
    await save(env, u, a); await put(env, 'agg:' + c.sub, { u }); await put(env, 'al:' + n, { ...l, st: 'ok', u }, { expirationTtl: TTL }); return fin(nw ? 'تم إنشاء حسابك' : 'أهلاً بعودتك', `✅ ${h_(a.nm || em)}<br>رقم الحساب: <b>${u}</b><br>سيكتمل الدخول في التطبيق وحده.`);
  };
  const bind = async (env, origin) => {
    if (!env.TG_BOT_TOKEN) return { ok: 0, error: 'رمز البوت TG_BOT_TOKEN غير موجود في أسرار المستودع.' }; const me = await tg(env, 'getMe'); if (!me.ok) { await put(env, 'tgbot', { u: '', t: now(), e: 1 }); return { ok: 0, error: 'تلغرام رفض رمز البوت. تأكد أنك نسخته كاملاً.' }; }
    const h = await tg(env, 'setWebhook', { url: origin + '/tg/hook', secret_token: await hookKey(env), allowed_updates: ['message'], max_connections: 20 }); if (!h.ok) return { ok: 0, error: 'تعذّر ربط البوت بالسيرفر.' };
    await Promise.all([tg(env, 'setMyCommands', { commands: [{ command: 'start', description: 'الدخول إلى حسابك' }] }), tg(env, 'setMyShortDescription', { short_description: `الدخول إلى تطبيق «${NM}» وتوثيق الرقم.` }), tg(env, 'setMyDescription', { description: `بوت الدخول إلى تطبيق «${NM}».\nابدأ من التطبيق: المزيد، ثم «حسابي»، ثم «الدخول بتلغرام».` })]);
    await put(env, 'tgbot', { u: me.result.username, t: now() }); return { ok: 1, u: me.result.username };
  };

  /* لوحة التحكم */
  const admin = async (env, b, origin) => {
    const err = (error, s = 400) => json({ error }, s); if (b.op === 'bot') return json(await bind(env, origin));
    if (b.op === 'lvl') { const o = {}; for (const k in LV) { const r = keys((b.v || {})[k]); if (Object.keys(r).length) o[k] = r; } await put(env, 'lvl', o); return json({ ok: true }); }
    if (b.op === 'gate') { const o = await get(env, 'gate', {}), m = GM.includes(b.m) ? b.m : 'off', k = {}; GK.forEach((x) => { k[x] = (b.k || {})[x] !== false; }); if (m !== 'off' && !(await ready(env)) && !gready(env)) return err('لا توجد طريقة دخول تعمل بعد. اربط البوت أو غوغل أولاً.'); const was = o.m && o.m !== 'off'; await put(env, 'gate', { m, k, d: Math.max(1, Math.min(30, b.d | 0 || 3)), t: m === 'off' ? 0 : was ? o.t : now() }); return json({ ok: true }); }
    const mk = async (u) => { const c = code().slice(0, 8); await put(env, 'ai:' + c, { u }, { expirationTtl: WEEK }); return c; };
    if (b.op === 'new') { const nm = clip(b.nm, 40).trim(), ph = '+' + String(b.ph || '').replace(/\D/g, '').replace(/^00/, ''); if (!nm) return err('اكتب الاسم.'); if (b.ph && !/^\+[1-9]\d{6,14}$/.test(ph)) return err('اكتب الرقم مع رمز البلد، مثل +9639…'); if (b.ph && await get(env, 'ap:' + ph, null)) return err('هذا الرقم له حساب. ابحث عنه في القائمة.');
      const a = { nm, ...(b.ph ? { ph } : {}), via: 'code' }; note(a, 'أنشأه الأدمن'); const u = await fresh(env, a); if (b.ph) await put(env, 'ap:' + ph, { u }); return json({ ok: true, u, code: await mk(u) }); }
    const u = String(b.u || ''), a = UID.test(u) ? await ac(env, u) : null; if (!a) return err('الحساب غير موجود. حدّث القائمة.', 404);
    if (b.op === 'code') { note(a, 'رمز دخول جديد'); await save(env, u, a); return json({ ok: true, code: await mk(u) }); }
    if (b.op === 'del') { await erase(env, u, a); return json({ ok: true }); }
    if (b.op === 'out') { if (!DEV.test(b.d || '') || !(a.dv || {})[b.d]) return err('الجهاز غير موجود.', 404); note(a, `أخرج الأدمن ${a.dv[b.d].m}`); await drop(env, a, b.d); await save(env, u, a); return json({ ok: true }); }
    if (b.op === 'set') {
      if (b.ph !== undefined) { const ph = b.ph ? '+' + String(b.ph).replace(/\D/g, '').replace(/^00/, '') : ''; if (ph && !/^\+[1-9]\d{6,14}$/.test(ph)) return err('اكتب الرقم مع رمز البلد، مثل +9639…'); if (ph !== (a.ph || '')) { const o = ph && await get(env, 'ap:' + ph, null); if (o && o.u !== u) return err(`هذا الرقم للحساب ${o.u}.`); if (a.ph) await env.KV.delete('ap:' + a.ph); if (ph) { a.ph = ph; await put(env, 'ap:' + ph, { u }); note(a, `وثّق الأدمن الرقم ${ph}`); } else { delete a.ph; note(a, 'أُلغي توثيق الرقم'); } } }
      if (b.lv !== undefined) { if (!LV[b.lv]) return err('مستوى غير معروف.'); if (a.lv !== b.lv) note(a, `المستوى: ${LV[b.lv]}`); a.lv = b.lv; }
      if (b.ex !== undefined) { const t = b.ex ? Date.parse(b.ex + 'T23:59:59+03:00') : 0; if (b.ex && !(t > now())) return err('اختر تاريخاً قادماً.'); if ((a.ex || 0) !== t) note(a, t ? `تنتهي صلاحياته ${b.ex}` : 'صلاحياته بلا انتهاء'); if (t) a.ex = t; else delete a.ex; }
      if (b.sw !== undefined) { const n = keys(b.sw), w = a.sw || {}; for (const k of new Set([...Object.keys(n), ...Object.keys(w)])) if (n[k] !== w[k]) note(a, `${LABELS[k].replace(': مفتوح للناس', '')}: ${n[k] === undefined ? 'كالعادة' : n[k] ? 'مفتوح له' : 'مغلق عنه'}`); a.sw = n; }
      if (b.ban !== undefined) { if (!!a.ban !== !!b.ban) note(a, b.ban ? 'أُوقف الحساب' : 'أُعيد الحساب'); if (b.ban) a.ban = 1; else delete a.ban; }
      if (b.note !== undefined) a.note = clip(b.note, 200).trim(); await save(env, u, a); return json({ ok: true });
    }
    return err('طلب غير صالح');
  };
  const state = async (env) => { const [accs, lvl, bot, gate] = await Promise.all([vals(env, 'ac:'), get(env, 'lvl', {}), get(env, 'tgbot', null), get(env, 'gate', null)]); return { accs: accs.map(({ key, ...a }) => ({ u: key.slice(3), ...a })), lvl, gate: gate || { m: 'off' }, goog: gready(env) ? 1 : 0, tgbot: { ...(bot || {}), set: env.TG_BOT_TOKEN ? 1 : 0 } }; };
  const ready = async (env) => { const b = env.TG_BOT_TOKEN && await get(env, 'tgbot', null); return !!(b && b.u); };
  // ما يحتاجه التطبيق من هذا كله: طرق الدخول المتاحة، ومتى يُطلب الحساب. بلا طريقة دخول لا يُطلب شيء
  const pub = async (env, on) => { if (!on) return {}; const [t, g] = [await ready(env), gready(env)], G = t || g ? await get(env, 'gate', null) : null; return { ...(t ? { tg: 1 } : {}), ...(g ? { gg: 1 } : {}), ...(G && G.m && G.m !== 'off' ? { gate: G } : {}) }; };
  return { client, hook, admin, state, apply, pub, google, back, who, erase };
};
