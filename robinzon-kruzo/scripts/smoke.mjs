/* Дымовый прогон собранного сайта в jsdom: загружаем реальные dist-страницы,
   выполняем book-data.js / search-index.js / book.js и проверяем проводку. */
import jsdom from 'jsdom';
import path from 'node:path';
const { JSDOM, VirtualConsole } = jsdom;

const DIST = path.resolve('dist');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function load(rel) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => {
    const msg = (e && e.message) || String(e);
    if (/Not implemented|Could not load img|resource/i.test(msg)) return; // нет layout/внешних картинок
    errors.push(msg);
  });
  vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const file = path.join(DIST, rel);
  const dom = await JSDOM.fromFile(file, {
    runScripts: 'dangerously',
    resources: 'usable',
    virtualConsole: vc,
    pretendToBeVisual: true,
  });
  await new Promise((res) => dom.window.addEventListener('load', res));
  await sleep(250);
  return { dom, errors, win: dom.window, doc: dom.window.document };
}

let failures = 0;
function check(name, cond, extra) {
  if (cond) console.log('  ✓', name);
  else { failures++; console.log('  ✗', name, extra || ''); }
}

const staticPages = [
  'index.html', 'soderzhanie.html', 'author.html', 'geroi.html', 'marshrut.html',
  'citaty.html', 'slovar.html', 'zakladki.html', 'o-knige.html',
  'glavy/glava-01.html', 'glavy/glava-10.html', 'glavy/glava-22.html', 'glavy/glava-30.html',
];

for (const p of staticPages) {
  console.log('• страница', p);
  const { errors, doc } = await load(p);
  check('нет ошибок скрипта', errors.length === 0, errors.slice(0, 2).join(' | '));
  const chapters = doc.querySelectorAll('#drawer-nav .dn-chapter');
  check('drawer построен из 30 глав', chapters.length === 30, `фактически ${chapters.length}`);
}

// Главная: controller
{
  console.log('• сценарий главной');
  const { doc } = await load('index.html');
  check('блок продолжения заполнен', !!doc.querySelector('#hero-resume a'));
  check('карточки материалов на месте', doc.querySelectorAll('.mat-card').length === 9);
  check('обложка и 5 part-карточек', !!doc.querySelector('.cover img') && doc.querySelectorAll('.part-card').length === 5);
}

// Reader: контент + закладка + диалоги
{
  console.log('• сценарий читалки glava-22');
  const { win, doc, errors } = await load('glavy/glava-22.html');
  check('нет ошибок скрипта', errors.length === 0, errors.slice(0, 2).join(' | '));
  check('абзацы главы отрисованы', doc.querySelectorAll('#chapter-text p').length > 20);
  check('реплики диалога 14 (7+7)', doc.querySelectorAll('#chapter-text p.replica').length === 14, `факт ${doc.querySelectorAll('#chapter-text p.replica').length}`);
  check('тег Пятницы в репликах', doc.querySelectorAll('#chapter-text .who').length === 14);
  const btn = doc.querySelector('#bm-toggle-2');
  btn.dispatchEvent(new win.Event('click', { bubbles: true }));
  await sleep(20);
  check('кнопка закладки переключается в нажатие', btn.getAttribute('aria-pressed') === 'true');
}

// Bookmarks page renders stats
{
  console.log('• сценарий закладок');
  const { doc } = await load('zakladki.html');
  check('4 статистические карточки', doc.querySelectorAll('#bm-stats .stat').length === 4);
  check('пустое состояние показано', doc.querySelector('#bm-empty').style.display !== 'none');
}

// Search interaction
{
  console.log('• сценарий поиска');
  const { win, doc, errors } = await load('poisk.html');
  check('нет ошибок скрипта', errors.length === 0, errors.slice(0, 2).join(' | '));
  const input = doc.querySelector('#search-input');
  input.value = 'Пятница';
  input.dispatchEvent(new win.Event('input', { bubbles: true }));
  await sleep(450);
  const cards = doc.querySelectorAll('#search-results .sr-chapter');
  check('есть результаты по «Пятница»', cards.length > 0, `карточек ${cards.length}`);
  check('статус сообщает число находок', /найдено/i.test(doc.querySelector('#search-status').textContent));
  const marks = doc.querySelectorAll('#search-results mark');
  check('совпадения подсвечены <mark>', marks.length > 0);
}

console.log(failures ? `\nПРОВАЛЕНО проверок: ${failures}` : '\nДымовый прогон пройден: все страницы и сценарии работают.');
process.exit(failures ? 1 : 0);
