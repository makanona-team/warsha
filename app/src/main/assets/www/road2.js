// يجمع مسار التعلم الموسّع: road.js + road-deep.js + road-new.js، ويضيف أسئلته إلى المسابقة. فيه التخصصات واختبار المستوى والمراجعة المتباعدة
(function (root) {
'use strict';
const node = typeof module !== 'undefined', Road = node ? require('./road.js') : root.Road, Q = node ? require('./quiz.js') : root.Quiz, { DEEP, SITE } = node ? require('./road-deep.js') : root.RoadDeep, NEW = node ? require('./road-new.js') : root.RoadNew;
const iso = s => s.replace(/\{([^}]*)\}/g, '\u2066$1\u2069'); // {..} يعزل الرموز اللاتينية داخل العربي
Object.assign(Q.CAT, { mat: ['🔬', 'المواد'], draw: ['📐', 'الرسومات'], safe: ['🦺', 'السلامة'], proj: ['📋', 'إدارة المشاريع'] });
const addQ = (id, c, l, q, pc, t) => { const w = q[2].map(x => [iso(x[0]), iso(x[1])]); Q.T.push({ id, c, l, st: 1, q: () => ({ t: t || '', g: [], a: iso(q[0]), u: '', v: iso(q[1]), w, s: [iso(q[3])], go: null, pc }) }); return id; };
const lesson = (uid, c, a) => { const [k, t, lv, pic, p, x, go, q, src] = a, id = uid + k; return { id, t: iso(t), lv, pic, p: p.map(iso), x: iso(x), go: [go[0], go[1], {}], q: q.map((y, i) => typeof y === 'string' ? y : addQ(`L${id}${i + 1}`, c, lv, y, pic)), u: uid, src }; };
const site = (uid, c, a) => ({ id: 's' + uid, t: a[0], x: iso(a[1]), q: a[2].map((y, i) => addQ(`S${uid}-${i + 1}`, c, 3, y, null, iso(a[1]))), u: uid });
const C8 = { 1: 'mach', 2: 'str', 3: 'mach', 4: 'mach', 5: 'make', 6: 'pump', 7: 'hyd', 8: 'site' }, by = (a, b) => a.lv - b.lv;
Road.units.forEach(u => { u.L.forEach(x => { x.lv = 1; }); u.L.push(...DEEP[u.id].map(a => lesson(u.id, C8[u.id], a))); u.L.sort(by); u.site = site(u.id, C8[u.id], SITE[u.id]); });
NEW.forEach(([id, i, n, d, c, L, s]) => Road.units.push({ id, i, n, d, L: L.map(a => lesson(id, c, a)).sort(by), site: site(id, c, s) }));
Road.all.splice(0, Road.all.length, ...Road.units.flatMap(u => u.L)); Road.LV = { 1: 'أساسي', 2: 'متوسط', 3: 'متقدم' };
// التخصصات: وحداتها بترتيب الأهمية
Road.SP = { insp: ['🔎', 'تفتيش ولحام', '9 12 11 10 13 14 18 5'], pump: ['💧', 'مضخات وأنابيب', '6 11 12 20 15 17 21 10 7 18'], mnt: ['🔧', 'صيانة', '15 4 3 6 20 8 18 13 7'], proj: ['📋', 'مشاريع', '19 14 21 10 11 9 12 18 2'], inst: ['🌡️', 'أجهزة وتشغيل', '20 21 7 17 6 12 18 15'], hvac: ['❄️', 'تكييف وكهرباء', '16 17 7 6 18 1'], des: ['📐', 'تصميم وتشغيل', '2 13 14 4 5 3 8 1'] };
Road.order = sp => { const s = Road.SP[sp]; if (!s) return [Road.units, []]; const k = s[2].split(' '), a = k.map(i => Road.units.find(u => u.id === i)); return [a, Road.units.filter(u => !k.includes(u.id))]; };
// اختبار المستوى: 10 أسئلة من أساسيات مختلفة. 8 صحيحة تتخطى الدروس الأساسية للوحدات الثماني الأولى
Road.place = ['mid', 'train', 'k2', 'life', 'k3', 'ppow', 'cylf', 'slf', 'psi', 'amp']; Road.pass = 8; Road.basics = Road.units.slice(0, 8).flatMap(u => u.L.filter(x => x.lv === 1).map(x => x.id));
// المراجعة: ما أخطأت فيه يعود بعد يوم، ثم 3، ثم 7، ثم يخرج. المخزون: {سؤال: [المرحلة، يوم الاستحقاق]}
const GAP = [1, 3, 7];
Road.rev = {
  miss: (R, id, day) => ({ ...R, [id]: [0, day + GAP[0]] }),
  hit: (R, id, day) => { const r = R[id], o = { ...R }; if (!r || r[1] > day) return o; if (r[0] >= GAP.length - 1) delete o[id]; else o[id] = [r[0] + 1, day + GAP[r[0] + 1]]; return o; },
  due: (R, day) => Object.keys(R).filter(k => R[k][1] <= day && Q.byId(k)).sort((a, b) => R[a][1] - R[b][1]),
};
// d: {درس: وقت الإنهاء، أو 1 إن تُخطي باختبار المستوى}
Road.unitDone = (u, d) => u.L.every(x => d[x.id] > 1) && d[u.site.id] > 1;
if (node) module.exports = Road;
})(this);
