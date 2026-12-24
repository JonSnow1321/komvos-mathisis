/* Κόμβος Μάθησης · Περιοχή γονέων και μαθητών.
   Με συμπληρωμένο το js/config.js μιλά με τη βάση (Supabase): οι κωδικοί, οι βαθμοί και τα αρχεία ελέγχονται εκεί, όχι στον browser.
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
  const DAYS = ['Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο', 'Κυριακή'];
  const ROLE = { admin: 'Διαχείριση', parent: 'Γονέας', student: 'Μαθητής' };
  const MAXPDF = 10 * 1024 * 1024;
  const fmtDate = d => { const [y, m, dd] = String(d).slice(0, 10).split('-'); return `${dd}/${m}/${y}`; };
  const num = n => (+n).toLocaleString('el-GR', { maximumFractionDigits: 2 });
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- Δοκιμαστική βάση (μόνο όταν δεν έχει οριστεί πραγματική) ---------- */
  const DEMO_PW = 'demo-1234', DKEY = 'km-portal-demo-v2';
  const demoFiles = new Map(), demoGrants = new Map();
  function samplePdf() {
    const txt = 'BT /F1 22 Tf 72 760 Td (Komvos Mathisis) Tj /F1 13 Tf 0 -34 Td (Sample PDF of the demo mode.) Tj 0 -20 Td (Real files appear here once the school database is connected.) Tj ET';
    const objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', '<</Length ' + txt.length + '>>\nstream\n' + txt + '\nendstream', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
    let out = '%PDF-1.4\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    const x = out.length;
    out += 'xref\n0 6\n0000000000 65535 f \n' + off.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n' + x + '\n%%EOF';
    return new Blob([out], { type: 'application/pdf' });
  }
  const demo = (() => {
    let db;
    const uid = () => 'x' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    const tmp = () => Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
    const save = () => { try { localStorage.setItem(DKEY, JSON.stringify(db)); } catch (e) {} };
    const load = () => {
      if (db) return; try { db = JSON.parse(localStorage.getItem(DKEY)); } catch (e) {}
      if (db && db.accounts && db.groups) return;
      const s1 = 's-maria', s2 = 's-nikos', s3 = 's-eleni', s4 = 's-giorgos', g1 = 'g-arxaia', g2 = 'g-istoria', g3 = 'g-math';
      const X = (group, date, subject, title, results, paper) => ({ id: uid(), group, date, subject, title, max: 20, paper: paper ? 'demo-' + uid() + '.pdf' : '', at: date, results: results.map(([student, score, note, script]) => ({ student, score, note: note || '', script: script ? 'demo-' + uid() + '.pdf' : '' })) });
      db = { sessions: {},
        students: [{ id: s1, name: 'Μαρία Π. (δείγμα)', cls: 'Γ΄ Λυκείου', track: 'Θεωρητική' }, { id: s3, name: 'Ελένη Σ. (δείγμα)', cls: 'Γ΄ Λυκείου', track: 'Θεωρητική' }, { id: s4, name: 'Γιώργος Α. (δείγμα)', cls: 'Γ΄ Λυκείου', track: 'Θεωρητική' }, { id: s2, name: 'Νίκος Κ. (δείγμα)', cls: 'Β΄ Γυμνασίου', track: '' }],
        accounts: [['sofia', 'admin', 'Σοφία'], ['eleni', 'admin', 'Ελένη'], ['lili', 'admin', 'Λιλή'], ['km1001m', 'student', 'Μαρία Π. (δείγμα)', s1], ['km1001g', 'parent', 'Γονέας · Μαρία Π. (δείγμα)', s1], ['km1002m', 'student', 'Νίκος Κ. (δείγμα)', s2], ['km1002g', 'parent', 'Γονέας · Νίκος Κ. (δείγμα)', s2], ['km1003m', 'student', 'Ελένη Σ. (δείγμα)', s3], ['km1003g', 'parent', 'Γονέας · Ελένη Σ. (δείγμα)', s3], ['km1004m', 'student', 'Γιώργος Α. (δείγμα)', s4], ['km1004g', 'parent', 'Γονέας · Γιώργος Α. (δείγμα)', s4]]
          .map(([username, role, name, student]) => ({ id: uid(), username, role, name, student: student || null, pw: DEMO_PW, must: false })),
        groups: [{ id: g1, name: 'Γ΄ Λυκείου · Αρχαία · Τμήμα 1', subject: 'Αρχαία Ελληνικά', teacher: '', members: [s1, s3, s4], slots: [{ day: 1, start: '17:00', end: '18:00' }, { day: 4, start: '17:00', end: '18:00' }] },
          { id: g2, name: 'Γ΄ Λυκείου · Ιστορία · Τμήμα 1', subject: 'Ιστορία', teacher: '', members: [s1, s3], slots: [{ day: 2, start: '18:00', end: '19:00' }] },
          { id: g3, name: 'Β΄ Γυμνασίου · Μαθηματικά', subject: 'Μαθηματικά', teacher: '', members: [s2], slots: [{ day: 3, start: '16:00', end: '17:00' }, { day: 5, start: '16:00', end: '17:00' }] }],
        exams: [X(g1, '2026-09-26', 'Αρχαία Ελληνικά', 'Άγνωστο κείμενο', [[s1, 12.5, 'Το συντακτικό θέλει δουλειά: ξαναδές τις δευτερεύουσες προτάσεις.', true], [s3, 15, 'Σταθερή μετάφραση.'], [s4, 10.5, 'Χρειάζεται επανάληψη στο λεξιλόγιο.']], true),
          X(g2, '2026-10-10', 'Ιστορία', 'Κεφάλαιο 1', [[s1, 14, 'Καλή γνώση, πιο σύντομες απαντήσεις στις πηγές.'], [s3, 16.5, '']], true),
          X(g1, '2026-10-24', 'Αρχαία Ελληνικά', 'Διδαγμένο κείμενο', [[s1, 15, 'Πολύ καλή ερμηνευτική.', true], [s3, 14, ''], [s4, 12, 'Καλύτερα από την προηγούμενη φορά.']], true),
          X(g2, '2026-11-14', 'Ιστορία', 'Κεφάλαιο 2', [[s1, 16, '']], false),
          X(g1, '2026-12-05', 'Αρχαία Ελληνικά', 'Προσομοίωση', [[s1, 17, 'Καθαρή δομή, προσοχή στον χρόνο.', true], [s3, 16, ''], [s4, 13.5, '']], true),
          X(g3, '2026-10-17', 'Μαθηματικά', 'Εξισώσεις', [[s2, 13, 'Λάθη προσήμου.']], true), X(g3, '2026-11-21', 'Μαθηματικά', 'Ανισώσεις', [[s2, 15.5, 'Ωραία πρόοδος.']], false)],
        news: [{ id: uid(), group: null, title: 'Πρόγραμμα γιορτών', body: 'Το φροντιστήριο μένει κλειστό από 24 Δεκεμβρίου έως 6 Ιανουαρίου. Τα μαθήματα ξεκινούν ξανά στις 7 Ιανουαρίου.', date: '2026-12-15', at: '2026-12-15' },
          { id: uid(), group: g1, title: 'Επαναληπτικό διαγώνισμα', body: 'Την Πέμπτη 14 Ιανουαρίου γράφουμε επαναληπτικό στο άγνωστο κείμενο.', date: '2026-12-18', at: '2026-12-18' }] };
      save();
    };
    const fail = m => { throw new Error(m); };
    const auth = (tok, admin, allowMust) => { load(); const a = db.accounts.find(x => x.id === db.sessions[tok]); if (!a) fail('Η σύνδεση έληξε. Συνδεθείτε ξανά.'); if (a.must && !allowMust) fail('Πρέπει πρώτα να ορίσετε δικό σας κωδικό.'); if (admin && a.role !== 'admin') fail('Δεν έχετε δικαίωμα για αυτή την ενέργεια.'); return a; };
    const byName = (x, y) => x.name.localeCompare(y.name, 'el');
    const gname = id => (db.groups.find(g => g.id === id) || {}).name || null;
    const sname = id => (db.students.find(s => s.id === id) || {}).name || '';
    const slots = g => g.slots.slice().sort((a, b) => a.day - b.day || (a.start < b.start ? -1 : 1));
    const grant = (p, op, min) => demoGrants.set(p + '|' + op, Date.now() + min * 60000);
    const release = ps => { const out = ps.filter(Boolean); out.forEach(p => grant(p, 'd', 10)); return out; };
    const examPaths = e => [e.paper, ...e.results.map(r => r.script)];
    const file = id => {
      const gs = db.groups.filter(g => g.members.includes(id));
      return { student: db.students.find(s => s.id === id) || null,
        groups: gs.map(g => ({ id: g.id, name: g.name, subject: g.subject, teacher: g.teacher, slots: slots(g) })).sort(byName),
        tests: db.exams.filter(e => e.results.some(r => r.student === id)).sort((a, b) => a.date < b.date ? -1 : 1).map(e => { const r = e.results.find(x => x.student === id); return { id: e.id, date: e.date, subject: e.subject, title: e.title, max: e.max, score: r.score, note: r.note, paper: !!e.paper, script: !!r.script, group: gname(e.group) || '' }; }),
        news: db.news.filter(n => !n.group || gs.some(g => g.id === n.group)).sort((a, b) => a.at < b.at ? 1 : -1).slice(0, 30).map(n => ({ id: n.id, title: n.title, body: n.body, date: n.date, group: n.group ? gname(n.group) : null })) };
    };
    return {
      km_login({ p_username, p_password }) { load(); const a = db.accounts.find(x => x.username === String(p_username || '').trim().toLowerCase()); if (!a || a.pw !== p_password) return { error: 'Λάθος όνομα χρήστη ή κωδικός.' }; const token = uid() + uid(); db.sessions[token] = a.id; save(); return { token, role: a.role, name: a.name, must_change: a.must }; },
      km_logout({ p_token }) { load(); delete db.sessions[p_token]; save(); return { ok: true }; },
      km_change_password({ p_token, p_old, p_new }) { const a = auth(p_token, false, true); if (a.pw !== p_old) fail('Ο τωρινός κωδικός δεν είναι σωστός.'); if (String(p_new || '').length < 8) fail('Ο νέος κωδικός θέλει τουλάχιστον 8 χαρακτήρες.'); if (p_new === p_old) fail('Ο νέος κωδικός πρέπει να διαφέρει από τον προσωρινό.'); a.pw = p_new; a.must = false; save(); return { ok: true }; },
      km_my_file({ p_token }) { const a = auth(p_token); if (!a.student) fail('Ο λογαριασμός αυτός δεν έχει φάκελο μαθητή.'); return file(a.student); },
      km_file_ticket({ p_token, p_exam, p_kind, p_student }) {
        const a = auth(p_token), sid = a.role === 'admin' ? p_student : a.student, e = db.exams.find(x => x.id === p_exam), r = e && e.results.find(x => x.student === sid);
        if (a.role !== 'admin' && !r) fail('Το αρχείο δεν βρέθηκε.');
        const p = !e ? '' : p_kind === 'paper' ? e.paper : p_kind === 'script' && r ? r.script : '';
        if (!p) fail('Το αρχείο δεν βρέθηκε.');
        grant(p, 'r', 2); return { path: p };
      },
      km_admin_overview({ p_token }) {
        const a = auth(p_token, true);
        return { students: db.students.map(s => ({ ...s, tests: db.exams.filter(e => e.results.some(r => r.student === s.id)).length, groups: db.groups.filter(g => g.members.includes(s.id)).length })).sort(byName),
          groups: db.groups.map(g => ({ id: g.id, name: g.name, subject: g.subject, teacher: g.teacher, members: g.members.length, exams: db.exams.filter(e => e.group === g.id).length })).sort(byName),
          news: db.news.slice().sort((x, y) => x.at < y.at ? 1 : -1).map(n => ({ id: n.id, title: n.title, body: n.body, date: n.date, group_id: n.group, group: n.group ? gname(n.group) : null })),
          admins: db.accounts.filter(x => x.role === 'admin').map(x => ({ id: x.id, username: x.username, name: x.name, me: x.id === a.id })) };
      },
      km_admin_student({ p_token, p_student }) { auth(p_token, true); const f = file(p_student); if (!f.student) fail('Ο μαθητής δεν βρέθηκε.'); return { ...f, accounts: db.accounts.filter(x => x.student === p_student).map(x => ({ id: x.id, username: x.username, role: x.role, pending: x.must })) }; },
      km_admin_add_student({ p_token, p_name, p_cls, p_track }) { auth(p_token, true); const name = String(p_name || '').trim(); if (name.length < 2) fail('Γράψτε το ονοματεπώνυμο του μαθητή.'); const id = uid(); let base; do { base = 'km' + String(Math.floor(Math.random() * 10000)).padStart(4, '0'); } while (db.accounts.some(x => x.username.startsWith(base))); db.students.push({ id, name, cls: p_cls || '', track: p_track || '' }); const acc = [['student', 'm', name], ['parent', 'g', 'Γονέας · ' + name]].map(([role, sfx, n]) => { const pw = tmp(); db.accounts.push({ id: uid(), username: base + sfx, role, name: n, student: id, pw, must: true }); return { role, username: base + sfx, password: pw }; }); save(); return { id, name, accounts: acc }; },
      km_admin_update_student({ p_token, p_student, p_name, p_cls, p_track }) { auth(p_token, true); const s = db.students.find(x => x.id === p_student); if (!s) fail('Ο μαθητής δεν βρέθηκε.'); const name = String(p_name || '').trim(); if (name.length < 2) fail('Γράψτε το ονοματεπώνυμο του μαθητή.'); s.name = name; s.cls = p_cls || ''; s.track = p_track || ''; db.accounts.filter(x => x.student === s.id).forEach(x => x.name = x.role === 'parent' ? 'Γονέας · ' + name : name); save(); return { ok: true }; },
      km_admin_delete_student({ p_token, p_student }) {
        auth(p_token, true); if (!db.students.some(s => s.id === p_student)) fail('Ο μαθητής δεν βρέθηκε.');
        const ids = db.accounts.filter(x => x.student === p_student).map(x => x.id), paths = [];
        db.exams.forEach(e => { e.results.filter(r => r.student === p_student).forEach(r => paths.push(r.script)); e.results = e.results.filter(r => r.student !== p_student); });
        db.groups.forEach(g => g.members = g.members.filter(m => m !== p_student));
        db.students = db.students.filter(s => s.id !== p_student); db.accounts = db.accounts.filter(x => x.student !== p_student);
        for (const k in db.sessions) if (ids.includes(db.sessions[k])) delete db.sessions[k];
        save(); return { ok: true, paths: release(paths) };
      },
      km_admin_reset_password({ p_token, p_account }) { const me = auth(p_token, true); if (p_account === me.id) fail('Τον δικό σας κωδικό τον αλλάζετε από το «Αλλαγή κωδικού».'); const a = db.accounts.find(x => x.id === p_account); if (!a) fail('Ο λογαριασμός δεν βρέθηκε.'); a.pw = tmp(); a.must = true; for (const k in db.sessions) if (db.sessions[k] === a.id) delete db.sessions[k]; save(); return { username: a.username, password: a.pw }; },
      km_admin_group({ p_token, p_group }) {
        auth(p_token, true); const g = db.groups.find(x => x.id === p_group); if (!g) fail('Το τμήμα δεν βρέθηκε.');
        return { group: { id: g.id, name: g.name, subject: g.subject, teacher: g.teacher }, slots: slots(g),
          members: g.members.map(id => db.students.find(s => s.id === id)).filter(Boolean).map(s => ({ id: s.id, name: s.name, cls: s.cls })).sort(byName),
          exams: db.exams.filter(e => e.group === g.id).sort((a, b) => a.date < b.date ? 1 : -1).map(e => ({ id: e.id, date: e.date, subject: e.subject, title: e.title, max: e.max, paper: !!e.paper, results: e.results.map(r => ({ student: r.student, name: sname(r.student), score: r.score, note: r.note, script: !!r.script })).sort(byName) })) };
      },
      km_admin_save_group({ p_token, p_id, p_name, p_subject, p_teacher, p_members, p_slots }) {
        auth(p_token, true); const name = String(p_name || '').trim(); if (name.length < 2) fail('Γράψτε όνομα τμήματος.');
        let g = p_id ? db.groups.find(x => x.id === p_id) : null; if (p_id && !g) fail('Το τμήμα δεν βρέθηκε.');
        if (p_slots && p_slots.some(s => !(s.day >= 1 && s.day <= 7) || !s.start || !s.end || s.end <= s.start)) fail('Ελέγξτε τις ώρες του προγράμματος: η λήξη πρέπει να είναι μετά την έναρξη.');
        if (!g) { g = { id: uid(), members: [], slots: [] }; db.groups.push(g); }
        g.name = name; g.subject = String(p_subject || '').trim(); g.teacher = String(p_teacher || '').trim();
        if (p_members) g.members = p_members.filter(id => db.students.some(s => s.id === id));
        if (p_slots) g.slots = p_slots.map(s => ({ day: +s.day, start: s.start, end: s.end }));
        save(); return { id: g.id };
      },
      km_admin_delete_group({ p_token, p_group }) {
        auth(p_token, true); if (!db.groups.some(g => g.id === p_group)) fail('Το τμήμα δεν βρέθηκε.');
        const paths = []; db.exams.filter(e => e.group === p_group).forEach(e => paths.push(...examPaths(e)));
        db.exams = db.exams.filter(e => e.group !== p_group); db.news = db.news.filter(n => n.group !== p_group); db.groups = db.groups.filter(g => g.id !== p_group);
        save(); return { ok: true, paths: release(paths) };
      },
      km_admin_save_exam({ p_token, p_group, p_id, p_date, p_subject, p_title, p_max, p_results }) {
        auth(p_token, true); const g = db.groups.find(x => x.id === p_group); if (!g) fail('Το τμήμα δεν βρέθηκε.');
        const mx = p_max == null ? 20 : +p_max; if (!p_date) fail('Βάλτε ημερομηνία.'); if (!String(p_subject || '').trim()) fail('Βάλτε μάθημα.'); if (!(mx > 0 && mx <= 200)) fail('Το άριστα δεν είναι σωστό.');
        let e = p_id ? db.exams.find(x => x.id === p_id && x.group === p_group) : null; if (p_id && !e) fail('Το διαγώνισμα δεν βρέθηκε.');
        const old = e ? e.results : [], next = old.map(r => ({ ...r }));
        (p_results || []).forEach(r => {
          const had = next.find(x => x.student === r.student), sc = r.score == null ? null : +r.score, nt = String(r.note || '').trim();
          if (!g.members.includes(r.student) && !had) fail('Ο μαθητής δεν ανήκει σε αυτό το τμήμα.');
          if (sc != null && (isNaN(sc) || sc < 0 || sc > mx)) fail('Ο βαθμός πρέπει να είναι από 0 έως ' + mx + '.');
          if (sc == null && !nt) { if (had && !had.script) next.splice(next.indexOf(had), 1); else if (had) { had.score = null; had.note = ''; } }
          else if (had) { had.score = sc; had.note = nt; } else next.push({ student: r.student, score: sc, note: nt, script: '' });
        });
        if (next.some(r => r.score > mx)) fail('Ο βαθμός πρέπει να είναι από 0 έως ' + mx + '.');
        if (!e) { e = { id: uid(), group: p_group, paper: '', at: new Date().toISOString() }; db.exams.push(e); }
        Object.assign(e, { date: p_date, subject: p_subject.trim(), title: String(p_title || '').trim(), max: mx, results: next });
        save(); return { id: e.id };
      },
      km_admin_delete_exam({ p_token, p_id }) { auth(p_token, true); const e = db.exams.find(x => x.id === p_id); db.exams = db.exams.filter(x => x.id !== p_id); save(); return { ok: true, paths: release(e ? examPaths(e) : []) }; },
      km_admin_upload_ticket({ p_token, p_exam, p_student }) {
        auth(p_token, true); const e = db.exams.find(x => x.id === p_exam); if (!e) fail('Το διαγώνισμα δεν βρέθηκε.');
        const g = db.groups.find(x => x.id === e.group);
        if (p_student && !(g && g.members.includes(p_student)) && !e.results.some(r => r.student === p_student)) fail('Ο μαθητής δεν ανήκει σε αυτό το τμήμα.');
        const p = 'demo-' + uid() + '.pdf'; grant(p, 'w', 10); return { path: p };
      },
      km_admin_set_file({ p_token, p_exam, p_student, p_path }) {
        auth(p_token, true); if (!demoGrants.has(p_path + '|w')) fail('Το ανέβασμα δεν ολοκληρώθηκε. Δοκιμάστε ξανά.'); demoGrants.delete(p_path + '|w');
        const e = db.exams.find(x => x.id === p_exam); if (!e) fail('Το διαγώνισμα δεν βρέθηκε.'); let old = '';
        if (!p_student) { old = e.paper; e.paper = p_path; }
        else { let r = e.results.find(x => x.student === p_student); if (!r) { r = { student: p_student, score: null, note: '', script: '' }; e.results.push(r); } old = r.script; r.script = p_path; }
        save(); return { ok: true, paths: release([old]) };
      },
      km_admin_remove_file({ p_token, p_exam, p_student }) {
        auth(p_token, true); const e = db.exams.find(x => x.id === p_exam); let old = '';
        if (e && !p_student) { old = e.paper; e.paper = ''; }
        else if (e) { const r = e.results.find(x => x.student === p_student); if (r) { old = r.script; r.script = ''; if (r.score == null && !r.note) e.results.splice(e.results.indexOf(r), 1); } }
        save(); return { ok: true, paths: release([old]) };
      },
      km_admin_save_news({ p_token, p_id, p_group, p_title, p_body }) {
        auth(p_token, true); const title = String(p_title || '').trim(); if (title.length < 2) fail('Γράψτε τίτλο ανακοίνωσης.'); if (p_group && !db.groups.some(g => g.id === p_group)) fail('Το τμήμα δεν βρέθηκε.');
        const row = { group: p_group || null, title, body: String(p_body || '').trim() };
        if (p_id) { const n = db.news.find(x => x.id === p_id); if (!n) fail('Η ανακοίνωση δεν βρέθηκε.'); Object.assign(n, row); } else db.news.push({ id: uid(), date: today(), at: new Date().toISOString(), ...row });
        save(); return { ok: true };
      },
      km_admin_delete_news({ p_token, p_id }) { auth(p_token, true); db.news = db.news.filter(n => n.id !== p_id); save(); return { ok: true }; },
      _reset() { try { localStorage.removeItem(DKEY); } catch (e) {} db = null; demoFiles.clear(); demoGrants.clear(); }
    };
  })();

  const hdr = () => { const h = { apikey: CFG.anonKey }; if (/^eyJ/.test(CFG.anonKey)) h.Authorization = 'Bearer ' + CFG.anonKey; return h; };
  async function call(fn, args) {
    if (!LIVE) return demo[fn](args);
    let r; try { r = await fetch(CFG.url.replace(/\/+$/, '') + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', ...hdr() }, body: JSON.stringify(args) }); }
    catch (e) { throw new Error('Δεν υπάρχει σύνδεση με τον διακομιστή. Δοκιμάστε ξανά σε λίγο.'); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.message && tr(j.message)) || 'Κάτι δεν πήγε καλά. Δοκιμάστε ξανά.');
    if (j && j.error) j.error = tr(j.error);
    return j;
  }

  /* ---------- Χώρος αρχείων: ιδιωτικός, κάθε κίνηση θέλει άδεια που δίνει η βάση ---------- */
  const fileUrl = p => CFG.url.replace(/\/+$/, '') + '/storage/v1/object/km-files/' + encodeURIComponent(p);
  const demoOk = (p, op) => demoGrants.get(p + '|' + op) > Date.now();
  const store = LIVE ? {
    async get(p) { let r; try { r = await fetch(fileUrl(p), { headers: hdr() }); } catch (e) { r = null; } if (!r || !r.ok) throw new Error('Το αρχείο δεν άνοιξε. Δοκιμάστε ξανά.'); return new Blob([await r.arrayBuffer()], { type: 'application/pdf' }); },
    async put(p, f) { let r; try { r = await fetch(fileUrl(p), { method: 'POST', headers: { 'Content-Type': 'application/pdf', ...hdr() }, body: f }); } catch (e) { r = null; } if (!r || !r.ok) throw new Error('Το αρχείο δεν ανέβηκε. Δοκιμάστε ξανά.'); },
    async del(p) { await fetch(fileUrl(p), { method: 'DELETE', headers: hdr() }); }
  } : {
    async get(p) { if (!demoOk(p, 'r')) throw new Error('Το αρχείο δεν άνοιξε. Δοκιμάστε ξανά.'); return demoFiles.get(p) || samplePdf(); },
    async put(p, f) { if (!demoOk(p, 'w')) throw new Error('Το αρχείο δεν ανέβηκε. Δοκιμάστε ξανά.'); demoFiles.set(p, new Blob([f], { type: 'application/pdf' })); },
    async del(p) { if (demoOk(p, 'd')) demoFiles.delete(p); }
  };
  const purge = r => ((r && r.paths) || []).forEach(p => store.del(p).catch(() => {}));
  const checkPdf = f => { if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') throw new Error('Μόνο αρχεία PDF.'); if (f.size > MAXPDF) throw new Error('Το αρχείο ξεπερνά τα 10 MB. Μικρύνετέ το και δοκιμάστε ξανά.'); };

  /* ---------- Κατάσταση ---------- */
  let root, S = null, flash = null;
  try { S = JSON.parse(sessionStorage.getItem('km-portal') || 'null'); } catch (e) {}
  const keep = () => { try { S ? sessionStorage.setItem('km-portal', JSON.stringify(S)) : sessionStorage.removeItem('km-portal'); } catch (e) {} };
  const api = (fn, args = {}) => call(fn, { p_token: S && S.token, ...args });
  const expired = e => /έληξε/.test(e.message);
  async function guard(fn) { try { await fn(); } catch (e) { if (expired(e)) { S = null; keep(); viewLogin(e.message); } else showErr(e.message); } }
  const showErr = m => { const el = root.querySelector('[data-err]'); if (el) { el.textContent = m; el.hidden = false; el.scrollIntoView({ block: 'nearest' }); } else alert(m); };
  const okMsg = m => `<p class="pt-ok" role="status">${m}</p>`;
  const banner = () => LIVE ? '' : `<p class="pt-demo"><b>Δοκιμαστική λειτουργία.</b> Τα στοιχεία είναι πλασματικά και μένουν μόνο σε αυτόν τον browser. Η πραγματική λειτουργία ξεκινά όταν συνδεθεί η βάση του φροντιστηρίου. <button type="button" class="link" data-act="demo-reset">Επαναφορά δείγματος</button></p>`;
  const bar = (title, sub) => `<div class="pt-bar"><div><p class="eyebrow">${esc(S.role === 'parent' ? S.name : ROLE[S.role] + ' · ' + S.name)}</p><h1>${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}</div><div class="pt-bar__act"><button type="button" class="btn btn--ghost" data-act="pw">Αλλαγή κωδικού</button><button type="button" class="btn btn--ghost" data-act="logout">Έξοδος</button></div></div>`;
  const opts = (arr, sel, empty) => arr.map(v => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(v || empty || '')}</option>`).join('');
  const subjectList = `<datalist id="ptSubjects">${SUBJECTS.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
  const credBox = (title, accounts) => `<div class="pt-cred" role="status"><strong>${esc(title)}</strong><p>Δώστε τα στοιχεία στον καθένα. Οι προσωρινοί κωδικοί φαίνονται μόνο τώρα και αλλάζουν στην πρώτη είσοδο.</p>
    <dl>${accounts.map(a => `<div><dt>${esc(ROLE[a.role] || 'Λογαριασμός')}</dt><dd>Όνομα χρήστη <code>${esc(a.username)}</code> · Προσωρινός κωδικός <code>${esc(a.password)}</code></dd></div>`).join('')}</dl>
    <button type="button" class="btn btn--light" data-act="copy" data-text="${esc(accounts.map(a => `${ROLE[a.role] || 'Λογαριασμός'}: όνομα χρήστη ${a.username}, προσωρινός κωδικός ${a.password}`).join('\n') + '\nΕίσοδος: ' + location.origin + location.pathname + '#goneis')}">Αντιγραφή για αποστολή</button></div>`;
  const fileBtn = (exam, kind, student, label) => `<button type="button" class="pt-file" data-act="file" data-exam="${esc(exam)}" data-kind="${kind}" data-student="${esc(student || '')}"><svg class="ic" aria-hidden="true"><use href="#i-test"/></svg>${label}</button>`;

  /* ---------- Είσοδος ---------- */
  function viewLogin(msg) {
    root.innerHTML = `<div class="pt-login">
      <svg class="icon icon--blue icon--xl"><use href="#i-lock"/></svg>
      <p class="eyebrow">Περιοχή γονέων και μαθητών</p>
      <h1>Τα διαγωνίσματα και οι βαθμοί σας</h1>
      <p class="sub">Κάθε γονέας και κάθε μαθητής έχει δικό του κωδικό και βλέπει μόνο τον δικό του φάκελο: βαθμούς, σχόλια καθηγητή, τα διαγωνίσματα σε PDF, το πρόγραμμα και τις ανακοινώσεις. Τα στοιχεία εισόδου τα δίνει η γραμματεία του φροντιστηρίου.</p>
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

  /* ---------- Κομμάτια του φακέλου μαθητή ---------- */
  let PT = [], fsub = '';
  const n20 = t => t.score / t.max * 20;
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  function chart(tests) {
    if (tests.length < 2) return `<p class="note">Το γράφημα εμφανίζεται από το δεύτερο διαγώνισμα και μετά.</p>`;
    const n = tests.length, x = i => 46 + i * (260 / Math.max(1, n - 1)), y = t => 150 - n20(t) * 6.6;
    return `<div class="chart"><svg viewBox="0 0 320 172" role="img" aria-label="Πορεία βαθμών, με άριστα το 20">${[5, 10, 15, 20].map(v => `<line x1="30" x2="316" y1="${150 - v * 6.6}" y2="${150 - v * 6.6}" class="grid"/><text x="24" y="${153 - v * 6.6}" class="ax">${v}</text>`).join('')}
      <polyline class="line" points="${tests.map((t, i) => x(i) + ',' + y(t)).join(' ')}"/>${tests.map((t, i) => `<circle cx="${x(i)}" cy="${y(t)}" r="5" class="pt"><title>${esc(t.subject)} · ${num(t.score)}/${num(t.max)}</title></circle>${n <= 8 ? `<text x="${x(i)}" y="${y(t) - 10}" class="val">${num(n20(t))}</text><text x="${x(i)}" y="166" class="ax ax--x">${fmtDate(t.date).slice(0, 5)}</text>` : ''}`).join('')}</svg></div>`;
  }
  function progress() {
    const scored = PT.filter(t => t.score != null);
    if (!scored.length) return `<p class="pt-empty">Μόλις μπει ο πρώτος βαθμός, θα φανεί εδώ η πορεία.</p>`;
    const subs = [...new Set(scored.map(t => t.subject))], sel = subs.includes(fsub) ? fsub : '', list = sel ? scored.filter(t => t.subject === sel) : scored, v = list.map(n20);
    const chips = subs.length < 2 ? '' : `<div class="chips pt-subs" role="group" aria-label="Μάθημα">${['', ...subs].map(s => `<button type="button" class="chip${s === sel ? ' is-picked' : ''}" data-act="sub" data-sub="${esc(s)}" aria-pressed="${s === sel}">${esc(s || 'Όλα τα μαθήματα')}${s ? ' · ' + num(mean(scored.filter(t => t.subject === s).map(n20)).toFixed(1)) : ''}</button>`).join('')}</div>`;
    return chips + `<div class="pt-stats"><div><strong>${list.length}</strong><span>διαγωνίσματα</span></div><div><strong>${num(mean(v).toFixed(1))}</strong><span>μέσος όρος στα 20</span></div><div><strong>${num(v[v.length - 1].toFixed(1))}</strong><span>το πιο πρόσφατο</span></div></div>` + chart(list);
  }
  function testCards(tests, sid) {
    if (!tests.length) return `<p class="pt-empty">Δεν έχει καταχωρηθεί ακόμη διαγώνισμα.</p>`;
    return `<ul class="pt-tests">${tests.slice().reverse().map(t => `<li class="pt-test"><div class="pt-test__head"><div><b>${esc(t.subject)}</b>${t.title ? ' · ' + esc(t.title) : ''}<small>${fmtDate(t.date)} · ${esc(t.group)}</small></div>${t.score == null ? `<span class="pt-noscore">Χωρίς βαθμό</span>` : `<span class="pt-mark"><b class="pt-score">${num(t.score)}</b><small>/${num(t.max)}</small></span>`}</div>
      ${t.note ? `<p class="pt-note"><b>Σχόλιο καθηγητή</b>${esc(t.note)}</p>` : ''}${t.paper || t.script ? `<div class="pt-row">${t.paper ? fileBtn(t.id, 'paper', sid, 'Τα θέματα (PDF)') : ''}${t.script ? fileBtn(t.id, 'script', sid, 'Το διορθωμένο γραπτό (PDF)') : ''}</div>` : ''}</li>`).join('')}</ul>`;
  }
  function schedule(groups) {
    const rows = []; groups.forEach(g => g.slots.forEach(s => rows.push({ ...s, g })));
    if (!rows.length) return '';
    return `<ul class="pt-sched">${DAYS.map((d, i) => { const r = rows.filter(x => x.day === i + 1).sort((a, b) => a.start < b.start ? -1 : 1); return r.length ? `<li><b>${d}</b><div>${r.map(x => `<span><time>${esc(x.start)}–${esc(x.end)}</time> ${esc(x.g.subject || x.g.name)}${x.g.teacher ? ` <small>${esc(x.g.teacher)}</small>` : ''}</span>`).join('')}</div></li>` : ''; }).join('')}</ul>`;
  }
  const newsList = (news, admin) => `<ul class="pt-news">${news.map(n => `<li><small>${fmtDate(n.date)} · ${n.group ? esc(n.group) : 'Προς όλους'}</small><b>${esc(n.title)}</b>${n.body ? `<p>${esc(n.body)}</p>` : ''}${admin ? `<div class="pt-row"><button type="button" class="link" data-act="n-edit" data-id="${esc(n.id)}">Αλλαγή</button><button type="button" class="link pt-del" data-act="n-del" data-id="${esc(n.id)}">Διαγραφή</button></div>` : ''}</li>`).join('')}</ul>`;

  /* ---------- Φάκελος μαθητή (γονέας, μαθητής) ---------- */
  async function viewFamily() {
    const f = await api('km_my_file'), s = f.student, sch = schedule(f.groups); PT = f.tests; fsub = '';
    const side = (f.news.length ? `<section class="pc"><h2>Ανακοινώσεις</h2>${newsList(f.news, false)}</section>` : '') + (sch ? `<section class="pc"><h2>Εβδομαδιαίο πρόγραμμα</h2>${sch}</section>` : '');
    root.innerHTML = banner() + bar(esc(s.name), esc([s.cls, s.track && s.track + ' κατεύθυνση'].filter(Boolean).join(' · '))) +
      `<div class="pt-grid ${side ? 'pt-grid--admin' : ''}"><section class="pc"><h2>Η πορεία</h2><div data-prog>${progress()}</div></section>${side ? `<div class="pt-col">${side}</div>` : ''}
       <section class="pc pc--wide"><h2>Διαγωνίσματα, βαθμοί και σχόλια</h2><p class="pt-err" data-err hidden></p>${testCards(f.tests)}</section></div>
       <p class="note">Βλέπετε μόνο τον δικό σας φάκελο. Για οποιαδήποτε απορία: <a href="tel:+306972882736">697 288 2736</a>.</p>`;
  }

  /* ---------- Διαχείριση: αρχική με καρτέλες ---------- */
  let cur = null, tab = 'groups', O = null;
  const TABS = [['groups', 'Τμήματα'], ['students', 'Μαθητές'], ['news', 'Ανακοινώσεις'], ['admins', 'Διαχειρίστριες']];
  async function viewAdmin(editNews) {
    cur = null; O = await api('km_admin_overview'); const o = O, n = editNews ? o.news.find(x => x.id === editNews) : null;
    const panel = tab === 'groups' ? `
        <section class="pc"><h2>Νέο τμήμα</h2><form class="pt-form" data-form="add-group" novalidate>
          <label>Όνομα τμήματος<input name="name" required maxlength="80" autocomplete="off" placeholder="π.χ. Γ΄ Λυκείου · Αρχαία · Τμήμα 1"></label>
          <div class="pt-row2"><label>Μάθημα<input name="subject" list="ptSubjects" maxlength="60">${subjectList}</label><label>Καθηγητής (προαιρετικά)<input name="teacher" maxlength="80" autocomplete="off"></label></div>
          <p class="pt-err" data-err hidden></p>
          <button class="btn btn--primary" type="submit">Δημιουργία τμήματος</button>
          <p class="note">Στο επόμενο βήμα βάζετε τους μαθητές και τις ώρες του τμήματος.</p></form></section>
        <section class="pc"><h2>Τμήματα <small>(${o.groups.length})</small></h2>
          <input class="pt-search" type="search" placeholder="Αναζήτηση τμήματος" aria-label="Αναζήτηση τμήματος" data-search>
          <ul class="pt-list" data-list>${o.groups.map(g => `<li data-q="${esc((g.name + ' ' + g.subject + ' ' + g.teacher).toLowerCase())}"><button type="button" data-act="g-open" data-id="${esc(g.id)}"><b>${esc(g.name)}</b><span>${esc([g.subject, g.teacher].filter(Boolean).join(' · '))}</span><small>${g.members} μαθ. · ${g.exams} διαγων.</small></button></li>`).join('') || '<li class="pt-empty">Δεν υπάρχει ακόμη τμήμα. Ξεκινήστε από το «Νέο τμήμα».</li>'}</ul></section>`
      : tab === 'students' ? `
        <section class="pc"><h2>Νέος μαθητής</h2><form class="pt-form" data-form="add-student" novalidate>
          <label>Ονοματεπώνυμο μαθητή<input name="name" required maxlength="80" autocomplete="off"></label>
          <div class="pt-row2"><label>Τάξη<select name="cls">${opts(CLS, 'Α΄ Λυκείου')}</select></label><label>Κατεύθυνση<select name="track">${opts(TRACKS, '', 'Δεν ισχύει ακόμη')}</select></label></div>
          <p class="pt-err" data-err hidden></p>
          <button class="btn btn--primary" type="submit">Άνοιγμα φακέλου και κωδικών</button>
          <p class="note">Φτιάχνονται αυτόματα δύο λογαριασμοί: ένας για τον μαθητή και ένας για τον γονέα.</p></form></section>
        <section class="pc"><h2>Μαθητές <small>(${o.students.length})</small></h2>
          <input class="pt-search" type="search" placeholder="Αναζήτηση με όνομα ή τάξη" aria-label="Αναζήτηση μαθητή" data-search>
          <ul class="pt-list" data-list>${o.students.map(s => `<li data-q="${esc((s.name + ' ' + s.cls + ' ' + s.track).toLowerCase())}"><button type="button" data-act="open" data-id="${esc(s.id)}"><b>${esc(s.name)}</b><span>${esc([s.cls, s.track].filter(Boolean).join(' · '))}</span><small>${s.groups} τμήμ. · ${s.tests} διαγων.</small></button></li>`).join('') || '<li class="pt-empty">Δεν υπάρχει ακόμη μαθητής. Ξεκινήστε από το «Νέος μαθητής».</li>'}</ul></section>`
      : tab === 'news' ? `
        <section class="pc" id="ptNewsForm"><h2>${n ? 'Αλλαγή ανακοίνωσης' : 'Νέα ανακοίνωση'}</h2><form class="pt-form" data-form="news" data-id="${n ? esc(n.id) : ''}" novalidate>
          <label>Τίτλος<input name="title" required maxlength="120" value="${n ? esc(n.title) : ''}"></label>
          <label>Κείμενο (προαιρετικά)<textarea name="body" rows="4" maxlength="2000">${n ? esc(n.body) : ''}</textarea></label>
          <label>Ποιοι τη βλέπουν<select name="group"><option value="">Όλοι οι γονείς και μαθητές</option>${o.groups.map(g => `<option value="${esc(g.id)}"${n && n.group_id === g.id ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</select></label>
          <p class="pt-err" data-err hidden></p>
          <div class="pt-row"><button class="btn btn--primary" type="submit">${n ? 'Αποθήκευση αλλαγών' : 'Δημοσίευση'}</button>${n ? '<button type="button" class="btn btn--ghost" data-act="n-cancel">Άκυρο</button>' : ''}</div></form></section>
        <section class="pc"><h2>Ανακοινώσεις <small>(${o.news.length})</small></h2>${o.news.length ? newsList(o.news, true) : '<p class="pt-empty">Δεν υπάρχει ακόμη ανακοίνωση.</p>'}</section>`
      : `
        <section class="pc pc--wide"><h2>Διαχειρίστριες</h2><ul class="pt-accs">${o.admins.map(a => `<li><span><b>${esc(a.name)}</b> <code>${esc(a.username)}</code>${a.me ? ' · εσείς' : ''}</span>${a.me ? '' : `<button type="button" class="link" data-act="reset" data-id="${esc(a.id)}" data-name="${esc(a.name)}">Νέος προσωρινός κωδικός</button>`}</li>`).join('')}</ul><p class="note">Αν μία από εσάς ξεχάσει τον κωδικό της, της βγάζει καινούριο οποιαδήποτε από τις άλλες δύο.</p></section>`;
    root.innerHTML = banner() + bar('Διαχείριση', 'Τμήματα, μαθητές και κωδικοί, διαγωνίσματα με βαθμούς και σχόλια, ανακοινώσεις.') + (flash || '') +
      `<div class="pt-tabs" role="group" aria-label="Ενότητες διαχείρισης">${TABS.map(([k, l]) => `<button type="button" class="pt-tab${k === tab ? ' is-on' : ''}" data-act="tab" data-tab="${k}" aria-pressed="${k === tab}">${l}</button>`).join('')}</div>
       <div class="pt-grid pt-grid--admin">${panel}</div>`;
    flash = null;
  }

  /* ---------- Διαχείριση: φάκελος μαθητή ---------- */
  async function viewStudent(id) {
    const f = await api('km_admin_student', { p_student: id }), s = f.student; cur = { type: 'student', id, f }; tab = 'students'; PT = f.tests; fsub = '';
    root.innerHTML = banner() + `<button type="button" class="back pt-back" data-act="home">← Όλοι οι μαθητές</button>` + bar(esc(s.name), esc([s.cls, s.track && s.track + ' κατεύθυνση'].filter(Boolean).join(' · '))) + (flash || '') +
      `<div class="pt-grid pt-grid--admin">
        <section class="pc"><h2>Η πορεία</h2><div data-prog>${progress()}</div>
          <h2>Τμήματα</h2>${f.groups.length ? `<div class="chips">${f.groups.map(g => `<button type="button" class="chip" data-act="g-open" data-id="${esc(g.id)}">${esc(g.name)}</button>`).join('')}</div>` : '<p class="pt-empty">Δεν ανήκει ακόμη σε τμήμα. Βάλτε τον από την καρτέλα «Τμήματα».</p>'}</section>
        <section class="pc"><h2>Κωδικοί πρόσβασης</h2><ul class="pt-accs">${f.accounts.map(a => `<li><span><b>${esc(ROLE[a.role])}</b> <code>${esc(a.username)}</code>${a.pending ? ' <em>δεν έχει μπει ακόμη</em>' : ''}</span><button type="button" class="link" data-act="reset" data-id="${esc(a.id)}" data-name="${esc(ROLE[a.role])}">Νέος προσωρινός κωδικός</button></li>`).join('')}</ul>
          <h2>Στοιχεία μαθητή</h2><form class="pt-form" data-form="edit-student" novalidate><label>Ονοματεπώνυμο<input name="name" required maxlength="80" value="${esc(s.name)}"></label>
            <div class="pt-row2"><label>Τάξη<select name="cls">${opts(CLS.includes(s.cls) ? CLS : [s.cls, ...CLS], s.cls)}</select></label><label>Κατεύθυνση<select name="track">${opts(TRACKS.includes(s.track) ? TRACKS : [s.track, ...TRACKS], s.track, 'Δεν ισχύει ακόμη')}</select></label></div>
            <p class="pt-err" data-err hidden></p>
            <div class="pt-row"><button class="btn btn--light" type="submit">Αποθήκευση στοιχείων</button><button type="button" class="link pt-del" data-act="s-del">Διαγραφή μαθητή</button></div></form></section>
        <section class="pc pc--wide"><h2>Διαγωνίσματα, βαθμοί και σχόλια</h2><p class="note">Έτσι τα βλέπουν ο μαθητής και ο γονέας. Οι βαθμοί περνιούνται από το τμήμα.</p>${testCards(f.tests, id)}</section>
      </div>`;
    flash = null;
  }

  /* ---------- Διαχείριση: τμήμα και τα διαγωνίσματά του ---------- */
  const slotRow = s => `<div class="pt-slot"><select name="day" aria-label="Ημέρα">${DAYS.map((d, i) => `<option value="${i + 1}"${s && s.day === i + 1 ? ' selected' : ''}>${d}</option>`).join('')}</select><input type="time" name="start" aria-label="Ώρα έναρξης" value="${s ? esc(s.start) : ''}"><input type="time" name="end" aria-label="Ώρα λήξης" value="${s ? esc(s.end) : ''}"><button type="button" class="link pt-del" data-act="slot-del" aria-label="Αφαίρεση ώρας">Αφαίρεση</button></div>`;
  async function viewGroup(id, editExam) {
    const f = await api('km_admin_group', { p_group: id }), g = f.group; if (!O) O = await api('km_admin_overview');
    cur = { type: 'group', id, f }; tab = 'groups';
    const x = editExam ? f.exams.find(e => e.id === editExam) : null, inGroup = new Set(f.members.map(m => m.id));
    const people = f.members.map(m => ({ id: m.id, name: m.name })); if (x) x.results.forEach(r => { if (!inGroup.has(r.student)) people.push({ id: r.student, name: r.name }); });
    const res = sid => (x && x.results.find(r => r.student === sid)) || {};
    const examForm = !people.length ? `<p class="pt-empty">Βάλτε πρώτα μαθητές στο τμήμα, από τα «Στοιχεία τμήματος» πιο κάτω.</p>` : `<form class="pt-form" data-form="exam" data-id="${x ? esc(x.id) : ''}" novalidate>
          <div class="pt-row2"><label>Ημερομηνία<input name="date" type="date" required value="${x ? esc(String(x.date).slice(0, 10)) : today()}"></label><label>Μάθημα<input name="subject" list="ptSubjects" required maxlength="60" value="${esc(x ? x.subject : g.subject)}">${subjectList}</label></div>
          <div class="pt-row2"><label>Τίτλος διαγωνίσματος (προαιρετικά)<input name="title" maxlength="120" value="${x ? esc(x.title) : ''}"></label><label>Με άριστα<input name="max" type="number" inputmode="decimal" min="1" step="1" required value="${x ? esc(x.max) : 20}"></label></div>
          <label>Τα θέματα σε PDF, κοινά για όλο το τμήμα (προαιρετικά)<input name="paper" type="file" accept="application/pdf,.pdf"></label>${x && x.paper ? '<p class="note">Υπάρχει ήδη αρχείο θεμάτων. Αν διαλέξετε νέο, αντικαθιστά το παλιό.</p>' : ''}
          <div class="pt-res">${people.map(p => { const r = res(p.id); return `<fieldset class="pt-res__row" data-person="${esc(p.id)}"><legend>${esc(p.name)}</legend>
            <label>Βαθμός<input name="score_${esc(p.id)}" type="number" inputmode="decimal" min="0" step="0.1" value="${r.score == null ? '' : esc(r.score)}"></label>
            <label>Σχόλιο καθηγητή<textarea name="note_${esc(p.id)}" rows="2" maxlength="600">${esc(r.note || '')}</textarea></label>
            <label>Διορθωμένο γραπτό σε PDF${r.script ? ' (υπάρχει ήδη, νέο αρχείο το αντικαθιστά)' : ''}<input name="script_${esc(p.id)}" type="file" accept="application/pdf,.pdf"></label></fieldset>`; }).join('')}</div>
          <p class="note">Αφήστε κενό τον βαθμό για όποιον δεν έγραψε. Κάθε μαθητής και ο γονέας του βλέπουν μόνο τον δικό τους βαθμό, το δικό τους σχόλιο και το δικό τους γραπτό.</p>
          <p class="pt-err" data-err hidden></p>
          <div class="pt-row"><button class="btn btn--primary" type="submit">${x ? 'Αποθήκευση αλλαγών' : 'Καταχώρηση διαγωνίσματος'}</button>${x ? '<button type="button" class="btn btn--ghost" data-act="x-cancel">Άκυρο</button>' : ''}</div></form>`;
    const exams = !f.exams.length ? '<p class="pt-empty">Δεν έχει καταχωρηθεί ακόμη διαγώνισμα σε αυτό το τμήμα.</p>' : `<ul class="pt-tests">${f.exams.map(e => `<li class="pt-test"><div class="pt-test__head"><div><b>${esc(e.subject)}</b>${e.title ? ' · ' + esc(e.title) : ''}<small>${fmtDate(e.date)} · με άριστα το ${num(e.max)}</small></div><span class="pt-row"><button type="button" class="link" data-act="x-edit" data-id="${esc(e.id)}">Αλλαγή</button><button type="button" class="link pt-del" data-act="x-del" data-id="${esc(e.id)}">Διαγραφή</button></span></div>
        ${e.paper ? `<div class="pt-row">${fileBtn(e.id, 'paper', '', 'Τα θέματα (PDF)')}<button type="button" class="link pt-del" data-act="f-del" data-exam="${esc(e.id)}" data-student="">Αφαίρεση αρχείου</button></div>` : ''}
        ${e.results.length ? `<div class="pt-tablewrap"><table class="pt-table"><thead><tr><th>Μαθητής</th><th class="r">Βαθμός</th><th>Σχόλιο καθηγητή</th><th>Γραπτό</th></tr></thead><tbody>${e.results.map(r => `<tr><td><b>${esc(r.name)}</b></td><td class="r">${r.score == null ? '–' : `<b class="pt-score">${num(r.score)}</b><small>/${num(e.max)}</small>`}</td><td>${esc(r.note)}</td><td>${r.script ? `${fileBtn(e.id, 'script', r.student, 'PDF')} <button type="button" class="link pt-del" data-act="f-del" data-exam="${esc(e.id)}" data-student="${esc(r.student)}">Αφαίρεση</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="pt-empty">Δεν έχει περαστεί βαθμός.</p>'}</li>`).join('')}</ul>`;
    root.innerHTML = banner() + `<button type="button" class="back pt-back" data-act="home">← Όλα τα τμήματα</button>` + bar(esc(g.name), esc([g.subject, g.teacher].filter(Boolean).join(' · '))) + (flash || '') +
      `<div class="pt-grid">
        <section class="pc" id="ptExamForm"><h2>${x ? 'Αλλαγή διαγωνίσματος' : 'Νέο διαγώνισμα τμήματος'}</h2>${examForm}</section>
        <section class="pc"><h2>Διαγωνίσματα του τμήματος <small>(${f.exams.length})</small></h2>${exams}</section>
        <section class="pc"><h2>Στοιχεία τμήματος</h2><form class="pt-form" data-form="group" novalidate>
          <label>Όνομα τμήματος<input name="name" required maxlength="80" value="${esc(g.name)}"></label>
          <div class="pt-row2"><label>Μάθημα<input name="subject" list="ptSubjects" maxlength="60" value="${esc(g.subject)}"></label><label>Καθηγητής (προαιρετικά)<input name="teacher" maxlength="80" value="${esc(g.teacher)}"></label></div>
          <fieldset class="pt-box"><legend>Μαθητές του τμήματος</legend>
            <input class="pt-search" type="search" placeholder="Αναζήτηση με όνομα ή τάξη" aria-label="Αναζήτηση μαθητή" data-search>
            <ul class="pt-checks" data-list>${O.students.map(s => `<li data-q="${esc((s.name + ' ' + s.cls + ' ' + s.track).toLowerCase())}"><label><input type="checkbox" name="member" value="${esc(s.id)}"${inGroup.has(s.id) ? ' checked' : ''}><span>${esc(s.name)}</span><small>${esc(s.cls)}</small></label></li>`).join('') || '<li class="pt-empty">Ανοίξτε πρώτα φακέλους μαθητών από την καρτέλα «Μαθητές».</li>'}</ul></fieldset>
          <fieldset class="pt-box"><legend>Εβδομαδιαίο πρόγραμμα</legend><div data-slots>${f.slots.map(slotRow).join('')}</div>
            <button type="button" class="btn btn--light" data-act="slot-add">Προσθήκη ώρας</button></fieldset>
          <p class="pt-err" data-err hidden></p>
          <div class="pt-row"><button class="btn btn--primary" type="submit">Αποθήκευση τμήματος</button><button type="button" class="link pt-del" data-act="g-del">Διαγραφή τμήματος</button></div></form></section>
      </div>`;
    flash = null;
    if (x) root.querySelector('#ptExamForm').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  async function home() { if (!S) return viewLogin(); if (S.must_change) return viewChange(true); await guard(S.role === 'admin' ? viewAdmin : viewFamily); }
  const back = () => !cur ? viewAdmin() : cur.type === 'group' ? viewGroup(cur.id) : viewStudent(cur.id);

  /* ---------- Αρχεία ---------- */
  async function openFile(exam, kind, student) {
    /* το παράθυρο ανοίγει αμέσως με το κλικ, αλλιώς ο browser το κόβει ως αναδυόμενο */
    const w = window.open('', '_blank');
    try {
      if (w) w.document.title = 'PDF';
      const t = await api('km_file_ticket', { p_exam: exam, p_kind: kind, p_student: student || null });
      const u = URL.createObjectURL(await store.get(t.path));
      if (w) w.location.href = u; else { const a = document.createElement('a'); a.href = u; a.download = kind + '.pdf'; document.body.appendChild(a); a.click(); a.remove(); }
      setTimeout(() => URL.revokeObjectURL(u), 120000);
    } catch (e) { if (w) w.close(); throw e; }
  }
  async function upload(exam, student, f) {
    const t = await api('km_admin_upload_ticket', { p_exam: exam, p_student: student });
    await store.put(t.path, f);
    purge(await api('km_admin_set_file', { p_exam: exam, p_student: student, p_path: t.path }));
  }

  /* ---------- Ενέργειες ---------- */
  async function onSubmit(e) {
    const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    const fd = new FormData(f), v = Object.fromEntries(fd), kind = f.dataset.form, err = f.querySelector('[data-err]'); if (err) err.hidden = true;
    const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    try {
      if (kind === 'login') {
        if (!v.u.trim() || !v.p) throw new Error('Γράψτε όνομα χρήστη και κωδικό.');
        const r = await call('km_login', { p_username: v.u, p_password: v.p }); if (r.error) throw new Error(r.error);
        S = r; keep(); tab = 'groups'; await home();
      } else if (kind === 'change') {
        if (v.n1 !== v.n2) throw new Error('Οι δύο νέοι κωδικοί δεν είναι ίδιοι.');
        await api('km_change_password', { p_old: v.old, p_new: v.n1 }); S.must_change = false; keep();
        flash = okMsg('Ο κωδικός άλλαξε.'); await home();
        if (S && S.role !== 'admin') root.insertAdjacentHTML('afterbegin', okMsg('Ο κωδικός άλλαξε.'));
      } else if (kind === 'add-student') {
        const r = await api('km_admin_add_student', { p_name: v.name, p_cls: v.cls, p_track: v.track });
        flash = credBox('Άνοιξε ο φάκελος: ' + r.name, r.accounts); await viewStudent(r.id);
      } else if (kind === 'edit-student') {
        await api('km_admin_update_student', { p_student: cur.id, p_name: v.name, p_cls: v.cls, p_track: v.track });
        flash = okMsg('Τα στοιχεία αποθηκεύτηκαν.'); await viewStudent(cur.id);
      } else if (kind === 'add-group') {
        const r = await api('km_admin_save_group', { p_id: null, p_name: v.name, p_subject: v.subject, p_teacher: v.teacher, p_members: null, p_slots: null });
        flash = okMsg('Το τμήμα δημιουργήθηκε. Βάλτε τώρα τους μαθητές και τις ώρες του, στα «Στοιχεία τμήματος».'); await viewGroup(r.id);
      } else if (kind === 'group') {
        const days = fd.getAll('day'), st = fd.getAll('start'), en = fd.getAll('end'), slots = [];
        days.forEach((d, i) => { if (!st[i] && !en[i]) return; if (!st[i] || !en[i] || en[i] <= st[i]) throw new Error('Ελέγξτε τις ώρες του προγράμματος: η λήξη πρέπει να είναι μετά την έναρξη.'); slots.push({ day: +d, start: st[i], end: en[i] }); });
        await api('km_admin_save_group', { p_id: cur.id, p_name: v.name, p_subject: v.subject, p_teacher: v.teacher, p_members: fd.getAll('member'), p_slots: slots });
        O = null; flash = okMsg('Το τμήμα αποθηκεύτηκε.'); await viewGroup(cur.id);
      } else if (kind === 'exam') {
        const files = [], mx = +v.max || 20, paper = fd.get('paper');
        if (paper && paper.size) { checkPdf(paper); files.push([null, paper]); }
        const results = [...f.querySelectorAll('[data-person]')].map(el => {
          const id = el.dataset.person, raw = String(fd.get('score_' + id) || '').trim().replace(',', '.'), sc = raw === '' ? null : +raw, fl = fd.get('script_' + id);
          if (sc != null && (isNaN(sc) || sc < 0 || sc > mx)) throw new Error('Ο βαθμός πρέπει να είναι από 0 έως το άριστα.');
          if (fl && fl.size) { checkPdf(fl); files.push([id, fl]); }
          return { student: id, score: sc, note: fd.get('note_' + id) || '' };
        });
        const r = await api('km_admin_save_exam', { p_group: cur.id, p_id: f.dataset.id || null, p_date: v.date || null, p_subject: v.subject, p_title: v.title, p_max: mx, p_results: results });
        let bad = 0;
        for (const [sid, fl] of files) { btn.textContent = 'Ανεβαίνουν τα αρχεία…'; try { await upload(r.id, sid, fl); } catch (x) { if (expired(x)) throw x; bad++; } }
        flash = okMsg('Το διαγώνισμα αποθηκεύτηκε. Οι μαθητές και οι γονείς το βλέπουν ήδη.') + (bad ? `<p class="pt-err" role="alert">Κάποιο αρχείο δεν ανέβηκε. Πατήστε «Αλλαγή» στο διαγώνισμα και διαλέξτε το ξανά.</p>` : '');
        await viewGroup(cur.id);
      } else if (kind === 'news') {
        await api('km_admin_save_news', { p_id: f.dataset.id || null, p_group: v.group || null, p_title: v.title, p_body: v.body });
        flash = okMsg('Η ανακοίνωση αποθηκεύτηκε.'); await viewAdmin();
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
    if (act === 'home') return guard(home);
    if (act === 'tab') { tab = b.dataset.tab; return guard(() => viewAdmin()); }
    if (act === 'sub') { fsub = b.dataset.sub; const p = root.querySelector('[data-prog]'); if (p) p.innerHTML = progress(); return; }
    if (act === 'file') return guard(() => openFile(b.dataset.exam, b.dataset.kind, b.dataset.student));
    if (act === 'open') return guard(() => viewStudent(b.dataset.id));
    if (act === 'g-open') return guard(() => viewGroup(b.dataset.id));
    if (act === 'x-edit') return guard(() => viewGroup(cur.id, b.dataset.id));
    if (act === 'x-cancel') return guard(() => viewGroup(cur.id));
    if (act === 'n-edit') return guard(async () => { await viewAdmin(b.dataset.id); root.querySelector('#ptNewsForm').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    if (act === 'n-cancel') return guard(() => viewAdmin());
    if (act === 'slot-add') { root.querySelector('[data-slots]').insertAdjacentHTML('beforeend', slotRow(null)); return; }
    if (act === 'slot-del') { b.closest('.pt-slot').remove(); return; }
    if (act === 'x-del') { if (!confirm('Να διαγραφεί αυτό το διαγώνισμα για όλο το τμήμα, μαζί με τους βαθμούς, τα σχόλια και τα αρχεία του; Η διαγραφή δεν αναιρείται.')) return; return guard(async () => { purge(await api('km_admin_delete_exam', { p_id: b.dataset.id })); flash = okMsg('Το διαγώνισμα διαγράφηκε.'); await viewGroup(cur.id); }); }
    if (act === 'f-del') { if (!confirm('Να αφαιρεθεί αυτό το αρχείο PDF;')) return; return guard(async () => { purge(await api('km_admin_remove_file', { p_exam: b.dataset.exam, p_student: b.dataset.student || null })); await viewGroup(cur.id); }); }
    if (act === 'n-del') { if (!confirm('Να διαγραφεί αυτή η ανακοίνωση;')) return; return guard(async () => { await api('km_admin_delete_news', { p_id: b.dataset.id }); await viewAdmin(); }); }
    if (act === 'g-del') { if (!confirm(`Να διαγραφεί το τμήμα «${cur.f.group.name}» μαζί με όλα τα διαγωνίσματα, τους βαθμούς και τα αρχεία του; Οι φάκελοι των μαθητών μένουν. Η διαγραφή δεν αναιρείται.`)) return; return guard(async () => { purge(await api('km_admin_delete_group', { p_group: cur.id })); flash = okMsg('Το τμήμα διαγράφηκε.'); await viewAdmin(); }); }
    if (act === 's-del') { if (!confirm(`Να διαγραφεί ο φάκελος «${cur.f.student.name}» μαζί με τους κωδικούς και όλους τους βαθμούς του; Η διαγραφή δεν αναιρείται.`)) return; return guard(async () => { purge(await api('km_admin_delete_student', { p_student: cur.id })); flash = okMsg('Ο φάκελος διαγράφηκε.'); await viewAdmin(); }); }
    if (act === 'reset') { if (!confirm(`Να βγει νέος προσωρινός κωδικός για «${b.dataset.name}»; Ο παλιός θα πάψει να ισχύει.`)) return; return guard(async () => { const r = await api('km_admin_reset_password', { p_account: b.dataset.id }); flash = credBox('Νέος προσωρινός κωδικός', [{ role: '', username: r.username, password: r.password }]); await back(); root.querySelector('.pt-cred').scrollIntoView({ block: 'center' }); }); }
  }
  function onInput(e) { if (!e.target.matches('[data-search]')) return; const q = e.target.value.trim().toLowerCase(); root.querySelectorAll('[data-list] li[data-q]').forEach(li => li.hidden = !li.dataset.q.includes(q)); }

  window.KMPortal = {
    live: LIVE,
    open(el) { if (!root) { root = el; root.addEventListener('submit', onSubmit); root.addEventListener('click', onClick); root.addEventListener('input', onInput); } home(); }
  };
})();
