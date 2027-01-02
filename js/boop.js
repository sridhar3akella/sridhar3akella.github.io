// The easter egg: boop the dog's nose.
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var walker = document.querySelector('.walker');

  /* ---------- boop the dog: lights up + plays Still D.R.E. ---------- */
  var dogNose = document.querySelector('.dognose'), walker = document.querySelector('.walker');
  var sp = document.querySelector('.sp');
  var SPOTIFY_URI = 'spotify:track:503OTo2dSqe7qk76rgsbep'; // Still D.R.E. (2001)
  var spApi = null, spCtl = null, spWanted = false, spMaking = false;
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
    if (spMaking) return; // already on its way; it plays when it arrives, if still wanted
    spMaking = true;
    var holder = document.getElementById('sp-embed');
    spApi.createController(holder, { uri: SPOTIFY_URI, width: '100%', height: 80 }, function (ctl) {
      spCtl = ctl;
      ctl.addListener('ready', function () { if (walker.classList.contains('lit')) ctl.play(); });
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
})();
