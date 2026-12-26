// الصور التوضيحية: أين تظهر كل صورة وشرحها. الصور في img/ وتعمل بلا إنترنت. جهّزها م. فراس بالذكاء الاصطناعي ورُوجعت هندسياً
(function (root) {
'use strict';
const CAP = {
  cav: 'تلف التكهف: حفر إسفنجية على ريش المروحة. يبدأ عادة قرب مدخل الريش.', fat: 'كسر تعب: خطوط مقوّسة تتقدم من نقطة البداية، ثم منطقة خشنة انكسرت دفعة واحدة.', rust: 'صدأ وقشور داخل أنبوب. الدائرة تكبّر السطح.', case: 'تآكل عميق داخل جسم المضخة. يخفض التدفق حتى مع مروحة جديدة.', por: 'مسامات في لحام أنبوب. سببها غالباً رطوبة أو أوساخ أو ضعف حماية القوس.', face: 'تنقّر على وجه الفلنجة. الجوان لا يُحكم على سطح كهذا.', leak: 'تسرب من منطقة السيل الميكانيكي حول العمود.', gear: 'تقشّر على أوجه الأسنان من حمل زائد أو زيت ضعيف.', ring: 'تقشّر على السطح الخارجي للحلقة الداخلية في بيرنغ دحاريج.', wn: 'فلنجتان بعنق لحام، وبينهما جوان حلزوني. الوجه المرتفع إلى الأسفل.', gauge: 'مقياس ضغط: عشرة أقسام متساوية والمؤشر على الخامس.', cui: 'التآكل تحت العزل بعد فتح التلبيس. بقعة الصدأ عند الدرز كانت الدليل.', ice: 'مبخر متجمد: الثلج يسد مرور الهواء.',
  u2: 'الجائز ينحني تحت الحمل. الانحناء مكبّر للتوضيح.',
};
const L = { '2s': 'u2', '2f': 'fat', '3n': 'gear', '4d': 'ring', '6n': 'cav', '9v': 'por', '11c': 'rust', '11u': 'cui', '12g': 'face', '12w': 'wn', '15m': 'leak', '15r': 'case', '16z': 'ice' };
const D = { pnoise: 'cav', plow: 'case', pleak: 'leak', gnoise: 'gear', bfail: 'ring', ice: 'ice' };
const AI = 'صورة توضيحية مولّدة بالذكاء الاصطناعي.';
// أرقام فوق وجه المقياس: 11 تدريجة رئيسية من 210 إلى 510 درجة مع عقارب الساعة
const dial = m => `<svg class="ov" viewBox="0 0 1672 941" aria-hidden="true">${[...Array(11)].map((_, i) => { const a = (210 + 30 * i) * Math.PI / 180, n = i === 5 ? '' : +(m / 10 * i).toFixed(1); return `<text x="${(837 + 158 * Math.sin(a)).toFixed(0)}" y="${(356 - 158 * Math.cos(a) + 14).toFixed(0)}" text-anchor="middle">${n}</text>`; }).join('')}<text x="837" y="520" text-anchor="middle">bar</text></svg>`;
const fig = (k, m, c = CAP[k]) => `<figure class="ph"><button data-ph="${k}" ${m ? `data-pm="${m}"` : ''} aria-label="كبّر الصورة"><img src="img/${k}.webp" width="1040" height="585" loading="lazy" decoding="async" alt="${c || ''}">${m ? dial(m) : ''}<span>🔍</span></button>${c ? `<figcaption>${c}</figcaption>` : ''}</figure>`;
const P = { CAP, L, D, AI, fig, dial }; if (typeof module !== 'undefined') module.exports = P; else root.Pics = P;
})(this);
