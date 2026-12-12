// Одноразовый генератор статических страниц. Результат — обычные .html файлы в public/ и index.html.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { chapters, people, places } from "./data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pub = path.join(root, "public");
fs.mkdirSync(pub, { recursive: true });

const BOOK = "Собака Баскервилей";
const AUTHOR = "Артур Конан Дойл";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const words = (c) => [c.lead, ...c.body, c.scene.text].join(" ").split(/\s+/).length;
const minutes = (c) => Math.max(2, Math.round(words(c) / 160));
const roman = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV"];
const partName = { london: "Лондон", moor: "Дартмур" };

const personId = (raw) => {
  const n = raw.replace(/\s*\(.*?\)\s*/g, "").trim();
  const alias = {
    "Мисс Стэплтон": "Берил Стэплтон", "Миссис Бэрримор": "Элиза Бэрримор",
    "Доктор Ватсон": "Доктор Джон Ватсон", "Доктор Мортимер": "Доктор Джеймс Мортимер",
    "Портрет Хьюго Баскервиля": "Хьюго Баскервиль",
    "Сэр Генри Баскервиль": "Сэр Генри Баскервиль"
  };
  const target = alias[n] || n;
  const i = people.findIndex((p) => p.name === target);
  return i >= 0 ? "p" + (i + 1) : null;
};

const headCommon = (title, desc, asset) => `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<script>(function(){try{var s=JSON.parse(localStorage.getItem("hb-settings")||"{}");var d=document.documentElement;if(s.theme)d.setAttribute("data-theme",s.theme);if(s.size)d.style.setProperty("--fs",s.size+"px");if(s.width)d.setAttribute("data-width",s.width);}catch(e){}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&family=Playfair+Display:wght@600;700&display=swap">
<link rel="stylesheet" href="${asset}style.css">
</head>`;

const header = (active) => `
<div class="progress" aria-hidden="true"><span></span></div>
<header class="topbar">
  <a class="brand" href="index.html"><span class="brand-mark">◆</span><span><b>${BOOK}</b><small>${AUTHOR}</small></span></a>
  <nav class="topnav">
    <a href="index.html"${active === "toc" ? ' aria-current="page"' : ""}>Оглавление</a>
    <a href="personazhi.html"${active === "people" ? ' aria-current="page"' : ""}>Герои</a>
    <a href="o-knige.html"${active === "about" ? ' aria-current="page"' : ""}>О книге</a>
  </nav>
  <div class="tools">
    <button class="tool" data-action="bookmark" title="Закладка на этом месте" aria-label="Добавить закладку">
      <svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 3h12v18l-6-4-6 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
    </button>
    <button class="tool" data-action="settings" title="Оформление" aria-label="Настройки оформления">Aa</button>
  </div>
  <div class="panel" id="settings" hidden>
    <div class="panel-row"><span>Тема</span>
      <div class="seg">
        <button data-theme-set="paper" class="sw sw-paper" title="Бумага">Бумага</button>
        <button data-theme-set="sepia" class="sw sw-sepia" title="Сепия">Сепия</button>
        <button data-theme-set="night" class="sw sw-night" title="Ночь">Ночь</button>
      </div>
    </div>
    <div class="panel-row"><span>Шрифт</span>
      <div class="seg"><button data-size="-1" aria-label="Меньше">A−</button><output id="fs-val">19</output><button data-size="1" aria-label="Больше">A+</button></div>
    </div>
    <div class="panel-row"><span>Колонка</span>
      <div class="seg">
        <button data-width-set="narrow">Узкая</button>
        <button data-width-set="normal">Средняя</button>
        <button data-width-set="wide">Широкая</button>
      </div>
    </div>
    <p class="panel-hint">Клавиши ← → листают главы. Настройки и закладки хранятся в браузере.</p>
  </div>
</header>`;

const footer = `
<footer class="site-foot">
  <p><b>«${BOOK}»</b> (The Hound of the Baskervilles): ${AUTHOR}, 1902. Многостраничное издание-путеводитель: пятнадцать глав в подробном пересказе с ключевыми сценами, словарь героев и мест, послесловие.</p>
  <p>Английский оригинал находится в общественном достоянии. Страницы издания содержат редакционный пересказ и собственные переводы коротких фрагментов, а не текст опубликованного русского перевода.</p>
  <p class="foot-nav"><a href="index.html">Оглавление</a> · <a href="${chapters[0].slug}.html">Начать чтение</a> · <a href="personazhi.html">Герои и места</a> · <a href="o-knige.html">О книге</a> · <a href="posleslovie.html">Послесловие</a></p>
</footer>
<button class="to-top" aria-label="Наверх" hidden>↑</button>
<div class="toast" role="status" aria-live="polite"></div>
<script src="book.js"></script>
</body>
</html>`;

// ---------- Главы ----------
chapters.forEach((c, i) => {
  const num = i + 1;
  const prev = chapters[i - 1];
  const next = chapters[i + 1];
  const prevHref = prev ? prev.slug + ".html" : "index.html";
  const nextHref = next ? next.slug + ".html" : "posleslovie.html";
  const html = `${headCommon(`Глава ${num}. ${c.title} | ${BOOK}`, c.lead, "")}
<body data-page="chapter" data-slug="${c.slug}" data-num="${num}" data-title="${esc(c.title)}" data-prev="${prevHref}" data-next="${nextHref}">
${header("")}
<main class="reader">
  <article class="chapter">
    <p class="kicker">Глава ${roman[i]} <span>·</span> ${num} из ${chapters.length} <span>·</span> ${partName[c.part]}</p>
    <h1>${esc(c.title)}</h1>
    <p class="lead">${esc(c.lead)}</p>
    <p class="meta">≈ ${minutes(c)} мин чтения</p>
    <div class="ornament">❦</div>
    <div class="text">
${c.body.map((p) => `      <p>${esc(p)}</p>`).join("\n")}
    </div>
    <figure class="scene">
      <figcaption>Ключевая сцена</figcaption>
      <blockquote>${esc(c.scene.text)}</blockquote>
      <p class="scene-note">${esc(c.scene.note)}</p>
    </figure>
    <div class="cards">
      <section class="card">
        <h2>Действующие лица</h2>
        <ul class="chips">
${c.people.map((p) => { const id = personId(p); return id ? `          <li><a href="personazhi.html#${id}">${esc(p)}</a></li>` : `          <li><span>${esc(p)}</span></li>`; }).join("\n")}
        </ul>
      </section>
      <section class="card">
        <h2>Пояснения</h2>
        <dl class="gloss">
${c.glossary.map(([t, d]) => `          <dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join("\n")}
        </dl>
      </section>
    </div>
  </article>
  <nav class="pager" aria-label="Навигация по главам">
    <a class="pg prev" href="${prevHref}"><small>← ${prev ? "Глава " + (num - 1) : "К оглавлению"}</small><span>${prev ? esc(prev.title) : "Оглавление"}</span></a>
    <a class="pg next" href="${nextHref}"><small>${next ? "Глава " + (num + 1) : "Дальше"} →</small><span>${next ? esc(next.title) : "Послесловие"}</span></a>
  </nav>
</main>
${footer}`;
  fs.writeFileSync(path.join(pub, c.slug + ".html"), html);
});

// ---------- Герои ----------
const groups = [...new Set(people.map((p) => p.group))];
const peopleHtml = `${headCommon(`Герои и места | ${BOOK}`, "Словарь персонажей и мест романа «Собака Баскервилей».", "")}
<body data-page="people">
${header("people")}
<main class="reader">
  <article class="chapter">
    <p class="kicker">Справочник</p>
    <h1>Герои и места</h1>
    <p class="lead">Все, кто появляется на страницах романа, и все места, где разворачивается действие, от Бейкер-стрит до сердца Гримпенской трясины. Ссылки «Действующие лица» в главах ведут сюда.</p>
    <p class="meta">Осторожно: описания героев раскрывают развязку. Если читаете впервые, загляните сюда после главы XV.</p>
    <div class="filter"><input type="search" id="filter" placeholder="Найти героя или место…" aria-label="Поиск по словарю"></div>
${groups.map((g) => `    <section class="dict">
      <h2>${g}</h2>
${people.map((p, i) => p.group === g ? `      <div class="entry" id="p${i + 1}"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><p class="appears">${appears(p.name)}</p></div>` : "").filter(Boolean).join("\n")}
    </section>`).join("\n")}
    <section class="dict">
      <h2>Места</h2>
${places.map((p, i) => `      <div class="entry" id="m${i + 1}"><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p></div>`).join("\n")}
    </section>
  </article>
</main>
${footer}`;
function appears(name) {
  const list = chapters.map((c, i) => ({ c, i })).filter(({ c }) => c.people.some((p) => personId(p) === "p" + (people.findIndex((x) => x.name === name) + 1)));
  if (!list.length) return "";
  return "Главы: " + list.map(({ c, i }) => `<a href="${c.slug}.html" title="${esc(c.title)}">${i + 1}</a>`).join(", ");
}
fs.writeFileSync(path.join(pub, "personazhi.html"), peopleHtml);

// ---------- О книге и послесловие ----------
const simplePage = (file, title, kicker, lead, sections, active) => {
  const html = `${headCommon(`${title} | ${BOOK}`, lead, "")}
<body data-page="${file.replace(".html", "")}">
${header(active)}
<main class="reader">
  <article class="chapter">
    <p class="kicker">${kicker}</p>
    <h1>${title}</h1>
    <p class="lead">${lead}</p>
    <div class="ornament">❦</div>
    <div class="text">
${sections.map(([h, ps]) => `      <h2>${h}</h2>\n${ps.map((p) => `      <p>${p}</p>`).join("\n")}`).join("\n")}
    </div>
  </article>
  <nav class="pager">
    <a class="pg prev" href="index.html"><small>←</small><span>Оглавление</span></a>
    <a class="pg next" href="${chapters[0].slug}.html"><small>Начать →</small><span>${chapters[0].title}</span></a>
  </nav>
</main>
${footer}`;
  fs.writeFileSync(path.join(pub, file), html);
};

simplePage("o-knige.html", "О книге", "История текста",
  "Третья и самая знаменитая повесть о Шерлоке Холмсе: как она появилась, где и когда происходит её действие и почему её часто называют лучшим детективом всех времён.",
  [
    ["Возвращение после «смерти»", [
      "В 1893 году Конан Дойл, уставший от своего героя, сбросил Холмса в Рейхенбахский водопад в рассказе «Последнее дело Холмса». Читатели носили траур и писали автору гневные письма. Восемь лет он держался. «Собака Баскервилей» вернула Холмса, но формально не воскресила его: действие отнесено к прошлому, к 1889 году, до роковой схватки с Мориарти.",
      "Холмс по-настоящему «вернётся к жизни» только в 1903 году, в рассказе «Пустой дом»."
    ]],
    ["Дартмур и легенды", [
      "Замысел подсказал журналист Бертрам Флетчер Робинсон, друг Дойла, уроженец Девоншира. Весной 1901 года он рассказал писателю местные легенды о призрачных чёрных псах. Друзья вместе побывали на Дартмуре, видели древние каменные хижины, торфяные трясины и Принстаунскую тюрьму. Все они вошли в роман.",
      "Одним из прототипов Хьюго считают Ричарда Кейбелла, сквайра XVII века из Бакфастли: по преданию, после его смерти у гробницы выли призрачные собаки. Фамилию «Баскервиль» Дойл, по распространённой версии, позаимствовал у кучера Робинсона, Гарри Баскервиля."
    ]],
    ["Публикация", [
      "Роман печатался частями в лондонском журнале «Стрэнд» с августа 1901 по апрель 1902 года. Тираж журнала заметно вырос: за новыми выпусками выстраивались очереди. Отдельной книгой роман вышел в 1902 году в издательстве Джорджа Ньюнса.",
      "В России повесть стали переводить почти сразу, уже в 1900-е годы. Самый известный русский перевод сделала Наталья Волжина в середине XX века."
    ]],
    ["Устройство романа", [
      "Композиция необычна для холмсианы: больше трети книги Холмс отсутствует, и читатель видит события глазами Ватсона, сначала в письмах-отчётах (главы 8–9), затем в дневнике (глава 10). Это сочетание детектива с готическим романом: древнее проклятие, мрачный замок, туман и болото, но всё сверхъестественное в конце получает рациональное объяснение.",
      "Деление на главы в этом издании соответствует оригиналу: 15 глав. Названия даны в нашем переводе, а текст каждой страницы — это подробный пересказ, а не перевод."
    ]]
  ], "about");

simplePage("posleslovie.html", "Послесловие", "Судьба романа",
  "После 1902 года собака Баскервилей стала частью мировой культуры: десятки экранизаций, пародии, радиопостановки и вечные споры о том, какой породы был пёс.",
  [
    ["На экране", [
      "«Собаку Баскервилей» экранизировали больше двадцати раз, начиная с немого кино 1914 года. Классикой стали фильм 1939 года с Бэзилом Рэтбоуном и цветная версия студии Hammer 1959 года с Питером Кушингом.",
      "Для русского читателя главная экранизация — двухсерийный фильм Игоря Масленникова 1981 года: Василий Ливанов (Холмс), Виталий Соломин (Ватсон), Никита Михалков (сэр Генри), Олег Янковский (Стэплтон), Алла Демидова (Лора Лайонс) и незабываемый Бэрримор Александра Адабашьяна с его «Овсянка, сэр!» (этой реплики нет в книге). В 2012 году сюжет переосмыслили в сериале «Шерлок» в эпизоде «Собаки Баскервиля»."
    ]],
    ["Загадки для холмсианцев", [
      "Поклонники Холмса давно спорят о хронологии романа, о породе собаки (в тексте сказано: помесь ищейки и мастифа) и о том, как Стэплтон собирался получить наследство. Сам Холмс в последней главе признаёт, что может только предполагать.",
      "Не меньше споров вызывает география: Гримпен, Баскервиль-холл и Меррипит-хаус вымышлены, но исследователи многократно пытались найти их прототипы на карте Дартмура. Ведь Холмс в третьей главе изучает настоящую карту Стэнфорда."
    ]],
    ["Почему её читают до сих пор", [
      "Роман держит в напряжении, хотя разгадка давно всем известна. Его сила в атмосфере: туман над трясиной, далёкий вой, свеча в окне, силуэт на скале под луной. Дойл показал, что детектив может быть одновременно страшной сказкой и торжеством разума над суеверием.",
      "<a href=\"index.html\">Вернуться к оглавлению</a> или <a href=\"" + chapters[0].slug + ".html\">перечитать с первой главы</a>."
    ]]
  ], "");

// ---------- Оглавление (index.html в корне) ----------
const tocItem = (c, i) => `        <li data-slug="${c.slug}"><a href="${c.slug}.html">
          <span class="toc-num">${roman[i]}</span>
          <span class="toc-body"><span class="toc-title">${esc(c.title)}</span><span class="toc-lead">${esc(c.lead)}</span><span class="toc-meta">глава ${i + 1} · ≈ ${minutes(c)} мин<span class="toc-state"></span></span></span>
        </a></li>`;
const section = (title, from, to) => `    <section class="toc-group">
      <h3>${title}</h3>
      <ol>
${chapters.slice(from, to).map((c, k) => tocItem(c, from + k)).join("\n")}
      </ol>
    </section>`;

const svg = `<svg class="hero-art" viewBox="0 0 400 280" role="img" aria-label="Болота в лунном свете, замок и силуэт собаки">
  <defs>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--moon)" stop-opacity=".55"/><stop offset="1" stop-color="var(--moon)" stop-opacity="0"/></radialGradient>
    <linearGradient id="fog" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--fog)" stop-opacity="0"/><stop offset=".5" stop-color="var(--fog)" stop-opacity=".7"/><stop offset="1" stop-color="var(--fog)" stop-opacity="0"/></linearGradient>
  </defs>
  <circle cx="300" cy="70" r="70" fill="url(#moonGlow)"/>
  <circle cx="300" cy="70" r="28" fill="var(--moon)"/>
  <path d="M0 170 L60 140 L95 152 L140 118 L170 130 L210 110 L250 138 L300 126 L350 150 L400 140 V280 H0Z" fill="var(--hill2)"/>
  <g fill="var(--ink-art)">
    <rect x="58" y="120" width="16" height="44"/><path d="M56 120 l10 -14 l10 14z"/>
    <rect x="96" y="114" width="16" height="50"/><path d="M94 114 l10 -16 l10 16z"/>
    <rect x="72" y="134" width="26" height="30"/>
    <rect x="80" y="144" width="4" height="7" fill="var(--window)"/>
    <circle cx="40" cy="150" r="16"/><circle cx="128" cy="148" r="14"/><circle cx="142" cy="156" r="12"/>
  </g>
  <path d="M0 200 C80 180 160 196 230 186 C300 176 350 190 400 184 V280 H0Z" fill="var(--hill1)"/>
  <rect x="0" y="170" width="400" height="60" fill="url(#fog)"/>
  <g fill="var(--ink-art)" transform="translate(220 196)">
    <path d="M0 26 C4 12 14 6 30 6 L62 4 C70 -6 76 -12 82 -10 L86 -16 L90 -8 C96 -6 100 -2 98 4 L88 8 C84 14 80 18 76 22 L80 40 L74 40 L70 26 L40 28 L34 42 L28 42 L28 28 C20 30 14 34 10 40 L4 40 L8 30 C4 30 0 30 0 26Z"/>
  </g>
  <circle cx="314" cy="190" r="1.8" fill="var(--eye)"/>
  <path d="M0 236 C100 226 300 228 400 236 V280 H0Z" fill="var(--hill0)"/>
</svg>`;

const indexHtml = `${headCommon(`${BOOK}: ${AUTHOR}. Книга по главам`, "Многостраничное издание «Собаки Баскервилей» Артура Конан Дойла: 15 глав в подробном пересказе, ключевые сцены, герои и места, закладки и темы для чтения.", "/")}
<body data-page="toc">
${header("toc").replace(/href="index.html"/g, 'href="./"')}
<main class="home">
  <section class="hero">
    <div class="hero-text">
      <p class="kicker">${AUTHOR} · 1902</p>
      <h1>${BOOK}</h1>
      <p class="hero-lead">Многостраничное издание самой знаменитой повести о Шерлоке Холмсе. Пятнадцать глав, от забытой трости на Бейкер-стрит до огненной пасти в тумане над Гримпенской трясиной. На каждой странице подробный пересказ, ключевая сцена, действующие лица и пояснения. Есть словарь героев и мест, полоса прогресса, закладки и три темы оформления.</p>
      <blockquote class="epigraph">«…советую потомкам не выходить на болота в ночные часы, когда силы зла властвуют безраздельно».<cite>Из рукописи 1742 года, глава II</cite></blockquote>
      <div class="hero-actions">
        <a class="btn primary" id="start-btn" href="${chapters[0].slug}.html">Начать чтение</a>
        <a class="btn" href="personazhi.html">Герои и места</a>
      </div>
    </div>
    ${svg}
  </section>

  <section class="resume" id="resume" hidden>
    <div><small>Вы остановились на</small><b id="resume-title"></b><div class="bar"><span id="resume-bar"></span></div></div>
    <a class="btn primary" id="resume-link" href="#">Продолжить</a>
  </section>

  <section class="overall" aria-label="Общий прогресс">
    <span id="overall-text">Прочитано 0 из ${chapters.length} глав</span>
    <div class="bar"><span id="overall-bar"></span></div>
  </section>

  <section class="bookmarks" id="bookmarks" hidden>
    <h2>Закладки</h2>
    <ul id="bm-list"></ul>
  </section>

  <section class="toc" id="toc">
    <h2>Оглавление</h2>
${section("Часть первая. Лондон: трость, рукопись и бородач в кэбе", 0, 5)}
${section("Часть вторая. Дартмур: письма, дневник и туман", 5, 14)}
${section("Эпилог. Снова Бейкер-стрит", 14, 15)}
    <section class="toc-group">
      <h3>Приложения</h3>
      <ol class="toc-plain">
        <li><a href="personazhi.html"><span class="toc-num">✦</span><span class="toc-body"><span class="toc-title">Герои и места</span><span class="toc-lead">Словарь персонажей с указанием глав и карта мест действия: от Бейкер-стрит до Меррипит-хауса.</span></span></a></li>
        <li><a href="o-knige.html"><span class="toc-num">✦</span><span class="toc-body"><span class="toc-title">О книге</span><span class="toc-lead">Возвращение Холмса, легенды Дартмура, Флетчер Робинсон и публикация в «Стрэнде».</span></span></a></li>
        <li><a href="posleslovie.html"><span class="toc-num">✦</span><span class="toc-body"><span class="toc-title">Послесловие</span><span class="toc-lead">Экранизации от Рэтбоуна до Масленникова, загадки для холмсианцев и секрет долговечности.</span></span></a></li>
      </ol>
    </section>
    <p class="toc-note">Деление на главы соответствует оригиналу (15 глав). Каждая страница содержит подробный пересказ главы, ключевую сцену в нашем переводе с английского, список действующих лиц и пояснения.</p>
  </section>
</main>
${footer.replace('src="book.js"', 'src="/book.js"')}`;
fs.writeFileSync(path.join(root, "index.html"), indexHtml);
console.log("Готово:", chapters.length, "глав");
