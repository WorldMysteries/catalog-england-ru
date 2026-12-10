import { mkdir, readFile, writeFile } from 'node:fs/promises';

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = async (path) => (await readFile(at(path), 'utf8')).replace(/\r\n/g, '\n');
const write = (path, data) => writeFile(at(path), `${data.trim()}\n`);
const esc = (text) => text.replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const roman = 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX'.split(' ');
const volumeSizes = [18, 18, 19];
const chapterFile = (number) => `./glava-${String(number).padStart(2, '0')}.html`;
const tocLink = (volume = 0) => `./index.html#${volume ? `tom-${volume}` : 'oglavlenie'}`;

const glyphs = {
  book: '<path d="M12 5.8C9.1 3.6 5.6 3.3 2.2 4.4v14.2c3.4-1.1 6.9-.8 9.8 1.4 2.9-2.2 6.4-2.5 9.8-1.4V4.4c-3.4-1.1-6.9-.8-9.8 1.4Zm0 0v14.1M5.5 8c1.3-.15 2.5.06 3.7.58m-3.7 3c1.3-.15 2.5.06 3.7.58m5.6-3.58c1.2-.52 2.4-.73 3.7-.58m-3.7 4.16c1.2-.52 2.4-.73 3.7-.58"/>',
  bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z"/>',
  right: '<path d="M3.5 12h16m-6-6 6 6-6 6"/>',
  left: '<path d="M20.5 12h-16m6 6-6-6 6-6"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.1M4 12h.1M4 18h.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
};
const icon = (name) => `<svg class="icon icon-${name}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;
const ornament = '<svg class="ornament" aria-hidden="true" viewBox="0 0 120 20" width="120" height="20" fill="none"><path d="M1 10h31m56 0h31M36 10c8 0 12-6 18-7-1 5-4 7-10 7 6 0 9 2 10 7-6-1-10-7-18-7Zm48 0c-8 0-12-6-18-7 1 5 4 7 10 7-6 0-9 2-10 7 6-1 10-7 18-7Zm-24-4 4 4-4 4-4-4 4-4Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const brand = () => `<a class="brand" href="./index.html" aria-label="Читальный зал: Эмма">${icon('book')}<span>Читальный зал</span></a>`;
const globalNav = (page) => `<a href="${page === 'home' ? '#oglavlenie' : tocLink()}">Оглавление</a>
        <a href="./o-romane.html"${page === 'about' ? ' aria-current="page"' : ''}>О романе</a>
        <a href="./personazhi.html"${page === 'characters' ? ' aria-current="page"' : ''}>Персонажи</a>`;

function header(page, chapter) {
  if (chapter) return `<header class="reader-header">
    <div class="wide reader-bar">
      <a class="reader-back" href="${tocLink(chapter.volume)}" aria-label="К оглавлению">${icon('left')}<span>Оглавление</span></a>
      <a class="reader-brand" href="./index.html">Эмма</a>
      <div class="reader-actions">
        <button type="button" class="icon-button type-button" data-js-only data-dialog-open="settings" aria-label="Настройки чтения" title="Настройки чтения"><span aria-hidden="true">Аа</span></button>
        <button type="button" class="icon-button bookmark-toggle" data-js-only data-bookmark-toggle aria-label="Добавить закладку" title="Добавить закладку" aria-pressed="false">${icon('bookmark')}</button>
      </div>
    </div>
    <div class="progress-track" data-js-only role="progressbar" aria-label="Прогресс чтения романа" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-reading-progress><span></span></div>
  </header>`;
  return `<header class="site-header">
    <div class="wide site-bar">
      ${brand()}
      <nav class="main-nav" aria-label="Разделы издания">${globalNav(page)}</nav>
      <div class="site-actions">
        <button type="button" class="header-bookmarks" data-dialog-open="bookmarks" data-js-only aria-label="Закладки" title="Закладки">${icon('bookmark')}<span>Закладки</span></button>
        <button type="button" class="icon-button mobile-menu" data-dialog-open="menu" data-js-only aria-label="Меню">${icon('menu')}</button>
      </div>
    </div>
  </header>`;
}

function footer(chapter) {
  return chapter ? `<footer class="reader-footer wide">
    <a href="${tocLink(chapter.volume)}">Оглавление</a>
    <span>Джейн Остин · Эмма</span>
    <button type="button" data-dialog-open="bookmarks" data-js-only>Закладки</button>
  </footer>` : `<footer class="site-footer">
    <div class="wide footer-inner">
      ${brand()}
      <nav aria-label="Ссылки внизу страницы">${globalNav('footer')}</nav>
      <span class="footer-date">Джейн Остин · 1815</span>
    </div>
  </footer>`;
}

function dialog(id, title, contents) {
  return `<dialog class="sheet" id="dialog-${id}" aria-labelledby="title-${id}">
    <div class="sheet-header">
      <h2 id="title-${id}">${title}</h2>
      <form method="dialog"><button class="icon-button" type="submit" aria-label="Закрыть" autofocus>${icon('x')}</button></form>
    </div>
    ${contents}
  </dialog>`;
}

function dialogs(page) {
  const bookmarks = dialog('bookmarks', 'Закладки', '<div class="bookmark-list" data-bookmarks><p class="empty-note">Здесь будут главы, которые вы сохраните во время чтения.</p></div>');
  if (page !== 'chapter') return `${bookmarks}
  ${dialog('menu', 'Читальный зал', `<nav class="sheet-nav" aria-label="Разделы издания">${globalNav(page)}</nav>`)}`;
  return `${bookmarks}
  ${dialog('settings', 'Настройки чтения', `<div class="setting">
      <h3 id="theme-label">Оформление</h3>
      <div class="theme-options" role="group" aria-labelledby="theme-label">
        <button type="button" class="theme-choice" data-theme-choice="paper" aria-pressed="true"><span aria-hidden="true">Аа</span>Бумага</button>
        <button type="button" class="theme-choice" data-theme-choice="sepia" aria-pressed="false"><span aria-hidden="true">Аа</span>Сепия</button>
        <button type="button" class="theme-choice" data-theme-choice="night" aria-pressed="false"><span aria-hidden="true">Аа</span>Ночь</button>
      </div>
    </div>
    <div class="setting size-setting">
      <h3>Размер шрифта</h3>
      <div class="font-stepper">
        <button type="button" class="icon-button" data-font-step="-1" aria-label="Уменьшить шрифт">${icon('minus')}</button>
        <output data-font-size aria-live="polite">20</output>
        <button type="button" class="icon-button" data-font-step="1" aria-label="Увеличить шрифт">${icon('plus')}</button>
      </div>
    </div>
    <button type="button" class="settings-bookmarks" data-dialog-open="bookmarks">${icon('bookmark')} Все закладки ${icon('right')}</button>`)}`;
}

function page({ kind, title, description, main, chapter }) {
  const home = kind === 'home';
  return `<!doctype html>
<html lang="ru" data-page="${kind}"${chapter ? ` data-number="${chapter.number}" data-volume="${chapter.volume}" data-local-number="${chapter.roman}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f4ec">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <link rel="icon" href="./assets/book.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${home ? '/' : './'}assets/edition.css">
  ${home ? '<link rel="preload" href="./images/highbury.jpg" as="image">\n  <script type="module" src="/src/main.tsx"></script>' : '<script src="./assets/edition.js"></script>'}
</head>
<body>
  <a class="skip-link" href="#osnovnoe">К основному содержанию</a>
  ${header(kind, chapter)}
  ${main}
  ${footer(chapter)}
  ${dialogs(kind)}
  <p class="sr-only" role="status" data-status></p>
</body>
</html>`;
}

const ebook = await read('content/emma-en.txt');
const endMarker = '*** END OF THE PROJECT GUTENBERG EBOOK EMMA ***';
if (!ebook.includes(endMarker)) throw new Error('Missing end of source text.');
const [novel, sourceLicense] = ebook.split(endMarker);
const sections = novel.split(/^VOLUME (I|II|III)$/m).slice(1);
if (sections.length !== 6) throw new Error('Expected three volumes in source text.');
const chapters = [];

for (const [index, count] of volumeSizes.entries()) {
  const volume = index + 1;
  const blocks = (await read(`content/tom-${volume}.txt`)).trim().split(/^## /m).slice(1);
  const originals = sections[index * 2 + 1].split(/^CHAPTER ([IVX]+)$/m).slice(1);
  if (blocks.length !== count || originals.length !== count * 2 || sections[index * 2] !== roman[index]) {
    throw new Error(`Unexpected chapter count or order in volume ${volume}: ${blocks.length}.`);
  }
  for (const [i, block] of blocks.entries()) {
    const [title, summary, ...copy] = block.trim().split('\n');
    if (!summary || originals[i * 2] !== roman[i]) throw new Error(`Incomplete chapter ${volume}.${i + 1}.`);
    const original = originals[i * 2 + 1].trim().replace(/\n+FINIS\s*$/, '').split(/\n\s*\n/g);
    chapters.push({
      number: chapters.length + 1,
      volume,
      roman: roman[i],
      title,
      summary,
      russian: copy.join('\n').trim().split(/\n\s*\n/g),
      original,
    });
  }
}

const chapterRow = (chapter) => `<li>
          <a class="chapter-row" href="${chapterFile(chapter.number)}" data-chapter-row="${chapter.number}">
            <span class="chapter-no"><span class="sr-only">Глава </span>${String(chapter.number).padStart(2, '0')}</span>
            <span class="chapter-name">${esc(chapter.title)}</span>
            <span class="chapter-teaser">${esc(chapter.summary)}</span>
            ${icon('right')}
          </a>
        </li>`;

const home = page({
  kind: 'home',
  title: 'Эмма | Джейн Остин',
  description: '«Эмма» Джейн Остин: все 55 глав, русский пересказ и английский оригинал.',
  main: `<main id="osnovnoe">
    <section class="hero" aria-labelledby="book-title">
      <img class="hero-art" src="./images/highbury.jpg" width="1568" height="672" alt="" fetchpriority="high">
      <div class="wide hero-inner">
        <div class="hero-copy">
          <p class="eyebrow hero-author">Джейн Остин</p>
          <h1 id="book-title">Эмма</h1>
          ${ornament}
          <p class="hero-intro">В тихом Хайбери Эмма Вудхаус устраивает чужие судьбы, пока не приходит пора разобраться в своей.</p>
          <div class="hero-actions">
            <a class="primary-link" href="${chapterFile(1)}" data-resume><span>Начать чтение</span>${icon('right')}</a>
            <a class="text-link" href="#oglavlenie">К оглавлению</a>
          </div>
        </div>
      </div>
    </section>
    <section id="oglavlenie" class="toc wide" aria-labelledby="toc-title">
      <div class="toc-heading">
        <div><p class="eyebrow">Роман в трёх томах</p><h2 id="toc-title">Оглавление</h2></div>
        <nav class="volume-tabs" aria-label="Тома романа" data-tab-group="volumes">${volumeSizes.map((_, i) => `<a id="tab-tom-${i + 1}" href="#tom-${i + 1}" data-tab="tom-${i + 1}">Том ${roman[i]}</a>`).join('')}</nav>
      </div>
      ${volumeSizes.map((size, i) => `<section class="volume-panel" id="tom-${i + 1}" data-panel="volumes" aria-label="Том ${roman[i]}">
        <h3 class="plain-panel-title">Том ${roman[i]}</h3>
        <ol class="chapter-list" start="${chapters.find((chapter) => chapter.volume === i + 1).number}" aria-label="${size} глав тома ${roman[i]}">
        ${chapters.filter((chapter) => chapter.volume === i + 1).map(chapterRow).join('\n        ')}
        </ol>
      </section>`).join('\n      ')}
      <p class="edition-note">На каждой странице две версии: русский пересказ и английский оригинал.</p>
    </section>
  </main>`,
});

const para = (text) => `<p>${esc(text)}</p>`;
const originalPara = (text) => {
  const indented = /\n {2,}\S/.test(text);
  const copy = indented ? text.trimEnd() : text.trim().replace(/\s+/g, ' ');
  return `<p${indented ? ' class="verse"' : ''}>${esc(copy).replace(/_([^_]+)_/g, '<em>$1</em>')}</p>`;
};

function chapterNav(chapter) {
  const previous = chapters[chapter.number - 2];
  const next = chapters[chapter.number];
  const link = (item, direction) => `<a class="chapter-turn turn-${direction}" data-turn href="${chapterFile(item.number)}">
      ${direction === 'prev' ? icon('left') : ''}<span><span class="turn-label">${direction === 'prev' ? 'Предыдущая глава' : 'Следующая глава'}</span><span class="turn-name">${esc(item.title)}</span></span>${direction === 'next' ? icon('right') : ''}
    </a>`;
  return `<nav class="chapter-navigation" aria-label="Переход между главами">
    ${previous ? link(previous, 'prev') : `<a class="chapter-turn turn-prev" href="${tocLink(chapter.volume)}">${icon('left')}<span><span class="turn-label">Вернуться</span><span class="turn-name">Оглавление</span></span></a>`}
    ${next ? link(next, 'next') : `<a class="chapter-turn turn-next" href="./o-romane.html"><span><span class="turn-label">После чтения</span><span class="turn-name">О романе</span></span>${icon('right')}</a>`}
  </nav>`;
}

function chapterPage(chapter) {
  return page({
    kind: 'chapter',
    title: `Эмма. Том ${roman[chapter.volume - 1]}, глава ${chapter.roman}: ${chapter.title}`,
    description: chapter.summary,
    chapter,
    main: `<main id="osnovnoe" class="reader-main">
    <article aria-labelledby="chapter-title">
      <header class="chapter-head">
        <p class="eyebrow">Том ${roman[chapter.volume - 1]} <span aria-hidden="true">·</span> Глава ${chapter.roman}</p>
        <h1 id="chapter-title">${esc(chapter.title)}</h1>
        ${ornament}
      </header>
      <nav class="version-tabs" aria-label="Версия текста" data-tab-group="versions">
        <a id="tab-pereskaz" href="#pereskaz" data-tab="pereskaz">Пересказ <span>RU</span></a>
        <a id="tab-original" href="#original" data-tab="original">Оригинал <span>EN</span></a>
      </nav>
      <section class="prose reading-text" id="pereskaz" data-panel="versions" aria-label="Русский пересказ">
        <h2 class="plain-panel-title">Русский пересказ</h2>
        ${chapter.russian.map(para).join('\n        ')}
        ${chapter.number === chapters.length ? '<p class="end-mark">Конец</p>' : ''}
      </section>
      <section class="prose reading-text" id="original" data-panel="versions" aria-label="Английский оригинал">
        <h2 class="plain-panel-title">Английский оригинал</h2>
        <div lang="en">
          ${chapter.original.map(originalPara).join('\n          ')}
          ${chapter.number === chapters.length ? '<p class="end-mark">FINIS</p>' : ''}
        </div>
      </section>
    </article>
    ${chapterNav(chapter)}
  </main>`,
  });
}

const about = page({
  kind: 'about',
  title: 'О романе | Эмма',
  description: 'История создания «Эммы» Джейн Остин, устройство романа и источники издания.',
  main: `<main id="osnovnoe" class="notes-main wide">
    <header class="notes-heading"><p class="eyebrow">Джейн Остин · 1815</p><h1>О романе</h1><p>Что видит Эмма и что замечает читатель.</p></header>
    <div class="about-grid">
      <div class="prose notes-prose">
        <h2>Четвёртый роман Остин</h2>
        <p>«Эмма» вышла в Лондоне в декабре 1815 года. На титульном листе стоял уже 1816 год. Джейн Остин закончила роман в Чотоне, а издатель Джон Мюррей выпустил его в трёх томах. Это последний из её романов, опубликованный при жизни писательницы.</p>
        <p>Почти всё действие происходит в Хайбери, вымышленном селении в графстве Суррей. Новости здесь передают за чаем, письма читают вслух, а случайный разговор на прогулке может решить чью-то судьбу. У Эммы Вудхаус достаточно денег и свободы, чтобы не искать мужа. Она охотно берётся устраивать браки других и удивляется, когда люди не ведут себя по её сценарию.</p>
        <h2>Как читать «Эмму»</h2>
        <p>Повествователь часто смотрит на Хайбери глазами Эммы, не предупреждая, в какой момент её уверенное суждение оказывается догадкой. Стоит прислушиваться к паузам, следить за тем, кто не ответил на вопрос, и замечать, когда несколько человек объясняют один и тот же поступок по-разному.</p>
        <h2>Текст издания</h2>
        <p>На каждой странице можно переключаться между редакционным пересказом на русском и полным текстом главы на английском. Пересказ передаёт ход событий и не является полным переводом. Нумерация внутри томов соответствует оригиналу; названия глав даны редакцией.</p>
        <p>Английский текст: <a href="https://www.gutenberg.org/ebooks/158" rel="external" lang="en">Project Gutenberg, eBook № 158</a> (<a href="./gutenberg-license.txt">условия использования</a>). Иллюстрация Хайбери на обложке создана для этого издания.</p>
        <a class="primary-link notes-cta" href="${chapterFile(1)}">Начать чтение ${icon('right')}</a>
      </div>
      <figure class="author-portrait">
        <img src="./images/jane-austen.jpg" width="550" height="940" alt="Джейн Остин сидит вполоборота, в чепце с лентами">
        <figcaption>Джейн Остин, портрет из <a href="https://commons.wikimedia.org/wiki/File:Jane_Austen,_from_A_Memoir_of_Jane_Austen_(1870).jpg" rel="external"><cite lang="en">A Memoir of Jane Austen</cite></a>, 1870.</figcaption>
      </figure>
    </div>
  </main>`,
});

const cast = [
  ['Эмма Вудхаус', 'Emma Woodhouse', 'Младшая дочь мистера Вудхауса, хозяйка Хартфилда. Любит разгадывать чужие чувства и не сомневается, что умеет это делать.'],
  ['Джордж Найтли', 'George Knightley', 'Владелец Донуэллского аббатства и давний друг Вудхаусов. Один из немногих, кто говорит Эмме, когда с ней не согласен. Его брат Джон женат на старшей сестре Эммы.'],
  ['Гарриет Смит', 'Harriet Smith', 'Воспитанница пансиона миссис Годдард. О её родителях почти ничего не известно. Подружившись с Эммой, охотно верит её мнению о Хайбери и о самой себе.'],
  ['Мистер Вудхаус', 'Mr. Woodhouse', 'Отец Эммы и Изабеллы. Гостеприимен и сердечен, если гостям не вздумается есть слишком сытно, открывать окно или менять заведённый порядок.'],
  ['Миссис Уэстон', 'Mrs. Weston, née Taylor', 'Бывшая гувернантка Эммы и её близкая подруга. После свадьбы с мистером Уэстоном переезжает из Хартфилда в соседний Рэндаллс.'],
  ['Мистер Уэстон', 'Mr. Weston', 'Общительный хозяин Рэндаллса. Его сын от первого брака, Фрэнк, воспитывался у богатых родственников.'],
  ['Фрэнк Черчилл', 'Frank Churchill', 'Сын мистера Уэстона. Носит фамилию дяди и тёти, вырастивших его. Его первый приезд в Хайбери ждут дольше, чем он сам, кажется, готов признать.'],
  ['Джейн Фэрфакс', 'Jane Fairfax', 'Племянница мисс Бейтс. Получила прекрасное образование в семье Кэмпбеллов, но не имеет собственного состояния. Хорошо играет на фортепиано.'],
  ['Мисс Бейтс', 'Miss Bates', 'Незамужняя тётя Джейн, живёт с престарелой матерью. Благодарна за любое внимание и делится всеми новостями, иногда в пределах одного предложения.'],
  ['Филип Элтон', 'Philip Elton', 'Молодой викарий Хайбери, обходительный гость в Хартфилде. Эмма считает, что его любезности обращены к Гарриет.'],
  ['Августа Элтон', 'Augusta Elton, née Hawkins', 'Молодая жена викария. Гордится родственниками, говорит об изяществе манер и уверена, что Хайбери немедленно надо приобщить к обоим.'],
  ['Роберт Мартин', 'Robert Martin', 'Молодой фермер, арендующий землю у мистера Найтли. Гарриет проводит лето в его семье на ферме Эбби-Милл.'],
  ['Изабелла и Джон Найтли', 'Isabella and John Knightley', 'Старшая сестра Эммы и её муж, лондонский адвокат. Приезжают в Хартфилд с детьми. Изабелла разделяет отцовскую тревогу за здоровье близких, Джон ценит часы, проведённые ничем не потревоженным дома.'],
];

const characters = page({
  kind: 'characters',
  title: 'Персонажи | Эмма',
  description: 'Персонажи романа Джейн Остин «Эмма»: краткий справочник без спойлеров.',
  main: `<main id="osnovnoe" class="notes-main wide">
    <header class="notes-heading"><p class="eyebrow">Кто есть кто в Хайбери</p><h1>Персонажи</h1><p>Краткий справочник без спойлеров.</p></header>
    <dl class="cast-list">
      ${cast.map(([name, english, bio]) => `<div><dt>${name}<span lang="en">${english}</span></dt><dd>${bio}</dd></div>`).join('\n      ')}
    </dl>
    <a class="text-link notes-cta" href="${tocLink()}">${icon('left')} К оглавлению</a>
  </main>`,
});

await mkdir(at('public/'), { recursive: true });
await Promise.all([
  write('index.html', home),
  write('public/o-romane.html', about),
  write('public/personazhi.html', characters),
  write('public/gutenberg-license.txt', sourceLicense),
  ...chapters.map((chapter) => write(`public/${chapterFile(chapter.number).slice(2)}`, chapterPage(chapter))),
]);
console.log(`Prepared the contents, ${chapters.length} chapter pages, and two reference pages.`);