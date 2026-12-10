import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { volume1 } from './vol1.mjs';
import { volume2 } from './vol2.mjs';
import { volume3 } from './vol3.mjs';
import { afterword, lettersArchive, characterGroups, incomeRows, timelineEvents } from './companions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

const readingPages = [...volume1, ...volume2, ...volume3, afterword];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInline(str) {
  return escapeHtml(str).replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function renderCoverArt() {
  return `<svg viewBox="0 0 420 288" role="img" aria-label="Пемберли: каменная усадьба на холме за дубовой рощей, трёхпролётный мост над тихой рекой и запечатанное письмо">
  <rect width="420" height="288" fill="var(--art-sky)"/>
  <circle cx="94" cy="64" r="24" fill="var(--art-sun)"/>
  <!-- Птицы -->
  <g fill="none" stroke="var(--art-line)" stroke-width="1.3" stroke-linecap="round" opacity="0.55">
    <path d="M132 58 q8 -7 16 0 q8 -7 16 0"/>
    <path d="M178 44 q6 -5 12 0 q6 -5 12 0"/>
    <path d="M294 52 q6 -5 12 0 q6 -5 12 0"/>
  </g>
  <!-- Дальние холмы Дербишира -->
  <path d="M0 144 C78 112 162 108 248 122 C312 132 368 118 420 108 V176 H0 Z" fill="var(--art-hill-far)"/>
  <path d="M0 156 C92 136 168 134 264 136 C334 137 380 146 420 142 V186 H0 Z" fill="var(--art-hill-mid)"/>

  <!-- Силуэт усадьбы Пемберли -->
  <g transform="translate(154 88)">
    <!-- Левое и правое крылья -->
    <rect x="0" y="20" width="154" height="36" fill="var(--art-manor)" stroke="var(--art-line)" stroke-width="0.9"/>
    <rect x="0" y="16" width="154" height="5" fill="var(--art-manor-shade)" stroke="var(--art-line)" stroke-width="0.7"/>
    <!-- Центральный ризалит с треугольным фронтоном -->
    <rect x="44" y="14" width="66" height="42" fill="var(--art-manor)" stroke="var(--art-line)" stroke-width="0.95"/>
    <polygon points="39,15 77,-4 115,15" fill="var(--art-manor-shade)" stroke="var(--art-line)" stroke-width="0.95"/>
    <!-- Трубы -->
    <rect x="16" y="7" width="8" height="9" fill="var(--art-manor-shade)" stroke="var(--art-line)" stroke-width="0.7"/>
    <rect x="130" y="7" width="8" height="9" fill="var(--art-manor-shade)" stroke="var(--art-line)" stroke-width="0.7"/>
    <!-- Окна и портик -->
    <g fill="var(--art-line)" opacity="0.62">
      <rect x="10" y="27" width="5" height="9"/>
      <rect x="22" y="27" width="5" height="9"/>
      <rect x="33" y="27" width="5" height="9"/>
      <rect x="10" y="41" width="5" height="9"/>
      <rect x="22" y="41" width="5" height="9"/>
      <rect x="33" y="41" width="5" height="9"/>

      <rect x="54" y="23" width="6" height="10"/>
      <rect x="74" y="23" width="6" height="10"/>
      <rect x="94" y="23" width="6" height="10"/>
      <rect x="72" y="40" width="10" height="16" rx="5" ry="4"/>

      <rect x="116" y="27" width="5" height="9"/>
      <rect x="127" y="27" width="5" height="9"/>
      <rect x="139" y="27" width="5" height="9"/>
      <rect x="116" y="41" width="5" height="9"/>
      <rect x="127" y="41" width="5" height="9"/>
      <rect x="139" y="41" width="5" height="9"/>
    </g>
    <!-- Тонкие колонны -->
    <g stroke="var(--art-line)" stroke-width="1" opacity="0.5">
      <line x1="65" y1="36" x2="65" y2="56"/>
      <line x1="89" y1="36" x2="89" y2="56"/>
    </g>
  </g>

  <!-- Ближние берега и зелёная роща -->
  <path d="M0 176 C84 156 172 156 266 166 C332 173 382 164 420 156 V196 H0 Z" fill="var(--art-hill-near)"/>

  <!-- Дубы слева -->
  <g>
    <rect x="44" y="138" width="8" height="44" fill="var(--art-tree-dark)"/>
    <circle cx="34" cy="128" r="24" fill="var(--art-tree-dark)"/>
    <circle cx="56" cy="118" r="28" fill="var(--art-tree)"/>
    <circle cx="78" cy="134" r="19" fill="var(--art-tree-dark)"/>
    <rect x="106" y="148" width="6" height="28" fill="var(--art-tree-dark)"/>
    <circle cx="109" cy="136" r="18" fill="var(--art-tree)"/>
  </g>

  <!-- Дубы справа -->
  <g>
    <rect x="356" y="132" width="8" height="48" fill="var(--art-tree-dark)"/>
    <circle cx="346" cy="122" r="24" fill="var(--art-tree)"/>
    <circle cx="372" cy="114" r="27" fill="var(--art-tree-dark)"/>
    <circle cx="392" cy="130" r="21" fill="var(--art-tree)"/>
  </g>

  <!-- Тихая река -->
  <path d="M0 192 C110 185 310 185 420 192 V288 H0 Z" fill="var(--art-water)"/>
  <!-- Мягкие отражения -->
  <g stroke="var(--art-manor)" stroke-width="1.3" opacity="0.48" stroke-linecap="round">
    <line x1="178" y1="226" x2="282" y2="226"/>
    <line x1="194" y1="234" x2="266" y2="234"/>
    <line x1="208" y1="242" x2="254" y2="242"/>
    <line x1="72" y1="220" x2="118" y2="220"/>
    <line x1="306" y1="218" x2="362" y2="218"/>
  </g>

  <!-- Трёхпролётный каменный мост -->
  <g>
    <path d="M88 202 Q210 174 332 202 V210 H294 A24 19 0 0 0 246 210 H234 A24 22 0 0 0 186 210 H174 A24 19 0 0 0 126 210 H88 Z" fill="var(--art-bridge)" stroke="var(--art-line)" stroke-width="0.95"/>
    <path d="M88 197 Q210 169 332 197" fill="none" stroke="var(--art-line)" stroke-width="1"/>
  </g>

  <!-- Тенистая линия ближнего берега -->
  <path d="M0 248 C92 238 164 252 246 262 C320 271 372 258 420 246 V288 H0 Z" fill="var(--art-hill-near)" opacity="0.72"/>

  <!-- Запечатанное письмо как мотив романа -->
  <g transform="translate(278 228) rotate(-7)">
    <rect x="0" y="0" width="84" height="48" rx="2.5" fill="var(--art-manor)" stroke="var(--art-line)" stroke-width="1.1"/>
    <polyline points="0,1 42,29 84,1" fill="none" stroke="var(--art-line)" stroke-width="1"/>
    <circle cx="42" cy="28" r="8" fill="var(--art-wax)"/>
    <circle cx="42" cy="28" r="5.3" fill="none" stroke="var(--art-manor)" stroke-width="0.7" opacity="0.65"/>
  </g>
</svg>`;
}

function renderFleuron(type) {
  if (type === 'letter') {
    return `<svg class="fleuron" viewBox="0 0 124 20" aria-hidden="true">
  <line x1="4" y1="10" x2="46" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
  <rect x="52" y="4" width="20" height="12" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.1"/>
  <polyline points="52,4.5 62,11.5 72,4.5" fill="none" stroke="currentColor" stroke-width="1"/>
  <circle cx="62" cy="11" r="2" fill="var(--wax)"/>
  <line x1="78" y1="10" x2="120" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
</svg>`;
  }
  if (type === 'bridge') {
    return `<svg class="fleuron" viewBox="0 0 124 20" aria-hidden="true">
  <line x1="4" y1="13" x2="42" y2="13" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
  <path d="M44 13 A9 8 0 0 1 62 13 A9 8 0 0 1 80 13" fill="none" stroke="currentColor" stroke-width="1.15"/>
  <path d="M42 7 Q62 2 82 7" fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.65"/>
  <line x1="82" y1="13" x2="120" y2="13" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
</svg>`;
  }
  if (type === 'quill') {
    return `<svg class="fleuron" viewBox="0 0 124 20" aria-hidden="true">
  <line x1="4" y1="10" x2="44" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
  <path d="M49 15 C54 6 66 3 76 5 C71 11 63 14 53 14 L48 16 Z" fill="none" stroke="currentColor" stroke-width="1.1"/>
  <line x1="51" y1="14.5" x2="72" y2="6.5" stroke="currentColor" stroke-width="0.8"/>
  <line x1="80" y1="10" x2="120" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
</svg>`;
  }
  return `<svg class="fleuron" viewBox="0 0 124 20" aria-hidden="true">
  <line x1="4" y1="10" x2="46" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
  <path d="M62 4 C58 8 58 12 62 16 C66 12 66 8 62 4 Z" fill="none" stroke="currentColor" stroke-width="1.1"/>
  <path d="M51 10 C54 7 57 7 60 10 C57 13 54 13 51 10 Z" fill="none" stroke="currentColor" stroke-width="0.95"/>
  <path d="M64 10 C67 7 70 7 73 10 C70 13 67 13 64 10 Z" fill="none" stroke="currentColor" stroke-width="0.95"/>
  <line x1="78" y1="10" x2="120" y2="10" stroke="currentColor" stroke-width="0.9" opacity="0.5"/>
</svg>`;
}

function renderEnglandMap() {
  return `<svg viewBox="0 0 760 310" role="img" aria-label="Схема ключевых мест действия романа в Англии: Дербишир, Хартфордшир, Лондон, Кент и Суссекс">
  <rect width="760" height="310" fill="var(--art-sky)"/>
  <!-- Мягкий силуэт берега южной и средней Англии -->
  <path d="M120 0 H540 L578 58 L628 118 L602 184 L648 214 L620 264 L486 286 L316 280 L194 294 L110 258 L148 188 L112 114 Z" fill="var(--bg)" stroke="var(--rule-strong)" stroke-width="1.2"/>
  <text x="668" y="138" font-family="var(--font-display)" font-style="italic" font-size="14" fill="var(--ink-muted)" text-anchor="middle">Северное</text>
  <text x="668" y="155" font-family="var(--font-display)" font-style="italic" font-size="14" fill="var(--ink-muted)" text-anchor="middle">море</text>
  <text x="430" y="301" font-family="var(--font-display)" font-style="italic" font-size="13.5" fill="var(--ink-muted)" text-anchor="middle">Ла-Манш</text>

  <!-- Роза ветров -->
  <g transform="translate(76 68)" stroke="var(--ink-muted)" stroke-width="0.9" fill="none" opacity="0.72">
    <circle cx="0" cy="0" r="22"/>
    <line x1="0" y1="-28" x2="0" y2="28"/>
    <line x1="-22" y1="0" x2="22" y2="0"/>
    <polygon points="0,-24 -4,-10 4,-10" fill="var(--accent)" stroke="none"/>
    <text x="0" y="-32" font-size="11" fill="var(--ink-muted)" stroke="none" text-anchor="middle">С</text>
  </g>

  <!-- Дорожные маршруты Элизабет -->
  <g fill="none" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.7">
    <!-- Лонгборн -> Пемберли (август) -->
    <path d="M442 154 C396 122 362 94 336 60"/>
    <!-- Лонгборн -> Лондон -> Хансфорд (март) -->
    <path d="M442 154 Q456 174 462 192 Q494 210 532 222"/>
    <!-- Лондон -> Брайтон (побег) -->
    <path d="M462 192 Q462 232 456 266" stroke="var(--wax)"/>
  </g>

  <!-- Точки-ссылки -->
  <a href="#pemberley">
    <circle cx="336" cy="60" r="7" fill="var(--accent)"/>
    <circle cx="336" cy="60" r="12" fill="none" stroke="var(--accent)" stroke-width="1" opacity="0.45"/>
    <text x="355" y="56" font-family="var(--font-display)" font-size="20" font-weight="600" fill="var(--ink)">Пемберли и Лэмбтон</text>
    <text x="355" y="72" font-size="11.5" fill="var(--ink-muted)">Дербишир · ~150 миль к северу от Лондона</text>
  </a>

  <a href="#longbourn">
    <circle cx="442" cy="154" r="6.5" fill="var(--accent)"/>
    <text x="424" y="148" font-family="var(--font-display)" font-size="19" font-weight="600" fill="var(--ink)" text-anchor="end">Лонгборн · Незерфилд</text>
    <text x="424" y="164" font-size="11.5" fill="var(--ink-muted)" text-anchor="end">и Меритон (Хартфордшир)</text>
  </a>

  <a href="#london">
    <circle cx="462" cy="192" r="6" fill="var(--ink)"/>
    <text x="478" y="191" font-family="var(--font-display)" font-size="18.5" font-weight="600" fill="var(--ink)">Лондон</text>
    <text x="478" y="206" font-size="11" fill="var(--ink-muted)">Гросвенор-стрит и Грейсчерч-стрит</text>
  </a>

  <a href="#hunsford">
    <circle cx="532" cy="222" r="5.5" fill="var(--accent)"/>
    <text x="546" y="226" font-family="var(--font-display)" font-size="17.5" font-weight="600" fill="var(--ink)">Хансфорд и Розингс</text>
    <text x="546" y="241" font-size="11" fill="var(--ink-muted)">Графство Кент</text>
  </a>

  <a href="#brighton">
    <circle cx="456" cy="266" r="5.5" fill="var(--wax)"/>
    <text x="438" y="268" font-family="var(--font-display)" font-size="17.5" font-weight="600" fill="var(--ink)" text-anchor="end">Брайтон</text>
    <text x="438" y="281" font-size="11" fill="var(--ink-muted)" text-anchor="end">Суссекс · лагерь полка</text>
  </a>
</svg>`;
}

function renderIndexMain() {
  const renderList = (items) =>
    items
      .map(
        (ch) => `          <li>
            <a class="toc-link" href="${ch.file}" data-entry-id="${ch.id}" data-entry-kind="chapter">
              <span class="toc-num">${ch.num}</span>
              <span class="toc-main">
                <span class="toc-name">${escapeHtml(ch.title)}</span>
                <span class="toc-desc">${escapeHtml(ch.shortDesc)}</span>
              </span>
              <span class="toc-meta">
                <span>${escapeHtml(ch.origRange)} · ${escapeHtml(ch.readTime)}</span>
                <span class="toc-badges" aria-live="polite"></span>
              </span>
            </a>
          </li>`
      )
      .join('\n');

  return `    <section class="cover-hero">
      <div class="container-wide">
        <div class="cover-grid">
          <div>
            <p class="kicker">Джейн Остин · 1813</p>
            <h1 class="cover-title">Гордость и предубеждение</h1>
            <p class="cover-lead">
              Многостраничное читальное издание романа в трёх томах: восемнадцать глав — от утреннего спора в Лонгборне до летней встречи в Пемберли и примирения — дополненные послесловием, архивом ключевых писем и словарём героев. Три темы оформления, настройка шрифта, закладки и лента прогресса сохраняются локально.
            </p>
            <blockquote class="cover-epigraph">
              «Всеобщеизвестно, что молодой человек, располагающий средствами, должен подыскивать себе жену…»
            </blockquote>
            <div class="cover-actions">
              <a class="btn-primary" href="01-longborn.html">Начать чтение →</a>
              <a class="btn-secondary" href="#toc">Оглавление</a>
            </div>
          </div>
          <figure class="cover-art-frame" style="margin:0;">
            ${renderCoverArt()}
            <figcaption class="cover-art-caption">Пемберли, мост через тихую реку и утреннее письмо</figcaption>
          </figure>
        </div>

        <div class="resume-banner" id="resume-banner" hidden>
          <div class="resume-info">
            <span class="resume-label">Продолжить чтение</span>
            <span class="resume-title" id="resume-title"></span>
            <span class="resume-meta" id="resume-meta"></span>
          </div>
          <a class="btn-primary" id="resume-link" href="01-longborn.html">Открыть место →</a>
        </div>
      </div>
    </section>

    <section class="toc-section" id="toc" aria-label="Оглавление издания">
      <div class="container-wide">
        <div class="toc-toolbar">
          <div class="filter-pills" role="group" aria-label="Фильтр разделов">
            <button type="button" class="filter-pill" data-toc-filter="all" aria-pressed="true">Все разделы</button>
            <button type="button" class="filter-pill" data-toc-filter="vol1" aria-pressed="false">Том I</button>
            <button type="button" class="filter-pill" data-toc-filter="vol2" aria-pressed="false">Том II</button>
            <button type="button" class="filter-pill" data-toc-filter="vol3" aria-pressed="false">Том III</button>
            <button type="button" class="filter-pill" data-toc-filter="extras" aria-pressed="false">Приложения</button>
          </div>
          <div class="reading-tally">
            <span id="toc-tally-text">Прочитано 0 из 19</span>
            <span class="tally-bar" aria-hidden="true"><span class="tally-fill" id="toc-tally-fill"></span></span>
          </div>
        </div>

        <section class="toc-group" data-group="vol1">
          <div class="toc-group-head">
            <h2>Том I. Лонгборн, Меритон и Незерфилд</h2>
            <span class="toc-group-span">главы 1–23 оригинала</span>
          </div>
          <ol class="toc-list">
${renderList(volume1)}
          </ol>
        </section>

        <section class="toc-group" data-group="vol2">
          <div class="toc-group-head">
            <h2>Том II. Хансфорд, Розингс и письмо</h2>
            <span class="toc-group-span">главы 24–42 оригинала</span>
          </div>
          <ol class="toc-list">
${renderList(volume2)}
          </ol>
        </section>

        <section class="toc-group" data-group="vol3">
          <div class="toc-group-head">
            <h2>Том III. Пемберли, бегство и примирение</h2>
            <span class="toc-group-span">главы 43–61 оригинала</span>
          </div>
          <ol class="toc-list">
${renderList(volume3)}
          </ol>
        </section>

        <section class="toc-group" data-group="extras">
          <div class="toc-group-head">
            <h2>Послесловие и справочные разделы</h2>
            <span class="toc-group-span">4 страницы</span>
          </div>
          <ol class="toc-list">
${renderList([afterword])}
          <li>
            <a class="toc-link" href="pisma.html">
              <span class="toc-num">§</span>
              <span class="toc-main">
                <span class="toc-name">Письма романа</span>
                <span class="toc-desc">Восемь поворотных посланий — от первого визита Коллинза и утреннего письма Дарси до откровенного ответа миссис Гардинер.</span>
              </span>
              <span class="toc-meta"><span>эпистолярий · 8 писем</span></span>
            </a>
          </li>
          <li>
            <a class="toc-link" href="personazhi.html">
              <span class="toc-num">§</span>
              <span class="toc-main">
                <span class="toc-name">Герои и поместья</span>
                <span class="toc-desc">Справочник действующих лиц и мест с быстрым поиском, фильтрами по семействам и схемой маршрутов по Англии.</span>
              </span>
              <span class="toc-meta"><span>справочник и карта</span></span>
            </a>
          </li>
          <li>
            <a class="toc-link" href="o-knige.html">
              <span class="toc-num">§</span>
              <span class="toc-main">
                <span class="toc-name">О романе и эпохе</span>
                <span class="toc-desc">Биография Джейн Остин, таблица доходов и майорат, полная хронология событий 1811–1813 годов и заметка об издании.</span>
              </span>
              <span class="toc-meta"><span>контекст и хронология</span></span>
            </a>
          </li>
          </ol>
        </section>

        <p class="toc-note">
          Разделение на восемнадцать глав-эпизодов — редакционное: в первом трёхтомном издании 1813 года роман насчитывает шестьдесят одну небольшую главу. Каждая страница содержит подробное литературное изложение, ключевую сцену или фрагмент письма, исторический комментарий «на полях» и ссылки на действующих лиц.
        </p>
      </div>
    </section>`;
}

function renderChapterMain(ch, index) {
  const prev = index > 0 ? readingPages[index - 1] : null;
  const next = index < readingPages.length - 1 ? readingPages[index + 1] : null;

  const parasHtml = ch.paragraphs
    .map((p, i) => `        <p${i === 0 ? ' class="lead-para"' : ''}>${formatInline(p)}</p>`)
    .join('\n');

  let insertBlock = '';
  if (ch.scene) {
    const lines = ch.scene.lines.map((l) => `          <p>${formatInline(l)}</p>`).join('\n');
    insertBlock = `
        <aside class="key-scene" aria-label="${escapeHtml(ch.scene.eyebrow)}">
          <p class="block-eyebrow">${escapeHtml(ch.scene.eyebrow)}</p>
          <p class="key-scene-title">${escapeHtml(ch.scene.title)}</p>
${lines}
        </aside>`;
  } else if (ch.epistle) {
    const lines = ch.epistle.paragraphs.map((l) => `          <p>${formatInline(l)}</p>`).join('\n');
    insertBlock = `
        <aside class="epistle" aria-label="${escapeHtml(ch.epistle.eyebrow)}">
          <span class="epistle-seal" aria-hidden="true">${escapeHtml(ch.epistle.seal)}</span>
          <p class="block-eyebrow">${escapeHtml(ch.epistle.eyebrow)}</p>
          <p class="epistle-dateline">${escapeHtml(ch.epistle.dateline)}</p>
          <p class="epistle-salutation">${escapeHtml(ch.epistle.salutation)}</p>
${lines}
          <p class="epistle-sign">${escapeHtml(ch.epistle.sign)}</p>
        </aside>`;
  }

  const margHtml = ch.marginalia
    ? `
      <details class="marginalia">
        <summary>${escapeHtml(ch.marginalia.title)}</summary>
        <div class="marginalia-body">
${ch.marginalia.paragraphs.map((p) => `          <p>${formatInline(p)}</p>`).join('\n')}
        </div>
      </details>`
    : '';

  const castHtml = ch.cast && ch.cast.length
    ? `
      <section class="cast-strip" aria-label="Действующие лица и места">
        <h2>В этой главе</h2>
        <div class="cast-chips">
${ch.cast.map((c) => `          <a class="cast-chip" href="personazhi.html#${c.id}">${escapeHtml(c.label)}</a>`).join('\n')}
        </div>
      </section>`
    : '';

  const labelLine =
    ch.id === 'posleslovie'
      ? `Послесловие · ${ch.origRange}`
      : `${ch.volumeLabel} · Глава ${parseInt(ch.num, 10)} (${ch.origRange})`;

  return `    <article class="reading-shell">
      <div class="chapter-crumbs">
        <nav aria-label="Навигация по разделам">
          <a href="index.html">Оглавление</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(ch.volumeLabel)}</span>
          <span aria-hidden="true">·</span>
          <span>${escapeHtml(ch.origRange)}</span>
        </nav>
        <span>${index + 1} из ${readingPages.length} · ~${escapeHtml(ch.readTime)}</span>
      </div>

      <header class="chapter-header">
        <p class="chapter-label">${escapeHtml(labelLine)}</p>
        <h1>${escapeHtml(ch.title)}</h1>
        <p class="chapter-setting">${escapeHtml(ch.setting)}</p>
        ${renderFleuron(ch.fleuron)}
      </header>

      <blockquote class="chapter-epigraph">${escapeHtml(ch.epigraph)}</blockquote>

      <div class="prose" lang="ru">
${parasHtml}
${insertBlock}
      </div>
${margHtml}
${castHtml}

      <div class="chapter-actions">
        <button type="button" class="action-toggle" data-toggle-read aria-pressed="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <span>Отметить прочитанным</span>
        </button>
        <button type="button" class="action-toggle" data-toggle-bookmark aria-pressed="false">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
          <span>Поставить закладку</span>
        </button>
      </div>

      <nav class="pager" aria-label="Переход между главами">
        ${
          prev
            ? `<a class="pager-link" href="${prev.file}">
          <span class="pager-dir">← Предыдущая</span>
          <span class="pager-title">${escapeHtml(prev.title)}</span>
        </a>`
            : `<a class="pager-link" href="index.html">
          <span class="pager-dir">← К обложке</span>
          <span class="pager-title">Оглавление романа</span>
        </a>`
        }
        <a class="pager-link pager-center" href="index.html">Оглавление</a>
        ${
          next
            ? `<a class="pager-link pager-next" href="${next.file}">
          <span class="pager-dir">Следующая →</span>
          <span class="pager-title">${escapeHtml(next.title)}</span>
        </a>`
            : `<a class="pager-link pager-next" href="pisma.html">
          <span class="pager-dir">Далее →</span>
          <span class="pager-title">Письма романа</span>
        </a>`
        }
      </nav>
      <p class="kbd-hint">Для перелистывания глав можно пользоваться клавишами ← и →</p>
    </article>`;
}

function renderLettersMain() {
  const entries = lettersArchive
    .map(
      (item) => `        <article class="letter-entry" id="${item.id}" data-volume="${item.volume}">
          <div class="epistle">
            <span class="epistle-seal" aria-hidden="true">${escapeHtml(item.seal)}</span>
            <p class="block-eyebrow">${escapeHtml(item.volumeName)} · ${escapeHtml(item.title)}</p>
            <p class="epistle-dateline">${escapeHtml(item.dateline)}</p>
            <p class="epistle-salutation">${escapeHtml(item.salutation)}</p>
${item.paragraphs.map((p) => `            <p>${formatInline(p)}</p>`).join('\n')}
            <p class="epistle-sign">${escapeHtml(item.sign)}</p>
            <div class="letter-foot">
              <span>${escapeHtml(item.note)}</span>
              <a href="${item.chapterFile}">${escapeHtml(item.chapterLabel)} →</a>
            </div>
          </div>
        </article>`
    )
    .join('\n');

  return `    <div class="container-wide" id="letters-page">
      <header class="page-intro">
        <p class="kicker">Эпистолярный архив</p>
        <h1>Письма романа</h1>
        <p>
          В «Гордости и предубеждении» герои обмениваются более чем сорока письмами — след первоначального замысла, когда книга писалась как роман в переписке. Здесь собраны восемь ключевых посланий, меняющих ход судьбы, с сохранением характерного голоса каждого отправителя.
        </p>
      </header>

      <div class="controls-bar">
        <div class="filter-pills" role="group" aria-label="Фильтр писем по томам">
          <button type="button" class="filter-pill" data-letter-filter="all" aria-pressed="true">Все письма (8)</button>
          <button type="button" class="filter-pill" data-letter-filter="vol1" aria-pressed="false">Том I</button>
          <button type="button" class="filter-pill" data-letter-filter="vol2" aria-pressed="false">Том II</button>
          <button type="button" class="filter-pill" data-letter-filter="vol3" aria-pressed="false">Том III</button>
        </div>
        <a class="btn-secondary" href="index.html">← Оглавление</a>
      </div>

      <div class="letters-stack prose" lang="ru">
${entries}
      </div>
    </div>`;
}

function renderCharactersMain() {
  const sections = characterGroups
    .map(
      (grp) => `      <section class="glossary-section" data-group="${grp.id}">
        <h2>${escapeHtml(grp.title)}</h2>
        <div class="character-grid">
${grp.items
  .map(
    (c) => `          <article class="character-card" id="${c.id}">
            <div class="character-top">
              <h3>${escapeHtml(c.name)}</h3>
              <span class="character-role">${escapeHtml(c.role)}</span>
            </div>
            <p>${escapeHtml(c.desc)}</p>
            ${c.quote ? `<p class="character-quote">${escapeHtml(c.quote)}</p>` : ''}
          </article>`
  )
  .join('\n')}
        </div>
      </section>`
    )
    .join('\n');

  return `    <div class="container-wide" id="characters-page">
      <header class="page-intro">
        <p class="kicker">Справочник издания</p>
        <h1>Герои и поместья</h1>
        <p>
          Портреты главных действующих лиц, семейные связи, доходы и ключевые усадьбы романа. Нажмите на точку на карте или воспользуйтесь быстрым поиском.
        </p>
      </header>

      <section class="map-panel" aria-label="Карта мест действия">
        <h2>География романа</h2>
        <p>Пунктиром показаны главные поездки Элизабет весной и летом 1812 года; красной линией — дорога беглецов из Брайтона к столице. Названия на схеме ведут к описаниям ниже.</p>
        ${renderEnglandMap()}
      </section>

      <div class="controls-bar">
        <div class="filter-pills" role="group" aria-label="Фильтр по семействам и местам">
          <button type="button" class="filter-pill" data-char-filter="all" aria-pressed="true">Все</button>
          <button type="button" class="filter-pill" data-char-filter="longbourn-family" aria-pressed="false">Беннеты</button>
          <button type="button" class="filter-pill" data-char-filter="netherfield-pemberley" aria-pressed="false">Пемберли и Незерфилд</button>
          <button type="button" class="filter-pill" data-char-filter="rosings-kent" aria-pressed="false">Розингс</button>
          <button type="button" class="filter-pill" data-char-filter="meryton-london" aria-pressed="false">Меритон и Лондон</button>
          <button type="button" class="filter-pill" data-char-filter="estates" aria-pressed="false">Поместья</button>
        </div>
        <label class="sr-only" for="character-search">Поиск по имени или поместью</label>
        <input class="search-field" id="character-search" type="search" placeholder="Найти героя или место…" autocomplete="off"/>
      </div>

${sections}
      <p class="empty-search" id="characters-empty" hidden>По вашему запросу ничего не найдено. Попробуйте очистить строку поиска или выбрать раздел «Все».</p>
    </div>`;
}

function renderAboutMain() {
  const rows = incomeRows
    .map(
      (r) => `          <tr>
            <td>${escapeHtml(r.who)}</td>
            <td class="income-sum">${escapeHtml(r.sum)}</td>
            <td>${escapeHtml(r.note)}</td>
          </tr>`
    )
    .join('\n');

  const events = timelineEvents
    .map(
      (e) => `          <li>
            <span class="timeline-date">${escapeHtml(e.date)}</span>
            <span class="timeline-text">${escapeHtml(e.text)}</span>
          </li>`
    )
    .join('\n');

  return `    <article class="reading-shell">
      <header class="page-intro" style="padding-top:10px;">
        <p class="kicker">О книге и эпохе</p>
        <h1>Мир «Гордости и предубеждения»</h1>
        <p>
          Короткий путеводитель по биографии автора, деньгам эпохи Регентства и календарю событий, помогающий читать роман в его историческом воздухе.
        </p>
      </header>

      <section class="essay-block">
        <h2>Джейн Остин</h2>
        <p>
          Джейн Остин (16 декабря 1775, Стивентон — 18 июля 1817, Уинчестер) — английская писательница, проведшая почти всю жизнь в кругу большой семьи сельского священника в Хэмпшире, Бате и Чотоне. Она не посещала столичных литературных салонов и никогда не выходила замуж, сознательно выбрав тихую наблюдательность — «три или четыре семьи в деревенской округе», как сама однажды назвала идеальный предмет для романа.
        </p>
        <p>
          За сорок один год жизни она завершила шесть великих романов: «Чувство и чувствительность» (1811), «Гордость и предубеждение» (1813), «Мэнсфилд-парк» (1814), «Эмма» (1815), а также изданные посмертно «Нортенгерское аббатство» и «Доводы рассудка» (1818). Все прижизненные книги выходили анонимно.
        </p>
      </section>

      <section class="essay-block">
        <h2>Деньги, брак и майорат</h2>
        <p>
          Современному читателю бесконечные разговоры героев о фунтах стерлингов и приданом иногда кажутся меркантильными. Но для образованной женщины начала XIX века, лишённой права владеть наследственной землёй по майорату и закрытой почти от всех профессий (кроме тяжёлой и низкооплачиваемой службы гувернанткой), брак был единственным способом сохранить дом и достоинство.
        </p>
        <table class="income-table">
          <thead>
            <tr>
              <th>Положение или герой</th>
              <th>Годовой доход</th>
              <th>Значение в обществе</th>
            </tr>
          </thead>
          <tbody>
${rows}
          </tbody>
        </table>
      </section>

      <section class="essay-block">
        <h2>Хронология событий</h2>
        <p>
          Действие романа удивительно точно выстроено по временам года — исследовательская традиция соотносит его с реальным календарём 1811–1812 годов: от ранней осени первого бала до второй, примиряющей осени.
        </p>
        <ol class="timeline">
${events}
        </ol>
      </section>

      <section class="essay-block">
        <h2>Удобство чтения</h2>
        <p>
          Через кнопку «Аа» в верхней строке можно выбрать дневную бумажную тему, мягкую сепию или спокойную ночную палитру, изменить кегль, межстрочный интервал, гарнитуру и выравнивание текста. Значок ленты закрепляет закладку на текущей строке прокрутки, а все прочитанные главы отмечаются в оглавлении автоматически. Настройки и закладки хранятся только в памяти вашего устройства.
        </p>
        <p>
          Оригинальный английский текст романа 1813 года является общественным достоянием. Страницы настоящего многостраничного издания содержат авторское литературное изложение по эпизодам, ключевые сцены, письма и справочные примечания, не воспроизводя охраняемых русских переводов.
        </p>
      </section>

      <nav class="pager" aria-label="Быстрые переходы">
        <a class="pager-link" href="index.html">
          <span class="pager-dir">← Раздел</span>
          <span class="pager-title">Оглавление</span>
        </a>
        <a class="pager-link pager-center" href="personazhi.html">Герои</a>
        <a class="pager-link pager-next" href="01-longborn.html">
          <span class="pager-dir">Читать →</span>
          <span class="pager-title">Глава 1. Незерфилд сдан</span>
        </a>
      </nav>
    </article>`;
}

function renderDocument(opts) {
  const {
    id,
    file,
    kind,
    navKey,
    title,
    docTitle,
    description,
    meta = '',
    prev = '',
    next = '',
    main,
    inlineCss = '',
    inlineJs = '',
    bundleJson = ''
  } = opts;

  const navItems = [
    { href: 'index.html', label: 'Оглавление' },
    { href: 'pisma.html', label: 'Письма' },
    { href: 'personazhi.html', label: 'Герои и поместья' },
    { href: 'o-knige.html', label: 'О романе' }
  ];

  const desktopNav = navItems
    .map((n) => `          <a href="${n.href}"${navKey === n.href ? ' aria-current="page"' : ''}>${n.label}</a>`)
    .join('\n');

  const mobileNav = navItems
    .map((n) => `        <a href="${n.href}"${navKey === n.href ? ' aria-current="page"' : ''}>${n.label}</a>`)
    .join('\n');

  const styleBlock = inlineCss
    ? `  <style>\n${inlineCss}\n  </style>`
    : `  <link rel="stylesheet" href="css/reader.css">`;

  const bundleBlock = bundleJson
    ? `\n  <script id="edition-bundle" type="application/json">${bundleJson}</script>`
    : '';

  const scriptBlock = inlineJs
    ? `  <script>\n${inlineJs}\n  </script>`
    : `  <script src="js/reader.js" defer></script>`;

  const preloadTheme = `<script>(function(){try{var g=function(k){var v=localStorage.getItem('austen_pp_'+k);return v===null?null:JSON.parse(v);};var r=document.documentElement;var t=g('theme');if(t)r.setAttribute('data-theme',t);var f=g('fontFamily');if(f)r.setAttribute('data-font',f);var a=g('align');if(a)r.setAttribute('data-align',a);var s=g('fontSize');if(s)r.style.setProperty('--reading-size',s+'px');var l=g('lineHeight');if(l)r.style.setProperty('--reading-leading',String(l));}catch(e){}})();</script>`;

  return `<!doctype html>
<html lang="ru" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(docTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  ${preloadTheme}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=PT+Sans:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
${styleBlock}
</head>
<body data-page-id="${id}" data-page-file="${file}" data-page-kind="${kind}" data-page-title="${escapeHtml(title)}" data-page-meta="${escapeHtml(meta)}" data-prev="${prev}" data-next="${next}">
  <a class="skip-link" href="#main-content">Перейти к тексту</a>

  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="index.html">
        <span class="brand-monogram" aria-hidden="true">Г·П</span>
        <span class="brand-title">Гордость и предубеждение</span>
      </a>

      <nav class="site-nav" aria-label="Основная навигация">
${desktopNav}
      </nav>

      <div class="header-tools">
        <button type="button" class="tool-btn" id="header-bookmark-toggle" aria-pressed="false" aria-label="Поставить закладку" title="Закладка на текущей странице"${kind !== 'chapter' ? ' hidden' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
          </svg>
        </button>

        <button type="button" class="tool-btn" id="bookmarks-open" aria-label="Открыть список закладок" title="Закладки">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
          <span class="tool-label">Закладки</span>
          <span class="badge-count" id="bookmarks-count" data-count="0"></span>
        </button>

        <button type="button" class="tool-btn" id="settings-toggle" aria-expanded="false" aria-controls="reader-popover" aria-label="Настройки чтения" title="Шрифт и тема">
          <span class="tool-font-glyph" aria-hidden="true">Аа</span>
        </button>

        <button type="button" class="tool-btn menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="Меню разделов">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
            <line x1="4" y1="7" x2="20" y2="7"/>
            <line x1="4" y1="12" x2="20" y2="12"/>
            <line x1="4" y1="17" x2="20" y2="17"/>
          </svg>
        </button>
      </div>
    </div>

    <nav class="mobile-nav" id="mobile-nav" aria-label="Мобильное меню">
${mobileNav}
    </nav>

    <div class="progress-track" aria-hidden="true">
      <div class="progress-bar" id="reading-progress-bar"></div>
    </div>
  </header>

  <div class="reader-popover" id="reader-popover" role="dialog" aria-label="Оформление чтения">
    <div class="popover-group">
      <div class="popover-label"><span>Тема бумаги</span></div>
      <div class="theme-grid">
        <button type="button" class="theme-choice" data-set-theme="light" aria-pressed="true">Дневная</button>
        <button type="button" class="theme-choice" data-set-theme="sepia" aria-pressed="false">Сепия</button>
        <button type="button" class="theme-choice" data-set-theme="dark" aria-pressed="false">Ночная</button>
      </div>
    </div>

    <div class="popover-group">
      <div class="popover-label"><span>Размер шрифта</span></div>
      <div class="size-row">
        <button type="button" class="size-step" data-size-step="-1" aria-label="Уменьшить шрифт">А−</button>
        <span class="size-readout" id="font-size-readout">19 пт</span>
        <button type="button" class="size-step" data-size-step="1" aria-label="Увеличить шрифт">А+</button>
      </div>
    </div>

    <div class="popover-group">
      <div class="popover-label"><span>Гарнитура</span></div>
      <div class="seg-row">
        <button type="button" class="seg-btn" data-set-font="serif" aria-pressed="true">Книжная</button>
        <button type="button" class="seg-btn" data-set-font="classic" aria-pressed="false">Антиква</button>
        <button type="button" class="seg-btn" data-set-font="sans" aria-pressed="false">Гротеск</button>
      </div>
    </div>

    <div class="popover-group">
      <div class="popover-label"><span>Интервал строк</span></div>
      <div class="seg-row">
        <button type="button" class="seg-btn" data-set-leading="1.58" aria-pressed="false">Плотнее</button>
        <button type="button" class="seg-btn" data-set-leading="1.78" aria-pressed="true">Средне</button>
        <button type="button" class="seg-btn" data-set-leading="1.98" aria-pressed="false">Просторно</button>
      </div>
    </div>

    <div class="popover-group">
      <div class="popover-label"><span>Выравнивание</span></div>
      <div class="seg-row">
        <button type="button" class="seg-btn" data-set-align="left" aria-pressed="true">По левому</button>
        <button type="button" class="seg-btn" data-set-align="justify" aria-pressed="false">По ширине</button>
      </div>
    </div>
  </div>

  <div class="drawer-backdrop" id="drawer-backdrop"></div>
  <aside class="bookmarks-drawer" id="bookmarks-drawer" role="dialog" aria-modal="true" aria-label="Закладки и содержание">
    <div class="drawer-head">
      <div class="drawer-tabs" role="tablist" aria-label="Раздел панели">
        <button type="button" class="drawer-tab" role="tab" data-drawer-tab="bookmarks" aria-selected="true">Закладки</button>
        <button type="button" class="drawer-tab" role="tab" data-drawer-tab="toc" aria-selected="false">Содержание</button>
      </div>
      <button type="button" class="drawer-close" data-close-drawer aria-label="Закрыть панель">&times;</button>
    </div>
    <div class="drawer-body" id="bookmarks-content"></div>
    <div class="drawer-foot">
      <span id="drawer-read-tally">Прочитано: 0 из 19</span>
      <button type="button" class="text-link-btn" id="reset-progress-btn">Сбросить</button>
    </div>
  </aside>

  <main id="main-content">
${main}
  </main>

  <footer class="site-footer">
    <div class="container-wide footer-inner">
      <p><strong>«Гордость и предубеждение»</strong> (Pride and Prejudice) — Джейн Остин, 1813. Многостраничное читальное издание: три тома, восемнадцать глав с ключевыми сценами, послесловие, письма романа и словарь героев.</p>
      <p>Английский оригинал находится в общественном достоянии; страницы издания содержат редакционное литературное изложение, письма и исторические комментарии. Темы оформления, размер шрифта и закладки сохраняются локально и работают без подключения к сети.</p>
      <nav class="footer-nav" aria-label="Навигация в подвале">
        <a href="index.html">Оглавление</a>
        <a href="01-longborn.html">Начало чтения</a>
        <a href="posleslovie.html">Послесловие</a>
        <a href="pisma.html">Письма</a>
        <a href="personazhi.html">Герои и поместья</a>
        <a href="o-knige.html">О романе</a>
      </nav>
    </div>
  </footer>

  <div class="reader-toast" id="reader-toast" role="status" aria-live="polite"></div>${bundleBlock}
${scriptBlock}
</body>
</html>
`;
}

function buildAll() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const pages = [];

  // Главная
  pages.push({
    id: 'index',
    file: 'index.html',
    kind: 'index',
    navKey: 'index.html',
    title: 'Гордость и предубеждение',
    docTitle: 'Гордость и предубеждение — Джейн Остин',
    description: 'Многостраничное читальное издание романа Джейн Остин «Гордость и предубеждение» (1813): три тома, восемнадцать глав, письма, словарь героев и послесловие.',
    main: renderIndexMain()
  });

  // 18 глав + послесловие
  readingPages.forEach((ch, idx) => {
    const prev = idx > 0 ? readingPages[idx - 1].file : 'index.html';
    const next = idx < readingPages.length - 1 ? readingPages[idx + 1].file : 'pisma.html';
    pages.push({
      id: ch.id,
      file: ch.file,
      kind: 'chapter',
      navKey: 'index.html',
      title: ch.title,
      meta: `${ch.volumeLabel} · ${ch.origRange}`,
      prev,
      next,
      docTitle: `${ch.title} — Гордость и предубеждение — Джейн Остин`,
      description: ch.shortDesc,
      main: renderChapterMain(ch, idx)
    });
  });

  // Письма
  pages.push({
    id: 'pisma',
    file: 'pisma.html',
    kind: 'info',
    navKey: 'pisma.html',
    title: 'Письма романа',
    docTitle: 'Письма романа — Гордость и предубеждение — Джейн Остин',
    description: 'Восемь поворотных писем из романа Джейн Остин «Гордость и предубеждение» с комментариями и ссылками на главы.',
    main: renderLettersMain()
  });

  // Герои и поместья
  pages.push({
    id: 'personazhi',
    file: 'personazhi.html',
    kind: 'info',
    navKey: 'personazhi.html',
    title: 'Герои и поместья',
    docTitle: 'Герои и поместья — Гордость и предубеждение — Джейн Остин',
    description: 'Справочник действующих лиц и поместий романа «Гордость и предубеждение» с поиском и географической схемой.',
    main: renderCharactersMain()
  });

  // О романе
  pages.push({
    id: 'o-knige',
    file: 'o-knige.html',
    kind: 'info',
    navKey: 'o-knige.html',
    title: 'О романе и эпохе',
    docTitle: 'О романе и эпохе — Гордость и предубеждение — Джейн Остин',
    description: 'Джейн Остин, доходы и майорат эпохи Регентства, хронология событий 1811–1813 годов и заметка об издании.',
    main: renderAboutMain()
  });

  // 1. Записываем 22 самостоятельных файла в public/
  const siblingPages = pages.filter((p) => p.file !== 'index.html');
  for (const page of siblingPages) {
    const outPath = path.join(PUBLIC_DIR, page.file);
    fs.writeFileSync(outPath, renderDocument(page), 'utf8');
  }

  // 2. Собираем резервный архив для корневого index.html на случай изолированного предпросмотра одного файла
  const bundle = {};
  for (const page of pages) {
    bundle[page.file] = {
      id: page.id,
      kind: page.kind,
      navKey: page.navKey,
      title: page.title,
      docTitle: page.docTitle,
      meta: page.meta || '',
      prev: page.prev || '',
      next: page.next || '',
      main: page.main
    };
  }
  const safeJson = JSON.stringify(bundle).replace(/<\/script>/gi, '<\\/script>');
  const cssSource = fs.readFileSync(path.join(PUBLIC_DIR, 'css', 'reader.css'), 'utf8');
  const jsSource = fs.readFileSync(path.join(PUBLIC_DIR, 'js', 'reader.js'), 'utf8');

  const indexPage = pages.find((p) => p.file === 'index.html');
  const rootHtml = renderDocument({
    ...indexPage,
    inlineCss: cssSource,
    inlineJs: jsSource,
    bundleJson: safeJson
  });
  fs.writeFileSync(path.join(ROOT, 'index.html'), rootHtml, 'utf8');

  console.log(`Собрано страниц: ${pages.length} (index.html + ${siblingPages.length} файлов в public/)`);
}

buildAll();
