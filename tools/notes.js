// من www/relnotes.js: WHATSNEW.md لصفحة الإصدار في GitHub، وبلاغ البناء للسيرفر.  node tools/notes.js md [رقم المنشور]  |  node tools/notes.js build <رقم البناء> <الاسم>
const fs = require('fs'), path = require('path'), R = require('../app/src/main/assets/www/relnotes.js'), at = f => path.join(__dirname, '..', f), [, , k, a, b] = process.argv, last = R.L[R.L.length - 1];
if (k === 'md') fs.writeFileSync(at('WHATSNEW.md'), R.text(R.since(+a || 29, last.c)) + '\n');
else if (k === 'build') { const r = R.by(+a); process.stdout.write(JSON.stringify({ code: +a, name: b, notes: fs.readFileSync(at('WHATSNEW.md'), 'utf8'), dev: fs.readFileSync(at('DEVNOTES.md'), 'utf8'), all: R.L.map(({ c, n, u, x }) => ({ c, n, u, ...(x ? { x } : {}) })), ...(r ? {} : { warn: 1 }) })); }
