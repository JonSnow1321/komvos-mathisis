/* Κόμβος Μάθησης · χειμωνιάτικη διάθεση: λίγο χιόνι και ένας μικρός Άγιος Βασίλης στη γωνία.
   Εμφανίζεται μόνο από 1 Δεκεμβρίου έως 7 Ιανουαρίου. Για άλλες ημερομηνίες αλλάξτε το FROM / TO.
   Ο επισκέπτης σταματά το χιόνι πατώντας τον Άγιο Βασίλη (η επιλογή του θυμάται). */
(function () {
  'use strict';
  const FROM = [12, 1], TO = [1, 7];                       // [μήνας, μέρα]
  const now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate();
  const a = FROM[0] * 100 + FROM[1], b = TO[0] * 100 + TO[1];
  if (!(a <= b ? md >= a && md <= b : md >= a || md <= b)) return;

  const en = document.documentElement.lang === 'en';
  const T = en ? { on: 'Stop the snow', off: 'Let it snow', hi: 'Happy holidays!' } : { on: 'Σταμάτα το χιόνι', off: 'Ρίξε χιόνι', hi: 'Καλές γιορτές!' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let snowing = !reduce; try { if (localStorage.getItem('km-snow') === 'off') snowing = false; } catch (e) {}

  /* Ο Άγιος Βασίλης: στην κεφαλίδα, αριστερά από το λογότυπο */
  const santa = document.createElement('button');
  santa.type = 'button'; santa.className = 'santa';
  santa.innerHTML = `<span class="santa__hi">${T.hi}</span><svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M12 30C12 12 30 4 46 12c6 3 10 9 12 16l-6 2c-3-7-9-10-16-8z" fill="#d7263d"/>
    <circle cx="57" cy="30" r="5" fill="#fff"/>
    <rect x="9" y="26" width="42" height="9" rx="4.5" fill="#fff"/>
    <path d="M13 34h34v10a17 17 0 0 1-34 0z" fill="#f6c9a4"/>
    <circle cx="23" cy="40" r="2" fill="#17233a"/><circle cx="37" cy="40" r="2" fill="#17233a"/>
    <circle cx="30" cy="45" r="2.6" fill="#e76f51"/>
    <path d="M11 43c3 2 5 2 8 1 3 3 7 4 11 2 4 2 8 1 11-2 3 1 5 1 8-1 0 14-8 21-19 21S11 57 11 43z" fill="#fff"/>
    <path d="M25 50q5 4 10 0" fill="none" stroke="#c9d3e0" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  const label = () => { santa.setAttribute('aria-label', snowing ? T.on : T.off); santa.title = snowing ? T.on : T.off; santa.setAttribute('aria-pressed', String(snowing)); };
  label(); const brand = document.querySelector('.top__in .brand'); brand ? brand.before(santa) : document.body.append(santa);

  /* Το χιόνι: λίγες νιφάδες, πίσω από το περιεχόμενο όσον αφορά τα κλικ */
  const cv = document.createElement('canvas'); cv.className = 'snow'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv);
  const ctx = cv.getContext('2d'); let W = 0, H = 0, flakes = [], raf = 0;
  const dark = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (!t && matchMedia('(prefers-color-scheme: dark)').matches); };
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(46, Math.max(16, W / 30)));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 2.4, v: .25 + Math.random() * .55, s: Math.random() * 6.28, d: .3 + Math.random() * .5 }));
  }
  function frame() {
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = dark() ? 'rgba(255,255,255,.55)' : 'rgba(120,170,215,.5)';
    for (const f of flakes) { f.y += f.v; f.s += .012; f.x += Math.sin(f.s) * f.d; if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; } ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.3); ctx.fill(); }
    raf = requestAnimationFrame(frame);
  }
  function start() { cancelAnimationFrame(raf); cv.hidden = false; size(); frame(); }
  function stop() { cancelAnimationFrame(raf); raf = 0; cv.hidden = true; }
  addEventListener('resize', () => { if (snowing) size(); });
  document.addEventListener('visibilitychange', () => { if (!snowing) return; document.hidden ? cancelAnimationFrame(raf) : start(); });
  santa.addEventListener('click', () => { snowing = !snowing; try { localStorage.setItem('km-snow', snowing ? 'on' : 'off'); } catch (e) {} label(); snowing ? start() : stop(); });
  snowing ? start() : stop();
})();
