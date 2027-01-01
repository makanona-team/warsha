// التقرير بالإنكليزية: لا حرف عربي في تقرير أي أداة مهما تغيرت الأرقام، وكل رقم يبقى. لرؤية الناقص: node tests/en.test.js list
const W = '../app/src/main/assets/www/', EN = require(W + 'en.js'); require(W + 'enw.js'); const C = require(W + 'calc.js'); 'pumps gears joints flow2 hvac pocket fuse struct site2 shop inst water meta advice extras'.split(' ').forEach(f => require(W + f + '.js'));
let seed = +process.argv[3] || 7, n = 0, bad = 0; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, S = new Set(), nums = s => (s.replace(/<[^>]*>/g, ' ').match(/\d+(?:\.\d+)?/g) || []).sort().join();
const put = (id, s) => { if (s == null || !EN.AR.test(s)) return; n++; EN.miss.clear(); const q = EN.html('<i>' + s + '</i>'); if (EN.miss.size || EN.AR.test(q.replace(/<[^>]*>/g, ''))) { bad++; EN.miss.forEach(x => S.add(id + ' | ' + x)); } else if (nums(q) !== nums('<i>' + s + '</i>') && !/(قطبان|قطبين|لا شيء)/.test(s)) { bad++; S.add(id + ' رقم ضاع | ' + s + ' | ' + q); } };
const pick = (f, v, wide) => { if (f.t === 'sel') { const o = typeof f.o === 'function' ? f.o(v) : f.o; return o[Math.floor(R() * o.length)][0]; } if (typeof f.d !== 'number') return f.d; let x = f.d * Math.exp((R() - .5) * (R() < .35 ? 5 : 1.4)); if (wide && R() < .4) x = f.d * 10 ** ((R() - .5) * 5) || R() * 100; if (R() < .1) x = 0; if (f.min < 0 && R() < .2) x = -x; if (f.min != null) x = Math.max(f.min, x); if (f.max != null) x = Math.min(f.max, x); return +x.toPrecision(3); };
const TM = require(W + 'terms.js'), FT = /\$\{lvn \|\| '([^']+)'\}/.exec(require('fs').readFileSync(require('path').join(__dirname, W, 'app.js'), 'utf8'))[1]; put('foot', FT);
for (const id of EN.T) {
  put(id, TM.risk(id));
  const t = C.tools.find(x => x.id === id); [t.name, t.code, t.src && C.SRCN[t.src[0]], t.src && t.src[1]].forEach(x => put(id, x));
  for (let i = 0; i < 700; i++) {
    const v = C.defaults(t); if (i) t.fields.forEach(f => { if (f.t === 'list') v[f.k] = v[f.k].map(r => { r = { ...r }; f.f.forEach(g => { if (R() < .5) r[g.k] = pick(g, r, i % 2); }); return r; }); else if (R() < .5) v[f.k] = pick(f, v, i % 2); });
    const r = C.run(t, v); if (!r || !r.main) continue; C.inputs(t, v).forEach(x => { put(id, x[0]); put(id, x[1]); }); r.main.forEach(m => { put(id, m[0]); put(id, m[1] + ' ' + m[2]); }); if (r.table) { r.table.h.forEach(x => put(id, x)); r.table.r.forEach(q => q.forEach(x => put(id, x))); } (r.steps || []).forEach(s => s.forEach(x => put(id, x))); if (r.verdict) put(id, r.verdict[1]); put(id, r.note); put(id, r.svg); C.advise(t, r).filter(a => a.l === 'bad' || a.l === 'warn').forEach(a => { put(id, a.t); put(id, a.w); put(id, a.d); });
  }
}
[...S].slice(0, process.argv[2] === 'list' ? 1e4 : 15).forEach(x => console.log('✗', x)); console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
