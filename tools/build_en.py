# -*- coding: utf-8 -*-
"""Κόμβος Μάθησης: παράγει την αγγλική έκδοση (φάκελος en/) από την ελληνική.

Κάθε ελληνικό κομμάτι κειμένου των index.html, js/data.js, js/site.js, js/portal.js
αντιστοιχεί σε μία αγγλική απόδοση στο tools/en.json. Ό,τι βρίσκεται ανάμεσα σε
σημάδια el-only (στο HTML και στα JS) υπάρχει μόνο στην ελληνική σελίδα. Αν αλλάξει ή προστεθεί ελληνικό
κείμενο χωρίς μετάφραση, η παραγωγή σταματά και λέει ποιο λείπει. Έτσι οι δύο γλώσσες
δεν ξεφεύγουν ποτέ η μία από την άλλη.

  python tools/build_en.py list    γράφει tools/el-strings.txt (αριθμημένα τα ελληνικά)
  python tools/build_en.py merge F1 F2 ...   περνά αρχεία «αριθμός|αγγλικά» στο en.json
  python tools/build_en.py         παράγει τον φάκελο en/
"""
import io, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['index.html', 'js/data.js', 'js/games.js', 'js/site.js', 'js/portal.js']
GREEK = 'α-ωΑ-ΩάέήίόύώϊϋΐΰΆΈΉΊΌΎΏ'
RUN = re.compile(r'[^<>"\'`${}\n]*[' + GREEK + r'][^<>"\'`${}\n]*')
DICT = os.path.join(ROOT, 'tools', 'en.json')
read = lambda rel: io.open(os.path.join(ROOT, rel), encoding='utf8').read()
def write(rel, s):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    io.open(p, 'w', encoding='utf8', newline='\n').write(s)
ELONLY = re.compile(r'<!--el-only-->.*?<!--/el-only-->|/\*el-only\*/.*?/\*/el-only\*/', re.S)
def src(rel): return ELONLY.sub('', read(rel))  # ό,τι έχει νόημα μόνο στα ελληνικά δεν περνά στην αγγλική
def skip(k): return k.startswith('!--') or k.startswith('/*') or k.startswith('//')
def runs(rel):
    seen = []
    for m in RUN.finditer(src(rel)):
        k = m.group(0).strip()
        if not skip(k) and k not in seen: seen.append(k)
    return seen
def load(): return json.load(io.open(DICT, encoding='utf8')) if os.path.exists(DICT) else {}

def cmd_list():
    out = []
    for rel in FILES:
        out.append('##### ' + rel)
        out += ['%d|%s' % (i, k) for i, k in enumerate(runs(rel))]
    write('tools/el-strings.txt', '\n'.join(out) + '\n'); print('ok', len(out))

def cmd_merge(paths):
    d = load()
    for p in paths:
        rel = None; keys = None; expect = 0
        for line in io.open(p, encoding='utf8').read().split('\n'):
            if not line.strip(): continue
            if line.startswith('##### '): rel = line[6:].strip(); keys = runs(rel); expect = None; continue
            n, _, en = line.partition('|'); n = int(n)
            if n >= len(keys): sys.exit('%s: δεν υπάρχει αριθμός %d' % (rel, n))
            if re.search(r'[<>"\'`${}]', en): sys.exit('%s %d: απαγορευμένος χαρακτήρας στη μετάφραση: %s' % (rel, n, en))
            d.setdefault(rel, {})[keys[n]] = keys[n] if en == '=' else en
    json.dump(d, io.open(DICT, 'w', encoding='utf8'), ensure_ascii=False, indent=0, sort_keys=True); print('merged')

def cmd_build():
    d = load(); missing = []
    for rel in FILES:
        tr = d.get(rel, {})
        def sub(m):
            raw = m.group(0); k = raw.strip()
            if skip(k): return raw
            if k not in tr: missing.append(rel + ': ' + k); return raw
            a = raw.index(k); return raw[:a] + tr[k] + raw[a + len(k):]
        s = RUN.sub(sub, src(rel))
        if rel == 'index.html':
            for a, b in [('<html lang="el">', '<html lang="en">'), ('content="el_GR"', 'content="en_GB"'),
                         ('href="./">', 'href="../">'), ('hreflang="en" href="en/">', 'hreflang="en" href="./">'),
                         ('href="css/', 'href="../css/'), ('"media/', '"../media/'), ('src="js/config.js"', 'src="../js/config.js"'), ('src="js/winter.js"', 'src="../js/winter.js"'),
                         ('<a class="lang" href="en/" hreflang="en" lang="en" data-lang aria-label="English version">EN</a>', '<a class="lang" href="../" hreflang="el" lang="el" data-lang aria-label="Ελληνική έκδοση">ΕΛ</a>'),
                         ('<a href="en/" hreflang="en" lang="en" data-lang>English</a>', '<a href="../" hreflang="el" lang="el" data-lang>Ελληνικά</a>'),
                         ('"inLanguage":"el"', '"inLanguage":"en"'), ('>5,0<', '>5.0<')]:
                if a not in s and 'inLanguage' not in a: sys.exit('index.html: δεν βρέθηκε ' + a)
                s = s.replace(a, b)
        else:
            s = s.replace("'media/", "'../media/").replace("'el-GR'", "'en-GB'")
            if rel == 'js/portal.js':
                msgs = {k: v for k, v in tr.items() if k != v and re.search(r'[.;]$', k) and not re.search(r'[=(]', k)}
                s = '/* Παράγεται από tools/build_en.py: μην το αλλάζετε με το χέρι. */\nwindow.KM_MSG = ' + json.dumps(msgs, ensure_ascii=False) + ';\n' + s
            else: s = '/* Παράγεται από tools/build_en.py: μην το αλλάζετε με το χέρι. */\n' + s
        write('en/' + rel, s)
    if missing: sys.exit('ΛΕΙΠΟΥΝ %d μεταφράσεις:\n' % len(missing) + '\n'.join(missing[:40]))
    print('en/ ok')

a = sys.argv[1:]
cmd_list() if a[:1] == ['list'] else cmd_merge(a[1:]) if a[:1] == ['merge'] else cmd_build()
