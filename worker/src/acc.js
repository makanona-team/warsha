/* حسابات المستخدمين. الدخول اختياري: ببوت تلغرام الذي يوثّق رقم الهاتف، أو برمز يصنعه الأدمن لمن ليس عنده تلغرام.
   ac:<رقم الحساب> الحساب: nm الاسم، ph الهاتف الموثّق، tg رقم تلغرام، tu معرّفه، lv المستوى، ex انتهاء الصلاحيات، sw ما فُتح أو أُغلق له وحده، ban موقوف، dv أجهزته، log السجل
   ap:<هاتف> و ag:<تلغرام> يدلان على الحساب. ad:<جهاز> {u, h بصمة مفتاح الدخول، k مفتاح نسخته التلقائية}
   al:<رمز> طلب دخول لعشر دقائق، at:<تلغرام> أي طلب فتحه هذا الشخص، ai:<رمز> رمز دخول من الأدمن، lvl صلاحيات كل مستوى */
const LV = { u: 'مستخدم', f: 'مؤسس', r: 'مراجع', p: 'مميّز', c: 'شركة' }, MAXDEV = 3, TTL = 600, WEEK = 7 * 86400, NM = 'ورشة المهندس';
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const DEV = /^[\w-]{8,40}$/, UID = /^\d{4,9}$/, KEY = /^(eng|tool)_\w{2,10}$/;
const mask = (p) => (p ? p.slice(0, 4) + ' ••• ' + p.slice(-3) : '');

export const accounts = ({ json, get, put, clip, code, room, purge, vals, LABELS }) => {
  const now = () => Date.now(), ac = (env, u) => get(env, 'ac:' + u, null), save = (env, u, a) => put(env, 'ac:' + u, a);
  const note = (a, x) => { a.log = [{ t: now(), x }, ...(a.log || [])].slice(0, 30); };
  const keys = (o) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => KEY.test(k) && k in LABELS && typeof v === 'boolean').slice(0, 60));
  const done = (a) => !!a.ex && a.ex < now(); // انتهت المدة: يعود إلى المستوى العادي
  const view = (u, a, dev) => ({ id: u, nm: a.nm || '', lv: done(a) ? 'u' : a.lv || 'u', ln: LV[done(a) ? 'u' : a.lv] || LV.u, ph: mask(a.ph), ok: a.ph ? 1 : 0, f: a.f, ...(a.ex && !done(a) ? { ex: a.ex } : {}), ...(a.ban ? { ban: 1 } : {}), dv: Object.entries(a.dv || {}).sort((x, y) => y[1].t - x[1].t).map(([k, d]) => ({ i: d.i, m: d.m, t: d.t, ...(k === dev ? { me: 1 } : {}) })) });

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
  const erase = async (env, u, a) => { await Promise.all([...Object.keys(a.dv || {}).map((d) => 'ad:' + d), a.ph && 'ap:' + a.ph, a.tg && 'ag:' + a.tg, 'ac:' + u].filter(Boolean).map((k) => purge(env, k))); };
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
  const client = async (env, b, on, tok) => {
    if (!b || !DEV.test(b.id || '')) return json({ ok: 0 }, 400); const bad = (error, s = 400) => json({ ok: 0, error }, s);
    if (b.a === 'start') {
      const bot = await get(env, 'tgbot', null); if (!on || !env.TG_BOT_TOKEN || !bot || !bot.u) return bad('الدخول بتلغرام متوقف مؤقتاً.', 403); if (!(await room(env, 'acs', 3000))) return bad('طلبات كثيرة اليوم. جرّب غداً.', 429);
      const n = code() + code(), c = String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000)); await put(env, 'al:' + n, { id: b.id, c, m: clip(b.model, 40), st: 'new' }, { expirationTtl: TTL }); return json({ ok: 1, n, c, u: `https://t.me/${bot.u}?start=${n}`, ttl: TTL });
    }
    if (b.a === 'poll') {
      const k = 'al:' + String(b.n || ''), l = /^[A-Z2-9]{24}$/.test(b.n || '') ? await get(env, k, null) : null; if (!l || l.id !== b.id) return json({ ok: 0, st: 'gone' }); if (l.st !== 'ok') return json({ ok: 0, st: l.st });
      await env.KV.delete(k); const r = await enter(env, l.u, b, 'تلغرام'); return r ? json(r) : json({ ok: 0, st: 'gone' });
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
      if (!a) { u = await fresh(env, { nm: clip([m.from.first_name, m.from.last_name].filter(Boolean).join(' '), 40), ph, tg: from, ...(tu ? { tu } : {}), via: 'tg' }); a = await ac(env, u); note(a, 'أُنشئ الحساب بتلغرام'); nw = true; }
      else { if (a.tg !== from) { if (a.tg) await env.KV.delete('ag:' + a.tg); a.tg = from; note(a, 'رُبط بتلغرام'); } if (a.ph !== ph && !(pu && pu.u !== u && await ac(env, pu.u))) { if (a.ph) await env.KV.delete('ap:' + a.ph); note(a, `الرقم الموثّق ${ph}`); a.ph = ph; } if (tu) a.tu = tu; }
      await save(env, u, a); await put(env, 'ag:' + from, { u }); if (a.ph === ph) await put(env, 'ap:' + ph, { u }); await put(env, 'al:' + t.n, { ...l, st: 'ok', u }, { expirationTtl: TTL }); await env.KV.delete('at:' + from);
      return say(`✅ ${nw ? 'تم إنشاء حسابك' : 'أهلاً بعودتك'}، ورقمك موثّق.\nرقم حسابك: ${u}\n\nارجع الآن إلى «${NM}»، وسيكتمل الدخول وحده.`, OFF);
    }
    return say(`👋 أهلاً بك في بوت «${NM}».\nيُستعمل للدخول إلى حسابك وتوثيق رقمك فقط.\n\nابدأ من التطبيق: المزيد، ثم «حسابي»، ثم «الدخول بتلغرام».`, OFF);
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
    const mk = async (u) => { const c = code().slice(0, 8); await put(env, 'ai:' + c, { u }, { expirationTtl: WEEK }); return c; };
    if (b.op === 'new') { const nm = clip(b.nm, 40).trim(), ph = '+' + String(b.ph || '').replace(/\D/g, '').replace(/^00/, ''); if (!nm) return err('اكتب الاسم.'); if (b.ph && !/^\+[1-9]\d{6,14}$/.test(ph)) return err('اكتب الرقم مع رمز البلد، مثل +9639…'); if (b.ph && await get(env, 'ap:' + ph, null)) return err('هذا الرقم له حساب. ابحث عنه في القائمة.');
      const a = { nm, ...(b.ph ? { ph } : {}), via: 'code' }; note(a, 'أنشأه الأدمن'); const u = await fresh(env, a); if (b.ph) await put(env, 'ap:' + ph, { u }); return json({ ok: true, u, code: await mk(u) }); }
    const u = String(b.u || ''), a = UID.test(u) ? await ac(env, u) : null; if (!a) return err('الحساب غير موجود. حدّث القائمة.', 404);
    if (b.op === 'code') { note(a, 'رمز دخول جديد'); await save(env, u, a); return json({ ok: true, code: await mk(u) }); }
    if (b.op === 'del') { await erase(env, u, a); return json({ ok: true }); }
    if (b.op === 'out') { if (!DEV.test(b.d || '') || !(a.dv || {})[b.d]) return err('الجهاز غير موجود.', 404); note(a, `أخرج الأدمن ${a.dv[b.d].m}`); await drop(env, a, b.d); await save(env, u, a); return json({ ok: true }); }
    if (b.op === 'set') {
      if (b.lv !== undefined) { if (!LV[b.lv]) return err('مستوى غير معروف.'); if (a.lv !== b.lv) note(a, `المستوى: ${LV[b.lv]}`); a.lv = b.lv; }
      if (b.ex !== undefined) { const t = b.ex ? Date.parse(b.ex + 'T23:59:59+03:00') : 0; if (b.ex && !(t > now())) return err('اختر تاريخاً قادماً.'); if ((a.ex || 0) !== t) note(a, t ? `تنتهي صلاحياته ${b.ex}` : 'صلاحياته بلا انتهاء'); if (t) a.ex = t; else delete a.ex; }
      if (b.sw !== undefined) { const n = keys(b.sw), w = a.sw || {}; for (const k of new Set([...Object.keys(n), ...Object.keys(w)])) if (n[k] !== w[k]) note(a, `${LABELS[k].replace(': مفتوح للناس', '')}: ${n[k] === undefined ? 'كالعادة' : n[k] ? 'مفتوح له' : 'مغلق عنه'}`); a.sw = n; }
      if (b.ban !== undefined) { if (!!a.ban !== !!b.ban) note(a, b.ban ? 'أُوقف الحساب' : 'أُعيد الحساب'); if (b.ban) a.ban = 1; else delete a.ban; }
      if (b.note !== undefined) a.note = clip(b.note, 200).trim(); await save(env, u, a); return json({ ok: true });
    }
    return err('طلب غير صالح');
  };
  const state = async (env) => { const [accs, lvl, bot] = await Promise.all([vals(env, 'ac:'), get(env, 'lvl', {}), get(env, 'tgbot', null)]); return { accs: accs.map(({ key, ...a }) => ({ u: key.slice(3), ...a })), lvl, tgbot: { ...(bot || {}), set: env.TG_BOT_TOKEN ? 1 : 0 } }; };
  const ready = async (env) => { const b = env.TG_BOT_TOKEN && await get(env, 'tgbot', null); return !!(b && b.u); };
  return { client, hook, admin, state, apply, ready, who, erase };
};
