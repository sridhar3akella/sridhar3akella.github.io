// The hero's two buttons: what falls behind it, and the outfit.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.hero');

  // one turn of the little ↻ badge on a button
  function spin(btn) { btn.classList.add('spin'); setTimeout(function () { btn.classList.remove('spin'); }, 500); }

  /* ---------- the rain: bills by default; the little button cycles it ---------- */
  var KINDS = {
    bill: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 32'%3E%3Crect x='1' y='1' width='62' height='30' rx='3' fill='%2386b56a' stroke='%23476b34' stroke-width='2'/%3E%3Crect x='6' y='5' width='52' height='22' rx='2' fill='none' stroke='%23e6f0d8' stroke-width='1.2'/%3E%3Ccircle cx='32' cy='16' r='8' fill='%23e6f0d8'/%3E%3Ctext x='32' y='20.5' font-family='Georgia,serif' font-size='12' font-weight='700' text-anchor='middle' fill='%23476b34'%3E%24%3C/text%3E%3C/svg%3E\")",
    cricket: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cdefs%3E%3CradialGradient id='g' cx='.35' cy='.3' r='.8'%3E%3Cstop offset='0' stop-color='%23d9493c'/%3E%3Cstop offset='.6' stop-color='%23a51f17'/%3E%3Cstop offset='1' stop-color='%236e130e'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='20' cy='20' r='18' fill='url(%23g)'/%3E%3Cg transform='rotate(-35 20 20)'%3E%3Cpath d='M2.5 18.2h35M2.5 21.8h35' stroke='%23f4e9d8' stroke-width='1.1'/%3E%3Cpath d='M5 16.6v1.6M8 16.4v1.8M11 16.3v1.9M14 16.2v2M17 16.2v2M20 16.2v2M23 16.2v2M26 16.2v2M29 16.3v1.9M32 16.4v1.8M35 16.6v1.6M5 21.8v1.6M8 21.8v1.8M11 21.8v1.9M14 21.8v2M17 21.8v2M20 21.8v2M23 21.8v2M26 21.8v2M29 21.8v1.9M32 21.8v1.8M35 21.8v1.6' stroke='%23f4e9d8' stroke-width='.8'/%3E%3C/g%3E%3Cellipse cx='13' cy='11' rx='5' ry='3' fill='%23fff' opacity='.22' transform='rotate(-30 13 11)'/%3E%3C/svg%3E\")",
    basketball: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Ccircle cx='20' cy='20' r='18' fill='%23e57a2e' stroke='%23422' stroke-width='1.6'/%3E%3Cpath d='M2 20h36M20 2v36M7 7c6 5 6 21 0 26M33 7c-6 5-6 21 0 26' fill='none' stroke='%23422' stroke-width='1.6'/%3E%3C/svg%3E\")",
    sneaker: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 40'%3E %3Cpath d='M4 31h54c2 0 3 1 3 3v1c0 2-1 3-3 3H6c-2 0-3-1-3-3v-1c0-2 1-3 1-3z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.4'/%3E %3Cpath d='M5 31V11c0-3 2-5 5-6l9-3c3-1 5 0 6 3l3 9 14 5c9 3 14 7 15 12H5z' fill='%23c8102e' stroke='%231b1b1b' stroke-width='1.4' stroke-linejoin='round'/%3E %3Cpath d='M11 31V15c5-3 10-2 13 1l4 6c7 2 13 5 17 9z' fill='%23f7f4ee' stroke='%231b1b1b' stroke-width='1.2' stroke-linejoin='round'/%3E %3Cpath d='M40 31c-1-6 3-9 9-8 6 1 9 4 10 8z' fill='%231b1b1b'/%3E %3Cpath d='M5 13c0-4 2-7 6-8l4-1v8c-4 0-7 1-10 3z' fill='%231b1b1b'/%3E %3Cpath d='M21 9l7 3M23 13l7 3M25 17l7 3' stroke='%23f7f4ee' stroke-width='1.6' stroke-linecap='round'/%3E %3Cpath d='M5 31h53' stroke='%231b1b1b' stroke-width='1.2'/%3E %3Cpath d='M8 35h48' stroke='%23c8102e' stroke-width='1.2' stroke-dasharray='2 2'/%3E %3C/svg%3E\")"
  };
  var ORDER = Object.keys(KINDS); // the button cycles them in the order written above
  var rainEl = document.querySelector('.rain');
  var rainBtn = document.querySelector('.rainbtn');
  var kind = 'bill';
  try { var saved = localStorage.getItem('sa-rain'); if (ORDER.indexOf(saved) > -1) kind = saved; } catch (e) {}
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
      spin(rainBtn);
      setTimeout(function () { buildRain(); rainEl.classList.remove('swap'); setBtn(); }, 350);
    });
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { rainEl.style.setProperty('--h', hero.offsetHeight + 'px'); }, 200); });
    new IntersectionObserver(function (en) { hero.classList.toggle('paused', !en[0].isIntersecting); }).observe(hero);
  }

  /* ---------- style switch: suited up <-> weekend ---------- */
  var styleBtn = document.querySelector('.style'), panel = document.querySelector('.panel');
  if (styleBtn && panel) {
    // the second outfit is not seen until the button is tapped, so it waits for everything else
    var casualImg = panel.querySelector('.sprite--casual');
    var fetchCasual = function () {
      if (casualImg.src) return;
      casualImg.srcset = casualImg.dataset.srcset; casualImg.src = casualImg.dataset.src;
    };
    if (document.readyState === 'complete') fetchCasual(); else window.addEventListener('load', fetchCasual);
    styleBtn.addEventListener('click', function () {
      fetchCasual();
      var casual = !panel.classList.contains('casual');
      panel.classList.toggle('casual', casual);
      panel.classList.add('used');
      styleBtn.setAttribute('aria-pressed', casual);
      styleBtn.setAttribute('aria-label', casual ? 'Switch to the suited-up look' : 'Switch to the casual look');
      spin(styleBtn);
      if (!reduce) { panel.classList.remove('hop'); void panel.offsetWidth; panel.classList.add('hop'); setTimeout(function () { panel.classList.remove('hop'); }, 600); }
    });
  }
})();
