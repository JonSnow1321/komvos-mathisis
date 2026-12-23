/* Κόμβος Μάθησης: έλεγχος αρτιότητας. Τρέχει μέσα στη σελίδα (κονσόλα): await KMCheck()
   Περνά από όλες τις σελίδες και αναφέρει: οριζόντια υπερχείλιση, στοιχεία που βγαίνουν εκτός οθόνης,
   σπασμένες εικόνες, κενούς συνδέσμους, και (στην αγγλική) ελληνικά που ξέμειναν. */
window.KMCheck = async function () {
  const w = ms => new Promise(r => setTimeout(r, ms)), en = document.documentElement.lang === 'en';
  const views = ['home', 'gymnasio', 'lykeio', 'g-lykeiou', 'protypa', 'epityxies', 'omada', 'xoroi', 'nea', 'paixnidia', 'goneis'];
  const issues = [], vw = document.documentElement.clientWidth, stats = { width: vw, lang: document.documentElement.lang, views: 0, images: 0, links: 0 };
  const greekOk = el => el.closest('[lang=el],#rizes,#rizaSay,#wordOfDay,#letters,.word__w,#quizA,.quiz__a,.review,.story,blockquote,#quizQ,.pt-table,.pt-list,.pt-bar,.eyebrow,svg');
  for (const v of views) {
    location.hash = '#' + v; await w(450); window.scrollTo(0, document.body.scrollHeight); await w(250); window.scrollTo(0, 0);
    const root = document.querySelector('.view:not([hidden])'); stats.views++;
    for (const el of [...root.querySelectorAll('*'), ...document.querySelectorAll('header.top *, footer *')]) {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const cs = getComputedStyle(el); if (cs.position === 'fixed' || cs.visibility === 'hidden' || cs.opacity === '0') continue;
      let p = el.parentElement, scroller = false; while (p && p !== document.body) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroller = true; break; } p = p.parentElement; }
      if (!scroller && (r.right > vw + 2 || r.left < -2) && !el.closest('svg')) issues.push(v + ': εκτός οθόνης <' + el.tagName.toLowerCase() + (el.className && el.className.baseVal === undefined ? '.' + String(el.className).split(' ')[0] : '') + '> ' + Math.round(r.left) + '…' + Math.round(r.right));
      if (en && el.children.length === 0 && /[α-ωά-ώΑ-Ω]{3,}/.test(el.textContent) && !greekOk(el)) issues.push(v + ': ελληνικά στην αγγλική: ' + el.textContent.trim().slice(0, 50));
    }
    for (const img of root.querySelectorAll('img')) { stats.images++; if (img.loading === 'lazy' && !img.complete) { img.loading = 'eager'; await w(300); } if (img.complete && !img.naturalWidth) issues.push(v + ': σπασμένη εικόνα ' + img.getAttribute('src')); }
    for (const a of root.querySelectorAll('a[href]')) { stats.links++; const h = a.getAttribute('href'); if (h === '#' || h === '') issues.push(v + ': κενός σύνδεσμος «' + a.textContent.trim().slice(0, 30) + '»'); if (h.startsWith('#') && h.length > 1 && !document.getElementById(h.slice(1)) && !views.includes(h.slice(1))) issues.push(v + ': σύνδεσμος χωρίς προορισμό ' + h); }
    for (const b of root.querySelectorAll('button, a.btn, input, select, textarea')) { const r = b.getBoundingClientRect(); if (r.width && vw < 600 && r.height < 30 && !b.closest('.seg') && b.type !== 'radio' && b.type !== 'range' && !b.classList.contains('link') && !b.classList.contains('el')) issues.push(v + ': μικρός στόχος αφής <' + b.tagName.toLowerCase() + '> ' + Math.round(r.height) + 'px «' + (b.textContent || b.name || '').trim().slice(0, 20) + '»'); }
  }
  location.hash = '#home'; await w(600); for (const v of ['home', 'omada', 'goneis']) { location.hash = '#' + v; await w(500); window.scrollTo({ left: 400, top: 0, behavior: 'instant' }); await w(80); if (window.scrollX > 0) issues.push(v + ': η σελίδα μπορεί να μετατοπιστεί οριζόντια κατά ' + window.scrollX + 'px'); window.scrollTo({ left: 0, top: 0, behavior: 'instant' }); }
  for (const b of document.querySelectorAll('.callbar .btn')) { const r = b.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || b.scrollWidth > b.clientWidth + 1 || r.height > 50)) issues.push('κάτω μπάρα: το κουμπί «' + b.textContent.trim() + '» δεν χωράει'); }
  location.hash = '#home';
  return { stats, issues: [...new Set(issues)] };
};
