import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const OUT = 'qa-shots';
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:4173';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const allErrors = [];
async function newPage(width = 1440, height = 1000, dsf = 1) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: dsf });
  page.on('pageerror', (e) => allErrors.push('PAGEERROR: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') { const t = m.text(); if (!/fonts\.|googleapis|gstatic|favicon|Failed to load resource/i.test(t)) allErrors.push('CONSOLE: ' + t); } });
  return page;
}
async function ready(page, ms = 1300) {
  try { await page.evaluate(async () => { if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1800))]); }); } catch (e) {}
  await new Promise(r => setTimeout(r, ms));
}
async function shot(page, name) { await page.screenshot({ path: `${OUT}/${name}.png` }); console.log('shot', name); }

// 1 home hero (desktop)
{ const p = await newPage(1440, 1000); await p.goto(BASE + '/', { waitUntil: 'load' }); await ready(p, 1600); await shot(p, '01-home-hero'); await p.close(); }
// 2 home parts section
{ const p = await newPage(1440, 1050); await p.goto(BASE + '/', { waitUntil: 'load' }); await ready(p, 1200); await p.evaluate(() => document.querySelector('.parts-grid')?.scrollIntoView({ block: 'center' })); await new Promise(r => setTimeout(r, 700)); await shot(p, '02-home-parts'); await p.close(); }
// 3 toc top
{ const p = await newPage(1440, 1050); await p.goto(BASE + '/soderzhanie.html', { waitUntil: 'load' }); await ready(p, 1000); await shot(p, '03-toc-top'); await p.close(); }
// 4 chapter top with part figure
{ const p = await newPage(1440, 1500); await p.goto(BASE + '/glavy/glava-01.html', { waitUntil: 'load' }); await ready(p, 1400); await shot(p, '04-chapter-top'); await p.close(); }
// 5 ledger component
{ const p = await newPage(1200, 1400); await p.goto(BASE + '/glavy/glava-09.html', { waitUntil: 'load' }); await ready(p, 900); const el = await p.$('.ledger'); if (el) { await el.screenshot({ path: `${OUT}/05-ledger.png` }); console.log('shot 05-ledger'); } await p.close(); }
// 6 diary blockquote
{ const p = await newPage(1200, 1200); await p.goto(BASE + '/glavy/glava-10.html', { waitUntil: 'load' }); await ready(p, 900); const el = await p.$('blockquote.diary'); if (el) { await el.screenshot({ path: `${OUT}/06-diary.png` }); console.log('shot 06-diary'); } await p.close(); }
// 7 search
{ const p = await newPage(1440, 1100); await p.goto(BASE + '/poisk.html', { waitUntil: 'load' }); await ready(p, 700); await p.type('#search-input', 'Пятница', { delay: 25 }); await new Promise(r => setTimeout(r, 700)); await shot(p, '07-search'); await p.close(); }
// 8 bookmarks
{ const p = await newPage(1440, 1000); await p.goto(BASE + '/zakladki.html', { waitUntil: 'load' }); await ready(p, 700); await shot(p, '08-bookmarks'); await p.close(); }
// 9 author
{ const p = await newPage(1440, 1050); await p.goto(BASE + '/author.html', { waitUntil: 'load' }); await ready(p, 1200); await shot(p, '09-author'); await p.close(); }
// 10 mobile home
{ const p = await newPage(390, 844, 2); await p.goto(BASE + '/', { waitUntil: 'load' }); await ready(p, 1500); await shot(p, '10-m-home'); await p.close(); }
// 11 mobile chapter
{ const p = await newPage(390, 844, 2); await p.goto(BASE + '/glavy/glava-01.html', { waitUntil: 'load' }); await ready(p, 1300); await shot(p, '11-m-chapter'); await p.close(); }
// 12 mobile drawer open
{ const p = await newPage(390, 844, 2); await p.goto(BASE + '/soderzhanie.html', { waitUntil: 'load' }); await ready(p, 900); await p.click('#drawer-open'); await new Promise(r => setTimeout(r, 700)); await shot(p, '12-m-drawer'); await p.close(); }

console.log('\n=== browser errors ===');
console.log(allErrors.length ? allErrors.slice(0, 20).join('\n') : 'none');
await browser.close();
