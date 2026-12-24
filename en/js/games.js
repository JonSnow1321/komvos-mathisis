/* Παράγεται από tools/build_en.py: μην το αλλάζετε με το χέρι. */
/* Κόμβος Μάθησης · παιχνίδια ανά μάθημα. Κάθε κουτί μαθήματος ανοίγει δύο παιχνίδια. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[rnd(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = (s, ...a) => s.replace(/%(\d)/g, (m, i) => a[i - 1]);
  const nf = (n, d = 2) => (+n).toLocaleString('en-GB', { maximumFractionDigits: d });
  const root = document.documentElement;
  const isDark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  const say = (fb, ok, text) => { fb.textContent = text; fb.className = 'game__fb' + (ok === true ? ' is-ok' : ok === false ? ' is-bad' : ''); };
  const OHM = '\u2126';

  const L = {
    next: 'Next', finish: 'Finish', again: 'Play again', right: 'Correct!', wrong: 'Not quite.',
    step: 'Round %1 of %2', points: 'Points: %1', score: 'Score: %1 out of %2', solved: 'Solved: %1'
  };

  /* ---------- Κοινό παιχνίδι πολλαπλής επιλογής ---------- */
  function quiz(el, cfg) {
    const body = $('.game__body', el), fb = $('.game__fb', el); let list, i, score, r, shown, done;
    const paint = () => {
      body.innerHTML = `<p class="game__step">${fmt(L.step, i + 1, list.length)} · ${fmt(L.points, score)}</p>` +
        (r.clues ? `<ol class="clues">${r.clues.slice(0, shown).map(c => `<li>${esc(c)}</li>`).join('')}</ol>` + (shown < r.clues.length && !done ? `<button type="button" class="gmore" data-more>${cfg.more}</button>` : '') : `<div class="game__q">${r.q}</div>`) +
        `<div class="gopts${cfg.cls || ''}">${r.opts.map((o, k) => `<button type="button" class="gopt" data-k="${k}"${cfg.lang ? ` lang="${cfg.lang}"` : ''}>${esc(o)}</button>`).join('')}</div>`;
    };
    const show = () => { r = cfg.round(list[i], list); shown = 1; done = false; paint(); say(fb, null, ''); };
    const start = () => { list = shuffle(cfg.items).slice(0, cfg.n || 6); i = 0; score = 0; show(); };
    const end = () => { body.innerHTML = `<p class="game__end">${fmt(L.score, score, list.length * (cfg.max || 1))}</p><div class="game__btns"><button type="button" class="btn btn--primary" data-again>${L.again}</button></div>`; say(fb, null, ''); };
    body.addEventListener('click', e => {
      if (e.target.closest('[data-more]')) { shown++; paint(); return; }
      if (e.target.closest('[data-again]')) { start(); return; }
      if (e.target.closest('[data-go]')) { i++; if (i < list.length) show(); else end(); return; }
      const b = e.target.closest('[data-k]'); if (!b || done) return; done = true;
      const k0 = +b.dataset.k, ok = r.opts[k0] === r.ok; score += ok ? (r.clues ? r.clues.length - shown + 1 : 1) : 0;
      if (r.clues) { shown = r.clues.length; paint(); }
      $$('.gopt', body).forEach((x, k) => { x.disabled = true; if (r.opts[k] === r.ok) x.classList.add('is-ok'); else if (k === k0) x.classList.add('is-bad'); });
      $('.game__step', body).textContent = fmt(L.step, i + 1, list.length) + ' · ' + fmt(L.points, score);
      say(fb, ok, (ok ? L.right : L.wrong) + (r.why ? ' ' + r.why : ''));
      body.insertAdjacentHTML('beforeend', `<div class="game__btns"><button type="button" class="btn btn--primary" data-go>${i + 1 < list.length ? L.next : L.finish}</button></div>`);
    });
    start();
  }

  /* ---------- Μαθηματικά 1: Πιάσε τη συνάρτηση ---------- */
  function graph(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    body.innerHTML = `<div class="g2"><canvas class="gcv" width="340" height="340" aria-label="${esc('Graph: the gold curve is the target')}"></canvas><div><p class="gform" data-f></p><div class="lab__ctrl"><label><span>a</span><output data-oa></output><input type="range" data-a min="-3" max="3" step="0.5"></label><label><span>b</span><output data-ob></output><input type="range" data-b min="-5" max="5" step="1"></label></div><div class="game__btns"><button type="button" class="btn btn--light" data-next>${esc('Another curve')}</button><span class="game__score" data-sc></span></div></div></div>`;
    const cv = $('canvas', body), x = cv.getContext('2d'), ia = $('[data-a]', body), ib = $('[data-b]', body), S = 340 / 13, O = 170;
    let par = false, ta, tb, n = 0, solved = 0, won = false;
    const f = (a, b, t) => par ? a * t * t + b : a * t + b;
    const term = (a, b) => 'y = ' + (a === 1 ? '' : a === -1 ? '−' : nf(a).replace('-', '−')) + (par ? 'x²' : 'x') + (b ? (b < 0 ? ' − ' : ' + ') + nf(Math.abs(b)) : '');
    const curve = (a, b, col, dash) => { x.strokeStyle = col; x.lineWidth = 3; x.setLineDash(dash); x.beginPath(); for (let t = -6.5; t <= 6.5; t += .1) { const px = O + t * S, py = O - f(a, b, t) * S; if (t === -6.5) x.moveTo(px, py); else x.lineTo(px, py); } x.stroke(); x.setLineDash([]); };
    const draw = () => {
      const dark = isDark(), a = +ia.value, b = +ib.value; x.clearRect(0, 0, 340, 340);
      x.strokeStyle = dark ? 'rgba(255,255,255,.09)' : 'rgba(30,127,194,.14)'; x.lineWidth = 1; for (let k = -6; k <= 6; k++) { x.beginPath(); x.moveTo(O + k * S, 0); x.lineTo(O + k * S, 340); x.moveTo(0, O + k * S); x.lineTo(340, O + k * S); x.stroke(); }
      x.strokeStyle = dark ? '#8aa0c4' : '#51607a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(O, 0); x.lineTo(O, 340); x.moveTo(0, O); x.lineTo(340, O); x.stroke();
      curve(ta, tb, '#e0a63a', [7, 6]); curve(a, b, won ? '#2a9d8f' : '#5b3d99', []);
      $('[data-oa]', body).textContent = nf(a).replace('-', '−'); $('[data-ob]', body).textContent = nf(b).replace('-', '−');
      $('[data-f]', body).textContent = (par ? 'y = a·x² + b' : 'y = a·x + b') + '   →   ' + term(a, b);
    };
    const check = () => { if (!won && +ia.value === ta && +ib.value === tb) { won = true; solved++; ia.disabled = ib.disabled = true; say(fb, true, fmt('You got it! The curve is %1.', term(ta, tb))); $('[data-sc]', body).textContent = fmt(L.solved, solved); } draw(); };
    const fresh = () => { par = n++ % 2 === 1; won = false; ia.disabled = ib.disabled = false; ia.min = par ? -2 : -3; ia.max = par ? 2 : 3; do { ta = rnd(par ? -4 : -6, par ? 4 : 6) / 2; } while (!ta); tb = rnd(-4, 4); ia.value = ta === 1 ? -1 : 1; ib.value = 0; if (+ia.value === ta && tb === 0) ib.value = 1; say(fb, null, par ? 'Parabola: a opens or narrows the curve, b moves it up and down.' : 'Straight line: a is the slope, b is where it crosses the y axis.'); draw(); };
    ia.addEventListener('input', check); ib.addEventListener('input', check); $('[data-next]', body).addEventListener('click', fresh);
    new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    $('[data-sc]', body).textContent = fmt(L.solved, 0); fresh();
  }

  /* ---------- Μαθηματικά 2: Φτιάξε τον αριθμό ---------- */
  function target(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el), OPS = ['+', '−', '×', '÷'];
    const calc = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : a / b;
    const valid = r => Number.isInteger(r) && r > 0;
    let nums, goal, sol, tiles, sel, op, won, solved = 0;
    const make = () => {
      for (;;) {
        nums = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 25]).slice(0, 4); const a = nums.slice(), steps = [];
        while (a.length > 1) { const [i, j] = shuffle(a.map((v, k) => k)).slice(0, 2), c = shuffle(OPS).find(o => valid(calc(a[i], o, a[j])) && !(o === '×' && (a[i] === 1 || a[j] === 1)) && !(o === '÷' && a[j] === 1)); if (!c) break; const r = calc(a[i], c, a[j]); steps.push(`${a[i]} ${c} ${a[j]} = ${r}`); const u = a[i], w = a[j]; a.splice(a.indexOf(u), 1); a.splice(a.indexOf(w), 1); a.push(r); }
        if (a.length === 1 && a[0] > 10 && a[0] <= 300 && !nums.includes(a[0])) { goal = a[0]; sol = steps.join(' , '); break; }
      }
      reset(); solvedOut();
    };
    const solvedOut = () => { $('[data-sc]', body).textContent = fmt(L.solved, solved); };
    const reset = () => { tiles = nums.slice(); sel = null; op = null; won = false; paint(); say(fb, null, 'Tap a number, an operation and a second number. You do not have to use them all.'); };
    const paint = () => {
      $('[data-goal]', body).textContent = goal;
      $('[data-tiles]', body).innerHTML = tiles.map((v, k) => `<button type="button" class="gtile${k === sel ? ' is-on' : ''}${v === goal ? ' is-ok' : ''}" data-t="${k}"${won ? ' disabled' : ''}>${v}</button>`).join('');
      $('[data-ops]', body).innerHTML = OPS.map(o => `<button type="button" class="gop${o === op ? ' is-on' : ''}" data-o="${o}"${won ? ' disabled' : ''}>${o}</button>`).join('');
    };
    body.innerHTML = `<div class="gtarget"><p class="gtarget__goal"><span>${esc('Target')}</span><strong data-goal></strong></p><div class="gtiles" data-tiles></div><div class="gops" data-ops></div></div><div class="game__btns"><button type="button" class="btn btn--light" data-reset>${esc('Start over')}</button><button type="button" class="btn btn--light" data-sol>${esc('Show a solution')}</button><button type="button" class="btn btn--light" data-new>${esc('New puzzle')}</button><span class="game__score" data-sc></span></div>`;
    body.addEventListener('click', e => {
      if (e.target.closest('[data-reset]')) return reset();
      if (e.target.closest('[data-new]')) return make();
      if (e.target.closest('[data-sol]')) return say(fb, null, fmt('One solution: %1', sol));
      const o = e.target.closest('[data-o]'); if (o) { if (sel === null) return say(fb, null, 'Pick a number first.'); op = o.dataset.o; return paint(); }
      const t = e.target.closest('[data-t]'); if (!t) return; const k = +t.dataset.t;
      if (sel === null || !op || k === sel) { sel = k === sel ? null : k; if (sel === null) op = null; return paint(); }
      const r = calc(tiles[sel], op, tiles[k]);
      if (!valid(r)) { op = null; paint(); return say(fb, false, 'That operation does not give a positive whole number. Try another.'); }
      const line = `${tiles[sel]} ${op} ${tiles[k]} = ${r}`; tiles = tiles.filter((v, q) => q !== sel && q !== k).concat(r); sel = tiles.length - 1; op = null;
      if (r === goal) { won = true; sel = null; solved++; solvedOut(); paint(); return say(fb, true, fmt('You made it: %1', line)); }
      paint(); say(fb, null, tiles.length === 1 ? fmt('%1. No numbers left: tap “Start over”.', line) : line);
    });
    make();
  }

  /* ---------- Φυσική 2: Κλείσε το κύκλωμα ---------- */
  function circuit(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el); let V, RL, pool, need, on, solved = 0, won;
    const make = () => {
      for (let q = 0; q < 400; q++) { V = pick([6, 9, 12, 24]); RL = pick([2, 3, 4, 6]); pool = shuffle([1, 2, 3, 4, 5, 6, 8, 10, 12, 15]).slice(0, 5).sort((a, b) => a - b); need = shuffle(pool).slice(0, rnd(2, 3)).reduce((a, b) => a + b, 0); if (Number.isInteger(V * 100 / (RL + need))) break; }
      on = []; won = false; paint(); say(fb, null, 'Ohm’s law: I = V / R. Resistors in series add up, together with the resistance of the bulb.');
    };
    const paint = () => {
      const sum = on.reduce((a, k) => a + pool[k], 0), I = V / (RL + sum), It = V / (RL + need), ratio = I / It, ok = sum === need, burnt = ratio > 1.001 && on.length > 0;
      const rs = on.map((k, n) => { const w = 220 / Math.max(on.length, 1), cx = 60 + w * n + w / 2; return `<rect x="${cx - 22}" y="148" width="44" height="24" rx="5" class="cc-res"/><text x="${cx}" y="165" text-anchor="middle" class="cc-t">${pool[k]} ${OHM}</text>`; }).join('');
      $('[data-svg]', body).innerHTML = `<svg viewBox="0 0 340 200" class="cc" aria-hidden="true"><rect x="30" y="40" width="280" height="120" rx="10" class="cc-wire"/>
        <rect x="18" y="91" width="24" height="10" class="cc-bg"/><path d="M14 90h32" class="cc-bat1"/><path d="M22 102h16" class="cc-bat2"/><text x="52" y="104" class="cc-t">${V} V</text>
        <circle cx="170" cy="40" r="${on.length ? 16 + Math.min(ratio, 1.3) * 22 : 0}" class="cc-glow${burnt ? ' is-burnt' : ''}" opacity="${on.length ? Math.min(ratio, 1) * .55 : 0}"/><circle cx="170" cy="40" r="17" class="cc-bulb${ok ? ' is-ok' : burnt ? ' is-burnt' : ''}"/><path d="M162 46l5-12 6 12 5-12" class="cc-fil"/><text x="170" y="78" text-anchor="middle" class="cc-t">${RL} ${OHM}</text>
        <rect x="292" y="84" width="36" height="32" rx="16" class="cc-amp"/><text x="310" y="105" text-anchor="middle" class="cc-t cc-t--amp">A</text>${rs}</svg>`;
      $('[data-pool]', body).innerHTML = pool.map((r, k) => `<button type="button" class="gop gop--wide${on.includes(k) ? ' is-on' : ''}" data-r="${k}" aria-pressed="${on.includes(k)}"${won ? ' disabled' : ''}>${r} ${OHM}</button>`).join('');
      $('[data-read]', body).innerHTML = `<span>${esc('The bulb needs')} <strong>I = ${nf(It)} A</strong></span><span>${esc('The ammeter reads')} <strong>${on.length ? nf(I) + ' A' : '—'}</strong></span><span>${esc('Total resistance')} <strong>${RL + sum} ${OHM}</strong></span>`;
      if (!on.length) return;
      if (ok) { if (!won) { won = true; solved++; $('[data-sc]', body).textContent = fmt(L.solved, solved); paint(); } say(fb, true, fmt('It lights up properly: I = %1 / %2 = %3 A.', V + ' V', (RL + sum) + ' ' + OHM, nf(I))); }
      else say(fb, false, burnt ? 'Too much current: the bulb burns out. It needs more resistance.' : 'Too little current: the light is dim. It needs less resistance.');
    };
    body.innerHTML = `<div class="g2"><div data-svg></div><div><div class="gread" data-read></div><p class="note">${esc('Put resistors in series:')}</p><div class="gops gops--left" data-pool></div><div class="game__btns"><button type="button" class="btn btn--light" data-new>${esc('Another circuit')}</button><span class="game__score" data-sc></span></div></div></div>`;
    body.addEventListener('click', e => { if (e.target.closest('[data-new]')) return make(); const b = e.target.closest('[data-r]'); if (!b || won) return; const k = +b.dataset.r; on = on.includes(k) ? on.filter(v => v !== k) : on.concat(k); paint(); if (!on.length) say(fb, null, 'With no resistor at all the bulb will burn out at once.'); });
    $('[data-sc]', body).textContent = fmt(L.solved, 0); make();
  }

  /* ---------- Χημεία 1: Ισοστάθμισε την αντίδραση ---------- */
  function balance(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    const EQS = ['H2 + O2 = H2O', 'Na + Cl2 = NaCl', 'N2 + H2 = NH3', 'Mg + HCl = MgCl2 + H2', 'CH4 + O2 = CO2 + H2O', 'KClO3 = KCl + O2', 'Fe + O2 = Fe2O3', 'Al + O2 = Al2O3', 'C3H8 + O2 = CO2 + H2O', 'C2H6 + O2 = CO2 + H2O'];
    const atoms = f => { const o = {}; f.replace(/([A-Z][a-z]?)(\d*)/g, (m, s, n) => { o[s] = (o[s] || 0) + (+n || 1); }); return o; };
    const pretty = f => f.replace(/\d+/g, n => `<sub>${n}</sub>`);
    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    let n = 0, sides, co, won, solved = 0;
    const tally = () => { const t = [{}, {}]; sides.forEach((side, s) => side.forEach((f, k) => { const a = atoms(f); for (const e in a) t[s][e] = (t[s][e] || 0) + a[e] * co[s][k]; })); return t; };
    const paint = () => {
      const t = tally(), els = Object.keys(t[0]), all = els.every(e => t[0][e] === t[1][e]);
      $('[data-eq]', body).innerHTML = sides.map((side, s) => side.map((f, k) => `<span class="gco"><button type="button" class="gstep" data-d="-1" data-s="${s}" data-k="${k}" aria-label="${esc('Decrease coefficient')}"${won ? ' disabled' : ''}>−</button><b>${co[s][k]}</b><button type="button" class="gstep" data-d="1" data-s="${s}" data-k="${k}" aria-label="${esc('Increase coefficient')}"${won ? ' disabled' : ''}>+</button><span class="gfor">${pretty(f)}</span></span>`).join('<i>+</i>')).join('<i class="garrow">→</i>');
      $('[data-tally]', body).innerHTML = `<tr><th>${esc('Atoms')}</th><th>${esc('Left')}</th><th>${esc('Right')}</th><th></th></tr>` + els.map(e => `<tr class="${t[0][e] === t[1][e] ? 'is-ok' : 'is-bad'}"><td>${e}</td><td>${t[0][e]}</td><td>${t[1][e] || 0}</td><td>${t[0][e] === t[1][e] ? '✓' : '≠'}</td></tr>`).join('');
      if (!all) return say(fb, null, 'Change the coefficients so that every atom has the same count on the left and on the right.');
      if (co.flat().reduce(gcd) > 1) return say(fb, null, 'Balanced, but the coefficients can be simplified. Find the smallest whole numbers.');
      if (!won) { won = true; solved++; $('[data-sc]', body).textContent = fmt(L.solved, solved); paint(); } say(fb, true, 'Balanced: atoms are never lost, they only change partners.');
    };
    const fresh = () => { sides = EQS[n++ % EQS.length].split(' = ').map(s => s.split(' + ')); co = sides.map(s => s.map(() => 1)); won = false; paint(); };
    body.innerHTML = `<div class="geq" data-eq></div><table class="gtally" data-tally></table><div class="game__btns"><button type="button" class="btn btn--light" data-new>${esc('Next reaction')}</button><span class="game__score" data-sc></span></div>`;
    body.addEventListener('click', e => { if (e.target.closest('[data-new]')) return fresh(); const b = e.target.closest('[data-d]'); if (!b || won) return; const s = +b.dataset.s, k = +b.dataset.k; co[s][k] = Math.min(9, Math.max(1, co[s][k] + +b.dataset.d)); paint(); });
    $('[data-sc]', body).textContent = fmt(L.solved, 0); fresh();
  }

  /* ---------- Χημεία 2: Οξύ ή βάση; ---------- */
  function ph(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    const ITEMS = [['Lemon juice', 2.2], ['Vinegar', 2.9], ['Cola soft drink', 2.5], ['Tomato juice', 4.2], ['Coffee', 5], ['Milk', 6.6], ['Distilled water', 7], ['Blood', 7.4], ['Sea water', 8.1], ['Baking soda solution', 8.4], ['Soapy water', 10], ['Household ammonia', 11.5], ['Bleach', 12.5], ['Gastric juice', 1.5]];
    let list, i, score, done;
    const kind = p => p < 6.5 ? 'acidic' : p > 7.5 ? 'basic' : 'almost neutral';
    const show = () => { done = false; body.innerHTML = `<p class="game__step">${fmt(L.step, i + 1, list.length)} · ${fmt(L.points, score)}</p><div class="game__q"><strong>${esc(list[i][0])}</strong></div><div class="gph"><div class="gph__bar"><i class="gph__me"></i><i class="gph__real" hidden></i></div><div class="gph__ticks"><span>0</span><span>7</span><span>14</span></div></div><div class="lab__ctrl"><label><span>pH</span><output data-o>7</output><input type="range" min="0" max="14" step="0.5" value="7" data-p></label></div><div class="game__btns"><button type="button" class="btn btn--primary" data-lock>${esc('Lock in')}</button></div>`; move(); say(fb, null, 'Drag the marker to where you think it sits. It counts if you land within one unit.'); };
    const move = () => { const v = +$('[data-p]', body).value; $('[data-o]', body).textContent = nf(v, 1); $('.gph__me', body).style.left = v / 14 * 100 + '%'; };
    const start = () => { list = shuffle(ITEMS).slice(0, 5); i = 0; score = 0; show(); };
    body.addEventListener('input', e => { if (e.target.matches('[data-p]') && !done) move(); });
    body.addEventListener('click', e => {
      if (e.target.closest('[data-again]')) return start();
      if (e.target.closest('[data-go]')) { i++; if (i < list.length) return show(); body.innerHTML = `<p class="game__end">${fmt(L.score, score, list.length)}</p><div class="game__btns"><button type="button" class="btn btn--primary" data-again>${L.again}</button></div>`; return say(fb, null, ''); }
      if (!e.target.closest('[data-lock]') || done) return; done = true; const real = list[i][1], ok = Math.abs(+$('[data-p]', body).value - real) <= 1; if (ok) score++;
      const m = $('.gph__real', body); m.hidden = false; m.style.left = real / 14 * 100 + '%'; $('[data-p]', body).disabled = true;
      $('.game__step', body).textContent = fmt(L.step, i + 1, list.length) + ' · ' + fmt(L.points, score);
      say(fb, ok, fmt('About pH %1: %2.', nf(real, 1), kind(real)));
      e.target.closest('[data-lock]').outerHTML = `<button type="button" class="btn btn--primary" data-go>${i + 1 < list.length ? L.next : L.finish}</button>`;
    });
    start();
  }

  /* ---------- Βιολογία 1: Από το DNA στην πρωτεΐνη ---------- */
  function dna(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    const CODE = { AUG: 'Methionine (start)', UUU: 'Phenylalanine', GGC: 'Glycine', GCA: 'Alanine', AAA: 'Lysine', GAU: 'Aspartic acid', UGG: 'Tryptophan', CAU: 'Histidine', UCG: 'Serine', CUG: 'Leucine', GUA: 'Valine', CCU: 'Proline', UAA: 'Stop' };
    const BACK = { A: 'T', U: 'A', G: 'C', C: 'G' };
    let codons, rna, tpl, pos, cod, errs, t0, opts, chain;
    const row = (s, upto, k) => [...s.slice(k * 3, k * 3 + 3)].map((c, q) => { const on = k * 3 + q < upto; return `<b class="gb gb--${on ? c : 'x'}">${on ? c : '·'}</b>`; }).join('');
    const paint = () => {
      const step2 = pos >= rna.length;
      body.innerHTML = `<p class="game__step">${step2 ? esc('Step 2: translation. Which amino acid does the codon give?') : esc('Step 1: transcription. Write the mRNA opposite the DNA.')}</p>
        <div class="gseq"><span class="gpair gpair--l"><i>DNA</i><i>mRNA</i></span>${codons.map((c, k) => `<span class="gpair${step2 && cod === k ? ' is-on' : ''}"><span>${row(tpl, 99, k)}</span><span>${row(rna, pos, k)}</span></span>`).join('')}</div>` +
        (step2 ? (cod < codons.length ? `<div class="gopts">${opts.map(o => `<button type="button" class="gopt" data-am="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : `<p class="game__end">${fmt('Your chain: %1', chain.join(' – '))}</p><div class="game__btns"><button type="button" class="btn btn--primary" data-again>${L.again}</button></div>`) +
          `<details class="gcode"><summary>${esc('The genetic code, as much as you need')}</summary><div class="gcode__grid">${Object.entries(CODE).map(([c, a]) => `<span><b>${c}</b> ${esc(a)}</span>`).join('')}</div></details>`
          : `<div class="gops">${['A', 'U', 'G', 'C'].map(c => `<button type="button" class="gop gb--${c}" data-base="${c}">${c}</button>`).join('')}</div>`);
    };
    const ask = () => { const ok = CODE[codons[cod]]; opts = shuffle([ok].concat(shuffle(Object.values(CODE).filter(a => a !== ok)).slice(0, 2))); };
    const start = () => { codons = ['AUG'].concat(shuffle(Object.keys(CODE).filter(c => c !== 'AUG' && c !== 'UAA')).slice(0, 3), 'UAA'); rna = codons.join(''); tpl = [...rna].map(c => BACK[c]).join(''); pos = 0; cod = 0; errs = 0; t0 = 0; chain = []; paint(); say(fb, null, 'Opposite A goes U, opposite T goes A, opposite G goes C and opposite C goes G.'); };
    body.addEventListener('click', e => {
      if (e.target.closest('[data-again]')) return start();
      const b = e.target.closest('[data-base]');
      if (b) { if (!t0) t0 = Date.now(); if (b.dataset.base === rna[pos]) { pos++; if (pos >= rna.length) { ask(); say(fb, true, 'The mRNA is ready. Now read it three letters at a time.'); } paint(); } else { errs++; say(fb, false, fmt('%2 does not go opposite %1. Try again.', tpl[pos], b.dataset.base)); } return; }
      const a = e.target.closest('[data-am]'); if (!a) return;
      if (a.dataset.am !== CODE[codons[cod]]) { errs++; return say(fb, false, fmt('%1 does not code for that. Check the table below.', codons[cod])); }
      chain.push(CODE[codons[cod]]); cod++;
      if (cod < codons.length) { ask(); paint(); return say(fb, true, L.right); }
      paint(); say(fb, true, fmt('Finished in %1 seconds. Mistakes: %2.', Math.round((Date.now() - t0) / 1000), errs));
    });
    start();
  }

  /* ---------- Βιολογία 2: Ταξίδι στο κύτταρο ---------- */
  function cell(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    const O = {
      mem: ['the cell membrane', 'Controls what goes into and out of the cell.'],
      nuc: ['the nucleus', 'Keeps the DNA and gives the orders for how the cell works.'],
      mit: ['the mitochondrion', 'Produces energy through cellular respiration.'],
      rib: ['the ribosomes', 'This is where proteins are made.'],
      er: ['the endoplasmic reticulum', 'A network of channels that carries substances around the cell.'],
      gol: ['the Golgi apparatus', 'Modifies and packages proteins before they leave the cell.'],
      lys: ['the lysosome', 'Breaks down waste material with digestive enzymes.']
    };
    let list, i, errs, found;
    const att = (k, n) => `data-o="${k}" tabindex="0" role="button" aria-label="${esc(fmt('Structure %1', n))}"`;
    const paint = () => {
      body.innerHTML = `<div class="g2 g2--cell"><svg viewBox="0 0 360 260" class="gcell"><ellipse ${att('mem', 1)} cx="180" cy="130" rx="174" ry="124" class="c-mem"/><ellipse cx="180" cy="130" rx="158" ry="108" class="c-cyto"/>
        <g ${att('er', 2)} class="c-er"><path d="M194 74h44q32 56 0 112h-44q22-56 0-112z" class="c-hit"/><path d="M202 86q22 44 0 88M216 80q26 50 0 100M230 74q30 56 0 112"/></g>
        <circle ${att('nuc', 3)} cx="150" cy="128" r="42" class="c-nuc"/><circle cx="160" cy="120" r="12" class="c-nucl"/>
        <g ${att('mit', 4)} class="c-mit"><ellipse cx="278" cy="100" rx="30" ry="15" transform="rotate(-25 278 100)"/><ellipse cx="92" cy="200" rx="28" ry="14" transform="rotate(15 92 200)"/><path d="M258 108l8-10 6 8 8-12 6 8 8-10M72 196l8 8 6-10 8 10 6-8 8 8" class="c-in"/></g>
        <g ${att('gol', 5)} class="c-gol"><rect x="236" y="150" width="66" height="58" class="c-hit"/><path d="M240 166q28-14 56 0M238 178q30-14 60 0M240 190q28-14 56 0M244 202q24-12 48 0"/></g>
        <circle ${att('lys', 6)} cx="80" cy="100" r="15" class="c-lys"/>
        <g ${att('rib', 7)} class="c-rib"><ellipse cx="164" cy="218" rx="36" ry="17" class="c-hit"/><circle cx="140" cy="222" r="4"/><circle cx="152" cy="212" r="4"/><circle cx="164" cy="224" r="4"/><circle cx="177" cy="212" r="4"/><circle cx="189" cy="222" r="4"/></g>
</svg>
        <div><p class="game__step" data-st></p><div class="game__q" data-q></div><ul class="gfound" data-found></ul><div class="game__btns" data-b hidden><button type="button" class="btn btn--primary" data-again>${L.again}</button></div></div></div>`;
      ask();
    };
    const ask = () => { $('[data-st]', body).textContent = fmt('Found %1 of %2', found.length, list.length); $('[data-found]', body).innerHTML = found.map(k => `<li class="gfound--${k}">${esc(O[k][0].replace(/^\S+ /, ''))}</li>`).join(''); if (i < list.length) $('[data-q]', body).innerHTML = `<span>${esc('Tap the structure that does this:')}</span><strong>${esc(O[list[i]][1])}</strong>`; else { $('[data-q]', body).innerHTML = `<strong>${esc(fmt('You found them all. Mistakes: %1.', errs))}</strong>`; $('[data-b]', body).hidden = false; } };
    const hit = t => { const g = t.closest('[data-o]'); if (!g || i >= list.length) return; const k = g.dataset.o; if (k === list[i]) { found.push(k); i++; say(fb, true, fmt('Correct, it is %1.', O[k][0])); ask(); } else { errs++; say(fb, false, fmt('That is %1. Look elsewhere.', O[k][0])); } };
    const start = () => { list = shuffle(Object.keys(O)); i = 0; errs = 0; found = []; paint(); say(fb, null, ''); };
    body.addEventListener('click', e => { if (e.target.closest('[data-again]')) return start(); hit(e.target); });
    body.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-o]')) { e.preventDefault(); hit(e.target); } });
    start();
  }

  /* ---------- Ιστορία 1: Βάλ’ τα στη σειρά ---------- */
  function order(el) {
    const body = $('.game__body', el), fb = $('.game__fb', el);
    const EV = [[-490, 'Battle of Marathon'], [-480, 'Battle of Salamis'], [-431, 'The Peloponnesian War begins'], [-323, 'Alexander the Great dies'], [330, 'Inauguration of Constantinople'], [1204, 'The Crusaders capture Constantinople'], [1453, 'Fall of Constantinople to the Ottomans'], [1789, 'The French Revolution breaks out'], [1821, 'The Greek War of Independence begins'], [1827, 'Battle of Navarino'], [1864, 'The Ionian Islands unite with Greece'], [1896, 'First modern Olympic Games in Athens'], [1909, 'The Goudi coup'], [1912, 'The Balkan Wars begin'], [1922, 'The Asia Minor Catastrophe'], [1940, 'Greece enters the Second World War'], [1981, 'Greece joins the EEC']];
    const year = y => y < 0 ? fmt('%1 BC', -y) : y < 1000 ? fmt('AD %1', y) : String(y);
    let ord, won, marks, solved = 0;
    const paint = () => { $('[data-list]', body).innerHTML = ord.map((e, k) => `<li class="${marks ? (marks[k] ? 'is-ok' : 'is-bad') : ''}"><span class="gord__mv"><button type="button" class="gstep" data-mv="-1" data-k="${k}" aria-label="${esc('Move up')}"${k === 0 || won ? ' disabled' : ''}>▲</button><button type="button" class="gstep" data-mv="1" data-k="${k}" aria-label="${esc('Move down')}"${k === ord.length - 1 || won ? ' disabled' : ''}>▼</button></span><span class="gord__t">${esc(e[1])}</span>${won ? `<b>${year(e[0])}</b>` : ''}</li>`).join(''); };
    const fresh = () => { const s = shuffle(EV).slice(0, 5); do { ord = shuffle(s); } while (ord.every((e, k) => !k || ord[k - 1][0] < e[0])); won = false; marks = null; paint(); say(fb, null, 'Oldest at the top, most recent at the bottom. Move them with the arrows and tap Check.'); };
    body.innerHTML = `<ol class="gord" data-list></ol><div class="game__btns"><button type="button" class="btn btn--primary" data-check>${esc('Check')}</button><button type="button" class="btn btn--light" data-new>${esc('Other events')}</button><span class="game__score" data-sc></span></div>`;
    body.addEventListener('click', e => {
      if (e.target.closest('[data-new]')) return fresh();
      const m = e.target.closest('[data-mv]'); if (m && !won) { const k = +m.dataset.k, j = k + +m.dataset.mv; [ord[k], ord[j]] = [ord[j], ord[k]]; marks = null; paint(); const f = $(`[data-mv="${m.dataset.mv}"][data-k="${j}"]`, body); if (f && !f.disabled) f.focus(); return; }
      if (!e.target.closest('[data-check]') || won) return; const sorted = ord.slice().sort((a, b) => a[0] - b[0]); marks = ord.map((x, k) => x === sorted[k]); const good = marks.filter(Boolean).length;
      if (good === ord.length) { won = true; solved++; $('[data-sc]', body).textContent = fmt(L.solved, solved); say(fb, true, 'Right order! Now see the dates.'); } else say(fb, false, fmt('In the right place: %1 of %2. Fix the red ones and try again.', good, ord.length));
      paint();
    });
    $('[data-sc]', body).textContent = fmt(L.solved, 0); fresh();
  }

  /* ---------- Ιστορία 2: Ποιος είμαι; ---------- */
  const WHO = [
    ['Pericles', 'I lived in Athens in the 5th century BC.', 'My fellow citizens elected me general again and again.', 'The Parthenon was built in my time.', 'The golden age of Athens bears my name.'],
    ['Alexander the Great', 'My teacher was Aristotle.', 'I became king at twenty.', 'I won at the Granicus, at Issus and at Gaugamela.', 'I led my army as far as the river Indus.'],
    ['Justinian', 'I was emperor in the 6th century AD.', 'I gathered Roman law into a single code.', 'I almost lost my throne in the Nika riots.', 'I built Hagia Sophia as you see it today.'],
    ['Theodoros Kolokotronis', 'I was born in 1770 in Messenia.', 'I served in a British military unit on Zakynthos.', 'I defeated Dramali at Dervenakia.', 'They called me the Old Man of the Morea.'],
    ['Ioannis Kapodistrias', 'I was born in Corfu in 1776.', 'I became foreign minister of Russia.', 'I was the first Governor of free Greece.', 'I was assassinated in Nafplio in 1831.'],
    ['Charilaos Trikoupis', 'I wrote the article titled Who is to blame.', 'I became prime minister seven times in the 19th century.', 'In my time the Corinth Canal opened and the railway spread.', 'The phrase Regrettably, we are bankrupt is attributed to me.'],
    ['Eleftherios Venizelos', 'I was born in Chania in 1864.', 'I became prime minister for the first time in 1910.', 'With me in government Greece doubled in size in the Balkan Wars.', 'Athens airport bears my name.'],
    ['Solon', 'I was a poet and lawgiver in Athens.', 'I was asked to reconcile the rich and the poor.', 'I cancelled debts with the seisachtheia.', 'I am counted among the seven sages of antiquity.'],
    ['Napoleon Bonaparte', 'I was born in Corsica in 1769.', 'I was crowned Emperor of the French in 1804.', 'My campaign in Russia ended in disaster.', 'I was finally defeated at Waterloo.']
  ];
  const who = el => quiz(el, { items: WHO, n: 5, max: 4, more: 'Give me another clue', round: p => ({ clues: p.slice(1), ok: p[0], opts: shuffle([p[0]].concat(shuffle(WHO.filter(x => x !== p)).slice(0, 3).map(x => x[0]))), why: fmt('It was %1.', p[0]) }) });

  /* ---------- Λατινικά 1: Κλίνε το ---------- */
  const NOUNS = [
    ['girl', 'puella puellae puellae puellam puella puellae puellarum puellis puellas puellis'],
    ['master', 'dominus domini domino dominum domino domini dominorum dominis dominos dominis'],
    ['war', 'bellum belli bello bellum bello bella bellorum bellis bella bellis'],
    ['king', 'rex regis regi regem rege reges regum regibus reges regibus']
  ];
  const CASES = ['nominative', 'genitive', 'dative', 'accusative', 'ablative'], NUMS = ['singular', 'plural'];
  const decline = el => quiz(el, {
    items: NOUNS.flatMap((n, a) => CASES.concat(CASES).map((c, k) => [a, k])).filter(([a, k]) => k > 0), n: 6, lang: 'la',
    round: ([a, k]) => { const f = NOUNS[a][1].split(' '), all = [...new Set(f)]; return { q: `<strong lang="la">${f[0]}</strong><span>${esc(NOUNS[a][0])}</span><em>${esc(fmt('%1 %2', CASES[k % 5], NUMS[k < 5 ? 0 : 1]))}</em>`, ok: f[k], opts: shuffle([f[k]].concat(shuffle(all.filter(x => x !== f[k])).slice(0, 3))), why: fmt('%1 %2: %3', CASES[k % 5], NUMS[k < 5 ? 0 : 1], f[k]) }; }
  });

  /* ---------- Λατινικά 2: Λατινικά που μιλάς ήδη ---------- */
  const PHR = [['a priori', 'before the fact, from what comes first'], ['curriculum vitae', 'a résumé, literally the course of a life'], ['et cetera', 'and the rest'], ['status quo', 'the situation as it stands now'], ['vice versa', 'and the other way round'], ['de facto', 'in practice, whatever the law says'], ['ad hoc', 'for this specific purpose'], ['per capita', 'per head'], ['alter ego', 'my other self'], ['in vitro', 'in the laboratory, literally in glass'], ['post scriptum', 'postscript'], ['carpe diem', 'seize the day'], ['mea culpa', 'my own fault'], ['persona non grata', 'an unwelcome person'], ['sine qua non', 'an indispensable condition'], ['veni, vidi, vici', 'I came, I saw, I conquered']];
  const phrases = el => quiz(el, { items: PHR, n: 6, cls: ' gopts--col', round: p => ({ q: `<strong lang="la">${p[0]}</strong>`, ok: p[1], opts: shuffle([p[1]].concat(shuffle(PHR.filter(x => x !== p)).slice(0, 2).map(x => x[1]))), why: `${p[0]} = ${p[1]}.` }) });

  

  const GAMES = {
    graph: ['math', 'Functions', 'Catch the function', 'The gold curve is the target. Move a and b until yours lands exactly on top of it.', graph],
    target: ['math', 'Arithmetic and strategy', 'Make the number', 'Four numbers, four operations, one target. Combine them until you reach it.', target],
    circuit: ['physics', 'Electricity', 'Close the circuit', 'The bulb needs a specific current. Choose which resistors go in series so that it lights up properly.', circuit],
    balance: ['chem', 'Stoichiometry', 'Balance the reaction', 'Raise and lower the coefficients until the atoms match on both sides.', balance],
    ph: ['chem', 'Acids and bases', 'Acid or base?', 'Five everyday things. Where does each one fall on the pH scale?', ph],
    dna: ['bio', 'Genetics', 'From DNA to protein', 'Transcribe the DNA into mRNA and then translate it into amino acids, as the ribosome does.', dna],
    cell: ['bio', 'The cell', 'A trip inside the cell', 'You read what a structure does and tap it on the cell.', cell],
    order: ['hist', 'Timeline', 'Put them in order', 'Five events, shuffled. Put them from the oldest to the most recent.', order],
    who: ['hist', 'People', 'Who am I?', 'The clues come one at a time. The sooner you find me, the more points you get.', who],
    decline: ['latin', 'Grammar', 'Decline it', 'You get a noun and are asked for a case and number. Pick the right form.', decline],
    phrases: ['latin', 'Vocabulary', 'Latin you already speak', 'Phrases you hear in the news and read in books. What do they really mean?', phrases]
  };
  

  const VARIANT = { math: 'math', physics: 'physics', chem: 'chem', bio: 'bio', greek: 'greek', hist: 'book', latin: 'greek' };
  function mount(el) {
    const g = GAMES[el.dataset.game]; if (!g || el.classList.contains('is-mounted')) return; el.classList.add('is-mounted', 'game--' + g[0]);
    el.innerHTML = `<div class="game__head"><p class="eyebrow">${esc(g[1])}</p><h2>${esc(g[2])}</h2><p class="sub">${esc(g[3])}</p></div><div class="game__body"></div><p class="game__fb" aria-live="polite"></p>`;
    g[4](el);
  }
  window.KMGames = {
    init(o) {
      const boxes = $$('.gbox'), sets = $$('.gset');
      const open = (id, scroll) => {
        const set = sets.find(s => s.dataset.g === id); if (!set) return;
        sets.forEach(s => { s.hidden = s !== set; }); boxes.forEach(b => { const on = b.dataset.g === id; b.classList.toggle('is-on', on); b.setAttribute('aria-expanded', String(on)); });
        $$('.game[data-game]', set).forEach(mount); if (o.mascot) o.mascot(VARIANT[id] || 'book'); if (o.reveal) o.reveal(set);
        if (scroll) set.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      };
      boxes.forEach(b => b.addEventListener('click', () => open(b.dataset.g, true)));
      return { open };
    }
  };
})();
