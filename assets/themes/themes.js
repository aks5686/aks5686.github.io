// Behaviour shared by the chooser and the five designs. Everything works as plain pages without it.
(function () {
  var root = document.documentElement, design = root.dataset.design;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var step = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var make = function (tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  var nums = function (s) { return s.split(',').map(Number); };

  // ---- Numbers that keep themselves up to date ----
  var now = new Date(), years = now.getFullYear() - 2010 - (now.getMonth() < 10 ? 1 : 0); // first job: November 2010
  $$('[data-years]').forEach(function (e) { e.textContent = years; });
  $$('[data-year]').forEach(function (e) { e.textContent = now.getFullYear(); });

  // ---- Favicon: the light icon on dark browser tabs, and the dark one on light tabs ----
  var tab = matchMedia('(prefers-color-scheme: dark)');
  function fav() { [16, 32].forEach(function (n) { $('#favicon-' + n).href = 'assets/images/icon-set/' + (tab.matches ? 'light' : 'dark') + '/A-' + n + '.png'; }); }
  fav(); tab.addEventListener('change', fav);

  // ---- Remember the design, so the chooser can point back to it ----
  var KEY = 'aks-design';
  function recall() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  if (design !== 'home') { try { localStorage.setItem(KEY, design); } catch (e) { /* private window */ } }

  // ---- Intro: always starts black. Any key, click or scroll skips it ----
  var LENGTH = design === 'home' ? 3600 : 7000, playing = root.classList.contains('intro-on'), begun = 0, finish = function () {};
  if (playing) {
    scrollTo(0, 0);
    var keys = ['click', 'keydown', 'wheel', 'touchmove'];
    finish = function () { playing = false; keys.forEach(function (k) { removeEventListener(k, finish); }); root.classList.remove('intro-on'); root.classList.add('ready'); };
    keys.forEach(function (k) { addEventListener(k, finish, { passive: true }); });
  }

  if (design === 'home') {
    var back = recall(), door = back && $('[data-id="' + back + '"]');
    if (door) { door.classList.add('last'); make('span', 'door-last', $('.door-text', door)).textContent = 'You were here last'; }
    if (playing) setTimeout(function () { if (playing) finish(); }, LENGTH);
    return;
  }

  // ---- The scene ----
  var canvas = $('.scene'), sc = window.Scene && window.Scene(canvas, design, reduce);
  if (!sc) { root.classList.add('no-gl'); finish(); }
  var kick = 0, wide = true, sections = $$('[data-dim]'), pages = $$('.world'), bodies = $$('.body');
  var target = { dim: 0, focus: -1, warp: 0 }, planetNow = null;
  function hex(el) { return { c1: nums(el.dataset.c1), c2: nums(el.dataset.c2), ring: +el.dataset.ring, seed: +el.dataset.seed }; }
  var HOME_PLANET = { c1: [0.30, 0.04, 0.03], c2: [1.0, 0.46, 0.30], ring: 1, seed: 1.3 };

  function read() {
    var vh = innerHeight, vw = innerWidth, y = scrollY, r = vw / vh; wide = r > 1;
    if (!sc) return;
    sc.page = y / vh;
    var dim = 0;
    sections.forEach(function (s) { var b = s.getBoundingClientRect(); if (b.top < vh * 0.55 && b.bottom > vh * 0.45) dim = +s.dataset.dim; });
    if (!wide && y > vh * 0.5) dim = Math.max(dim, design === 'hyper' || design === 'orrery' ? 0.30 : 0.55);
    target.dim = dim;
    if (design === 'hyper') {
      var best = null, bd = 9;
      pages.forEach(function (p) { var b = p.getBoundingClientRect(), d = (b.top + b.height / 2 - vh / 2) / b.height; if (Math.abs(d) < Math.abs(bd)) { bd = d; best = p; } });
      var hero = clamp(1 - y / (vh * 0.8), 0, 1), pr = HOME_PLANET, x, py, rad;
      var near = best && Math.abs(bd) < 0.5;
      if (near) { pr = hex(best); }
      var hx = wide ? r * 0.5 - 0.42 : 0.10, hy = wide ? -0.02 : 1 / r * 0.5 - 0.42, hr = wide ? 0.34 : 0.27;
      if (near) { var vis = 1 - step(0.26, 0.48, Math.abs(bd)), pass = Math.max(0, -bd); x = hx * (1 + pass * 1.6); py = hy + (wide ? 0 : 0); rad = hr * (bd > 0 ? vis : 1 + pass * 1.5) * (bd < 0 ? 1 - step(0.36, 0.5, pass) : 1); target.warp = step(0.30, 0.49, Math.abs(bd)); }
      else { x = hx + (1 - hero) * 0.3; py = hy + (1 - hero) * 0.7; rad = hr * hero; target.warp = 0; }
      sc.body = [x, py, rad, pr.ring]; sc.c1 = pr.c1; sc.c2 = pr.c2; sc.focus = pr.seed;
    }
    if (design === 'orrery') {
      target.focus = -1;
      bodies.forEach(function (b, i) { var q = b.getBoundingClientRect(); if (q.top < vh * 0.55 && q.bottom > vh * 0.45) target.focus = i; });
    }
  }
  // Where the middle of the scene sits: beside the words on wide screens, above them on tall ones.
  function seat() {
    var y = scrollY / innerHeight, r = innerWidth / innerHeight, side = { time: 0.30, derelict: 0.12, orrery: 0.34, ship: 0.32 }[design] || 0;
    var s = wide ? clamp(side * r / 1.6, 0, 0.42) : 0, up = wide ? 0 : { time: 0.30, derelict: 0.12, orrery: 0.42, ship: 0.34 }[design] || 0;
    if (design === 'ship' || design === 'time') { var keep = 1 - step(0.6, 1.3, y) * 0.4; s *= keep; }
    return [s, up];
  }
  var spin = [0.6, 2.4, 4.0, 5.3, 1.5, 3.2];
  if (sc) {
    sc.onframe = function (dt) {
      if (playing) {
        begun += dt * 1000; sc.intro = clamp(begun / LENGTH, 0, 1);
        if (begun > LENGTH * 0.72) root.classList.add('ready');
        if (begun >= LENGTH) finish();
      } else sc.intro = sc.intro < 1 ? Math.min(1, sc.intro + dt * 1.6) : 1;
      var e = reduce ? 1 : 1 - Math.exp(-dt * 5), at = seat();
      sc.dim += (target.dim - sc.dim) * e;
      sc.centre[0] += (at[0] - sc.centre[0]) * e; sc.centre[1] += (at[1] - sc.centre[1]) * e;
      kick = Math.max(0, kick - dt * 0.9);
      sc.warp += (Math.max(target.warp, step(0, 0.55, kick)) - sc.warp) * (reduce ? 0 : 1 - Math.exp(-dt * 9));
      if (design === 'orrery') {
        sc.focus = target.focus;
        for (var i = 0; i < 6; i += 1) {
          spin[i] += dt * 0.16 / (0.6 + i * 0.35) * (playing ? 1 + 5 * (1 - sc.intro) : 1);
          // The chosen world swings round to the front, where the light catches it.
          if (target.focus === i) { var to = 0.95 - i * 0.05, d = Math.atan2(Math.sin(to - spin[i]), Math.cos(to - spin[i])); spin[i] += d * (reduce ? 1 : 1 - Math.exp(-dt * 2.6)); }
          sc.angles[i] = spin[i];
        }
      }
    };
    if (playing) { sc.intro = 0; sc.centre = seat(); } else sc.centre = seat();
    var run = function () { if (document.hidden) sc.stop(); else sc.start(); };
    document.addEventListener('visibilitychange', run);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') sc.m = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true });
    window.__scene = sc;
  }
  var asked = 0;
  function ask() { if (!asked) asked = requestAnimationFrame(function () { asked = 0; read(); lights(); if (reduce && sc) sc.draw(0); }); }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', function () { if (sc) sc.size(); ask(); });

  // ---- Menu ----
  var bar = $('.top'), menu = $('.menu');
  function setMenu(open) { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; }
  menu.addEventListener('click', function () { setMenu(!bar.classList.contains('open')); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // ---- The lever: one stop of the career at a time ----
  $$('[data-lever]').forEach(function (box) {
    var list = $$('.stop', box), n = list.length, at = 0;
    box.classList.add('live');
    var desk = document.createElement('div'); desk.className = 'desk'; box.insertBefore(desk, box.firstChild);
    var clock = make('div', 'clock', desk); clock.setAttribute('aria-hidden', 'true');
    var drums = [0, 1, 2, 3].map(function () { var d = make('span', 'drum', clock), reel = make('span', 'reel', d); reel.innerHTML = '0123456789'.split('').map(function (c) { return '<i>' + c + '</i>'; }).join(''); return reel; });
    var ctl = make('div', 'ctl', desk), older = make('button', 'nudge', ctl), slot = make('div', 'slot', ctl), input = make('input', 'range', slot), newer = make('button', 'nudge', ctl);
    older.type = newer.type = 'button'; older.textContent = 'Earlier'; newer.textContent = 'Later';
    input.type = 'range'; input.min = 0; input.max = n - 1; input.step = 1; input.value = n - 1; input.setAttribute('aria-label', 'Travel through my career');
    var arm = make('span', 'arm', slot); arm.setAttribute('aria-hidden', 'true');
    function go(i, quiet) {
      at = clamp(i, 0, n - 1);
      list.forEach(function (s, k) { s.hidden = k !== at; });
      var s = list[at]; String(s.dataset.y).split('').forEach(function (c, k) { drums[k].style.transform = 'translateY(' + (-10 * +c) + '%)'; });
      input.value = n - 1 - at; slot.style.setProperty('--at', (n - 1 - at) / (n - 1)); input.setAttribute('aria-valuetext', $('h3', s).textContent + ', ' + $('.when', s).textContent);
      older.disabled = at === n - 1; newer.disabled = at === 0;
      if (!quiet) kick = 1;
    }
    input.addEventListener('input', function () { go(n - 1 - input.value); });
    older.addEventListener('click', function () { go(at + 1); }); newer.addEventListener('click', function () { go(at - 1); });
    go(0, true);
  });

  // ---- The tracker: a sweep that finds the apps ----
  $$('[data-tracker]').forEach(function (box) {
    var apps = $$('.app', box), at = 0, spots = [[0.42, -0.9], [0.70, 0.35], [0.50, 1.75], [0.80, 2.75], [0.60, 3.75], [0.84, 4.75]];
    box.classList.add('live');
    var dish = document.createElement('div'); dish.className = 'dish'; box.insertBefore(dish, box.firstChild);
    var cv = make('canvas', '', dish), g = cv.getContext('2d'); cv.setAttribute('aria-hidden', 'true');
    var btns = apps.map(function (a, i) {
      var b = make('button', 'blip', dish); b.type = 'button'; b.innerHTML = '<i></i><span></span>'; $('span', b).textContent = a.dataset.name;
      b.style.left = 50 + Math.cos(spots[i][1]) * spots[i][0] * 50 + '%'; b.style.top = 50 + Math.sin(spots[i][1]) * spots[i][0] * 50 + '%';
      b.addEventListener('click', function () { go(i); }); return b;
    });
    function go(i, quiet) {
      at = i; apps.forEach(function (a, k) { a.hidden = k !== i; }); btns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
      if (design === 'ship' && sc) { var p = hex(apps[i]), set = function () { sc.body = [-0.30, 0.17, 0.30, p.ring]; sc.c1 = p.c1; sc.c2 = p.c2; sc.focus = p.seed; }; if (quiet) set(); else { kick = 1; setTimeout(set, 420); } }
    }
    var ink = getComputedStyle(root).getPropertyValue('--track').trim() || '255,110,80', seen = false, raf = 0;
    function size() { var s = dish.clientWidth * Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = s; paint(performance.now()); }
    function paint(ts) {
      var s = cv.width, c = s / 2, R = c * 0.97, a = reduce ? -0.6 : ts / 1000 * 1.35 % (Math.PI * 2), i; g.clearRect(0, 0, s, s); g.lineWidth = Math.max(1, s / 420);
      for (i = 1; i <= 4; i += 1) { g.strokeStyle = 'rgba(' + ink + ',' + (i === 4 ? 0.65 : 0.22) + ')'; g.beginPath(); g.arc(c, c, R * i / 4, 0, 7); g.stroke(); }
      for (i = 0; i < 72; i += 1) { var t = i * Math.PI / 36, l = i % 6 ? 0.965 : 0.93; g.strokeStyle = 'rgba(' + ink + ',.4)'; g.beginPath(); g.moveTo(c + Math.cos(t) * R * l, c + Math.sin(t) * R * l); g.lineTo(c + Math.cos(t) * R, c + Math.sin(t) * R); g.stroke(); }
      for (i = 0; i < 46; i += 1) { g.fillStyle = 'rgba(' + ink + ',' + (0.17 * Math.pow(1 - i / 46, 1.6)) + ')'; g.beginPath(); g.moveTo(c, c); g.arc(c, c, R, a - (i + 1) * 0.028, a - i * 0.028 + 0.004); g.fill(); }
      g.strokeStyle = 'rgba(' + ink + ',.9)'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * R, c + Math.sin(a) * R); g.stroke();
      btns.forEach(function (b, k) { var d = (a - spots[k][1]) % (Math.PI * 2); if (d < 0) d += Math.PI * 2; b.style.setProperty('--hot', reduce ? 0.6 : Math.max(0, 1 - d / 3.4).toFixed(2)); });
    }
    function loop(ts) { raf = 0; if (!seen) return; paint(ts); raf = requestAnimationFrame(loop); }
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen && !raf && !reduce) raf = requestAnimationFrame(loop); }).observe(dish);
    addEventListener('resize', size); size(); go(0, true);
  });

  // ---- The dial of years ----
  $$('[data-dial]').forEach(function (box) {
    var dial = $('.dial', box), svg = '<svg viewBox="-200 -200 400 400"><circle r="196"/><circle r="150"/><circle r="62"/><g class="ticks">';
    for (var y = 2010; y <= 2027; y += 1) { svg += '<g transform="rotate(' + (y - 2010) * 20 + ')"><line y1="-196" y2="-182"/><line y1="-156" y2="-150"/><text y="-162">' + y + '</text>' + [5, 10, 15].map(function (m) { return '<line transform="rotate(' + m + ')" y1="-196" y2="-189"/>'; }).join('') + '</g>'; }
    svg += '</g><g class="cog">'; for (var i = 0; i < 24; i += 1) svg += '<rect x="-7" y="-76" width="14" height="16" transform="rotate(' + i * 15 + ')"/>';
    dial.innerHTML = svg + '</g><path class="hand" d="M0 -146 L7 -40 L0 -20 L-7 -40 Z"/><circle class="hub" r="16"/></svg>';
    box.classList.add('live'); box._ticks = $('.ticks', dial); box._cog = $('.cog', dial);
  });

  // Entries light up as they pass the middle of the screen; the dial follows them.
  var lit = $$('.log .stop, .years .stop'), dialBox = $('[data-dial]'), crawl = $('.crawl');
  function lights() {
    var vh = innerHeight, on = null;
    lit.forEach(function (s) { var t = s.getBoundingClientRect().top; s.classList.toggle('on', t < vh * 0.72); if (t < vh * 0.6) on = s; });
    if (dialBox && dialBox._ticks) { var yr = +(on || lit[0]).dataset.y; dialBox._ticks.style.transform = 'rotate(' + (-(yr - 2010) * 20) + 'deg)'; dialBox._cog.style.transform = 'rotate(' + (yr - 2010) * 47 + 'deg)'; lit.forEach(function (s) { s.classList.toggle('now', s === (on || lit[0])); }); }
    if (crawl && !reduce) { var c = crawl.getBoundingClientRect(); crawl.style.setProperty('--go', clamp(-c.top / (c.height - vh), -0.2, 1).toFixed(4)); }
  }

  read(); lights(); if (sc) { sc.dim = target.dim; run(); }
  addEventListener('load', ask);

  // ---- Contact form: sent by functions/api/contact.js, on both copies of the site ----
  var MAILER = location.hostname === 'aks5686.pages.dev' ? '/api/contact' : 'https://aks5686.pages.dev/api/contact';
  var form = $('#contactForm'), note = $('#formNote'), send = $('#sendBtn');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = { name: $('#name'), email: $('#email'), message: $('#message') };
    var bad = Object.keys(f).filter(function (k) { var v = f[k].value.trim(); return !v || (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)); });
    Object.keys(f).forEach(function (k) { f[k].setAttribute('aria-invalid', String(bad.indexOf(k) >= 0)); });
    if (bad.length) { note.className = 'note error'; note.textContent = bad[0] === 'email' && f.email.value.trim() ? 'Check the email address. It should look like name@company.com.' : 'Fill in your ' + bad.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' to send this.'; f[bad[0]].focus(); return; }
    send.disabled = true; send.textContent = 'Sending…'; note.textContent = '';
    fetch(MAILER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: f.name.value.trim(), email: f.email.value.trim(), message: f.message.value.trim(), website: $('#website').value }) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); }).then(function () { note.className = 'note good'; note.textContent = 'Message sent. I’ll get back to you soon.'; form.reset(); })
      .catch(function () { note.className = 'note error'; note.textContent = 'The message didn’t send. Please email me at aks5686@gmail.com instead.'; })
      .then(function () { send.disabled = false; send.textContent = 'Send message'; });
  });
})();
