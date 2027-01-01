// يجمع مسار التعلم الموسّع: road.js + road-deep.js + road-new.js، ويضيف أسئلته إلى المسابقة. فيه التخصصات واختبار المستوى والمراجعة المتباعدة
(function (root) {
'use strict';
const node = typeof module !== 'undefined', Road = node ? require('./road.js') : root.Road, Q = node ? require('./quiz.js') : root.Quiz, { DEEP, SITE } = node ? require('./road-deep.js') : root.RoadDeep, NEW = node ? [...require('./road-new.js'), ...require('./road-pro.js')] : [...root.RoadNew, ...root.RoadPro];
const iso = s => s.replace(/\{([^}]*)\}/g, '\u2066$1\u2069'); // {..} يعزل الرموز اللاتينية داخل العربي
Object.assign(Q.CAT, { mat: ['🔬', 'المواد'], draw: ['📐', 'الرسومات'], safe: ['🦺', 'السلامة'], proj: ['📋', 'إدارة المشاريع'], water: ['🚰', 'معالجة المياه'] });
// رسم خاص لكل سؤال لا يناسبه رسم درسه: 'مشهد.جزء' من القاموس، أو 'art:' رسم مسألة، أو 'sym:' رمز، أو null بلا رسم
const PQ = { L22m2: 'romem.cnc', L22k2: 'ro.dos', L22c2: 'cipk.vsc', L22h2: 'homef.ror', L22w1: 'homef.ror', L22s2: 'ro.mem', L22f2: 'sandf.fbd', L1e2: 'pcur.sth', L1i2: 'ctl.brk', L2n1: 'art:col', L2n2: 'art:tube2', L4l1: null, L4l2: 'gear.tooth', L5d2: 'fil.leg', L8h1: 'art:crane', L8h2: 'art:outr', L9v1: 'def.crk', L9n1: 'ndt.pt', L10p2: 'tank.vent', L10t1: 'tank.shell', L10t2: 'tank.shell', L12v2: 'valv.ball', L12f2: 'face.orng', L12w2: 'ftyp.gp2', L13s2: null, L15k1: null, L15k2: null, L16r2: 'frz.icb', L17i1: 'mot.fan', L17i2: 'pv.vfd', L18h1: null, L18h2: null, L19s1: null, L19s2: 'tank.shell', L19b1: 'art:welds', L19h1: null, L19h2: 'pump.base', L20f2: null, L1i1: 'art:flyw', L1s2: 'rig.load', L2c1: 'art:hole', L3n1: 'gear.tooth', L3n2: 'gear.pc', L3o1: 'drv.belt', L3o2: 'drv.belt', L5g2: 'bolt.nut', L5l1: 'bolt.joint', L5l2: 'bolt.nut', L6s2: 'valv.chk', L7b2: 'boil.mud', L7v1: 'sym:v43c', L7p2: 'pv.vfd', L8w1: 'lathe.tool', L8w2: 'lathe.tool', L9d1: 'docs.ord', L9d2: 'docs.wpq', L9s2: 'wsym.oth', L9v2: 'but.gap', L10p1: 'tank.shell', L11t2: null, L11r1: 'pgau.nee', L11r2: 'pgau.nee', L11c1: 'corr.refe', L11c2: 'corr.rec', L11e2: 'pe.clm', L12f1: 'face.ff', L12n2: 'flg.stud', L12s1: 'strn.scl', L13h1: 'heat.tem', L13d1: 'hrd.br', L13c1: null, L13c2: 'fit.uni', L14o1: 'orth.dim', L14o2: 'orth.hid', L14g2: 'gdt.dat', L15s2: 'spec.fr', L16c1: 'ref.cond', L17s2: 'pv.res', L18c1: 'csp.gas', L18c2: 'csp.gas', L19i1: 'corr.coat', L19c1: 'gan.flo', L20s2: 'ma.flt', L20l2: 'lvl2.rad', L21b1: 'bfd.iso', L21b2: 'bfd.str', L21c1: 'ctl2.spr' };
const picOf = (id, pc) => { if (!(id in PQ)) return { pc }; const o = PQ[id]; return o === null ? {} : o.startsWith('art:') ? { art: o.slice(4) } : o.startsWith('sym:') ? { sv: o.slice(4) } : { pc: o.split('.') }; };
const addQ = (id, c, l, q, pc, t) => { const w = q[2].map(x => [iso(x[0]), iso(x[1])]), P = picOf(id, pc); Q.T.push({ id, c, l, st: 1, q: () => ({ t: t || '', g: [], a: iso(q[0]), u: '', v: iso(q[1]), w, s: [iso(q[3])], go: null, ...P }) }); return id; };
const lesson = (uid, c, a) => { const [k, t, lv, pic, p, x, go, q, src] = a, id = uid + k; return { id, t: iso(t), lv, pic, p: p.map(iso), x: iso(x), go: [go[0], go[1], {}], q: q.map((y, i) => typeof y === 'string' ? y : addQ(`L${id}${i + 1}`, c, lv, y, pic)), u: uid, src }; };
const site = (uid, c, a) => ({ id: 's' + uid, t: a[0], x: iso(a[1]), q: a[2].map((y, i) => addQ(`S${uid}-${i + 1}`, c, 3, y, null, iso(a[1]))), u: uid });
const C8 = { 1: 'mach', 2: 'str', 3: 'mach', 4: 'mach', 5: 'make', 6: 'pump', 7: 'hyd', 8: 'site' }, by = (a, b) => a.lv - b.lv;
Road.units.forEach(u => { u.L.forEach(x => { x.lv = 1; }); u.L.push(...DEEP[u.id].map(a => lesson(u.id, C8[u.id], a))); u.L.sort(by); u.site = site(u.id, C8[u.id], SITE[u.id]); });
NEW.forEach(([id, i, n, d, c, L, s]) => Road.units.push({ id, i, n, d, L: L.map(a => lesson(id, c, a)).sort(by), site: s && site(id, c, s) }));
// المسارات الـ14: دروس عامة بلا أسئلة، ثم الدروس الأساسية ولكل درس سؤال سريع، ثم مسائل الموقع، ثم اختبار من أسئلة المسار نفسه. معرّفات الدروس القديمة لم تتغير، فيبقى تقدم المستخدم
const OLD = Road.units.slice(), old = OLD.flatMap(u => u.L), X = node ? require('./intro.js') : root.Intro, FL = node ? { ...require('./full1.js'), ...require('./full2.js'), ...require('./full3.js'), ...require('./full4.js') } : { ...root.Full1, ...root.Full2, ...root.Full3, ...root.Full4 };
const full = (sc, m, w, S, bad, ph, a) => ({ m: iso(m), w: iso(w), s: S.map(x => [x[0].includes('.') ? x[0].split('.') : [sc, x[0]], iso(x[1])]), bad: bad.map(iso), ph, a });
old.forEach(x => { const f = FL[x.id]; x.full = full(x.pic[0], ...f); });
Road.units = X.T.map(([id, i, n, d, cov, L, S, c]) => {
  const A = X.I.filter(x => x[0].slice(1, -1) === id).map(([k, t, sc, m, w, st, p, ph, a, go]) => ({ id: k, t: iso(t), lv: 0, intro: 1, pic: st[0][0].split('.'), p: p.map(iso), x: '', go: [go[0], go[1], {}], q: [], u: id, full: full(sc, m, w, st, [], ph, a) }));
  const B = L.split(' ').map(k => { const x = old.find(y => y.id === k); x.u = id; return x; }), Z = S.split(' ').filter(Boolean).map(k => { const z = OLD.find(u => u.id === k).site; z.ou = k; z.u = id; return z; });
  return { id, i, n, d, cov, c, L: [...A, ...B], sites: Z, test: { id: 'e' + id, t: 'اختبار المسار', u: id, exam: 1 } };
});
Road.all.splice(0, Road.all.length, ...Road.units.flatMap(u => u.L)); Road.LV = { 0: 'عام', 1: 'أساسي', 2: 'متوسط', 3: 'متقدم' };
Road.unitOf = id => Road.units.find(u => u.test.id === id || u.sites.some(z => z.id === id) || u.L.some(x => x.id === id));
Road.ofQ = (q, u) => (u ? u.L : Road.all).find(x => x.q.includes(q));
const shuf = (L, r) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// اختبار المسار: حتى 10 أسئلة، من السؤال الثاني لكل درس فيه. والنجاح 80%
Road.exam = (u, r = Math.random) => shuf(u.L.filter(x => x.q.length > 1).map(x => x.q[1]), r).slice(0, 10); Road.examOk = (ok, n) => ok >= Math.ceil(n * .8);
Road.learned = d => Road.all.filter(x => d[x.id] > 1).flatMap(x => x.q);
// الدرس التالي في المسار: من بدأ الدروس الأساسية لا يُعاد إلى العامة
Road.nextIn = (u, d) => { const deep = u.L.some(x => !x.intro && d[x.id]); return [...u.L.filter(x => !(x.intro && deep)), ...u.sites, u.test].find(x => !d[x.id]); };
// التخصصات: مساراتها بترتيب الأهمية
Road.SP = { insp: ['🔎', 'تفتيش ولحام', '5 8 7 2 13 4 15 1'], pump: ['💧', 'مضخات وأنابيب', '6 7 14 8 10 12 11 3 1'], mnt: ['🔧', 'صيانة', '11 3 6 4 9 10 15 13'], proj: ['📋', 'مشاريع', '13 2 8 7 5 6 12'], inst: ['🌡️', 'أجهزة وتشغيل', '12 14 6 7 10 9 13'], hvac: ['❄️', 'تكييف وكهرباء', '9 10 6 7 12 13'] };
Road.order = sp => { const s = Road.SP[sp]; if (!s) return [Road.units, []]; const k = s[2].split(' '), a = k.map(i => Road.units.find(u => u.id === i)); return [a, Road.units.filter(u => !k.includes(u.id))]; };
// اختبار المستوى: 10 أسئلة من أساسيات مختلفة. 8 صحيحة تتخطى الدروس الأساسية للوحدات الثماني الأولى
Road.place = ['mid', 'train', 'k2', 'life', 'k3', 'ppow', 'cylf', 'slf', 'psi', 'amp']; Road.pass = 8; Road.basics = OLD.slice(0, 8).flatMap(u => u.L.filter(x => x.lv === 1).map(x => x.id));
// المراجعة: ما أخطأت فيه يعود بعد يوم، ثم 3، ثم 7، ثم يخرج. المخزون: {سؤال: [المرحلة، يوم الاستحقاق]}
const GAP = [1, 3, 7];
Road.rev = {
  miss: (R, id, day) => ({ ...R, [id]: [0, day + GAP[0]] }),
  hit: (R, id, day) => { const r = R[id], o = { ...R }; if (!r || r[1] > day) return o; if (r[0] >= GAP.length - 1) delete o[id]; else o[id] = [r[0] + 1, day + GAP[r[0] + 1]]; return o; },
  due: (R, day) => Object.keys(R).filter(k => R[k][1] <= day && Q.byId(k)).sort((a, b) => R[a][1] - R[b][1]),
};
// d: {درس: وقت الإنهاء، أو 1 إن تُخطي باختبار المستوى}
Road.unitDone = (u, d) => [...u.L, ...u.sites, u.test].every(x => d[x.id] > 1);
if (node) module.exports = Road;
})(this);
