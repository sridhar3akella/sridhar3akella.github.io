(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var GLYPHS = '01<>/[]{}=+-*%#$&ΣΔμσβα∑∫≈';

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -70 }, autoRaf: true });
  }

  /* ---------- text scramble ---------- */
  function scramble(el, finalText, opts) {
    opts = opts || {};
    var dur = opts.duration || 900, start = null, len = finalText.length;
    var order = [];
    for (var i = 0; i < len; i++) order.push(Math.random() * 0.55 + (i / len) * 0.45);
    if (reduce) { el.textContent = finalText; return; }
    function frame(t) {
      if (!start) start = t;
      var k = (t - start) / dur, out = '';
      for (var i = 0; i < len; i++) {
        var c = finalText[i];
        if (c === ' ' || k >= order[i]) out += c;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (k < 1) requestAnimationFrame(frame); else el.textContent = finalText;
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('.scramble').forEach(function (el) {
    el.dataset.text = el.textContent;
    el.setAttribute('aria-label', el.textContent);
  });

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
  function startHero() {
    hero.classList.add('in');
    hero.querySelectorAll('.rv').forEach(function (el, i) {
      el.style.setProperty('--d', (250 + i * 110) + 'ms');
      el.classList.add('in');
    });
    setTimeout(function () { hero.querySelectorAll('.num').forEach(countUp); }, reduce ? 0 : 900);
  }
  var heroStarted = false;
  function go() { if (!heroStarted) { heroStarted = true; startHero(); } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  setTimeout(go, 1200);

  /* ---------- rotating role with scramble ---------- */
  var roleEl = document.querySelector('.role__text');
  if (roleEl && !reduce) {
    var roles = roleEl.dataset.roles.split('|'), ri = 0;
    setInterval(function () {
      ri = (ri + 1) % roles.length;
      scramble(roleEl, roles[ri], { duration: 700 });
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
      if (el.classList.contains('scramble')) scramble(el, el.dataset.text, { duration: 1000 });
      if (el.classList.contains('bars')) {
        el.querySelectorAll('.bar').forEach(function (b) { b.classList.add('in'); });
        el.querySelectorAll('.num').forEach(countUp);
      }
      if (el.classList.contains('demo-code')) typeCode(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.rv, .scramble, .bars, .gantt, .demo-code').forEach(function (el) {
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

  /* ---------- crosshair + sprite parallax (desktop) ---------- */
  if (fine && !reduce) {
    var xh = document.querySelector('.xhair');
    var xv = xh.querySelector('.xhair__v'), xhh = xh.querySelector('.xhair__h'), tag = xh.querySelector('.xhair__tag');
    var sprite = document.querySelector('.sprite');
    var mx = 0, my = 0, pending = false, spx = 0, spT = 0;
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!xh.classList.contains('on')) xh.classList.add('on');
      xh.classList.toggle('is-link', !!e.target.closest('a, button'));
      spT = (e.clientX / innerWidth - 0.5) * 14;
      if (!pending) { pending = true; requestAnimationFrame(draw); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { xh.classList.remove('on'); });
    function draw() {
      pending = false;
      xv.style.transform = 'translateX(' + mx + 'px)';
      xhh.style.transform = 'translateY(' + my + 'px)';
      var tx = mx + 14, ty = my + 14;
      if (tx > innerWidth - 130) tx = mx - 124;
      if (ty > innerHeight - 30) ty = my - 30;
      tag.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
      tag.textContent = 'x ' + Math.round(mx) + ' · y ' + Math.round(my + window.scrollY);
    }
    (function sp() {
      spx += (spT - spx) * 0.06;
      if (sprite && Math.abs(spT - spx) > 0.01) sprite.style.setProperty('--px', spx.toFixed(2) + 'px');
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
