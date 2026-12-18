// Генератор статических страниц сайта. Запуск: node tools/build.mjs
// Результат: index.html (в корне) и остальные страницы в public/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlay } from './parse.mjs';
import { WORK, CAST, OTHERS, SPEAKER_ID, ACT_NAMES, ACT_PLACES, SCENES, ABOUT } from './content.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (s) => esc(s).replace(/\([^)]*\)/g, (m) => `<span class="d">${m}</span>`);
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const SITE = `${WORK.author}. ${WORK.fullTitle}`;

// ───────── данные ─────────
const acts = loadPlay();
const scenes = acts.flatMap((a) => a.scenes);

function wordsOf(scene) {
  let n = 0;
  for (const it of scene.items) {
    if (it.type !== 'speech') continue;
    for (const g of it.segs) {
      if (g.t === 'd') continue;
      n += (g.t === 'v' ? g.lines.join(' ') : g.text).split(/\s+/).length;
    }
  }
  return n;
}

for (const s of scenes) {
  s.slug = `act-${s.act}-scene-${s.n}`;
  s.file = `${s.slug}.html`;
  s.meta = SCENES[`${s.act}.${s.n}`];
  s.words = wordsOf(s);
  s.minutes = Math.max(1, Math.round(s.words / 190));
  s.cast = [];
  for (const it of s.items) {
    if (it.type === 'speech') {
      const id = SPEAKER_ID[it.speaker];
      if (id && !s.cast.includes(id)) s.cast.push(id);
    }
  }
}
const totalMin = scenes.reduce((a, s) => a + s.minutes, 0);
const totalWords = scenes.reduce((a, s) => a + s.words, 0);
const castById = Object.fromEntries(CAST.map((c) => [c.id, c]));
const sceneLabel = (s) => `Акт ${ROMAN[s.act]}, сцена ${s.n}`;
const hours = (m) => {
  const h = Math.floor(m / 60), mm = m % 60;
  return `${h} ч ${mm} мин`;
};

// ───────── общие блоки ─────────
const ICON = {
  berry: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.6c-4.9-2.3-7.7-6-7.7-9.9 0-2.6 1.8-4.3 4.2-4.3 1.3 0 2.4.5 3.5 1.4 1.1-.9 2.2-1.4 3.5-1.4 2.4 0 4.2 1.7 4.2 4.3 0 3.9-2.8 7.6-7.7 9.9z"/><path fill="#6f9a4a" d="M12 8.4C11 6.3 9.3 4.9 7 4.6c1 1 1.6 2 1.8 3.1-1.5-.2-2.9.1-4 .9 1.6.1 2.9.8 3.8 1.8 0-.9.5-1.5 1.3-2.2l2.1 0zm0 0c1-2.1 2.7-3.5 5-3.8-1 1-1.6 2-1.8 3.1 1.5-.2 2.9.1 4 .9-1.6.1-2.9.8-3.8 1.8 0-.9-.5-1.5-1.3-2.2z"/><g fill="#fff" opacity=".6"><circle cx="9" cy="12" r=".75"/><circle cx="12" cy="11.2" r=".75"/><circle cx="15" cy="12" r=".75"/><circle cx="10.4" cy="15" r=".75"/><circle cx="13.6" cy="15" r=".75"/><circle cx="12" cy="18" r=".75"/></g></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg>`,
  up: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>`,
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
};

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#2b1117"/><g transform="translate(4 4) scale(1)"><path fill="#e9707e" d="M12 21.6c-4.9-2.3-7.7-6-7.7-9.9 0-2.6 1.8-4.3 4.2-4.3 1.3 0 2.4.5 3.5 1.4 1.1-.9 2.2-1.4 3.5-1.4 2.4 0 4.2 1.7 4.2 4.3 0 3.9-2.8 7.6-7.7 9.9z"/><path fill="#8dbd63" d="M12 8.4C11 6.3 9.3 4.9 7 4.6c1 1 1.6 2 1.8 3.1-1.5-.2-2.9.1-4 .9 1.6.1 2.9.8 3.8 1.8 0-.9.5-1.5 1.3-2.2l2.1 0zm0 0c1-2.1 2.7-3.5 5-3.8-1 1-1.6 2-1.8 3.1 1.5-.2 2.9.1 4 .9-1.6.1-2.9.8-3.8 1.8 0-.9-.5-1.5-1.3-2.2z"/><g fill="#fff" opacity=".65"><circle cx="9" cy="12" r=".8"/><circle cx="12" cy="11.2" r=".8"/><circle cx="15" cy="12" r=".8"/><circle cx="10.4" cy="15" r=".8"/><circle cx="13.6" cy="15" r=".8"/><circle cx="12" cy="18" r=".8"/></g></g></svg>`;

function tocHtml(current) {
  let h = `<a class="pl" href="index.html">На главную</a><a class="pl" href="characters.html">Действующие лица</a><a class="pl" href="about.html">О трагедии</a>`;
  for (const a of acts) {
    h += `<h3>Акт ${ACT_NAMES[a.n - 1].toLowerCase()} · ${ACT_PLACES[a.n - 1]}</h3><ol>`;
    for (const s of a.scenes) {
      h += `<li><a class="tl${s.slug === current ? ' cur' : ''}" href="${s.file}" data-page="${s.slug}"${s.slug === current ? ' aria-current="page"' : ''}><span class="n">${s.n}</span><span class="t">${esc(s.meta.title)}<small>${esc(s.location)}</small></span><i class="ck" title="Прочитано">✓</i></a></li>`;
    }
    h += `</ol>`;
  }
  return h;
}

function shell({ title, desc, crumb = '', body, page, reading = false, attrs = '' }) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#8e1b2c">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="book">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="stylesheet" href="css/fonts.css">
<link rel="stylesheet" href="css/style.css">
<script src="js/theme-init.js"></script>
<script src="js/reader.js" defer></script>
</head>
<body data-page="${page}"${reading ? ' data-reading="1"' : ''}${attrs}>
<a class="skip" href="#main">Перейти к тексту</a>
<header class="topbar">
  <a class="brand" href="index.html" aria-label="Отелло — на главную">${ICON.berry}<span>Отелло</span></a>
  <div class="crumb">${crumb}</div>
  <div class="tools">
    <a class="tbtn" id="btn-toc" href="index.html#contents" aria-controls="drawer" aria-expanded="false">${ICON.menu}<span class="lbl">Содержание</span></a>
    <button class="tbtn" id="btn-settings" type="button" aria-controls="settings" aria-expanded="false" aria-label="Настройки чтения"><span class="aa">Аа</span><span class="lbl">Чтение</span></button>
  </div>
  <div class="progress" aria-hidden="true"><span id="bar"></span></div>
</header>
<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="Содержание" aria-hidden="true">
  <div class="drawer-head"><strong>Содержание</strong><button class="xbtn" type="button" data-close aria-label="Закрыть">×</button></div>
  <nav class="drawer-body">${tocHtml(page)}</nav>
</aside>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="wrap">
    <nav><a href="index.html">Главная</a><a href="characters.html">Действующие лица</a><a href="about.html">О трагедии</a><a href="act-1-scene-1.html">Начать сначала</a></nav>
    <p>${esc(WORK.author)}. «${esc(WORK.fullTitle)}». ${esc(WORK.translator)}, 1864.</p>
    <p>Перевод находится в общественном достоянии.</p>
  </div>
</footer>
<button class="totop" id="totop" type="button" aria-label="Наверх">${ICON.up}</button>
</body>
</html>
`;
}

// ───────── страница сцены ─────────
function speechHtml(sp) {
  const id = SPEAKER_ID[sp.speaker];
  const hue = id ? castById[id].hue : 30;
  let h = `<section class="speech" data-sp="${id || 'x'}" style="--h:${hue}"><p class="who"><b>${esc(sp.speaker)}</b>${sp.note ? `<i>${esc(sp.note)}</i>` : ''}</p>`;
  for (const g of sp.segs) {
    if (g.t === 'v') h += `<div class="v">${g.lines.map((l) => `<span class="l">${fmt(l)}</span>`).join('')}</div>`;
    else if (g.t === 'p') h += `<p class="pr">${fmt(g.text)}</p>`;
    else h += `<p class="d">${esc(g.text)}</p>`;
  }
  return h + `</section>`;
}

function sceneHtml(s, i) {
  const prev = scenes[i - 1], next = scenes[i + 1];
  const chips = s.cast.map((id) => `<button class="chip" type="button" style="--h:${castById[id].hue}" data-focus="${id}" aria-pressed="false">${esc(castById[id].name)}</button>`).join('');
  const text = s.items.map((it) => (it.type === 'dir' ? `<p class="stage">${esc(it.text)}</p>` : speechHtml(it))).join('\n');

  const prevHtml = prev
    ? `<a class="pg prev" rel="prev" href="${prev.file}"><small>← Предыдущая сцена</small><b>${esc(prev.meta.title)}</b><span>${sceneLabel(prev)}</span></a>`
    : `<a class="pg prev" rel="prev" href="characters.html"><small>← Перед началом</small><b>Действующие лица</b><span>Кто есть кто</span></a>`;
  const nextHtml = next
    ? `<a class="pg next" rel="next" href="${next.file}"><small>Следующая сцена →</small><b>${esc(next.meta.title)}</b><span>${sceneLabel(next)}</span></a>`
    : `<a class="pg next" rel="next" href="about.html"><small>Что дальше →</small><b>О трагедии</b><span>История пьесы и перевода</span></a>`;

  const body = `<article class="reader" id="reader">
  <header class="scene-head">
    <p class="eyebrow">Акт ${ACT_NAMES[s.act - 1].toLowerCase()}</p>
    <h1>Сцена <em>${ROMAN[s.n]}</em></h1>
    <p class="st">${esc(s.meta.title)}</p>
    <p class="place">${esc(s.location)}</p>
    <p class="meta">≈ ${s.minutes} мин чтения · ${num(s.words)} слов</p>
    <div class="sh-tools">
      <div><p class="chips-label">Действующие в сцене${s.cast.length ? ' — нажмите, чтобы выделить реплики' : ''}</p><div class="chips" id="chips">${chips}</div></div>
      <details class="sumbox"><summary><span>Краткое содержание сцены</span><small>раскрывает сюжет</small></summary><p>${esc(s.meta.summary)}</p></details>
    </div>
    <hr class="rule">
  </header>
  <div class="text" id="text">
${text}
  </div>
  ${next ? '' : `<p class="theend"><span>Конец трагедии</span></p>`}
  <nav class="pager" aria-label="Переход между сценами">${prevHtml}${nextHtml}</nav>
  <p class="pager-home"><a href="index.html#contents">К содержанию</a></p>
</article>`;

  return shell({
    title: `${sceneLabel(s)}: ${s.meta.title} — ${WORK.title}, ${WORK.author}`,
    desc: `«${WORK.fullTitle}», ${sceneLabel(s).toLowerCase()} (${s.location.replace(/\.$/, '')}). ${WORK.translator}. Читать онлайн.`,
    crumb: `<b>Акт ${ROMAN[s.act]}</b> · Сцена ${s.n} · ${esc(s.meta.title)}`,
    body, page: s.slug, reading: true,
    attrs: ` data-label="${sceneLabel(s)}"` + (next ? ` data-next="${next.file}" data-next-label="${sceneLabel(next)}"` : ''),
  });
}

// ───────── главная ─────────
function homeHtml() {
  let list = '';
  for (const a of acts) {
    list += `<section class="act"><div class="act-head"><h3>Акт ${ACT_NAMES[a.n - 1].toLowerCase()}</h3><span>${ACT_PLACES[a.n - 1]}</span></div><ol>`;
    for (const s of a.scenes) {
      list += `<li class="scene-row"><a class="sr-link" href="${s.file}" data-page="${s.slug}"><span class="sr-n">${s.n}</span><span class="sr-t"><b>${esc(s.meta.title)}</b><small>${esc(s.location)}</small></span><span class="sr-m">≈ ${s.minutes} мин<i class="ck" title="Прочитано">✓</i></span></a>`
        + `<details class="sr-sum"><summary>О чём сцена <span class="sr" > (раскрывает сюжет)</span></summary><p>${esc(s.meta.summary)}</p></details></li>`;
    }
    list += `</ol></section>`;
  }
  const strip = CAST.map((c) => `<a href="characters.html#${c.id}" style="--h:${c.hue}">${esc(c.name)}</a>`).join('');

  const body = `<section class="hero">
  <div class="wrap">
    <p class="author">${esc(WORK.author)}</p>
    <h1>${esc(WORK.title)}</h1>
    <p class="sub">венецианский мавр</p>
    <p class="meta">${esc(WORK.genre)} · ${esc(WORK.translator)}</p>
    <blockquote>
      <p>О генерал, пусть Бог<br>Вас сохранит от ревности: она —<br>Чудовище с зелеными глазами,<br>С насмешкой ядовитою над тем,<br>Что пищею ей служит.</p>
      <cite>Яго · <a href="act-3-scene-3.html">акт III, сцена 3</a></cite>
    </blockquote>
    <div class="cta">
      <a class="btn primary" href="act-1-scene-1.html" id="start">Начать читать ${ICON.arrow}</a>
      <a class="btn" href="#contents">Содержание</a>
      <a class="btn" href="characters.html">Действующие лица</a>
    </div>
    <p class="resume" id="resume" hidden></p>
  </div>
</section>
<div class="wrap">
  <section class="intro">
    <div>
      <p class="eyebrow">О трагедии</p>
      <h2>История о доверии, которое легко разрушить</h2>
      <p>Венецианский генерал-мавр Отелло тайно женится на Дездемоне, дочери сенатора. Когда республика посылает его защищать Кипр от турок, рядом с ним оказывается человек, которого все считают воплощением честности, — поручик Яго.</p>
      <p>Пьеса, написанная около 1603–1604 годов, — трагедия не столько о войне, сколько о любви и вере в людей: о том, как просто разрушить всё одним словом, сказанным будто бы по дружбе.</p>
      <p>Здесь «Отелло» можно читать сцену за сценой в классическом переводе Петра Вейнберга. Кнопка «Аа» вверху открывает настройки чтения: размер шрифта, тему, интервал; а в начале каждой сцены можно выделить реплики любого героя.</p>
    </div>
    <dl class="facts">
      <div><dt>Автор</dt><dd>${esc(WORK.author)}</dd></div>
      <div><dt>Жанр</dt><dd>${esc(WORK.genre)}</dd></div>
      <div><dt>Написана</dt><dd>около 1603–1604</dd></div>
      <div><dt>Перевод</dt><dd>Пётр Вейнберг, 1864</dd></div>
      <div><dt>Действие</dt><dd>Венеция и Кипр</dd></div>
      <div><dt>Объём</dt><dd>${scenes.length} сцен · около ${hours(totalMin)}</dd></div>
    </dl>
  </section>

  <section class="sect" id="contents">
    <div class="sect-head"><div><p class="eyebrow">Содержание</p><h2>Пять действий, пятнадцать сцен</h2></div><p>Каждая сцена — отдельная страница. Краткое содержание раскрывает сюжет, поэтому по умолчанию спрятано.</p></div>
    ${list}
  </section>

  <section class="sect">
    <div class="sect-head"><div><p class="eyebrow">Действующие лица</p><h2>Кто есть кто</h2></div></div>
    <div class="cast-strip">${strip}</div>
    <p style="margin:0 0 3rem"><a class="btn" href="characters.html">Все герои ${ICON.arrow}</a></p>
  </section>
</div>`;

  return shell({
    title: `${WORK.title}, венецианский мавр — ${WORK.author}. Читать онлайн`,
    desc: `«${WORK.fullTitle}» Уильяма Шекспира: трагедия в пяти действиях полностью, в переводе Петра Вейнберга. Удобное чтение онлайн: темы, размер шрифта, закладки.`,
    crumb: '', body, page: 'index',
  });
}

// ───────── герои ─────────
function charactersHtml() {
  const stat = {};
  for (const c of CAST) stat[c.id] = { speeches: 0, scenes: [] };
  for (const s of scenes) for (const it of s.items) {
    if (it.type !== 'speech') continue;
    const id = SPEAKER_ID[it.speaker];
    if (!id) continue;
    stat[id].speeches++;
    if (!stat[id].scenes.includes(s)) stat[id].scenes.push(s);
  }
  const cards = CAST.map((c) => {
    const st = stat[c.id];
    return `<article class="hcard" id="${c.id}" style="--h:${c.hue}"><h2>${esc(c.name)}</h2><p class="role">${esc(c.role)}</p><p>${esc(c.about)}</p><div class="stat">Реплик: <b>${st.speeches}</b> · сцен: <b>${st.scenes.length}</b><div class="where">${st.scenes.map((s) => `<a href="${s.file}" title="${esc(sceneLabel(s))}: ${esc(s.meta.title)}">${ROMAN[s.act]}.${s.n}</a>`).join('')}</div></div></article>`;
  }).join('');
  const body = `<div class="wrap">
  <header class="page-head">
    <p class="eyebrow">Действующие лица</p>
    <h1>Герои трагедии</h1>
    <p class="lead">Описания не раскрывают сюжета. Под каждым героем — сцены, в которых он говорит.</p>
  </header>
  <div class="cards">${cards}</div>
  <p class="note">${esc(OTHERS)}</p>
  <p style="text-align:center;margin:0 0 3rem"><a class="btn primary" href="act-1-scene-1.html">Начать читать ${ICON.arrow}</a></p>
</div>`;
  return shell({
    title: `Действующие лица — ${WORK.title}, ${WORK.author}`,
    desc: `Герои трагедии «${WORK.fullTitle}»: Отелло, Дездемона, Яго, Кассио, Эмилия и другие. Краткие описания и сцены, в которых они действуют.`,
    crumb: '<b>Действующие лица</b>', body, page: 'characters',
  });
}

// ───────── «О трагедии» ─────────
function aboutHtml() {
  const secs = ABOUT.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((p) => `<p>${esc(p)}</p>`).join('')}`).join('');
  const how = `<h2>Как пользоваться</h2><ul>
    <li>Кнопка <b>«Аа»</b> в шапке — размер и гарнитура шрифта, тема (светлая, сепия, тёмная), межстрочный интервал, ширина колонки и показ ремарок.</li>
    <li>Кнопка <b>«Содержание»</b> — быстрый переход к любой сцене; прочитанные сцены отмечаются галочкой.</li>
    <li>В начале сцены нажмите на имя героя, чтобы выделить его реплики и приглушить остальные.</li>
    <li>Сайт запоминает, где вы остановились, и предлагает продолжить с этого места.</li>
    <li>Клавиши <kbd>←</kbd> и <kbd>→</kbd> — предыдущая и следующая сцена.</li>
  </ul>`;
  const body = `<div class="wrap">
  <header class="page-head">
    <p class="eyebrow">Вместо послесловия</p>
    <h1>О трагедии</h1>
    <p class="lead">${esc(ABOUT.lead)}</p>
  </header>
  <div class="article">${secs}${how}<p style="margin-top:2rem"><a class="btn primary" href="act-1-scene-1.html" style="text-decoration:none;color:var(--accent-ink)">Начать читать ${ICON.arrow}</a></p></div>
</div>`;
  return shell({
    title: `О трагедии «${WORK.title}» — ${WORK.author}`,
    desc: 'История создания «Отелло», источник сюжета, перевод Петра Вейнберга и сведения о тексте.',
    crumb: '<b>О трагедии</b>', body, page: 'about',
  });
}

// ───────── запись файлов ─────────
const write = (file, content) => fs.writeFileSync(file, content);
write(path.join(ROOT, 'index.html'), homeHtml());
write(path.join(PUB, 'characters.html'), charactersHtml());
write(path.join(PUB, 'about.html'), aboutHtml());
write(path.join(PUB, 'favicon.svg'), FAVICON);
scenes.forEach((s, i) => write(path.join(PUB, s.file), sceneHtml(s, i)));
console.log(`Готово: ${scenes.length} сцен, ${num(totalWords)} слов, ≈ ${hours(totalMin)} чтения.`);
