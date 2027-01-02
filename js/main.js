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

  /* ---------- hero entrance ---------- */
  var hero = document.querySelector('.hero');
  // one choreographed sequence: tagline -> name -> role -> intro -> buttons, panel in parallel
  var ORDER_MS = [['.kicker', 0], ['.panel', 220], ['.role', 520], ['.hero__lede', 640], ['.hero__cta', 760]];
  function startHero() {
    ORDER_MS.forEach(function (o) { var el = hero.querySelector(o[0]); if (el) el.style.setProperty('--d', o[1] + 'ms'); });
    requestAnimationFrame(function () {
      hero.classList.add('in');
      hero.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    });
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


  var walker = document.querySelector('.walker');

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
  ['.tools', '.ratings', '.grid'].forEach(function (sel) {
    var w = document.querySelector(sel);
    if (w) Array.prototype.forEach.call(w.children, function (c, i) { c.style.setProperty('--d', (i % 4) * 90 + 'ms'); });
  });
  document.querySelectorAll('.g-bar').forEach(function (b, i) { b.style.setProperty('--d', i * 80 + 'ms'); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.classList.add('in');
      if (el.classList.contains('demo-code')) typeCode(el);
      io.unobserve(el);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.rv, .gantt, .demo-code').forEach(function (el) {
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
  var lbList = [], lbIdx = 0, lbTitle = '', lastFocus = null, lbTimer = 0, lbOpenedAt = 0;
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
    var live = card.querySelector('.card__meta a'); // the card's own link is the one copy of the address
    if (live) lbLink.href = live.href;
    lbLink.hidden = !live;
    lbShow();
    clearTimeout(lbTimer); // a close that has not finished must not hide this one
    lbOpenedAt = Date.now();
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add('open'); });
    if (lenis) lenis.stop();
    root.style.overflow = 'hidden';
    lb.querySelector('.lb__x').focus();
  }
  function lbClose() {
    lb.classList.remove('open');
    lbTimer = setTimeout(function () { lb.hidden = true; }, 300);
    if (lenis) lenis.start();
    root.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  cards.forEach(function (c) { c.querySelector('.card__img').addEventListener('click', function () { lbOpen(c); }); });
  lb.querySelector('.lb__x').addEventListener('click', lbClose);
  // the second half of a double click on a picture lands on the backdrop: that is not a wish to close
  lb.addEventListener('click', function (e) { if (e.target === lb && Date.now() - lbOpenedAt > 500) lbClose(); });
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
  var lastY = window.scrollY, hidden = null, lastP = -1, ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.round((y / max) * 1000) / 1000 : 0;
    if (p !== lastP) { bar.style.setProperty('--p', p); lastP = p; }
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
  function paintBrowserBar(t) { if (meta) meta.setAttribute('content', t === 'dark' ? '#0d1014' : '#f3efe6'); } // the page's --bg
  function applyTheme(t) {
    root.setAttribute('data-theme', t);
    paintBrowserBar(t);
    try { localStorage.setItem('sa-theme', t); } catch (e) {}
  }
  paintBrowserBar(root.getAttribute('data-theme'));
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
