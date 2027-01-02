// Pictures of every section, to look at:  node tests/shots.js <folder>
const path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || 'shots');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'text/plain' }); r.end(fs.readFileSync(f));
});
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(ok => server.listen(0, ok));
  const browser = await chromium.launch();
  for (const [name, width, height] of [['phone', 390, 844], ['laptop', 1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.route(/googletagmanager|spotify/, r => r.abort());
    await page.goto('http://localhost:' + server.address().port + '/');
    await page.waitForSelector('.hero.in');
    await page.addStyleTag({ content: '.skip, .nav, .progress { display: none !important; }' }); // fixed bars would sit across the pictures
    for (const s of ['.hero', '#about', '#stack', '#career', '#work', '#coverage', '#contact']) {
      await page.locator(s).scrollIntoViewIfNeeded(); await page.waitForTimeout(900);
      await page.locator(s).screenshot({ path: path.join(OUT, `${name}-${s.slice(1)}.png`) });
    }
    await page.close();
  }
  await browser.close(); server.close();
  console.log('pictures in ' + OUT);
})();
