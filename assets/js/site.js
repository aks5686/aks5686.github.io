(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  // ---- The sky and the intro ----
  // Black, a seam of light, and shutters that open (site.css) on a spark circling the name twice.
  // Then we travel towards the spark until it fills the sky as the sun.
  var intro = root.classList.contains('intro-on');
  var hero = $('.hero'), sky = window.Sky && window.Sky($('.sky'), reduce, intro ? { x: 0, y: 0, r: 0.0001, heat: 0, star: 0, travel: 0 } : null);
  if (!sky) root.classList.add('no-gl'); else if (!reduce) root.classList.add('fly');
  function arrive() { root.classList.remove('intro-on'); root.classList.add('ready'); if (sky) { sky.pos = null; sky.onframe = null; } }
  if (intro) {
    window.scrollTo(0, 0);
    var begin = 0, OPEN = 1500, ORBIT = 5700, GROW = 2300, END = ORBIT + GROW, wait = setTimeout(arrive, END + 3000);
    var inOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var keys = ['click', 'keydown', 'wheel', 'touchmove'];
    var end = function () { clearTimeout(wait); keys.forEach(function (k) { window.removeEventListener(k, end); }); arrive(); };
    keys.forEach(function (k) { window.addEventListener(k, end, { passive: true }); });
    if (sky) sky.onframe = function (now) {
      begin = begin || now;
      var t = now - begin, r = innerWidth / innerHeight, rx = r > 1 ? Math.min(0.66, r * 0.38) : 0.43, ry = r > 1 ? 0.23 : 0.27;
      var turn = clamp((t - OPEN) / (ORBIT - OPEN), 0, 1), a = -2.4 + (turn * 0.55 + smooth(turn) * 0.45) * 13.4, near = 0.5 - 0.5 * Math.sin(a), lit = smooth(clamp((t - OPEN) / 700, 0, 1));
      var at = { x: Math.cos(a) * rx, y: Math.sin(a) * ry, r: (0.010 + 0.017 * near) * lit + 0.0001, heat: 0.75 * lit, star: smooth(clamp((t - 900) / 1300, 0, 1)), travel: 0.35 * t / ORBIT, orbit: [rx, ry, a, 0.9 * lit] }, h = sky.home();
      if (t > ORBIT) {
        var k = inOut(clamp((t - ORBIT) / GROW, 0, 1));
        at = { x: at.x + (h.x - at.x) * k, y: at.y + (h.y - at.y) * k, r: at.r + (h.r - at.r) * k, heat: 0.75 + 0.25 * k, star: 1, travel: 0.35 + (h.travel - 0.35) * k, orbit: [rx, ry, a, 0.9 * Math.max(0, 1 - (t - ORBIT) / 500)] };
        root.classList.add('intro-out');
        if (t > ORBIT + GROW * 0.62) root.classList.add('ready');
        if (t > END) { end(); return; }
      }
      sky.pos = at;
    };
  } else arrive();

  // ---- Header: its text matches whatever is under it ----
  var top = $('.top'), menu = $('.menu');
  var bands = $$('.hero, .about, .work, .syz, .path, .skills, .contact');
  function setMenu(open) { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; }
  menu.addEventListener('click', function () { setMenu(!top.classList.contains('open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // ---- The apps: scrolling flies from one planet to the next ----
  // The page holds still while `t` runs from 0 to 6. Each planet arrives, waits while you read, and
  // passes by; between them the stars stretch.
  var box = $('.worlds'), N = 0, at = null, ramp = function (a, b, x) { return smooth(clamp((x - a) / (b - a), 0, 1)); };
  var worlds = $$('.world').map(function (w) { var n = function (s) { return s.split(',').map(Number); }; return { el: w, seat: $('.seat', w), text: $('.world-text', w), c1: n(w.dataset.c1), c2: n(w.dataset.c2), ring: +w.dataset.ring, seed: +w.dataset.seed }; });
  N = worlds.length;
  function place(w) { var b = w.seat.getBoundingClientRect(), m = Math.min(innerWidth, innerHeight); return { x: (b.left + b.width / 2 - innerWidth / 2) / m, y: (innerHeight / 2 - b.top - b.height / 2) / m, r: b.width / m * (w.ring ? 0.29 : 0.35) }; }
  var title = $('.work-head h2');
  function fly() {
    var vh = innerHeight, b = box.getBoundingClientRect(), want = -b.top / ((b.height - vh) / N);
    title.style.opacity = ramp(60, 230, title.getBoundingClientRect().bottom); // gone before it reaches the menu
    if (b.top > vh * 1.6 || b.bottom < -vh * 0.4) { at = null; if (sky) { sky.planet = null; sky.warp = 0; sky.drift = b.top > 0 ? 0 : N * 0.5; } return; }
    at = at === null || Math.abs(want - at) > 1.5 ? want : at + (want - at) * 0.16;
    if (Math.abs(want - at) < 0.0005) at = want;
    var i = clamp(Math.floor(at), 0, N - 1), l = at - i, near = clamp(Math.round(at), 0, N);
    var jump = 1 - ramp(0.03, at < 0 ? 0.5 : at > N ? 0.8 : 0.19, Math.abs(at - near));
    worlds.forEach(function (w, k) {
      if (k !== i) { if (w.shown) { w.shown = false; w.el.style.opacity = 0; w.el.classList.remove('now'); } return; }
      var words = ramp(0.13, 0.27, l) * (1 - ramp(0.77, 0.88, l)), come = ramp(0.04, 0.27, l), go = ramp(0.79, 0.99, l), p = place(w);
      var x = p.x * come * (1 + go * 2.4), y = p.y * come * (1 + go * 2.4), r = p.r * (0.01 + 0.99 * Math.pow(come, 1.6)) * (1 + go * 2.6);
      w.shown = true; w.el.style.opacity = 1; w.el.classList.toggle('now', words > 0.5);
      w.text.style.opacity = words; w.text.style.transform = 'translateY(' + ((1 - ramp(0.13, 0.27, l)) * 28 - ramp(0.77, 0.88, l) * 28).toFixed(1) + 'px)';
      if (sky) sky.planet = at < 0 || at > N ? null : { x: x, y: y, r: r, ring: w.ring, c1: w.c1, c2: w.c2, seed: w.seed, on: ramp(0.03, 0.1, l) * (1 - ramp(0.88, 0.985, l)) };
    });
    if (sky) { sky.warp = jump; sky.drift = Math.max(0, at) * 0.5; }
  }
  // ---- Between sections: a jump ----
  // As a gap passes the middle of the screen the section you leave flies past, the stars stretch, and
  // the next one arrives. Coral sections burst out of the light, and tear open again when you leave.
  var gaps = $$('.gap'), parts = ['.hero-in', '.about .wrap', '.work-head', '.syz-in', '.path .wrap', '.skills .wrap', '.contact .wrap'].map(function (q) { return $(q); });
  var rings = $('.syz-rings'), held = null, inCoral = false;
  function show(el, o, scale) {
    if (el._o === o && o === 1) return; el._o = o;
    var rest = o === 1; el.style.opacity = rest ? '' : o; el.style.pointerEvents = o < 0.4 ? 'none' : '';
    if (rest || el === rings) { el.style.transform = ''; el.style.transformOrigin = ''; if (rest) return; }
    if (el === rings) return;
    var top = 0; for (var n = el; n; n = n.offsetParent) top += n.offsetTop;
    el.style.transformOrigin = '50% ' + (scrollY + innerHeight / 2 - top).toFixed(0) + 'px'; el.style.transform = 'scale(' + scale.toFixed(4) + ')';
  }
  function jumps() {
    var vh = innerHeight; held = held === null || Math.abs(scrollY - held) > vh * 1.5 ? scrollY : held + (scrollY - held) * 0.2; if (Math.abs(scrollY - held) < 0.5) held = scrollY;
    var late = scrollY - held, d = gaps.map(function (g) { var b = g.getBoundingClientRect(); return (b.top + b.height / 2 + late - vh / 2) / vh; });
    var most = sky.warp;
    d.forEach(function (x) { most = Math.max(most, 1 - ramp(0.08, 0.66, Math.abs(x))); });
    sky.warp = most;
    parts.forEach(function (el, k) {
      var into = k ? 1 - ramp(-0.62, -0.34, d[k - 1]) : 1, past = k < 6 && k !== 2 ? 1 - ramp(0.42, 0.74, d[k]) : 0, o = into * (1 - past);
      show(el, o > 0.998 ? 1 : +o.toFixed(3), past > 0 ? 1 + past * 0.55 : 0.72 + 0.28 * into);
      if (k === 3) show(rings, o > 0.998 ? 1 : +o.toFixed(3), 1);
    });
    var burst = 1 - ramp(-0.36, 0.16, d[0]), tear = 1 - ramp(-0.12, 0.42, d[1]), last = 1 - ramp(-0.36, 0.16, d[5]);
    if (last > 0) { sky.coral = last; sky.tear = 0; } else if (tear > 0) { sky.coral = tear < 1 ? tear : 0; sky.tear = tear < 1 ? 1 : 0; } else { sky.coral = burst; sky.tear = 0; }
    inCoral = last > 0.8 || (burst > 0.8 && tear < 0.35);
    sky.away = 1 - ramp(-0.2, 0.62, d[0]);
    sky.calm = 1 - 0.45 * (1 - ramp(-0.6, -0.3, d[3])); // quieter stars behind the longer reading
    top.classList.toggle('dark-text', inCoral);
    headerColour(!sky.tear && sky.coral > 0.999);
  }

  // Without motion the apps stack, and the planet nearest the middle is drawn in its place.
  function rest() {
    var best = null, gap = innerHeight; sky.away = ramp(0.7, 0, box.getBoundingClientRect().top / innerHeight);
    worlds.forEach(function (w) { var b = w.seat.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - innerHeight / 2); if (d < gap) { gap = d; best = w; } });
    if (!best) { sky.planet = null; return; }
    var p = place(best); sky.planet = { x: p.x, y: p.y, r: p.r, ring: best.ring, c1: best.c1, c2: best.c2, seed: best.seed, on: 1 };
  }
  // Tabbing into an app that isn't on screen flies there.
  if (!reduce) worlds.forEach(function (w, k) { w.el.addEventListener('focusin', function () { var b = box.getBoundingClientRect(), y = b.top + scrollY + (k + 0.5) * (b.height - innerHeight) / N; if (Math.abs(scrollY - y) > innerHeight * 0.45) scrollTo({ top: y, behavior: 'instant' }); }); });

  // ---- The path ----
  var track = $('.track'), base = $('.line .base'), done = $('.line .done'), body = $('.line .body'), stops = $$('.stop'), len = 0, marks = [];
  function layPath() {
    var W = track.clientWidth, H = track.clientHeight, wide = W > 760;
    $('.line').setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var pts = stops.map(function (s, i) { return [wide ? W * (i % 2 ? 0.545 : 0.455) : 13 + (i % 2 ? 9 : 0), s.offsetTop + 17]; });
    var d = 'M' + pts[0].join(' ');
    for (var i = 1; i < pts.length; i += 1) { var a = pts[i - 1], b = pts[i], c = (b[1] - a[1]) / 2; d += ' C' + a[0] + ' ' + (a[1] + c) + ' ' + b[0] + ' ' + (b[1] - c) + ' ' + b[0] + ' ' + b[1]; }
    base.setAttribute('d', d); done.setAttribute('d', d); len = done.getTotalLength(); done.style.strokeDasharray = len;
    marks = pts;
  }
  function pointAtY(y) { var a = 0, b = len; for (var i = 0; i < 18; i += 1) { var m = (a + b) / 2; if (done.getPointAtLength(m).y < y) a = m; else b = m; } return a; }

  // The year behind the path: four drums that roll like a mileage counter.
  var clock = $('.clock'), reels = [1000, 100, 10, 1].map(function (p) { var d = document.createElement('span'), r = document.createElement('span'); d.className = 'drum'; r.className = 'reel'; r.innerHTML = '01234567890'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join(''); d.appendChild(r); clock.appendChild(d); return { el: r, p: p }; });
  var yearsAt = stops.map(function (s) { return +s.dataset.y; });
  function year(v) { reels.forEach(function (r) { var x = v / r.p, d = Math.floor(x) % 10, low = r.p === 1 ? v % 1 : clamp((v % r.p) - (r.p - 1), 0, 1); r.el.style.transform = 'translateY(' + (-(d + smooth(low)) / 11 * 100).toFixed(3) + '%)'; }); }
  year(yearsAt[0]);

  var frame = 0, beneath = null;
  // Over reading sections the header takes that section's colour, so text never runs through it.
  function headerColour(coral) { top.style.backgroundColor = coral ? '#e74c3c' : beneath && beneath.matches('.syz, .path, .skills') ? 'rgb(14 13 13 / .92)' : ''; }
  function update() {
    frame = 0;
    var vh = innerHeight, y = scrollY;
    if (sky) sky.scroll = Math.min(y / vh, 1.6);
    if (reduce && sky) rest();
    var under = null;
    for (var i = bands.length - 1; i >= 0; i -= 1) { var b = bands[i].getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34) { under = bands[i]; break; } }
    if (!root.classList.contains('fly')) top.classList.toggle('dark-text', !!under && getComputedStyle(under).getPropertyValue('--top').trim() === 'dark');
    beneath = under; if (!root.classList.contains('fly')) headerColour(under && under.matches('.about, .contact'));
    var tr = track.getBoundingClientRect();
    if (len && tr.top < vh && tr.bottom > -200) {
      var at = pointAtY(clamp(vh * 0.55 - tr.top, marks[0][1], marks[marks.length - 1][1])), p = done.getPointAtLength(at);
      done.style.strokeDashoffset = len - at; body.setAttribute('cx', p.x); body.setAttribute('cy', p.y);
      stops.forEach(function (s, k) { s.classList.toggle('on', marks[k][1] <= p.y + 60); });
      var n = 0; while (n < marks.length - 2 && marks[n + 1][1] < p.y) n += 1;
      // The year holds beside each job and rolls only in the last stretch before the next.
      year(yearsAt[n] + (yearsAt[n + 1] - yearsAt[n]) * smooth(clamp(((p.y - marks[n][1]) / (marks[n + 1][1] - marks[n][1]) - 0.35) / 0.6, 0, 1)));
    }
  }
  function ask() { if (!frame) frame = requestAnimationFrame(update); }
  function relay() { layPath(); if (sky) sky.resize(); ask(); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', relay); addEventListener('load', relay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
  layPath(); update();
  if (sky) {
    // It runs only while some of it can be seen.
    var open = {}, run = function () { if (!document.hidden && Object.keys(open).some(function (k) { return open[k]; })) sky.start(); else sky.stop(); };
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { open[e.target.id || 'hero'] = e.isIntersecting; }); run(); });
    (reduce ? [hero, $('#work'), $('#experience'), $('#skills')] : [$('main')]).forEach(function (e) { see.observe(e); });
    document.addEventListener('visibilitychange', run);
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') sky.m = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
    if (reduce) addEventListener('scroll', function () { requestAnimationFrame(sky.resize); }, { passive: true }); else sky.tick = function () { fly(); jumps(); };
  } else if (!reduce) { (function loop() { fly(); requestAnimationFrame(loop); })(); }

  // ---- Numbers that keep themselves up to date ----
  // The page carries today's values for readers without JavaScript; these take over each year.
  var now = new Date();
  var years = now.getFullYear() - 2010 - (now.getMonth() < 10 ? 1 : 0); // first job: November 2010
  $$('[data-years]').forEach(function (e) { e.textContent = years; });
  $$('[data-year]').forEach(function (e) { e.textContent = now.getFullYear(); });

  // ---- Favicon follows the browser theme ----
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function fav() { var t = mq.matches ? 'light' : 'dark'; /* the opposite of the tab, so it stands out */ $('#favicon-32').href = 'assets/images/icon-set/' + t + '/A-32.png'; $('#favicon-16').href = 'assets/images/icon-set/' + t + '/A-16.png'; }
  fav(); mq.addEventListener('change', fav);

  // ---- Copy link ----
  var copy = $('#copyLinkBtn');
  copy.addEventListener('click', function () { navigator.clipboard.writeText('https://aks5686.github.io').then(function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy link'; }, 2200); }); });

  // ---- Contact form: sent by the function in functions/api/contact.js, on both copies of the site ----
  var MAILER = location.hostname === 'aks5686.pages.dev' ? '/api/contact' : 'https://aks5686.pages.dev/api/contact';
  var form = $('#contactForm'), note = $('#formFeedback'), send = $('#submitBtn');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = { name: $('#name'), email: $('#email'), message: $('#message') };
    var bad = Object.keys(f).filter(function (k) { var v = f[k].value.trim(); return !v || (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); });
    Object.keys(f).forEach(function (k) { f[k].classList.toggle('error', bad.indexOf(k) >= 0); f[k].setAttribute('aria-invalid', String(bad.indexOf(k) >= 0)); });
    if (bad.length) { note.className = 'form-feedback error'; note.textContent = bad[0] === 'email' && f.email.value.trim() ? 'Check the email address. It should look like name@company.com.' : 'Fill in your ' + bad.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' to send this.'; f[bad[0]].focus(); return; }
    send.disabled = true; send.textContent = 'Sending…'; note.textContent = '';
    fetch(MAILER, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), website: $('#website').value })
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); }).then(function () { note.className = 'form-feedback success'; note.textContent = 'Message sent. I’ll get back to you soon.'; form.reset(); })
      .catch(function () { note.className = 'form-feedback error'; note.textContent = 'The message didn’t send. Please email me at aks5686@gmail.com instead.'; })
      .then(function () { send.disabled = false; send.textContent = 'Send message'; });
  });
})();
