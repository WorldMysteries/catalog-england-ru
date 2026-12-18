// Генератор многостраничного издания. Запуск: node scripts/generate.mjs
import fs from 'fs';
import { NOTES, CYCLES, STAR } from './content.mjs';
import { aboutPage, formPage, peoplePage } from './articles.mjs';

const S = JSON.parse(fs.readFileSync('data/sonnets.json', 'utf8'));
const TOTAL = S.length;
const OUT = 'public';

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ROMAN = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export const roman = n => { let r = ''; for (const [v, s] of ROMAN) while (n >= v) { r += s; n -= v; } return r; };
const cycleOf = n => CYCLES.find(c => n >= c.from && n <= c.to);
const trimEnd = s => s.replace(/[,;:.!?—–\-\s]+$/, '');
const firstRu = s => trimEnd(s.ru[0][0]);
const firstEn = s => trimEnd(s.en[0]);

const ICON = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>',
  aa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18 8 6l5 12M4.8 14h6.4M15 18l3.5-8 3.5 8M16 15.5h5"/></svg>',
  bm: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path fill="none" d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>',
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/><circle cx="15" cy="9" r="1" fill="currentColor"/><circle cx="9" cy="15" r="1" fill="currentColor"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  up: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
};
const ORN = '<svg class="ornament" viewBox="0 0 120 14" fill="none" stroke="currentColor" stroke-width="1"><path d="M0 7h46M74 7h46"/><path d="M60 1c4 3 4 9 0 12-4-3-4-9 0-12z" fill="currentColor"/><circle cx="52" cy="7" r="1.6" fill="currentColor"/><circle cx="68" cy="7" r="1.6" fill="currentColor"/></svg>';

const head = (title, desc) => `<!doctype html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#f7f3ea">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%238b2c2c'/><text x='32' y='45' font-family='Georgia,serif' font-size='38' text-anchor='middle' fill='%23fff' font-style='italic'>S</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=PT+Serif:ital,wght@0,400;0,700;1,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script>try{var s=JSON.parse(localStorage.getItem('shk-sonnets:settings')||'{}');document.documentElement.setAttribute('data-theme',s.theme||'light');if(s.size)document.documentElement.style.setProperty('--fs',s.size+'px')}catch(e){}</script>
</head>`;

const panel = withMode => `
<div class="panel" id="panel" role="dialog" aria-label="Настройки чтения">
  <div class="row"><h4>Тема оформления</h4>
    <div class="seg">
      <button data-set="theme" data-val="light"><span class="swatch" style="background:#fffdf7"></span>Светлая</button>
      <button data-set="theme" data-val="sepia"><span class="swatch" style="background:#f1e4c8"></span>Сепия</button>
      <button data-set="theme" data-val="dark"><span class="swatch" style="background:#1f1c16"></span>Тёмная</button>
    </div></div>
  <div class="row"><h4>Размер шрифта</h4>
    <div class="size-row"><button data-size="-1" aria-label="Меньше">A−</button><output id="sizeOut">20 px</output><button data-size="1" aria-label="Больше">A+</button></div></div>
  ${withMode ? `<div class="row"><h4>Текст</h4>
    <div class="seg">
      <button data-set="mode" data-val="ru">Перевод</button>
      <button data-set="mode" data-val="en">Оригинал</button>
      <button data-set="mode" data-val="both">Рядом</button>
    </div></div>
  <div class="row"><h4>Нумерация строк</h4>
    <div class="seg"><button data-set="nums" data-val="false">Скрыть</button><button data-set="nums" data-val="true">Показать</button></div></div>` : ''}
  <div class="row kbd-hint">
    ${withMode ? '<kbd>←</kbd> <kbd>→</kbd> соседние сонеты · <kbd>B</kbd> закладка · <kbd>O</kbd> язык · <kbd>N</kbd> номера строк<br>' : ''}
    <kbd>C</kbd> оглавление · <kbd>T</kbd> тема · <kbd>+</kbd>/<kbd>−</kbd> шрифт
  </div>
</div>`;

const drawer = () => `
<div class="drawer-bg" id="drawerBg"></div>
<aside class="drawer" id="drawer" aria-hidden="true" aria-label="Оглавление">
  <div class="drawer-head"><strong>Оглавление</strong><button class="tbtn" data-drawer aria-label="Закрыть">✕</button></div>
  <div class="drawer-body">
    <h5>Издание</h5>
    <nav class="drawer-links">
      <a href="index.html">Главная и каталог</a>
      <a href="o-sonetah.html">О книге: история «Сонетов»</a>
      <a href="adresaty.html">Адресаты и герои</a>
      <a href="forma.html">Форма сонета и переводы</a>
      <a href="index.html#zakladki">Мои закладки</a>
    </nav>
    <p id="drawerStat" style="font-size:12px;color:var(--ink-3);margin:14px 0 0"></p>
    <div id="drawerGrid"></div>
    <div class="legend"><span><i style="background:var(--accent)"></i>текущий</span><span><i style="background:var(--bg-2)"></i>прочитан</span><span><i style="background:var(--accent-2);border-radius:50%"></i>закладка</span></div>
  </div>
</aside>`;

const topbar = ({ sonnet = false } = {}) => `
<div class="progress"><span></span></div>
<header class="topbar"><div class="topbar-in">
  <button class="tbtn" data-drawer aria-label="Оглавление">${ICON.menu}<span class="lbl">Оглавление</span></button>
  <a class="brand" href="index.html"><span>Сонеты <span class="mark">Шекспира</span></span><small>1609</small></a>
  <div class="spacer"></div>
  <div class="tools">
    ${sonnet ? `<button class="tbtn" id="bmBtn" aria-pressed="false" title="Закладка (B)">${ICON.bm}<span class="lbl">Закладка</span></button>
    <button class="tbtn" id="copyBtn" title="Скопировать текст">${ICON.copy}<span class="lbl">Копировать</span></button>` : ''}
    <a class="tbtn" href="#" data-random title="Случайный сонет">${ICON.dice}<span class="lbl">Наугад</span></a>
    <button class="tbtn" id="panelBtn" aria-expanded="false" title="Настройки чтения">${ICON.aa}<span class="lbl">Вид</span></button>
  </div>
</div></header>
${panel(sonnet)}
${drawer()}`;

const footer = () => `
<footer class="footer"><div class="footer-in">
  <div><b>Уильям Шекспир · Сонеты</b><p>154 сонета в стихотворном переводе Николая Гербеля (1880) с английским оригиналом по изданию 1609 года. Оба текста находятся в общественном достоянии. Темы, размер шрифта, закладки и отметки о прочитанном хранятся только в вашем браузере.</p></div>
  <div><b>Издание</b><a href="index.html">Каталог сонетов</a><a href="sonet-1.html">Начать чтение</a><a href="index.html#zakladki">Закладки</a></div>
  <div><b>Справка</b><a href="o-sonetah.html">О книге</a><a href="adresaty.html">Адресаты и герои</a><a href="forma.html">Форма и переводы</a></div>
</div></footer>
<button class="to-top" aria-label="Наверх">${ICON.up}</button>
<script src="assets/reader.js"></script>
</body>
</html>`;

/* ---------- Разбивка на строфы ---------- */
function enStanzas(lines) {
  const n = lines.length;
  const sizes = n === 14 ? [4, 4, 4, 2] : n === 15 ? [5, 4, 4, 2] : n === 12 ? [2, 2, 2, 2, 2, 2] : [n];
  const out = []; let i = 0;
  for (const k of sizes) { out.push(lines.slice(i, i + k)); i += k; }
  return out;
}
function ruStanzas(st) {
  if (st.length === 1 && st[0].length >= 12) return enStanzas(st[0]);
  return st;
}
function renderPoem(stanzas, cls, label) {
  let no = 0;
  const html = stanzas.map((s, si) => {
    const couplet = si === stanzas.length - 1 && s.length === 2 && stanzas.length > 1 && !(stanzas.every(x => x.length === 2));
    return `<p class="stanza${couplet ? ' couplet' : ''}">` + s.map(l => {
      no++;
      return `<span class="ln" data-t="${esc(l)}"><span class="no">${no}</span>${esc(l)}</span>`;
    }).join('') + '</p>';
  }).join('\n');
  return `<div class="poem ${cls}" lang="${cls}"><div class="lang">${label}</div>${html}</div>`;
}

/* ---------- Страница сонета ---------- */
function sonnetPage(s) {
  const n = s.n, c = cycleOf(n), prev = S[n - 2], next = S[n];
  const note = NOTES[n];
  const lines = s.en.length;
  const title = `Сонет ${roman(n)} (${n}) — «${firstRu(s)}» — Уильям Шекспир`;
  return `${head(title, `Уильям Шекспир, сонет ${n}: «${firstEn(s)}». Перевод Н. Гербеля и английский оригинал.`)}
<body data-page="sonnet" data-n="${n}">
${topbar({ sonnet: true })}
<main class="reader">
  <nav class="crumbs" aria-label="Навигация"><a href="index.html">Сонеты</a><span>/</span><a href="index.html#cycle-${c.id}">${esc(c.name)}</a><span>/</span>Сонет ${n}</nav>
  <article class="sheet">
    <header class="sheet-head">
      <a class="cycle-tag" href="index.html#cycle-${c.id}">${roman(c.from)}–${roman(c.to)} · ${esc(c.name)}</a>
      <div class="roman" aria-hidden="true">${roman(n)}</div>
      <h1><span class="sr-only">Сонет ${n}. </span>${esc(firstEn(s))}</h1>
      ${ORN}
    </header>
    <div class="poems" data-mode="ru">
      ${renderPoem(ruStanzas(s.ru), 'ru', 'Перевод Н. В. Гербеля')}
      ${renderPoem(enStanzas(s.en), 'en', 'Оригинал · 1609')}
    </div>
    <footer class="sheet-foot">
      <span>Сонет <b>${n}</b> из ${TOTAL}</span>
      <span>Цикл: <b>${esc(c.name)}</b></span>
      <span>Строк в оригинале: <b>${lines}</b></span>
      <span>Рифмовка: <b>${n === 99 ? 'ababa cdcd efef gg' : n === 126 ? 'aa bb cc dd ee ff' : 'abab cdcd efef gg'}</b></span>
    </footer>
  </article>
  ${note ? `<aside class="note"><h3>Комментарий</h3><p>${note}</p></aside>` : ''}
  <nav class="pager" aria-label="Соседние сонеты">
    ${prev ? `<a class="prev" href="sonet-${prev.n}.html" rel="prev"><small>← Сонет ${roman(prev.n)}</small><span>${esc(firstRu(prev))}</span></a>` : `<a class="prev" href="index.html"><small>← К каталогу</small><span>Все 154 сонета</span></a>`}
    <a class="mid" href="#" data-drawer onclick="return false">${n} / ${TOTAL}</a>
    ${next ? `<a class="next" href="sonet-${next.n}.html" rel="next"><small>Сонет ${roman(next.n)} →</small><span>${esc(firstRu(next))}</span></a>` : `<a class="next" href="o-sonetah.html"><small>Послесловие →</small><span>О книге «Сонетов»</span></a>`}
  </nav>
</main>
${footer()}`;
}

/* ---------- Главная ---------- */
function homePage() {
  const s18 = S[17];
  const catalog = CYCLES.map(c => {
    const items = S.filter(s => s.n >= c.from && s.n <= c.to).map(s => {
      const search = [s.n, roman(s.n), ...s.en, ...s.ru.flat()].join(' ');
      return `<li data-n="${s.n}"${STAR.includes(s.n) ? ' class="star"' : ''} data-s="${esc(search)}"><a href="sonet-${s.n}.html"><span class="num">${s.n}</span><span class="fl">${esc(firstEn(s))}</span><span class="rl">${esc(firstRu(s))}</span></a></li>`;
    }).join('\n');
    return `<section class="cycle" id="cycle-${c.id}">
  <div class="cycle-h"><span class="range">${roman(c.from)}–${roman(c.to)}</span><h3>${esc(c.name)}</h3><p>${c.desc}</p></div>
  <ul class="list">${items}</ul>
</section>`;
  }).join('\n');

  return `${head('Уильям Шекспир — Сонеты: все 154 сонета с переводом и оригиналом', 'Уильям Шекспир, «Сонеты» (1609): все 154 сонета в переводе Н. Гербеля с английским оригиналом. Удобное чтение, закладки, три темы оформления.')}
<body data-page="home">
${topbar()}
<main>
  <section class="hero">
    <div>
      <div class="eyebrow">Уильям Шекспир · 1609</div>
      <h1>Сонеты <em>Шекспира</em></h1>
      <p class="lead">Сто пятьдесят четыре стихотворения о любви, дружбе, ревности и Времени — от призыва к прекрасному юноше продлить свою красоту до горьких сонетов о Смуглой леди. Русский перевод Николая Гербеля и английский оригинал, по одному сонету на страницу.</p>
      <div class="cta">
        <a class="btn primary" href="sonet-1.html">${ICON.book} Начать чтение</a>
        <a class="btn" href="sonet-18.html">Сонет XVIII <small>самый известный</small></a>
        <a class="btn" href="#" data-random>${ICON.dice} Наугад</a>
      </div>
    </div>
    <figure class="quote-card" style="margin:0">
      <blockquote>${s18.en.slice(0, 2).map(esc).join('<br>')}</blockquote>
      <div class="ru-q">${s18.ru.flat().slice(0, 2).map(esc).join('<br>')}</div>
      <cite>— <a href="sonet-18.html">Сонет XVIII</a></cite>
    </figure>
  </section>

  <div class="stats">
    <div class="stat"><b>154</b><span>сонета в цикле</span></div>
    <div class="stat"><b>2155</b><span>строк оригинала</span></div>
    <div class="stat"><b>6</b><span>смысловых разделов</span></div>
    <div class="stat"><b id="readStat">0</b><span>прочитано вами</span></div>
    <div class="stat"><b id="bmStat">0</b><span>в закладках</span></div>
  </div>

  <div class="wrap-cont" style="margin-top:14px">
    <a class="continue" id="continue" href="sonet-1.html"><span class="ic">${ICON.book}</span><span><small>Продолжить чтение</small><span id="contTitle">Сонет I</span></span></a>
  </div>

  <section class="section" id="catalog">
    <div class="section-head">
      <div><h2 id="zakladki">Все сонеты</h2><p>Показано: <span id="count">${TOTAL}</span>. Ищите по номеру, римской цифре или любому слову перевода и оригинала.</p></div>
      <div class="filters">
        <label class="search">${ICON.search}<span class="sr-only">Поиск</span><input id="q" type="search" placeholder="Например: 116, LXVI, любовь, summer…" autocomplete="off"></label>
      </div>
    </div>
    <div class="filters" style="margin-bottom:26px">
      <button class="chip on" data-filter="all">Все</button>
      <button class="chip" data-filter="star">Известные</button>
      <button class="chip" data-filter="bm">Закладки</button>
      <button class="chip" data-filter="unread">Непрочитанные</button>
    </div>
    ${catalog}
    <div class="empty" id="empty">Ничего не найдено. Попробуйте другое слово или сбросьте фильтр.</div>
  </section>

  <section class="section">
    <div class="section-head"><div><h2>Справочные страницы</h2><p>Короткие очерки, которые помогут читать сонеты внимательнее.</p></div></div>
    <div class="cards">
      <a class="card" href="o-sonetah.html"><span class="k">О книге</span><h3>История «Сонетов»</h3><p>Кварто 1609 года, загадочный «мистер W. H.», издатель Томас Торп и судьба цикла.</p></a>
      <a class="card" href="adresaty.html"><span class="k">Герои</span><h3>Адресаты и герои</h3><p>Прекрасный Друг, Смуглая леди, Поэт-соперник — и споры о том, кто за ними стоит.</p></a>
      <a class="card" href="forma.html"><span class="k">Поэтика</span><h3>Форма и переводы</h3><p>Три катрена и двустишие, ямб и рифмовка — и как сонеты звучали по-русски.</p></a>
    </div>
  </section>
</main>
${footer()}`;
}

/* ---------- Запись ---------- */
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html')) fs.unlinkSync(`${OUT}/${f}`);
for (const s of S) fs.writeFileSync(`${OUT}/sonet-${s.n}.html`, sonnetPage(s));
const ctx = { head, topbar, footer, roman, esc, S, ORN };
fs.writeFileSync(`${OUT}/o-sonetah.html`, aboutPage(ctx));
fs.writeFileSync(`${OUT}/adresaty.html`, peoplePage(ctx));
fs.writeFileSync(`${OUT}/forma.html`, formPage(ctx));
fs.writeFileSync('index.html', homePage());
console.log('Готово:', S.length, 'сонетов + 3 статьи + index.html');
