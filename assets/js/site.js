(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 4); };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

  // ---- The threads and the intro ----
  // Black, a seam of light, and shutters that open (site.css) on a spark circling the name twice. Then
  // the orbit it drew comes apart into threads, and they weave the form behind the headline.
  var intro = root.classList.contains('intro-on'), sky = window.Threads && window.Threads($('.sky'), reduce);
  if (!sky) root.classList.add('no-gl'); else if (!reduce) root.classList.add('fly');
  var OPEN = 1500, ORBIT = 3600, WEAVE = 2200, END = ORBIT + WEAVE, clockIn = 0;
  // The hero is only the long waves, the same background as the apps section. No sphere or ring.
  var HERO_FORM = 8;
  // The page stays at the top until the intro ends, whatever tries to move it.
  function hold() { if (scrollY) scrollTo({ top: 0, behavior: 'instant' }); }
  function arrive() { if (intro) { removeEventListener('scroll', hold); removeEventListener('load', hold); hold(); } intro = false; root.classList.remove('intro-on'); root.classList.add('ready'); }
  if (intro) {
    hold(); addEventListener('scroll', hold); addEventListener('load', hold);
    // It always plays to the end; the timer only covers a browser that stops drawing.
    var wait = setTimeout(arrive, END + 3000), end = function () { clearTimeout(wait); arrive(); };
  } else arrive();

  // ---- Header: its text matches whatever is under it ----
  var top = $('.top'), menu = $('.menu');
  var bands = $$('.hero, .about, .work, .syz, .path, .skills, .contact');
  function setMenu(open) { top.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; }
  menu.addEventListener('click', function () { setMenu(!top.classList.contains('open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // ---- The apps: the page holds still while you scroll from one to the next ----
  var box = $('.worlds'), stage = $('.stage'), worlds = $$('.world').map(function (w) { return { el: w, seat: $('.seat', w), text: $('.world-text', w) }; }), N = worlds.length;
  var ramp = function (a, b, x) { return smooth(clamp((x - a) / (b - a), 0, 1)); };
  // Tabbing into an app that isn't on screen goes there.
  if (!reduce) worlds.forEach(function (w, k) { w.el.addEventListener('focusin', function () { var b = box.getBoundingClientRect(), y = b.top + scrollY + (k + 0.5) * (b.height - innerHeight) / N; if (Math.abs(scrollY - y) > innerHeight * 0.45) scrollTo({ top: y, behavior: 'instant' }); }); });
  function words(at) {
    worlds.forEach(function (w, k) {
      var l = at - k, into = k ? ramp(0.10, 0.25, l) : ramp(-0.10, 0.10, l), out = ramp(0.76, 0.90, l), o = into * (1 - out);
      if (o === w.o) return; w.o = o; w.el.style.opacity = o; w.el.classList.toggle('now', o > 0.5);
      w.text.style.transform = 'translateY(' + ((1 - into) * 26 - out * 26).toFixed(1) + 'px)';
    });
  }

  // ---- What the threads weave, and where on the page ----
  // Each entry holds from one scroll position to another. Between two entries the threads change form;
  // `rush` is how far they stretch out and stream past on the way. Coral sections colour the whole page.
  var DARK = [0.047, 0.043, 0.043], CORAL = [0.906, 0.298, 0.235], WARM = [[1, 0.34, 0.24], [1, 0.70, 0.50]];
  var acts = [], held = null, rings = $('.syz-rings');
  // Measured from the canvas, which is taller than the visible page while a phone's address bar shows.
  var air = $('.sky'), card = $('.card');
  function spot(b) { var W = air.clientWidth, H = air.clientHeight, m = Math.min(W, H); return [(b.left + b.width / 2 - W / 2) / m, (H / 2 - b.top - b.height / 2) / m, b.width / m]; }
  function plan() {
    var vh = innerHeight, r = innerWidth / vh, y = function (q) { var b = $(q).getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; };
    var about = y('#about'), work = y('.work'), w = y('.worlds'), syz = y('#syzygy'), path = y('.path'), skills = y('.skills'), contact = y('.contact'), L = (w[1] - w[0] - vh) / N;
    var wide = r > 1, wave = function (drop) { return function () { return [0, drop, wide ? r * 0.23 : 0.36]; }; };
    acts = [
      { from: -1e6, to: vh * 0.12, form: HERO_FORM, c: WARM, a: 0.60, at: function (now) { return wide ? [0, 0.03 + now / vh * 0.5, r * 0.23] : [0.10, 0.5 / r - 0.46 + now / vh / r * 0.5, 0.36]; } },
      { from: about[0] - vh * 0.72, to: about[1] - vh * 0.62, form: 8, c: WARM, a: 0.30, coral: 1, at: wave(wide ? -0.30 : -0.74) },
      { from: about[1] - vh * 0.18, to: w[0] - vh * 0.42, form: 8, c: WARM, a: 0.34, at: wave(-0.14) }
    ];
    worlds.forEach(function (k, i) {
      var d = k.el.dataset, n = function (t) { return t.split(',').map(Number); };
      acts.push({ from: reduce ? k.el.getBoundingClientRect().top + scrollY - vh * 0.5 : w[0] + (i ? i + 0.25 : 0.06) * L, to: reduce ? k.el.getBoundingClientRect().bottom + scrollY - vh * 0.5 : w[0] + (i + 0.76) * L, form: +d.form, c: [n(d.c1), n(d.c2)], a: 0.62, rush: 1,
        at: function () { var b = k.seat.getBoundingClientRect(), o = reduce ? 0 : stage.getBoundingClientRect().top; var p = spot({ left: b.left, top: b.top - o, width: b.width, height: b.height }); p[2] *= 0.36; return p; } });
    });
    acts.push({ from: syz[0] - vh * 0.42, to: syz[1] - vh * 0.62, form: 7, c: WARM, a: 0.62, rush: 1, at: function () { var p = spot(rings.getBoundingClientRect()); p[2] /= wide ? 3.7 : 4.4; return p; } });
    acts.push({ from: path[0] - vh * 0.5, to: skills[1] - vh * 0.78, form: 8, c: WARM, a: 0.20, at: wave(-0.05) });
    acts.push({ from: contact[0] - vh * 0.66, to: 1e9, form: 8, c: WARM, a: 0.30, coral: 1, at: wave(-0.26) });
  }
  // While the apps are pinned, the picture belongs to one app at a time: crossing into the next one
  // plays the whole change, so no stopping place is ever halfway between two.
  var pace = 0, inApps = false, app = -1;
  function restAt(y) {
    var b = box.getBoundingClientRect(), t = b.top + scrollY, L = (b.height - innerHeight) / N, l = (y - t) / L;
    inApps = !reduce && l > -0.1 && l < N + 0.12; if (!inApps) { app = -1; return y; }
    if (app < 0 || l < app - 0.06 || l > app + 1.06) app = clamp(Math.floor(l), 0, N - 1);
    return t + (app + 0.5) * L;
  }
  function weave(dt) {
    var h, now = scrollY, vh = innerHeight;
    now = restAt(now);
    if (held === null || reduce || Math.abs(now - held) > vh * 2.5) { held = now; pace = 0; }
    else {
      // A spring that never overshoots: quick behind your finger, slower through a change of app.
      var w = inApps ? 8.5 : 22, step = Math.min(dt, 0.05), x = held - now, q = (pace + w * x) * step, f = Math.exp(-w * step);
      held = now + (x + q) * f; pace = (pace - w * q) * f;
      if (Math.abs(now - held) < 0.3 && Math.abs(pace) < 2) { held = now; pace = 0; }
    }
    var k = 0; while (k < acts.length - 1 && held > acts[k].to) k += 1;
    var B = acts[k], A = held < B.from && k ? acts[k - 1] : B, m = A === B ? 1 : (held - A.to) / (B.from - A.to);
    if (reduce) { if (m < 0.5) B = A; A = B; m = 1; }
    // Coral only ever fades, and finishes before any text arrives.
    var tone = ramp(B.coral ? 0.34 : 0.05, B.coral ? 0.96 : 0.70, m), coral = (A.coral || 0) + ((B.coral || 0) - (A.coral || 0)) * tone;
    sky.a = A.form; sky.b = B.form; sky.m = m; sky.stream = A === B ? 0 : B.rush || 0; sky.pa = A.at(held); sky.pb = B.at(held); sky.alpha = [A.a, B.a]; sky.c = [A.c[0], A.c[1], B.c[0], B.c[1]];
    sky.ink = coral; sky.bg = DARK.map(function (d, i) { return d + (CORAL[i] - d) * coral; }); sky.light = 1; sky.spark = null; sky.drift = held / vh;
    if (reduce) return;
    var b = box.getBoundingClientRect(); words((held - b.top - scrollY) / ((b.height - vh) / N));
    h = coral > 0.995 ? 1 : ramp(0.62, 0.98, coral).toFixed(2); $$('.about .wrap, .contact .wrap').forEach(function (e) { e.style.opacity = h; });
    top.classList.toggle('dark-text', coral > 0.6);
    headerColour(coral > 0.995 ? 1 : coral > 0 ? 2 : 0);
  }
  function opening(dt) {
    clockIn += dt * 1000;
    var t = clockIn, r = innerWidth / innerHeight, rx = r > 1 ? Math.min(0.66, r * 0.38) : 0.43, ry = r > 1 ? 0.23 : 0.27;
    var turn = clamp((t - OPEN) / (ORBIT - OPEN), 0, 1), lit = smooth(clamp((t - OPEN) / 800, 0, 1)), mid = spot(card.getBoundingClientRect()), go = clamp((t - ORBIT) / WEAVE, 0, 1), first = acts[0];
    var a = -2.4 + (turn * 0.55 + smooth(turn) * 0.45) * 13.4 + go * 1.2;
    // The name glides into the top-left corner, where the header's name is, and becomes it:
    // the header's own copy stays hidden (site.css) until this one has landed on it at the same size and weight.
    var nm = $('.card-name'), me = $('.me'), p = smooth(go);
    // Offsets, not getBoundingClientRect: the name may still be rising into place.
    var nameBox = { left: nm.offsetLeft, top: nm.offsetTop, width: nm.offsetWidth, height: nm.offsetHeight };
    var to = me.getBoundingClientRect(), fx = (to.left + to.width / 2) - (nameBox.left + nameBox.width / 2), fy = (to.top + to.height / 2) - (nameBox.top + nameBox.height / 2), sc = Math.max(0.2, to.width / nameBox.width);
    nm.style.transform = 'translate(' + (fx * p).toFixed(1) + 'px,' + (fy * p).toFixed(1) + 'px) scale(' + (1 + (sc - 1) * p).toFixed(4) + ')';
    nm.style.webkitTextStrokeWidth = (0.034 * (1 - p)).toFixed(4) + 'em';
    $('.card-role').style.opacity = String(1 - ramp(0.02, 0.3, go));
    sky.a = 9; sky.b = HERO_FORM; sky.m = smooth(go); sky.stream = 0; sky.pa = [mid[0], mid[1], 1]; sky.pb = first.at(0); sky.orbit = [rx, ry]; sky.head = a; sky.alpha = [0.075, first.a]; sky.c = [WARM[0], WARM[1], WARM[0], WARM[1]];
    sky.ink = 0; sky.bg = DARK.map(function (d) { return d * lit; }); sky.light = lit; sky.spark = [mid[0] + Math.cos(a) * rx, mid[1] + Math.sin(a) * ry, 70 + 16 * Math.sin(a), lit * (1 - ramp(0, 0.3, go))];
    if (go > 0) root.classList.add('intro-out');
    if (go > 0.6) root.classList.add('ready');
    if (go >= 1) end();
  }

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

  var frame = 0, beneath = null, rows = reduce ? [] : $$('.skills dl > div');
  function skillStop() { var b = $('.skills').getBoundingClientRect(), vh = innerHeight, lo = b.top + scrollY - vh * 0.12; return { lo: lo, hi: Math.max(lo + vh * 0.2, lo + b.height - vh * 0.68) }; }
  // Over reading sections the header takes the page's colour, so text never runs through it.
  // iPhone Safari paints the strip by the clock in the header's last solid colour, so the header turns
  // solid dark for a moment after a coral section; without that the strip stays red.
  var red = false, darkUntil = 0;
  function headerColour(coral) {
    if (coral === 1) red = true; else if (!coral && red) { red = false; darkUntil = performance.now() + 700; }
    top.style.backgroundColor = coral === 1 ? '#e74c3c' : !coral && performance.now() < darkUntil ? '#0c0b0b' : coral !== 2 && beneath && beneath.matches('.syz, .path, .skills') ? 'rgb(12 11 11 / .92)' : '';
  }
  function update() {
    frame = 0;
    var vh = innerHeight, under = null;
    if (reduce && sky) sky.draw(0);
    for (var i = bands.length - 1; i >= 0; i -= 1) { var b = bands[i].getBoundingClientRect(); if (b.top <= 34 && b.bottom > 34) { under = bands[i]; break; } }
    beneath = under;
    if (!root.classList.contains('fly')) { top.classList.toggle('dark-text', !!under && under.matches('.about, .contact')); headerColour(under && under.matches('.about, .contact') ? 1 : 0); }
    // One skill lights up at a time: the first as you arrive, the last just before you leave.
    if (rows.length) {
      var mid = function (b) { return b.top + b.height / 2; }, all = rows.map(function (e) { return e.getBoundingClientRect(); }), sk = $('.skills').getBoundingClientRect(), span = skillStop();
      var line = mid(all[0]) + (mid(all[all.length - 1]) - mid(all[0])) * clamp((scrollY - span.lo) / (span.hi - span.lo), 0, 1);
      if (sk.top < vh && sk.bottom > 0) all.forEach(function (b, k) { rows[k].style.setProperty('--f', (1 - ramp(0.38, 1.12, Math.abs(mid(b) - line) / b.height)).toFixed(3)); });
    }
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
  // Links to a section land with it centred, or at its top when it is taller than the screen.
  function aim() {
    var vh = innerHeight;
    $$('.hold').forEach(function (e) { e.firstElementChild.style.setProperty('--h', e.firstElementChild.offsetHeight + 'px'); });
    [['#about', '.about'], ['.work', '.work-head'], ['#syzygy', '.syz'], ['.contact', '.contact']].forEach(function (p) {
      var el = $(p[0]), h = $(p[1]).offsetHeight;
      el.style.scrollMarginTop = (h <= vh * 1.2 ? Math.round((vh - h) / 2) : 0) + 'px';
    });
    $('.skills').style.scrollMarginTop = Math.round(vh * 0.12) + 'px';
  }
  function relay() { layPath(); aim(); if (sky) { sky.size(); plan(); if (reduce) sky.draw(0); } ask(); }
  if (sky) { plan(); sky.tick = function (dt) { if (intro) opening(dt); else weave(dt); }; }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', relay); addEventListener('load', relay);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relay);
  layPath(); aim(); update();
  if (sky) {
    var run = function () { if (document.hidden) sky.stop(); else sky.start(); };
    document.addEventListener('visibilitychange', run); run();
  } else if (!reduce) { (function loop() { var b = box.getBoundingClientRect(); words(-b.top / ((b.height - innerHeight) / N)); requestAnimationFrame(loop); })(); }

  // ---- Coming to rest ----
  // Scrolling is never held or steered. Only when it has stopped with two full-screen sections sharing
  // the view does the page finish the move, the way you were going; any touch, wheel or key takes over.
  // Inside a section, and in everything you read from the path down, it does nothing.
  function places() {
    var vh = innerHeight, top = function (e) { return e.getBoundingClientRect().top + scrollY; };
    var out = [[0, vh * 0.06]];
    $$('.hold').forEach(function (h) { var c = h.firstElementChild, H = c.offsetHeight, t = top(h); out.push([t - Math.max(0, (vh - H) / 2), t + h.offsetHeight - H - Math.min((vh - H) / 2, vh - H)]); });
    var w = top(box); out.push([w, w + box.offsetHeight - vh]); out.push([top($('.path')), 1e9]);
    return out.sort(function (a, b) { return a[0] - b[0]; });
  }
  if (!reduce) (function () {
    var last = scrollY, lastAt = 0, speed = 0, touched = false, way = 1, timer = 0, glide = 0, down = false;
    function stop() { if (glide) cancelAnimationFrame(glide); glide = 0; clearTimeout(timer); }
    function wait() { clearTimeout(timer); timer = setTimeout(function () { speed = 0; settle(scrollY); }, 130); }
    // `end` is where the page has stopped, or where a swipe is about to run out.
    function settle(end) {
      if (down || intro || glide || top.classList.contains('open')) return;
      var y = scrollY, p = places(), i = 0; while (i < p.length - 1 && end > p[i][1] + 2) i += 1;
      if (!i || end >= p[i][0] - 2) return;
      var a = p[i - 1][1], b = p[i][0], done = (end - a) / (b - a), to = way > 0 ? (done > 0.1 ? b : a) : (done < 0.9 ? a : b);
      to = Math.round(to); var d = to - y, v = d * speed > 0 ? speed : 0, t0 = 0;
      // It sets off at the speed the page already has and slows into place, so a swipe stays one movement.
      var ms = clamp(360 + Math.abs(d) * 0.5, 400, 800), push = clamp(v * ms / d, 0, 2.6);
      if (!d) return;
      clearTimeout(timer);
      (function step(t) {
        if (t) {
          t0 = t0 || t; var k = clamp((t - t0) / ms, 0, 1), ahead = k * k * (3 - 2 * k) + push * k * (1 - k) * (1 - k);
          scrollTo({ top: y + d * ahead, behavior: 'instant' }); if (k >= 1) { glide = 0; return; }
        }
        glide = requestAnimationFrame(step);
      })(0);
    }
    addEventListener('scroll', function () {
      var y = scrollY, now = performance.now(), gone = now - lastAt;
      if (!glide) {
        if (Math.abs(y - last) > 0.5) way = y > last ? 1 : -1;
        if (gone > 4) speed = gone < 100 ? speed * 0.5 + (y - last) / gone * 0.5 : 0;
        wait(); if (touched && !down && speed && Math.abs(speed) < 1.3) settle(y + speed * 480);
      }
      last = y; lastAt = now;
    }, { passive: true });
    ['wheel', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, function () { touched = false; stop(); }, { passive: true }); });
    addEventListener('mousedown', function () { down = true; }); addEventListener('mouseup', function () { down = false; wait(); });
    addEventListener('touchstart', function () { down = touched = true; stop(); }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function (e) { if (!e.touches.length) { down = false; wait(); } }, { passive: true }); });
  })();

  // ---- Numbers that keep themselves up to date ----
  // The page carries today's values for readers without JavaScript; these take over each year.
  var now = new Date();
  var years = now.getFullYear() - 2010 - (now.getMonth() < 10 ? 1 : 0); // first job: November 2010
  $$('[data-years]').forEach(function (e) { e.textContent = years; });
  $$('[data-year]').forEach(function (e) { e.textContent = now.getFullYear(); });

  // ---- Favicon follows the browser theme ----
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function fav() { var t = 'dark'; /* always the dark icon; the light files stay in the repo */ $('#favicon-32').href = 'assets/images/icon-set/' + t + '/A-32.png?v=3'; $('#favicon-16').href = 'assets/images/icon-set/' + t + '/A-16.png?v=3'; }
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
