import fs from "node:fs";
import path from "node:path";
import { BRAND_MARK, HERO_EMBLEM, VIGNETTES, CHAPTERS, GLOSSARY } from "./editorial-data.mjs";

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const ASSETS_DIR = path.join(PUBLIC_DIR, "assets");
const SRC_DIR = path.join(ROOT, "src");

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
      '<rect width="32" height="32" rx="7" fill="#f8f4ec"/>' +
      '<g fill="#8b2635">' +
      '<ellipse cx="16" cy="8.2" rx="4" ry="5.6"/>' +
      '<ellipse cx="23.4" cy="13.6" rx="4" ry="5.6" transform="rotate(72 23.4 13.6)"/>' +
      '<ellipse cx="20.6" cy="22.3" rx="4" ry="5.6" transform="rotate(144 20.6 22.3)"/>' +
      '<ellipse cx="11.4" cy="22.3" rx="4" ry="5.6" transform="rotate(216 11.4 22.3)"/>' +
      '<ellipse cx="8.6" cy="13.6" rx="4" ry="5.6" transform="rotate(288 8.6 13.6)"/>' +
      "</g>" +
      '<circle cx="16" cy="16" r="3.4" fill="#f8f4ec"/>' +
      '<circle cx="16" cy="16" r="1.9" fill="#231c18"/>' +
      "</svg>"
  );

const ANTI_FLASH = `<script>(function(){try{var t=localStorage.getItem('va1593:theme');if(!t){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper';}document.documentElement.setAttribute('data-theme',t);var f=localStorage.getItem('va1593:fs');if(f!==null&&f!=='')document.documentElement.setAttribute('data-fs',f);var n=localStorage.getItem('va1593:nums');if(n)document.documentElement.setAttribute('data-nums',n);var l=localStorage.getItem('va1593:lh');if(l)document.documentElement.setAttribute('data-lh',l);}catch(e){document.documentElement.setAttribute('data-theme','paper');}})();</script>`;

const FONTS_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&display=swap">';

function toRoman(num) {
  const map = [
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
  ];
  let n = num;
  let out = "";
  for (const [v, s] of map) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}

/* ---- Чтение и выверка текста поэмы ---- */
function loadStanzas() {
  const raw = fs.readFileSync(path.join(ROOT, "scripts/source-fyodorov.txt"), "utf8");
  const pre = raw.match(/<pre>([\s\S]*?)<\/pre>/);
  if (!pre) throw new Error("Не найден блок <pre> в исходном файле");
  const body = pre[1];
  const startIdx = body.indexOf("Едва лишь с утром");
  if (startIdx === -1) throw new Error("Не найдено начало поэмы");

  let blocks = body
    .slice(startIdx)
    .trim()
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((l) => l.trim()).filter(Boolean));

  // Устранение дублирующегося двустишия в строфе XXIX и склейки со строфой XXX
  blocks[28] = [...blocks[28].slice(0, 4), ...blocks[29].slice(0, 2)];
  blocks[29] = blocks[29].slice(2);

  if (blocks.length !== 199) {
    throw new Error(`Ожидалось 199 строф, получено ${blocks.length}`);
  }
  blocks.forEach((b, i) => {
    if (b.length !== 6) {
      throw new Error(`Строфа ${i + 1} содержит ${b.length} строк вместо 6`);
    }
  });

  // Точечные исправления опечаток оцифровки (отмечены в разделе «О поэме»)
  blocks[2][2] = blocks[2][2].replace("За эту Милость", "За эту милость");
  blocks[155][0] = blocks[155][0]
    .replace("кашей", "кащей")
    .replace(/мерзкий,\s*$/, "мерзкий, -");
  blocks[157][4] = blocks[157][4].replace("целью быль", "целью был");
  blocks[197][4] = blocks[197][4].replace(/тоскуя\.\s*$/, "тоскуя,");

  // Вложенные кавычки внутри прямой речи
  blocks[108][3] = blocks[108][3].replace('"Измена! Убивай!"', "„Измена! Убивай!“");
  blocks[123][5] = blocks[123][5].replace('"смерть"', "„смерть“");
  blocks[131][4] = blocks[131][4].replace('«Все для потомства".', "„Все для потомства“.");

  // Пропущенная открывающая кавычка в начале речи Венеры (строфа CXC)
  blocks[189][0] = "«" + blocks[189][0];

  // Проверка и выравнивание кавычек «ёлочек», тире и многоточий
  let inQuote = false;
  const chapterEnds = new Set(CHAPTERS.map((c) => c.end));

  blocks = blocks.map((b, bi) => {
    const cleaned = b.map((line, li) => {
      let s = line;
      s = s.replace(/\.\.\./g, "…");
      s = s.replace(/\s+-\s+/g, " — ");
      s = s.replace(/\s+-\s*$/g, " —");
      s = s.replace(/^-\s+/g, "— ");

      let out = "";
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === "«") {
          if (inQuote) {
            throw new Error(`Неожиданная открывающая кавычка в строфе ${bi + 1}:${li + 1}: ${s}`);
          }
          inQuote = true;
          out += "«";
        } else if (ch === "»") {
          if (!inQuote) {
            throw new Error(`Неожиданная закрывающая кавычка в строфе ${bi + 1}:${li + 1}: ${s}`);
          }
          inQuote = false;
          out += "»";
        } else if (ch === '"') {
          if (inQuote) {
            inQuote = false;
            out += "»";
          } else {
            inQuote = true;
            out += "«";
          }
        } else {
          out += ch;
        }
      }
      return out;
    });

    if (chapterEnds.has(bi + 1) && inQuote) {
      throw new Error(`Незакрытая кавычка на границе главы после строфы ${bi + 1}`);
    }
    return cleaned;
  });

  if (inQuote) throw new Error("Незакрытая кавычка в конце поэмы");
  return blocks;
}

/* ---- Общая оболочка страницы ---- */
function renderHeader(activeNav) {
  const nav = [
    ["index", "index.html", "Оглавление"],
    ["start", "posvyashchenie.html", "Читать с начала"],
    ["geroi", "geroi.html", "Герои и образы"],
    ["o-poeme", "o-poeme.html", "О поэме"],
    ["poisk", "poisk.html", "Поиск"]
  ];
  const links = nav
    .map(([key, href, label]) => {
      const cur = activeNav === key ? ' aria-current="page"' : "";
      return `<a href="${href}" data-nav="${key}"${cur}>${label}</a>`;
    })
    .join("\n    ");

  return `<header class="top">
  <a class="brand" href="index.html" data-nav="index">${BRAND_MARK}<span>Венера и Адонис</span></a>
  <nav class="links" aria-label="Разделы издания">
    ${links}
  </nav>
  <div class="tools">
    <div class="seg" role="group" aria-label="Тема оформления">
      <button type="button" data-set-theme="paper" aria-pressed="false">Бумага</button>
      <button type="button" data-set-theme="sepia" aria-pressed="false">Сепия</button>
      <button type="button" data-set-theme="night" aria-pressed="false">Ночь</button>
    </div>
    <div class="seg" role="group" aria-label="Размер шрифта">
      <button type="button" id="fs-down" aria-label="Уменьшить шрифт">А−</button>
      <button type="button" id="fs-up" aria-label="Увеличить шрифт">А+</button>
    </div>
  </div>
</header>`;
}

const ICON_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs><symbol id="ic-bm" viewBox="0 0 16 16"><path d="M4 2.5h8a.5.5 0 0 1 .5.5v10.7L8 10.9l-4.5 2.8V3a.5.5 0 0 1 .5-.5z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></symbol><symbol id="ic-cp" viewBox="0 0 16 16"><rect x="5.5" y="2.5" width="7.5" height="9.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 12v1.3c0 .66-.54 1.2-1.2 1.2H4.2c-.66 0-1.2-.54-1.2-1.2V6.2c0-.66.54-1.2 1.2-1.2h1.3" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol></defs></svg>`;

const FOOTER = `<footer class="foot">
  <p>«Венера и Адонис» (Venus and Adonis) — Уильям Шекспир, 1593. Полный текст поэмы в 199 шестистишиях (1194 стиха) в стихотворном переводе А. М. Фёдорова (1904), посвящение графу Саутгемптону, комментарии, словарь образов и поиск.</p>
  <p>Оригинал и перевод находятся в общественном достоянии. Тема оформления, размер шрифта, прочитанные главы и закладки сохраняются локально в вашем браузере и работают автономно. Навигация: <a href="index.html">оглавление</a>, <a href="posvyashchenie.html">начало чтения</a>, <a href="geroi.html">герои и образы</a>, <a href="o-poeme.html">о поэме</a>, <a href="poisk.html">поиск</a>.</p>
</footer>`;

function wrapStandalone({ title, description, bodyClass, slug, pageTitle, track, activeNav, mainClass, mainHtml, extraScripts = "" }) {
  const attrs = [
    `class="${bodyClass}"`,
    slug ? `data-slug="${esc(slug)}"` : "",
    pageTitle ? `data-title="${esc(pageTitle)}"` : "",
    track ? 'data-track="1"' : ""
  ]
    .filter(Boolean)
    .join(" ");

  return `<!DOCTYPE html>
<html lang="ru" data-theme="paper" data-fs="2" data-nums="on" data-lh="normal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" type="image/svg+xml" href="${FAVICON}">
${FONTS_LINK}
${ANTI_FLASH}
<link rel="stylesheet" href="assets/style.css">
</head>
<body ${attrs}>
${ICON_SPRITE}
<a class="skip" href="#content">Перейти к тексту</a>
<div class="progress" aria-hidden="true"><span id="bar"></span></div>
${renderHeader(activeNav)}
<main id="content" class="${mainClass}">
${mainHtml}
</main>
${FOOTER}
${extraScripts}<script src="assets/reader.js" defer></script>
</body>
</html>
`;
}

function wrapRootIndex({ title, description, mainHtml }) {
  return `<!DOCTYPE html>
<html lang="ru" data-theme="paper" data-fs="2" data-nums="on" data-lh="normal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" type="image/svg+xml" href="${FAVICON}">
${FONTS_LINK}
${ANTI_FLASH}
<script type="module" src="/src/entry.js"></script>
</head>
<body class="page-home">
${ICON_SPRITE}
<a class="skip" href="#content">Перейти к оглавлению</a>
<div class="progress" aria-hidden="true"><span id="bar"></span></div>
${renderHeader("index")}
<main id="content" class="home">
${mainHtml}
</main>
${FOOTER}
</body>
</html>
`;
}

function renderPager(prev, next, showHint = true) {
  const p = prev
    ? `<a class="prev" href="${prev.href}" rel="prev"><small>← ${esc(prev.kicker)}</small><span>${esc(prev.label)}</span></a>`
    : "";
  const n = next
    ? `<a class="next" href="${next.href}" rel="next"><small>${esc(next.kicker)} →</small><span>${esc(next.label)}</span></a>`
    : "";
  const hint = showHint ? '\n  <p class="kbd-hint">Перелистывание с клавиатуры: клавиши ← и →</p>' : "";
  return `  <nav class="pager" aria-label="Предыдущая и следующая страницы">${p}${n}</nav>${hint}`;
}

/* ---- Внутренние генераторы страниц ---- */
function buildHomeMain() {
  const chapterCards = CHAPTERS.map((ch) => {
    const count = ch.end - ch.start + 1;
    const range = `Строфы ${toRoman(ch.start)}–${toRoman(ch.end)}`;
    return `      <li>
        <a href="${ch.slug}.html" data-track-slug="${ch.slug}">
          <span class="t-row">
            <span class="t">${esc(ch.title)}</span>
            <span class="done-badge" aria-label="Прочитано">✓ прочитано</span>
          </span>
          <span class="s">${esc(ch.teaser)}</span>
          <span class="k">${range} · ${plural(count, "строфа", "строфы", "строф")} · ~${ch.readMin} мин</span>
        </a>
      </li>`;
  }).join("\n");

  return `  <section class="hero">
    <div>
      <p class="author">Уильям Шекспир · 1593</p>
      <h1>Венера и Адонис</h1>
      <p class="lead">Полное издание первой печатной поэмы Шекспира в стихотворном переводе А. М. Фёдорова (1904): 199 шестистиший, разделённых на двенадцать глав для неторопливого чтения, с посвящением, комментариями, послесловием и словарём образов. Три темы оформления, настройка шрифта, закладки и лента прогресса.</p>
      <blockquote class="epi">
        <p class="lat">Vilia miretur vulgus; mihi flavus Apollo<br>Pocula Castalia plena ministret aqua.</p>
        <p>Пошлое — черни удел; а мне Аполлон златокудрый<br>Пусть Касталийской воды полные кубки нальёт!</p>
        <footer>Овидий, «Любовные элегии», I, 15</footer>
      </blockquote>
      <div class="cta">
        <a class="btn main" href="posvyashchenie.html">Начать чтение</a>
        <a class="btn" href="#toc">К оглавлению</a>
        <a class="btn" href="poisk.html">Поиск по тексту</a>
      </div>
      <p class="resume" id="resume" hidden></p>
    </div>
    <div class="emblem-wrap">
      ${HERO_EMBLEM}
    </div>
  </section>

  <section class="mine" id="mine" hidden aria-label="Мои закладки">
    <div class="mine-head">
      <h2>Мои закладки</h2>
      <span class="mine-count" id="mine-count"></span>
    </div>
    <ul id="bm-list"></ul>
  </section>

  <section class="toc" id="toc" aria-label="Оглавление">
    <div class="toc-head">
      <div class="toc-head-left">
        <h2>Оглавление</h2>
        <p class="book-stat" id="book-stat" hidden></p>
      </div>
      <div class="chips" role="group" aria-label="Фильтр разделов">
        <button type="button" class="chip" data-filter="all" aria-pressed="true">Все</button>
        <button type="button" class="chip" data-filter="intro" aria-pressed="false">Вступление</button>
        <button type="button" class="chip" data-filter="poem" aria-pressed="false">Поэма</button>
        <button type="button" class="chip" data-filter="extra" aria-pressed="false">Послесловие и справочник</button>
      </div>
    </div>

    <section class="toc-group" data-group="intro">
      <h3>Вступление</h3>
      <ol>
        <li>
          <a href="posvyashchenie.html" data-track-slug="posvyashchenie">
            <span class="t-row">
              <span class="t">Посвящение и эпиграф</span>
              <span class="done-badge" aria-label="Прочитано">✓ прочитано</span>
            </span>
            <span class="s">Письмо Шекспира графу Саутгемптону — «первенец моей фантазии» — и латинское двустишие Овидия.</span>
            <span class="k">вступление · ~1 мин</span>
          </a>
        </li>
      </ol>
    </section>

    <section class="toc-group" data-group="poem">
      <h3>Поэма — двенадцать глав, от рассвета до анемона</h3>
      <ol>
${chapterCards}
      </ol>
    </section>

    <section class="toc-group" data-group="extra">
      <h3>Послесловие и справочный аппарат</h3>
      <ol>
        <li>
          <a href="posleslovie.html" data-track-slug="posleslovie">
            <span class="t-row">
              <span class="t">Послесловие. Судьба поэмы</span>
              <span class="done-badge" aria-label="Прочитано">✓ прочитано</span>
            </span>
            <span class="s">Чумной Лондон 1593 года, печатня Ричарда Филда, шестнадцать прижизненных и ранних изданий, диалог с Овидием и русские переводы.</span>
            <span class="k">послесловие · ~4 мин</span>
          </a>
        </li>
        <li>
          <a href="geroi.html">
            <span class="t-row"><span class="t">Герои, мифы и символы</span></span>
            <span class="s">Словарь действующих лиц, античных аллюзий, природных образов и мест со ссылками на строфы.</span>
            <span class="k">справочник</span>
          </a>
        </li>
        <li>
          <a href="o-poeme.html">
            <span class="t-row"><span class="t">О поэме и издании</span></span>
            <span class="s">Строфика, история перевода А. М. Фёдорова, редакционные принципы и клавиши управления.</span>
            <span class="k">сведения об издании</span>
          </a>
        </li>
        <li>
          <a href="poisk.html">
            <span class="t-row"><span class="t">Поиск по тексту</span></span>
            <span class="s">Мгновенный поиск слов и строк по всем 199 строфам поэмы, посвящению и словарю.</span>
            <span class="k">поиск</span>
          </a>
        </li>
      </ol>
    </section>

    <p class="note-about">Деление на двенадцать глав — редакционное: в первом издании 1593 года поэма состоит из 199 непрерывных шестистиший (1194 стиха). Текст приводится полностью в стихотворном переводе Александра Митрофановича Фёдорова (1904) из собрания сочинений Шекспира под редакцией С. А. Венгерова. На каждой странице чтения можно поставить закладку как на всю главу, так и на отдельную строфу.</p>
  </section>`;
}

function buildDedicationMain() {
  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Вступление</p>
      ${VIGNETTES.quill}
      <h1>Посвящение и эпиграф</h1>
      <p class="sub">Лондон, 1593 год · первое печатное произведение Шекспира</p>
      <div class="ch-actions">
        <button type="button" class="act-btn" id="bm" aria-pressed="false">Поставить закладку</button>
        <button type="button" class="act-btn" id="toggle-lh" aria-pressed="false">Интервал: обычный</button>
      </div>
    </div>

    <div class="dedication-card">
      <p class="dedication-to">Его Милости Генриху Райотсли,<br>Герцогу Саутгемптонскому<br>и барону Тичфильдскому<button type="button" class="fn-ref" data-note="note-1" aria-expanded="false" aria-label="Пояснение 1">1</button></p>
      <p class="dedication-salute">Ваша Милость!</p>
      <p class="dedication-body">Я сознаю, что поступаю очень дерзновенно, посвящая мои слабые строки Вашей Милости. Свет меня осудит за соискание столь сильной опоры, когда моя ноша столь легковесна, но если Ваша Милость подарит мне своё благоволение, я буду считать это высочайшей наградой и даю обет пользоваться всеми моими свободными часами и неустанно работать до тех пор, пока не создам в честь Вашей Милости какого-нибудь более серьёзного творения<button type="button" class="fn-ref" data-note="note-2" aria-expanded="false" aria-label="Пояснение 2">2</button>. Но если этот первенец моей фантазии<button type="button" class="fn-ref" data-note="note-3" aria-expanded="false" aria-label="Пояснение 3">3</button> окажется уродом, я буду сокрушаться о том, что у него такой благородный крёстный отец, и никогда более не буду возделывать столь неплодовитую почву для того, чтобы снова не собрать столь плохой жатвы. Я предоставляю это моё детище на рассмотрение Вашей Милости и желаю Вашей Милости исполнения всех Ваших желаний на благо мира, возлагающего на Вас свои надежды.</p>
      <p class="dedication-sign">Покорный слуга Вашей Милости<br>Вильям Шекспир</p>
    </div>

    <div class="epigraph-box" aria-label="Эпиграф из Овидия">
      <p class="latin">Vilia miretur vulgus; mihi flavus Apollo<br>Pocula Castalia plena ministret aqua.</p>
      <p class="trans">Пошлое — черни удел; а мне Аполлон златокудрый<br>Пусть Касталийской воды полные кубки нальёт!</p>
      <p class="src">Овидий, «Любовные элегии» (Amores, I, 15, 35–36)</p>
    </div>

    <section class="notes-sec" aria-label="Пояснения">
      <h2>Пояснения</h2>
      <ol class="notes-list">
        <li id="note-1"><span class="n-idx">1</span><span class="n-body"><strong><a href="geroi.html#sautgempton">Генри Ризли</a></strong> (Henry Wriothesley, 1573–1624) — 3-й граф Саутгемптон и барон Тичфилд. В переводе А. М. Фёдорова 1904 года сохранены традиционные для того времени написание фамилии «Райотсли» и титул «герцог» (точнее — граф, англ. <em>Earl</em>).</span></li>
        <li id="note-2"><span class="n-idx">2</span><span class="n-body"><strong>«Более серьёзное творение»</strong> — по-видимому, трагическая поэма «Лукреция» (<em>The Rape of Lucrece</em>), которую Шекспир выпустил и посвятил тому же Саутгемптону годом позже, в 1594 году.</span></li>
        <li id="note-3"><span class="n-idx">3</span><span class="n-body"><strong>«Первенец моей фантазии»</strong> (<em>the first heir of my invention</em>) — Шекспир уже писал пьесы для сцены, но в елизаветинскую эпоху драматургия считалась театральным ремеслом, тогда как подлинной «высокой литературой» признавалась прежде всего печатная поэзия.</span></li>
      </ol>
    </section>
  </article>
${renderPager(
    { href: "index.html", kicker: "Назад", label: "К оглавлению" },
    { href: `${CHAPTERS[0].slug}.html`, kicker: "Глава I", label: CHAPTERS[0].shortTitle }
  )}`;
}

function buildChapterMain(ch, idx, allStanzas) {
  const count = ch.end - ch.start + 1;
  const lineCount = count * 6;
  const rangeRoman = `${toRoman(ch.start)}–${toRoman(ch.end)}`;

  // Пронумеруем сноски этой главы
  const numberedNotes = ch.notes.map((n, i) => ({
    ...n,
    num: i + 1,
    id: `note-${i + 1}`,
    bound: false
  }));

  const stanzaHtml = [];
  for (let sNum = ch.start; sNum <= ch.end; sNum++) {
    const roman = toRoman(sNum);
    const lines = allStanzas[sNum - 1];

    const linesHtml = lines
      .map((line, li) => {
        let rendered = esc(line);
        // Привязка inline-сноски к слову в строфе
        for (const note of numberedNotes) {
          if (note.stanza === sNum && note.match && !note.bound) {
            const targetEsc = esc(note.match);
            if (rendered.includes(targetEsc)) {
              const btn = `<button type="button" class="fn-ref" data-note="${note.id}" aria-expanded="false" aria-label="Пояснение ${note.num}">${note.num}</button>`;
              rendered = rendered.replace(targetEsc, `${targetEsc}${btn}`);
              note.bound = true;
            }
          }
        }
        const cls = li >= 4 ? "line couplet" : "line";
        return `        <span class="${cls}">${rendered}</span>`;
      })
      .join("\n");

    stanzaHtml.push(`      <div class="stanza" id="stanza-${sNum}" data-stanza="${sNum}" data-roman="${roman}">
        <div class="stanza-bar">
          <span class="stanza-num" aria-hidden="true">${roman}</span>
          <div class="stanza-tools" aria-label="Действия со строфой ${roman}">
            <button type="button" class="st-btn st-bm" aria-pressed="false" title="Добавить строфу ${roman} в закладки" aria-label="Добавить строфу ${roman} в закладки"><svg aria-hidden="true"><use href="#ic-bm"/></svg></button>
            <button type="button" class="st-btn st-copy" title="Скопировать строфу ${roman}" aria-label="Скопировать строфу ${roman}"><svg aria-hidden="true"><use href="#ic-cp"/></svg></button>
          </div>
        </div>
        <p class="stanza-lines">
${linesHtml}
        </p>
      </div>`);
  }

  for (const note of numberedNotes) {
    if (note.match && !note.bound) {
      throw new Error(`Сноска "${note.match}" в главе ${ch.slug} (строфа ${note.stanza}) не найдена в тексте`);
    }
  }

  const notesItems = numberedNotes
    .map(
      (n) =>
        `        <li id="${n.id}"><span class="n-idx">${n.num}</span><span class="n-body"><a href="#stanza-${n.stanza}">${esc(n.label)}</a>. ${n.text}</span></li>`
    )
    .join("\n");

  const tagsHtml = ch.tags
    .map((t) => `<a href="geroi.html#${t.id}">${esc(t.label)}</a>`)
    .join("");

  const prev =
    idx === 0
      ? { href: "posvyashchenie.html", kicker: "Вступление", label: "Посвящение и эпиграф" }
      : {
          href: `${CHAPTERS[idx - 1].slug}.html`,
          kicker: `Глава ${CHAPTERS[idx - 1].roman}`,
          label: CHAPTERS[idx - 1].shortTitle
        };
  const next =
    idx === CHAPTERS.length - 1
      ? { href: "posleslovie.html", kicker: "Послесловие", label: "Судьба поэмы" }
      : {
          href: `${CHAPTERS[idx + 1].slug}.html`,
          kicker: `Глава ${CHAPTERS[idx + 1].roman}`,
          label: CHAPTERS[idx + 1].shortTitle
        };

  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Поэма · глава ${ch.roman} из XII</p>
      ${VIGNETTES[ch.vignette]}
      <h1>${esc(ch.title)}</h1>
      <p class="sub">Строфы ${rangeRoman} · ${plural(count, "строфа", "строфы", "строф")} · ${plural(lineCount, "стих", "стиха", "стихов")}</p>
      <div class="ch-actions">
        <button type="button" class="act-btn" id="bm" aria-pressed="false">Поставить закладку</button>
        <button type="button" class="act-btn" id="toggle-nums" aria-pressed="true">Номера строф</button>
        <button type="button" class="act-btn" id="toggle-lh" aria-pressed="false">Интервал: обычный</button>
      </div>
    </div>

    <blockquote class="qblock">
      <p class="sense">${esc(ch.summary)}</p>
      <footer>Краткое содержание главы · ориентировочное время чтения: ~${ch.readMin} мин</footer>
    </blockquote>

    <div class="fleuron" aria-hidden="true">❧</div>

    <section class="poem" aria-label="Текст главы ${ch.roman}">
${stanzaHtml.join("\n\n")}
    </section>

    <div class="fleuron" aria-hidden="true">· ❧ ·</div>

    <section class="notes-sec" aria-label="Пояснения к главе">
      <h2>Пояснения к главе</h2>
      <ol class="notes-list">
${notesItems}
      </ol>
    </section>

    <section class="persons" aria-label="Герои и образы главы">
      <h2>Герои и образы в этой главе</h2>
      <div class="tags">${tagsHtml}</div>
    </section>
  </article>
${renderPager(prev, next)}`;
}

function buildAfterwordMain() {
  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Послесловие</p>
      ${VIGNETTES.book}
      <h1>Послесловие. Судьба поэмы</h1>
      <p class="sub">От чумного лета 1593 года до русских переводов</p>
      <div class="ch-actions">
        <button type="button" class="act-btn" id="bm" aria-pressed="false">Поставить закладку</button>
        <button type="button" class="act-btn" id="toggle-lh" aria-pressed="false">Интервал: обычный</button>
      </div>
    </div>

    <blockquote class="qblock">
      <p class="sense">Ни одна из великих трагедий Шекспира не расходилась при его жизни так стремительно, как эта небольшая книжка в четверть листа — «Венера и Адонис».</p>
      <footer>Очерк к изданию</footer>
    </blockquote>

    <div class="prose">
      <h2>Чумной Лондон и печатня Ричарда Филда</h2>
      <p>Летом 1592 года в Лондоне вспыхнула тяжёлая эпидемия чумы. Городские власти закрыли публичные театры, и почти на два года актёры и драматурги остались без привычной сцены. Для двадцативосьмилетнего Уильяма Шекспира эта вынужденная пауза обернулась смелым литературным шагом: он решил выступить перед читающей публикой не как соавтор сценических хроник, а как самостоятельный поэт.</p>
      <p>18 апреля 1593 года поэма «Венера и Адонис» была внесена в реестр лондонской Компании книготорговцев. Напечатал её земляк Шекспира — стратфордец Ричард Филд, чей отец знал Джона Шекспира. Вышла аккуратная, чисто набранная книжка в четверть листа (ин-кварто), вероятно прошедшая через авторскую корректуру. Именно поэтому издание 1593 года остаётся самым надёжным свидетельством шекспировского текста.</p>

      <h2>Мгновенный успех и «медоточивый Шекспир»</h2>
      <p>Успех превзошёл все ожидания. Современники с восторгом приняли блестящую игру слов, чувственность и живые картины английской природы, перенесённые в античный миф. Писатель Фрэнсис Мерез в 1598 году назвал поэта «сладкозвучным и медоточивым Шекспиром», утверждая, что в нём переселилась «сладостная, остроумная душа Овидия». Молодые дворяне и студенты носили поэму в кармане и знали наизусть её строфы.</p>
      <p>При жизни Шекспира «Венера и Адонис» выдержала не менее девяти–десяти изданий, а к 1640 году — шестнадцать. Экземпляры зачитывали буквально до дыр: от самого первого тиража 1593 года до наших дней уцелела единственная копия, хранящаяся в Бодлианской библиотеке в Оксфорде.</p>

      <h2>Как Шекспир переосмыслил Овидия</h2>
      <p>Главным источником послужила десятая книга «Метаморфоз» Овидия — латинского автора, которого Шекспир хорошо знал ещё со стратфордской грамматической школы и по знаменитому английскому переводу Артура Голдинга (1567). Однако поэт решительно изменил характер сюжета.</p>
      <p>У Овидия Адонис отвечает Венере взаимностью, и история целиком сосредоточена на гибели возлюбленного. Шекспир соединил этот миф с двумя другими рассказами из «Метаморфоз» — о нимфе Салмакиде, преследующей застенчивого Гермафродита (книга IV), и о Нарциссе и Эхо (книга III). Сделав Адониса строптивым и равнодушным к любви, поэт превратил короткую элегию в живую драму с переменой интонаций: от игривой, почти комедийной — к пронзительно трагической.</p>

      <h2>В кругу живописи и театра</h2>
      <p>Вслед за знаменитой картиной Тициана «Венера и Адонис» (середина XVI века, широко известной в Европе по гравюрам), где богиня удерживает уходящего юношу, шекспировская поэма полна почти скульптурной пластики: жесты, взгляды, вспышки румянца и бледности, сверкающие цвета. При этом в ней уже угадывается будущий великий драматург: спор Венеры и Адониса о любви и страсти, комический контраст коня и всадника, мгновенный переход от слёз к смеху в сцене со Смертью и прощальное проклятие любви предвещают «Сон в летнюю ночь» и «Ромео и Джульетту».</p>

      <h2>Поэма на русском языке</h2>
      <p>В России «Венера и Адонис» переводилась неоднократно: в 1880 году появился перевод А. А. Соколовского, в 1893-м — точный прозаический перевод П. А. Каншина. В 1904 году для монументального иллюстрированного собрания сочинений Шекспира под редакцией С. А. Венгерова (издание Брокгауза и Ефрона, том V) новый стихотворный перевод выполнил поэт Александр Митрофанович Фёдоров (1868–1949), друг И. А. Бунина и ученик А. Н. Майкова.</p>
      <p>Перевод Фёдорова бережно сохраняет строфику подлинника — пятистопные шестистишия с перекрёстной рифмой и заключительным парным двустишием — и отличается плавностью, музыкальностью и ясностью речи, благодаря чему легко читается и сегодня. Именно он лёг в основу настоящего издания.</p>
    </div>
  </article>
${renderPager(
    { href: `${CHAPTERS[CHAPTERS.length - 1].slug}.html`, kicker: "Глава XII", label: CHAPTERS[CHAPTERS.length - 1].shortTitle },
    { href: "geroi.html", kicker: "Справочник", label: "Герои, мифы и символы" }
  )}`;
}

function buildGlossaryMain() {
  const sections = GLOSSARY.map((grp) => {
    const cards = grp.items
      .map((it) => {
        const refs = it.refs
          .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
          .join("");
        return `        <li id="${it.id}">
          <h3>${esc(it.name)}</h3>
          <span class="role">${esc(it.role)}</span>
          <p>${it.desc}</p>
          <p class="refs">В тексте: ${refs}</p>
        </li>`;
      })
      .join("\n");

    return `    <section class="glossary-group" data-group="${grp.group}">
      <h2>${esc(grp.heading)}</h2>
      <ul class="cards">
${cards}
      </ul>
    </section>`;
  }).join("\n\n");

  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Справочник</p>
      ${VIGNETTES.laurel}
      <h1>Герои, мифы и символы</h1>
      <p class="sub">Имена, античные аллюзии, сквозные образы и места поэмы</p>
    </div>

    <div class="chips geroi-filter" role="group" aria-label="Фильтр словаря">
      <button type="button" class="chip" data-filter="all" aria-pressed="true">Все</button>
      <button type="button" class="chip" data-filter="heroes" aria-pressed="false">Действующие лица</button>
      <button type="button" class="chip" data-filter="myth" aria-pressed="false">Мифология</button>
      <button type="button" class="chip" data-filter="symbols" aria-pressed="false">Символы</button>
      <button type="button" class="chip" data-filter="places" aria-pressed="false">Места</button>
    </div>

${sections}
  </article>
${renderPager(
    { href: "posleslovie.html", kicker: "Послесловие", label: "Судьба поэмы" },
    { href: "o-poeme.html", kicker: "Сведения", label: "О поэме и издании" }
  )}`;
}

function buildAboutMain() {
  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Сведения об издании</p>
      ${VIGNETTES.book}
      <h1>О поэме и издании</h1>
      <p class="sub">Основные сведения, перевод и устройство книги</p>
    </div>

    <dl class="info-grid">
      <div class="info-cell"><dt>Автор</dt><dd>Уильям Шекспир</dd></div>
      <div class="info-cell"><dt>Первое издание</dt><dd>1593, Лондон</dd></div>
      <div class="info-cell"><dt>Объём</dt><dd>199 строф · 1194 стиха</dd></div>
      <div class="info-cell"><dt>Строфа</dt><dd>Шестистишие ABABCC</dd></div>
      <div class="info-cell"><dt>Перевод</dt><dd>А. М. Фёдоров, 1904</dd></div>
      <div class="info-cell"><dt>Правовой статус</dt><dd>Общественное достояние</dd></div>
    </dl>

    <div class="prose">
      <h2>Строфика и ритм</h2>
      <p>Поэма написана шестистишиями пятистопного ямба со схемой рифмовки <strong>ABABCC</strong>: перекрёстное четверостишие развёртывает образ или довод, а заключительное парное двустишие (для наглядности набранное в этом издании с небольшим отступом) подводит ироничный или афористический итог. Позднее такую строфу стали называть именно «строфой Венеры и Адониса».</p>

      <h2>Композиция и время действия</h2>
      <p>Всё действие укладывается ровно в одни сутки: от рассвета первого дня, когда Адонис выезжает на охоту, через знойный полдень, сумерки и бессонную ночь — ко второму утру, приносящему гибель юноши. В оригинале 1593 года текст идёт сплошным потоком строф; редакционное деление на двенадцать глав в этом издании следует естественным поворотам действия и нигде не разрывает прямую речь.</p>

      <h2>О тексте и редакционной правке</h2>
      <p>В основу издания положен полный текст стихотворного перевода Александра Митрофановича Фёдорова (1868–1949), впервые опубликованного в V томе «Библиотеки великих писателей. Шекспир» под редакцией С. А. Венгерова (Санкт-Петербург, 1904). Оригинал Шекспира и перевод Фёдорова находятся в общественном достоянии.</p>
      <p>При подготовке издания выверены типографские знаки (парные русские кавычки-«ёлочки», вложенные «лапки», тире и многоточия) и устранены явные опечатки, встречающиеся в распространённых электронных перепечатках:</p>
      <ul>
        <li>в эпиграфе из Овидия исправлена опечатка «Прошлое» на «Пошлое» (лат. <em>Vilia</em>) и написание <em>Apollo</em>;</li>
        <li>в строфе III: «За эту Милость» → «За эту милость»;</li>
        <li>в строфе XXIX удалено случайно дублировавшееся нерифмованное двустишие, а замыкающие две строки возвращены из начала строфы XXX — тем самым восстановлены ровно 199 шестистиший оригинала;</li>
        <li>в строфе CLVI: «кашей» → «кащей»; в строфе CLVIII: «быль» → «был»; в строфе CXC восстановлена открывающая кавычка речи Венеры; в строфе CXCVIII точка после «тоскуя» заменена запятой;</li>
        <li>написание «Патмос» в последней строфе CXCIX сохранено как особенность перевода с пояснительной сноской об оригинальном Пафосе (<em>Paphos</em>).</li>
      </ul>

      <h2>Удобство чтения и клавиши</h2>
      <p>Все настройки чтения сохраняются локально в памяти вашего браузера и не требуют подключения к сети:</p>
      <ul>
        <li><strong>Темы оформления</strong>: «Бумага» (тёплый светлый фон), «Сепия» (приглушённый пергамент) и «Ночь» (тёмный фон для вечернего чтения).</li>
        <li><strong>Типографика</strong>: пять ступеней размера шрифта (<kbd>А−</kbd> и <kbd>А+</kbd>), выбор обычного или широкого межстрочного интервала, показ или скрытие римских номеров строф.</li>
        <li><strong>Закладки и цитирование</strong>: можно поставить закладку на всю главу (кнопка в шапке страницы) или на любую отдельную строфу (при наведении или касании строфы), а также скопировать строфу с указанием автора и переводчика.</li>
        <li><strong>Пояснения в тексте</strong>: нажатие на круглый номер сноски открывает комментарий прямо под строфой, не уводя вас от чтения; клавиша <kbd>Esc</kbd> закрывает открытое пояснение.</li>
        <li><strong>Перелистывание</strong>: клавиши <kbd>←</kbd> и <kbd>→</kbd> переходят к предыдущей и следующей странице книги.</li>
      </ul>
    </div>
  </article>
${renderPager(
    { href: "geroi.html", kicker: "Справочник", label: "Герои, мифы и символы" },
    { href: "posvyashchenie.html", kicker: "Начать чтение", label: "Посвящение и эпиграф" }
  )}`;
}

function buildSearchMain() {
  const hints = ["Нарцисс", "вепрь", "поцелуй", "сладострастье", "жаворонок", "голубей", "Марс", "Титан", "цветок", "Парки"];
  const chips = hints
    .map((w) => `<button type="button" class="chip" data-suggest="${esc(w)}">${esc(w)}</button>`)
    .join("");

  return `  <article class="ch">
    <div class="ch-head">
      <p class="where"><a href="index.html">Венера и Адонис</a> · Поиск</p>
      ${VIGNETTES.search}
      <h1>Поиск по тексту</h1>
      <p class="sub">Ищет по всем 199 строфам поэмы, посвящению и словарю образов</p>
    </div>

    <div class="search-box">
      <label class="skip" for="search-input">Слово или фраза для поиска</label>
      <input type="search" id="search-input" class="search-input" placeholder="Например: вепрь, Нарцисс, цветок, поцелуй…" autocomplete="off" spellcheck="false">
      <button type="button" id="search-clear" class="search-clear" aria-label="Очистить поиск" hidden>×</button>
    </div>

    <div class="search-suggestions" aria-label="Примеры запросов">
      <span>Попробуйте:</span>
      ${chips}
    </div>

    <p class="search-status" id="search-status" aria-live="polite"></p>
    <ul class="search-results" id="search-results"></ul>
  </article>
${renderPager(
    { href: "index.html", kicker: "Назад", label: "К оглавлению" },
    { href: "geroi.html", kicker: "Справочник", label: "Герои, мифы и символы" },
    false
  )}`;
}

function buildSearchIndex(allStanzas) {
  const items = [];
  items.push({
    u: "posvyashchenie.html",
    m: "Вступление · Посвящение и эпиграф",
    t: "Его Милости Генриху Райотсли, Герцогу Саутгемптонскому и барону Тичфильдскому. Первенец моей фантазии. Пошлое — черни удел; а мне Аполлон златокудрый пусть Касталийской воды полные кубки нальёт! Овидий."
  });

  for (const ch of CHAPTERS) {
    for (let s = ch.start; s <= ch.end; s++) {
      items.push({
        u: `${ch.slug}.html#stanza-${s}`,
        m: `${ch.title} · строфа ${toRoman(s)}`,
        t: allStanzas[s - 1].join("\n")
      });
    }
  }

  for (const grp of GLOSSARY) {
    for (const it of grp.items) {
      const plain = it.desc.replace(/<[^>]+>/g, "");
      items.push({
        u: `geroi.html#${it.id}`,
        m: `Словарь · ${it.name}`,
        t: `${it.role}. ${plain}`
      });
    }
  }
  return items;
}

/* ---- Проверка чистоты текста и ссылок ---- */
function stripMarkup(doc) {
  return doc
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

function run() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const stanzas = loadStanzas();

  // Копируем стили и чистый JS в public/assets/
  fs.copyFileSync(path.join(SRC_DIR, "book.css"), path.join(ASSETS_DIR, "style.css"));
  fs.copyFileSync(path.join(SRC_DIR, "book.js"), path.join(ASSETS_DIR, "reader.js"));

  // Генерируем поисковый индекс (работает и по file://, и на сервере)
  const searchIndex = buildSearchIndex(stanzas);
  const searchJs = `window.__VA_SEARCH__ = ${JSON.stringify(searchIndex)};\n`;
  fs.writeFileSync(path.join(ASSETS_DIR, "search-index.js"), searchJs, "utf8");
  fs.writeFileSync(path.join(SRC_DIR, "search-index.js"), searchJs, "utf8");

  // Собираем описания всех 17 дочерних страниц
  const pages = [];

  pages.push({
    slug: "posvyashchenie",
    file: "posvyashchenie.html",
    title: "Посвящение и эпиграф — Венера и Адонис — Уильям Шекспир",
    description: "Посвящение Шекспира графу Саутгемптону и эпиграф из «Любовных элегий» Овидия к поэме «Венера и Адонис» (1593).",
    bodyClass: "page-reader",
    pageTitle: "Посвящение и эпиграф",
    track: true,
    activeNav: "start",
    mainClass: "reader",
    mainHtml: buildDedicationMain()
  });

  CHAPTERS.forEach((ch, idx) => {
    pages.push({
      slug: ch.slug,
      file: `${ch.slug}.html`,
      title: `${ch.title} — Венера и Адонис — Уильям Шекспир`,
      description: `${ch.teaser} Полный текст, строфы ${toRoman(ch.start)}–${toRoman(ch.end)}, перевод А. М. Фёдорова (1904).`,
      bodyClass: "page-reader",
      pageTitle: ch.title,
      track: true,
      activeNav: "",
      mainClass: "reader",
      mainHtml: buildChapterMain(ch, idx, stanzas)
    });
  });

  pages.push({
    slug: "posleslovie",
    file: "posleslovie.html",
    title: "Послесловие. Судьба поэмы — Венера и Адонис — Уильям Шекспир",
    description: "История создания и успеха поэмы «Венера и Адонис»: чумной Лондон 1593 года, Ричард Филд, диалог с Овидием и русские переводы.",
    bodyClass: "page-reader",
    pageTitle: "Послесловие. Судьба поэмы",
    track: true,
    activeNav: "",
    mainClass: "reader",
    mainHtml: buildAfterwordMain()
  });

  pages.push({
    slug: "geroi",
    file: "geroi.html",
    title: "Герои, мифы и символы — Венера и Адонис — Уильям Шекспир",
    description: "Словарь действующих лиц, мифологических аллюзий, природных символов и мест поэмы «Венера и Адонис».",
    bodyClass: "page-glossary",
    pageTitle: "Герои, мифы и символы",
    track: false,
    activeNav: "geroi",
    mainClass: "reader",
    mainHtml: buildGlossaryMain()
  });

  pages.push({
    slug: "o-poeme",
    file: "o-poeme.html",
    title: "О поэме и издании — Венера и Адонис — Уильям Шекспир",
    description: "Сведения о поэме «Венера и Адонис» (1593), строфике, переводе А. М. Фёдорова (1904) и возможностях удобного чтения.",
    bodyClass: "page-reader",
    pageTitle: "О поэме и издании",
    track: false,
    activeNav: "o-poeme",
    mainClass: "reader",
    mainHtml: buildAboutMain()
  });

  pages.push({
    slug: "poisk",
    file: "poisk.html",
    title: "Поиск по тексту — Венера и Адонис — Уильям Шекспир",
    description: "Поиск слов и строк по всем 199 строфам поэмы «Венера и Адонис», посвящению и словарю образов.",
    bodyClass: "page-search",
    pageTitle: "Поиск по тексту",
    track: false,
    activeNav: "poisk",
    mainClass: "reader",
    mainHtml: buildSearchMain(),
    extraScripts: '<script src="assets/search-index.js" defer></script>\n'
  });

  const fallbackMap = {};
  const generatedFiles = new Set(["index.html"]);
  for (const p of pages) generatedFiles.add(p.file);

  const allDocs = [];

  for (const p of pages) {
    const doc = wrapStandalone(p);
    fs.writeFileSync(path.join(PUBLIC_DIR, p.file), doc, "utf8");
    allDocs.push([p.file, doc, p.title, p.description]);
    fallbackMap[p.slug] = {
      title: p.title,
      bodyClass: p.bodyClass,
      slug: p.slug,
      pageTitle: p.pageTitle,
      track: p.track ? "1" : "",
      nav: p.activeNav,
      mainClass: p.mainClass,
      mainHtml: p.mainHtml
    };
  }

  // Резервная карта страниц (используется только если index.html открыт изолированно без соседних файлов)
  fs.writeFileSync(
    path.join(SRC_DIR, "fallback-pages.js"),
    `window.__VA_PAGES__ = ${JSON.stringify(fallbackMap)};\n`,
    "utf8"
  );

  // Корневой index.html
  const homeTitle = "Венера и Адонис — Уильям Шекспир";
  const homeDesc =
    "Полное издание поэмы Уильяма Шекспира «Венера и Адонис» (1593) в переводе А. М. Фёдорова (1904): 199 строф в двенадцати главах, посвящение, комментарии, словарь образов и поиск.";
  const homeDoc = wrapRootIndex({
    title: homeTitle,
    description: homeDesc,
    mainHtml: buildHomeMain()
  });
  fs.writeFileSync(path.join(ROOT, "index.html"), homeDoc, "utf8");
  allDocs.push(["index.html", homeDoc, homeTitle, homeDesc]);

  // Аудит всех 18 документов: ссылки + отсутствие запрещённых технических упоминаний в видимом тексте
  const forbidden = /\b(html|css|javascript|typescript|react|vite)\b/i;
  for (const [file, doc, title, desc] of allDocs) {
    for (const [label, txt] of [
      ["title", title],
      ["description", desc],
      ["visible text", stripMarkup(doc)]
    ]) {
      const m = txt.match(forbidden);
      if (m) {
        throw new Error(`Запрещённое слово "${m[0]}" в ${file} (${label})`);
      }
    }

    const hrefRe = /href="([^"]+)"/g;
    let hm;
    while ((hm = hrefRe.exec(doc))) {
      const href = hm[1];
      if (/^(https?:|data:|#|\/|assets\/)/.test(href)) continue;
      const targetFile = href.split("#")[0];
      if (!generatedFiles.has(targetFile)) {
        throw new Error(`Битая ссылка "${href}" в ${file}`);
      }
    }
  }

  console.log(`Готово! Сгенерировано страниц: ${allDocs.length} (199 строф, ${stanzas.length * 6} стихов).`);
  console.log(`Поисковый индекс: ${searchIndex.length} записей.`);
  console.log("Проверка кавычек, сносок, ссылок и видимого текста пройдена без ошибок.");
}

run();
