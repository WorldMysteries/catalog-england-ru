// Сборка многостраничного HTML-издания «На маяк».
// node scripts/build-book.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { part as p1 } from "./data-part1.mjs";
import { part as p2 } from "./data-part2.mjs";
import { part as p3 } from "./data-part3.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "book");
mkdirSync(OUT, { recursive: true });

const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#0d1820'/><path d='M29 10h6l-1.4 9h-3.2z' fill='#e8b64c'/><path d='M25 22h14l4 32H21z' fill='#f2ecdc'/><path d='M24.5 30h15v5h-15zM23 42h18v5H23z' fill='#0d1820'/><path d='M8 20l14 4-14 4z' fill='#e8b64c' opacity='.8'/><path d='M56 20l-14 4 14 4z' fill='#e8b64c' opacity='.8'/></svg>"
  );

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com">' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link href="https://fonts.googleapis.com/css2?family=Oranienbaum&family=Literata:ital,opsz,wght@0,7..72,300..700;1,7..72,300..700&family=PT+Sans+Narrow:wght@400;700&display=swap" rel="stylesheet">';

// Плоский список глав
const flat = [];
for (const part of [p1, p2, p3]) {
  part.chapters.forEach((ch, i) => {
    flat.push({ part, ch, index: flat.length, inPart: i + 1, file: "ch-" + String(flat.length + 1).padStart(2, "0") + ".html" });
  });
}

const words = (paras) => paras.join(" ").split(/\s+/).filter(Boolean).length;

function tocHtml() {
  let html = '<a class="d-home" href="../index.html">⌂ &nbsp;Обложка издания</a>';
  for (const part of [p1, p2, p3]) {
    html += `<div class="d-part">${part.name}</div>`;
    for (const item of flat.filter((f) => f.part === part)) {
      html += `<a class="d-link" href="${item.file}" data-part="${part.id}" data-chapter="${item.inPart}"><span class="d-n">${item.ch.n}</span><span class="d-t">${esc(item.ch.title)}</span><span class="d-m">${item.min} мин</span></a>`;
    }
  }
  html += '<a class="d-home" href="fin.html">◆ &nbsp;Финал · колофон</a>';
  return html;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const WAVE =
  '<svg class="chead-wave" viewBox="0 0 132 14" fill="none" aria-hidden="true"><path d="M2 8c8-6 14 6 22 0s14-6 22 0 14 6 22 0 14-6 22 0 14 6 22 0 14-6 18-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

const ICONS = {
  toc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h16"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
  set: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 19c4-9 12-9 16 0" opacity=".4"/><text x="12" y="14.5" text-anchor="middle" font-family="Georgia, serif" font-size="12" fill="currentColor" stroke="none">Aa</text></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>'
};

function shell({ title, desc, prev, next, body, bodyAttrs }) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${FAVICON}">
${FONTS}
<link rel="stylesheet" href="../styles.css">
${prev ? `<link rel="prev" href="${prev.href}">` : ""}
${next ? `<link rel="next" href="${next.href}">` : ""}
</head>
<body${bodyAttrs}>
<a class="skip" href="#text">К тексту</a>
<div id="progress" aria-hidden="true"></div>

<header class="topbar">
  <a class="wordmark" href="../index.html"><svg viewBox="0 0 15 22" fill="none" aria-hidden="true"><path d="M6.2 1h2.6l-.6 4H6.8z" fill="currentColor" opacity=".9"/><path d="M4.5 6h6l1.7 15H2.8z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4.2 10.5h6.6M3.7 15h7.6" stroke="currentColor" stroke-width="1.4"/></svg><span>На <span class="wm-beam">маяк</span></span></a>
  <div class="topbar-loc">${locHtml}</div>
  <div class="topbar-actions">
    <button class="ibtn" id="btnToc" aria-expanded="false" aria-controls="drawer" title="Оглавление">${ICONS.toc}</button>
    <button class="ibtn" id="btnSet" aria-expanded="false" aria-controls="settings" title="Настройки чтения">Aa</button>
  </div>
</header>

<nav class="drawer" id="drawer" aria-label="Оглавление">
  <div class="drawer-head"><h2>Оглавление</h2><button class="drawer-close" id="drawerClose" aria-label="Закрыть">✕</button></div>
  <div class="drawer-body">${tocHtml()}</div>
</nav>
<div class="scrim" aria-hidden="true"></div>

<div class="settings" id="settings" role="group" aria-label="Настройки чтения">
  <div class="s-row">
    <p class="s-label">Размер шрифта <output id="fsOut">100%</output></p>
    <div class="seg">
      <button id="fsMinus" class="fs" aria-label="Уменьшить шрифт">A−</button>
      <button id="fsPlus" class="fs" aria-label="Увеличить шрифт">A+</button>
    </div>
  </div>
  <div class="s-row">
    <p class="s-label">Ширина строки</p>
    <div class="seg">
      <button data-set-width="narrow">Узко</button>
      <button data-set-width="normal">Обычно</button>
      <button data-set-width="wide">Широко</button>
    </div>
  </div>
  <div class="s-row">
    <p class="s-label">Тема</p>
    <div class="themes">
      <button data-set-theme="day"><span class="swatch sw-day"></span>День</button>
      <button data-set-theme="dusk"><span class="swatch sw-dusk"></span>Сумерки</button>
      <button data-set-theme="night"><span class="swatch sw-night"></span>Ночь</button>
    </div>
  </div>
  <p class="s-hint">Листайте клавишами <kbd>←</kbd> <kbd>→</kbd> или свайпом. Настройки хранятся в вашем браузере.</p>
</div>
${body}
<button id="toTop" aria-label="Наверх">${ICONS.up}</button>
<script src="../reader.js"></script>
</body>
</html>`;
}

let locHtml = "";

// ---------- главы ----------
for (const item of flat) {
  const { part, ch, index, inPart, file } = item;
  item.min = Math.max(1, Math.round(words(ch.paras) / 190));
}
for (const item of flat) {
  const { part, ch, index, inPart, file } = item;
  const prev = index > 0 ? { href: flat[index - 1].file, title: flat[index - 1].ch.title, label: "Глава " + flat[index - 1].ch.n } : { href: "../index.html", title: "Обложка издания", label: "Начало" };
  const next = index < flat.length - 1 ? { href: flat[index + 1].file, title: flat[index + 1].ch.title, label: "Глава " + flat[index + 1].ch.n } : { href: "fin.html", title: "Колофон", label: "Финал" };

  const parasHtml = ch.paras
    .map((p, i) => `<p${i === 0 ? ' class="lede"' : ""}>${esc(p)}</p>`)
    .join("\n");

  locHtml = `${part.name} <b>·</b> ${ch.n} <b>·</b> ${ch.title}`;

  const body = `
<main class="reader" id="text">
  <header class="chead">
    <p class="kicker">${esc(part.full)}</p>
    <h1><span class="rn">${ch.n}</span>${esc(ch.title)}</h1>
    <p class="chead-meta"><span>глава ${inPart} из ${part.chapters.length}</span><span class="dot">✦</span><span>≈ ${item.min} мин чтения</span></p>
    ${WAVE}
  </header>
  <article class="prose" lang="ru">
${parasHtml}
  </article>
</main>

<footer class="cnav">
  <a class="cnav-prev" href="${prev.href}"><small>← ${prev.label}</small><strong>${esc(prev.title)}</strong></a>
  <a class="cnav-up" href="../index.html#soderzhanie">Оглавление</a>
  <a class="cnav-next" href="${next.href}"><small>${next.label} →</small><strong>${esc(next.title)}</strong></a>
</footer>`;

  const html = shell({
    title: `На маяк · ${part.name}, ${ch.n} — Вирджиния Вулф`,
    desc: `${part.full}, глава ${ch.n} «${ch.title}». Вирджиния Вулф, «На маяк» (1927) — чтение онлайн.`,
    prev,
    next,
    body,
    bodyAttrs: ` data-part="${part.id}" data-chapter="${inPart}"`
  });
  writeFileSync(join(OUT, file), html, "utf8");
}

// ---------- финал ----------
locHtml = `Финал <b>·</b> Колофон`;
const finBody = `
<main class="fin" id="text">
  <p class="kicker" style="justify-content:center">${esc(p3.full)} · глава XIII</p>
  <h1>Конец</h1>
  <blockquote>«Да, — подумала она, опуская кисть, совершенно обессиленная. — У меня было видение».<cite>Лили Бриско · На маяк, XIII</cite></blockquote>
  <div class="fin-actions">
    <a class="cnav-next" href="ch-01.html" style="text-align:left"><small>Перечитать</small><strong>С самого начала →</strong></a>
    <a class="cnav-prev" href="../index.html"><small>На обложку</small><strong>⌂ Издание</strong></a>
  </div>
  <div class="fin-note">
    <p>Вирджиния Вулф. «На маяк» (<em>To the Lighthouse</em>), 1925–1927. Впервые опубликовано 5 мая 1927 года издательством Hogarth Press.</p>
    <p>Перед вами — сокращённое литературное переложение романа в 42 главах, подготовленное для этого издания: ключевые сцены и голоса героев в трёх частях — «Окно», «Время идёт», «Маяк».</p>
  </div>
</main>`;

writeFileSync(
  join(OUT, "fin.html"),
  shell({
    title: "Финал · колофон — На маяк · Вирджиния Вулф",
    desc: "Колофон издания «На маяк»: финал романа, о книге, об издании.",
    prev: { href: flat[flat.length - 1].file, title: flat[flat.length - 1].ch.title, label: "Глава " + flat[flat.length - 1].ch.n },
    next: null,
    body: finBody,
    bodyAttrs: ""
  }),
  "utf8"
);

console.log("Готово: " + flat.length + " глав + fin.html → public/book/");
