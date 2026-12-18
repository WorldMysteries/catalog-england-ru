/**
 * Проверка взаимодействия в настоящем браузере:
 * звук, автопрокрутка, линейка, сосредоточение, клавиши,
 * копирование, выгрузка, закладки и переходы между страницами.
 */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg' };
const server = createServer((req, res) => {
  const p = join(dist, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(p)) { res.writeHead(404); res.end('нет'); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(4174, r));

let fails = 0;
const ok = (c, label) => { console.log((c ? '  ✓ ' : '  ✗ ') + label); if (!c) fails++; };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => {
  const Orig = window.AudioContext;
  window.__audio = { count: 0 };
  window.AudioContext = class extends Orig {
    constructor(...a) { super(...a); window.__audio.count++; window.__audio.ctx = this; }
  };
});
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto('http://localhost:4174/index.html', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

console.log('\n— Звук');
ok(await page.evaluate(() => window.__audio.count === 0), 'до жеста пользователя звук не создаётся');
await page.mouse.click(700, 500);
await page.waitForTimeout(500);
const audio1 = await page.evaluate(() => ({ n: window.__audio.count, state: window.__audio.ctx && window.__audio.ctx.state }));
ok(audio1.n === 1 && audio1.state === 'running', 'ветер запущен после первого действия: ' + JSON.stringify(audio1));
await page.click('#soundBtn');
await page.waitForTimeout(300);
ok(await page.getAttribute('#soundBtn', 'aria-pressed') === 'false', 'одна кнопка глушит звук');
await page.click('#soundBtn');
await page.waitForTimeout(300);
const audio2 = await page.evaluate(() => ({ n: window.__audio.count, on: document.getElementById('soundBtn').classList.contains('on') }));
ok(audio2.n === 1 && audio2.on, 'повторное включение не плодит аудиоконтексты');
await page.evaluate(() => { const v = document.getElementById('cVol'); v.value = '0.8'; v.dispatchEvent(new Event('input', { bubbles: true })); });
ok(await page.textContent('#cVolOut') === '80%', 'громкость ветра регулируется');

console.log('\n— Автопрокрутка, линейка, сосредоточение');
await page.evaluate(() => window.scrollTo(0, 1200));
await page.evaluate(() => { const a = document.getElementById('cAuto'); a.checked = true; a.dispatchEvent(new Event('change', { bubbles: true })); });
const y0 = await page.evaluate(() => window.scrollY);
await page.waitForTimeout(900);
const y1 = await page.evaluate(() => window.scrollY);
ok(y1 > y0 + 5, 'автопрокрутка двигает страницу: ' + y0 + ' → ' + y1);
await page.mouse.wheel(0, 120);
await page.waitForTimeout(300);
ok(await page.evaluate(() => !document.getElementById('cAuto').checked), 'движение читателя останавливает автопрокрутку');

await page.evaluate(() => { const r = document.getElementById('cRuler'); r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); });
await page.mouse.move(600, 430);
await page.waitForTimeout(200);
const ruler = await page.evaluate(() => { const el = document.querySelector('.ruler'); const r = el.getBoundingClientRect(); return { vis: getComputedStyle(el).display, top: Math.round(r.top) }; });
ok(ruler.vis === 'block' && Math.abs(ruler.top - 410) < 30, 'линейка чтения следует за курсором: ' + JSON.stringify(ruler));
await page.evaluate(() => { const r = document.getElementById('cRuler'); r.checked = false; r.dispatchEvent(new Event('change', { bubbles: true })); });

await page.keyboard.press('f');
await page.waitForTimeout(200);
ok(await page.evaluate(() => document.body.classList.contains('focus-mode')), 'клавиша F включает сосредоточение');
await page.evaluate(() => document.getElementById('sonet').scrollIntoView({ behavior: 'instant' }));
await page.hover('.parallel .ru .poem .ln:nth-child(3)');
await page.waitForTimeout(200);
ok(await page.evaluate(() => document.querySelectorAll('.parallel .ru .poem .ln.active').length === 1), 'подсвечивается одна строка');
await page.keyboard.press('f');

console.log('\n— Клавиши и настройки');
const th0 = await page.getAttribute('html', 'data-theme');
await page.keyboard.press('t');
await page.waitForTimeout(200);
ok(await page.getAttribute('html', 'data-theme') !== th0, 'клавиша T меняет тему');
await page.keyboard.press('+');
await page.waitForTimeout(150);
ok(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--read-size').trim()) === '20px', 'клавиша + увеличивает кегль до 20px');
await page.click('#resetBtn');
await page.waitForTimeout(250);
const reset = await page.evaluate(() => ({ size: getComputedStyle(document.documentElement).getPropertyValue('--read-size').trim(), theme: document.documentElement.getAttribute('data-theme') }));
ok(reset.size === '19px' && reset.theme === 'sand', 'сброс возвращает исходные настройки: ' + JSON.stringify(reset));

console.log('\n— Копирование и выгрузка');
await page.click('#copyBtn');
await page.waitForTimeout(400);
const clip = await page.evaluate(() => navigator.clipboard.readText());
ok(clip.includes('Я встретил путника') && clip.includes('ОЗИМАНДИЯ'), 'в буфере обмена текст сонета (' + clip.length + ' знаков)');
const [download] = await Promise.all([page.waitForEvent('download'), page.click('#txtBtn')]);
ok(download.suggestedFilename() === 'ozimandiya-index.txt', 'скачивается файл: ' + download.suggestedFilename());
const path = await download.path();
ok(readFileSync(path, 'utf8').includes('Пустыня мёртвая'), 'в файле есть последняя строка сонета');

console.log('\n— Закладки между страницами');
await page.evaluate(() => window.scrollTo(0, 2600));
await page.waitForTimeout(300);
await page.click('#markBtn');
await page.waitForTimeout(300);
await page.goto('http://localhost:4174/perevody.html', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const markHref = await page.getAttribute('#markList a', 'href');
ok(/^index\.html\?to=\d+$/.test(markHref), 'закладка видна с другой страницы: ' + markHref);
await page.click('#markList a');
await page.waitForTimeout(1600);
const back = await page.evaluate(() => ({ url: location.pathname + location.search, y: Math.round(window.scrollY) }));
ok(back.url.includes('index.html?to=') && back.y > 800, 'переход по закладке возвращает на место: ' + JSON.stringify(back));

console.log('\n— Переходы');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(900);
ok(page.url().endsWith('perevody.html'), 'стрелка вправо ведёт к следующей странице');
await page.keyboard.press('ArrowLeft');
await page.waitForTimeout(900);
ok(page.url().endsWith('index.html'), 'стрелка влево возвращает');

console.log('\n— Ошибки');
ok(errors.length === 0, errors.length ? errors.slice(0, 5).join(' | ') : 'консоль чиста');

await browser.close();
server.close();
console.log('\n' + (fails ? 'ПРОВАЛОВ: ' + fails : 'Все взаимодействия работают'));
process.exit(fails ? 1 : 0);
