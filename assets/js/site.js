(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  // ---- Hero and intro ----
  // The intro plays once per visit: a coral point circles the name, then grows into the sun.
  var hero = $('.hero'), sun = window.Sun && window.Sun($('.sun'), reduce, root.classList.contains('intro-on') ? { x: 0, y: 0, r: 0.0001, heat: 0 } : null);
  if (!sun) root.classList.add('no-gl');
  var KEY = 'aks-intro', played = true;
  try { played = sessionStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked: skip the intro */ }
  function arrive() { root.classList.remove('intro-on'); root.classList.add('ready'); if (sun) { sun.pos = null; sun.onframe = null; } }
  if (sun && !reduce && !played && window.scrollY < 10 && !location.hash) {
    try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ignore */ }
    root.classList.add('intro-on');
    var begin = 0, ORBIT = 2300, GROW = 1500, wait = setTimeout(arrive, 6500);
    var end = function () { clearTimeout(wait); ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (k) { window.removeEventListener(k, end); }); arrive(); };
    ['click', 'keydown', 'wheel', 'touchmove'].forEach(function (k) { window.addEventListener(k, end, { passive: true }); });
    sun.onframe = function (now) {
      begin = begin || now;
      var t = now - begin, r = hero.clientWidth / hero.clientHeight, rx = r > 1 ? Math.min(0.62, r * 0.36) : 0.42, ry = r > 1 ? 0.21 : 0.24;
      var a = -2.5 + smooth(clamp(t / ORBIT, 0, 1)) * 7.6, near = 0.5 - 0.5 * Math.sin(a);
      var from = { x: Math.cos(a) * rx, y: Math.sin(a) * ry, r: 0.012 + 0.016 * near, heat: 0.7 }, h = sun.home();
      if (t > ORBIT) {
        var k = ease(clamp((t - ORBIT) / GROW, 0, 1));
        from = { x: from.x + (h.x - from.x) * k, y: from.y + (h.y - from.y) * k, r: from.r + (h.r - from.r) * k, heat: 0.7 + 0.3 * k };
        root.classList.add('intro-out');
        if (t > ORBIT + GROW * 0.45) root.classList.add('ready');
        if (t > ORBIT + GROW) end();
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

  // ---- Favicon follows the browser theme ----
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function fav() { var t = mq.matches ? 'dark' : 'light'; $('#favicon-32').href = 'assets/images/icon-set/' + t + '/A-32.png'; $('#favicon-16').href = 'assets/images/icon-set/' + t + '/A-16.png'; }
  fav(); mq.addEventListener('change', fav);

  // ---- Copy link ----
  var copy = $('#copyLinkBtn');
  copy.addEventListener('click', function () { navigator.clipboard.writeText('https://aks5686.github.io').then(function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy link'; }, 2200); }); });

  // ---- Contact form: Firebase loads when someone starts to use the form ----
  var firebaseConfig = {
    apiKey: 'AIzaSyAEo3lO4-7DFRot1-UyAYZ6ox8SWHf1ZOU',
    authDomain: 'aks---portfolio.firebaseapp.com',
    projectId: 'aks---portfolio',
    storageBucket: 'aks---portfolio.firebasestorage.app',
    messagingSenderId: '923068660133',
    appId: '1:923068660133:web:206c9a04ec2cd847a3504c',
    measurementId: 'G-RE6WRLKR2F'
  };
  var ready = null;
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function db() {
    ready = ready || script('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
      .then(function () { return script('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js'); })
      .then(function () { if (!firebase.apps.length) firebase.initializeApp(firebaseConfig); return firebase.firestore(); })
      .catch(function (e) { ready = null; throw e; });
    return ready;
  }
  var form = $('#contactForm'), note = $('#formFeedback'), send = $('#submitBtn');
  form.addEventListener('focusin', function () { db().catch(function () { /* shown on send */ }); }, { once: true });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = { name: $('#name'), email: $('#email'), message: $('#message') };
    var bad = Object.keys(f).filter(function (k) { var v = f[k].value.trim(); return !v || (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); });
    Object.keys(f).forEach(function (k) { f[k].classList.toggle('error', bad.indexOf(k) >= 0); f[k].setAttribute('aria-invalid', String(bad.indexOf(k) >= 0)); });
    if (bad.length) { note.className = 'form-feedback error'; note.textContent = bad[0] === 'email' && f.email.value.trim() ? 'Check the email address. It should look like name@company.com.' : 'Fill in your ' + bad.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' to send this.'; f[bad[0]].focus(); return; }
    send.disabled = true; send.textContent = 'Sending…'; note.textContent = '';
    db().then(function (d) {
      return d.collection('contacts').add({ name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), timestamp: firebase.firestore.FieldValue.serverTimestamp() });
    }).then(function () { note.className = 'form-feedback success'; note.textContent = 'Message sent. I’ll get back to you soon.'; form.reset(); })
      .catch(function () { note.className = 'form-feedback error'; note.textContent = 'The message didn’t send. Please email me at aks5686@gmail.com instead.'; })
      .then(function () { send.disabled = false; send.textContent = 'Send message'; });
  });
})();
