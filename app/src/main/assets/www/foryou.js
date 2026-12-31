// «لك اليوم»: يتعلم اهتمام المستخدم من استعماله ويقترح أداة ودرساً وسؤالاً كل يوم. كل شيء داخل الهاتف ويعمل بلا إنترنت
(function (root) {
'use strict';
// الاهتمام: {مسار: [النقاط، يوم آخر تحديث، {نوع الإشارة: مجموعها}]}. نصف العمر 14 يوماً، فالاهتمام القديم يخفت
const HALF = 14, dec = (e, day) => e ? e[0] * Math.pow(.5, Math.max(0, day - e[1]) / HALF) : 0;
const add = (I, t, k, w, day) => { const e = I[t], v = Math.max(-10, Math.min(60, dec(e, day) + w)), K = { ...(e && e[2]) }; if (w > 0) K[k] = Math.min(99, (K[k] || 0) + w); return { ...I, [t]: [+v.toFixed(2), day, K] }; };
// t أداة، l درس، q خطأ في سؤال، s بحث، p الاختصاص
const WHY = { t: n => `لأنك تستعمل أدوات «${n}»`, l: n => `لأنك تتعلم «${n}»`, q: n => `أخطأت في أسئلة «${n}»`, s: n => `بحثت عن «${n}»`, p: n => `من اختصاصك: «${n}»` };
const why = (e, n) => { const K = Object.entries((e && e[2]) || {}).sort((a, b) => b[1] - a[1])[0]; return K ? WHY[K[0]](n) : ''; };
const rank = (I, ids, day) => ids.map(t => [t, dec(I[t], day)]).filter(x => x[1] > .5).sort((a, b) => b[1] - a[1]).map(x => x[0]);
// بطاقات اليوم: اثنتان من الاهتمام وواحدة من مجال جديد. s: {I, day, ids, name, tool(t, n), lesson(t), quiz(t, n), hide}
const cards = s => {
  const top = rank(s.I, s.ids, s.day), cold = s.ids.filter(t => dec(s.I[t], s.day) >= 0).sort((a, b) => dec(s.I[a], s.day) - dec(s.I[b], s.day)), few = cold.filter(t => !top.slice(0, 3).includes(t)), fresh = few[s.day % Math.max(1, Math.min(few.length, 8))] || cold[0], nw = s.day % 3, hide = s.hide || [];
  const K = ['tool', 'lesson', 'quiz'], out = [];
  K.forEach((k, i) => {
    const novel = i === nw || !top.length, base = novel ? [fresh, ...few, ...top] : [top[(s.day + i) % Math.min(2, top.length)], ...top, fresh, ...cold];
    for (const t of base) { const id = s[k](t, s.day); if (!id || hide.includes(k + id) || out.some(o => o.t === t && base.length > 3)) continue; const w = why(s.I[t], s.name(t)), hot = top.includes(t); out.push({ k, id, t, nw: !hot, w: hot && w ? w : top.length ? `مجال جديد عليك: «${s.name(t)}»` : `بداية جيدة: «${s.name(t)}»` }); break; }
  }); return out;
};
const E = { dec, add, rank, cards, why }; if (typeof module !== 'undefined') { module.exports = E; return; }
/* ---------- الواجهة ---------- */
const { $, store, on, use, esc } = App.ui, day = () => Play.today(), ok = () => on('foryou'), I = () => store.get('taste', {});
const ME = Eng.id === 'me', MAP = root.FyMap || {}, TT = !ME ? MAP.tt || {} : { water: '14', flow: '6', power: '10', hvac: '9', mach: '3', lift: '11', maint: '11', hyd: '9', str: '1', make: '4', meas: '12' }, TX = !ME ? MAP.tx || {} : { tank: '8', ptank: '8', flange: '7', peco: '7', hammer: '7', sch: '7', weld: '5', rod: '5', pefus: '7', units: '1', wt: '2', hard: '2', mats: '2' };
const ofTool = id => TX[id] || TT[(App.cats.find(c => c.t.includes(id)) || {}).id], QT = !ME ? MAP.qt || {} : { water: ['14'], mach: ['3'], make: ['4', '5'], str: ['1'], pump: ['6'], pipe: ['7', '8'], power: ['10', '9'], hyd: ['9'], meas: ['12'], site: ['11'], mat: ['2'], draw: ['2'], safe: ['13'], proj: ['13'] };
const put = (t, k, w) => { if (t && ok()) store.set('taste', add(I(), t, k, w, day())); };
const FM = !ME ? MAP.fm || {} : { roday: '14', pump: '6', steel: '5', pe: '7', hydro: '7', tank: '8' };
const saw = id => { const t = ofTool(id) || (id.startsWith('form_') && FM[id.slice(5)]); if (t) put(t, 't', 3); }; // تُستدعى من use()
const quiz = (q, good) => { const x = Road.ofQ(q.id), T = x ? [x.u] : QT[q.c] || []; T.forEach(t => put(t, good ? 'l' : 'q', (good ? .5 : 1.5) / T.length)); };
const state = () => { const d = store.get('road', {}), z = store.get('quiz', {}), u = store.get('use', {}), U = Road.units, by = t => U.find(x => x.id === t); return { I: I(), day: day(), ids: U.map(x => x.id), name: t => by(t).n,
  tool: (t, n) => { const L = App.cats.flatMap(c => c.t).filter(i => ofTool(i) === t && on('tool_' + i)); const m = Math.min(...L.map(i => u[i] || 0)), Q = L.filter(i => (u[i] || 0) === m); return Q[n % Math.max(1, Q.length)]; },
  lesson: t => { if (!on('road')) return ''; const x = Road.nextIn(by(t), d); return x && x.id; },
  quiz: (t, n) => { if (!on('quiz')) return ''; const off = App.qoff(), L = by(t).L.flatMap(x => x.q).concat(Quiz.T.filter(q => q.st && (QT[q.c] || []).includes(t) && !Road.ofQ(q.id)).map(q => q.id)).filter(q => Quiz.byId(q) && !off[q] && !(z.seen || {})[q]); return L[(n * 7) % Math.max(1, L.length)]; } }; };
let list = null;
const today = () => { const s = store.get('fy', {}); if (s.n === day() && s.L && s.L.length) return s; const L = cards(state()); const o = { n: day(), L, hide: [] }; store.set('fy', o); const top = rank(I(), Road.units.map(u => u.id), day())[0]; if (top && ME) use('in_' + top); return o; };
const TXT = { tool: ['🧰', 'أداة'], lesson: ['📖', 'درس'], quiz: ['❓', 'سؤال'] };
const cell = c => { const T = c.k === 'tool' ? App.toolName(c.id) : c.k === 'lesson' ? (Learn.item(c.id) || {}).t : (Quiz.make(c.id, day()) || {}).a; if (!T) return ''; return `<div class="fy"><a href="#${{ tool: 't-', lesson: 'l-', quiz: 'qz-one-' }[c.k]}${c.id}" data-fy="${c.k}"><i>${TXT[c.k][0]}</i><div><small>${c.nw ? '✨ ' : ''}${esc(c.w)}</small><b>${esc(T).replace(/\u2066(.*?)\u2069/g, '<bdi>$1</bdi>')}</b></div></a><button data-fx="${c.k}" aria-label="لا يهمني هذا">✕</button></div>`; };
const html = () => { if (!ok()) return ''; let s; try { s = today(); } catch (e) { return ''; } const h = s.L.filter(c => c.k === 'tool').map(cell).join(''); return h ? `<div class="c fyc" id="fy"><h2>🎯 أداة تناسبك اليوم</h2>${h}</div>` : ''; };
document.addEventListener('click', e => {
  const a = e.target.closest('[data-fy]'), b = e.target.closest('[data-fx]'); if (a) { const c = store.get('fy', {}).L.find(x => x.k === a.dataset.fy); use('fy_' + c.k); put(c.t, 'l', 1.5); }
  const q = $('q') && $('q').value.trim() && e.target.closest('a[href^="#t-"]'); if (q) put(ofTool(q.getAttribute('href').slice(3)), 's', 2);
  if (b && $('fy') && $('fy').contains(b)) { const s = store.get('fy', {}), c = s.L.find(x => x.k === b.dataset.fx); use('fy_no'); put(c.t, 'l', -4); const hide = [...(s.hide || []), c.k + c.id], N2 = cards({ ...state(), hide }).find(x => x.k === c.k); s.L = s.L.map(x => x === c ? N2 : x).filter(Boolean); s.hide = hide; store.set('fy', s); $('fy').outerHTML = html(); }
});
// للتدريب الحر: قسم يناسب الاهتمام في نصف الأسئلة تقريباً
const cat = () => { if (!ok() || Math.random() > .5) return ''; const t = rank(I(), Road.units.map(u => u.id), day()).slice(0, 3), k = t[Math.floor(Math.random() * t.length)]; return k ? Object.keys(QT).find(c => QT[c].includes(k)) || '' : ''; };
const sortQ = L => { const t = rank(I(), Road.units.map(u => u.id), day()).slice(0, 3), v = id => { const q = Quiz.T.find(x => x.id === id), T = q ? QT[q.c] || [] : []; return T.some(x => t.includes(x)) ? 0 : 1; }; return ok() ? L.slice().sort((a, b) => v(a[0]) - v(b[0])) : L; };
const spec = sp => { const s = Road.SP[sp]; if (s) s[2].split(' ').slice(0, 3).forEach((t, i) => put(t, 'p', 6 - 2 * i)); };
root.Fy = { ...E, add: (t, k, w) => put(t, k, w), saw, quiz, html, cat, sortQ, spec, reset: () => { store.set('taste', {}); store.set('fy', {}); } };
})(this);
