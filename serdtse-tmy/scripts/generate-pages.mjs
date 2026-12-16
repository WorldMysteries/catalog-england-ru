import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { episodes, parts, characters, episodeUrl } from "../content/book.mjs";

const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icons = {
  book: '<path d="M12 6C9 3.5 5 3.5 2 4.5v15c3-1 7-1 10 1.5 3-2.5 7-2.5 10-1.5v-15C19 3.5 15 3.5 12 6Z"/><path d="M12 6v15M5.5 8c1.2-.2 2.3 0 3.5.5m6 0c1.2-.5 2.3-.7 3.5-.5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  bookmark:
    '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  focus: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
  external: '<path d="M14 3h7v7m0-7L10 14M10 3H4v17h17v-6"/>',
};
const icon = (name, className = "") =>
  `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.book}</svg>`;
const timeFor = (paragraphs) =>
  Math.max(2, Math.ceil(paragraphs.join(" ").split(/\s+/).length / 170));
const sectionLink = (id, home) => (home ? `#${id}` : `book.html#${id}`);

function header(home = false, active = "") {
  return `<a class="skip-link" href="#main">Перейти к содержанию</a>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="book.html" aria-label="Тихие страницы. На главную">${icon("book")}<span>Тихие страницы<small>ЧТЕНИЕ БЕЗ СПЕШКИ</small></span></a>
      <nav class="main-nav" aria-label="Основная навигация">
        <a class="${home || active === "about" ? "active" : ""}" href="${sectionLink("about", home)}">О книге</a>
        <a class="${active === "reader" ? "active" : ""}" href="${sectionLink("contents", home)}">Оглавление</a>
        <a class="${active === "author" ? "active" : ""}" href="author.html">Об авторе</a>
      </nav>
      <div class="header-actions">
        <a class="bookmarks-link ${active === "bookmarks" ? "active" : ""}" href="bookmarks.html">${icon("bookmark")}<span>Закладки</span><span data-bookmark-count class="bookmark-count" hidden></span></a>
        <span class="header-divider"></span>
        <button class="icon-button settings-trigger" data-action="settings" aria-label="Настройки чтения" title="Настройки чтения">${icon("sun")}</button>
        <button class="icon-button mobile-menu" data-action="menu" aria-label="Открыть меню">${icon("menu")}</button>
      </div>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="footer-inner">
    <div class="footer-brand"><a class="brand" href="book.html">${icon("book")}<span>Тихие страницы<small>ВЕЛИКИЕ ИСТОРИИ. БЕЗ ЛИШНЕГО ШУМА.</small></span></a></div>
    <nav aria-label="Дополнительная навигация"><a href="about.html">Об издании</a><a href="characters.html">Герои и места</a><a href="original-1.html">Английский оригинал</a></nav>
    <span class="footer-copy">Для тех, кто любит читать.</span>
  </div><div class="footer-note">Русские эпизоды содержат редакционный пересказ, а не полный перевод повести. <a href="about.html#sources">О тексте и источниках</a></div></footer>`;
}

function dialogs(reader = false) {
  return `<dialog class="settings-dialog" id="settings-dialog" aria-labelledby="settings-title">
    <div class="dialog-heading"><span class="eyebrow">ВАШЕ ПРОСТРАНСТВО ДЛЯ ЧТЕНИЯ</span><button class="icon-button" data-action="close-dialog" aria-label="Закрыть настройки">${icon("close")}</button></div>
    <h2 id="settings-title">Как вам удобно</h2><p class="dialog-intro">Ничего лишнего. Только вы и история.</p>
    <fieldset><legend>Цвет страницы</legend><div class="theme-options">
      <button class="theme-option" data-theme-choice="light" aria-pressed="false"><span class="theme-sample sample-light">Aa</span>Светлая</button>
      <button class="theme-option" data-theme-choice="paper" aria-pressed="true"><span class="theme-sample sample-paper">Aa</span>Бумага</button>
      <button class="theme-option" data-theme-choice="dark" aria-pressed="false"><span class="theme-sample sample-dark">Aa</span>Тёмная</button>
    </div></fieldset>
    <fieldset><legend>Размер текста <span data-font-value>21 px</span></legend><div class="font-size-control"><button data-font-step="-1" aria-label="Уменьшить шрифт">A<span>−</span></button><input aria-label="Размер текста" type="range" min="17" max="29" step="1" value="21" id="font-size"><button data-font-step="1" aria-label="Увеличить шрифт">A<span>+</span></button></div></fieldset>
    <fieldset><legend>Ширина строки</legend><div class="segmented"><button data-width="narrow">Узкая</button><button data-width="normal" aria-pressed="true">Обычная</button><button data-width="wide">Широкая</button></div></fieldset>
    <fieldset><legend>Шрифт</legend><div class="segmented"><button data-font-family="serif" aria-pressed="true">Книжный</button><button data-font-family="sans">Современный</button></div></fieldset>
    <p class="settings-preview">Река уходила вдаль, туда, где туман сливался с небом.</p>
    <p class="settings-note">Настройки сохраняются в этом браузере.</p>
    <button class="button button-dark settings-done" data-action="close-dialog">Продолжить ${icon("arrow")}</button>
  </dialog>
  <dialog class="menu-dialog" id="menu-dialog" aria-labelledby="menu-title"><div class="dialog-heading"><h2 id="menu-title">Тихие страницы</h2><button class="icon-button" data-action="close-dialog" aria-label="Закрыть меню">${icon("close")}</button></div><nav><a href="book.html">Главная</a><a href="book.html#contents">Оглавление</a><a href="about.html">О книге и издании</a><a href="author.html">Об авторе</a><a href="characters.html">Герои и места</a><a href="bookmarks.html">Закладки</a></nav></dialog>
  ${reader ? `<dialog class="toc-dialog" id="toc-dialog" aria-labelledby="toc-title"><div class="dialog-heading"><h2 id="toc-title">Оглавление</h2><button class="icon-button" data-action="close-dialog" aria-label="Закрыть оглавление">${icon("close")}</button></div>${tocLinks()}</dialog>` : ""}
  <div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

function tocLinks(current = -1) {
  return `<nav class="reader-toc" aria-label="Эпизоды повести">${parts
    .map(
      (part, partIndex) =>
        `<div class="toc-part-label">Часть ${part.number}</div>${episodes
          .slice(partIndex * 4, partIndex * 4 + 4)
          .map((ep, offset) => {
            const index = partIndex * 4 + offset;
            return `<a href="${episodeUrl(index)}" class="${index === current ? "current" : ""}" ${index === current ? 'aria-current="page"' : ""}><span>${String(index + 1).padStart(2, "0")}</span>${esc(ep.title)}</a>`;
          })
          .join("")}`,
    )
    .join("")}</nav>`;
}

function home() {
  return `<div class="site-shell" data-page="home">${header(true)}
  <main id="main">
    <section class="hero" aria-labelledby="book-title">
      <div class="hero-image"><img src="images/congo-river.jpg" alt="Туман над тихой рекой среди густого тропического леса" fetchpriority="high" width="1568" height="882"></div>
      <div class="hero-shade"></div>
      <div class="hero-content content-width"><p class="hero-author">ДЖОЗЕФ КОНРАД</p><h1 id="book-title">Сердце<br><em>тьмы</em></h1><p class="hero-description">Путешествие в глубь Африки.<br>И в самые тёмные уголки человеческой души.</p><div class="hero-actions"><a class="button button-cream" href="chapter-01.html" data-resume-link><span data-resume-label>Начать чтение</span>${icon("arrow")}</a><a class="hero-about" href="#about">О книге ${icon("down")}</a></div></div>
    </section>
    <section class="about-section content-width reveal" id="about">
      <div><p class="eyebrow">ПОВЕСТЬ, КОТОРАЯ ОСТАЁТСЯ С ВАМИ</p><h2>За границей<br><em>знакомого мира.</em></h2></div>
      <div class="about-copy"><p>Капитан Марлоу поднимается по реке в сердце Африки, чтобы найти загадочного агента Куртца. Но чем дальше он уходит от знакомого мира, тем ближе оказывается к тьме внутри самого человека.</p><p class="muted">Написанная в 1899 году, повесть Конрада до сих пор заставляет задуматься о границах цивилизации, природе власти и цене человеческих иллюзий.</p><a class="text-link" href="about.html">Открыть историю книги ${icon("arrow")}</a></div>
    </section>
    <section class="contents-section" id="contents"><div class="content-width">
      <div class="section-heading reveal"><div><p class="eyebrow">ОГЛАВЛЕНИЕ</p><h2>Вверх по реке</h2></div><p>Три части. Двенадцать остановок.<br><span class="muted">Редакционный пересказ и заметки на полях.</span></p></div>
      <div class="parts-list">${parts
        .map(
          (part, partIndex) =>
            `<section class="part-section reveal ${partIndex === 0 ? "is-open" : ""}"><h3><button class="part-toggle" data-accordion="part-${partIndex}" aria-expanded="${partIndex === 0}" aria-controls="part-${partIndex}"><span class="part-roman">${part.number}</span><span class="part-heading"><small>ЧАСТЬ ${["ПЕРВАЯ", "ВТОРАЯ", "ТРЕТЬЯ"][partIndex]}</small><span>${part.name}</span></span><span class="part-range">Эпизоды ${String(partIndex * 4 + 1).padStart(2, "0")}-${String(partIndex * 4 + 4).padStart(2, "0")}</span><span class="part-chevron">${icon("down")}</span></button></h3><div class="part-panel" id="part-${partIndex}" ${partIndex ? "inert" : ""}><div><ol class="episode-list" start="${partIndex * 4 + 1}">${episodes
              .slice(partIndex * 4, partIndex * 4 + 4)
              .map((ep, offset) => {
                const i = partIndex * 4 + offset;
                return `<li><a href="${episodeUrl(i)}"><span class="episode-number">${String(i + 1).padStart(2, "0")}</span><span class="episode-text"><span class="episode-title">${ep.title}</span><span class="episode-description">${ep.description}</span></span><span class="episode-time">${timeFor(ep.paragraphs)} мин</span>${icon("arrow")}</a></li>`;
              })
              .join("")}</ol></div></div></section>`,
        )
        .join("")}</div>
      <div class="contents-bottom"><a class="text-link" href="characters.html">Герои и места ${icon("arrow")}</a><a class="text-link" href="afterword.html">После последней страницы ${icon("arrow")}</a></div>
    </div></section>
    <section class="quote-section content-width reveal" aria-label="Цитата из повести"><span class="quote-mark" aria-hidden="true">“</span><blockquote>Мы живём, как видим сны,<br><em>в одиночестве.</em></blockquote><p>ДЖОЗЕФ КОНРАД · «СЕРДЦЕ ТЬМЫ»</p><span class="quote-rule"></span></section>
    <section class="author-section content-width reveal"><div class="author-photo"><img src="images/joseph-conrad.png" alt="Портрет Джозефа Конрада, фотограф Джордж Чарльз Бересфорд, 1904 год" loading="lazy" width="506" height="748"><span>Джозеф Конрад, 1904</span></div><div class="author-copy"><p class="eyebrow">ЧЕЛОВЕК ЗА СТРОКАМИ</p><h2>Джозеф Конрад</h2><p class="author-dates">1857-1924</p><p>Моряк, ставший писателем. Поляк, ставший классиком английской литературы. Его собственное путешествие по Конго легло в основу одной из самых тревожных повестей мировой литературы.</p><a class="text-link" href="author.html">Познакомиться с автором ${icon("arrow")}</a></div></section>
  </main>${footer()}${dialogs()}</div>`;
}

function readerPage(index) {
  const ep = episodes[index];
  const partIndex = Math.floor(index / 4);
  return `<div class="site-shell" data-page="reader">${header(false, "reader")}<div class="reading-progress" aria-hidden="true"><span data-reading-progress></span></div>
  <main id="main" class="reader-main content-width"><div class="reader-breadcrumb"><a href="book.html#contents">${icon("left")} К оглавлению</a><span>Джозеф Конрад <span class="breadcrumb-dot">/</span> Сердце тьмы</span></div>
    <div class="reader-layout"><aside class="reader-sidebar"><p class="eyebrow">ВАШЕ ПУТЕШЕСТВИЕ</p>${tocLinks(index)}<div class="sidebar-progress"><div><span>Прочитано</span><span data-progress-label>0%</span></div><div class="progress-track"><span data-overall-progress></span></div></div><a class="sidebar-characters" href="characters.html">Герои и места ${icon("arrow")}</a></aside>
    <div class="reader-column"><div class="reader-toolbar"><button class="toolbar-button mobile-toc" data-action="toc">${icon("menu")} Оглавление</button><button class="toolbar-button" data-action="settings"><span class="type-icon">Aa</span><span class="toolbar-text">Настройки</span></button><span class="toolbar-spacer"></span><button class="icon-button" data-action="bookmark" aria-label="Сохранить место чтения" title="Сохранить место чтения" aria-pressed="false">${icon("bookmark")}</button><button class="icon-button" data-action="focus" aria-label="Режим без отвлечений" title="Режим без отвлечений">${icon("focus")}</button></div>
    <article data-reader data-reader-index="${index}" data-reader-total="12" data-reader-title="${esc(ep.title)}" data-reader-url="${episodeUrl(index)}" data-reader-mode="ru"><header class="chapter-header"><p class="eyebrow">ЧАСТЬ ${parts[partIndex].number} <span>·</span> ЭПИЗОД ${String(index + 1).padStart(2, "0")}</p><h1>${ep.title}</h1><p class="chapter-deck">${ep.description}</p><div class="chapter-meta"><span>${icon("clock")} ${timeFor(ep.paragraphs)} мин чтения</span><span>${ep.place}</span></div></header><div class="edition-note"><span>Редакционный пересказ</span><a href="original-${partIndex + 1}.html">Читать оригинал ${icon("arrow")}</a></div><div class="reading-text">${ep.paragraphs.map((p, i) => `<p id="p-${i + 1}" data-paragraph="${i + 1}">${p}</p>`).join("")}</div>
      <aside class="margin-note"><p class="eyebrow">НА ПОЛЯХ</p><p>${ep.note}</p></aside>
    </article><div class="chapter-end"><span></span>${icon("book")}<span></span></div><nav class="chapter-navigation" aria-label="Навигация по эпизодам">${index > 0 ? `<a class="previous-chapter" href="${episodeUrl(index - 1)}">${icon("left")}<span><small>ПРЕДЫДУЩИЙ ЭПИЗОД</small>${episodes[index - 1].title}</span></a>` : '<a class="previous-chapter" href="book.html#contents">' + icon("left") + "<span><small>ВЕРНУТЬСЯ</small>К оглавлению</span></a>"}${index < episodes.length - 1 ? `<a class="next-chapter" href="${episodeUrl(index + 1)}"><span><small>СЛЕДУЮЩИЙ ЭПИЗОД</small>${episodes[index + 1].title}</span>${icon("arrow")}</a>` : `<a class="next-chapter" href="afterword.html"><span><small>ПОСЛЕ ПОСЛЕДНЕЙ СТРАНИЦЫ</small>Послесловие</span>${icon("arrow")}</a>`}</nav></div></div>
  </main><button class="focus-exit button" data-action="focus">${icon("close")} Выйти из режима чтения</button>${footer()}${dialogs(true)}</div>`;
}

function interiorPage({ type, eyebrow, title, intro, content }) {
  return `<div class="site-shell" data-page="${type}">${header(false, type)}<main id="main" class="interior-page content-width"><a class="back-link" href="book.html">${icon("left")} На главную</a><header class="interior-heading"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p>${intro}</p></header>${content}</main>${footer()}${dialogs()}</div>`;
}

function bookmarksPage() {
  return interiorPage({
    type: "bookmarks",
    eyebrow: "ВАША ЛИЧНАЯ БИБЛИОТЕКА",
    title: "Между страницами",
    intro: "Места, к которым хочется вернуться. Мы сохранили их для вас.",
    content: `<div class="bookmarks-heading"><h2>Сохранённые закладки <span data-saved-count>0</span></h2><button class="text-button" data-action="clear-bookmarks" hidden>Удалить все</button></div><div data-bookmarks-list></div><div class="bookmarks-empty" data-bookmarks-empty>${icon("bookmark")}<h2>Здесь начинается ваша история</h2><p>Нажмите на значок закладки во время чтения.<br>Любимая страница всегда будет под рукой.</p><a class="button button-dark" href="chapter-01.html">Начать чтение ${icon("arrow")}</a></div><p class="local-note">Закладки хранятся только в этом браузере, без регистрации.</p><dialog id="clear-dialog" class="confirm-dialog" aria-labelledby="clear-title"><h2 id="clear-title">Удалить все закладки?</h2><p>Сохранённые места будут удалены. Настройки и прогресс чтения останутся.</p><div class="confirm-actions"><button class="button button-outline" data-action="close-dialog">Оставить</button><button class="button button-dark" data-action="confirm-clear">Удалить</button></div></dialog>`,
  });
}

function authorPage() {
  return interiorPage({
    type: "author",
    eyebrow: "ЧЕЛОВЕК ЗА СТРОКАМИ",
    title: "Моряк. Странник. Писатель.",
    intro:
      "Джозеф Конрад, 1857-1924. Человек нескольких языков и двух призваний.",
    content: `<div class="author-biography"><figure><img src="images/joseph-conrad.png" alt="Джозеф Конрад в 1904 году" width="506" height="748"><figcaption>Джордж Чарльз Бересфорд, 1904.<br>Общественное достояние.</figcaption></figure><div class="prose"><h2>До первой страницы было море</h2><p>Юзеф Теодор Конрад Коженёвский родился в 1857 году в Бердичеве в польской семье. Рано потеряв родителей, он воспитывался под опекой дяди. В шестнадцать лет отправился во Францию, чтобы стать моряком.</p><p>Сначала он служил на французских судах, затем перешёл в британский торговый флот. Английский не был его родным языком. Тем необычнее его будущий путь: именно на нём Конрад создал прозу, изменившую английскую литературу.</p><h2>Несколько месяцев в Конго</h2><p>В 1890 году Конрад поступил на службу в бельгийскую торговую компанию и отправился в Конго. Путешествие было недолгим, но тяжёлым: он увидел колониальное насилие, заболел и вернулся в Европу с опытом, который не мог оставить в прошлом.</p><p>Повесть не следует читать как точную автобиографию. Конрад переработал увиденное, создал Марлоу и сложную систему рассказчиков. Личный опыт стал материалом для художественного исследования власти, самообмана и нравственного выбора.</p><h2>Голос, который остался</h2><p>Первый роман, «Каприз Олмейера», вышел в 1895 году. Затем появились «Лорд Джим», «Ностромо», «Тайный агент» и другие книги. В их центре часто оказывается человек, лишённый привычных опор и вынужденный отвечать за собственный выбор.</p><p>Конрад умер в 1924 году в Англии. Его книги продолжают вызывать споры, и это тоже форма их жизни: они не позволяют легко отделить прекрасные намерения от последствий поступков.</p><a class="text-link" href="chapter-01.html">Вернуться к истории Марлоу ${icon("arrow")}</a></div></div>`,
  });
}

function aboutPage() {
  return interiorPage({
    type: "about",
    eyebrow: "О КНИГЕ И ОБ ЭТОМ ИЗДАНИИ",
    title: "История одного путешествия",
    intro:
      "«Сердце тьмы» не даёт простых ответов. Это издание помогает услышать его вопросы.",
    content: `<div class="prose prose-centered"><h2>Из журнала в большую литературу</h2><p>«Сердце тьмы» впервые появилось в трёх выпусках журнала Blackwood's Magazine в феврале, марте и апреле 1899 года. В 1902 году повесть вошла в сборник «Юность и две другие истории».</p><p>В основе книги лежит опыт путешествия Конрада в Конго в 1890 году. Однако художественная история Марлоу не тождественна биографии автора. Даже место действия большей части повести не названо прямо: конкретная колониальная действительность становится пространством нравственного исследования.</p><h2>Как устроено чтение</h2><p>Перед вами русское издание-путеводитель: двенадцать последовательных редакционных пересказов, заметки на полях, словарь героев и послесловие. Деление на эпизоды и их названия созданы для этого сайта. В оригинале повесть состоит из трёх частей.</p><p>Русские страницы не являются полным текстом повести или опубликованным переводом. Пересказы написаны заново по английскому оригиналу. Они раскрывают весь сюжет, включая финал.</p><p>Полный английский текст доступен отдельно в трёх частях. Его можно читать с теми же настройками и закладками.</p><div class="original-links"><a href="original-1.html">Original · Part I ${icon("arrow")}</a><a href="original-2.html">Original · Part II ${icon("arrow")}</a><a href="original-3.html">Original · Part III ${icon("arrow")}</a></div><h2>Пространство без спешки</h2><p>Выберите светлую, бумажную или тёмную тему, настройте размер текста и ширину строки. Кнопка с закладкой запомнит ближайший к верхнему краю экрана абзац. Прогресс сохраняется автоматически, а кнопка на главной странице возвращает к месту чтения.</p><p>Все настройки и закладки остаются в вашем браузере. Учётная запись не нужна. Если очистить данные сайта или перейти в другой браузер, сохранённые места не перенесутся.</p><h2 id="sources">Текст и источники</h2><p>Английский оригинал: Joseph Conrad, <em>Heart of Darkness</em>, Project Gutenberg, eBook № 219. Текст находится в общественном достоянии в США и многих других странах. Условия распространения включены в исходный файл.</p><ul class="source-list"><li><a href="https://www.gutenberg.org/ebooks/219" target="_blank" rel="noopener noreferrer">Издание Project Gutenberg ${icon("external")}</a></li><li><a href="original-source.txt" download>Скачать исходный текст и лицензию ${icon("arrow")}</a></li><li><a href="https://commons.wikimedia.org/wiki/File:Joseph_Conrad.PNG" target="_blank" rel="noopener noreferrer">Портрет: Джордж Чарльз Бересфорд, 1904 ${icon("external")}</a></li></ul><p>Короткая цитата на главной странице дана в редакционном переводе. Изображение реки создано для этого издания и передаёт атмосферу книги, а не документирует конкретное место.</p></div>`,
  });
}

function charactersPage() {
  return interiorPage({
    type: "characters",
    eyebrow: "СПУТНИКИ ВАШЕГО ЧТЕНИЯ",
    title: "Герои и места",
    intro:
      "Кто встречается на пути Марлоу и куда ведёт река. Описания могут раскрывать сюжет.",
    content: `<div class="character-filter"><label for="character-search">Найти героя или место</label><input type="search" id="character-search" placeholder="Например, Марлоу или станция" autocomplete="off"></div><div class="characters-list">${characters.map((character, i) => `<article class="character-entry" data-search-text="${esc(`${character.name} ${character.role} ${character.text}`.toLowerCase())}"><span class="character-number">${String(i + 1).padStart(2, "0")}</span><div><p class="eyebrow">${character.role}</p><h2>${character.name}</h2><p>${character.text}</p><a class="text-link" href="${episodeUrl(character.episode - 1)}">К эпизоду ${icon("arrow")}</a></div></article>`).join("")}<article class="character-entry" data-search-text="темза нелли река лондон"><span class="character-number">09</span><div><p class="eyebrow">МЕСТО</p><h2>Темза и яхта «Нелли»</h2><p>Здесь начинается и заканчивается рассказ. Европейская река становится зеркалом далёкого путешествия, а слушатели Марлоу занимают место читателя внутри повести.</p></div></article><article class="character-entry" data-search-text="конго африка река внешняя центральная внутренняя станция"><span class="character-number">10</span><div><p class="eyebrow">МЕСТО</p><h2>Река и три станции</h2><p>Внешняя станция знакомит Марлоу с порядками компании, Центральная задерживает его среди интриг, Внутренняя приводит к Куртцу. Реку обычно отождествляют с Конго, хотя в самой повести она не названа.</p></div></article></div><p class="no-results" data-search-empty hidden>Ничего не найдено. Попробуйте другое имя или название.</p>`,
  });
}

function afterwordPage() {
  return interiorPage({
    type: "afterword",
    eyebrow: "ПОСЛЕ ПОСЛЕДНЕЙ СТРАНИЦЫ",
    title: "Река продолжается",
    intro: "Несколько мыслей, с которыми можно остаться после путешествия.",
    content: `<div class="prose prose-centered"><h2>Где находится тьма?</h2><p>Название словно обещает точку на карте, до которой можно доплыть. Финал отменяет эту уверенность. Тьма возникает и на далёкой станции, и в европейской комнате, и в языке, превращающем человека в средство. Возвращение на Темзу не позволяет оставить её за морем.</p><h2>Можно ли доверять Марлоу?</h2><p>Он видит лицемерие компании и чувствует связь с погибшим рулевым. Но его взгляд не свободен от предубеждений, а последний разговор заканчивается ложью. Сложность рассказчика не делает каждое его слово неправдой. Она заставляет читать внимательно, различая увиденное, истолкованное и умолчанное.</p><h2>Книга и её критики</h2><p>В лекции «Образ Африки» 1975 года нигерийский писатель Чинуа Ачебе поставил вопрос о том, почему африканские люди в повести так редко получают собственный голос. Его критика стала важной частью истории чтения Конрада.</p><p>Можно одновременно замечать разоблачение колониальной жестокости и ограничения взгляда, которым оно сделано. Внимательное чтение не требует выбирать между безусловным восхищением и отказом от разговора.</p><h2>Другие берега</h2><p>В 1979 году Фрэнсис Форд Коппола перенёс мотивы повести в контекст войны во Вьетнаме в фильме «Апокалипсис сегодня». Это самостоятельное произведение, а не точная экранизация, но в нём сохраняется движение вверх по реке к человеку, вышедшему за пределы привычного порядка.</p><h2>Вопросы для себя</h2><ul><li>Что удерживает Марлоу там, где Куртц перестаёт себя ограничивать?</li><li>Кого защищает ложь в разговоре с невестой: её, самого рассказчика или мир, в котором они живут?</li><li>Как изменилось значение Темзы между первой и последней сценами?</li></ul><p>Хорошая книга не всегда заканчивается ответом. Иногда она просто меняет взгляд, с которым мы возвращаемся к знакомому берегу.</p><a class="button button-dark" href="book.html#contents">Вернуться к оглавлению ${icon("arrow")}</a></div>`,
  });
}

function originalPage(text, index) {
  const paragraphs = text
    .trim()
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return `<div class="site-shell" data-page="reader">${header(false, "reader")}<div class="reading-progress" aria-hidden="true"><span data-reading-progress></span></div><main id="main" class="original-main content-width"><div class="reader-breadcrumb"><a href="about.html">${icon("left")} Об издании</a><span>Полный английский оригинал</span></div><div class="reader-column original-column"><div class="reader-toolbar"><button class="toolbar-button" data-action="settings"><span class="type-icon">Aa</span> Настройки</button><span class="toolbar-spacer"></span><button class="icon-button" data-action="bookmark" aria-label="Сохранить место чтения" title="Сохранить место чтения">${icon("bookmark")}</button><button class="icon-button" data-action="focus" aria-label="Режим без отвлечений">${icon("focus")}</button></div><article lang="en" data-reader data-reader-index="${index}" data-reader-total="3" data-reader-title="Heart of Darkness · Part ${parts[index].number}" data-reader-url="original-${index + 1}.html" data-reader-mode="en"><header class="chapter-header"><p class="eyebrow">JOSEPH CONRAD · ORIGINAL TEXT</p><h1>Heart of Darkness</h1><p class="chapter-deck">Part ${parts[index].number}</p><div class="chapter-meta"><span>${icon("clock")} ${timeFor(paragraphs)} min read</span><span>1899</span></div></header><div class="edition-note" lang="ru"><span>Полный текст на английском</span><a href="${episodeUrl(index * 4)}">Русский пересказ ${icon("arrow")}</a></div><div class="reading-text">${paragraphs.map((p, i) => `<p id="p-${i + 1}" data-paragraph="${i + 1}">${esc(p).replace(/_([^_]+)_/g, "<em>$1</em>")}</p>`).join("")}</div></article><div class="chapter-end"><span></span>${icon("book")}<span></span></div><nav class="chapter-navigation" aria-label="Части оригинала">${index ? `<a href="original-${index}.html">${icon("left")} Part ${parts[index - 1].number}</a>` : '<a href="about.html">Об издании</a>'}${index < 2 ? `<a class="next-chapter" href="original-${index + 2}.html">Part ${parts[index + 1].number} ${icon("arrow")}</a>` : '<a class="next-chapter" href="afterword.html">Послесловие ' + icon("arrow") + "</a>"}</nav><p class="original-credit">Source: <a href="https://www.gutenberg.org/ebooks/219">Project Gutenberg, eBook #219</a>. <a href="original-source.txt">Original file and license.</a></p></div></main><button class="focus-exit button" data-action="focus">${icon("close")} Выйти из режима чтения</button>${footer()}${dialogs(true)}</div>`;
}

function documentPage(body, title, description) {
  return `<!doctype html>\n<html lang="ru" data-theme="paper"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f5f3ec"><meta name="description" content="${esc(description)}"><title>${esc(title)} | Тихие страницы</title><link rel="icon" type="image/svg+xml" href="favicon.svg"><link rel="stylesheet" href="book.css"><link rel="preload" href="fonts/cormorant-regular.ttf" as="font" type="font/ttf" crossorigin><script>try{var t=JSON.parse(localStorage.getItem('quiet-reader-settings')||'{}').theme;if(['paper','light','dark'].includes(t))document.documentElement.dataset.theme=t}catch(e){}</script></head><body>${body}<script type="module">import{initBook}from'./reader.js';initBook();</script></body></html>`;
}

await mkdir("public", { recursive: true });
const homeMarkup = home();
await writeFile("src/home.html", homeMarkup);
await writeFile(
  "public/book.html",
  documentPage(
    homeMarkup,
    "Сердце тьмы. Джозеф Конрад",
    "Путешествие в глубь Африки и человеческой души. Читайте «Сердце тьмы» в спокойном ритме: 12 эпизодов, закладки и настройки чтения.",
  ),
);
await Promise.all(
  episodes.map((episode, index) =>
    writeFile(
      `public/${episodeUrl(index)}`,
      documentPage(
        readerPage(index),
        `${episode.title}. Сердце тьмы`,
        episode.description,
      ),
    ),
  ),
);
const pages = {
  "about.html": [aboutPage(), "О книге и издании"],
  "author.html": [authorPage(), "Джозеф Конрад. Об авторе"],
  "characters.html": [charactersPage(), "Герои и места"],
  "afterword.html": [afterwordPage(), "Послесловие. Река продолжается"],
  "bookmarks.html": [bookmarksPage(), "Ваши закладки"],
};
await Promise.all(
  Object.entries(pages).map(([name, [body, title]]) =>
    writeFile(
      `public/${name}`,
      documentPage(
        body,
        title,
        `${title}. «Сердце тьмы» Джозефа Конрада. Издание для неспешного чтения.`,
      ),
    ),
  ),
);
const source = (
  await readFile("content/heart-of-darkness.txt", "utf8")
).replace(/\r\n/g, "\n");
const novel = source
  .split(/^I\s*$/m)[1]
  .split(/\*\*\* END OF THE PROJECT GUTENBERG EBOOK/)[0];
const originalParts = novel.split(/^II\s*$|^III\s*$/m);
if (originalParts.length !== 3)
  throw new Error("Expected three parts in the original novel.");
await Promise.all(
  originalParts.map((text, i) =>
    writeFile(
      `public/original-${i + 1}.html`,
      documentPage(
        originalPage(text, i),
        `Heart of Darkness. Part ${parts[i].number}`,
        "The complete original text by Joseph Conrad. Comfortable reading, bookmarks and personal settings.",
      ),
    ),
  ),
);
await copyFile("content/heart-of-darkness.txt", "public/original-source.txt");
console.log(
  `Generated ${1 + episodes.length + Object.keys(pages).length + originalParts.length} complete pages and the home entry.`,
);
