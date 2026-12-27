(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  // ---- Hero and intro ----
  // The intro plays on every visit and refresh: see the timings below.
  var hero = $('.hero'), sun = window.Sun && window.Sun($('.sun'), reduce, root.classList.contains('intro-on') ? { x: 0, y: 0, r: 0.0001, heat: 0 } : null);
  if (!sun) root.classList.add('no-gl');
  function arrive() { root.classList.remove('intro-on'); root.classList.add('ready'); if (sun) { sun.pos = null; sun.onframe = null; } }
  if (sun && root.classList.contains('intro-on')) {
    window.scrollTo(0, 0);
    // 7 seconds: the stars come out, a coral spark circles the name twice, then we travel towards
    // it until it fills the sky as the sun.
    var begin = 0, STARS = 700, ORBIT = 4600, GROW = 2400, END = ORBIT + GROW, wait = setTimeout(arrive, END + 3000);
    var inOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var keys = ['click', 'keydown', 'wheel', 'touchmove'];
    var end = function () { clearTimeout(wait); keys.forEach(function (k) { window.removeEventListener(k, end); }); arrive(); };
    keys.forEach(function (k) { window.addEventListener(k, end, { passive: true }); });
    sun.onframe = function (now) {
      begin = begin || now;
      var t = now - begin, r = hero.clientWidth / hero.clientHeight, rx = r > 1 ? Math.min(0.66, r * 0.38) : 0.43, ry = r > 1 ? 0.23 : 0.27;
      var turn = clamp((t - STARS) / (ORBIT - STARS), 0, 1), a = -2.4 + (turn * 0.55 + smooth(turn) * 0.45) * 13.4, near = 0.5 - 0.5 * Math.sin(a);
      var lit = smooth(clamp((t - STARS * 0.6) / 700, 0, 1));
      var from = { x: Math.cos(a) * rx, y: Math.sin(a) * ry, r: (0.010 + 0.017 * near) * lit + 0.0001, heat: 0.75 * lit, star: smooth(clamp(t / 1300, 0, 1)), travel: 0.35 * t / ORBIT, orbit: [rx, ry, a, 0.9 * lit] }, h = sun.home();
      if (t > ORBIT) {
        var k = inOut(clamp((t - ORBIT) / GROW, 0, 1));
        from = { x: from.x + (h.x - from.x) * k, y: from.y + (h.y - from.y) * k, r: from.r + (h.r - from.r) * k, heat: 0.75 + 0.25 * k, star: 1, travel: 0.35 + (h.travel - 0.35) * k, orbit: [rx, ry, a, 0.9 * Math.max(0, 1 - (t - ORBIT) / 500)] };
        root.classList.add('intro-out');
        if (t > ORBIT + GROW * 0.62) root.classList.add('ready');
        if (t > END) end();
      }
      if (sun.onframe) sun.pos = from;
    };
  } else arrive();
  if (sun) {
    var heroSeen = true;
    var run = function () { if (heroSeen && !document.hidden) sun.start(); else sun.stop(); };
    new IntersectionObserver(function (e) { heroSeen = e[e.length - 1].isIntersecting; run(); }).observe(hero);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') sun.m = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
    run();
  }

  // ---- Header: its text matches whatever is under it ----
  var top = $('.top'), menu = $('.menu');
  var bands = $$('.hero, .about, .work-head, .world, .syz, .path, .skills, .contact');
  function setMenu(open) { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; }
  menu.addEventListener('click', function () { setMenu(!top.classList.contains('open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // ---- Worlds: each one rises over the last like a horizon ----
  var worlds = $$('.world');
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

  var frame = 0;
  function update() {
    frame = 0;
    var vh = innerHeight, y = scrollY;
    if (sun && y < vh * 1.2) sun.scroll = y / vh;
    worlds.forEach(function (w) { var r = w.getBoundingClientRect().top; if (r > -2 && r < vh * 1.2) w.style.setProperty('--rise', clamp(r / vh, 0, 1).toFixed(3)); if (r < vh * 0.55) w.classList.add('in'); });
    var under = null;
    for (var i = bands.length - 1; i >= 0; i -= 1) { var b = bands[i].getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34) { under = bands[i]; break; } }
    top.classList.toggle('dark-text', !!under && getComputedStyle(under).getPropertyValue('--top').trim() === 'dark');
    // Over reading sections the header takes that section's colour, so text never runs through it.
    top.style.backgroundColor = under && !under.matches('.hero, .world, .work-head') ? getComputedStyle(under).backgroundColor : '';
    var tr = track.getBoundingClientRect();
    if (len && tr.top < vh && tr.bottom > -200) {
      var at = pointAtY(clamp(vh * 0.55 - tr.top, marks[0][1], marks[marks.length - 1][1])), p = done.getPointAtLength(at);
      done.style.strokeDashoffset = len - at; body.setAttribute('cx', p.x); body.setAttribute('cy', p.y);
      stops.forEach(function (s, k) { s.classList.toggle('on', marks[k][1] <= p.y + 60); });
    }
  }
  function ask() { if (!frame) frame = requestAnimationFrame(update); }
  function relay() { layPath(); if (sun) sun.resize(); ask(); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', relay); addEventListener('load', relay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
  layPath(); update();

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
