/**
 * Визуальная проверка: снимки страниц на столе и на телефоне,
 * ошибки консоли, горизонтальные переполнения, работа органов чтения.
 * Запуск: node scripts/visual.mjs
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const shots = join(root, 'shots');
if (!existsSync(shots)) mkdirSync(shots);

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = createServer((req, res) => {
  const path = join(dist, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(path)) { res.writeHead(404); res.end('нет'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});
await new Promise((r) => server.listen(4173, r));

const browser = await chromium.launch();
const problems = [];

async function shoot(page, name, opts = {}) {
  await page.screenshot({ path: join(shots, name + '.png'), ...opts });
  console.log('  снимок: ' + name);
}

async function audit(page, label) {
  const res = await page.evaluate(() => {
    const de = document.documentElement;
    const wide = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > window.innerWidth + 2 || r.left < -2)) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.visibility === 'hidden' || el.classList.contains('skip')) return;
        wide.push(el.tagName + '.' + (el.className || '').toString().slice(0, 30) + ' → ' + Math.round(r.right));
      }
    });
    return { scrollW: de.scrollWidth, innerW: window.innerWidth, wide: wide.slice(0, 6), h: de.scrollHeight };
  });
  if (res.scrollW > res.innerW + 2) problems.push(label + ': горизонтальная прокрутка ' + res.scrollW + ' > ' + res.innerW + ' ' + JSON.stringify(res.wide));
  console.log('  ' + label + ': ширина ' + res.scrollW + '/' + res.innerW + ', высота ' + res.h + (res.wide.length ? ', вылеты: ' + res.wide.join(' | ') : ''));
}

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

console.log('\n— Главная, стол');
await page.goto('http://localhost:4173/index.html', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await shoot(page, '01-hero');
await audit(page, 'главная');

await page.evaluate(() => document.getElementById('sonet').scrollIntoView({behavior:'instant'}));
await page.waitForTimeout(700);
await shoot(page, '02-sonet');

// открыть примечание + оригинал рядом + рифмы
await page.click('.parallel .ru .poem .ln:nth-child(8)');
await page.waitForTimeout(450);
await page.evaluate(() => {
  const p = document.getElementById('cParallel'); p.checked = true; p.dispatchEvent(new Event('change', { bubbles: true }));
  const r = document.getElementById('cRhymes'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true }));
});
await page.waitForTimeout(600);
await page.hover('.parallel .ru .poem .ln:nth-child(10)');
await page.waitForTimeout(350);
await shoot(page, '03-parallel');
const linked = await page.evaluate(() => document.querySelectorAll('.parallel .ln.linked').length);
console.log('  связанных строк при наведении: ' + linked);

// ночная тема
await page.evaluate(() => {
  const b = document.querySelector('#cTheme button[data-theme="night"]');
  b.click();
});
await page.waitForTimeout(600);
await shoot(page, '04-night');

await page.evaluate(() => document.getElementById('oglavlenie').scrollIntoView({behavior:'instant'}));
await page.waitForTimeout(800);
await shoot(page, '05-cards');

await page.evaluate(() => document.querySelector('#cTheme button[data-theme="sand"]').click());
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(900);
await shoot(page, '06-band-footer');

console.log('\n— Внутренние страницы, стол');
for (const p of ['perevody', 'razbor', 'shelley', 'ramzes', 'eho', 'slovar']) {
  await page.goto('http://localhost:4173/' + p + '.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await audit(page, p);
  await shoot(page, '10-' + p);
  if (p === 'perevody') {
    await page.evaluate(() => document.getElementById('stend').scrollIntoView({behavior:'instant'}));
    await page.waitForTimeout(700);
    await shoot(page, '13-compare');
  }
  if (p === 'razbor') {
    await page.evaluate(() => document.getElementById('postrochno').scrollIntoView({behavior:'instant'}));
    await page.click('#postrochno .poem .ln:nth-child(8)');
    await page.waitForTimeout(600);
    await shoot(page, '11-razbor-note');
  }
  if (p === 'eho') {
    await page.evaluate(() => document.getElementById('proverka').scrollIntoView({behavior:'instant'}));
    await page.click('#quiz .answers button:nth-child(2)');
    await page.waitForTimeout(500);
    await shoot(page, '12-quiz');
  }
}

console.log('\n— Телефон 390×844');
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const mp = await mctx.newPage();
mp.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
await mp.goto('http://localhost:4173/index.html', { waitUntil: 'networkidle' });
await mp.waitForTimeout(800);
await shoot(mp, '20-m-hero');
await audit(mp, 'мобильная главная');
await mp.evaluate(() => document.getElementById('rail').scrollIntoView({behavior:'instant'}));
await mp.waitForTimeout(850);
await shoot(mp, '21-m-rail');
await mp.evaluate(() => document.getElementById('sonet').scrollIntoView({behavior:'instant'}));
await mp.waitForTimeout(850);
await shoot(mp, '22-m-sonet');
await mp.click('.burger');
await mp.waitForTimeout(400);
await shoot(mp, '23-m-menu');
await mp.click('.burger');
await mp.goto('http://localhost:4173/perevody.html', { waitUntil: 'networkidle' });
await mp.evaluate(() => document.getElementById('stend').scrollIntoView({behavior:'instant'}));
await mp.waitForTimeout(600);
await audit(mp, 'мобильные переводы');
await shoot(mp, '24-m-perevody');

console.log('\n— Ошибки консоли');
if (errors.length) { errors.slice(0, 12).forEach((e) => console.log('  ✗ ' + e)); } else console.log('  ✓ нет');
console.log('\n— Переполнения');
if (problems.length) problems.forEach((p) => console.log('  ✗ ' + p)); else console.log('  ✓ нет');

await browser.close();
server.close();
