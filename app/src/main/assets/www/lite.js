// الوضع الخفيف: lt = auto أو on أو off. التلقائي يعمل على هاتف ضعيف (ذاكرة 3 غيغابايت أو أقل، أو 4 أنوية أو أقل) أو بعد أن يثبت البطء فعلاً (ltslow)
(() => {
const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || d); } catch (e) { return JSON.parse(d); } };
window.Lite = { pref: () => ls('lt', '"auto"'), set: v => { try { localStorage.setItem('lt', JSON.stringify(v)); if (v === 'auto') localStorage.removeItem('ltslow'); } catch (e) {} Lite.apply(); }, ram: 0,
  weak: () => (Lite.ram ? Lite.ram <= 3100 : (navigator.deviceMemory || 8) <= 3) || (navigator.hardwareConcurrency || 8) <= 4, on: () => { const p = Lite.pref(); return p === 'on' || (p === 'auto' && (ls('ltslow', 'false') || Lite.weak())); },
  slow: () => { if (Lite.pref() !== 'auto' || Lite.on()) return false; try { localStorage.setItem('ltslow', 'true'); } catch (e) {} Lite.apply(); return true; }, apply: () => { const r = document.documentElement; if (r.classList) r.classList.toggle('lite', Lite.on()); }, dpr: () => Math.min(window.devicePixelRatio || 1, Lite.on() ? 1 : 2) };
Lite.apply();
})();
