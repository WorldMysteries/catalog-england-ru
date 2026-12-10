import puppeteer from 'puppeteer-core';
const OUT = 'qa-shots';
const BASE = 'http://localhost:4173';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--hide-scrollbars'] });
const errs = [];
async function page(w = 1440, h = 1000, dsf = 1) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dsf });
  p.on('pageerror', e => errs.push(e.message));
  return p;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

let p = await page(1440, 1500);
await p.goto(BASE + '/soderzhanie.html', { waitUntil: 'load' });
await wait(1100);
await p.screenshot({ path: `${OUT}/v-toc.png` });
await p.close();

p = await page(390, 844, 2);
await p.goto(BASE + '/', { waitUntil: 'load' });
await wait(1400);
await p.screenshot({ path: `${OUT}/v-mhome.png` });
await p.close();

p = await page(390, 844, 2);
await p.goto(BASE + '/glavy/glava-01.html', { waitUntil: 'load' });
await wait(1300);
await p.screenshot({ path: `${OUT}/v-mchapter.png` });
await p.close();

p = await page(1360, 1000);
await p.goto(BASE + '/glavy/glava-01.html', { waitUntil: 'load' });
await wait(1200);
await p.evaluate(() => document.querySelector('.chapter-text p.dropcap')?.scrollIntoView({ block: 'center' }));
await wait(500);
await p.screenshot({ path: `${OUT}/v-dropcap.png` });
await p.close();

console.log(errs.length ? 'ERRORS:\n' + errs.join('\n') : 'no browser errors');
await browser.close();
