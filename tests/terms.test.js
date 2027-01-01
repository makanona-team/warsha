// الشروط: كل تنبيه يخص أداة موجودة، وصفحة الويب والتطبيق من نص واحد
const fs = require('fs'), path = require('path'), W = path.join(__dirname, '../app/src/main/assets/www/'), T = require(W + 'terms.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('✗', m); } };
const all = fs.readFileSync(path.join(__dirname, '../worker/src/index.js'), 'utf8'); for (const i of T.ids()) ok(all.includes(`tool_${i}:`), 'تنبيه لأداة غير موجودة: ' + i);
ok(T.S.length >= 8 && T.S.every(s => s[0] && s[1].length), 'بنود'); ok(/مهندس مختص/.test(T.SHORT) && /مهندس مختص/.test(T.LINE), 'مهندس مختص'); ok(/بالقدر الذي يسمح به القانون/.test(JSON.stringify(T.S)), 'حدود القانون');
const a = fs.readFileSync(W + 'app.js', 'utf8'); ok(a.includes('aprx(t)') && a.includes("'⚠️ ' + Terms.LINE"), 'السطر تحت النتيجة وفي الرسالة'); ok(fs.readFileSync(path.join(__dirname, '../worker/web/land.html'), 'utf8').includes('href="/terms"'), 'رابط صفحة التحميل');
console.log(`${n - bad}/${n} نجح`); process.exit(bad ? 1 : 0);
