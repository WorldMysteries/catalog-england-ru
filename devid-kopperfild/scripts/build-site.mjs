/**
 * Генератор статического многостраничного издания «Дэвид Копперфилд».
 * Собирает .html-страницы из данных в site-data/*.json и общих стилей/скриптов.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const PUBLIC = path.join(root, "public");
const DATA = path.join(root, "site-data");

const readJSON = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));

const meta = readJSON("meta.json");
const part1 = [...readJSON("part1a.json"), ...readJSON("part1b.json")];
const part2 = [...readJSON("part2a.json"), ...readJSON("part2b.json")];
const extra = readJSON("extra.json");
const prefaces = readJSON("prefaces.json");

const CSS = fs.readFileSync(path.join(PUBLIC, "assets", "style.css"), "utf8");
const JS = fs.readFileSync(path.join(PUBLIC, "assets", "app.js"), "utf8");

/* ------------------------------------------------------------------ */
/*  Утилиты                                                            */
/* ------------------------------------------------------------------ */
const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const escAttr = (s = "") => esc(s).replace(/'/g, "&#39;");

function markNotes(text) {
  return esc(text).replace(/\{\{(\d+)\}\}/g, (_, n) =>
    `<sup class="ref"><a href="#note-${n}" id="ref-${n}">${n}</a></sup>`
  );
}

function paragraphs(list, { dropcap = false } = {}) {
  return list
    .map((p, i) => `<p${dropcap && i === 0 ? ' class="lead"' : ""}>${markNotes(p)}</p>`)
    .join("\n        ");
}

/* Привязка примечаний к тексту: ищем в абзацах характерное слово примечания */
const STOP_WORDS = new Set([
  "история", "страница", "человека", "человек", "который", "которое", "которые", "романа", "издания",
  "диккенс", "диккенса", "написан", "написано", "написал", "читатель", "читателю", "сюжет", "сцены",
  "сюжета", "истории", "вместо", "персонаж", "герой", "глава", "главы", "письмо", "письма", "роман"
]);

function attachMarkers(ch) {
  const body = (ch.body || []).slice();
  const notes = (ch.notes || []).slice();
  if (!notes.length) return { body, notes };

  notes.forEach((note) => {
    const words = String(note.text)
      .replace(/[^\p{L}\p{N}\s-]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length > 6 && !STOP_WORDS.has(w.toLowerCase()))
      .sort((a, b) => b.length - a.length);
    let idx = -1;
    for (const w of words) {
      const needle = w.toLowerCase().slice(0, Math.max(5, Math.floor(w.length * 0.75)));
      idx = body.findIndex((p) => p.toLowerCase().includes(needle));
      if (idx > -1) break;
    }
    if (idx === -1) idx = 0;
    body[idx] = body[idx].replace(/\s*$/, ` {{${note.n}}}`);
  });

  return { body, notes };
}

const ornament = `
      <svg class="ornament" width="190" height="22" viewBox="0 0 190 22" aria-hidden="true">
        <path d="M2 11h58M130 11h58" stroke-width="1"/>
        <path d="M66 11c8-8 14-8 22 0-8 8-14 8-22 0z" stroke-width="1"/>
        <path d="M102 11c8-8 14-8 22 0-8 8-14 8-22 0z" stroke-width="1"/>
        <circle cx="95" cy="11" r="2.6" stroke-width="1"/>
        <path d="M0 11h6M184 11h6" stroke-width="1"/>
      </svg>`;

/* ------------------------------------------------------------------ */
/*  Навигация по страницам                                             */
/* ------------------------------------------------------------------ */
const PREF = prefaces.map((p) => ({ id: p.id, file: p.file, title: p.title, sub: p.sub }));

const SERVICE = [
  { id: "contents", file: "contents.html", title: "Оглавление", sub: "Полный список страниц издания" },
  { id: "heroes", file: "heroes.html", title: "Герои и места", sub: "Действующие лица и топонимика" },
  { id: "quotes", file: "quotes.html", title: "Цитаты", sub: "Строки, которые помнят" },
  { id: "about", file: "about.html", title: "О книге", sub: "История создания и устройство издания" }
];

const ALL = [
  ...part1.map((c) => ({ ...c, group: "I" })),
  ...part2.map((c) => ({ ...c, group: "II" }))
];

const fileOf = (id) => `${id}.html`;

const READING = [
  { id: "poslanie", title: "Послание к читателю", file: "poslanie.html" },
  ...part1.map((c) => ({ id: c.id, title: c.title, file: fileOf(c.id) })),
  { id: "predislovie", title: "Предисловие ко второй части", file: "predislovie-vtoroj-chasti.html" },
  ...part2.map((c) => ({ id: c.id, title: c.title, file: fileOf(c.id) }))
];

function neighbours(id) {
  const idx = READING.findIndex((c) => c.id === id);
  return {
    prev: idx > 0 ? READING[idx - 1] : null,
    next: idx > -1 && idx < READING.length - 1 ? READING[idx + 1] : null
  };
}

function tocSidebar(activeId) {
  const item = (c) => {
    const cur = c.id === activeId ? ' aria-current="page"' : "";
    return `<li><a href="${fileOf(c.id)}"${cur}><span>${esc(c.title)}<span class="sub">${esc(c.sub)}</span></span></a></li>`;
  };
  const service = SERVICE.map(
    (s) =>
      `<li><a href="${s.file}"${s.id === activeId ? ' aria-current="page"' : ""}><span>${esc(s.title)}<span class="sub">${esc(s.sub)}</span></span></a></li>`
  ).join("\n          ");

  const prefItems = PREF.map(
    (s) =>
      `<li><a href="${s.file}"${s.id === activeId ? ' aria-current="page"' : ""}><span>${esc(s.title)}<span class="sub">${esc(s.sub)}</span></span></a></li>`
  ).join("\n          ");

  return `
      <nav class="sidebar__group">
        <h4>Начало</h4>
        <ol>
          <li><a href="index.html"${activeId === "index" ? ' aria-current="page"' : ""}><span>Обложка<span class="sub">О издании и первых страницах</span></span></a></li>
        </ol>
      </nav>
      <nav class="sidebar__group">
        <h4>Предисловия</h4>
        <ol>
          ${prefItems}
        </ol>
      </nav>
      <nav class="sidebar__group">
        <h4>Часть первая</h4>
        <ol>
          ${part1.map(item).join("\n          ")}
        </ol>
      </nav>
      <nav class="sidebar__group">
        <h4>Часть вторая</h4>
        <ol>
          ${part2.map(item).join("\n          ")}
        </ol>
      </nav>
      <nav class="sidebar__group">
        <h4>Справочно</h4>
        <ol>
          ${service}
        </ol>
      </nav>`;
}

function jumpSelect(activeId) {
  const opt = (c) =>
    `<option value="${fileOf(c.id)}"${c.id === activeId ? " selected" : ""}>${esc(c.num ? c.num + ". " : "")}${esc(c.title)}</option>`;
  return `<select class="jump" id="jump" aria-label="Перейти к странице">
          <option value="">Перейти к главе…</option>
          <optgroup label="Предисловия">${PREF.map((s) => `<option value="${s.file}"${s.id === activeId ? " selected" : ""}>${esc(s.title)}</option>`).join("")}</optgroup>
          <optgroup label="Часть первая">${part1.map(opt).join("")}</optgroup>
          <optgroup label="Часть вторая">${part2.map(opt).join("")}</optgroup>
          <optgroup label="Справочно">
            <option value="contents.html">Оглавление</option>
            <option value="heroes.html">Герои и места</option>
            <option value="quotes.html">Цитаты</option>
            <option value="about.html">О книге</option>
          </optgroup>
        </select>`;
}

/* ------------------------------------------------------------------ */
/*  Каркас страницы                                                    */
/* ------------------------------------------------------------------ */
const SEARCH_INDEX = [
  ...PREF.map((p) => ({ t: p.title, s: p.sub, u: p.file, g: "Предисловие", k: "предисловие послание читателю" })),
  ...part1.map((c) => ({ t: c.title, s: c.sub, u: fileOf(c.id), g: "Глава " + c.num, k: (c.tag || "") + " глава " + c.num })),
  ...part2.map((c) => ({ t: c.title, s: c.sub, u: fileOf(c.id), g: "Письмо " + c.num, k: (c.tag || "") + " письмо " + c.num })),
  ...SERVICE.map((s) => ({ t: s.title, s: s.sub, u: s.file, g: "Справочно", k: "справочно " + s.title.toLowerCase() }))
];

function shell({
  title,
  description,
  activeId = "",
  bodyHtml,
  wide = false,
  inlineAssets = false,
  assetBase = "assets"
}) {
  const head = inlineAssets
    ? `<style>\n${CSS}\n</style>`
    : `<link rel="stylesheet" href="${assetBase}/style.css">`;
  const script = inlineAssets
    ? `<script>window.DC_INDEX = ${JSON.stringify(SEARCH_INDEX)};</script>\n  <script>\n${JS}\n</script>`
    : `<script src="${assetBase}/search-index.js"></script>\n  <script src="${assetBase}/app.js" defer></script>`;

  return `<!doctype html>
<html lang="ru" data-theme="paper">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${escAttr(description)}">
  <meta property="og:title" content="${escAttr(title)}">
  <meta property="og:description" content="${escAttr(description)}">
  <meta property="og:type" content="book">
  <link rel="icon" href="${assetBase}/favicon.svg" type="image/svg+xml">
  ${head}
</head>
<body${wide ? ' class="page-wide"' : ""}>
  <a class="skip-link" href="#content">Перейти к тексту</a>

  <header class="topbar">
    <div class="topbar__row">
      <button class="btn btn--icon menu-btn" id="menu-toggle" aria-label="Открыть оглавление" aria-expanded="false">☰</button>
      <a class="topbar__brand" href="index.html">
        <b>Дэвид Копперфилд</b>
        <span>Чарльз Диккенс</span>
        <i>1849—1850</i>
      </a>
      <div class="topbar__spacer"></div>
      <div class="tools">
        <div class="search" id="search-box">
          <input class="search__input" id="search" type="search" placeholder="Поиск по книге" aria-label="Поиск по книге" autocomplete="off">
          <div class="search__results" id="search-results"></div>
        </div>
        ${jumpSelect(activeId)}
        <button class="btn" id="line-toggle" title="Межстрочный интервал">¶</button>
        <button class="btn btn--icon" id="font-down" title="Уменьшить кегль">A−</button>
        <button class="btn btn--icon" id="font-up" title="Увеличить кегль">A+</button>
        <button class="btn" id="theme-toggle" title="Тема оформления">Бумага</button>
        <button class="btn btn--icon" id="bm-toggle" aria-pressed="false" title="Добавить в закладки">☆</button>
      </div>
    </div>
    <div class="progress"><div class="progress__bar" id="progress-bar"></div></div>
  </header>

  <div class="layout">
    <aside class="sidebar" id="sidebar">
      <p class="sidebar__title">Оглавление издания</p>
      ${tocSidebar(activeId)}
    </aside>

    <main class="content" id="content">
${bodyHtml}
    </main>
  </div>

  <div class="scrim" id="scrim"></div>

  <aside class="panel" id="panel" aria-label="Закладки">
    <div class="panel__head">
      <h3>Закладки</h3>
      <button class="btn" id="panel-close">Закрыть</button>
    </div>
    <div class="panel__body">
      <ul class="bm-list" id="bm-list"></ul>
    </div>
  </aside>

  <button class="to-top" id="to-top" aria-label="Наверх">↑</button>

  <footer class="foot">
    <div class="foot__inner">
      <p>Чарльз Диккенс. «Дэвид Копперфилд». Полное издание для чтения: ${ALL.length} страниц текста, справочные разделы и оглавление.</p>
      <nav>
        <a href="index.html">Обложка</a>
        <a href="contents.html">Оглавление</a>
        <a href="heroes.html">Герои и места</a>
        <a href="quotes.html">Цитаты</a>
        <a href="about.html">О книге</a>
      </nav>
    </div>
  </footer>

  ${script}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/*  Страница главы / письма                                           */
/* ------------------------------------------------------------------ */
function chapterPage(ch) {
  const { prev, next } = neighbours(ch.id);
  const kindWord = ch.group === "II" ? "Письмо" : "Глава";
  const body = [];

  const words = (ch.body || []).join(" ").split(/\s+/).length;
  const minutes = Math.max(2, Math.round(words / 150));
  const pageNo = ALL.findIndex((c) => c.id === ch.id) + 1;
  const marked = attachMarkers(ch);

  body.push(`      <header class="page-head">
        <p class="kicker">${kindWord} ${esc(ch.num)} · ${esc(ch.part)}</p>
        <h1>${esc(ch.title)}</h1>
        <p class="lede">${esc(ch.sub)}</p>
        <p class="page-meta">Страница ${pageNo} из ${ALL.length} · около ${minutes} мин чтения · ${words} слов</p>
        ${ornament}
      </header>`);

  if (ch.lead) {
    body.push(`      <blockquote class="epigraph">
        <p>${markNotes(ch.lead)}</p>
        ${ch.leadSource ? `<cite>${esc(ch.leadSource)}</cite>` : ""}
      </blockquote>`);
  }

  body.push(`      <div class="prose">
${paragraphs(marked.body, { dropcap: true })}
      </div>`);

  if (ch.scene) {
    body.push(`      <section class="card card--scene">
        <h3>${esc(ch.scene.title)}</h3>
        <p>${markNotes(ch.scene.text)}</p>
      </section>`);
  }

  if (ch.quote) {
    body.push(`      <blockquote class="pullquote">
        <p>${markNotes(ch.quote.text)}</p>
        <cite>${esc(ch.quote.src)}</cite>
      </blockquote>`);
  }

  if (ch.cast && ch.cast.length) {
    body.push(`      <section class="card">
        <h3>Действующие лица</h3>
        <ul class="cast">
${ch.cast.map((c) => `          <li><b>${esc(c.name)}</b><span>${markNotes(c.role)}</span></li>`).join("\n")}
        </ul>
      </section>`);
  }

  if (ch.notes && ch.notes.length) {
    body.push(`      <section class="notes">
        <h3>Примечания</h3>
        <ol>
${ch.notes.map((n) => `          <li id="note-${n.n}">${markNotes(n.text)} <a class="backref" href="#ref-${n.n}" title="Вернуться к тексту">↩</a></li>`).join("\n")}
        </ol>
      </section>`);
  }

  const pager = [];
  pager.push(`      <nav class="pager">`);
  pager.push(
    prev
      ? `        <a class="prev pager-prev" href="${prev.file}"><small>← Назад</small><b>${esc(prev.title)}</b></a>`
      : `        <a class="prev pager-prev" href="contents.html"><small>← Назад</small><b>Оглавление</b></a>`
  );
  pager.push(
    next
      ? `        <a class="next pager-next" href="${next.file}"><small>Вперёд →</small><b>${esc(next.title)}</b></a>`
      : `        <a class="next pager-next" href="quotes.html"><small>Вперёд →</small><b>Цитаты</b></a>`
  );
  pager.push(`      </nav>`);
  body.push(pager.join("\n"));

  const title = `${ch.title} — ${ch.group === "II" ? "Письмо" : "Глава"} ${ch.num} · Чарльз Диккенс «Дэвид Копперфилд»`;
  const description = ch.sub;

  return shell({
    title,
    description,
    activeId: ch.id,
    bodyHtml: body.join("\n")
  });
}

/* ------------------------------------------------------------------ */
/*  Обложка (главная)                                                  */
/* ------------------------------------------------------------------ */
function landingPage(assetBase = "assets", inlineAssets = false) {
  const preview = [...part1.slice(0, 8), ...part2.slice(0, 2)];
  const tocItems = preview
    .map(
      (c) => `        <a href="${fileOf(c.id)}">
          <span class="n">${esc(c.group === "II" ? "П" + c.num : c.num)}</span>
          <span><b>${esc(c.title)}</b><span>${esc(c.sub)}</span><em>${esc(c.tag || "")}</em></span>
        </a>`
    )
    .join("\n");

  const features = extra.features
    .map(
      (f) => `        <div class="feature">
          <h4>${esc(f.title)}</h4>
          <p>${esc(f.text)}</p>
        </div>`
    )
    .join("\n");

  const body = `
      <section class="hero">
        <div class="hero__inner">
          <div>
            <p class="hero__eyebrow">Многостраничное издание</p>
            <h1>Дэвид&nbsp;Копперфилд</h1>
            <p class="author">Чарльз Диккенс, 1849—1850</p>
            <div class="hero__desc">
              <p>${esc(meta.lead)}</p>
            </div>
            <ul class="hero__meta">
${meta.chips.map((c) => `              <li>${esc(c)}</li>`).join("\n")}
            </ul>
            <div class="cta-row">
              <a class="cta" href="ch01.html">Читать с первой главы →</a>
              <a class="cta cta--ghost" href="poslanie.html">Послание к читателю</a>
              <a class="cta cta--ghost" href="contents.html">Оглавление</a>
            </div>
          </div>
          <figure class="hero__cover">
            <img src="${assetBase === "/assets" ? "/images" : "images"}/cover.jpg" alt="Гравюра: мальчик читает письмо при свече" width="920" height="1200">
            <figcaption>Издание в двух частях: 23 главы и 23 письма</figcaption>
          </figure>
        </div>
      </section>

      <section class="section">
        <div class="section__head">
          <p class="kicker">Начало чтения</p>
          <h2>Первые страницы</h2>
          <p>Двадцать три главы первой части и двадцать три письма второй — каждая на отдельной странице.</p>
        </div>
        <div class="toc-grid">
${tocItems}
        </div>
        <p style="text-align:center;margin-top:1.6rem">
          <a class="cta cta--ghost" href="contents.html">Все ${ALL.length} страниц</a>
        </p>
      </section>

      <section class="section">
        <figure class="figure">
          <img src="${assetBase === "/assets" ? "/images" : "images"}/hero.jpg" alt="Английская деревенская улица эпохи Диккенса" width="1400" height="700">
          <figcaption>Англия 1840-х: лондонские дворы, приморские городки и туманные шоссе, по которым едет герой.</figcaption>
        </figure>
      </section>

      <section class="section">
        <div class="section__head">
          <p class="kicker">Устройство издания</p>
          <h2>Сделано для чтения</h2>
          <p>Настройки сохраняются в браузере, интернет не нужен.</p>
        </div>
        <div class="feature-grid">
${features}
        </div>
      </section>

      <section class="section">
        <div class="section__head">
          <p class="kicker">Справочные разделы</p>
          <h2>Что ещё внутри</h2>
        </div>
        <div class="feature-grid">
${[...PREF, ...SERVICE].map(
  (s) => `          <div class="feature">
            <h4><a href="${s.file}" style="text-decoration:none">${esc(s.title)}</a></h4>
            <p>${esc(s.sub)}</p>
          </div>`
).join("\n")}
        </div>
      </section>
`;

  return shell({
    title: "Дэвид Копперфилд — Чарльз Диккенс — книга для чтения",
    description: meta.description,
    activeId: "index",
    bodyHtml: body,
    assetBase,
    inlineAssets,
    wide: true
  });
}

/* ------------------------------------------------------------------ */
/*  Оглавление                                                         */
/* ------------------------------------------------------------------ */
function contentsPage() {
  const rows = (list, group) =>
    list
      .map(
        (c) => `          <tr>
            <td>${esc(group === "II" ? "Письмо " + c.num : c.num)}</td>
            <td><a href="${fileOf(c.id)}" style="text-decoration:none;color:inherit">${esc(c.title)}</a><br>
              <span style="color:var(--ink-faint);font-size:.84rem">${esc(c.sub)}</span></td>
            <td style="white-space:nowrap;color:var(--ink-faint)">${esc(c.tag || "")}</td>
          </tr>`
      )
      .join("\n");

  const body = `
      <header class="page-head">
        <p class="kicker">Оглавление</p>
        <h1>Содержание издания</h1>
        <p class="lede">${ALL.length} страниц текста: часть первая — двадцать три главы, часть вторая — двадцать три письма. Нажмите на любую строку, чтобы открыть страницу.</p>
        ${ornament}
      </header>

      <section class="card">
        <h3>Предисловия</h3>
        <table class="table">
          <tbody>
${PREF.map(
  (s) => `            <tr>
              <td>${esc(s.title)}</td>
              <td><a href="${s.file}" style="text-decoration:none;color:inherit">${esc(s.sub)}</a></td>
              <td style="color:var(--ink-faint)">предисловие</td>
            </tr>`
).join("\n")}
          </tbody>
        </table>
      </section>

      <section class="card">
        <h3>Часть первая</h3>
        <table class="table">
          <thead><tr><th>Глава</th><th>Название и содержание</th><th>Темы</th></tr></thead>
          <tbody>
${rows(part1, "I")}
          </tbody>
        </table>
      </section>

      <section class="card">
        <h3>Часть вторая</h3>
        <table class="table">
          <thead><tr><th>Письмо</th><th>Название и содержание</th><th>Темы</th></tr></thead>
          <tbody>
${rows(part2, "II")}
          </tbody>
        </table>
      </section>

      <section class="card">
        <h3>Справочные разделы</h3>
        <table class="table">
          <tbody>
${SERVICE.map(
  (s) => `            <tr>
              <td>${esc(s.title)}</td>
              <td><a href="${s.file}" style="text-decoration:none;color:inherit">${esc(s.sub)}</a></td>
              <td style="color:var(--ink-faint)">справочно</td>
            </tr>`
).join("\n")}
          </tbody>
        </table>
      </section>
`;

  return shell({
    title: "Оглавление — Чарльз Диккенс «Дэвид Копперфилд»",
    description: "Полное оглавление многостраничного издания «Дэвида Копперфилда»: 23 главы, 23 письма и справочные разделы.",
    activeId: "contents",
    bodyHtml: body
  });
}

/* ------------------------------------------------------------------ */
/*  Герои и места                                                      */
/* ------------------------------------------------------------------ */
function heroesPage() {
  const castRows = extra.cast
    .map(
      (c) => `          <tr>
            <td>${esc(c.name)}</td>
            <td>${esc(c.role)}</td>
            <td>${esc(c.appear || "")}</td>
          </tr>`
    )
    .join("\n");

  const places = extra.places
    .map(
      (p) => `        <div class="feature">
          <h4>${esc(p.name)}</h4>
          <p>${esc(p.text)}</p>
        </div>`
    )
    .join("\n");

  const body = `
      <header class="page-head">
        <p class="kicker">Справочно</p>
        <h1>Герои и места</h1>
        <p class="lede">Кто действует в романе и где разворачиваются события: от деревенского Блендерстоуна до портов Салгейма и Портрии.</p>
        ${ornament}
      </header>

      <section class="card">
        <h3>Действующие лица</h3>
        <table class="table">
          <thead><tr><th>Имя</th><th>Кто это</th><th>Где появляется</th></tr></thead>
          <tbody>
${castRows}
          </tbody>
        </table>
      </section>

      <section class="card">
        <h3>Места</h3>
        <div class="feature-grid">
${places}
        </div>
      </section>
`;

  return shell({
    title: "Герои и места — Чарльз Диккенс «Дэвид Копперфилд»",
    description: "Словарь героев и топонимики романа Чарльза Диккенса «Дэвид Копперфилд».",
    activeId: "heroes",
    bodyHtml: body
  });
}

/* ------------------------------------------------------------------ */
/*  Цитаты                                                             */
/* ------------------------------------------------------------------ */
function quotesPage() {
  const cards = extra.quotes
    .map(
      (q) => `        <div class="quote-card">
          <p>«${esc(q.text)}»</p>
          <cite>${esc(q.src)}</cite>
        </div>`
    )
    .join("\n");

  const body = `
      <header class="page-head">
        <p class="kicker">Справочно</p>
        <h1>Цитаты</h1>
        <p class="lede">Строки, которые чаще всего помнят после «Дэвида Копперфилда» — и те, что появляются в самые напряжённые минуты романа.</p>
        ${ornament}
      </header>

      <section class="card">
        <div class="quotes">
${cards}
        </div>
      </section>

      <section class="card">
        <h3>Как читать этот том</h3>
        <p style="margin-bottom:.6rem">Часть первая идёт от детства к самостоятельности: Дэвид узнаёт, что значит быть брошенным, попадает в мир торговли и лондонских долгов, теряет первую любовь и находит верность. Часть вторая — письма, написанные уже взрослым человеком, который оглядывается назад и объясняет, как всё сложилось.</p>
        <p style="margin-bottom:0">Начните с <a href="ch01.html" style="color:var(--accent)">первой главы</a> или загляните в <a href="heroes.html" style="color:var(--accent)">словарь героев</a>, если забудете, кто такой мистер Мердстоун.</p>
      </section>
`;

  return shell({
    title: "Цитаты — Чарльз Диккенс «Дэвид Копперфилд»",
    description: "Избранные цитаты из романа Чарльза Диккенса «Дэвид Копперфилд».",
    activeId: "quotes",
    bodyHtml: body
  });
}

/* ------------------------------------------------------------------ */
/*  О книге                                                            */
/* ------------------------------------------------------------------ */
function aboutPage() {
  const aboutBlocks = extra.about
    .map(
      (b) => `        <h3>${esc(b.h)}</h3>
${b.p.map((p) => `        <p>${markNotes(p)}</p>`).join("\n")}`
    )
    .join("\n");

  const keys = extra.keys
    .map(
      (k) => `        <div><kbd>${esc(k.key)}</kbd><span>${esc(k.text)}</span></div>`
    )
    .join("\n");

  const body = `
      <header class="page-head">
        <p class="kicker">Справочно</p>
        <h1>О книге и об этом издании</h1>
        <p class="lede">Кто такой Чарльз Диккенс, как рождался «Дэвид Копперфилд» и как устроено это многостраничное издание.</p>
        ${ornament}
      </header>

      <div class="prose">
${aboutBlocks}
      </div>

      <section class="card">
        <h3>Клавиши</h3>
        <div class="keys">
${keys}
        </div>
      </section>

      <section class="card">
        <h3>Как читать</h3>
        <p style="margin-bottom:.6rem">На каждой странице есть оглавление слева, переход к соседней главе внизу и линейка чтения сверху. Кнопка «☆» в шапке сохраняет страницу в закладки — они переживают перезагрузку и остаются в этом браузере. Кегль, межстрочный интервал и тема оформления тоже запоминаются.</p>
        <p style="margin-bottom:0">Читать можно и с телефона: боковое оглавление превращается в выдвижную панель, а кнопка «Ф» — в режим фокуса, который убирает всё лишнее и оставляет только текст.</p>
      </section>

      <section class="card card--scene">
        <h3>О тексте этой версии</h3>
        <p style="margin-bottom:0">${esc(meta.disclaimer)}</p>
      </section>
`;

  return shell({
    title: "О книге — Чарльз Диккенс «Дэвид Копперфилд»",
    description: "История создания романа Чарльза Диккенса «Дэвид Копперфилд» и устройство многостраничного издания.",
    activeId: "about",
    bodyHtml: body
  });
}

/* ------------------------------------------------------------------ */
/*  Страница предисловия                                               */
/* ------------------------------------------------------------------ */
function prefacePage(p) {
  const blocks = p.blocks
    .map(
      (b) => `        <h3>${esc(b.h)}</h3>
${b.p.map((par) => `        <p>${markNotes(par)}</p>`).join("\n")}`
    )
    .join("\n");

  const body = `
      <header class="page-head">
        <p class="kicker">${esc(p.kicker)}</p>
        <h1>${esc(p.title)}</h1>
        <p class="lede">${esc(p.lede)}</p>
        ${ornament}
      </header>

      <div class="prose">
${blocks}
      </div>

      <nav class="pager">
        <a class="prev pager-prev" href="${p.id === "poslanie" ? "index.html" : "ch23.html"}"><small>← Назад</small><b>${p.id === "poslanie" ? "Обложка" : "Эмигранты"}</b></a>
        <a class="next pager-next" href="${p.id === "poslanie" ? "ch01.html" : "letter01.html"}"><small>Вперёд →</small><b>${p.id === "poslanie" ? "Полночь в Блендерстоуне" : "Происхождение"}</b></a>
      </nav>
`;

  return shell({
    title: `${p.title} — Чарльз Диккенс «Дэвид Копперфилд»`,
    description: p.sub,
    activeId: p.id,
    bodyHtml: body
  });
}

/* ------------------------------------------------------------------ */
/*  Запись файлов                                                      */
/* ------------------------------------------------------------------ */
function write(file, content) {
  const full = path.join(PUBLIC, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  return full;
}

let count = 0;
for (const ch of ALL) {
  write(fileOf(ch.id), chapterPage(ch));
  count++;
}
for (const p of prefaces) {
  write(p.file, prefacePage(p));
  count++;
}
write("contents.html", contentsPage());
write("heroes.html", heroesPage());
write("quotes.html", quotesPage());
write("about.html", aboutPage());
const landing = landingPage("assets");
write("index.html", landing);
count += 5;

/* Корневой index.html — самодостаточная копия обложки (встроенные стили и скрипт) */
fs.writeFileSync(path.join(root, "index.html"), landingPage("/assets", true), "utf8");

/* Фавитонка */
write("assets/search-index.js", `window.DC_INDEX = ${JSON.stringify(SEARCH_INDEX)};\n`);
write(
  "assets/favicon.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="8" fill="#8a2f1f"/>
  <path d="M18 16h20a8 8 0 0 1 8 8v24H26a8 8 0 0 1-8-8z" fill="#f7f3ea"/>
  <path d="M26 24h14M26 31h14M26 38h9" stroke="#8a2f1f" stroke-width="2.6" stroke-linecap="round"/>
</svg>`
);

console.log(`Готово: ${count} страниц в public/`);
