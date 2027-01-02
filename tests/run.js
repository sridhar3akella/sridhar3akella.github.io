// Flow tests for the site:  node tests/run.js
// Needs Playwright (npm i -g playwright). Nothing leaves the machine: analytics and
// Spotify are blocked or stubbed, and links are read, never followed.
// SITE_ROOT=<folder> runs the same tests against another copy of the site.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(process.env.SITE_ROOT || path.join(__dirname, '..'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f));
});

// A real bug that is not fixed yet goes here by its check's name. It is reported, not hidden.
const KNOWN = new Set([]);

let browser, base, failed = 0, passed = 0, known = 0;
function check(name, ok, detail) {
  if (ok && KNOWN.has(name)) { failed++; console.log('  FAIL (marked as a known bug but passes, take it off the list): ' + name); }
  else if (ok) passed++;
  else if (KNOWN.has(name)) { known++; console.log('  KNOWN BUG  ' + name); }
  else { failed++; console.log('  FAIL  ' + name + (detail === undefined ? '' : '  -> ' + JSON.stringify(detail))); }
}

async function open(opts = {}, init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...opts });
  const page = await ctx.newPage(), errors = [], missing = [];
  await page.route(/googletagmanager|google-analytics|spotify\.com|scdn\.co/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400) missing.push(r.url()); });
  if (init) await page.addInitScript(init);
  await page.goto(base);
  await page.waitForSelector('.hero.in');
  return { page, errors, missing, ctx };
}
const click = (page, sel) => page.locator(sel).first().dispatchEvent('click'); // for things that never stop moving
const wait = (page, ms) => page.waitForTimeout(ms);

const FLOWS = {
  async 'the page arrives whole'() {
    for (const width of [390, 1280]) {
      const { page, errors, missing, ctx } = await open({ viewport: { width, height: 844 } });
      await wait(page, 1500);
      for (const id of ['about', 'stack', 'career', 'work', 'coverage', 'contact']) {
        await page.evaluate(i => document.getElementById(i).scrollIntoView({ behavior: 'instant' }), id);
        await wait(page, 250);
      }
      // walk the whole page so everything that waits for the scroll has had its turn
      for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 500) { await page.evaluate(v => window.scrollTo({ top: v, behavior: 'instant' }), y); await wait(page, 60); }
      await wait(page, 600);
      const s = await page.evaluate(async () => {
        const files = [...document.querySelectorAll('[data-imgs]')].flatMap(c => c.dataset.imgs.split('|'))
          .concat([...document.querySelectorAll('img[src]')].map(i => i.getAttribute('src')).filter(s => s.startsWith('assets/')));
        const gone = [];
        for (const f of files) if (!(await fetch(f, { method: 'HEAD' })).ok) gone.push(f);
        const shown = s => { const i = document.querySelector(s); return i.complete && i.naturalWidth > 0; };
        return { gone, hidden: [...document.querySelectorAll('.rv:not(.in)')].length, sprite: shown('.sprite--formal'), casual: shown('.sprite--casual'), wide: document.documentElement.scrollWidth > innerWidth };
      });
      check(`no script errors at ${width}`, !errors.length, errors);
      check(`no missing files at ${width}`, !missing.length && !s.gone.length, missing.concat(s.gone));
      check(`every section appears at ${width}`, s.hidden === 0, s.hidden);
      check(`both illustrations load at ${width}`, s.sprite && s.casual, s);
      check(`no sideways scroll at ${width}`, !s.wide);
      await ctx.close();
    }
  },

  async 'getting in touch'() {
    const { page, ctx } = await open();
    const links = await page.$$eval('a[href]', a => a.map(x => ({ href: x.getAttribute('href'), blank: x.target === '_blank', rel: x.rel })));
    const want = ['https://drive.google.com/file/d/1Giy15ffjBI3f2YKzhSVNf5NwyBFaa24C/view?usp=drivesdk', 'https://calendly.com/sridhar-akelladc',
      'mailto:sridhar.akelladc@gmail.com', 'https://www.linkedin.com/in/akellasridhar/', 'https://github.com/sridhar3akella', 'https://www.instagram.com/sridhar3akella/'];
    for (const w of want) check('link present: ' + w, links.some(l => l.href === w));
    const unsafe = links.filter(l => l.href.startsWith('http') && !(l.blank && l.rel.includes('noopener')));
    check('outside links open a new tab safely', !unsafe.length, unsafe);
    const dead = await page.$$eval('a[href^="#"]', a => a.map(x => x.getAttribute('href')).filter(h => !document.querySelector(h)));
    check('every in-page link has a target', !dead.length, dead);
    await page.click('.nav__right a[href="#contact"]'); await wait(page, 2000);
    check('Contact button reaches the contact section', await page.evaluate(() => { const r = document.getElementById('contact').getBoundingClientRect(); return r.top < 200 && r.bottom > 200; }));
    await ctx.close();
  },

  async 'looking at the projects'() {
    const { page, errors, ctx } = await open();
    await page.evaluate(() => document.getElementById('work').scrollIntoView({ behavior: 'instant' }));
    await wait(page, 1200);
    for (const f of ['tableau', 'bi', 'life', 'all']) {
      await page.click(`.filters button[data-f="${f}"]`);
      const r = await page.evaluate(k => ({ shown: [...document.querySelectorAll('.card')].filter(c => c.offsetParent).length, said: +document.querySelector(`.filters button[data-f="${k}"] i`).textContent, real: [...document.querySelectorAll('.card')].filter(c => k === 'all' || c.dataset.c === k).length }), f);
      check(`filter ${f} shows what its number says`, r.shown === r.said && r.said === r.real, r);
    }
    await wait(page, 800);
    const state = () => page.evaluate(() => { const l = document.querySelector('.lb'), i = l.querySelector('img'); return { shown: !l.hidden && l.classList.contains('open'), img: i.complete && i.naturalWidth > 0, cap: l.querySelector('.lb__cap').textContent, link: l.querySelector('.lb__link').hidden ? null : l.querySelector('.lb__link').href, lock: document.documentElement.style.overflow }; });
    const n = await page.locator('.card').count();
    for (let k = 0; k < n; k++) {
      const card = page.locator('.card').nth(k);
      const info = await card.evaluate(c => ({ title: c.querySelector('h3').textContent, imgs: c.dataset.imgs.split('|').length, live: c.querySelector('.card__meta a') && c.querySelector('.card__meta a').href }));
      await card.locator('.card__img').click(); await wait(page, 400);
      let s = await state();
      check(`preview of ${info.title} opens with its picture`, s.shown && s.img && s.cap.startsWith(info.title), s);
      check(`preview of ${info.title} links where the card does`, s.link === info.live, [s.link, info.live]);
      if (info.imgs > 1) {
        await page.click('.lb__next'); await wait(page, 300); s = await state();
        check(`next picture in ${info.title}`, s.img && s.cap.endsWith('2 / 2'), s.cap);
        await page.click('.lb__prev'); check(`previous picture in ${info.title}`, (await state()).cap.endsWith('1 / 2'));
      }
      await page.keyboard.press('Escape'); await wait(page, 450);
      s = await state();
      check(`Escape closes ${info.title} and frees the scroll`, !s.shown && s.lock === '', s);
    }
    const first = page.locator('.card__img').first();
    await first.click(); await wait(page, 400); await page.click('.lb__x'); await wait(page, 450);
    check('the close button closes the preview', !(await state()).shown);
    await first.dblclick({ position: { x: 12, y: 12 }, delay: 40 }); await wait(page, 600); // the corner: outside where the preview's picture appears
    check('a double click on a project picture leaves the preview open', (await state()).shown);
    await page.keyboard.press('Escape'); await wait(page, 500);
    await first.click(); await wait(page, 400); await page.keyboard.press('Escape'); await wait(page, 50); await click(page, '.card__img'); await wait(page, 700);
    check('reopening a preview straight after closing it shows it', (await state()).shown);
    await page.keyboard.press('Escape'); await wait(page, 500);
    await first.click(); await wait(page, 700); await page.mouse.click(5, 400); await wait(page, 450);
    check('a click outside the picture still closes the preview', !(await state()).shown);
    check('no script errors in the projects', !errors.length, errors);
    await ctx.close();
  },

  async 'reading the career timeline'() {
    const { page, errors, ctx } = await open();
    // the bars and the written dates are two copies of the same facts: they must agree
    const off = await page.evaluate(() => {
      const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
      // the scale is whatever the axis says it is
      const marks = [...document.querySelectorAll('.gantt__axis span')].map(x => [+x.textContent, parseFloat(x.style.getPropertyValue('--p'))]);
      const [[y0, p0], [y1, p1]] = [marks[0], marks[marks.length - 1]];
      const pct = y => p0 + (y - y0) / (y1 - y0) * (p1 - p0), bad = [];
      document.querySelectorAll('.g-row').forEach(row => {
        const ens = [...document.querySelectorAll(`.entry[data-k="${row.dataset.k}"]`)].reverse(), bars = [...row.querySelectorAll('.g-bar')];
        if (ens.length !== bars.length) return bad.push(row.dataset.k + ': bars and entries differ in number');
        ens.forEach((e, i) => {
          const [a, b] = e.querySelector('.entry__when').textContent.split('—').map(t => t.trim());
          const at = (t, end) => { const [m, y] = t.split(' '); return y ? +y + (M.indexOf(m) + (end ? 1 : 0)) / 12 : +m; };
          const s = parseFloat(bars[i].style.getPropertyValue('--s')), f = parseFloat(bars[i].style.getPropertyValue('--e'));
          if (Math.abs(s - pct(at(a))) > 1.5 || (b !== 'Now' && Math.abs(f - pct(at(b, true))) > 1.5)) bad.push(`${row.dataset.k} ${a} - ${b}: bar ${s}-${f}`);
        });
      });
      return bad;
    });
    check('timeline bars agree with the written dates', !off.length, off);
    await page.evaluate(() => document.getElementById('career').scrollIntoView({ behavior: 'instant' }));
    await wait(page, 1500);
    const flashed = async () => { await wait(page, 950); return page.evaluate(() => [...document.querySelectorAll('.entry.flash .entry__when')].map(e => e.textContent)); };
    const rows = await page.$$eval('.g-row', r => r.map(x => x.dataset.k));
    for (const k of rows) {
      const row = `.g-row[data-k="${k}"]`, want = await page.$$eval(`.entry[data-k="${k}"] .entry__when`, e => e.map(x => x.textContent));
      await click(page, row + ' .g-lab');
      const got = await flashed();
      check(`tapping ${k} jumps to its latest role`, got.length === 1 && got[0] === want[0], [got, want]);
    }
    const bars = page.locator('.g-row[data-k="nvs"] .g-bar'), dates = await page.$$eval('.entry[data-k="nvs"] .entry__when', e => e.map(x => x.textContent));
    for (let i = 0; i < 3; i++) {
      await bars.nth(i).dispatchEvent('click'); await bars.nth(i).dispatchEvent('click'); // and a double tap
      const got = await flashed();
      check(`Novartis bar ${i + 1} jumps to its own role`, got.length === 1 && got[0] === dates[2 - i], [got, dates[2 - i]]);
    }
    await page.focus('.g-row[data-k="cba"]'); await page.keyboard.press('Enter');
    check('the keyboard jumps too', (await flashed()).length === 1);
    check('no script errors in the timeline', !errors.length, errors);
    await ctx.close();
  },

  async 'choices, the outfit and the easter egg'() {
    const { page, errors, ctx } = await open();
    await wait(page, 500);
    const theme = () => page.evaluate(() => [document.documentElement.dataset.theme, document.querySelector('meta[name="theme-color"]').content]);
    const kind = () => page.evaluate(() => document.querySelector('.rain').dataset.kind);
    await page.click('.theme'); await wait(page, 900);
    check('the theme button turns dark', (await theme()).join() === 'dark,#0d1014', await theme());
    await page.reload(); await page.waitForSelector('.hero.in');
    check('dark is still there after a refresh', (await theme()).join() === 'dark,#0d1014', await theme());
    await wait(page, 500); await page.locator('.theme').dblclick(); await wait(page, 1200);
    // the second click of a fast pair may be swallowed by the sweep; what matters is that page, browser bar and saved choice agree
    const t = await theme(), saved = await page.evaluate(() => localStorage.getItem('sa-theme'));
    check('after a double click on the theme everything still agrees', saved === t[0] && t[1] === (t[0] === 'dark' ? '#0d1014' : '#f3efe6'), [t, saved]);
    if (t[0] !== 'dark') { await page.click('.theme'); await wait(page, 900); }
    await click(page, '.rainbtn'); await wait(page, 600);
    check('the rain button changes what falls', await kind() === 'cricket', await kind());
    await page.reload(); await page.waitForSelector('.hero.in');
    check('the rain choice is still there after a refresh', await kind() === 'cricket', await kind());
    await wait(page, 500); await click(page, '.style'); await wait(page, 700);
    check('the style button changes the outfit', await page.$eval('.panel', p => p.classList.contains('casual')) && await page.$eval('.sprite--casual', i => i.naturalWidth > 0 && getComputedStyle(i).opacity === '1'));
    await click(page, '.style'); await wait(page, 700);
    check('and back', !await page.$eval('.panel', p => p.classList.contains('casual')));
    const boop = () => page.evaluate(() => ({ lit: document.querySelector('.walker').classList.contains('lit'), player: !document.querySelector('.sp').hidden, cursor: getComputedStyle(document.querySelector('.dognose')).cursor }));
    await page.evaluate(() => { window.made = 0; window.onSpotifyIframeApiReady = window.onSpotifyIframeApiReady || null; });
    check('the dog nose gives nothing away', (await boop()).cursor === 'default');
    await click(page, '.dognose'); await wait(page, 500);
    let b = await boop(); check('booping lights up and shows the player', b.lit && b.player, b);
    // a stand-in for Spotify's player, which arrives but has not answered yet
    await page.evaluate(() => window.onSpotifyIframeApiReady({ createController(holder) { if (!holder) throw new Error('the player has no place to go'); holder.replaceWith(document.createElement('iframe')); } }));
    await click(page, '.sp__x'); await wait(page, 500);
    b = await boop(); check('closing the player puts it all away', !b.lit && !b.player, b);
    check('no script errors so far', !errors.length, errors);
    await click(page, '.dognose'); await wait(page, 300);
    check('booping again while the Spotify player is still loading does not crash', !errors.length, errors);
    // closed before the player is ready: it must stay quiet
    const quiet = await open();
    await click(quiet.page, '.dognose'); await wait(quiet.page, 300);
    await quiet.page.evaluate(() => { window.plays = 0; window.onSpotifyIframeApiReady({ createController(h, o, ready) { h.replaceWith(document.createElement('iframe')); let onReady; ready({ addListener: (n, f) => { onReady = f; }, play: () => window.plays++, pause: () => {} }); window.arrive = () => onReady(); } }); });
    await click(quiet.page, '.sp__x'); await quiet.page.evaluate(() => window.arrive());
    check('a player that arrives after closing does not play', await quiet.page.evaluate(() => window.plays) === 0);
    await quiet.ctx.close();
    await ctx.close();
    const bad = await open({}, () => { localStorage.setItem('sa-theme', 'purple'); localStorage.setItem('sa-rain', 'toString'); });
    check('a junk saved theme or rain choice falls back to the default', await bad.page.evaluate(() => ['light', 'dark'].includes(document.documentElement.dataset.theme) && ['bill', 'cricket', 'basketball', 'sneaker'].includes(document.querySelector('.rain').dataset.kind)));
    await bad.ctx.close();
  }
};

(async () => {
  await new Promise(ok => server.listen(0, ok));
  base = 'http://localhost:' + server.address().port + '/';
  browser = await chromium.launch();
  const only = process.argv[2];
  for (const [name, run] of Object.entries(FLOWS)) {
    if (only && !name.includes(only)) continue;
    console.log(name);
    try { await run(); } catch (e) { failed++; console.log('  FAIL  the flow stopped: ' + e.message.split('\n')[0]); }
  }
  await browser.close(); server.close();
  console.log(`\n${passed} passed, ${failed} failed, ${known} known bugs`);
  process.exit(failed ? 1 : 0);
})();
