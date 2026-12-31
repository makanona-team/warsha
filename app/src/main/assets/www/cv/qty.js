// أدوات الكميات: حديد، بلوك، طينة، بلاط، دهان، حفر وردم، خلطة. تُختبر في tests/tools.test.js
(function (root) {
'use strict';
const C = typeof module !== 'undefined' ? require('./calc.js') : root.Calc, { ltr, pl, fail, fmt, T, Ln, svg, dimH, box, bags, up } = C._h, PI = Math.PI;
const N = (k, l, u, d, max, o) => ({ k, l, u, d, min: 0, ex: 1, max, ...o }), Z = (k, l, u, d, max, o) => ({ k, l, u, d, min: 0, max, ...o }), I = (k, l, d, max, o) => ({ k, l, d, min: 1, max, int: 1, ...o }), S = (k, l, o, d, x) => ({ k, l, t: 'sel', o, d, ...x });
const BAG = N('bg', 'وزن كيس الإسمنت', 'kg', 50, 100, { adv: 1 }), WST = (d, h) => Z('w', 'الهدر', '%', d, 50, { adv: 1, h }), R4 = [['3', '1 إسمنت : 3 رمل'], ['4', '1 إسمنت : 4 رمل'], ['5', '1 إسمنت : 5 رمل'], ['6', '1 إسمنت : 6 رمل']];
const bagU = (n, w) => `${bags(n)} (${fmt(w)} كغ)`, dimV = (x, y1, y2, s, q = -1) => Ln(x, y1, x, y2, 'd') + Ln(x - 4, y1, x + 4, y1, 'd') + Ln(x - 4, y2, x + 4, y2, 'd') + T(x + q * 8, (y1 + y2) / 2 + 5, s, { a: q < 0 ? 'end' : 'start' });
const BC = 1440; // كغ/م³ الكثافة السائبة للإسمنت
/* ---------- وزن الحديد ---------- */
const RS = 7850, wpm = d => PI / 4 * d * d * 1e-6 * RS, DIA = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32];
const rebar = {
  id: 'rebar', icon: '🔩', name: 'وزن الحديد', desc: 'وزن القضبان وعددها حسب القطر والطول', lv: 'g', kw: 'تسليح حديد مبروم محلزن قضيب سيخ طن وزن قطر كيلو rebar steel weight',
  fields: [{ k: 'bars', l: 'القضبان', t: 'list', add: 'قطر', max: 10, d: [{ d: '12', L: 6, n: 40 }, { d: '16', L: 4, n: 24 }], f: [S('d', 'القطر mm', DIA.map(x => [String(x), ltr(`⌀${x}`)]), '12'), N('L', 'الطول', 'm', 6, 100), I('n', 'العدد', 10, 100000)] }, Z('w', 'الهدر', '%', 3, 30, { h: 'لقصاصات القص. 2 إلى 5 معتاد' }), N('bl', 'طول القضيب من التاجر', 'm', 12, 18, { adv: 1 })],
  calc(v) {
    const row = v.bars.map(b => { const d = +b.d, w = wpm(d), pc = Math.floor(v.bl / b.L + 1e-9), nb = pc >= 1 ? Math.ceil(b.n / pc) : up(b.n * b.L / v.bl); return { d, L: b.L, n: b.n, w, W: w * b.L * b.n, nb, pc, off: pc >= 1 ? v.bl - pc * b.L : 0 }; }), net = row.reduce((a, x) => a + x.W, 0), W = net * (1 + v.w / 100), long = row.some(x => !x.pc), by = {}; row.forEach(x => { by[x.d] = (by[x.d] || 0) + x.nb; });
    const f = row[0]; return {
      main: [['الوزن المطلوب', W >= 1000 ? fmt(W / 1000) : fmt(W), W >= 1000 ? 'طن' : 'kg', 'big'], ['الوزن بلا هدر', fmt(net), 'kg'], ['القضبان', Object.keys(by).map(d => `${by[d]} ⌀${d}`).join(' + '), '']],
      table: { h: ['القطر', 'kg/m', 'الوزن kg', `قضبان ${fmt(v.bl)} m`], r: row.map(x => [`⌀${x.d}`, fmt(x.w, 3), fmt(x.W), String(x.nb)]) }, warn: long ? ['طول أحد القضبان أكبر من طول القضيب عند التاجر. ستحتاج إلى وصلات تراكب، وطولها غير محسوب هنا.'] : [],
      steps: [[`وزن المتر من ⌀${f.d}`, 'w = π / 4 · d² · 7850', `3.1416 / 4 × ${fmt(f.d / 1000)}² × 7850 = ${fmt(f.w, 3)} kg/m`], ['وزن الصف الأول', 'W = w · L · n', `${fmt(f.w, 3)} × ${fmt(f.L)} × ${f.n} = ${fmt(f.W)} kg`], ['مجموع الصفوف مع الهدر', 'W = Σ W · (1 + w)', `${fmt(net)} × ${fmt(1 + v.w / 100)} = ${fmt(W)} kg`]],
      note: 'الوزن النظري من كثافة الفولاذ 7850 كغ/م³. وزن القبان قد يختلف قليلاً.', svg: rbSvg(row, v.bl), raw: { row, net, W, by, long } };
  } };
const rbSvg = (R, bl) => { const L = R.slice(0, 5), m = Math.max(...L.map(x => x.L)); return svg(26 + L.length * 34, L.map((x, i) => { const y = 24 + i * 34, w = Math.max(24, 200 * x.L / m); return `<rect x="84" y="${(y - x.d / 8 - 2).toFixed(1)}" width="${w.toFixed(1)}" height="${(x.d / 4 + 4).toFixed(1)}" rx="2" class="p2"/>` + T(76, y + 5, `⌀${x.d}`, { a: 'end', c: 'dn' }) + T(92 + w, y + 5, `${fmt(x.L)} m`, { a: 'start' }); }).join(''), 'القضبان بأطوالها النسبية'); };
/* ---------- البلوك ---------- */
const BS = { b20: [40, 20, 20], b15: [40, 20, 15], b10: [40, 20, 10] }, own = v => v.s === 'own', bsz = v => own(v) ? [v.a, v.b, v.c] : BS[v.s];
const block = {
  id: 'block', icon: '🧱', name: 'البلوك', desc: 'عدد البلوك وكمية المونة لجدار', lv: 'g', kw: 'طوب بلوكة جدار قاطع حائط مونة خفان لبن block brick wall',
  fields: [N('L', 'طول الجدار', 'm', 5, 1000), N('H', 'ارتفاع الجدار', 'm', 3, 30), Z('O', 'مساحة الفتحات', 'm²', 2, 1000, { h: 'أبواب ونوافذ' }), S('s', 'مقاس البلوكة', [['b20', ltr('40 × 20 × 20 cm')], ['b15', ltr('40 × 20 × 15 cm')], ['b10', ltr('40 × 20 × 10 cm')], ['own', 'مقاس آخر']], 'b15'), N('a', 'طول البلوكة', 'cm', 40, 100, { show: own }), N('b', 'ارتفاع البلوكة', 'cm', 20, 60, { show: own }), N('c', 'سماكة البلوكة', 'cm', 15, 60, { show: own }), WST(5, 'للكسر والقص. 3 إلى 7 معتاد'), Z('j', 'سماكة الفاصل', 'mm', 10, 40, { adv: 1 }), S('r', 'نسبة المونة', R4, '5', { adv: 1, own: 1 }), BAG],
  calc(v) {
    const [a, b, c] = bsz(v), A = v.L * v.H, net = A - v.O; if (net <= 0) fail('مساحة الفتحات أكبر من مساحة الجدار.');
    const one = (a / 100 + v.j / 1000) * (b / 100 + v.j / 1000), n0 = net / one, n = up(n0 * (1 + v.w / 100)), m = Math.max(0, (net - n0 * a * b / 1e4) * c / 100), dry = m * 1.33 * (1 + v.w / 100), cem = dry / (1 + +v.r) * BC, sand = dry * +v.r / (1 + +v.r), sk = up(cem / v.bg);
    return { main: [['عدد البلوك', String(n), bw(n), 'big'], ['في المتر المربع', fmt(1 / one, 3), 'بلوكة'], ['المساحة الصافية', fmt(net), 'm²'], ['إسمنت المونة', String(sk), bagU(sk, v.bg)], ['رمل المونة', fmt(sand, 3), 'm³']], warn: [],
      steps: [['المساحة الصافية', 'A = L · H − O', `${fmt(v.L)} × ${fmt(v.H)} − ${fmt(v.O)} = ${fmt(net)} m²`], ['مساحة بلوكة مع الفاصل', 'A₁ = (a + j) · (b + j)', `${fmt(a / 100 + v.j / 1000)} × ${fmt(b / 100 + v.j / 1000)} = ${fmt(one)} m²`], ['العدد مع الهدر', 'N = A / A₁ · (1 + w)', `${fmt(net)} / ${fmt(one)} × ${fmt(1 + v.w / 100)} = ${fmt(n0 * (1 + v.w / 100))} → ${n}`], ['حجم المونة', 'Vm = (A − N₀ · a · b) · c', `(${fmt(net)} − ${fmt(n0)} × ${fmt(a * b / 1e4)}) × ${fmt(c / 100)} = ${fmt(m, 3)} m³`]],
      note: 'المونة محسوبة على فواصل ممتلئة بكامل السماكة. البلوك المفرّغ يستهلك أقل منها إذا وُضعت على الحافتين فقط.', svg: blSvg(v, a, b, c), raw: { n, net, one, m, cem, sand, sk, a, b, c, A } };
  } };
const bw = n => n % 100 >= 3 && n % 100 <= 10 ? 'بلوكات' : 'بلوكة';
const blSvg = (v, a, b, c) => { let g = ''; const w = 64, h = Math.max(16, Math.min(44, 64 * b / a)); for (let r = 0; r < 4; r++) for (let k = -1; k < 4; k++) { const x = Math.max(40, 40 + k * (w + 4) + (r % 2 ? w / 2 + 2 : w + 4)), x2 = Math.min(312, 40 + k * (w + 4) + (r % 2 ? w / 2 + 2 : w + 4) + w); if (x2 - x > 4) g += `<rect x="${x}" y="${20 + r * (h + 4)}" width="${x2 - x}" height="${h}" class="${(r + k) % 2 ? 'cl3' : 'ct'}"/>`; } const y = 20 + 4 * (h + 4); return svg(y + 44, g + T(180, y + 26, `${fmt(a)} × ${fmt(b)} × ${fmt(c)} cm`, { c: 'dn' }), 'صفوف البلوك بفواصل متبادلة'); };
/* ---------- الطينة ---------- */
const plast = {
  id: 'plast', icon: '🧰', name: 'الطينة', desc: 'إسمنت ورمل لتلبيس الجدران', lv: 'g', kw: 'لياسة زريقة تلبيس قصارة محارة إسمنت رمل جدار سقف plaster render',
  fields: [N('A', 'المساحة', 'm²', 100, 100000, { h: 'بعد طرح الأبواب والنوافذ' }), N('t', 'السماكة', 'mm', 15, 100), S('r', 'نسبة الخلط بالحجم', R4, '4'), WST(10, 'لعدم استواء الجدار وما يسقط. 10 إلى 15 معتاد'), { k: 'k', l: 'معامل الحجم الجاف', d: 1.33, min: 1, max: 1.8, adv: 1, h: 'الرمل والإسمنت الجافان أكبر حجماً من الطينة. المصادر بين 1.27 و1.35' }, BAG],
  calc(v) {
    const wet = v.A * v.t / 1000, dry = wet * v.k * (1 + v.w / 100), r = +v.r, cem = dry / (1 + r) * BC, sand = dry * r / (1 + r), sk = up(cem / v.bg);
    return { main: [['الإسمنت', String(sk), bagU(sk, v.bg), 'big'], ['الرمل', fmt(sand, 3), 'm³'], ['حجم الطينة على الجدار', fmt(wet, 3), 'm³'], ['الإسمنت لكل متر مربع', fmt(cem / v.A, 3), 'kg']], warn: [],
      steps: [['حجم الطينة', 'V = A · t', `${fmt(v.A)} × ${fmt(v.t / 1000)} = ${fmt(wet)} m³`], ['الحجم الجاف مع الهدر', 'Vd = V · k · (1 + w)', `${fmt(wet)} × ${fmt(v.k)} × ${fmt(1 + v.w / 100)} = ${fmt(dry)} m³`], ['الإسمنت', 'C = Vd / (1 + r) · 1440', `${fmt(dry)} / ${1 + r} × 1440 = ${fmt(cem)} kg → ${sk}`], ['الرمل', 'S = Vd · r / (1 + r)', `${fmt(dry)} × ${r} / ${1 + r} = ${fmt(sand)} m³`]],
      note: 'الكثافة السائبة للإسمنت 1440 كغ/م³.', svg: plSvg(v), raw: { wet, dry, cem, sand, sk } };
  } };
const plSvg = v => { const w = Math.max(12, Math.min(60, v.t * 1.4)); return svg(150, `<rect x="110" y="20" width="90" height="96" class="cl3"/><path d="M110 52H200M110 84H200" class="l"/><rect x="200" y="20" width="${w.toFixed(1)}" height="96" class="ct"/>` + dimH(200, 200 + w, 134, '') + T(200 + w + 10, 139, `${fmt(v.t)} mm`, { a: 'start', c: 'dn' }) + T(98, 72, 'الجدار', { a: 'end' }), 'مقطع في الجدار وطبقة الطينة'); };
/* ---------- البلاط ---------- */
const tile = {
  id: 'tile', icon: '🧩', name: 'البلاط', desc: 'عدد البلاط والكراتين والنعلة', lv: 'g', kw: 'سيراميك بورسلان رخام أرضية كرتونة وزرة نعلة tile floor ceramic',
  fields: [N('L', 'طول الغرفة', 'm', 5, 1000), N('W', 'عرض الغرفة', 'm', 4, 1000), N('a', 'طول البلاطة', 'cm', 60, 300), N('b', 'عرض البلاطة', 'cm', 60, 300), Z('w', 'الهدر', '%', 10, 50, { h: '10 للتركيب المستقيم، و15 للمائل' }), I('bx', 'بلاط في الكرتونة', 4, 200), Z('j', 'الفاصل', 'mm', 2, 20, { adv: 1 }), Z('dr', 'مجموع عرض الأبواب', 'm', 1, 100, { adv: 1, h: 'يُطرح من طول النعلة' })],
  calc(v) {
    const A = v.L * v.W, p = (v.a / 100 + v.j / 1000), q = (v.b / 100 + v.j / 1000), n0 = A / (p * q), n = up(n0 * (1 + v.w / 100)), bx = up(n / v.bx), cut = (X, s, t) => { const k = Math.floor((X + v.j / 1000) / s + 1e-9), r = X - k * s; return { k, r: r > .003 ? r : 0, t }; }, cl = cut(v.L, p, v.a / 100), cw = cut(v.W, q, v.b / 100), sk = Math.max(0, 2 * (v.L + v.W) - v.dr);
    const edge = c => c.r ? `${fmt(c.r * 100, 3)} cm` : 'بلا قص';
    return { main: [['عدد البلاط', String(n), pl(n, 'بلاطات', 'بلاطة'), 'big'], ['الكراتين', String(bx), ''], ['مساحة الأرضية', fmt(A), 'm²'], ['المساحة التي تشتريها', fmt(bx * v.bx * v.a * v.b / 1e4), 'm²'], ['طول النعلة', fmt(sk), 'm'], ['قطعة الطرف في الطول', edge(cl), ''], ['قطعة الطرف في العرض', edge(cw), '']], warn: [],
      steps: [['المساحة', 'A = L · W', `${fmt(v.L)} × ${fmt(v.W)} = ${fmt(A)} m²`], ['العدد مع الهدر', 'N = A / ((a + j) · (b + j)) · (1 + w)', `${fmt(A)} / (${fmt(p)} × ${fmt(q)}) × ${fmt(1 + v.w / 100)} = ${fmt(n0 * (1 + v.w / 100))} → ${n}`], ['الكراتين', 'K = N / n', `${n} / ${v.bx} = ${fmt(n / v.bx)} → ${bx}`], ['النعلة', 'P = 2 · (L + W) − D', `2 × (${fmt(v.L)} + ${fmt(v.W)}) − ${fmt(v.dr)} = ${fmt(sk)} m`]],
      note: 'قطعة الطرف محسوبة إذا بدأت ببلاطة كاملة من الزاوية المقابلة.', svg: tlSvg(v, p, q), raw: { A, n, n0, bx, cl, cw, sk } };
  } };
const tlSvg = (v, p, q) => { const k = Math.min(230 / v.L, 170 / v.W), W = Math.max(40, v.L * k), H = Math.max(40, v.W * k), x = 204 - W / 2, y = 16; let g = `<rect x="${x.toFixed(1)}" y="${y}" width="${W.toFixed(1)}" height="${H.toFixed(1)}" class="ct"/>`; if (v.L / p <= 40 && v.W / q <= 40) { for (let i = 1; i * p < v.L; i++) g += Ln(x + i * p / v.L * W, y, x + i * p / v.L * W, y + H, 'l'); for (let i = 1; i * q < v.W; i++) g += Ln(x, y + i * q / v.W * H, x + W, y + i * q / v.W * H, 'l'); } return svg(Math.ceil(y + H + 40), g + dimH(x, x + W, y + H + 14, '') + T(204, y + H + 32, `${fmt(v.L)} m`, { c: 'dn' }) + T(Math.max(62, x - 8), y + H / 2 + 5, `${fmt(v.W)} m`, { a: 'end', c: 'dn' }), 'الأرضية والبلاط يبدأ من الزاوية اليسرى العليا'); };
/* ---------- الدهان ---------- */
const wal = v => v.c !== 'ceil', paint = {
  id: 'paint', icon: '🎨', name: 'الدهان', desc: 'كم لتراً وكم علبة لغرفة أو سقف', lv: 'g', kw: 'طلاء بوية دهان جدران سقف لتر سطل وجه paint',
  fields: [S('c', 'ماذا تدهن؟', [['all', 'الجدران والسقف'], ['wall', 'الجدران فقط'], ['ceil', 'السقف فقط']], 'all'), N('L', 'طول الغرفة', 'm', 5, 1000), N('W', 'عرض الغرفة', 'm', 4, 1000), N('H', 'ارتفاع الجدار', 'm', 3, 30, { show: wal }), Z('O', 'مساحة الفتحات', 'm²', 4, 1000, { show: wal, h: 'أبواب ونوافذ' }), I('n', 'عدد الوجوه', 2, 6), N('cv', 'تغطية اللتر', 'm²', 10, 30, { h: 'لوجه واحد. الرقم مكتوب على العلبة' }), N('cn', 'سعة العلبة', 'L', 18, 200), WST(5, 'لما يبقى في الرول والعلبة')],
  calc(v) {
    const aw = wal(v) ? 2 * (v.L + v.W) * v.H - v.O : 0, ac = v.c === 'wall' ? 0 : v.L * v.W; if (wal(v) && aw <= 0) fail('مساحة الفتحات أكبر من مساحة الجدران.');
    const A = aw + ac, V = A * v.n / v.cv * (1 + v.w / 100), k = up(V / v.cn); return { main: [['كمية الدهان', fmt(V, 3), 'لتر', 'big'], ['العلب', String(k), `بسعة ${fmt(v.cn)} لتر`], ['مساحة الدهان', fmt(A), 'm²'], ['يبقى عندك', fmt(k * v.cn - V, 3), 'لتر']], warn: [],
      steps: [...(wal(v) ? [['مساحة الجدران', 'Aw = 2 · (L + W) · H − O', `2 × (${fmt(v.L)} + ${fmt(v.W)}) × ${fmt(v.H)} − ${fmt(v.O)} = ${fmt(aw)} m²`]] : []), ...(ac ? [['مساحة السقف', 'Ac = L · W', `${fmt(v.L)} × ${fmt(v.W)} = ${fmt(ac)} m²`]] : []), ['الدهان', 'V = A · n / c · (1 + w)', `${fmt(A)} × ${v.n} / ${fmt(v.cv)} × ${fmt(1 + v.w / 100)} = ${fmt(V)} L`], ['العلب', 'K = V / S', `${fmt(V)} / ${fmt(v.cn)} = ${fmt(V / v.cn, 3)} → ${k}`]],
      note: 'خذ تغطية اللتر من نشرة المصنّع. السطح الخشن أو الجديد يشرب أكثر.', svg: ptSvg(v), raw: { A, aw, ac, V, k } };
  } };
const ptSvg = v => { const b = box(v.L, v.W, wal(v) ? v.H : .2, `${fmt(v.L)} m`, `${fmt(v.W)} m`, wal(v) ? `${fmt(v.H)} m` : ''); return svg(Math.ceil(b[0]), b[1], 'الغرفة بأبعادها. الرسم للتوضيح وليس بمقياس'); };
/* ---------- الحفر والردم ---------- */
const SOIL = { sand: ['رمل أو بحص', 25, '20 إلى 30'], earth: ['تراب عادي', 25, '20 إلى 30'], clay: ['غضار', 30, '20 إلى 40'], rock: ['صخر مكسّر', 60, '40 إلى 80'] };
const dig = {
  id: 'dig', icon: '🏗️', name: 'الحفر والردم', desc: 'حجم الحفر وعدد القلابات وما يعود ردماً', lv: 'g', kw: 'حفرية تراب ردم قلاب سيارة ترحيل خندق أساس انتفاش excavation backfill',
  fields: [N('L', 'طول القاعدة', 'm', 10, 1000), N('W', 'عرض القاعدة', 'm', 8, 1000), N('D', 'عمق الحفر', 'm', 1.5, 30), S('s', 'ميل الجوانب (أفقي لكل متر عمق)', [['0', 'قائم 0'], ['0.5', ltr('0.5 m')], ['0.75', ltr('0.75 m')], ['1', ltr('1 m')], ['1.5', ltr('1.5 m')]], '0.5'), S('g', 'نوع التربة', Object.entries(SOIL).map(([k, x]) => [k, x[0]]), 'earth'), Z('cv', 'حجم ما يُدفن من البيتون', 'm³', 20, 100000, { h: 'الأساسات والرقبات تحت الأرض' }), N('tr', 'سعة القلاب', 'm³', 12, 60), Z('ws', 'مسافة العمل حول القاعدة', 'm', .5, 5, { adv: 1 })],
  calc(v) {
    const s = +v.s, a = v.L + 2 * v.ws, b = v.W + 2 * v.ws, A = z => (a + 2 * s * z) * (b + 2 * s * z), V = v.D / 6 * (A(0) + 4 * A(v.D / 2) + A(v.D)), sw = SOIL[v.g][1] / 100; if (v.cv > V) fail('حجم البيتون المدفون أكبر من حجم الحفر. راجع الأبعاد.');
    const fill = V - v.cv, loose = V * (1 + sw), out = v.cv * (1 + sw), t1 = up(loose / v.tr), t2 = up(out / v.tr);
    return { main: [['حجم الحفر', fmt(V), 'm³', 'big'], ['الحجم بعد الانتفاش', fmt(loose), 'm³'], ['قلابات لترحيل كل التراب', String(t1), ''], ['الردم حول الأساس', fmt(fill), 'm³'], ['قلابات للفائض بعد الردم', String(t2), '']], warn: [],
      steps: [['أبعاد القاع مع مسافة العمل', 'a = L + 2 · e , b = W + 2 · e', `${fmt(a)} × ${fmt(b)} m`], ['أبعاد الأعلى', 'a₂ = a + 2 · s · D', `${fmt(a + 2 * s * v.D)} × ${fmt(b + 2 * s * v.D)} m`], ['حجم الحفر', 'V = D / 6 · (A₁ + 4 · Am + A₂)', `${fmt(v.D)} / 6 × (${fmt(A(0))} + 4 × ${fmt(A(v.D / 2))} + ${fmt(A(v.D))}) = ${fmt(V)} m³`], ['بعد الانتفاش', 'Vs = V · (1 + k)', `${fmt(V)} × ${fmt(1 + sw)} = ${fmt(loose)} m³`]],
      note: `انتفاش ${SOIL[v.g][0]}: ${SOIL[v.g][2]}%، وأخذنا ${SOIL[v.g][1]}%. اعتبرنا أن الردم المدكوك يعود إلى حجمه في الأرض.`, svg: dgSvg(v, s, a), raw: { V, fill, loose, out, t1, t2, s, a, b } };
  } };
const dgSvg = (v, s, a) => { const top = a + 2 * s * v.D, k = 250 / top, bw = Math.max(50, a * k), h = Math.max(40, Math.min(110, v.D * k * 1.4)), x = 170 - bw / 2, X = Math.min(130, bw / 2 + (250 - a * k) / 2), y = 40; return svg(y + h + 46, `<path d="M20 ${y}H${(170 - X).toFixed(1)}L${x.toFixed(1)} ${y + h}H${(x + bw).toFixed(1)}L${(170 + X).toFixed(1)} ${y}H320V${y + h + 16}H20Z" class="cl3"/>` + dimH(170 - X, 170 + X, y - 14, `${fmt(top)} m`) + T(170, y + h + 36, `${fmt(a)} m`, { c: 'dn' }) + Ln(170, y + 4, 170, y + h - 4, 'd dl2') + T(178, y + h / 2 + 5, `${fmt(v.D)} m`, { a: 'start', c: 'dn' }), 'مقطع في الحفرة. الرسم للتوضيح وليس بمقياس'); };
/* ---------- الخلطة بالعيار ---------- */
const mix = {
  id: 'mix', icon: '🌀', name: 'خلطة بالعيار', desc: 'إسمنت ورمل وبحص وماء لخلطة في الموقع', lv: 'g', kw: 'خلط بيتون جبالة عيار إسمنت رمل بحص ماء نسبة concrete mix',
  fields: [N('V', 'حجم البيتون', 'm³', 1, 100000), { k: 'ce', l: 'العيار', u: 'kg/m³', d: 350, min: 100, max: 600 }, { k: 'wc', l: 'نسبة الماء إلى الإسمنت', d: .5, min: .3, max: .8, h: 'كلما زاد الماء ضعف البيتون. 0.5 معتاد' }, { k: 'sf', l: 'حصة الرمل من الرمل والبحص', u: '%', d: 38, min: 20, max: 60, adv: 1 }, Z('ai', 'هواء محبوس', '%', 2, 10, { adv: 1 }), BAG],
  calc(v) {
    const w = v.ce * v.wc, va = 1 - v.ce / 3150 - w / 1000 - v.ai / 100; if (va < .4) fail('الإسمنت والماء كثيران جداً ولا يتركان مكاناً للرمل والبحص. خفّف أحدهما.');
    const s = va * v.sf / 100 * 2650, g = va * (1 - v.sf / 100) * 2650, V = v.V, n = up(V * v.ce / v.bg), pb = v.bg / v.ce, L = [s / 1600, g / 1500];
    return { main: [['الإسمنت', String(n), bagU(n, v.bg), 'big'], ['الماء', fmt(w * V, 3), 'لتر'], ['الرمل', fmt(L[0] * V, 3), 'm³'], ['البحص', fmt(L[1] * V, 3), 'm³']],
      table: { h: ['المادة', 'لكل متر مكعب', 'لكل كيس'], r: [['إسمنت', `${fmt(v.ce)} kg`, `${fmt(v.bg)} kg`], ['ماء', `${fmt(w, 3)} L`, `${fmt(w * pb, 3)} L`], ['رمل', `${fmt(s, 3)} kg`, `${fmt(L[0] * pb * 1000, 3)} L`], ['بحص', `${fmt(g, 3)} kg`, `${fmt(L[1] * pb * 1000, 3)} L`]] }, warn: [],
      steps: [['الماء في المتر', 'W = c · w/c', `${fmt(v.ce)} × ${fmt(v.wc)} = ${fmt(w)} L`], ['حجم الرمل والبحص', 'Va = 1 − c / 3150 − W / 1000 − air', `1 − ${fmt(v.ce / 3150, 3)} − ${fmt(w / 1000, 3)} − ${fmt(v.ai / 100)} = ${fmt(va, 3)} m³`], ['وزن الرمل', 'S = Va · p · 2650', `${fmt(va, 3)} × ${fmt(v.sf / 100)} × 2650 = ${fmt(s)} kg`], ['وزن البحص', 'G = Va · (1 − p) · 2650', `${fmt(va, 3)} × ${fmt(1 - v.sf / 100)} × 2650 = ${fmt(g)} kg`]],
      note: 'الكثافات قيم معتادة: الإسمنت 3150، الرمل والبحص 2650، والسائبة 1600 للرمل و1500 للبحص كغ/م³. الرمل الرطب يحمل ماء، فأنقصه من ماء الخلطة.', svg: mxSvg(v, w, va), raw: { w, va, s, g, n, L } };
  } };
const mxSvg = (v, w, va) => { const P = [['إسمنت', v.ce / 3150, 'cr3'], ['ماء', w / 1000, 'cold'], ['رمل', va * v.sf / 100, 'pk'], ['بحص', va * (1 - v.sf / 100), 'ct']]; let y = 12; return svg(212, P.map(([n, f, c]) => { const h = f * 180, r = `<rect x="110" y="${y.toFixed(1)}" width="80" height="${h.toFixed(1)}" class="${c}"/>` + T(200, y + h / 2 + 5, `${n} ${ltr(fmt(f * 100, 2) + '%')}`, { a: 'start' }); y += h; return r; }).join(''), 'حصة كل مادة من حجم المتر المكعب'); };
C._h.fld = { N, Z, I, S }; C._h.dimV = dimV; C.tools.push(rebar, block, plast, tile, paint, dig, mix); if (typeof module !== 'undefined') module.exports = C;
})(this);
