// يُشغَّل عند نشر السيرفر: يصنع نسخة المتصفح (الآيفون) لكل إصدار قد يكون منشوراً، من ملفات التطبيق نفسها.
// node worker/tools/web.js [اسم الإصدار المنشور]. النسخة لا تُفتح للناس إلا بعد «نشر» من لوحة التحكم: السيرفر يختار المجلد حسب الإصدار المنشور
const fs = require('fs'), path = require('path'), os = require('os'), { createHash } = require('crypto'), { execFileSync: run } = require('child_process');
const ROOT = path.join(__dirname, '../..'), PUB = path.join(__dirname, '../pub'), OUT = path.join(PUB, 'a'), WEB = path.join(__dirname, '../web'), WWW = 'app/src/main/assets/www', MIN = 24, KEEP = 2, STAGE = new Set(require('../../app/src/main/assets/www/relnotes.js').L.filter((r) => r.p).map((r) => r.c)); // ما اقتُرح نشره تُصنع له نسخة متصفح أيضاً
const sha = (b) => createHash('sha256').update(b).digest('hex').slice(0, 16), git = (...a) => run('git', ['-C', ROOT, ...a], { encoding: 'utf8' }), meta = (d) => { const g = fs.readFileSync(path.join(d, 'app/build.gradle'), 'utf8'); return { c: +g.match(/versionCode (\d+)/)[1], n: g.match(/versionName '([^']+)'/)[1] }; };
const walk = (d, p = '') => fs.readdirSync(path.join(d, p), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d, p + e.name + '/') : [p + e.name]));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(PUB, 'l'), { recursive: true });
const build = (dir) => {
  const { c, n } = meta(dir), src = path.join(dir, WWW), F = {}; walk(src).filter((f) => f !== 'index.html').forEach((f) => { F[f] = fs.readFileSync(path.join(src, f)); });
  for (const f of ['shim.js', 'shim.css']) F[f] = fs.readFileSync(path.join(WEB, f === 'shim.js' && c < 35 ? 'shim-34.js' : f)); // النسخ المنشورة قبل 3.4 تبقى كما هي بالضبط فلا يتغير شيء عند الناس
  const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8'), b = `${c}-${sha(Object.keys(F).sort().map((k) => k + sha(F[k])).join() + html).slice(0, 8)}`;
  const shell = html.replace('width=device-width,initial-scale=1', 'width=device-width,initial-scale=1,viewport-fit=cover').replace(/(src|href)="([\w-]+\.(?:js|css))"/g, `$1="/a/${b}/$2"`)
    .replace('</title>', `</title><meta name="robots" content="noindex"><link rel="manifest" href="/app/m.json"><link rel="apple-touch-icon" href="/m/i180.png"><link rel="icon" href="/icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="ورشة المهندس"><script>window.WEB=${JSON.stringify({ c, n, b })}</script><script src="/a/${b}/shim.js"></script>`)
    .replace('</head>', `<link rel="stylesheet" href="/a/${b}/shim.css"></head>`);
  if (!shell.includes('shim.js') || !shell.includes('shim.css') || !shell.includes('viewport-fit') || /(src|href)="[\w-]+\.(js|css)"/.test(shell)) throw Error('index.html تغيّر شكله، راجع web.js'); F['shell.txt'] = Buffer.from(shell);
  const d = path.join(OUT, b), map = {}; for (const f in F) { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), F[f]); map[f] = sha(F[f]); } fs.writeFileSync(path.join(d, 'files.json'), JSON.stringify(map)); return { c, n, b };
};
const list = [build(ROOT)], tags = []; try { tags.push(...git('tag', '-l', 'v*').split('\n').filter((t) => /^v[\d.]+$/.test(t))); } catch (e) { /* بلا سجل */ }
const cand = []; for (const t of tags) try { const c = +git('show', `${t}:app/build.gradle`).match(/versionCode (\d+)/)[1]; if (c >= MIN) cand.push({ t, c }); } catch (e) { /* وسم قديم */ }
cand.sort((x, y) => y.c - x.c); for (const [i, { t, c }] of cand.entries()) { if (list.some((x) => x.c === c) || (i >= KEEP && !STAGE.has(c) && t !== 'v' + process.argv[2])) continue; const d = fs.mkdtempSync(path.join(os.tmpdir(), 'web')); fs.writeFileSync(path.join(d, 'x.tar'), run('git', ['-C', ROOT, 'archive', t, WWW, 'app/build.gradle'], { maxBuffer: 2 ** 28 })); run('tar', ['-xf', 'x.tar'], { cwd: d }); list.push(build(d)); }
fs.writeFileSync(path.join(PUB, 'l', 'list.json'), JSON.stringify(list.sort((x, y) => y.c - x.c))); fs.copyFileSync(path.join(WEB, 'land.html'), path.join(PUB, 'l', 'land.txt')); fs.copyFileSync(path.join(WEB, 'privacy.html'), path.join(PUB, 'l', 'privacy.txt'));
fs.writeFileSync(path.join(PUB, '_headers'), '/a/*\n  Cache-Control: public, max-age=31536000, immutable\n/m/*\n  Cache-Control: public, max-age=86400\n');
console.log('نسخ المتصفح:', list.map((x) => `${x.n} (${x.b})`).join('، '));
