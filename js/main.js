(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -70 }, autoRaf: true });
  }

  /* ---------- counters ---------- */
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    var to = +el.dataset.to, t0 = null, dur = reduce ? 1 : 1500;
    function fmt(v) { return to >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v)); }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- hero entrance ---------- */
  var hero = document.querySelector('.hero');
  // one choreographed sequence: tagline -> name -> role -> intro -> buttons, panel in parallel, numbers last
  var ORDER_MS = [['.kicker', 0], ['.panel', 220], ['.role', 520], ['.hero__lede', 640], ['.hero__cta', 760]];
  function startHero() {
    ORDER_MS.forEach(function (o) { var el = hero.querySelector(o[0]); if (el) el.style.setProperty('--d', o[1] + 'ms'); });
    hero.querySelectorAll('.kpi').forEach(function (el, i) { el.style.setProperty('--d', (950 + i * 90) + 'ms'); });
    requestAnimationFrame(function () {
      hero.classList.add('in');
      hero.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    });
    setTimeout(function () { hero.querySelectorAll('.num').forEach(countUp); }, reduce ? 0 : 1100);
  }
  var heroStarted = false;
  function go() { if (!heroStarted) { heroStarted = true; startHero(); } }
  // wait for fonts and the illustration to be ready (so nothing pops in late), but never longer than ~0.9s
  var spriteImg = document.querySelector('.sprite--formal');
  Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    spriteImg && spriteImg.decode ? spriteImg.decode().catch(function () {}) : Promise.resolve()
  ]).then(go);
  setTimeout(go, 900);


  /* ---------- the rain: bills by default; the little button cycles it ---------- */
  var KINDS = {
    bill: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 32'%3E%3Crect x='1' y='1' width='62' height='30' rx='3' fill='%2386b56a' stroke='%23476b34' stroke-width='2'/%3E%3Crect x='6' y='5' width='52' height='22' rx='2' fill='none' stroke='%23e6f0d8' stroke-width='1.2'/%3E%3Ccircle cx='32' cy='16' r='8' fill='%23e6f0d8'/%3E%3Ctext x='32' y='20.5' font-family='Georgia,serif' font-size='12' font-weight='700' text-anchor='middle' fill='%23476b34'%3E%24%3C/text%3E%3C/svg%3E\")",
    cricket: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cdefs%3E%3CradialGradient id='g' cx='.35' cy='.3' r='.8'%3E%3Cstop offset='0' stop-color='%23d9493c'/%3E%3Cstop offset='.6' stop-color='%23a51f17'/%3E%3Cstop offset='1' stop-color='%236e130e'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='20' cy='20' r='18' fill='url(%23g)'/%3E%3Cg transform='rotate(-35 20 20)'%3E%3Cpath d='M2.5 18.2h35M2.5 21.8h35' stroke='%23f4e9d8' stroke-width='1.1'/%3E%3Cpath d='M5 16.6v1.6M8 16.4v1.8M11 16.3v1.9M14 16.2v2M17 16.2v2M20 16.2v2M23 16.2v2M26 16.2v2M29 16.3v1.9M32 16.4v1.8M35 16.6v1.6M5 21.8v1.6M8 21.8v1.8M11 21.8v1.9M14 21.8v2M17 21.8v2M20 21.8v2M23 21.8v2M26 21.8v2M29 21.8v1.9M32 21.8v1.8M35 21.8v1.6' stroke='%23f4e9d8' stroke-width='.8'/%3E%3C/g%3E%3Cellipse cx='13' cy='11' rx='5' ry='3' fill='%23fff' opacity='.22' transform='rotate(-30 13 11)'/%3E%3C/svg%3E\")",
    basketball: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23e57a2e' stroke='%23422' stroke-width='1.6'/%3E%3Cpath d='M2 20h36M20 2v36M7 7c6 5 6 21 0 26M33 7c-6 5-6 21 0 26' fill='none' stroke='%23422' stroke-width='1.6'/%3E%3C/svg%3E\")",
    sneaker: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 40'%3E %3Cpath d='M4 31h54c2 0 3 1 3 3v1c0 2-1 3-3 3H6c-2 0-3-1-3-3v-1c0-2 1-3 1-3z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.4'/%3E %3Cpath d='M5 31V11c0-3 2-5 5-6l9-3c3-1 5 0 6 3l3 9 14 5c9 3 14 7 15 12H5z' fill='%23c8102e' stroke='%231b1b1b' stroke-width='1.4' stroke-linejoin='round'/%3E %3Cpath d='M11 31V15c5-3 10-2 13 1l4 6c7 2 13 5 17 9z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.2' stroke-linejoin='round'/%3E %3Cpath d='M40 31c-1-6 3-9 9-8 6 1 9 4 10 8z' fill='%231b1b1b'/%3E %3Cpath d='M5 13c0-4 2-7 6-8l4-1v8c-4 0-7 1-10 3z' fill='%231b1b1b'/%3E %3Cpath d='M21 9l7 3M23 13l7 3M25 17l7 3' stroke='%23f7f4ee' stroke-width='1.6' stroke-linecap='round'/%3E %3Cpath d='M5 31h53' stroke='%231b1b1b' stroke-width='1.2'/%3E %3Cpath d='M8 35h48' stroke='%23c8102e' stroke-width='1.2' stroke-dasharray='2 2'/%3E %3C/svg%3E\")"
  };
  var ORDER = ['bill', 'cricket', 'basketball', 'sneaker'];
  var rainEl = document.querySelector('.rain');
  var rainBtn = document.querySelector('.rainbtn');
  var kind = 'bill';
  try { var saved = localStorage.getItem('sa-rain'); if (KINDS[saved]) kind = saved; } catch (e) {}
  function buildRain() {
    if (!rainEl || reduce) return;
    var n = kind === 'sneaker' ? (innerWidth < 700 ? 3 : 6) : (innerWidth < 700 ? 5 : 9), html = '';
    for (var i = 0; i < n; i++) {
      var w = kind === 'bill' ? 34 + Math.random() * 18 : kind === 'sneaker' ? 30 + Math.random() * 14 : 22 + Math.random() * 12;
      html += '<span class="drop" style="--x:' + (Math.random() * 96).toFixed(1) + '%;--w:' + w.toFixed(0) + 'px;' +
        '--t:' + (9 + Math.random() * 8).toFixed(1) + 's;--dl:-' + (Math.random() * 16).toFixed(1) + 's;' +
        '--st:' + (2.4 + Math.random() * 2).toFixed(1) + 's;--r:' + (kind === 'bill' ? 28 : kind === 'sneaker' ? 40 : 160).toFixed(0) + 'deg;' +
        '--o:' + ((kind === 'bill' ? 0.35 : kind === 'sneaker' ? 0.55 : 0.6) + Math.random() * 0.3).toFixed(2) + '"><i></i></span>';
    }
    rainEl.style.setProperty('--img', KINDS[kind]);
    rainEl.style.setProperty('--h', hero.offsetHeight + 'px');
    rainEl.dataset.kind = kind;
    rainEl.innerHTML = html;
  }
  var LABELS = { bill: 'Dollar bills', cricket: 'Cricket balls', basketball: 'Basketballs', sneaker: 'Sneakers' };
  function setBtn() {
    rainBtn.style.setProperty('--img', KINDS[kind]);
    var next = ORDER[(ORDER.indexOf(kind) + 1) % ORDER.length];
    rainBtn.setAttribute('aria-label', 'Now falling: ' + LABELS[kind] + '. Switch to ' + LABELS[next].toLowerCase());
    rainBtn.title = 'Switch to ' + LABELS[next].toLowerCase();
  }
  if (rainEl && rainBtn) {
    buildRain(); setBtn();
    rainBtn.addEventListener('click', function () {
      kind = ORDER[(ORDER.indexOf(kind) + 1) % ORDER.length];
      try { localStorage.setItem('sa-rain', kind); } catch (e) {}
      rainEl.classList.add('swap');
      rainBtn.classList.add('spin'); setTimeout(function () { rainBtn.classList.remove('spin'); }, 500);
      setTimeout(function () { buildRain(); rainEl.classList.remove('swap'); setBtn(); }, 350);
    });
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { rainEl.style.setProperty('--h', hero.offsetHeight + 'px'); }, 200); });
    new IntersectionObserver(function (en) { hero.classList.toggle('paused', !en[0].isIntersecting); }).observe(hero);
  }

  /* ---------- style switch: suited up <-> weekend ---------- */
  var styleBtn = document.querySelector('.style'), panel = document.querySelector('.panel');
  if (styleBtn && panel) {
    styleBtn.addEventListener('click', function () {
      var casual = !panel.classList.contains('casual');
      panel.classList.toggle('casual', casual);
      panel.classList.add('used');
      styleBtn.setAttribute('aria-pressed', casual);
      styleBtn.setAttribute('aria-label', casual ? 'Switch to the suited-up look' : 'Switch to the casual look');
      styleBtn.classList.add('spin'); setTimeout(function () { styleBtn.classList.remove('spin'); }, 500);
      if (!reduce) { panel.classList.remove('hop'); void panel.offsetWidth; panel.classList.add('hop'); setTimeout(function () { panel.classList.remove('hop'); }, 600); }
    });
  }

  /* ---------- boop the dog: lights up + plays Still D.R.E. ---------- */
  var dogNose = document.querySelector('.dognose'), walker = document.querySelector('.walker');
  var sp = document.querySelector('.sp');
  var SPOTIFY_URI = 'spotify:track:503OTo2dSqe7qk76rgsbep'; // Still D.R.E. (2001)
  var spApi = null, spCtl = null, spWanted = false;
  function loadSpotify() {
    if (spApi || document.getElementById('sp-api')) return;
    window.onSpotifyIframeApiReady = function (IFrameAPI) { spApi = IFrameAPI; if (spWanted) makeSpotify(); };
    var sc = document.createElement('script'); sc.id = 'sp-api'; sc.async = true;
    sc.src = 'https://open.spotify.com/embed/iframe-api/v1';
    document.head.appendChild(sc);
  }
  function makeSpotify() {
    spWanted = false;
    if (spCtl) { spCtl.play(); return; }
    var holder = document.getElementById('sp-embed');
    spApi.createController(holder, { uri: SPOTIFY_URI, width: '100%', height: 80 }, function (ctl) {
      spCtl = ctl;
      ctl.addListener('ready', function () { ctl.play(); });
    });
  }
  // green sparkles (and a couple of leaves) out of the boop
  var LEAF = '<svg aria-hidden="true" viewBox="0 0 100 92"><g fill="#3f8f3a" stroke="#265c22" stroke-width=".8" stroke-linejoin="round"><path d="M50.0,70.0 L50.0,70.0 L51.7,66.9 L52.2,63.8 L54.4,60.7 L53.7,57.6 L56.2,54.4 L54.8,51.3 L57.3,48.2 L55.2,45.1 L57.4,42.0 L55.0,38.9 L56.8,35.8 L54.3,32.7 L55.5,29.6 L53.2,26.4 L53.6,23.3 L51.7,20.2 L51.3,17.1 L50.0,14.0 L50.0,11.8 L50.0,14.0 L48.7,17.1 L48.3,20.2 L46.4,23.3 L46.8,26.4 L44.5,29.6 L45.7,32.7 L43.2,35.8 L45.0,38.9 L42.6,42.0 L44.8,45.1 L42.7,48.2 L45.2,51.3 L43.8,54.4 L46.3,57.6 L45.6,60.7 L47.8,63.8 L48.3,66.9 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L50.1,66.9 L49.1,64.4 L49.5,61.2 L47.8,59.0 L48.4,55.7 L46.1,53.9 L46.7,50.5 L43.9,49.0 L44.3,45.7 L41.2,44.4 L41.4,41.3 L38.2,39.9 L37.8,37.1 L34.8,35.6 L33.9,33.1 L31.2,31.5 L29.7,29.3 L27.4,27.5 L26.5,25.8 L27.4,27.5 L27.6,30.4 L28.6,32.9 L28.4,36.0 L30.0,38.2 L29.5,41.5 L31.6,43.4 L31.0,46.8 L33.6,48.4 L33.1,51.7 L36.0,53.2 L35.7,56.4 L38.9,57.7 L39.0,60.7 L42.1,62.1 L42.9,64.7 L45.8,66.2 L47.4,68.3 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L52.6,68.3 L54.2,66.2 L57.1,64.7 L57.9,62.1 L61.0,60.7 L61.1,57.7 L64.3,56.4 L64.0,53.2 L66.9,51.7 L66.4,48.4 L69.0,46.8 L68.4,43.4 L70.5,41.5 L70.0,38.2 L71.6,36.0 L71.4,32.9 L72.4,30.4 L72.6,27.5 L73.5,25.8 L72.6,27.5 L70.3,29.3 L68.8,31.5 L66.1,33.1 L65.2,35.6 L62.2,37.1 L61.8,39.9 L58.6,41.3 L58.8,44.4 L55.7,45.7 L56.1,49.0 L53.3,50.5 L53.9,53.9 L51.6,55.7 L52.2,59.0 L50.5,61.2 L50.9,64.4 L49.9,66.9 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L48.9,67.9 L47.3,66.6 L46.3,64.3 L44.3,63.6 L43.5,61.1 L41.2,60.8 L40.3,58.3 L37.9,58.4 L36.9,56.0 L34.3,56.3 L33.2,54.2 L30.6,54.5 L29.3,52.8 L26.7,53.0 L25.1,51.7 L22.8,51.6 L20.9,50.8 L18.7,50.4 L17.4,49.6 L18.7,50.4 L19.9,52.3 L21.5,53.6 L22.6,55.7 L24.5,56.6 L25.4,58.9 L27.6,59.4 L28.5,61.8 L30.8,61.9 L31.7,64.4 L34.3,64.2 L35.3,66.4 L37.9,66.1 L39.1,68.0 L41.7,67.7 L43.3,69.2 L45.8,69.0 L47.7,69.9 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L52.3,69.9 L54.2,69.0 L56.7,69.2 L58.3,67.7 L60.9,68.0 L62.1,66.1 L64.7,66.4 L65.7,64.2 L68.3,64.4 L69.2,61.9 L71.5,61.8 L72.4,59.4 L74.6,58.9 L75.5,56.6 L77.4,55.7 L78.5,53.6 L80.1,52.3 L81.3,50.4 L82.6,49.6 L81.3,50.4 L79.1,50.8 L77.2,51.6 L74.9,51.7 L73.3,53.0 L70.7,52.8 L69.4,54.5 L66.8,54.2 L65.7,56.3 L63.1,56.0 L62.1,58.4 L59.7,58.3 L58.8,60.8 L56.5,61.1 L55.7,63.6 L53.7,64.3 L52.7,66.6 L51.1,67.9 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L48.7,69.2 L47.5,68.9 L46.2,67.9 L44.9,68.1 L43.7,66.9 L42.3,67.5 L41.1,66.3 L39.7,67.1 L38.5,66.1 L37.1,67.0 L35.9,66.1 L34.5,67.1 L33.2,66.5 L31.8,67.4 L30.6,67.1 L29.2,67.8 L27.9,67.9 L26.5,68.4 L25.6,68.3 L26.5,68.4 L27.8,69.0 L29.1,69.3 L30.3,70.1 L31.7,70.1 L32.9,71.1 L34.2,70.7 L35.5,71.8 L36.8,71.2 L38.1,72.3 L39.4,71.4 L40.7,72.4 L42.0,71.4 L43.3,72.2 L44.7,71.2 L46.0,71.6 L47.3,70.7 L48.6,70.6 L50.0,70.0Z"/><path d="M50.0,70.0 L50.0,70.0 L51.4,70.6 L52.7,70.7 L54.0,71.6 L55.3,71.2 L56.7,72.2 L58.0,71.4 L59.3,72.4 L60.6,71.4 L61.9,72.3 L63.2,71.2 L64.5,71.8 L65.8,70.7 L67.1,71.1 L68.3,70.1 L69.7,70.1 L70.9,69.3 L72.2,69.0 L73.5,68.4 L74.4,68.3 L73.5,68.4 L72.1,67.9 L70.8,67.8 L69.4,67.1 L68.2,67.4 L66.8,66.5 L65.5,67.1 L64.1,66.1 L62.9,67.0 L61.5,66.1 L60.3,67.1 L58.9,66.3 L57.7,67.5 L56.3,66.9 L55.1,68.1 L53.8,67.9 L52.5,68.9 L51.3,69.2 L50.0,70.0Z"/></g><g stroke="#7cc46c" stroke-width=".7" opacity=".8"><path d="M50,70 L50.0,19.6"/><path d="M50,70 L29.7,31.7"/><path d="M50,70 L70.3,31.7"/><path d="M50,70 L21.8,52.4"/><path d="M50,70 L78.2,52.4"/><path d="M50,70 L28.9,68.5"/><path d="M50,70 L71.1,68.5"/></g><path d="M50,70 L50,90" stroke="#265c22" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var GREENS = ['#7bd389', '#4fbf6b', '#a8e6a1', '#3fa35a', '#c8f2b0'];
  function greenBurst(r) {
    if (reduce) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var layer = document.createElement('div'); layer.className = 'haze'; document.body.appendChild(layer);
    for (var i = 0; i < 4; i++) {
      var p = document.createElement('span'); p.className = 'puff'; var s = 80 + Math.random() * 70;
      p.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + s + 'px;height:' + s + 'px;--dx:' + ((Math.random() - 0.3) * 160).toFixed(0) + 'px;--dy:' + (-60 - Math.random() * 120).toFixed(0) + 'px;--dl:' + (i * 120) + 'ms;--t:2.6s;--o:.22';
      layer.appendChild(p);
    }
    for (var k = 0; k < 32; k++) {
      var spark = document.createElement('span'); spark.className = 'gspark';
      spark.textContent = Math.random() > 0.3 ? '✦' : '•';
      var ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, dist = 50 + Math.random() * 150;
      spark.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;color:' + GREENS[(Math.random() * GREENS.length) | 0] +
        ';--dx:' + (Math.cos(ang) * dist).toFixed(0) + 'px;--dy:' + (Math.sin(ang) * dist).toFixed(0) + 'px;--sz:' + (12 + Math.random() * 16).toFixed(0) + 'px;--dl:' + (Math.random() * 260).toFixed(0) + 'ms;--rot:' + ((Math.random() - 0.5) * 240).toFixed(0) + 'deg';
      layer.appendChild(spark);
    }
    for (var q = 0; q < 3; q++) {
      var l = document.createElement('span'); l.className = 'leafy'; l.innerHTML = LEAF;
      l.style.cssText = 'left:' + (cx + (Math.random() - 0.5) * 50) + 'px;top:' + cy + 'px;--dx:' + ((Math.random() - 0.4) * 200).toFixed(0) + 'px;--dy:' + (-120 - Math.random() * 160).toFixed(0) + 'px;--r:' + ((Math.random() - 0.5) * 300).toFixed(0) + 'deg;--dl:' + (250 + q * 260) + 'ms;--sz:' + (34 + Math.random() * 12).toFixed(0) + 'px';
      layer.appendChild(l);
    }
    setTimeout(function () { layer.remove(); }, 4200);
  }

  function stopDre() {
    walker.classList.remove('lit'); dogNose.setAttribute('aria-pressed', 'false');
    spWanted = false;
    if (spCtl) { try { spCtl.pause(); } catch (e) {} }
    sp.classList.remove('show'); setTimeout(function () { if (!sp.classList.contains('show')) sp.hidden = true; }, 400);
  }
  function startDre() {
    walker.classList.add('lit'); dogNose.setAttribute('aria-pressed', 'true');
    sp.hidden = false; requestAnimationFrame(function () { sp.classList.add('show'); });
    if (spApi) makeSpotify(); else { spWanted = true; loadSpotify(); }
  }
  if (dogNose && walker && sp) {
    dogNose.addEventListener('click', function () {
      if (walker.classList.contains('lit')) stopDre(); else { startDre(); greenBurst(dogNose.getBoundingClientRect()); }
    });
    sp.querySelector('.sp__x').addEventListener('click', stopDre);
    setTimeout(loadSpotify, 4000); // load Spotify's player quietly so a boop starts fast
  }

  /* ---------- rotating role ---------- */
  var roleEl = document.querySelector('.role__text');
  if (roleEl && !reduce) {
    var roles = roleEl.dataset.roles.split('|'), ri = 0;
    setInterval(function () {
      ri = (ri + 1) % roles.length;
      roleEl.classList.add('out');
      setTimeout(function () { roleEl.textContent = roles[ri]; roleEl.classList.remove('out'); }, 350);
    }, 2800);
  }

  /* ---------- reveal on scroll ---------- */
  ['.tools', '.ratings', '.grid', '.kpis'].forEach(function (sel) {
    var w = document.querySelector(sel);
    if (w) Array.prototype.forEach.call(w.children, function (c, i) { c.style.setProperty('--d', (i % 4) * 90 + 'ms'); });
  });
  document.querySelectorAll('.bar').forEach(function (b, i) { b.style.setProperty('--d', i * 90 + 'ms'); });
  document.querySelectorAll('.g-bar').forEach(function (b, i) { b.style.setProperty('--d', i * 80 + 'ms'); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in');
      if (el.classList.contains('bars')) {
        el.querySelectorAll('.bar').forEach(function (b) { b.classList.add('in'); });
        el.querySelectorAll('.num').forEach(countUp);
      }
      if (el.classList.contains('demo-code')) typeCode(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.rv, .bars, .gantt, .demo-code').forEach(function (el) {
    if (el.closest('.hero')) return;
    io.observe(el);
  });

  /* ---------- SQL typing demo ---------- */
  function typeCode(pre) {
    var code = pre.querySelector('code');
    var src = code.dataset.type, i = 0, visible = true, timer = null;
    var kw = /\b(SELECT|FROM|WHERE|ORDER|BY|DESC)\b/g;
    function render(t) {
      return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(kw, '<span class="kw">$1</span>') + '<span class="cur"></span>';
    }
    if (reduce) { code.innerHTML = render(src); return; }
    function step() {
      timer = null;
      if (!visible) return; /* paused off-screen; resumes where it left off */
      code.innerHTML = render(src.slice(0, i));
      if (i++ < src.length) timer = setTimeout(step, src[i - 1] === '\n' ? 160 : 38 + Math.random() * 40);
      else { i = 0; timer = setTimeout(step, 3200); }
    }
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !timer) step();
    }).observe(pre);
  }

  /* ---------- timeline: on phones, open at the recent end ---------- */
  var gs = document.querySelector('.gantt__scroll');
  function gEnd() { if (gs && gs.scrollWidth > gs.clientWidth) gs.scrollLeft = gs.scrollWidth; }
  gEnd(); window.addEventListener('load', gEnd);

  /* ---------- timeline: swipe nudge + one-time peek on phones ---------- */
  var gWrap = document.querySelector('.gantt');
  if (gs && gWrap) {
    gs.addEventListener('scroll', function () {
      if (gs.scrollWidth - gs.clientWidth - gs.scrollLeft > 24) gWrap.classList.add('seen');
    }, { passive: true });
    if (!reduce && 'IntersectionObserver' in window) {
      var peekIO = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || gs.scrollWidth <= gs.clientWidth + 4) return;
        peekIO.disconnect();
        setTimeout(function () {
          var end = gs.scrollWidth;
          gs.scrollTo({ left: end - 70, behavior: 'smooth' });
          setTimeout(function () { gs.scrollTo({ left: end, behavior: 'smooth' }); setTimeout(function () { gWrap.classList.remove('seen'); }, 500); }, 650);
        }, 900);
      }, { threshold: 0.6 });
      peekIO.observe(gWrap);
    }
  }

  /* ---------- timeline: click a row / bar to jump to that role ---------- */
  function jumpTo(en) {
    if (!en) return;
    if (lenis) lenis.scrollTo(en, { offset: -110, duration: 1.2 });
    else en.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    document.querySelectorAll('.entry.flash').forEach(function (x) { x.classList.remove('flash'); });
    setTimeout(function () { en.classList.add('in', 'flash'); setTimeout(function () { en.classList.remove('flash'); }, 1800); }, reduce ? 0 : 700);
  }
  document.querySelectorAll('.g-row').forEach(function (row) {
    var ens = Array.prototype.slice.call(document.querySelectorAll('.entry[data-k="' + row.dataset.k + '"]'));
    var bars = Array.prototype.slice.call(row.querySelectorAll('.g-bar'));
    function go(e) {
      var i = bars.indexOf(e && e.target), en = ens[0];
      if (i > -1 && bars.length === ens.length) en = ens[ens.length - 1 - i]; /* bars run old→new, ledger new→old */
      jumpTo(en);
    }
    row.addEventListener('click', go);
    row.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    /* hovering a role in the ledger lights up its row */
    ens.forEach(function (en) {
      en.addEventListener('mouseenter', function () { row.classList.add('hl'); });
      en.addEventListener('mouseleave', function () { row.classList.remove('hl'); });
    });
  });

  /* ---------- projects: filter with FLIP ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  cards.forEach(function (c) {
    var b = c.querySelector('.card__img');
    var p = document.createElement('span'); p.className = 'peek'; p.textContent = 'Preview +'; b.appendChild(p);
  });
  document.querySelectorAll('.filters button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.f;
      document.querySelectorAll('.filters button').forEach(function (b) {
        var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
      });
      var first = new Map();
      cards.forEach(function (c) { if (!c.classList.contains('is-out')) first.set(c, c.getBoundingClientRect()); });
      cards.forEach(function (c) {
        c.classList.toggle('is-out', f !== 'all' && c.dataset.c !== f);
        c.classList.toggle('card--wide', f === 'all' && c === cards[0]);
      });
      if (reduce) return;
      cards.forEach(function (c) {
        if (c.classList.contains('is-out')) return;
        c.classList.add('in');
        var last = c.getBoundingClientRect(), f0 = first.get(c);
        if (f0) {
          var dx = f0.left - last.left, dy = f0.top - last.top;
          c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } else {
          c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      });
      if (lenis) lenis.resize();
    });
  });

  /* ---------- lightbox ---------- */
  var lb = document.querySelector('.lb');
  var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb__cap'), lbLink = lb.querySelector('.lb__link');
  var lbPrev = lb.querySelector('.lb__prev'), lbNext = lb.querySelector('.lb__next');
  var lbList = [], lbIdx = 0, lbTitle = '', lastFocus = null;
  function lbShow() {
    lbImg.src = lbList[lbIdx];
    lbImg.alt = lbTitle;
    lbCap.innerHTML = '';
    var b = document.createElement('b'); b.textContent = lbTitle; lbCap.appendChild(b);
    lbCap.appendChild(document.createTextNode(lbList.length > 1 ? '  ' + (lbIdx + 1) + ' / ' + lbList.length : ''));
    lbPrev.disabled = lbIdx === 0; lbNext.disabled = lbIdx === lbList.length - 1;
    lbPrev.hidden = lbNext.hidden = lbList.length < 2;
  }
  function lbOpen(card) {
    lastFocus = document.activeElement;
    lbList = card.dataset.imgs.split('|'); lbIdx = 0; lbTitle = card.querySelector('h3').textContent;
    if (card.dataset.link) { lbLink.href = card.dataset.link; lbLink.hidden = false; } else { lbLink.hidden = true; }
    lbShow();
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('open'); });
    if (lenis) lenis.stop();
    root.style.overflow = 'hidden';
    lb.querySelector('.lb__x').focus();
  }
  function lbClose() {
    lb.classList.remove('open');
    setTimeout(function () { lb.hidden = true; }, 300);
    if (lenis) lenis.start();
    root.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  cards.forEach(function (c) { c.querySelector('.card__img').addEventListener('click', function () { lbOpen(c); }); });
  lb.querySelector('.lb__x').addEventListener('click', lbClose);
  lb.addEventListener('click', function (e) { if (e.target === lb) lbClose(); });
  lbPrev.addEventListener('click', function () { if (lbIdx > 0) { lbIdx--; lbShow(); } });
  lbNext.addEventListener('click', function () { if (lbIdx < lbList.length - 1) { lbIdx++; lbShow(); } });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbPrev.click();
    if (e.key === 'ArrowRight') lbNext.click();
    if (e.key === 'Tab') { // keep focus inside the dialog
      var f = Array.prototype.filter.call(lb.querySelectorAll('button, a'), function (x) { return !x.hidden && !x.disabled; });
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- scroll: progress, nav ---------- */
  var nav = document.querySelector('.nav'), bar = document.querySelector('.progress span');
  var lastY = window.scrollY, scrolled = null, hidden = null, lastP = -1, ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.round((y / max) * 1000) / 1000 : 0;
    if (p !== lastP) { bar.style.setProperty('--p', p); lastP = p; }
    var s = y > 30; if (s !== scrolled) { nav.classList.toggle('is-scrolled', s); scrolled = s; }
    var h = (y > lastY + 2 && y > 600) ? true : (y < lastY - 2 ? false : hidden);
    if (h !== hidden) { nav.classList.toggle('is-hidden', !!h); hidden = h; }
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* pause the ticker while it is off-screen */
  var tk = document.querySelector('.ticker');
  if (tk && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { tk.classList.toggle('is-off', !es[0].isIntersecting); }).observe(tk);

  var links = document.querySelectorAll('.nav__links a');
  var secIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { secIO.observe(s); });

  /* ---------- sprite parallax (desktop): runs only while the mouse moves ---------- */
  if (fine && !reduce && walker) {
    var drift = 0, driftTo = 0, drifting = false;
    var driftStep = function () {
      drift += (driftTo - drift) * 0.06;
      walker.style.setProperty('--px', drift.toFixed(2) + 'px');
      if (Math.abs(driftTo - drift) > 0.02) requestAnimationFrame(driftStep); else drifting = false;
    };
    window.addEventListener('mousemove', function (e) {
      driftTo = (e.clientX / innerWidth - 0.5) * 14;
      if (!drifting) { drifting = true; requestAnimationFrame(driftStep); }
    }, { passive: true });
  }

  /* ---------- theme: a scanner sweep ---------- */
  var themeBtn = document.querySelector('.theme');
  var meta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1014' : '#f3efe6');
    try { localStorage.setItem('sa-theme', t); } catch (e) {}
  }
  (function () { var t = root.getAttribute('data-theme'); if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1014' : '#f3efe6'); })();
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition && !reduce) {
      var vt = document.startViewTransition(function () { applyTheme(next); });
      vt.ready.then(function () {
        root.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0 0)'] },
          { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(function () {});
    } else applyTheme(next);
  });

  /* ---------- footer ---------- */
  document.getElementById('yr').textContent = new Date().getFullYear();
  var clock = document.getElementById('clock');
  function tick() {
    try { clock.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }); } catch (e) {}
  }
  tick(); setInterval(tick, 30000);
})();
