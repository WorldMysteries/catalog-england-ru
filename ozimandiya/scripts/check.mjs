/**
 * Проверка издания: загрузка всех страниц, работа панели чтения,
 * примечаний, сравнения переводов, викторины, словаря и ссылок.
 * Запуск: node scripts/check.mjs
 */
import jsdomPkg from 'jsdom';
const { JSDOM, ResourceLoader, VirtualConsole } = jsdomPkg;
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const pages = ['index.html', 'perevody.html', 'razbor.html', 'shelley.html', 'ramzes.html', 'eho.html', 'slovar.html'];

let failures = 0;
const ok = (cond, label) => {
  console.log((cond ? '  ✓ ' : '  ✗ ') + label);
  if (!cond) failures++;
};

const READER = readFileSync(join(dist, 'reader.js'), 'utf8');

function fire(el, type, init = {}) {
  const win = el.ownerDocument.defaultView;
  const ev = type.startsWith('key')
    ? new win.KeyboardEvent(type, { bubbles: true, ...init })
    : type.startsWith('mouse') || type === 'click'
      ? new win.MouseEvent(type, { bubbles: true, cancelable: true, ...init })
      : new win.Event(type, { bubbles: true, ...init });
  el.dispatchEvent(ev);
}

async function load(name) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(e.message));
  vc.on('error', (m) => errors.push(String(m)));
  let html = readFileSync(join(dist, name), 'utf8')
    .replace(/<link rel="stylesheet"[^>]*>/g, '')
    .replace(/<script src="\.\/reader\.js" defer><\/script>/, '');
  if (!html.includes('id="edition-js"')) {
    html = html.replace('</body>', () => '<script>' + READER + '</script></body>');
  }
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    url: 'http://localhost/' + name,
  });
  await new Promise((r) => setTimeout(r, 350));
  return { dom, errors, d: dom.window.document, w: dom.window };
}

for (const name of pages) {
  console.log('\n— ' + name);
  const { dom, errors, d, w } = await load(name);

  const real = errors.filter((e) => !/Could not parse CSS|Not implemented|getContext/i.test(e));
  ok(real.length === 0, 'без ошибок скрипта' + (real.length ? ': ' + real.slice(0, 2).join(' | ') : ''));

  const rail = d.getElementById('rail');
  ok(!!rail && rail.querySelectorAll('input, select, button').length >= 7, 'панель чтения собрана: ' + (rail ? rail.querySelectorAll('input, select, button').length : 0) + ' органов управления');
  ok(rail && !!rail.querySelector('#cSize'), 'есть регулировка кегля');

  // тема
  const before = d.documentElement.getAttribute('data-theme');
  fire(d.getElementById('themeBtn'), 'click');
  const after = d.documentElement.getAttribute('data-theme');
  ok(before !== after, 'переключение темы: ' + before + ' → ' + after);
  fire(d.getElementById('themeBtn'), 'click');
  fire(d.getElementById('themeBtn'), 'click');
  fire(d.getElementById('themeBtn'), 'click');
  ok(d.documentElement.getAttribute('data-theme') === before, 'темы возвращаются по кругу');

  // кегль
  const size = d.getElementById('cSize');
  size.value = '24';
  fire(size, 'input');
  ok(d.documentElement.style.getPropertyValue('--read-size') === '24px', 'кегль применяется: ' + d.documentElement.style.getPropertyValue('--read-size'));
  ok(d.getElementById('cSizeOut').textContent === '24 px', 'подпись кегля синхронна');

  // переключатели
  const nums = d.getElementById('cNumbers');
  nums.checked = !nums.checked;
  fire(nums, 'change');
  ok(d.body.classList.contains('numbers') === nums.checked, 'нумерация строк переключается');

  // звук
  const snd = d.getElementById('soundBtn');
  const wasPressed = snd.getAttribute('aria-pressed');
  fire(snd, 'click');
  ok(snd.getAttribute('aria-pressed') !== wasPressed, 'кнопка ветра меняет состояние');
  fire(snd, 'click');

  // закладки
  fire(d.getElementById('markBtn'), 'click');
  const marks = JSON.parse(w.localStorage.getItem('ozymandias.marks.v1') || '[]');
  ok(marks.length === 1 && marks[0].page === name, 'закладка сохраняется: ' + JSON.stringify(marks[0] && marks[0].title));
  const del = d.querySelector('#markList [data-del]');
  fire(del, 'click');
  ok(JSON.parse(w.localStorage.getItem('ozymandias.marks.v1') || '[]').length === 0, 'закладка удаляется');
  ok(!!d.querySelector('.toast'), 'уведомление показано');

  // ссылки и картинки
  const bad = [];
  d.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (/^(https?:|#|mailto:)/.test(href)) return;
    const file = href.split('#')[0].split('?')[0];
    if (file && !existsSync(join(dist, file))) bad.push(href);
  });
  ok(bad.length === 0, 'все внутренние ссылки ведут на файлы' + (bad.length ? ': ' + bad.join(', ') : ''));

  const badImg = [];
  d.querySelectorAll('img[src], [style*="background-image"]').forEach((el) => {
    const src = el.getAttribute('src') || (el.getAttribute('style').match(/url\(['"]?([^'")]+)/) || [])[1];
    if (src && !src.startsWith('data:') && !existsSync(join(dist, src))) badImg.push(src);
  });
  ok(badImg.length === 0, 'все изображения на месте' + (badImg.length ? ': ' + badImg.join(', ') : ''));

  // страница-специфичное
  if (name === 'index.html' || name === 'razbor.html') {
    const lines = d.querySelectorAll('.poem .ln');
    ok(lines.length >= 14, 'строк в сонете: ' + lines.length);
    const first = lines[0];
    fire(first, 'click');
    ok(first.classList.contains('open') && first.getAttribute('aria-expanded') === 'true', 'примечание к строке открывается');
    fire(first, 'click');
    ok(!first.classList.contains('open'), 'примечание закрывается повторным нажатием');
    const rh = d.getElementById('cRhymes');
    rh.checked = true; fire(rh, 'change');
    ok(d.body.classList.contains('rhymes'), 'схема рифм включается');
  }
  if (name === 'index.html') {
    const par = d.getElementById('cParallel');
    par.checked = true; fire(par, 'change');
    ok(d.body.classList.contains('parallel-on'), 'английский оригинал рядом включается');
    ok(d.querySelectorAll('.parallel .en .ln').length === 14, 'в английской колонке 14 строк');
  }
  if (name === 'perevody.html') {
    ok(d.querySelectorAll('#colA .ln').length === 14, 'колонка A заполнена: ' + d.querySelectorAll('#colA .ln').length + ' строк');
    ok(d.querySelectorAll('#colB .ln').length === 14, 'колонка B заполнена: ' + d.querySelectorAll('#colB .ln').length + ' строк');
    const sel = d.getElementById('cmpA');
    sel.value = 't-barykova'; fire(sel, 'change');
    ok(d.querySelectorAll('#colA .ln').length === 16, 'смена текста: Барыкова, 16 строк');
    fire(d.getElementById('cmpSwap'), 'click');
    ok(d.getElementById('cmpA').value === 't-en', 'колонки меняются местами');
  }
  if (name === 'razbor.html') {
    const cell = d.querySelector('.scheme .cell[data-rhyme="E"]');
    fire(cell, 'mouseenter');
    const lit = Array.from(d.querySelectorAll('.poem .ln[data-rhyme="E"]')).filter((l) => l.style.background);
    ok(lit.length === 3, 'схема подсвечивает рифму E: ' + lit.length + ' строки');
    fire(cell, 'mouseleave');
    ok(d.querySelectorAll('#tocList a').length >= 5, 'оглавление страницы построено: ' + d.querySelectorAll('#tocList a').length + ' пунктов');
  }
  if (name === 'slovar.html') {
    const s = d.getElementById('glSearch');
    s.value = 'mocked'; fire(s, 'input');
    const shown = Array.from(d.querySelectorAll('.gl-row')).filter((r) => r.style.display !== 'none');
    ok(shown.length >= 1 && shown.length < 24, 'поиск по словарю: найдено ' + shown.length);
    s.value = 'неттакогослова'; fire(s, 'input');
    ok(d.getElementById('glCount').textContent.includes('Ничего'), 'пустой результат объяснён');
    s.value = ''; fire(s, 'input');
  }
  if (name === 'eho.html') {
    const answers = () => d.querySelectorAll('#quiz .answers button');
    ok(answers().length === 4, 'викторина отрисована');
    fire(answers()[1], 'click');
    ok(answers()[1].classList.contains('right'), 'верный ответ отмечен');
    ok(!d.querySelector('#quiz .verdict').hidden, 'пояснение показано');
    let guard = 0;
    while (guard++ < 12) {
      const next = d.querySelector('.quiz-next');
      if (next.disabled) {
        const btns = answers();
        if (!btns.length) break;
        fire(btns[0], 'click');
      }
      fire(next, 'click');
      if (d.querySelector('#quiz .q-num').textContent === 'Итог') break;
    }
    ok(d.querySelector('#quiz .q-num').textContent === 'Итог', 'викторина доходит до итога: ' + d.querySelector('#quiz h4').textContent);
    fire(d.querySelector('.quiz-next'), 'click');
    ok(d.querySelector('#quiz .q-num').textContent === 'Вопрос 1 из 6', 'перезапуск викторины работает');
  }

  dom.window.close();
}

// общий файл настроек должен читаться на всех страницах
console.log('\n— целостность издания');
const shared = readFileSync(join(dist, 'reader.js'), 'utf8');
const inline = readFileSync(join(dist, 'index.html'), 'utf8');
ok(inline.includes(shared.slice(200, 600)), 'главная страница самодостаточна (скрипт встроен)');
ok(inline.includes('toast-host') && inline.includes('.poem .ln'), 'стили встроены в главную страницу');
ok(pages.every((p) => existsSync(join(dist, p))), 'все семь страниц на месте');

console.log('\n' + (failures ? 'ПРОВАЛОВ: ' + failures : 'Все проверки пройдены'));
process.exit(failures ? 1 : 0);
