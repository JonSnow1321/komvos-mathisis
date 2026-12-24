/* Κόμβος Μάθησης · λειτουργικός έλεγχος της περιοχής γονέων σε δοκιμαστική λειτουργία.
   Τρέχει στην κονσόλα του browser, στη σελίδα #goneis: await KMPortalCheck()
   Περνά από γονέα, διαχείριση και μαθητή, και επαναφέρει το δείγμα στο τέλος. */
window.KMPortalCheck = async function () {
  const out = [], root = document.querySelector('#portal'), wait = ms => new Promise(r => setTimeout(r, ms));
  const ok = (name, c, extra) => out.push((c ? 'PASS ' : 'FAIL ') + name + (c || extra === undefined ? '' : ' -> ' + JSON.stringify(extra)));
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const click = async el => { el.click(); await wait(60); };
  const act = async (a, n) => click($$('[data-act="' + a + '"]')[n || 0]);
  const opened = []; const realOpen = window.open, realConfirm = window.confirm;
  window.open = () => { const w = { document: {}, location: {}, close() { w.closed = true; } }; opened.push(w); return w; };
  window.confirm = () => true;
  const login = async u => { if ($('[data-act=logout]')) await act('logout'); const lf = $('[data-form=login]'); lf.u.value = u; lf.p.value = 'demo-1234'; lf.requestSubmit(); await wait(150); };
  const setFile = (input, name, bytes) => { const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(bytes || 2000)], name, { type: /pdf$/.test(name) ? 'application/pdf' : 'text/plain' })); input.files = dt.files; };
  const submit = async form => { form.requestSubmit(); await wait(250); };
  try {
    if ($('[data-act=logout]')) await act('logout');
    if ($('[data-act=demo-reset]')) await act('demo-reset'); else { localStorage.removeItem('km-portal-demo-v2'); }

    /* γονέας */
    await login('km1001g');
    let txt = root.innerText;
    ok('parent sees five tests', $$('.pt-test').length === 5, $$('.pt-test').length);
    ok('parent sees no other student', !/Ελένη Σ\.|Γιώργος Α\.|Νίκος Κ\./.test(txt));
    ok('parent sees teacher comment', /ξαναδές τις δευτερεύουσες/.test(txt));
    ok('parent sees no classmate comment', !/Σταθερή μετάφραση|λεξιλόγιο/.test(txt));
    ok('schedule shows three days', $$('.pt-sched li').length === 3, $$('.pt-sched li').length);
    ok('news: general and own group', $$('.pt-news li').length === 2, $$('.pt-news li').length);
    ok('chart drawn', !!$('.chart svg polyline'));
    ok('subject chips', $$('.pt-subs .chip').length === 3, $$('.pt-subs .chip').length);
    const all = $('.pt-stats strong').textContent;
    await click($$('.pt-subs .chip')[2]);
    ok('subject filter changes stats', $('.pt-stats strong').textContent !== all && $$('.pt-subs .chip')[2].classList.contains('is-picked'), $('.pt-stats strong').textContent);
    ok('no admin controls for parent', !$('[data-act="x-edit"]') && !$('[data-act=tab]') && !$('input[type=file]'));
    const files = $$('[data-act=file]');
    ok('parent has paper and script buttons', files.filter(b => b.dataset.kind === 'paper').length === 4 && files.filter(b => b.dataset.kind === 'script').length === 3, files.map(b => b.dataset.kind));
    await click(files[0]); await wait(150);
    ok('pdf opens in new tab', opened.length === 1 && /^blob:/.test(opened[0].location.href || ''), opened[0] && opened[0].location);
    const pdf = await (await fetch(opened[0].location.href)).text();
    ok('opened file is a pdf', pdf.startsWith('%PDF-1.4') && pdf.trim().endsWith('%%EOF'));

    /* διαχείριση */
    await login('sofia');
    ok('admin tabs', $$('.pt-tab').length === 4 && $$('.pt-list li').length === 3, $$('.pt-list li').length);
    await act('tab', 1); ok('students tab lists four', $$('.pt-list li').length === 4, $$('.pt-list li').length);
    await act('tab', 2); ok('news tab lists two', $$('.pt-news li').length === 2);
    $('[data-form=news] [name=title]').value = 'Δοκιμαστική ανακοίνωση'; $('[data-form=news] [name=body]').value = 'Πρώτη γραμμή\nΔεύτερη γραμμή';
    await submit($('[data-form=news]')); ok('news added', $$('.pt-news li').length === 3 && /αποθηκεύτηκε/.test($('.pt-ok').textContent));
    await act('tab', 3); ok('admins tab', $$('.pt-accs li').length === 3);
    await act('tab', 0);

    /* νέο τμήμα με μέλη και πρόγραμμα */
    $('[data-form="add-group"] [name=name]').value = 'Γ΄ Λυκείου · Λατινικά · Δοκιμή'; $('[data-form="add-group"] [name=subject]').value = 'Λατινικά';
    await submit($('[data-form="add-group"]'));
    ok('group created and opened', /Λατινικά · Δοκιμή/.test($('.pt-bar h1').textContent) && /Βάλτε πρώτα μαθητές/.test(root.innerText));
    const boxes = $$('[name=member]'); boxes[0].checked = true; boxes[2].checked = true;
    await act('slot-add'); await act('slot-add');
    const sl = $$('.pt-slot'); sl[0].querySelector('[name=day]').value = '3'; sl[0].querySelector('[name=start]').value = '19:00'; sl[0].querySelector('[name=end]').value = '18:00';
    await submit($('[data-form=group]')); ok('bad slot refused', /λήξη/.test($('[data-form=group] [data-err]').textContent) && !$('[data-form=group] [data-err]').hidden);
    $$('.pt-slot')[0].querySelector('[name=end]').value = '20:00';
    await submit($('[data-form=group]'));
    ok('group saved with two members', $$('[data-person]').length === 2 && $$('.pt-slot').length === 1, [$$('[data-person]').length, $$('.pt-slot').length]);

    /* διαγώνισμα τμήματος: κοινά θέματα, χωριστοί βαθμοί, ένα γραπτό */
    const people = $$('[data-person]'), ids = people.map(p => p.dataset.person), names = people.map(p => p.querySelector('legend').textContent);
    const ef = $('[data-form=exam]');
    ef.querySelector('[name=title]').value = 'Κείμενα 1–5';
    ef.querySelector('[name="score_' + ids[0] + '"]').value = '25';
    await submit(ef); ok('grade above max refused', !ef.querySelector('[data-err]').hidden, ef.querySelector('[data-err]').textContent);
    ef.querySelector('[name="score_' + ids[0] + '"]').value = '18.5'; ef.querySelector('[name="note_' + ids[0] + '"]').value = 'Σχόλιο μόνο για τον πρώτο';
    ef.querySelector('[name="score_' + ids[1] + '"]').value = '11'; ef.querySelector('[name="note_' + ids[1] + '"]').value = 'Σχόλιο μόνο για τον δεύτερο';
    setFile(ef.querySelector('[name=paper]'), 'themata.txt');
    await submit(ef); ok('non pdf refused', /PDF/.test(ef.querySelector('[data-err]').textContent) && !ef.querySelector('[data-err]').hidden);
    setFile(ef.querySelector('[name=paper]'), 'themata.pdf'); setFile(ef.querySelector('[name="script_' + ids[0] + '"]'), 'grapto.pdf', 3000);
    await submit(ef); await wait(200);
    ok('exam saved', $$('.pt-test').length === 1 && /αποθηκεύτηκε/.test(($('.pt-ok') || {}).textContent || '') && !$('.pt-err[role=alert]'), root.innerText.slice(0, 300));
    ok('exam shows both grades', $$('.pt-test .pt-table tbody tr').length === 2);
    ok('exam has paper and one script', $$('.pt-test [data-kind=paper]').length === 1 && $$('.pt-test [data-kind=script]').length === 1);
    await click($('.pt-test [data-kind=script]')); await wait(150);
    const up = await (await fetch(opened[opened.length - 1].location.href)).blob(); ok('uploaded script comes back', up.size === 3000, up.size);
    await act('x-edit'); await wait(120);
    const ef2 = $('[data-form=exam]'); ok('edit form prefilled', ef2.dataset.id && ef2.querySelector('[name="score_' + ids[0] + '"]').value === '18.5' && ef2.querySelector('[name=title]').value === 'Κείμενα 1–5');
    ef2.querySelector('[name="score_' + ids[1] + '"]').value = '12'; await submit(ef2); await wait(120);
    ok('edit kept one exam', $$('.pt-test').length === 1 && /12/.test($$('.pt-test tbody tr')[1].textContent), $$('.pt-test').length);

    /* φάκελος μαθητή από τη διαχείριση */
    await act('home'); await act('tab', 1);
    const row = $$('.pt-list button').find(b => b.textContent.includes(names[0])); await click(row); await wait(120);
    ok('admin student file shows new exam', /Κείμενα 1–5/.test(root.innerText) && /Σχόλιο μόνο για τον πρώτο/.test(root.innerText) && !/Σχόλιο μόνο για τον δεύτερο/.test(root.innerText));
    ok('admin student file lists groups', $$('.chips [data-act="g-open"]').length >= 1);

    /* νέος μαθητής: προσωρινοί κωδικοί, υποχρεωτική αλλαγή */
    await act('home'); await act('tab', 1);
    $('[data-form="add-student"] [name=name]').value = 'Δοκιμή Ελέγχου'; await submit($('[data-form="add-student"]'));
    const codes = $$('.pt-cred code').map(c => c.textContent); ok('new student gets two accounts', codes.length === 4, codes.length);
    await act('logout');
    $('[data-form=login] [name=u]').value = codes[0]; $('[data-form=login] [name=p]').value = codes[1]; await submit($('[data-form=login]'));
    ok('first login forces password change', !!$('[data-form=change]'));
    const cf = $('[data-form=change]'); cf.querySelector('[name=old]').value = codes[1]; cf.querySelector('[name=n1]').value = 'neoskodikos1'; cf.querySelector('[name=n2]').value = 'neoskodikos1'; await submit(cf);
    ok('new student sees empty file and general news', /Δοκιμή Ελέγχου/.test($('.pt-bar h1').textContent) && $$('.pt-test').length === 0 && $$('.pt-news li').length === 2, $$('.pt-news li').length);

    /* οι δύο μαθητές του νέου τμήματος: ο καθένας μόνο τα δικά του */
    const users = { 'Μαρία Π. (δείγμα)': 'km1001m', 'Ελένη Σ. (δείγμα)': 'km1003m', 'Γιώργος Α. (δείγμα)': 'km1004m', 'Νίκος Κ. (δείγμα)': 'km1002m' };
    await login(users[names[0]]); txt = root.innerText;
    ok('first student: own grade, comment, script', /18,5/.test(txt) && /Σχόλιο μόνο για τον πρώτο/.test(txt) && !/Σχόλιο μόνο για τον δεύτερο/.test(txt) && $$('.pt-test')[0].querySelectorAll('[data-act=file]').length === 2);
    await login(users[names[1]]); txt = root.innerText;
    ok('second student: own grade, no script of the other', /Σχόλιο μόνο για τον δεύτερο/.test(txt) && !/Σχόλιο μόνο για τον πρώτο/.test(txt) && !/18,5/.test(txt) && $$('.pt-test')[0].querySelectorAll('[data-act=file]').length === 1, $$('.pt-test')[0].innerText);
    ok('second student sees group schedule', /19:00–20:00/.test(txt));

    /* διαγραφές */
    await login('sofia');
    await click($$('.pt-list button').find(b => b.textContent.includes('Λατινικά · Δοκιμή'))); await wait(120);
    await act('f-del', 0); await wait(120); ok('paper removed', $$('.pt-test [data-kind=paper]').length === 0);
    await act('x-del'); await wait(120); ok('exam deleted', $$('.pt-test').length === 0);
    await act('g-del'); await wait(120); ok('group deleted', $$('.pt-list li').length === 3 && /διαγράφηκε/.test($('.pt-ok').textContent));
    ok('no page overflow', document.documentElement.scrollWidth <= document.documentElement.clientWidth, document.documentElement.scrollWidth);
  } catch (e) { out.push('CRASH ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]); }
  finally {
    window.open = realOpen; window.confirm = realConfirm;
    if ($('[data-act=logout]')) await act('logout');
    localStorage.removeItem('km-portal-demo-v2');
  }
  return { passed: out.filter(x => x.startsWith('PASS')).length, problems: out.filter(x => !x.startsWith('PASS')) };
};
