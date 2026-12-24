/* Κόμβος Μάθησης: έλεγχος της σελίδας παιχνιδιών. Στην κονσόλα: await KMSets()
   Ανοίγει κάθε κουτί, φέρνει τα παιχνίδια σε προχωρημένη κατάσταση και αναφέρει
   στοιχεία εκτός οθόνης, μικρά κουμπιά σε κινητό και ελληνικά που ξέμειναν στην αγγλική. */
window.KMSets = async () => {
  const w = ms => new Promise(r => setTimeout(r, ms)), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  location.hash = '#paixnidia'; await w(700);
  const iss = [], vw = document.documentElement.clientWidth, en = document.documentElement.lang === 'en';
  for (const b of $$('.gbox')) {
    b.click(); await w(250); const set = document.querySelector('.gset:not([hidden])');
    const dna = set.querySelector('[data-game=dna]');
    if (dna) { const M = { T: 'A', A: 'U', G: 'C', C: 'G' }; for (const c of $$('.gpair:not(.gpair--l) > span:first-child', dna).map(x => x.textContent).join('')) { const k = dna.querySelector('[data-base=' + M[c] + ']'); if (k) k.click(); } }
    const more = set.querySelector('[data-more]'); if (more) more.click();
    const lock = set.querySelector('[data-lock]'); if (lock) lock.click();
    const chk = set.querySelector('[data-check]'); if (chk) chk.click();
    for (const e of $$('*', set)) {
      const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if ((r.right > vw + 1 || r.left < -1) && !e.closest('svg')) iss.push(b.dataset.g + ': εκτός οθόνης ' + e.tagName + '.' + String(e.className).slice(0, 30) + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
      if (vw < 600 && e.matches('button,summary') && (r.height < 40 || r.width < 40)) iss.push(b.dataset.g + ': μικρό κουμπί ' + String(e.className) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      if (en && e.children.length === 0 && /[α-ωά-ώΑ-Ω]{3,}/.test(e.textContent)) iss.push(b.dataset.g + ': ελληνικά στην αγγλική: ' + e.textContent.slice(0, 40));
    }
  }
  window.scrollTo({ left: 300, top: window.scrollY, behavior: 'instant' }); await w(80); if (window.scrollX > 0) iss.push('οριζόντια κύλιση ' + window.scrollX + 'px'); window.scrollTo({ left: 0, behavior: 'instant' });
  return { width: vw, lang: document.documentElement.lang, boxes: $$('.gbox').map(x => x.dataset.g).join(' '), games: $$('.game.is-mounted').length, issues: [...new Set(iss)] };
};
