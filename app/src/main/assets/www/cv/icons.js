// رسوم الأدوات الصغيرة في القوائم: كل رسم يبيّن الأداة نفسها. الشبكة 48×48، والألوان من ألوان التطبيق
(function (root) {
'use strict';
const P = (d, k = 'n') => `<path d="${d}" class="${k}"/>`;
const I = { conc: P('M24 12L44 21L24 30L4 21Z', 'a') + P('M4 21V29L24 38V30Z', 'b') + P('M24 30V38L44 29V21Z', 'w'),
  rebar: P('M6 14L34 6L37 11L9 19Z', 'a') + P('M8 26L38 17L41 22L11 31Z', 'b') + P('M12 38L40 29L43 34L15 43Z', 'a') + P('M16 11l2 5M24 9l2 5M20 23l2 5M30 20l2 5M24 35l2 5M34 32l2 5'),
  block: P('M4 10H22V20H4ZM26 10H44V20H26Z', 'a') + P('M4 34H22V44H4ZM26 34H44V44H26Z', 'a') + P('M14 22H34V32H14Z', 'b') + P('M4 22H11V32H4ZM37 22H44V32H37Z', 'w'),
  plast: P('M6 6H26V42H6Z', 'b') + P('M6 18H26M6 30H26M16 6V18M12 18V30M20 30V42') + P('M26 6H36V42H26Z', 'o'),
  tile: P('M6 6H24V24H6Z', 'a') + P('M24 6H42V24H24Z', 'w') + P('M6 24H24V42H6Z', 'w') + P('M24 24H42V42H24Z', 'a'),
  paint: P('M8 6H36V16H8Z', 'u') + P('M36 11H42V22H24V28') + P('M20 28H28V44H20Z', 'b'),
  dig: P('M2 12H12L18 38H30L36 12H46V44H2Z', 'o') + P('M24 6V28M18 22L24 28L30 22'),
  mix: P('M8 18H40L35 42H13Z', 'a') + P('M24 18V6') + P('M10 26H38') + P('M16 12l3 4M32 12l-3 4'),
  lap: P('M3 15H31V21H3Z', 'b') + P('M17 25H45V31H17Z', 'a') + P('M17 38H31M17 35V41M31 35V41'),
  cover: P('M5 6H43V42H5Z', 'a') + P('M13 14H35V34H13Z', 'w') + P('M19 28a3 3 0 1 0 .1 0M29 28a3 3 0 1 0 .1 0', 'k'),
  ties: P('M10 6H38V42H10Z', 'w') + P('M15 11H33V37H15Z') + P('M16 17L24 25M21 12L29 20'),
  strike: P('M4 8H44V16H4Z', 'a') + P('M4 16H44V20H4Z', 'o') + P('M12 20V42M36 20V42M8 42H16M32 42H40') + P('M24 24V36M19 31L24 36L29 31'),
  cubes: P('M12 16H36V38H12Z', 'a') + P('M8 8H40V13H8Z', 'b') + P('M8 41H40V45H8Z', 'b') + P('M22 16L26 24L21 30L25 38'),
  stair: P('M5 42V34H14V26H23V18H32V10H43V42Z', 'a'),
  ramp: P('M3 38L45 18V38Z', 'a') + P('M22 20a6 6 0 1 0 .1 0', 'w') + P('M22 20V10M22 14H29'),
  room: P('M5 5H43V43H5Z', 'w') + P('M14 7H34V29H14Z', 'a') + P('M17 9H31V15H17Z', 'w') + P('M12 36H36V41H12Z', 'b'),
  park: P('M6 6H42V42H6Z', 'u') + P('M19 36V13H26a7 7 0 0 1 0 14H19', 'n'),
  area: P('M4 4H44V44H4Z', 'w') + P('M12 10H36V32H12Z', 'a') + P('M12 21H36M24 10V32') };
Object.assign(I, (typeof module !== 'undefined' ? require('./more.js') : root.CvMore).icons);
const X = { has: k => !!I[k], ids: Object.keys(I), svg: (k, s = 44) => `<svg class="ic" viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true">${I[k]}</svg>` };
if (typeof module !== 'undefined') module.exports = X; else root.Icons = X;
})(this);
