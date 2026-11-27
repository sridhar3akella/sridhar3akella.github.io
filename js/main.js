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
    basketball: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23e57a2e' stroke='%23422' stroke-width='1.6'/%3E%3Cpath d='M2 20h36M20 2v36M7 7c6 5 6 21 0 26M33 7c-6 5-6 21 0 26' fill='none' stroke='%23422' stroke-width='1.6'/%3E%3C/svg%3E\")"
  };
  KINDS.sneaker = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 40'%3E %3Cpath d='M4 31h54c2 0 3 1 3 3v1c0 2-1 3-3 3H6c-2 0-3-1-3-3v-1c0-2 1-3 1-3z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.4'/%3E %3Cpath d='M5 31V11c0-3 2-5 5-6l9-3c3-1 5 0 6 3l3 9 14 5c9 3 14 7 15 12H5z' fill='%23c8102e' stroke='%231b1b1b' stroke-width='1.4' stroke-linejoin='round'/%3E %3Cpath d='M11 31V15c5-3 10-2 13 1l4 6c7 2 13 5 17 9z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.2' stroke-linejoin='round'/%3E %3Cpath d='M40 31c-1-6 3-9 9-8 6 1 9 4 10 8z' fill='%231b1b1b'/%3E %3Cpath d='M5 13c0-4 2-7 6-8l4-1v8c-4 0-7 1-10 3z' fill='%231b1b1b'/%3E %3Cpath d='M21 9l7 3M23 13l7 3M25 17l7 3' stroke='%23f7f4ee' stroke-width='1.6' stroke-linecap='round'/%3E %3Cpath d='M5 31h53' stroke='%231b1b1b' stroke-width='1.2'/%3E %3Cpath d='M8 35h48' stroke='%23c8102e' stroke-width='1.2' stroke-dasharray='2 2'/%3E %3C/svg%3E\")";
  var ORDER = ['bill', 'cricket', 'basketball', 'sneaker'];
  var rainEl = document.querySelector('.rain');
  var rainBtn = document.querySelector('.rainbtn');
  var kind = 'bill';
  try { var saved = localStorage.getItem('sa-rain'); if (KINDS[saved]) kind = saved; } catch (e) {}
  function buildRain() {
    if (!rainEl || reduce) return;
    var n = innerWidth < 700 ? 8 : 14, html = '';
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
  var psst = document.querySelector('.psst');
  if (rainEl && rainBtn) {
    buildRain(); setBtn();
    // a little nudge so people find it (works on phones, which have no hover)
    if (psst && !reduce) {
      setTimeout(function () { psst.classList.add('show'); rainBtn.classList.add('wiggle'); }, 1100);
      setTimeout(function () { rainBtn.classList.remove('wiggle'); }, 2100);
      setTimeout(function () { psst.classList.remove('show'); }, 6500);
    }
    rainBtn.addEventListener('click', function () {
      kind = ORDER[(ORDER.indexOf(kind) + 1) % ORDER.length];
      try { localStorage.setItem('sa-rain', kind); } catch (e) {}
      rainEl.classList.add('swap');
      if (psst) psst.classList.remove('show');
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
  var STILL_DRE = '_CL6n0FJZpk'; // official video on Dr. Dre's channel
  var dogNose = document.querySelector('.dognose'), walker = document.querySelector('.walker');
  var np = document.querySelector('.np'), npFrame = np && np.querySelector('.np__frame');
  // a green haze rolling out of the boop, with a few leaves drifting through it
  var LEAF = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="#4f8a3c" stroke="#2f5a22" stroke-width=".6"><path d="M20 36 C19 26 19 16 20 4 C21 16 21 26 20 36Z"/><path d="M20 30 C15 24 9 20 3 19 C10 18 16 22 20 30Z"/><path d="M20 30 C25 24 31 20 37 19 C30 18 24 22 20 30Z"/><path d="M20 32 C14 28 8 30 4 31 C10 27 16 27 20 32Z"/><path d="M20 32 C26 28 32 30 36 31 C30 27 24 27 20 32Z"/><path d="M20 26 C16 18 14 12 13 6 C17 12 19 18 20 26Z"/><path d="M20 26 C24 18 26 12 27 6 C23 12 21 18 20 26Z"/></g><path d="M20 30v8" stroke="#2f5a22" stroke-width="1.2"/></svg>';
  function haze(r) {
    if (reduce) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var layer = document.createElement('div');
    layer.className = 'haze';
    document.body.appendChild(layer);
    for (var i = 0; i < 15; i++) {
      var p = document.createElement('span');
      p.className = 'puff';
      var s = 70 + Math.random() * 110;
      p.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + s + 'px;height:' + s + 'px;' +
        '--dx:' + ((Math.random() - 0.3) * 320).toFixed(0) + 'px;--dy:' + (-80 - Math.random() * 260).toFixed(0) + 'px;' +
        '--dl:' + (i * 90 + Math.random() * 120).toFixed(0) + 'ms;--t:' + (2.6 + Math.random() * 1.6).toFixed(2) + 's;' +
        '--o:' + (0.42 + Math.random() * 0.3).toFixed(2);
      layer.appendChild(p);
    }
    for (var k = 0; k < 3; k++) {
      var l = document.createElement('span');
      l.className = 'leafy';
      l.innerHTML = LEAF;
      l.style.cssText = 'left:' + (cx + (Math.random() - 0.5) * 60) + 'px;top:' + cy + 'px;' +
        '--dx:' + ((Math.random() - 0.4) * 260).toFixed(0) + 'px;--dy:' + (-140 - Math.random() * 220).toFixed(0) + 'px;' +
        '--r:' + ((Math.random() - 0.5) * 300).toFixed(0) + 'deg;--dl:' + (300 + k * 220).toFixed(0) + 'ms;--sz:' + (24 + Math.random() * 14).toFixed(0) + 'px';
      layer.appendChild(l);
    }
    setTimeout(function () { layer.remove(); }, 5600);
  }
  var ytPlayer = null, ytReady = false, ytWanted = false, soundBtn = np && np.querySelector('.np__sound');
  function loadYT() {
    if (window.YT && window.YT.Player) { ytReady = true; return; }
    if (document.getElementById('yt-api')) return;
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { ytReady = true; if (prev) prev(); if (ytWanted) makePlayer(); };
    var sc = document.createElement('script'); sc.id = 'yt-api'; sc.src = 'https://www.youtube.com/iframe_api'; sc.async = true;
    document.head.appendChild(sc);
  }
  function showSound(on) { if (soundBtn) soundBtn.hidden = !on; }
  function makePlayer() {
    ytWanted = false;
    npFrame.innerHTML = '<div id="ytp"></div>';
    ytPlayer = new window.YT.Player('ytp', {
      host: 'https://www.youtube-nocookie.com',
      videoId: STILL_DRE,
      playerVars: { autoplay: 1, start: 33, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: function (e) {
          e.target.unMute(); e.target.setVolume(100); e.target.playVideo();
          // if the browser refused sound-on autoplay (Safari, iPhone), play muted and offer one tap for sound
          setTimeout(function () {
            if (!ytPlayer || !ytPlayer.getPlayerState) return;
            var st = ytPlayer.getPlayerState();
            if (st !== 1 && st !== 3) { ytPlayer.mute(); ytPlayer.playVideo(); showSound(true); }
            else if (ytPlayer.isMuted && ytPlayer.isMuted()) showSound(true);
          }, 1200);
        },
        onStateChange: function (e) {
          if (e.data === 1 && ytPlayer.isMuted && !ytPlayer.isMuted()) showSound(false);
        }
      }
    });
  }
  function stopDre() {
    walker.classList.remove('lit'); dogNose.setAttribute('aria-pressed', 'false');
    np.classList.remove('show'); showSound(false); ytWanted = false;
    setTimeout(function () {
      if (ytPlayer && ytPlayer.destroy) { try { ytPlayer.destroy(); } catch (e) {} }
      ytPlayer = null; npFrame.innerHTML = ''; np.hidden = true;
    }, 400);
  }
  function startDre() {
    walker.classList.add('lit'); dogNose.setAttribute('aria-pressed', 'true');
    np.hidden = false;
    requestAnimationFrame(function () { np.classList.add('show'); });
    if (ytReady) makePlayer(); else { ytWanted = true; loadYT(); }
  }
  if (soundBtn) soundBtn.addEventListener('click', function () {
    if (!ytPlayer) return;
    ytPlayer.unMute(); ytPlayer.setVolume(100); ytPlayer.playVideo(); showSound(false);
  });
  // fetch YouTube's player script quietly after the page has settled, so a boop starts instantly
  setTimeout(loadYT, 4000);
  if (dogNose && walker && np) {
    dogNose.addEventListener('click', function () {
      if (walker.classList.contains('lit')) stopDre(); else { startDre(); haze(dogNose.getBoundingClientRect()); }
    });
    np.querySelector('.np__x').addEventListener('click', stopDre);
  }

  /* ---------- new website alert ---------- */
  var alertEl = document.querySelector('.alert');
  if (alertEl) {
    var hideAlert = function () { alertEl.classList.remove('show'); };
    setTimeout(function () { alertEl.classList.add('show'); }, reduce ? 300 : 1500);
    var alertT = setTimeout(hideAlert, 7000);
    alertEl.querySelector('.alert__x').addEventListener('click', function () { clearTimeout(alertT); hideAlert(); });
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
    var src = code.dataset.type, i = 0;
    var kw = /\b(SELECT|FROM|WHERE|ORDER|BY|DESC)\b/g;
    function render(s) {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(kw, '<span class="kw">$1</span>') + '<span class="cur"></span>';
    }
    if (reduce) { code.innerHTML = render(src); return; }
    (function loop() {
      i = 0;
      (function step() {
        code.innerHTML = render(src.slice(0, i));
        if (i++ < src.length) setTimeout(step, src[i - 1] === '\n' ? 160 : 38 + Math.random() * 40);
        else setTimeout(loop, 3200);
      })();
    })();
  }

  /* ---------- timeline: on phones, open at the recent end ---------- */
  var gs = document.querySelector('.gantt__scroll');
  function gEnd() { if (gs && gs.scrollWidth > gs.clientWidth) gs.scrollLeft = gs.scrollWidth; }
  gEnd(); window.addEventListener('load', gEnd);

  /* ---------- career: link ledger rows to gantt rows ---------- */
  var gRows = {};
  document.querySelectorAll('.g-row').forEach(function (r) { gRows[r.dataset.k] = r; });
  document.querySelectorAll('.entry').forEach(function (en) {
    var r = gRows[en.dataset.k];
    if (!r) return;
    en.addEventListener('mouseenter', function () { r.classList.add('hl'); });
    en.addEventListener('mouseleave', function () { r.classList.remove('hl'); });
  });

  /* ---------- projects: filter with FLIP ---------- */
  var grid = document.querySelector('.grid');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  cards.forEach(function (c) {
    var b = c.querySelector('.card__img');
    var p = document.createElement('span'); p.className = 'peek'; p.textContent = 'Preview +'; b.appendChild(p);
  });
  document.querySelectorAll('.filters button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.f;
      document.querySelectorAll('.filters button').forEach(function (b) {
        var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on);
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
    lb.querySelector('.lb__x').focus();
  }
  function lbClose() {
    lb.classList.remove('open');
    setTimeout(function () { lb.hidden = true; }, 300);
    if (lenis) lenis.start();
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

  var links = document.querySelectorAll('.nav__links a');
  var secIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { secIO.observe(s); });

  /* ---------- sprite parallax (desktop) ---------- */
  if (fine && !reduce) {
    var sprites = document.querySelectorAll('.walker'), spx = 0, spT = 0;
    window.addEventListener('mousemove', function (e) { spT = (e.clientX / innerWidth - 0.5) * 14; }, { passive: true });
    (function sp() {
      spx += (spT - spx) * 0.06;
      if (Math.abs(spT - spx) > 0.01) sprites.forEach(function (s) { s.style.setProperty('--px', spx.toFixed(2) + 'px'); });
      requestAnimationFrame(sp);
    })();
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
