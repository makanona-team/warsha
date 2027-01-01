// هل يتعلم الناس من «فكّ وركّب» و«محاكاة»؟ عدّادات مجمّعة بلا اسم: k.رمز. كل الأخطاء هنا نسبة من خطوات الآلة حتى تُقارن آلة قصيرة بطويلة
// f أول آلة في حياة المستخدم، n أول محاولة على آلة جديدة بعدها، p المحاولة الأولى والثالثة للأشخاص أنفسهم، w بعد أسبوع أو أكثر، r عاد إلى الآلة بعد أسبوع
(function (root) {
'use strict';
const WEEK = 7 * 864e5, pct = (e, n) => Math.min(100, Math.round(e / Math.max(1, n) * 100));
// log: { آلة: { n محاولات، e1 خطأ الأولى، el الأخيرة، tl وقتها، t0 أول فتح، back } } . يعيد السجل الجديد وما يُرسل [[رمز، عدد]]
const done = (log, id, err, steps, now) => { const m = { ...(log[id] || {}) }, e = pct(err, steps), S = [['adn', 1]], first = !m.n, others = Object.keys(log).some(k => k !== id && log[k].n); m.n = (m.n || 0) + 1; if (first) { m.e1 = e; S.push(others ? ['nn', 1] : ['fn', 1], [others ? 'ne' : 'fe', e]); } else if (now - (m.tl || 0) >= WEEK) S.push(['wn', 1], ['we', e], ['w0', m.el || 0]); if (m.n === 3) S.push(['pn', 1], ['p3', e], ['p1', m.e1 || 0]); m.el = e; m.tl = now; return [{ ...log, [id]: m }, S]; };
const open = (log, id, now) => { const m = { ...(log[id] || {}) }, S = []; if (m.t0 == null) { m.t0 = now; S.push(['r0', 1]); } else if (!m.back && now - m.t0 >= WEEK) { m.back = 1; S.push(['r7', 1]); } return [S.length ? { ...log, [id]: m } : log, S]; };
// قراءة الأرقام: لا حكم قبل 30 شخصاً
const MIN = 30, read = C => {
  const g = k => C['k.' + k] || 0, av = (e, n) => (g(n) ? Math.round(g(e) / g(n)) : null), cmp = (t, n, a, b, good) => { const ok = g(n) >= MIN, d = a - b; return { t, n: g(n), a, b, v: !g(n) ? 'لا أرقام بعد.' : !ok ? `${g(n)} من ${MIN} شخصاً. لا نحكم بعد.` : d >= 5 ? good : d <= -5 ? 'الأخطاء زادت. راجع الآلة.' : 'لا فرق يُذكر.', c: !ok ? 'info' : d >= 5 ? 'ok' : 'warn' }; };
  return { rows: [cmp('المحاولة الأولى ثم الثالثة، للأشخاص أنفسهم', 'pn', av('p1', 'pn'), av('p3', 'pn'), 'الأخطاء تنخفض. قد يكون حفظاً، فانظر إلى السطر التالي.'), cmp('أول آلة ثم آلة جديدة', 'nn', av('fe', 'fn'), av('ne', 'nn'), 'يتعلمون الفكرة لا الترتيب فقط.'), cmp('الآلة نفسها بعد أسبوع', 'wn', av('w0', 'wn'), av('we', 'wn'), 'لم ينسوا، بل تحسنوا.')],
    rate: [['عاد إلى الآلة بعد أسبوع', g('r7'), g('r0')], ['أنهى التحدي الذي بدأه', g('adn'), g('ast')], ['أنهى مهمة الصيانة', g('jdn'), g('jst')], ['حلّ مهمة المحاكاة', g('tdn'), g('tst')]], fps: [['سلس', g('fpa')], ['مقبول', g('fpb')], ['بطيء', g('fpc')]], lite: [g('ltn'), g('dvn')] };
};
const X = { done, open, read, pct, WEEK, MIN }; if (typeof module !== 'undefined') { module.exports = X; return; }
const U = () => App.ui, send = S => S.forEach(([k, n]) => { if (n > 0) U().stat('k.' + k, n); }), get = () => U().store.get('ll', {}), put = l => U().store.set('ll', l);
X.hit = k => send([[k, 1]]); X.finish = (id, err, steps) => { const [l, S] = done(get(), id, err, steps, Date.now()); put(l); send(S); }; X.opened = id => { const l0 = get(), [l, S] = open(l0, id, Date.now()); if (l !== l0) put(l); send(S); };
// مرة واحدة لكل جهاز: هل المجسمات سلسة عنده، وهل شغّل الوضع الخفيف
X.fps = f => { if (U().store.get('fps1', 0)) return; U().store.set('fps1', 1); send([[f >= 45 ? 'fpa' : f >= 24 ? 'fpb' : 'fpc', 1], ['dvn', 1], ...(Lite.on() ? [['ltn', 1]] : [])]); };
root.LearnLog = X;
})(typeof window !== 'undefined' ? window : globalThis);
