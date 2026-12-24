// حارس يمنع تكرار أخطاء 1.4: أرقام مكسورة، خانات بلا أثر، أزرار انتقال معطلة، وحدات خاطئة في التقرير. التشغيل: node tests/guard.test.js
const W = '../app/src/main/assets/www/', fs = require('fs'), path = require('path'); let C; for (const f of ['calc', 'pumps', 'gears', 'joints', 'flow2', 'hvac', 'pocket', 'fuse', 'struct', 'site2', 'shop', 'meta']) C = require(W + f + '.js');
let bad = 0, n = 0; const seen = new Set(), ok = (t, c) => { n++; if (!c) { bad++; if (!seen.has(t)) { seen.add(t); console.log('✗', t); } } };
let sd = 12345; const R = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648; // عشوائي ثابت حتى تتكرر النتيجة
const tool = i => C.tools.find(t => t.id === i), run = (i, o) => C.run(tool(i), { ...C.defaults(tool(i)), ...o }), copy = o => JSON.parse(JSON.stringify(o)), BAD = /NaN|undefined|Infinity|∞/;
const pick = f => { if (f.t === 'sel') return f.o[Math.floor(R() * f.o.length)][0]; const b = +f.d || 10 ** (R() * 3.5); let x = R() < .12 ? (R() < .5 && f.min != null ? f.min : f.max != null ? f.max : b * 50) : b * 10 ** (R() * 2 - 1); if (f.min != null) x = Math.max(x, f.min + (f.ex ? .001 : 0)); if (f.max != null) x = Math.min(x, f.max); return f.int ? Math.round(x) : +x.toPrecision(4); };
const chain = (t, r) => (r.next || []).forEach(x => { const T = tool(x[0]); ok(`${t.id}: أداة ${x[0]} موجودة`, !!T); if (!T) return; Object.entries(x[2]).forEach(([k, v]) => { const f = T.fields.find(q => q.k === k); ok(`${t.id} ← ${T.id}: خانة ${k} موجودة`, !!f); if (f && f.t === 'sel') ok(`${t.id} ← ${T.id}: خيار ${k}=${v}`, f.o.some(o => String(o[0]) === String(v))); }); });
for (const t of C.tools) {
  const D = C.defaults(t), r0 = C.run(t, D); ok(`${t.id}: المثال يعمل`, !!r0.main); ok(`${t.id}: له مصدر`, !!t.src && !!C.SRCN[t.src[0]]);
  // أزرار الانتقال: من المثال ومن كل خيار، والأداة التالية يجب أن تعطي نتيجة
  [D, ...t.fields.filter(f => f.t === 'sel').flatMap(f => f.o.map(o => ({ ...D, [f.k]: o[0] })))].forEach(v => { const r = C.run(t, copy(v)); chain(t, r); (r.next || []).forEach(x => { const T = tool(x[0]), q = T && C.run(T, { ...C.defaults(T), ...x[2] }); ok(`${t.id} ← ${x[0]}: يصل بلا خانات خاطئة ${JSON.stringify(q && q.errs || '')}`, q && !q.errs); }); });
  for (let k = 0; k < 1500; k++) { const v = copy(D); t.fields.forEach(f => { if (R() < .5) return; if (f.t === 'list') v[f.k].forEach(r => f.f.forEach(g => { if (R() < .5) r[g.k] = pick(g); })); else v[f.k] = pick(f); });
    let r; try { r = C.run(t, v); } catch (e) { ok(`${t.id}: انهار ${e.message}`, false); continue; } if (!r.main) { ok(`${t.id}: رسالة مفهومة`, r.errs || /[\u0600-\u06ff]/.test(r.error)); continue; } chain(t, r); const m = r.main.find(x => BAD.test(x[1] + '')); ok(`${t.id}: ${m && m[0]} = ${m && m[1]}`, !m); ok(`${t.id}: الرسم سليم`, !BAD.test(r.svg)); ok(`${t.id}: النص سليم`, !BAD.test(JSON.stringify([r.verdict, r.warn, r.table, r.steps]))); }
  // كل خانة يجب أن تغيّر النتيجة في حالة واحدة على الأقل
  t.fields.forEach(f => { if (f.t === 'list') return; let hit = false; for (let k = 0; k < 400 && !hit; k++) { const v = copy(D); if (k > 3) t.fields.forEach(g => { if (g !== f && g.t !== 'list' && R() < .5) v[g.k] = pick(g); }); if (f.show && !f.show(v)) continue; const a = C.run(t, copy(v)), b = C.run(t, { ...v, [f.k]: pick(f) }), s = x => JSON.stringify([x.main, x.warn, x.verdict, x.table, x.error]); if ((a.main || a.error) && !b.errs && s(a) !== s(b)) hit = true; } const pre = f.set || f.k === t.preset || ['gear.pre', 'bend.pr', 'fits.adv'].includes(t.id + '.' + f.k); ok(`${t.id}: خانة «${f.l}» لا تؤثر على شيء`, hit || pre); });
  const basic = t.fields.filter(f => !f.adv && (!f.show || f.show(D))).length; ok(`${t.id}: ${basic} خانات أساسية، والحد 9`, basic <= 9);
}
// التقرير والمشاركة يكتبان الوحدة التي اختارها المستخدم
{ const t = tool('ppow'), i = C.inputs(t, { ...C.defaults(t), Q: '180', 'Q~': 'US gpm', H: '300', 'H~': 'ft' }); ok('وحدة التدفق في التقرير', i[0][1] === '180 US gpm = 40.88 m³/h'); ok('وحدة الرفع في التقرير', i[1][1] === '300 ft = 91.44 m'); ok('بلا وحدة بديلة', C.inputs(t, C.defaults(t))[0][1] === '50 m³/h'); }
// غاطسة فوق 355: لا يُقترح محرك صغير
{ const r = run('sub', { Q: 600, sw: 300, tw: 500, mo: '10', cs: 300, Dr: 250, Dh: 300 }); ok('غاطسة كبيرة', r.raw.M === undefined && r.main[1][1] === 'أكبر من 355' && r.warn.length > 0 && !r.next.length); const q = run('sub', {}); ok('كابل الغاطسة متطابق', +q.main.find(m => m[0].startsWith('كابل'))[1] === q.next.find(x => x[0] === 'cable')[2].L); }
// غرفة التبريد
ok('التبريد السريع يحتاج وحدة أكبر', run('cold', { tp: 6 }).raw.kW > run('cold', { tp: 24 }).raw.kW * 1.5); { const e = r => +r.main.find(m => m[0].startsWith('استهلاك'))[1]; ok('الطاقة اليومية لا تتغير بالسرعة', e(run('cold', { tp: 6 })) === e(run('cold', { tp: 24 }))); const c = run('cold', {}), a = C.run(tool('acrun'), { ...C.defaults(tool('acrun')), ...c.next[0][2], src: 'g' }); ok('كلفة التشغيل تطابق استهلاك الغرفة', Math.abs(a.raw.E / e(c) - 1) < .03); }
{ const a = run('tdh', { Dd: 200 }).raw.v.Ds; ok('قطر السحب التلقائي', a === 250); }
// مفاتيح الإيقاف في السيرفر تغطي كل الأدوات
{ const w = fs.readFileSync(path.join(__dirname, '../worker/src/index.js'), 'utf8'), L = new Set(w.match(/tool_\w+/g)); [...C.tools.map(t => t.id), 'vernier', 'micro'].forEach(i => ok('مفتاح ' + i, L.has('tool_' + i))); }
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
