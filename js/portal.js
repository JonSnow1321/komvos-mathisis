/* Κόμβος Μάθησης · Περιοχή γονέων και μαθητών.
   Με συμπληρωμένο το js/config.js μιλά με τη βάση (Supabase): οι κωδικοί και οι βαθμοί ελέγχονται εκεί, όχι στον browser.
   Με άδειο config τρέχει σε ΔΟΚΙΜΑΣΤΙΚΗ λειτουργία: πλασματικά στοιχεία, αποθηκευμένα μόνο σε αυτόν τον browser. */
(function () {
  'use strict';
  const CFG = window.KM_PORTAL || {};
  const LIVE = !!(CFG.url && CFG.anonKey);
  const MSG = window.KM_MSG || {}, tr = m => MSG[m] || m;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLS = ['Α΄ Γυμνασίου', 'Β΄ Γυμνασίου', 'Γ΄ Γυμνασίου', 'Α΄ Λυκείου', 'Β΄ Λυκείου', 'Γ΄ Λυκείου', 'Πρότυπα'];
  const TRACKS = ['', 'Θεωρητική', 'Θετική', 'Υγείας', 'Οικονομίας και Πληροφορικής'];
  const SUBJECTS = ['Αρχαία Ελληνικά', 'Έκθεση', 'Λογοτεχνία', 'Ιστορία', 'Λατινικά', 'Μαθηματικά', 'Φυσική', 'Χημεία', 'Βιολογία', 'ΑΟΘ', 'Πληροφορική'];
  const ROLE = { admin: 'Διαχείριση', parent: 'Γονέας', student: 'Μαθητής' };
  const fmtDate = d => { const [y, m, dd] = String(d).slice(0, 10).split('-'); return `${dd}/${m}/${y}`; };
  const num = n => (+n).toLocaleString('el-GR', { maximumFractionDigits: 2 });
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- Δοκιμαστική βάση (μόνο όταν δεν έχει οριστεί πραγματική) ---------- */
  const DEMO_PW = 'demo-1234', DKEY = 'km-portal-demo-v1';
  const demo = (() => {
    let db;
    const uid = () => 'x' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const tmp = () => Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
    const save = () => { try { localStorage.setItem(DKEY, JSON.stringify(db)); } catch (e) {} };
    const load = () => {
      if (db) return; try { db = JSON.parse(localStorage.getItem(DKEY)); } catch (e) {}
      if (db && db.accounts) return;
      const s1 = 's-maria', s2 = 's-nikos', T = (student, date, subject, title, score, note) => ({ id: uid(), student, date, subject, title, score, max: 20, note: note || '', link: '' });
      db = { sessions: {},
        students: [{ id: s1, name: 'Μαρία Π. (δείγμα)', cls: 'Γ΄ Λυκείου', track: 'Θεωρητική' }, { id: s2, name: 'Νίκος Κ. (δείγμα)', cls: 'Β΄ Γυμνασίου', track: '' }],
        accounts: [['sofia', 'admin', 'Σοφία'], ['eleni', 'admin', 'Ελένη'], ['lili', 'admin', 'Λιλή'], ['km1001m', 'student', 'Μαρία Π. (δείγμα)', s1], ['km1001g', 'parent', 'Γονέας · Μαρία Π. (δείγμα)', s1], ['km1002m', 'student', 'Νίκος Κ. (δείγμα)', s2], ['km1002g', 'parent', 'Γονέας · Νίκος Κ. (δείγμα)', s2]]
          .map(([username, role, name, student]) => ({ id: uid(), username, role, name, student: student || null, pw: DEMO_PW, must: false })),
        tests: [T(s1, '2026-09-26', 'Αρχαία Ελληνικά', 'Άγνωστο κείμενο', 12.5, 'Συντακτικό θέλει δουλειά'), T(s1, '2026-10-10', 'Ιστορία', 'Κεφάλαιο 1', 14), T(s1, '2026-10-24', 'Λατινικά', 'Κείμενα 1–5', 15.5), T(s1, '2026-11-14', 'Αρχαία Ελληνικά', 'Διδαγμένο', 16, 'Πολύ καλή ερμηνευτική'), T(s1, '2026-12-05', 'Έκθεση', 'Προσομοίωση', 17, 'Καθαρή δομή'),
          T(s2, '2026-10-17', 'Μαθηματικά', 'Εξισώσεις', 13), T(s2, '2026-11-21', 'Φυσική', 'Κίνηση', 15)] };
      save();
    };
    const fail = m => { throw new Error(m); };
    const auth = (tok, admin, allowMust) => { load(); const a = db.accounts.find(x => x.id === db.sessions[tok]); if (!a) fail('Η σύνδεση έληξε. Συνδεθείτε ξανά.'); if (a.must && !allowMust) fail('Πρέπει πρώτα να ορίσετε δικό σας κωδικό.'); if (admin && a.role !== 'admin') fail('Δεν έχετε δικαίωμα για αυτή την ενέργεια.'); return a; };
    const file = id => ({ student: db.students.find(s => s.id === id) || null, tests: db.tests.filter(t => t.student === id).sort((a, b) => a.date < b.date ? -1 : 1).map(({ student, ...t }) => t) });
    return {
      km_login({ p_username, p_password }) { load(); const a = db.accounts.find(x => x.username === String(p_username || '').trim().toLowerCase()); if (!a || a.pw !== p_password) return { error: 'Λάθος όνομα χρήστη ή κωδικός.' }; const token = uid() + uid(); db.sessions[token] = a.id; save(); return { token, role: a.role, name: a.name, must_change: a.must }; },
      km_logout({ p_token }) { load(); delete db.sessions[p_token]; save(); return { ok: true }; },
      km_change_password({ p_token, p_old, p_new }) { const a = auth(p_token, false, true); if (a.pw !== p_old) fail('Ο τωρινός κωδικός δεν είναι σωστός.'); if (String(p_new || '').length < 8) fail('Ο νέος κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'); if (p_new === p_old) fail('Ο νέος κωδικός πρέπει να διαφέρει από τον προσωρινό.'); a.pw = p_new; a.must = false; save(); return { ok: true }; },
      km_my_file({ p_token }) { const a = auth(p_token); if (!a.student) fail('Ο λογαριασμός αυτός δεν έχει φάκελο μαθητή.'); return file(a.student); },
      km_admin_overview({ p_token }) { const a = auth(p_token, true); return { students: db.students.map(s => ({ ...s, tests: db.tests.filter(t => t.student === s.id).length })).sort((x, y) => x.name.localeCompare(y.name, 'el')), admins: db.accounts.filter(x => x.role === 'admin').map(x => ({ id: x.id, username: x.username, name: x.name, me: x.id === a.id })) }; },
      km_admin_student({ p_token, p_student }) { auth(p_token, true); const f = file(p_student); if (!f.student) fail('Ο μαθητής δεν βρέθηκε.'); return { ...f, accounts: db.accounts.filter(x => x.student === p_student).map(x => ({ id: x.id, username: x.username, role: x.role, pending: x.must })) }; },
      km_admin_add_student({ p_token, p_name, p_cls, p_track }) { auth(p_token, true); const name = String(p_name || '').trim(); if (name.length < 2) fail('Γράψτε το ονοματεπώνυμο του μαθητή.'); const id = uid(); let base; do { base = 'km' + String(Math.floor(Math.random() * 10000)).padStart(4, '0'); } while (db.accounts.some(x => x.username.startsWith(base))); db.students.push({ id, name, cls: p_cls || '', track: p_track || '' }); const acc = [['student', 'm', name], ['parent', 'g', 'Γονέας · ' + name]].map(([role, sfx, n]) => { const pw = tmp(); db.accounts.push({ id: uid(), username: base + sfx, role, name: n, student: id, pw, must: true }); return { role, username: base + sfx, password: pw }; }); save(); return { id, name, accounts: acc }; },
      km_admin_update_student({ p_token, p_student, p_name, p_cls, p_track }) { auth(p_token, true); const s = db.students.find(x => x.id === p_student); if (!s) fail('Ο μαθητής δεν βρέθηκε.'); const name = String(p_name || '').trim(); if (name.length < 2) fail('Γράψτε το ονοματεπώνυμο του μαθητή.'); s.name = name; s.cls = p_cls || ''; s.track = p_track || ''; db.accounts.filter(x => x.student === s.id).forEach(x => x.name = x.role === 'parent' ? 'Γονέας · ' + name : name); save(); return { ok: true }; },
      km_admin_delete_student({ p_token, p_student }) { auth(p_token, true); const ids = db.accounts.filter(x => x.student === p_student).map(x => x.id); db.students = db.students.filter(s => s.id !== p_student); db.accounts = db.accounts.filter(x => x.student !== p_student); db.tests = db.tests.filter(t => t.student !== p_student); for (const k in db.sessions) if (ids.includes(db.sessions[k])) delete db.sessions[k]; save(); return { ok: true }; },
      km_admin_reset_password({ p_token, p_account }) { const me = auth(p_token, true); if (p_account === me.id) fail('Τον δικό σας κωδικό τον αλλάζετε από το «Αλλαγή κωδικού».'); const a = db.accounts.find(x => x.id === p_account); if (!a) fail('Ο λογαριασμός δεν βρέθηκε.'); a.pw = tmp(); a.must = true; for (const k in db.sessions) if (db.sessions[k] === a.id) delete db.sessions[k]; save(); return { username: a.username, password: a.pw }; },
      km_admin_save_test({ p_token, p_student, p_id, p_date, p_subject, p_title, p_score, p_max, p_note, p_link }) { auth(p_token, true); if (!db.students.some(s => s.id === p_student)) fail('Ο μαθητής δεν βρέθηκε.'); const mx = p_max == null ? 20 : +p_max, sc = +p_score, lnk = String(p_link || '').trim(); if (!p_date) fail('Βάλτε ημερομηνία.'); if (!String(p_subject || '').trim()) fail('Βάλτε μάθημα.'); if (!(mx > 0 && mx <= 200)) fail('Το άριστα δεν είναι σωστό.'); if (p_score == null || isNaN(sc) || sc < 0 || sc > mx) fail('Ο βαθμός πρέπει να είναι από 0 έως ' + mx + '.'); if (lnk && !/^https:\/\//i.test(lnk)) fail('Ο σύνδεσμος πρέπει να αρχίζει με https://'); const row = { student: p_student, date: p_date, subject: p_subject.trim(), title: String(p_title || '').trim(), score: sc, max: mx, note: String(p_note || '').trim(), link: lnk }; if (p_id) { const t = db.tests.find(x => x.id === p_id && x.student === p_student); if (!t) fail('Το διαγώνισμα δεν βρέθηκε.'); Object.assign(t, row); } else db.tests.push({ id: uid(), ...row }); save(); return { ok: true }; },
      km_admin_delete_test({ p_token, p_id }) { auth(p_token, true); db.tests = db.tests.filter(t => t.id !== p_id); save(); return { ok: true }; },
      _reset() { try { localStorage.removeItem(DKEY); } catch (e) {} db = null; }
    };
  })();

  async function call(fn, args) {
    if (!LIVE) return demo[fn](args);
    const h = { 'Content-Type': 'application/json', apikey: CFG.anonKey }; if (/^eyJ/.test(CFG.anonKey)) h.Authorization = 'Bearer ' + CFG.anonKey;
    let r; try { r = await fetch(CFG.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: h, body: JSON.stringify(args) }); }
    catch (e) { throw new Error('Δεν υπάρχει σύνδεση με τον διακομιστή. Δοκιμάστε ξανά σε λίγο.'); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.message && tr(j.message)) || 'Κάτι δεν πήγε καλά. Δοκιμάστε ξανά.');
    if (j && j.error) j.error = tr(j.error);
    return j;
  }

  /* ---------- Κατάσταση ---------- */
  let root, S = null, flash = null;
  try { S = JSON.parse(sessionStorage.getItem('km-portal') || 'null'); } catch (e) {}
  const keep = () => { try { S ? sessionStorage.setItem('km-portal', JSON.stringify(S)) : sessionStorage.removeItem('km-portal'); } catch (e) {} };
  const api = (fn, args = {}) => call(fn, { p_token: S && S.token, ...args });
  const expired = e => /έληξε/.test(e.message);
  async function guard(fn) { try { await fn(); } catch (e) { if (expired(e)) { S = null; keep(); viewLogin(e.message); } else showErr(e.message); } }
  const showErr = m => { const el = root.querySelector('[data-err]'); if (el) { el.textContent = m; el.hidden = false; el.scrollIntoView({ block: 'nearest' }); } else alert(m); };
  const banner = () => LIVE ? '' : `<p class="pt-demo"><b>Δοκιμαστική λειτουργία.</b> Τα στοιχεία είναι πλασματικά και μένουν μόνο σε αυτόν τον browser. Η πραγματική λειτουργία ξεκινά όταν συνδεθεί η βάση του φροντιστηρίου. <button type="button" class="link" data-act="demo-reset">Επαναφορά δείγματος</button></p>`;
  const bar = (title, sub) => `<div class="pt-bar"><div><p class="eyebrow">${esc(S.role === 'parent' ? S.name : ROLE[S.role] + ' · ' + S.name)}</p><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="pt-bar__act"><button type="button" class="btn btn--ghost" data-act="pw">Αλλαγή κωδικού</button><button type="button" class="btn btn--ghost" data-act="logout">Έξοδος</button></div></div>`;
  const opts = (arr, sel, empty) => arr.map(v => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(v || empty || '')}</option>`).join('');
  const credBox = (title, accounts) => `<div class="pt-cred" role="status"><strong>${esc(title)}</strong><p>Δώστε τα στοιχεία στον καθένα. Οι προσωρινοί κωδικοί φαίνονται μόνο τώρα και αλλάζουν στην πρώτη είσοδο.</p>
    <dl>${accounts.map(a => `<div><dt>${esc(ROLE[a.role] || 'Λογαριασμός')}</dt><dd>Όνομα χρήστη <code>${esc(a.username)}</code> · Προσωρινός κωδικός <code>${esc(a.password)}</code></dd></div>`).join('')}</dl>
    <button type="button" class="btn btn--light" data-act="copy" data-text="${esc(accounts.map(a => `${ROLE[a.role] || 'Λογαριασμός'}: όνομα χρήστη ${a.username}, προσωρινός κωδικός ${a.password}`).join('\n') + '\nΕίσοδος: ' + location.origin + location.pathname + '#goneis')}">Αντιγραφή για αποστολή</button></div>`;

  /* ---------- Είσοδος ---------- */
  function viewLogin(msg) {
    root.innerHTML = `<div class="pt-login">
      <svg class="icon icon--blue icon--xl"><use href="#i-lock"/></svg>
      <p class="eyebrow">Περιοχή γονέων και μαθητών</p>
      <h1>Τα διαγωνίσματα και οι βαθμοί σας</h1>
      <p class="sub">Κάθε γονέας και κάθε μαθητής έχει δικό του κωδικό και βλέπει μόνο τον δικό του φάκελο. Τα στοιχεία εισόδου τα δίνει η γραμματεία του φροντιστηρίου.</p>
      <form class="pt-form" data-form="login" novalidate>
        <label>Όνομα χρήστη<input name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
        <label>Κωδικός<input name="p" type="password" autocomplete="current-password" required></label>
        <p class="pt-err" data-err ${msg ? '' : 'hidden'}>${esc(msg || '')}</p>
        <button class="btn btn--primary btn--lg" type="submit">Είσοδος</button>
      </form>
      <p class="note">Ξεχάσατε τον κωδικό; Η γραμματεία σάς δίνει καινούριο την ίδια μέρα: <a href="tel:+306972882736">697 288 2736</a>.</p>
      ${LIVE ? '' : `<div class="pt-demo"><b>Δοκιμαστική λειτουργία.</b> Δείτε πώς δουλεύει, με πλασματικά στοιχεία:<div class="chips"><button type="button" class="chip" data-act="demo-login" data-u="sofia">Ως διαχειρίστρια</button><button type="button" class="chip" data-act="demo-login" data-u="km1001g">Ως γονέας</button><button type="button" class="chip" data-act="demo-login" data-u="km1001m">Ως μαθητής</button></div></div>`}
    </div>`;
  }
  function viewChange(forced) {
    root.innerHTML = `<div class="pt-login"><svg class="icon icon--violet icon--xl"><use href="#i-lock"/></svg>
      <p class="eyebrow">${esc(S.name)}</p><h1>${forced ? 'Ορίστε τον δικό σας κωδικό' : 'Αλλαγή κωδικού'}</h1>
      <p class="sub">${forced ? 'Ο κωδικός που σας έδωσε το φροντιστήριο είναι προσωρινός. Διαλέξτε έναν που θα ξέρετε μόνο εσείς.' : 'Διαλέξτε έναν νέο κωδικό, τουλάχιστον 8 χαρακτήρες.'}</p>
      <form class="pt-form" data-form="change" novalidate>
        <label>${forced ? 'Προσωρινός κωδικός' : 'Τωρινός κωδικός'}<input name="old" type="password" autocomplete="current-password" required></label>
        <label>Νέος κωδικός (τουλάχιστον 8 χαρακτήρες)<input name="n1" type="password" autocomplete="new-password" minlength="8" required></label>
        <label>Νέος κωδικός, ξανά<input name="n2" type="password" autocomplete="new-password" minlength="8" required></label>
        <p class="pt-err" data-err hidden></p>
        <div class="pt-row"><button class="btn btn--primary" type="submit">Αποθήκευση</button>${forced ? '<button type="button" class="btn btn--ghost" data-act="logout">Έξοδος</button>' : '<button type="button" class="btn btn--ghost" data-act="home">Άκυρο</button>'}</div>
      </form></div>`;
  }

  /* ---------- Φάκελος μαθητή (γονέας, μαθητής) ---------- */
  function chart(tests) {
    if (tests.length < 2) return '';
    const n = tests.length, x = i => 46 + i * (260 / Math.max(1, n - 1)), y = t => 150 - (t.score / t.max * 20) * 6.6;
    return `<div class="chart"><svg viewBox="0 0 320 172" role="img" aria-label="Πορεία βαθμών, με άριστα το 20">${[5, 10, 15, 20].map(v => `<line x1="30" x2="316" y1="${150 - v * 6.6}" y2="${150 - v * 6.6}" class="grid"/><text x="24" y="${153 - v * 6.6}" class="ax">${v}</text>`).join('')}
      <polyline class="line" points="${tests.map((t, i) => x(i) + ',' + y(t)).join(' ')}"/>${tests.map((t, i) => `<circle cx="${x(i)}" cy="${y(t)}" r="5" class="pt"><title>${esc(t.subject)} · ${num(t.score)}/${num(t.max)}</title></circle>${n <= 8 ? `<text x="${x(i)}" y="${y(t) - 10}" class="val">${num(t.score / t.max * 20)}</text><text x="${x(i)}" y="166" class="ax ax--x">${fmtDate(t.date).slice(0, 5)}</text>` : ''}`).join('')}</svg></div>`;
  }
  function testsTable(tests, admin) {
    if (!tests.length) return `<p class="pt-empty">Δεν έχει καταχωρηθεί ακόμη διαγώνισμα.</p>`;
    return `<div class="pt-tablewrap"><table class="pt-table"><thead><tr><th>Ημερομηνία</th><th>Μάθημα</th><th>Διαγώνισμα</th><th class="r">Βαθμός</th><th>Σχόλιο</th>${admin ? '<th></th>' : ''}</tr></thead><tbody>
      ${tests.slice().reverse().map(t => `<tr><td>${fmtDate(t.date)}</td><td><b>${esc(t.subject)}</b></td><td>${esc(t.title)}${t.link && /^https:\/\//i.test(t.link) ? ` <a href="${esc(t.link)}" target="_blank" rel="noopener noreferrer">άνοιγμα ↗</a>` : ''}</td><td class="r"><b class="pt-score">${num(t.score)}</b><small>/${num(t.max)}</small></td><td>${esc(t.note)}</td>${admin ? `<td class="r"><button type="button" class="link" data-act="t-edit" data-id="${esc(t.id)}">Αλλαγή</button> <button type="button" class="link pt-del" data-act="t-del" data-id="${esc(t.id)}">Διαγραφή</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  }
  const summary = tests => { if (!tests.length) return ''; const n20 = tests.map(t => t.score / t.max * 20), avg = n20.reduce((a, b) => a + b, 0) / n20.length; const by = {}; tests.forEach(t => (by[t.subject] = by[t.subject] || []).push(t.score / t.max * 20)); return `<div class="pt-stats"><div><strong>${tests.length}</strong><span>διαγωνίσματα</span></div><div><strong>${num(avg.toFixed(1))}</strong><span>μέσος όρος στα 20</span></div><div><strong>${num(n20[n20.length - 1].toFixed(1))}</strong><span>το πιο πρόσφατο</span></div></div><div class="chips">${Object.entries(by).map(([s, a]) => `<span class="chip chip--light">${esc(s)} · ${num((a.reduce((x, y) => x + y, 0) / a.length).toFixed(1))}</span>`).join('')}</div>`; };
  async function viewFamily() {
    const f = await api('km_my_file'), s = f.student;
    root.innerHTML = banner() + bar(esc(s.name), esc([s.cls, s.track && s.track + ' κατεύθυνση'].filter(Boolean).join(' · '))) +
      `<div class="pt-grid"><section class="pc"><h2>Η πορεία</h2>${summary(f.tests) || '<p class="pt-empty">Μόλις μπει το πρώτο διαγώνισμα, θα φανεί εδώ.</p>'}${chart(f.tests)}</section>
       <section class="pc pc--wide"><h2>Διαγωνίσματα και βαθμοί</h2>${testsTable(f.tests, false)}</section></div>
       <p class="note">Βλέπετε μόνο τον φάκελο του δικού σας παιδιού. Για οποιαδήποτε απορία: <a href="tel:+306972882736">697 288 2736</a>.</p>`;
  }

  /* ---------- Διαχείριση ---------- */
  let cur = null, lastCred = '';
  async function viewAdmin() {
    cur = null; const o = await api('km_admin_overview');
    root.innerHTML = banner() + bar('Μαθητές και κωδικοί', 'Ανοίγετε φάκελο και κωδικούς για κάθε νέο μαθητή και τον γονέα του, και περνάτε διαγωνίσματα και βαθμούς.') + (flash || '') +
      `<div class="pt-grid pt-grid--admin">
        <section class="pc"><h2>Νέος μαθητής</h2><form class="pt-form" data-form="add-student" novalidate>
          <label>Ονοματεπώνυμο μαθητή<input name="name" required maxlength="80" autocomplete="off"></label>
          <div class="pt-row2"><label>Τάξη<select name="cls">${opts(CLS, 'Α΄ Λυκείου')}</select></label><label>Κατεύθυνση<select name="track">${opts(TRACKS, '', 'Δεν ισχύει ακόμη')}</select></label></div>
          <p class="pt-err" data-err hidden></p>
          <button class="btn btn--primary" type="submit">Άνοιγμα φακέλου και κωδικών</button>
          <p class="note">Φτιάχνονται αυτόματα δύο λογαριασμοί: ένας για τον μαθητή και ένας για τον γονέα.</p></form></section>
        <section class="pc"><h2>Μαθητές <small>(${o.students.length})</small></h2>
          <input class="pt-search" type="search" placeholder="Αναζήτηση με όνομα ή τάξη" aria-label="Αναζήτηση μαθητή" data-search>
          <ul class="pt-list" data-list>${o.students.map(s => `<li data-q="${esc((s.name + ' ' + s.cls + ' ' + s.track).toLowerCase())}"><button type="button" data-act="open" data-id="${esc(s.id)}"><b>${esc(s.name)}</b><span>${esc([s.cls, s.track].filter(Boolean).join(' · '))}</span><small>${s.tests} διαγων.</small></button></li>`).join('') || '<li class="pt-empty">Δεν υπάρχει ακόμη μαθητής. Ξεκινήστε από το «Νέος μαθητής».</li>'}</ul></section>
        <section class="pc pc--wide"><h2>Διαχειρίστριες</h2><ul class="pt-accs">${o.admins.map(a => `<li><span><b>${esc(a.name)}</b> <code>${esc(a.username)}</code>${a.me ? ' · εσείς' : ''}</span>${a.me ? '' : `<button type="button" class="link" data-act="reset" data-id="${esc(a.id)}" data-name="${esc(a.name)}">Νέος προσωρινός κωδικός</button>`}</li>`).join('')}</ul><p class="note">Αν μία από εσάς ξεχάσει τον κωδικό της, της βγάζει καινούριο οποιαδήποτε από τις άλλες δύο.</p></section>
      </div>`;
    flash = null;
  }
  async function viewStudent(id, editTest) {
    const f = await api('km_admin_student', { p_student: id }), s = f.student; cur = { id, f };
    const t = editTest ? f.tests.find(x => x.id === editTest) : null;
    root.innerHTML = banner() + `<button type="button" class="back pt-back" data-act="home">← Όλοι οι μαθητές</button>` + bar(esc(s.name), esc([s.cls, s.track && s.track + ' κατεύθυνση'].filter(Boolean).join(' · '))) + (flash || '') +
      `<div class="pt-grid pt-grid--admin">
        <section class="pc" id="ptTestForm"><h2>${t ? 'Αλλαγή διαγωνίσματος' : 'Νέο διαγώνισμα'}</h2><form class="pt-form" data-form="test" data-id="${t ? esc(t.id) : ''}" novalidate>
          <div class="pt-row2"><label>Ημερομηνία<input name="date" type="date" required value="${t ? esc(String(t.date).slice(0, 10)) : today()}"></label><label>Μάθημα<input name="subject" list="ptSubjects" required maxlength="60" value="${t ? esc(t.subject) : ''}"><datalist id="ptSubjects">${SUBJECTS.map(x => `<option value="${esc(x)}">`).join('')}</datalist></label></div>
          <label>Τίτλος διαγωνίσματος (προαιρετικά)<input name="title" maxlength="120" value="${t ? esc(t.title) : ''}"></label>
          <div class="pt-row2"><label>Βαθμός<input name="score" type="number" inputmode="decimal" min="0" step="0.1" required value="${t ? esc(t.score) : ''}"></label><label>Με άριστα<input name="max" type="number" inputmode="decimal" min="1" step="1" required value="${t ? esc(t.max) : 20}"></label></div>
          <label>Σχόλιο προς γονέα και μαθητή (προαιρετικά)<textarea name="note" rows="2" maxlength="600">${t ? esc(t.note) : ''}</textarea></label>
          <label>Σύνδεσμος στο διορθωμένο γραπτό (προαιρετικά)<input name="link" type="url" placeholder="https://…" value="${t ? esc(t.link) : ''}"></label>
          <p class="pt-err" data-err hidden></p>
          <div class="pt-row"><button class="btn btn--primary" type="submit">${t ? 'Αποθήκευση αλλαγών' : 'Καταχώρηση'}</button>${t ? '<button type="button" class="btn btn--ghost" data-act="t-cancel">Άκυρο</button>' : ''}</div></form></section>
        <section class="pc"><h2>Κωδικοί πρόσβασης</h2><ul class="pt-accs">${f.accounts.map(a => `<li><span><b>${esc(ROLE[a.role])}</b> <code>${esc(a.username)}</code>${a.pending ? ' <em>δεν έχει μπει ακόμη</em>' : ''}</span><button type="button" class="link" data-act="reset" data-id="${esc(a.id)}" data-name="${esc(ROLE[a.role])}">Νέος προσωρινός κωδικός</button></li>`).join('')}</ul>
          <h2>Στοιχεία μαθητή</h2><form class="pt-form" data-form="edit-student" novalidate><label>Ονοματεπώνυμο<input name="name" required maxlength="80" value="${esc(s.name)}"></label>
            <div class="pt-row2"><label>Τάξη<select name="cls">${opts(CLS.includes(s.cls) ? CLS : [s.cls, ...CLS], s.cls)}</select></label><label>Κατεύθυνση<select name="track">${opts(TRACKS.includes(s.track) ? TRACKS : [s.track, ...TRACKS], s.track, 'Δεν ισχύει ακόμη')}</select></label></div>
            <div class="pt-row"><button class="btn btn--light" type="submit">Αποθήκευση στοιχείων</button><button type="button" class="link pt-del" data-act="s-del">Διαγραφή μαθητή</button></div></form></section>
        <section class="pc pc--wide"><h2>Διαγωνίσματα και βαθμοί</h2>${summary(f.tests)}${testsTable(f.tests, true)}</section>
      </div>`;
    flash = null;
    if (t) root.querySelector('#ptTestForm').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  async function home() { if (!S) return viewLogin(); if (S.must_change) return viewChange(true); await guard(S.role === 'admin' ? viewAdmin : viewFamily); }

  /* ---------- Ενέργειες ---------- */
  async function onSubmit(e) {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    const v = Object.fromEntries(new FormData(f)), kind = f.dataset.form, err = f.querySelector('[data-err]'); if (err) err.hidden = true;
    const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    try {
      if (kind === 'login') {
        if (!v.u.trim() || !v.p) throw new Error('Γράψτε όνομα χρήστη και κωδικό.');
        const r = await call('km_login', { p_username: v.u, p_password: v.p }); if (r.error) throw new Error(r.error);
        S = r; keep(); await home();
      } else if (kind === 'change') {
        if (v.n1 !== v.n2) throw new Error('Οι δύο νέοι κωδικοί δεν είναι ίδιοι.');
        await api('km_change_password', { p_old: v.old, p_new: v.n1 }); S.must_change = false; keep();
        flash = `<p class="pt-ok" role="status">Ο κωδικός άλλαξε.</p>`; await home();
        if (S && S.role !== 'admin') root.insertAdjacentHTML('afterbegin', `<p class="pt-ok" role="status">Ο κωδικός άλλαξε.</p>`);
      } else if (kind === 'add-student') {
        const r = await api('km_admin_add_student', { p_name: v.name, p_cls: v.cls, p_track: v.track });
        flash = credBox('Άνοιξε ο φάκελος: ' + r.name, r.accounts); await viewStudent(r.id);
      } else if (kind === 'edit-student') {
        await api('km_admin_update_student', { p_student: cur.id, p_name: v.name, p_cls: v.cls, p_track: v.track });
        flash = `<p class="pt-ok" role="status">Τα στοιχεία αποθηκεύτηκαν.</p>`; await viewStudent(cur.id);
      } else if (kind === 'test') {
        if (v.score === '') throw new Error('Βάλτε βαθμό.');
        await api('km_admin_save_test', { p_student: cur.id, p_id: f.dataset.id || null, p_date: v.date || null, p_subject: v.subject, p_title: v.title, p_score: +String(v.score).replace(',', '.'), p_max: +v.max || 20, p_note: v.note, p_link: v.link });
        flash = `<p class="pt-ok" role="status">Το διαγώνισμα ${f.dataset.id ? 'ενημερώθηκε' : 'καταχωρήθηκε'}. Ο γονέας και ο μαθητής το βλέπουν ήδη.</p>`; await viewStudent(cur.id);
      }
    } catch (ex) { if (expired(ex) && kind !== 'login') { S = null; keep(); viewLogin(ex.message); } else if (err && err.isConnected) { err.textContent = ex.message; err.hidden = false; } else showErr(ex.message); }
    finally { if (btn.isConnected) btn.disabled = false; }
  }
  async function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b) return; const act = b.dataset.act;
    if (act === 'copy') { try { await navigator.clipboard.writeText(b.dataset.text); b.textContent = 'Αντιγράφηκε ✓'; } catch (x) { b.textContent = 'Επιλέξτε και αντιγράψτε το κείμενο'; } return; }
    if (act === 'demo-login') { const f = root.querySelector('[data-form=login]'); f.u.value = b.dataset.u; f.p.value = DEMO_PW; f.requestSubmit(); return; }
    if (act === 'demo-reset') { demo._reset(); S = null; keep(); return viewLogin('Το δείγμα επανήλθε στην αρχική του μορφή.'); }
    if (act === 'logout') { const t = S && S.token; S = null; keep(); viewLogin(); if (t) call('km_logout', { p_token: t }).catch(() => {}); return; }
    if (act === 'pw') return viewChange(false);
    if (act === 'home' || act === 't-cancel') return guard(() => act === 'home' ? home() : viewStudent(cur.id));
    if (act === 'open') return guard(() => viewStudent(b.dataset.id));
    if (act === 't-edit') return guard(() => viewStudent(cur.id, b.dataset.id));
    if (act === 't-del') { if (!confirm('Να διαγραφεί αυτό το διαγώνισμα; Δεν θα το βλέπει πια ούτε ο γονέας ούτε ο μαθητής.')) return; return guard(async () => { await api('km_admin_delete_test', { p_id: b.dataset.id }); await viewStudent(cur.id); }); }
    if (act === 's-del') { if (!confirm(`Να διαγραφεί ο φάκελος «${cur.f.student.name}» μαζί με τους κωδικούς και όλους τους βαθμούς του; Η διαγραφή δεν αναιρείται.`)) return; return guard(async () => { await api('km_admin_delete_student', { p_student: cur.id }); flash = `<p class="pt-ok" role="status">Ο φάκελος διαγράφηκε.</p>`; await viewAdmin(); }); }
    if (act === 'reset') { if (!confirm(`Να βγει νέος προσωρινός κωδικός για «${b.dataset.name}»; Ο παλιός θα πάψει να ισχύει.`)) return; return guard(async () => { const r = await api('km_admin_reset_password', { p_account: b.dataset.id }); flash = credBox('Νέος προσωρινός κωδικός', [{ role: '', username: r.username, password: r.password }]); await (cur ? viewStudent(cur.id) : viewAdmin()); root.querySelector('.pt-cred').scrollIntoView({ block: 'center' }); }); }
  }
  function onInput(e) { if (!e.target.matches('[data-search]')) return; const q = e.target.value.trim().toLowerCase(); root.querySelectorAll('[data-list] li[data-q]').forEach(li => li.hidden = !li.dataset.q.includes(q)); }

  window.KMPortal = {
    live: LIVE,
    open(el) { if (!root) { root = el; root.addEventListener('submit', onSubmit); root.addEventListener('click', onClick); root.addEventListener('input', onInput); } home(); }
  };
})();
