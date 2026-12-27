// Builds index.html (the chooser) and one page per design from the content below.
// Run: node scripts/build.mjs. The pages are committed, because both hosts serve the repo as it is.
import { writeFileSync } from 'node:fs';

const EMAIL = 'aks5686@gmail.com';
const CV = 'assets/files/CV-AKS.pdf';
const DESC = 'Ayush Kumar Sethi makes phone apps used by millions. 16+ years taking apps for iPhone and Android from first idea to the app stores.';

const DESIGNS = [
  { id: 'time', file: 'time-machine.html', name: 'The Time Machine', line: 'Brass, glass and a lever that takes you through the years.', colour: '#170b09', fonts: 'family=Federant&family=Alegreya+Sans:wght@400;500;700' },
  { id: 'derelict', file: 'derelict.html', name: 'The Derelict', line: 'A silent ship, one torch, and something on the tracker.', colour: '#070908', fonts: 'family=Michroma&family=IBM+Plex+Mono:wght@400;500' },
  { id: 'hyper', file: 'hyperspace.html', name: 'Hyperspace', line: 'Jump from world to world. Every app is a planet.', colour: '#06050b', fonts: 'family=Unbounded:wght@500;800&family=Albert+Sans:wght@400;500;600' },
  { id: 'orrery', file: 'orrery.html', name: 'The Orrery', line: 'A clockwork solar system that turns as you read.', colour: '#120a09', fonts: 'family=IM+Fell+DW+Pica+SC&family=IM+Fell+DW+Pica&family=Alegreya:wght@400;500;700' },
  { id: 'ship', file: 'time-ship.html', name: 'The Time Ship', line: 'All of it at once: brass console, battered hull, stars outside.', colour: '#0b0908', fonts: 'family=Saira+Stencil+One&family=Saira:wdth,wght@75..125,400..600' },
];

// c1 and c2 are the planet's colours, ring whether it has one, seed its weather.
const APPS = [
  { id: 'outline', icon: 'outline', name: 'Outline', scale: 'Used by millions of people', text: 'Helps people use the internet privately, even in places where it is watched or blocked. This kind of app is called a VPN.', role: 'I led the app team at Teon.', tech: 'iPhone, Android and Mac. TypeScript, Swift and Kotlin.', c1: [0.02, 0.16, 0.15], c2: [0.18, 0.72, 0.62], ring: 0, seed: 2.2,
    links: [['App Store', 'https://itunes.apple.com/us/app/outline-app/id1356177741'], ['Google Play', 'https://play.google.com/store/apps/details?id=org.outline.android.client']] },
  { id: 'netskill', icon: 'netskill', name: 'NetSkill', scale: 'Training at work, made into a game', text: 'Staff learn in short lessons and collect points as they go, so training feels less like homework.', role: 'I was the technical lead, at GoodWorkLabs.', tech: 'iPhone and Android. React Native.', c1: [0.12, 0.06, 0.30], c2: [0.56, 0.42, 0.95], ring: 1, seed: 3.4,
    links: [['Website', 'https://www.netskill.com/'], ['App Store', 'https://apps.apple.com/au/app/netskill-learner-app/id6503343647'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.netskill.app']] },
  { id: 'bluesense', icon: 'bluesense', name: 'BlueSensePlus', scale: 'Connected to 10,000+ electric cars', text: 'Lets owners of the Mahindra XUV400 check on their electric car and control it from a phone or a watch.', role: 'I designed how it works, at GoodWorkLabs.', tech: 'iPhone and Apple Watch.', c1: [0.02, 0.08, 0.26], c2: [0.25, 0.56, 0.98], ring: 0, seed: 5.6,
    links: [['App Store', 'https://apps.apple.com/in/app/bluesenseplus-app-xuv400/id6443952494']] },
  { id: 'greetings', icon: '123g', name: '123Greetings', scale: '120 million people over its lifetime', text: 'Sends greeting cards from your phone, for birthdays, festivals and everything between. A change I made to its adverts raised the app’s ad income by 30% in three months.', role: 'I led the iPhone app, at Intrasoft.', tech: 'iPhone.', c1: [0.36, 0.04, 0.10], c2: [1.0, 0.45, 0.42], ring: 1, seed: 7.1,
    links: [['App Store', 'https://apps.apple.com/in/app/greeting-cards-wishes/id718873921']] },
  { id: 'sanmarg', icon: 'sanmarg', name: 'Sanmarg', scale: 'A daily newspaper in your pocket', text: 'One of India’s leading Hindi newspapers, with news alerts and the printed paper on your screen. It still works when you have no signal.', role: 'I designed how it works.', tech: 'iPhone and Android.', c1: [0.36, 0.12, 0.02], c2: [1.0, 0.64, 0.24], ring: 0, seed: 8.8,
    links: [['Website', 'https://sanmarg.in/'], ['App Store', 'https://apps.apple.com/in/app/sanmarg-hindi-daily/id6478143397'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.sanmarg.android.v1']] },
  { id: 'cameramatics', icon: 'camrematics', name: 'CameraMatics', scale: 'On 500+ vans and trucks', text: 'Shows transport companies what is happening on the road as it happens, so they can spot risks early. There is one app for managers and one for drivers.', role: 'I designed the system and connected its parts, at IndusNet.', tech: 'Two iPhone apps.', c1: [0.12, 0.14, 0.17], c2: [0.72, 0.80, 0.86], ring: 0, seed: 10.4,
    links: [['Manager app', 'https://apps.apple.com/in/app/cameramatics-manager/id1456119183'], ['Driver app', 'https://apps.apple.com/in/app/cameramatics-driver/id1440009778']] },
];

const CAREER = [
  [2026, 'Dec 2026 to now', 'TutorCloud', 'Lead Mobile Application Developer', 'I look after the iPhone and Android apps. The Android app is out, and I’m building the iPhone one from scratch to match it.'],
  [2026, 'May to Dec 2026', 'Syzygy', 'Creator, open source', 'I built a free set of ready-made parts that help other developers make apps faster. I still look after it.'],
  [2025, 'Mar 2025 to Apr 2026', 'Teon', 'Lead Mobile Developer', 'I led the work on Outline, a privacy app used by millions. New versions went from once a month to every three weeks.'],
  [2021, 'Oct 2021 to Aug 2024', 'GoodWorkLabs', 'Technical Lead', 'I ran eight or more apps at a time for different companies, and drew up the plans that won new ones.'],
  [2017, 'Oct 2017 to Sep 2021', 'IndusNet Technologies', 'Senior Software Engineer', 'More than 20 apps for finance, health and business. I coached over ten developers along the way.'],
  [2017, 'Jan to Sep 2017', 'MET Technologies', 'Senior iOS Developer', 'Five or more iPhone apps, each from the first conversation to the App Store.'],
  [2015, 'Jan 2015 to May 2016', 'Intrasoft Technologies', 'Specialist, Technology', 'I led the 123Greetings iPhone app, used by 120 million people over its lifetime.'],
  [2013, 'Mar 2013 to Dec 2014', 'Brishti Technologies', 'iOS Developer', 'iPhone apps, and games for the web and phones.'],
  [2010, 'Nov 2010 to Feb 2013', 'Radikal Labs', 'Flash Programmer', 'Where it started: small interactive apps and animations.'],
];

const SKILLS = [
  ['iPhone, iPad and Watch', 'Swift, SwiftUI, UIKit, Objective-C, watchOS'],
  ['Android', 'Kotlin, Jetpack Compose, Java'],
  ['One app for both', 'React Native, TypeScript, Flutter, Dart, Capacitor'],
  ['Planning how an app fits together', 'Clean Architecture, MVVM, MVI, VIPER, design systems, REST, GraphQL, OAuth 2.0'],
  ['Getting it to people, safely and often', 'GitHub Actions, GitLab CI, Fastlane, Xcode Cloud, Firebase, App Store Connect, Play Console'],
  ['Working with AI', 'Claude Code, Codex, Cursor, AI features inside apps, agents with limits and review'],
  ['Leading people', 'Planning, code review, mentoring, winning projects'],
];

const PLATFORMS = [['iPhone', 'ios'], ['Android', 'android'], ['React Native', 'rn'], ['Flutter', 'flutter']];

const ext = 'target="_blank" rel="noopener"';
const appLinks = (a) => `<p class="links">${a.links.map(([t, u]) => `<a href="${u}" ${ext}>${t}<span class="sr-only"> for ${a.name}</span></a>`).join('')}</p>`;
const appBody = (a) => `<h3>${a.name}</h3><p class="scale">${a.scale}</p><p>${a.text}</p><p class="role">${a.role}</p>${appLinks(a)}<p class="tech">${a.tech}</p>`;
const appIcon = (a) => `<img src="assets/images/projectIcons/${a.icon}.webp" alt="" width="400" height="400" loading="lazy" draggable="false" />`;
const planet = (a) => `data-c1="${a.c1}" data-c2="${a.c2}" data-ring="${a.ring}" data-seed="${a.seed}"`;

const head = (d, title) => `<!DOCTYPE html>
<html lang="en" data-design="${d ? d.id : 'home'}">
<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-Q4SKCVK2SE"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-Q4SKCVK2SE');
  </script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="theme-color" content="${d ? d.colour : '#050404'}" />
  <link id="favicon-32" rel="icon" type="image/png" sizes="32x32" href="assets/images/icon-set/dark/A-32.png" />
  <link id="favicon-16" rel="icon" type="image/png" sizes="16x16" href="assets/images/icon-set/dark/A-16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="assets/images/icon-set/light/A-180.png" />
  <title>${title}</title>
  <meta name="description" content="${DESC}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://aks5686.github.io" />
  <meta property="og:title" content="Ayush Kumar Sethi — Mobile Technical Architect" />
  <meta property="og:description" content="${DESC}" />
  <meta property="og:image" content="https://aks5686.github.io/assets/images/cover/AKS-OG-Social.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="canonical" href="https://aks5686.github.io" />
  <link rel="manifest" href="/manifest.json" />
  <script type="application/ld+json">{"@context":"https://schema.org","@type":"Person","name":"Ayush Kumar Sethi","jobTitle":"Mobile Technical Architect","url":"https://aks5686.github.io","worksFor":{"@type":"Organization","name":"TutorCloud"},"sameAs":["https://www.linkedin.com/in/aks5686/","https://github.com/aks5686"]}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${d ? d.fonts : 'family=Unbounded:wght@500;800&family=Albert+Sans:wght@400;500;600'}&display=swap" />
  <link rel="stylesheet" href="assets/themes/common.css" />
  <link rel="stylesheet" href="assets/themes/${d ? d.id : 'home'}.css" />
  <script>
    // Black before the first paint, so the intro always starts in the dark.
    (function (r) {
      r.classList.add('js');
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || (location.hash && !(nav && nav.type === 'reload'))) { r.classList.add('ready'); return; }
      r.classList.add('intro-on');
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      setTimeout(function () { r.classList.remove('intro-on'); r.classList.add('ready'); }, 12000);
    })(document.documentElement);
  </script>
</head>`;

const top = () => `<a class="skip" href="#main">Skip to content</a>
  <header class="top">
    <a class="me" href="#main">Ayush Kumar Sethi</a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main"><a href="#apps">Apps</a><a href="#career">Career</a><a href="#syzygy">Open source</a><a href="${CV}" download>CV</a><a href="#contact">Contact</a><a class="home" href="index.html">Change design</a></nav>
  </header>`;

const hero = (extra = '') => `<section class="hero" data-dim="0">
    <div class="hero-in">
      <h1>Shipped to <em>millions.</em></h1>
      <p class="sub">I’m Ayush Kumar Sethi. I make phone apps. For <span data-years>16</span> years I’ve taken them from first idea to the app stores, for iPhone and Android.</p>
      <p class="cta"><a class="btn solid" href="#apps">See the apps</a><a class="btn" href="${CV}" download>Download CV</a></p>
    </div>${extra}
  </section>`;

const ABOUT = `<p class="big"><span data-years>16</span> years. More than 30 apps. One of them has been used by <b>120 million people.</b></p>
      <p>I decide how an app should work, then stay to build it and get it into people’s hands. That has meant an app that protects people’s privacy, one that talks to an electric car, a daily newspaper, and one that watches over vans and trucks.</p>
      <p>I lead teams, win projects and still write the code myself. I use AI tools every day to work faster, and I check their work the way I’d check anyone’s.</p>`;
const about = (dim) => `<section class="about" id="about" data-dim="${dim}"><div class="wrap"><h2 class="sr-only">About</h2><div class="about-in">
      ${ABOUT}
    </div></div></section>`;

const syz = (dim) => `<section class="syz" id="syzygy" data-dim="${dim}"><div class="wrap"><div class="plate">
      <h2>Syzygy</h2>
      <p class="lead">Free building blocks for making apps.</p>
      <p>Most apps get built twice, once for iPhone and once for Android. Syzygy is a set of ready-made parts I built that behave the same on both, so developers can make apps faster and with fewer mistakes. Anyone can use it, for free.</p>
      <p class="cta"><a class="btn solid" href="https://syzygy-hub.github.io/">Visit Syzygy</a><a class="btn" href="https://github.com/Syzygy-Hub" ${ext}>See the code</a></p>
      <p class="tech">For developers, starter guides: ${PLATFORMS.map(([n, p]) => `<a href="https://syzygy-hub.github.io/start-${p}.html">${n}</a>`).join(' ')}</p>
    </div></div></section>`;

const skills = (dim) => `<section class="skills" id="skills" data-dim="${dim}"><div class="wrap">
      <h2>What I work with</h2>
      <dl>${SKILLS.map(([t, x]) => `<div><dt>${t}</dt><dd>${x}</dd></div>`).join('')}</dl>
    </div></section>`;

const contact = (dim) => `<section class="contact" id="contact" data-dim="${dim}"><div class="wrap contact-in">
      <div>
        <h2>Let’s build something great.</h2>
        <p class="lead">I’m open to senior mobile and technical leadership roles worldwide, remote first.</p>
        <ul class="ways"><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li><a href="tel:+918017776984">+91 80177 76984</a></li><li><a href="https://www.linkedin.com/in/aks5686/" target="_blank" rel="me noopener">LinkedIn</a></li><li><a href="https://github.com/aks5686" target="_blank" rel="me noopener">GitHub</a></li></ul>
      </div>
      <form id="contactForm" novalidate>
        <p><label for="name">Your name</label><input type="text" id="name" name="name" autocomplete="name" /></p>
        <p><label for="email">Email address</label><input type="email" id="email" name="email" autocomplete="email" /></p>
        <p><label for="message">Message</label><textarea id="message" name="message" rows="5"></textarea></p>
        <p class="hp" aria-hidden="true"><label for="website">Leave this empty</label><input type="text" id="website" name="website" tabindex="-1" autocomplete="off" /></p>
        <p class="note" id="formNote" role="status"></p>
        <button type="submit" class="btn solid" id="sendBtn">Send message</button>
      </form>
    </div></section>`;

const foot = (d) => `<footer class="foot" data-dim="0.9"><div class="wrap">
    <p>© <span data-year>2026</span> Ayush Kumar Sethi · Built with Care</p>
    <nav aria-label="Designs">${DESIGNS.map((x) => (x === d ? `<span aria-current="page">${x.name}</span>` : `<a href="${x.file}">${x.name}</a>`)).join('')}<a href="index.html">All designs</a></nav>
  </div></footer>`;

const page = (d, body) => `${head(d, 'Ayush Kumar Sethi — Mobile Technical Architect')}
<body>
  <canvas class="scene" data-scene="${d.id}" aria-hidden="true"></canvas>
  <div class="veil" aria-hidden="true"></div>
  <button class="intro-skip" type="button">Skip</button>
  ${top()}
  <main id="main">
  ${body}
  </main>
  ${foot(d)}
  <script src="assets/themes/scenes.js" defer></script>
  <script src="assets/themes/themes.js" defer></script>
</body>
</html>
`;

const stops = CAREER.map(([y, when, co, title, t]) => `<li class="stop" data-y="${y}"><p class="when">${when}</p><h3>${co}</h3><p class="title">${title}</p><p>${t}</p></li>`).join('\n        ');
const careerHead = (h, sub) => `<h2>${h}</h2>${sub ? `<p class="hint">${sub}</p>` : ''}`;
const lever = (dim, h) => `<section class="career" id="career" data-dim="${dim}"><div class="wrap">
      ${careerHead(h, '')}
      <div class="travel" data-lever>
        <ol class="stops">
        ${stops}
        </ol>
      </div>
    </div></section>`;
const tracker = (dim, h) => `<section class="apps" id="apps" data-dim="${dim}"><div class="wrap">
      <h2>${h}</h2>
      <div class="track" data-tracker>
        <div class="readouts">
        ${APPS.map((a) => `<article class="app" id="app-${a.id}" data-name="${a.name}" ${planet(a)}>${appIcon(a)}<div>${appBody(a)}</div></article>`).join('\n        ')}
        </div>
      </div>
    </div></section>`;

const PAGES = {
  time: () => [hero(), about(0.62),
    `<section class="apps" id="apps" data-dim="0.72"><div class="wrap"><h2>Things I’ve made</h2><div class="roundels">
      ${APPS.map((a) => `<article class="app" id="app-${a.id}"><div class="roundel">${appIcon(a)}</div><div class="card">${appBody(a)}</div></article>`).join('\n      ')}
    </div></div></section>`,
    lever(0.62, 'Pull the lever'), syz(0.55), skills(0.80), contact(0.70)].join('\n  '),
  derelict: () => [hero(), about(0.35), tracker(0.55, 'Six signals found'),
    `<section class="career" id="career" data-dim="0.62"><div class="wrap">${careerHead('The ship’s log')}<ol class="stops log">
        ${stops}
        </ol></div></section>`, syz(0.45), skills(0.72), contact(0.62)].join('\n  '),
  hyper: () => [hero(),
    `<section class="about crawl" id="about" data-dim="0"><h2 class="sr-only">About</h2><div class="crawl-view"><div class="about-in">${ABOUT}</div></div></section>`,
    `<section class="apps" id="apps" data-dim="0"><h2 class="sr-only">Apps</h2>
    ${APPS.map((a) => `<article class="app world" id="app-${a.id}" ${planet(a)}><div class="wrap"><div class="card">${appIcon(a)}${appBody(a)}</div></div></article>`).join('\n    ')}
    </section>`,
    `<section class="career" id="career" data-dim="0.25"><div class="wrap">${careerHead('The route here', 'Scroll sideways to travel back.')}</div><div class="route" tabindex="0" role="region" aria-label="Career, newest first"><ol class="stops">
        ${stops}
        </ol></div></section>`, syz(0.35), skills(0.55), contact(0.45)].join('\n  '),
  orrery: () => [hero(), about(0.55),
    `<section class="apps" id="apps" data-dim="0"><h2 class="sr-only">Apps</h2>
    ${APPS.map((a, i) => `<article class="app body" id="app-${a.id}" data-focus="${i}"><div class="wrap"><div class="plate">${appIcon(a)}${appBody(a)}</div></div></article>`).join('\n    ')}
    </section>`,
    `<section class="career" id="career" data-dim="0.78"><div class="wrap years" data-dial>
      <div class="dial-col">${careerHead('The years so far')}<div class="dial" aria-hidden="true"></div></div>
      <ol class="stops">
        ${stops}
      </ol></div></section>`, syz(0.45), skills(0.78), contact(0.70)].join('\n  '),
  ship: () => [hero(), about(0.55), tracker(0.30, 'Pick a destination'), lever(0.40, 'Set the year'), syz(0.50), skills(0.74), contact(0.64)].join('\n  '),
};

for (const d of DESIGNS) writeFileSync(d.file, page(d, PAGES[d.id]()));

// Each door is lettered in its design's own typeface; only the letters it needs are fetched.
const DOOR_FACE = { time: 'Federant', derelict: 'Michroma', orrery: 'IM Fell DW Pica SC', ship: 'Saira Stencil One' };
const doorFonts = DESIGNS.filter((d) => DOOR_FACE[d.id]).map((d) => `  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${DOOR_FACE[d.id].replaceAll(' ', '+')}&text=${encodeURIComponent([...new Set(d.name)].sort().join(''))}&display=swap" />`).join('\n');

writeFileSync('index.html', `${head(null, 'Ayush Kumar Sethi — Mobile Technical Architect').replace('</head>', `${doorFonts}\n</head>`)}
<body>
  <a class="skip" href="#doors">Skip to the designs</a>
  <button class="intro-skip" type="button">Skip</button>
  <main>
    <header class="intro-head">
      <h1><span class="name">Ayush Kumar Sethi</span> Shipped to <em>millions.</em></h1>
      <p>I make phone apps, and have for <span data-years>16</span> years. Pick a door to look around.</p>
    </header>
    <div class="spark" aria-hidden="true"></div>
    <ul class="doors" id="doors">
${DESIGNS.map((d, i) => `      <li style="--i:${i}"><a href="${d.file}" data-id="${d.id}"><img src="assets/themes/doors/${d.id}.webp" alt="" width="900" height="1200" /><span class="door-text"><span class="door-name">${d.name}</span><span class="door-line">${d.line}</span></span></a></li>`).join('\n')}
    </ul>
  </main>
  <footer>
    <p>© <span data-year>2026</span> Ayush Kumar Sethi · Built with Care</p>
    <p class="quick"><a href="${CV}" download>Download CV</a><a href="mailto:${EMAIL}">Email me</a><a href="https://www.linkedin.com/in/aks5686/" target="_blank" rel="me noopener">LinkedIn</a><a href="original.html">The previous design</a></p>
  </footer>
  <script src="assets/themes/themes.js" defer></script>
</body>
</html>
`);
console.log(`Built index.html and ${DESIGNS.length} designs`);
