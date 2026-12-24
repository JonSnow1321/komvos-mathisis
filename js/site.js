/* Κόμβος Μάθησης · συμπεριφορά σελίδας (χωρίς βιβλιοθήκες). Το περιεχόμενο είναι στο js/data.js */
(function () {
  'use strict';
  const D = window.KM, B = D.brand;
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const sampleTag = (yes, txt = 'ενδεικτικό') => yes ? `<span class="tag-sample" title="Συμπληρώνεται από το φροντιστήριο">${txt}</span>` : '';
  const DAYS = ['Κυριακή', 'Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο'];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Μασκότ «ο Κόμβος»: πλάσμα από κόμβους και γράμματα, με παραλλαγή ανά μάθημα ---------- */
  function mascot(variant = 'book', mood = '') {
    const props = {
      book: '<path d="M30 112c10-6 20-6 30-1 10-5 20-5 30 1v8c-10-5-20-5-30 0-10-5-20-5-30 0z" fill="#fff" stroke="#1e7fc2" stroke-width="2.5"/><text x="60" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#e0a63a" font-family="Comfortaa">α β γ</text>',
      math: '<path d="M88 30l10 22H78z" fill="none" stroke="#5b3d99" stroke-width="3" stroke-linejoin="round"/><text x="22" y="40" font-size="20" font-weight="700" fill="#5b3d99" font-family="Comfortaa">π</text><text x="90" y="100" font-size="16" font-weight="700" fill="#e0a63a" font-family="Comfortaa">√2</text>',
      physics: '<ellipse cx="60" cy="72" rx="52" ry="18" fill="none" stroke="#1e7fc2" stroke-width="2" transform="rotate(-20 60 72)" class="mascot__orbit"/><circle cx="106" cy="55" r="4" fill="#e0a63a" class="mascot__sat"/>',
      chem: '<path d="M92 56v14l12 22a4 4 0 0 1-4 6H84a4 4 0 0 1-4-6l12-22V56z" fill="#fff" stroke="#2a9d8f" stroke-width="2.5" stroke-linejoin="round"/><path d="M84 82h20" stroke="#2a9d8f" stroke-width="2"/><rect x="84" y="82" width="20" height="12" rx="2" fill="#2a9d8f" opacity=".5"/><circle cx="90" cy="78" r="2" fill="#2a9d8f"/><circle cx="98" cy="74" r="1.5" fill="#2a9d8f"/>',
      bio: '<path d="M86 44c14 8 14 20 0 28s-14 20 0 28M106 44c-14 8-14 20 0 28s14 20 0 28" fill="none" stroke="#e76f51" stroke-width="2.5"/><path d="M89 58h14M89 86h14M93 72h6" stroke="#e76f51" stroke-width="2"/>',
      greek: '<path d="M28 60c-6-12-2-26 10-30M92 60c6-12 2-26-10-30" fill="none" stroke="#e0a63a" stroke-width="3" stroke-linecap="round"/><path d="M30 50l-5-6M34 42l-6-4M38 36l-6-3M90 50l5-6M86 42l6-4M82 36l6-3" stroke="#e0a63a" stroke-width="2.5" stroke-linecap="round"/>'
    };
    return `<svg class="mascot mascot--${variant} ${mood}" viewBox="0 0 120 124" aria-hidden="true">
      <g class="mascot__ant"><path d="M60 40V22M48 42l-8-14M72 42l8-14" stroke="#17233a" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="18" r="6" fill="#1e7fc2"/><circle cx="40" cy="25" r="5" fill="#e0a63a"/><circle cx="80" cy="25" r="5" fill="#2a9d8f"/></g>
      <g class="mascot__body"><circle cx="60" cy="74" r="34" fill="#5b3d99"/><circle cx="60" cy="74" r="34" fill="url(#mascotShine)"/>
        <g class="mascot__eyes"><circle cx="49" cy="68" r="7" fill="#fff"/><circle cx="71" cy="68" r="7" fill="#fff"/><circle cx="51" cy="69" r="3.2" fill="#17233a"/><circle cx="73" cy="69" r="3.2" fill="#17233a"/></g>
        <path class="mascot__mouth" d="M50 84q10 8 20 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="42" cy="80" r="3" fill="#e76f51" opacity=".5"/><circle cx="78" cy="80" r="3" fill="#e76f51" opacity=".5"/></g>
      ${props[variant] || ''}
      <defs><radialGradient id="mascotShine" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>`;
  }

  /* ---------- Θέμα ---------- */
  const root = document.documentElement;
  try { const t = localStorage.getItem('km-theme'); if (t) root.dataset.theme = t; } catch (e) {}
  const isDark = () => root.dataset.theme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#themeBtn').addEventListener('click', () => { root.dataset.theme = isDark() ? 'light' : 'dark'; try { localStorage.setItem('km-theme', root.dataset.theme); } catch (e) {} });

  /* ---------- Αλλαγή γλώσσας: κρατά την ίδια σελίδα (ίδιο #) ---------- */
  document.addEventListener('click', e => { const a = e.target.closest('a[data-lang]'); if (a) a.href = a.getAttribute('href').split('#')[0] + location.hash; });

  /* ---------- Μενού κινητού ---------- */
  const burger = $('#burger'), mnav = $('#mobileNav');
  burger.addEventListener('click', () => { const open = burger.getAttribute('aria-expanded') === 'true'; burger.setAttribute('aria-expanded', String(!open)); mnav.hidden = open; });
  mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.hidden = true; burger.setAttribute('aria-expanded', 'false'); } });

  /* ---------- Δρομολόγηση με hash ---------- */
  const VIEWS = {}; $$('.view').forEach(v => VIEWS[v.dataset.view] = v);
  const PAGES = ['epityxies', 'omada', 'xoroi', 'nea', 'paixnidia', 'goneis'];
  const lazy = {};
  const navLinks = $$('.nav a');
  function route() {
    const h = (location.hash || '#home').slice(1);
    let view = 'home';
    if (D.classes[h] && !D.classes[h].virtual) { view = 'class'; renderClass(h); }
    else if (PAGES.includes(h)) view = h;
    for (const k in VIEWS) VIEWS[k].hidden = k !== view;
    document.body.dataset.view = view;
    if (lazy[view]) { lazy[view](); delete lazy[view]; }
    if (view !== 'home') scrollTo({ top: 0, behavior: 'instant' });
    else if (h !== 'home') { const el = document.getElementById(h); if (el) setTimeout(() => el.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' }), 30); }
    else scrollTo({ top: 0, behavior: 'instant' });
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + view));
    setTimeout(sweep, 60); setTimeout(sweep, 500);
  }
  addEventListener('hashchange', route);

  /* ---------- Μπάρα προόδου ---------- */
  const bar = $('#progressBar');
  function onScroll() {
    const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1) * 100).toFixed(2) + '%';
    if (document.body.dataset.view !== 'home') return;
    let cur = null; for (const s of $$('.view[data-view="home"] section[id]')) if (s.getBoundingClientRect().top <= 140) cur = s.id;
    navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + cur));
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Εμφανίσεις με κύλιση ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: .06 });
  function watchReveals(scope = document) { $$('.reveal:not(.is-in)', scope).forEach((el, i) => { el.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(el); }); sweep(); }
  function sweep() { $$('.reveal:not(.is-in)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0 && (r.width || r.height)) el.classList.add('is-in'); }); }
  addEventListener('scroll', sweep, { passive: true });

  /* ---------- Μετρητές ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, dec = +(el.dataset.dec || 0), t0 = performance.now(), dur = reduce ? 1 : 1400;
    const fmt = n => n.toLocaleString('el-GR', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false });
    (function tick(now) { const k = Math.min(1, (now - t0) / dur), ease = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * ease); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(to); })(t0);
  }), { threshold: .6 });
  $$('.count').forEach(el => cio.observe(el));

  /* ---------- Hero: γράμματα που πετούν από το βιβλίο ---------- */
  const cv = $('#letters'), ctx = cv.getContext('2d');
  const GLYPHS = 'αβγδεζηθικλμνξοπρστυφχψωΣΩΔΘΛΠΦ123456789∑π√∞≈ΑΒΓ+=÷×';
  const COLORS = ['#1e7fc2', '#5b3d99', '#e0a63a', '#2a9d8f', '#e76f51', '#3bb0d8'];
  let parts = [], W = 0, CH = 0, origin = { x: 0, y: 0 }, mouse = { x: -1e4, y: -1e4 }, raf;
  function sizeCv() {
    const r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; CH = r.height; cv.width = W * dpr; cv.height = CH * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const br = $('.hero__book').getBoundingClientRect(); origin = { x: br.left - r.left + br.width / 2, y: br.top - r.top + br.height * .35 };
    const n = Math.round(Math.min(90, W / 12)); parts = Array.from({ length: n }, () => spawn(true));
  }
  function spawn(anywhere) {
    const life = 7000 + Math.random() * 6000;
    return { ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], c: COLORS[Math.floor(Math.random() * COLORS.length)],
      x: anywhere ? Math.random() * W : origin.x + (Math.random() - .5) * 40, y: anywhere ? Math.random() * CH : origin.y,
      vx: (Math.random() - .5) * .35, vy: -(.25 + Math.random() * .45), s: 11 + Math.random() * 16, r: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .004, t: anywhere ? Math.random() * life : 0, life };
  }
  function drawLetters() {
    cancelAnimationFrame(raf); const dark = isDark();
    (function frame() {
      ctx.clearRect(0, 0, W, CH);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!reduce) { p.t += 16; p.x += p.vx; p.y += p.vy; p.r += p.vr; const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy); if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; } }
        if (p.t > p.life || p.y < -40) { parts[i] = spawn(false); continue; }
        const k = p.t / p.life, a = (k < .1 ? k / .1 : k > .7 ? (1 - k) / .3 : 1) * (dark ? .55 : .5);
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.font = `700 ${p.s}px Comfortaa, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(p.ch, 0, 0); ctx.restore();
      }
      if (!reduce && document.body.dataset.view === 'home') raf = requestAnimationFrame(frame);
    })();
  }
  const heroEl = $('.hero');
  heroEl.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  heroEl.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  addEventListener('resize', () => { if (document.body.dataset.view === 'home') { sizeCv(); drawLetters(); } });
  new MutationObserver(() => { if (document.body.dataset.view === 'home') drawLetters(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('hashchange', () => { if (document.body.dataset.view === 'home') { sizeCv(); drawLetters(); } });

  /* ---------- Γράφημα τάξεων: οι δρόμοι του Κόμβου (SVG, ελατήρια, σύρσιμο) ---------- */
  const COL = { teal: '#2a9d8f', blue: '#1e7fc2', violet: '#5b3d99', gold: '#e0a63a', orange: '#e76f51' };
  const POS = { protypa: [.78, .2], gymnasio: [.16, .3], lykeio: [.5, .5], 'g-lykeiou': [.18, .76], sxoli: [.8, .8] };
  const svg = $('#graphSvg'), NS = 'http://www.w3.org/2000/svg', VW = 600, VH = 440, R = 34;
  const gstate = {}; let dragging = null;
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const gE = mk('g', {}), gD = mk('g', {}), gN = mk('g', {}); svg.append(gE, gD, gN);
  const edgeEls = D.graphEdges.map(([a, b]) => { const l = mk('line', { class: 'gedge' }), d = mk('line', { class: 'gedge-dash' }); gE.append(l); gD.append(d); return { a, b, l, d }; });
  for (const id in POS) {
    const n = D.classes[id]; gstate[id] = { x: POS[id][0] * VW, y: POS[id][1] * VH, hx: POS[id][0] * VW, hy: POS[id][1] * VH, vx: 0, vy: 0 };
    const g = mk('g', { class: 'gnode', tabindex: 0, role: 'button', 'aria-label': n.title, 'data-id': id });
    g.append(mk('circle', { class: 'halo', r: R, stroke: COL[n.color] }), mk('circle', { class: 'orbit', r: R + 9, stroke: COL[n.color] }), mk('circle', { class: 'ring', r: R, stroke: COL[n.color] }));
    g.append(mk('use', { href: '#i-' + n.icon, width: 36, height: 36, x: -18, y: -18, class: 'gico' }));
    const t = mk('text', { y: R + 24 }); t.textContent = n.label; g.append(t); gN.append(g);
    g.addEventListener('pointerdown', e => { dragging = id; g.setPointerCapture(e.pointerId); $('#graphHint').classList.add('is-gone'); });
    g.addEventListener('pointermove', e => { if (dragging !== id) return; const p = svgPoint(e); gstate[id].x = Math.max(R, Math.min(VW - R, p.x)); gstate[id].y = Math.max(R, Math.min(VH - R - 20, p.y)); gstate[id].vx = gstate[id].vy = 0; });
    g.addEventListener('pointerup', () => { if (dragging === id) { dragging = null; selectNode(id); } });
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectNode(id); } });
  }
  function svgPoint(e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  function selectNode(id) {
    const n = D.classes[id];
    $$('.gnode', svg).forEach(g => g.classList.toggle('is-active', g.dataset.id === id));
    edgeEls.forEach(ed => { const lit = ed.a === id || ed.b === id; ed.l.classList.toggle('is-lit', lit); ed.d.classList.toggle('is-lit', lit); });
    const panel = $('#graphPanel'); panel.classList.remove('fade-swap'); void panel.offsetWidth; panel.classList.add('fade-swap');
    panel.innerHTML = `<svg class="icon icon--${n.color} icon--xl"><use href="#i-${n.icon}"/></svg><p class="graph__kicker">${esc(n.kicker)}</p><h3>${esc(n.title)}</h3><p>${esc(n.intro)}</p>
      ${n.subjects ? `<ul class="graph__list">${n.subjects.slice(0, 3).map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      ${n.tracks ? `<p class="graph__when">${ic('book')} Θεωρητική, Θετική, Υγείας, Οικονομίας</p>` : ''}
      ${n.when ? `<p class="graph__when">${ic('clock')} ${esc(n.when)}</p>` : ''}
      <p class="graph__links-label">Συνδέεται με</p><div class="chips">${n.links.map(l => `<button type="button" class="chip" data-go="${l}">${esc(D.classes[l].label)}</button>`).join('')}</div>
      ${n.virtual ? `<a class="btn btn--light" href="#epityxies">Δείτε τις επιτυχίες ${ic('arrow')}</a>` : `<a class="btn btn--light" href="#${id}">Η σελίδα της τάξης ${ic('arrow')}</a>`}`;
  }
  $('#graphPanel').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) selectNode(b.dataset.go); });
  (function physics() {
    for (const id in gstate) { const s = gstate[id]; if (dragging === id) continue; s.vx += (s.hx - s.x) * .035; s.vy += (s.hy - s.y) * .035; s.vx *= .82; s.vy *= .82; s.x += s.vx; s.y += s.vy; }
    const ids = Object.keys(gstate);
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = gstate[ids[i]], b = gstate[ids[j]], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, min = R * 2.6; if (d < min) { const f = (min - d) / d * .5; if (dragging !== ids[i]) { a.x -= dx * f; a.y -= dy * f; } if (dragging !== ids[j]) { b.x += dx * f; b.y += dy * f; } } }
    edgeEls.forEach(ed => { const a = gstate[ed.a], b = gstate[ed.b]; for (const l of [ed.l, ed.d]) { l.setAttribute('x1', a.x); l.setAttribute('y1', a.y); l.setAttribute('x2', b.x); l.setAttribute('y2', b.y); } });
    $$('.gnode', svg).forEach(g => { const s = gstate[g.dataset.id]; g.setAttribute('transform', `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`); });
    if (document.body.dataset.view === 'home') requestAnimationFrame(physics); else setTimeout(physics, 400);
  })();
  selectNode('lykeio');

  /* ---------- Κουίζ 60 δευτερολέπτων ---------- */
  const QZ = { qs: [], i: 0, score: 0, bySub: {}, t: 60, timer: null };
  const VAR = { math: 'math', physics: 'physics', chem: 'chem', bio: 'bio', greek: 'greek', hist: 'book', latin: 'greek' };
  $('#quizMascot').innerHTML = mascot('book');
  $('#quizSubjects').innerHTML = Object.entries(D.subjects).map(([k, [name, c]]) => `<span class="chip chip--light chip--${c}">${esc(name)}</span>`).join('');
  $('#quizGo').addEventListener('click', startQuiz);
  function startQuiz() {
    const bySub = {}; D.quiz.forEach(q => (bySub[q.s] = bySub[q.s] || []).push(q));
    let picked = []; Object.values(bySub).forEach(arr => picked.push(...shuffle(arr).slice(0, 2)));
    QZ.qs = shuffle(picked).slice(0, 8); QZ.i = 0; QZ.score = 0; QZ.bySub = {}; QZ.t = 60;
    $('#quizStart').hidden = true; $('#quizEnd').hidden = true; $('#quizRun').hidden = false;
    clearInterval(QZ.timer); QZ.timer = setInterval(() => { QZ.t--; $('#quizTimer').textContent = QZ.t; $('#quizFill').style.width = (QZ.t / 60 * 100) + '%'; $('#quizTimer').classList.toggle('is-low', QZ.t <= 10); if (QZ.t <= 0) endQuiz(); }, 1000);
    $('#quizTimer').textContent = 60; $('#quizFill').style.width = '100%';
    showQ();
  }
  function showQ() {
    const q = QZ.qs[QZ.i], [name, c] = D.subjects[q.s];
    $('#quizSubj').textContent = name; $('#quizSubj').className = 'quiz__subj chip chip--' + c;
    $('#quizQ').textContent = q.q; $('#quizN').textContent = `Ερώτηση ${QZ.i + 1} από ${QZ.qs.length}`;
    $('#quizA').innerHTML = q.a.map((a, i) => `<button type="button" data-i="${i}">${esc(a)}</button>`).join('');
    $('#quizMascot').innerHTML = mascot(VAR[q.s]);
  }
  $('#quizA').addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b || $('#quizA').classList.contains('is-locked')) return;
    const q = QZ.qs[QZ.i], ok = +b.dataset.i === q.c; $('#quizA').classList.add('is-locked');
    $$('#quizA button').forEach((x, i) => x.classList.toggle('is-right', i === q.c)); if (!ok) b.classList.add('is-wrong');
    QZ.bySub[q.s] = QZ.bySub[q.s] || [0, 0]; QZ.bySub[q.s][1]++; if (ok) { QZ.score++; QZ.bySub[q.s][0]++; }
    $('.mascot', $('#quizMascot')).classList.add(ok ? 'is-happy' : 'is-sad');
    setTimeout(() => { $('#quizA').classList.remove('is-locked'); QZ.i++; if (QZ.i >= QZ.qs.length) endQuiz(); else showQ(); }, 900);
  });
  function endQuiz() {
    clearInterval(QZ.timer); $('#quizRun').hidden = true; const end = $('#quizEnd'); end.hidden = false;
    const n = QZ.qs.length, s = QZ.score, pct = s / n;
    const verdict = pct >= .85 ? ['Άριστα!', 'Με τέτοια ετοιμότητα, τα Πρότυπα και οι Πανελλαδικές είναι θέμα μεθόδου. Έλα να τη χτίσουμε.'] : pct >= .6 ? ['Πολύ καλά.', 'Τα βασικά είναι εκεί. Με ένα διαγνωστικό τεστ βλέπουμε πού χάθηκαν οι υπόλοιπες.'] : pct >= .35 ? ['Καλή αρχή.', 'Ακριβώς γι’ αυτά τα κενά υπάρχουν τα γκρουπ των 4 και το μάθημα των 60 λεπτών. Κλείσε ένα ραντεβού γνωριμίας.'] : ['Μην αγχώνεσαι.', 'Οι ερωτήσεις ήταν από επτά μαθήματα. Στην τάξη τα παίρνουμε ένα ένα.'];
    const best = Object.entries(QZ.bySub).filter(x => x[1][0]).sort((a, b) => b[1][0] / b[1][1] - a[1][0] / a[1][1])[0];
    $('#quizMascot').innerHTML = mascot(pct >= .6 ? 'greek' : 'book', pct >= .6 ? 'is-happy' : '');
    end.innerHTML = `<p class="eyebrow">Αποτέλεσμα</p><strong class="quiz__score">${s}<small>/${n}</small></strong><h3>${verdict[0]}</h3><p>${verdict[1]}</p>
      <div class="quiz__subs">${Object.entries(QZ.bySub).map(([k, [r, t]]) => `<span class="chip chip--light chip--${D.subjects[k][1]}">${esc(D.subjects[k][0])} ${r}/${t}</span>`).join('')}</div>
      ${best ? `<p class="note">Δυνατό σημείο: ${esc(D.subjects[best[0]][0])}.</p>` : ''}
      <div class="quiz__cta"><a class="btn btn--primary" href="#epikoinonia">Ραντεβού γνωριμίας ${ic('arrow')}</a><button type="button" class="btn btn--ghost" id="quizAgain">Ξανά, άλλες ερωτήσεις</button><a class="btn btn--ghost" href="#paixnidia">Τα παιχνίδια</a></div>`;
    $('#quizAgain').addEventListener('click', startQuiz);
  }

  /* ---------- Κριτικές ---------- */
  $('#reviews').innerHTML = D.reviews.map(r => `<article class="review"><div class="stars">★★★★★</div><p>${esc(r.text)}</p><footer><span class="avatar avatar--${r.color}">${esc(r.who.split(' ').map(w => w[0]).join(''))}</span><div><strong>${esc(r.who)}</strong><small>Google · ${esc(r.when)}</small></div></footer></article>`).join('') +
    `<article class="review review--more"><h3>Διαβάστε και τις 60</h3><p>Όλες οι κριτικές είναι δημόσιες στο Google.</p><a class="btn btn--light" href="${B.map}" target="_blank" rel="noopener">Άνοιγμα στο Google ↗</a></article>`;
  const rv = $('#reviews'), step = () => rv.firstElementChild.getBoundingClientRect().width + 19;
  $('#revPrev').addEventListener('click', () => rv.scrollBy({ left: -step(), behavior: 'smooth' }));
  $('#revNext').addEventListener('click', () => rv.scrollBy({ left: step(), behavior: 'smooth' }));
  rv.addEventListener('keydown', e => { if (e.key === 'ArrowRight') rv.scrollBy({ left: step(), behavior: 'smooth' }); if (e.key === 'ArrowLeft') rv.scrollBy({ left: -step(), behavior: 'smooth' }); });

  /* ---------- Ωράριο ---------- */
  const H = D.hours;
  $('#hoursList').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<div data-day="${d}"><dt>${DAYS[d]}</dt><dd>${H[d] ? fmtH(H[d][0]) + '–' + fmtH(H[d][1]) : 'Κλειστά'}</dd></div>`).join('');
  function fmtH(x) { const h = Math.floor(x), m = Math.round((x - h) * 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
  function hoursStatus() {
    const now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60, today = H[d];
    $$('#hoursList div').forEach(el => el.classList.toggle('is-today', +el.dataset.day === d));
    let open = false, msg;
    if (today && h >= today[0] && h < today[1]) { open = true; msg = 'Ανοιχτά τώρα · ως ' + fmtH(today[1]); }
    else if (today && h < today[0]) msg = 'Κλειστά · ανοίγουμε στις ' + fmtH(today[0]);
    else { let n = (d + 1) % 7, k = 1; while (!H[n]) { n = (n + 1) % 7; k++; } msg = 'Κλειστά · ανοίγουμε ' + (k === 1 ? 'αύριο' : DAYS[n]) + ' ' + fmtH(H[n][0]); }
    const s = $('#hoursStatus'); s.textContent = msg; s.classList.toggle('is-closed', !open);
    $('#openBadge').classList.toggle('is-closed', !open); $('#openText').textContent = open ? 'Ανοιχτά τώρα' : msg;
  }
  hoursStatus(); setInterval(hoursStatus, 60000);

  /* ---------- Φόρμα: ραντεβού ή κλήση ---------- */
  $('#contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#fName'), phone = $('#fPhone'); let ok = true;
    for (const f of [name, phone]) { const bad = !f.value.trim(); f.classList.toggle('is-bad', bad); if (bad) ok = false; }
    if (!ok) { (name.value.trim() ? phone : name).focus(); return; }
    const kind = $('input[name=kind]:checked').value === 'trial' ? 'ένα ραντεβού γνωριμίας' : 'να με καλέσετε για το φροντιστήριο';
    const trk = $('#fTrackField').hidden ? null : $('input[name=track]:checked');
    const text = `Καλησπέρα, θα ήθελα ${kind}.\nΤάξη: ${$('input[name=cls]:checked').value}${trk ? '\nΚατεύθυνση: ' + trk.value : ''}\nΠότε βολεύει: ${$('#fWhen').value}\nΓονέας: ${name.value.trim()}\nΤηλέφωνο: ${phone.value.trim()}${$('#fMsg').value.trim() ? '\nΤι χρειάζεται: ' + $('#fMsg').value.trim() : ''}`;
    const done = $('#formDone'); done.hidden = false;
    done.innerHTML = `<strong>Το αίτημά σας είναι έτοιμο.</strong><pre>${esc(text)}</pre><div class="form__done-actions"><a class="btn btn--primary" href="${B.viber}" data-viber>${ic('viber')}Αποστολή στο Viber</a><a class="btn btn--ghost" href="https://wa.me/${B.wa}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a><button class="btn btn--ghost" type="button" data-copy>Αντιγραφή</button></div><p class="form__note" id="viberNote">Το Viber ανοίγει στη συνομιλία με το φροντιστήριο και το μήνυμα έχει ήδη αντιγραφεί: κάντε επικόλληση και αποστολή.</p>`;
    done.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  const syncTrack = () => { $('#fTrackField').hidden = !/Λυκ/.test($('input[name=cls]:checked').value); };
  $('#fCls').addEventListener('change', syncTrack); syncTrack();
  document.addEventListener('click', e => { const v = e.target.closest('[data-viber]'); if (!v) return; const t = v.closest('.form__done').querySelector('pre').textContent; try { navigator.clipboard.writeText(t); } catch (err) {} });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return; const t = b.closest('.form__done').querySelector('pre').textContent;
    try { await navigator.clipboard.writeText(t); b.textContent = 'Αντιγράφηκε ✓'; } catch (err) { b.textContent = 'Επιλέξτε το κείμενο'; } setTimeout(() => b.textContent = 'Αντιγραφή', 2500);
  });

  /* ---------- Αρχαίο της ημέρας (υποσέλιδο) ---------- */
  (function wordOfDay() {
    const now = new Date(), doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5), [w, t] = D.words[doy % D.words.length];
    $('#wordOfDay').innerHTML = `<h4>Το αρχαίο της ημέρας</h4><p class="word__w">${esc(w)}</p><p class="word__t">${esc(t)}</p>`;
  })();

  /* ---------- Σελίδα επιτυχιών (θέμα: Μαθηματικά) ---------- */
  lazy.epityxies = () => {
    const S = D.successes; $('#successNote').innerHTML = esc(S.note) + ' ' + sampleTag(S.sample, 'ενδεικτικά στοιχεία, συμπληρώνονται από το φροντιστήριο');
    const ys = S.years.slice().reverse(), pts = ys.map((y, i) => [60 + i * (480 / Math.max(1, ys.length - 1)), 150 - y.pct * 1.2]);
    $('#successCurve').innerHTML = `<svg viewBox="0 0 600 190" role="img" aria-label="Ποσοστό επιτυχίας ανά χρονιά"><text x="300" y="22" class="fx" text-anchor="middle">f(x) = επιτυχία</text>${[60, 80, 100].map(v => `<line x1="40" x2="580" y1="${150 - v * 1.2}" y2="${150 - v * 1.2}" class="grid"/><text x="34" y="${154 - v * 1.2}" class="ax">${v}%</text>`).join('')}<polyline class="line" points="${pts.map(p => p.join(',')).join(' ')}"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" class="pt"/><text x="${p[0]}" y="${p[1] - 16}" class="val">${ys[i].pct}%</text><text x="${p[0]}" y="178" class="ax ax--x">${ys[i].year}</text>`).join('')}</svg>`;
    $('#successGrid').innerHTML = S.years.map(y => `<article class="suc reveal"><p class="suc__year">Πανελλαδικές ${y.year}</p>
        <div class="ring" style="--p:${y.pct}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="ring__val" cx="60" cy="60" r="52" pathLength="100"/></svg><strong><span class="count" data-to="${y.pct}">0</span>%</strong></div>
        <p class="suc__txt">των ${y.students} μαθητών μας σε σχολή της πρώτης τριάδας</p><p class="suc__schools">${y.schools.map(s => `<span>${esc(s)}</span>`).join('')}</p></article>`).join('') +
      `<article class="suc suc--protypa reveal"><p class="suc__year">Πρότυπα ${S.protypa.year}</p><strong class="suc__big">${S.protypa.admitted}<small>/${S.protypa.sat}</small></strong><p class="suc__txt">μαθητές πέρασαν σε Πρότυπο Γυμνάσιο ή Λύκειο</p></article>
       <article class="suc suc--quote reveal"><p>«Στον Κόμβο Μάθησης μπαίνουν μαθητές και βγαίνουν φοιτητές!»</p><footer>Stella Z. · Google</footer></article>`;
    $$('#successGrid .count').forEach(el => cio.observe(el));
    $('#storiesGrid').innerHTML = D.alumni.map(a => `<article class="story reveal"><figure><img src="${a.photo}" alt="" loading="lazy"></figure>
      <div class="story__body"><h3>${esc(a.name)}</h3><div class="story__ba"><div><span>Πριν</span><p>${esc(a.from)}</p></div>${ic('arrow')}<div><span>Μετά</span><p>${esc(a.to)}</p></div></div>
      <blockquote>${esc(a.text)}<footer>${esc(a.source)}</footer></blockquote></div></article>`).join('');
    countdown($('#countdown')); watchReveals(VIEWS.epityxies);
  };
  function countdown(el) {
    const now = new Date(); let d = new Date(now.getFullYear(), D.panelladikes.month - 1, D.panelladikes.day); if (d < now) d.setFullYear(d.getFullYear() + 1);
    const days = Math.ceil((d - now) / 864e5);
    el.innerHTML = `<strong>${days}</strong><span>μέρες ως τις Πανελλαδικές ${d.getFullYear()}<small>${esc(D.panelladikes.note)}</small></span>`;
  }

  /* ---------- Σελίδα ομάδας (θέμα: Βιολογία) ---------- */
  const T = D.team;
  function teamCard(c) {
    const fs = (c.team || []).map(id => T.fields.find(f => f.id === id)).filter(Boolean);
    return `<article class="teacher teacher--compact reveal"><div class="teacher__head"><span class="avatar avatar--blue">${T.count}<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="12" cy="14" r="4"/><circle cx="68" cy="10" r="3"/><circle cx="70" cy="66" r="4"/><path d="M14 16 68 12M68 12l2 54"/></svg></span><div><h3>Πάνω από 10 έμπειροι καθηγητές</h3><p class="teacher__role">Ο καθένας με ${T.years}+ χρόνια στην τάξη</p></div></div>
      <p class="teacher__quote">Κάθε μάθημα το διδάσκει καθηγητής της ειδικότητας.</p>
      <dl class="teacher__facts">${fs.map(f => `<div><dt>${esc(f.name)}</dt><dd>${esc(f.subjects.join(', '))}</dd></div>`).join('')}<div><dt>Διδακτική ώρα</dt><dd>${T.lesson} ολόκληρα λεπτά</dd></div></dl></article>`;
  }
  lazy.omada = () => {
    $('#teamFacts').innerHTML = [[T.count, 'έμπειροι καθηγητές στην ομάδα', 'Κάθε μάθημα το διδάσκει καθηγητής της ειδικότητάς του.'], [T.years + '+', 'χρόνια εμπειρίας ο καθένας', 'Έχουν δει την ύλη, τα θέματα και τα λάθη πολλών γενιών μαθητών.'], [T.lesson + '΄', 'κάθε διδακτική ώρα', 'Ολόκληρη ώρα μάθημα: θεωρία, ασκήσεις και απορίες χωρίς βιασύνη.']]
      .map(([n, l, t]) => `<article class="teamfact reveal"><strong>${n}</strong><h3>${l}</h3><p>${t}</p></article>`).join('');
    $('#teamGrid').innerHTML = T.fields.map(f => `<article class="teamfield teamfield--${f.color} reveal"><svg class="icon icon--${f.color}"><use href="#i-${f.icon}"/></svg><h3>${esc(f.name)}</h3><p>${esc(f.text)}</p><div class="chips">${f.subjects.map(s => `<span class="chip chip--light chip--${f.color}">${esc(s)}</span>`).join('')}</div></article>`).join('');
    const dna = $('#dna'); let s = ''; const cols = ['#1e7fc2', '#5b3d99', '#e0a63a', '#2a9d8f'];
    for (let i = 0; i < 30; i++) { const x = 10 + i * 20, y1 = 60 + Math.sin(i * .55) * 40, y2 = 60 - Math.sin(i * .55) * 40; s += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${cols[i % 4]}" stroke-width="3" opacity=".35"/><circle cx="${x}" cy="${y1}" r="5" fill="${cols[i % 4]}"/><circle cx="${x}" cy="${y2}" r="5" fill="${cols[(i + 2) % 4]}"/>`; }
    dna.innerHTML = s; watchReveals(VIEWS.omada);
  };

  /* ---------- Χώροι, Νέα ---------- */
  lazy.xoroi = () => { $('#instaGrid').innerHTML = D.instagram.map(p => `<a class="ig reveal" href="${p.url}" target="_blank" rel="noopener"><img src="${p.img}" alt="${esc(p.cap)}" loading="lazy"><span>${ic('insta')}${esc(p.cap)}</span></a>`).join(''); watchReveals(VIEWS.xoroi); };
  lazy.nea = () => { $('#newsGrid').innerHTML = Object.entries(D.posts).map(([id, p]) => `<article class="news__item ${p.kind === 'article' ? 'news__item--art news__item--' + p.color : ''} reveal"><time>${esc(p.date)}</time><h3>${esc(p.title)}</h3><p>${esc(p.teaser)}</p><button type="button" class="link" data-post="${id}">Διαβάστε ${ic('arrow')}</button></article>`).join(''); watchReveals(VIEWS.nea); };

  /* ---------- Παιχνίδια ---------- */
  lazy.paixnidia = () => {
    $('#gamesMascot').innerHTML = mascot('physics');
    /*el-only*/
    /* Η ρίζα της λέξης (Θεωρητική) */
    const rz = $('#rizes'); rz.innerHTML = D.words.map(([w], i) => `<button type="button" class="chip" data-w="${i}">${esc(w)}</button>`).join('');
    rz.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; const [w, t] = D.words[+b.dataset.w]; $$('.chip', rz).forEach(x => x.classList.toggle('is-picked', x === b)); const say = $('#rizaSay'); say.classList.remove('fade-swap'); void say.offsetWidth; say.classList.add('fade-swap'); say.innerHTML = `<strong>${esc(w)}</strong><span>${esc(t)}</span>`; $('#gamesMascot').innerHTML = mascot('greek', 'is-happy'); });
    /*/el-only*/
    /* Περιοδικός πίνακας */
    const pt = $('#ptable'); const CATS = { 1: 'alk', 2: 'alke', 18: 'noble', 17: 'hal' };
    pt.innerHTML = D.elements.map(([sym, name, row, col, fact], i) => { const cat = sym === 'H' ? 'non' : CATS[col] || (col >= 3 && col <= 12 ? 'trans' : ['B', 'Si', 'Ge', 'As'].includes(sym) ? 'metal2' : ['Al', 'Ga'].includes(sym) ? 'post' : 'non'); return `<button type="button" class="el el--${cat}" style="grid-row:${row};grid-column:${col}" data-i="${i}" title="${esc(name)}"><small>${i + 1}</small><b>${sym}</b></button>`; }).join('') +
      `<div class="el el--gap" style="grid-row:1;grid-column:3/18"><span>Χρώματα: αλκάλια, αλκαλικές γαίες, στοιχεία μετάπτωσης, αμέταλλα, αλογόνα, ευγενή αέρια, ημιμέταλλα.</span></div>`;
    pt.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const [sym, name, , , fact] = D.elements[+b.dataset.i]; $$('.el', pt).forEach(x => x.classList.toggle('is-on', x === b)); const say = $('#ptSay'); say.classList.remove('fade-swap'); void say.offsetWidth; say.classList.add('fade-swap'); say.innerHTML = `<strong>${sym} · ${esc(name)}</strong><span>${esc(fact)}</span>`; $('#gamesMascot').innerHTML = mascot('chem', 'is-happy'); });

    /* Εργαστήρι βολής */
    const lc = $('#labCv'), lx = lc.getContext('2d'), G = 9.81, SCALE = 3.6, GROUND = 300; let target = 90 + Math.random() * 60, hits = 0, anim = null, trail = [];
    const ang = $('#labAng'), vel = $('#labV');
    const drawLab = (proj) => {
      const dark = isDark(); lx.clearRect(0, 0, 640, 340);
      lx.fillStyle = dark ? '#1b2540' : '#e3f0fa'; lx.fillRect(0, GROUND, 640, 40);
      lx.strokeStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(30,127,194,.12)'; lx.lineWidth = 1; for (let x = 0; x <= 640; x += 36) { lx.beginPath(); lx.moveTo(x, 0); lx.lineTo(x, GROUND); lx.stroke(); }
      lx.fillStyle = dark ? '#8aa0c4' : '#51607a'; lx.font = '12px Commissioner'; for (let m = 0; m <= 160; m += 20) lx.fillText(m + ' m', 20 + m * SCALE - 8, GROUND + 26);
      const tx = 20 + target * SCALE; lx.fillStyle = '#e76f51'; lx.beginPath(); lx.arc(tx, GROUND, 14, Math.PI, 0); lx.fill(); lx.fillStyle = '#fff'; lx.beginPath(); lx.arc(tx, GROUND, 7, Math.PI, 0); lx.fill();
      const a = ang.value * Math.PI / 180; lx.strokeStyle = '#5b3d99'; lx.lineWidth = 3; lx.beginPath(); lx.moveTo(20, GROUND); lx.lineTo(20 + Math.cos(a) * 40, GROUND - Math.sin(a) * 40); lx.stroke(); lx.fillStyle = '#5b3d99'; lx.beginPath(); lx.arc(20, GROUND, 9, 0, 7); lx.fill();
      lx.strokeStyle = 'rgba(224,166,58,.7)'; lx.lineWidth = 2; lx.setLineDash([4, 6]); lx.beginPath(); trail.forEach((p, i) => i ? lx.lineTo(p[0], p[1]) : lx.moveTo(p[0], p[1])); lx.stroke(); lx.setLineDash([]);
      if (proj) { lx.fillStyle = '#1e7fc2'; lx.beginPath(); lx.arc(proj[0], proj[1], 8, 0, 7); lx.fill(); }
    };
    const upd = () => { $('#labAngOut').textContent = ang.value + '°'; $('#labVOut').textContent = vel.value + ' m/s'; const a = ang.value * Math.PI / 180, R = vel.value ** 2 * Math.sin(2 * a) / G; $('#labHint').textContent = `Βεληνεκές R = v²·sin(2θ)/g = ${R.toFixed(1)} m. Μέγιστο ύψος ${(vel.value ** 2 * Math.sin(a) ** 2 / (2 * G)).toFixed(1)} m.`; if (!anim) drawLab(); };
    ang.addEventListener('input', upd); vel.addEventListener('input', upd); upd();
    $('#labFire').addEventListener('click', () => {
      if (anim) return; const a = ang.value * Math.PI / 180, v = +vel.value, t0 = performance.now(); trail = [];
      (function fly(now) { const t = (now - t0) / 1000 * 1.4, x = v * Math.cos(a) * t, y = v * Math.sin(a) * t - .5 * G * t * t; const px = 20 + x * SCALE, py = GROUND - y * SCALE; trail.push([px, py]); drawLab([px, py]);
        if (y >= 0 && px < 660) anim = requestAnimationFrame(fly); else { anim = null; const hit = Math.abs(x - target) < 5; if (hit) { hits++; $('#gamesMascot').innerHTML = mascot('physics', 'is-happy'); } else $('#gamesMascot').innerHTML = mascot('physics', 'is-sad'); $('#labScore').textContent = (hit ? 'Εύστοχη! ' : `Έπεσε στα ${x.toFixed(1)} m, στόχος ${target.toFixed(0)} m. `) + 'Εύστοχες: ' + hits; if (hit) target = 60 + Math.random() * 100; setTimeout(() => drawLab(), 400); } })(t0);
    });
    new MutationObserver(() => { if (!anim) drawLab(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    /* Μηχανή μορίων */
    const M = D.moria; let field = 'thetiki';
    function renderMoria() { $('#moriaSliders').innerHTML = M.subjectsByField[field].map((s, i) => `<label class="mslider"><span>${esc(s)}</span><output id="mo${i}">15</output><input type="range" min="0" max="20" step="0.5" value="15" data-i="${i}"></label>`).join(''); calcMoria(); }
    function calcMoria() { const vals = $$('#moriaSliders input').map(i => +i.value); vals.forEach((v, i) => $('#mo' + i).textContent = v.toLocaleString('el-GR')); const m = Math.round(vals.reduce((a, v) => a + v, 0) * 250); $('#moriaBig').textContent = m.toLocaleString('el-GR'); $('#moriaRing').style.setProperty('--p', m / 200); $('#moriaPct').textContent = Math.round(m / 200) + '%'; const band = M.bands.find(b => m >= b[0]); $('#moriaBand').textContent = band[1]; }
    $('#moriaField').addEventListener('change', e => { field = e.target.value; renderMoria(); });
    $('#moriaSliders').addEventListener('input', calcMoria); renderMoria();
    if (window.KMGames) window.KMGames.init({ mascot: v => { $('#gamesMascot').innerHTML = mascot(v, 'is-happy'); }, reveal: watchReveals });
    watchReveals(VIEWS.paixnidia);
  };

  /* ---------- Σελίδα τάξης ---------- */
  function renderClass(id) {
    const c = D.classes[id], v = { teal: 'bio', blue: 'physics', violet: 'math', gold: 'greek' }[c.color] || 'book';
    $('#classView').innerHTML = `
      <section class="cls-hero cls-hero--${c.color}"><div class="wrap cls-hero__grid">
        <div><a class="back" href="#taxeis">← Όλες οι τάξεις</a><p class="eyebrow">${esc(c.kicker)}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.intro)}</p>
          <div class="hero__cta"><a class="btn btn--primary btn--lg" href="#epikoinonia" data-cls="${id}">Ραντεβού γνωριμίας ${ic('arrow')}</a><a class="btn btn--ghost btn--lg" href="#paixe">Το κουίζ</a></div>
          <div class="cls-facts"><div><svg class="icon icon--${c.color}"><use href="#i-clock"/></svg><strong>${esc(c.hours.value)} ${sampleTag(c.hours.sample)}</strong><span>σε γκρουπ 1–4</span></div><div><svg class="icon icon--${c.color}"><use href="#i-check"/></svg><strong>Μάθημα ${D.team.lesson}΄</strong><span>ολόκληρη η διδακτική ώρα</span></div><div><svg class="icon icon--${c.color}"><use href="#i-calendar"/></svg><strong>Πότε</strong><span>${esc(c.when)}</span></div></div></div>
        <figure class="cls-hero__photo"><img src="${c.photo}" alt=""><div class="cls-hero__mascot">${mascot(v)}</div></figure></div></section>
      <section class="section"><div class="wrap cls-grid">
        <div><h2>Τι κάνουμε</h2><ul class="ticks">${c.subjects.map(s => `<li>${ic('check')}${esc(s)}</li>`).join('')}</ul>
          ${c.tracks ? `<h2>Κατευθύνσεις</h2><div class="tracks">${c.tracks.map(([n, s], i) => `<div class="track${i ? '' : ' track--first'}"><strong>${esc(n)}</strong><span>${esc(s)}</span></div>`).join('')}</div>` : ''}
          <h2>Η ύλη, βήμα βήμα</h2><ol class="syllabus">${c.syllabus.map(([k, v]) => `<li><strong>${esc(k)}</strong><p>${esc(v)}</p></li>`).join('')}</ol>
          <h2>Διαγωνίσματα</h2><p class="lead">${esc(c.tests)}</p></div>
        <aside class="cls-side"><h2>Η ομάδα της τάξης</h2>${teamCard(c)}<a class="link" href="#omada">Όλη η ομάδα ${ic('arrow')}</a></aside></div></section>
      <section class="section section--tint curve-top curve-bottom"><div class="wrap faq"><div><p class="eyebrow">Ρωτούν οι γονείς</p><h2>Για ${esc(c.label)}</h2></div><div class="acc">${c.faq.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${esc(q)}<span class="plus"></span></summary><div class="acc__body"><p>${esc(a)}</p></div></details>`).join('')}</div></div></section>
      <section class="section"><div class="wrap cls-next"><h2>Επόμενοι σταθμοί</h2><div class="chips">${c.links.map(l => D.classes[l].virtual ? `<a class="chip" href="#epityxies">${esc(D.classes[l].label)}</a>` : `<a class="chip" href="#${l}">${esc(D.classes[l].label)}</a>`).join('')}</div><a class="btn btn--primary btn--lg" href="#epikoinonia" data-cls="${id}">Κλείστε ραντεβού γνωριμίας για ${esc(c.label)} ${ic('arrow')}</a></div></section>`;
    watchReveals($('#classView'));
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-cls]'); if (!a) return; const r = $('#' + ({ gymnasio: 'c1', lykeio: 'c2', 'g-lykeiou': 'c3', protypa: 'c4' }[a.dataset.cls] || 'c1')); if (r) { r.checked = true; syncTrack(); } });

  /* ---------- Περιοχή γονέων και μαθητών: js/portal.js ---------- */
  const openPortal = () => window.KMPortal && window.KMPortal.open($('#portal'));
  lazy.goneis = openPortal;

  /* ---------- Modal ---------- */
  const modal = $('#modal'), mc = $('#modalContent'); let lastFocus;
  function openModal(html) { lastFocus = document.activeElement; mc.innerHTML = html; modal.hidden = false; document.body.style.overflow = 'hidden'; $('.modal__x').focus(); }
  function closeModal() { modal.hidden = true; document.body.style.overflow = ''; lastFocus?.focus?.(); }
  document.addEventListener('click', e => {
    const p = e.target.closest('[data-post]'); if (p) { const post = D.posts[p.dataset.post]; openModal(`<time>${esc(post.date)}</time><h3>${esc(post.title)}</h3>${post.body}`); return; }
    const g = e.target.closest('.gal'); if (g) openModal(`<img src="${g.dataset.full}" alt="${esc(g.querySelector('img').alt)}"><h3 style="margin-top:1rem;font-size:1.1rem">${esc(g.querySelector('span').textContent)}</h3>`);
  });
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ---------- Εκκίνηση ---------- */
  route(); watchReveals(); onScroll();
  requestAnimationFrame(() => { sizeCv(); drawLetters(); });
  if (document.fonts) document.fonts.ready.then(() => { if (document.body.dataset.view === 'home') { sizeCv(); drawLetters(); } });
})();
