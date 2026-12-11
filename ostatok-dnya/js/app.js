/* «Остаток дня» — общий скрипт: шапка, оглавление, настройки чтения, прогресс */
(() => {
  'use strict';

  const CHAPTERS = [
    { id: 'prologue', file: 'prologue.html', title: 'Пролог', meta: 'Июль 1956 · Дарлингтон-холл' },
    { id: 'day1-evening', file: 'day-1-evening.html', title: 'Первый день. Вечер', meta: 'Солсбери' },
    { id: 'day2-morning', file: 'day-2-morning.html', title: 'Второй день. Утро', meta: 'Солсбери' },
    { id: 'day2-afternoon', file: 'day-2-afternoon.html', title: 'Второй день. После полудня', meta: 'Мортимерз-Понд, Дорсет' },
    { id: 'day3-morning', file: 'day-3-morning.html', title: 'Третий день. Утро', meta: 'Тонтон, Сомерсет' },
    { id: 'day3-evening', file: 'day-3-evening.html', title: 'Третий день. Вечер', meta: 'Москомб, близ Тавистока, Девон' },
    { id: 'day4-afternoon', file: 'day-4-afternoon.html', title: 'Четвёртый день. После полудня', meta: 'Литтл-Комптон, Корнуолл' },
    { id: 'day6-evening', file: 'day-6-evening.html', title: 'Шестой день. Вечер', meta: 'Уэймут' }
  ];

  const DEFAULTS = { theme: 'light', font: 'serif', measure: 'medium', size: 19 };
  const KEYS = { settings: 'rds-settings', progress: 'rds-progress', last: 'rds-last' };
  const SIZE_MIN = 15;
  const SIZE_MAX = 28;

  const body = document.body;
  const page = body.dataset.page || '';
  const chapterId = body.dataset.chapter || '';
  const chapterIndex = CHAPTERS.findIndex(c => c.id === chapterId);
  const isReader = chapterIndex !== -1;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const byId = id => document.getElementById(id);

  const store = {
    get(key, fallback) {
      try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null || value === undefined ? fallback : value;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* хранилище недоступно — просто работаем без сохранения */
      }
    }
  };

  let settings = Object.assign({}, DEFAULTS, store.get(KEYS.settings, {}));

  /* ---------- Настройки ---------- */
  function applySettings() {
    const root = document.documentElement;
    root.dataset.theme = settings.theme;
    root.dataset.font = settings.font;
    root.dataset.measure = settings.measure;
    root.style.setProperty('--reader-size', settings.size + 'px');
  }

  function syncSettingsUI() {
    $$('[data-set]').forEach(btn => {
      btn.classList.toggle('is-active', settings[btn.dataset.set] === btn.dataset.value);
    });
    const label = byId('size-val');
    if (label) label.textContent = settings.size + ' px';
  }

  function saveSettings() {
    store.set(KEYS.settings, settings);
    applySettings();
    syncSettingsUI();
  }

  /* ---------- Панели ---------- */
  function closeAll() {
    byId('drawer').classList.remove('open');
    byId('settings').classList.remove('open');
    byId('overlay').classList.remove('open');
  }

  function togglePanel(name) {
    const el = byId(name);
    const willOpen = !el.classList.contains('open');
    closeAll();
    if (willOpen) {
      el.classList.add('open');
      if (name === 'drawer') byId('overlay').classList.add('open');
    }
  }

  /* ---------- Сборка шапки, оглавления и подвала ---------- */
  function buildChrome() {
    const lastId = store.get(KEYS.last, null);
    const lastChapter = CHAPTERS.find(c => c.id === lastId) || CHAPTERS[0];

    const navItems = [
      { id: 'home', href: 'index.html', title: 'Главная' },
      { id: 'reader', href: lastChapter.file, title: 'Читать' },
      { id: 'about-book', href: 'about-book.html', title: 'О романе' },
      { id: 'about-author', href: 'about-author.html', title: 'Об авторе' },
      { id: 'characters', href: 'characters.html', title: 'Персонажи' },
      { id: 'themes', href: 'themes.html', title: 'Темы' }
    ];
    const isActive = item => item.id === page || (item.id === 'reader' && isReader);

    const topLinks = navItems
      .map(i => `<a class="nav-link${isActive(i) ? ' is-active' : ''}" href="${i.href}">${i.title}</a>`)
      .join('');

    const drawerLinks = navItems
      .map(i => `<a class="drawer-link${isActive(i) ? ' is-active' : ''}" href="${i.href}">${i.title}</a>`)
      .join('');

    const tocLinks = CHAPTERS
      .map((c, i) => `
        <a class="toc-item${i === chapterIndex ? ' is-active' : ''}" href="${c.file}">
          <span class="toc-num">${i === 0 ? '—' : i}</span>
          <span class="toc-text"><span class="toc-title">${c.title}</span><span class="toc-meta">${c.meta}</span></span>
          <span class="toc-pct" data-pct-id="${c.id}"></span>
        </a>`)
      .join('');

    const segButtons = (key, options) => options
      .map(([value, label]) => `<button type="button" class="seg-btn" data-set="${key}" data-value="${value}">${label}</button>`)
      .join('');

    const progressHtml = isReader
      ? '<div class="progress" aria-hidden="true"><div class="progress-bar" id="progress-bar"></div></div>'
      : '';

    body.insertAdjacentHTML('afterbegin', `
      ${progressHtml}
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href="index.html">Остаток дня</a>
          <nav class="topnav" aria-label="Разделы сайта">${topLinks}</nav>
          <div class="topbar-actions">
            <button type="button" class="btn" data-toggle="settings" aria-label="Настройки чтения">Аа</button>
            <button type="button" class="btn" data-toggle="drawer" aria-label="Содержание">☰ <span class="btn-label">Содержание</span></button>
          </div>
        </div>
      </header>

      <div class="overlay" id="overlay"></div>

      <aside class="drawer" id="drawer" aria-label="Содержание">
        <div class="drawer-head">
          <strong>Содержание</strong>
          <button type="button" class="btn" data-close aria-label="Закрыть">✕</button>
        </div>
        <div class="drawer-body">
          <p class="drawer-label">Разделы сайта</p>
          <nav class="drawer-links">${drawerLinks}</nav>
          <p class="drawer-label">Части романа</p>
          <nav class="toc">${tocLinks}</nav>
        </div>
      </aside>

      <div class="settings-panel" id="settings" role="dialog" aria-label="Настройки чтения">
        <div class="set-row">
          <span>Размер текста</span>
          <div class="seg size-seg">
            <button type="button" class="seg-btn" data-size="-1" aria-label="Уменьшить текст">A−</button>
            <span class="size-val" id="size-val"></span>
            <button type="button" class="seg-btn" data-size="1" aria-label="Увеличить текст">A+</button>
          </div>
        </div>
        <div class="set-row">
          <span>Шрифт</span>
          <div class="seg">${segButtons('font', [['serif', 'С засечками'], ['sans', 'Без засечек']])}</div>
        </div>
        <div class="set-row">
          <span>Ширина строки</span>
          <div class="seg">${segButtons('measure', [['narrow', 'Узкая'], ['medium', 'Средняя'], ['wide', 'Широкая']])}</div>
        </div>
        <div class="set-row">
          <span>Тема</span>
          <div class="seg">${segButtons('theme', [['light', 'Светлая'], ['sepia', 'Сепия'], ['dark', 'Тёмная']])}</div>
        </div>
      </div>
    `);

    let tail = '';

    if (isReader) {
      const prev = CHAPTERS[chapterIndex - 1];
      const next = CHAPTERS[chapterIndex + 1];
      tail += `
        <nav class="chapter-nav" aria-label="Переход между главами">
          <div class="container chapter-nav-inner">
            ${prev
              ? `<a class="cn-prev" href="${prev.file}"><small>← Назад</small>${prev.title}</a>`
              : '<span></span>'}
            ${next
              ? `<a class="cn-next" href="${next.file}"><small>Далее →</small>${next.title}</a>`
              : '<a class="cn-next" href="index.html"><small>Конец романа</small>На главную</a>'}
          </div>
        </nav>`;
    }

    tail += `
      <footer class="site-footer">
        <div class="container">
          Путеводитель по роману Кадзуо Исигуро «Остаток дня»: пересказ, разбор и удобное чтение.
          Авторский текст романа защищён авторским правом.
        </div>
      </footer>`;

    body.insertAdjacentHTML('beforeend', tail);
  }

  /* ---------- Прогресс чтения ---------- */
  function scrollPercent() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return 1;
    return Math.min(1, Math.max(0, window.scrollY / max));
  }

  let saveTimer = 0;
  function saveReading(pct) {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      const all = store.get(KEYS.progress, {});
      const prev = all[chapterId] || { pos: 0, max: 0 };
      all[chapterId] = { pos: pct, max: Math.max(prev.max || 0, pct) };
      store.set(KEYS.progress, all);
    }, 250);
  }

  let frame = 0;
  function onScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!isReader) return;
      const pct = scrollPercent();
      const bar = byId('progress-bar');
      if (bar) bar.style.width = (pct * 100).toFixed(1) + '%';
      saveReading(pct);
    });
  }

  function renderTocProgress() {
    const progress = store.get(KEYS.progress, {});
    $$('[data-pct-id]').forEach(el => {
      const entry = progress[el.dataset.pctId];
      const done = Math.round(((entry && entry.max) || 0) * 100);
      el.textContent = done >= 95 ? '✓' : done > 0 ? done + '%' : '';
    });
  }

  function toast(text) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${text}</span><button type="button" class="toast-btn">В начало</button>`;
    document.body.appendChild(el);
    el.querySelector('.toast-btn').addEventListener('click', () => window.scrollTo(0, 0));
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 350);
    }, 5000);
  }

  function restorePosition(entry) {
    if (!entry || location.hash) return;
    if (entry.pos <= 0.02 || entry.pos >= 0.95) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo(0, entry.pos * max);
    toast('Продолжили с места остановки');
  }

  /* ---------- Страница читалки ---------- */
  function initReader() {
    store.set(KEYS.last, chapterId);
    const prose = $('.prose');
    const rt = $('[data-read-time]');
    if (prose && rt) {
      const words = prose.textContent.trim().split(/\s+/).length;
      rt.textContent = '≈ ' + Math.max(1, Math.round(words / 200)) + ' мин чтения';
    }
  }

  /* ---------- Главная страница ---------- */
  function renderHome() {
    const progress = store.get(KEYS.progress, {});

    const cont = byId('continue');
    if (cont) {
      const last = CHAPTERS.find(c => c.id === store.get(KEYS.last, null));
      cont.innerHTML = last
        ? `<div>
             <p class="eyebrow">Продолжить чтение</p>
             <h3>${last.title}</h3>
             <p class="muted">${last.meta}</p>
           </div>
           <a class="btn btn-primary" href="${last.file}">Продолжить</a>`
        : `<div>
             <p class="eyebrow">Начать чтение</p>
             <h3>Пролог</h3>
             <p class="muted">Июль 1956 · Дарлингтон-холл</p>
           </div>
           <a class="btn btn-primary" href="prologue.html">Читать</a>`;
      cont.hidden = false;
    }

    const list = byId('chapter-list');
    if (list) {
      list.innerHTML = CHAPTERS.map((c, i) => {
        const entry = progress[c.id];
        const done = Math.round(((entry && entry.max) || 0) * 100);
        const status = done >= 95 ? '✓' : done > 0 ? done + '%' : '';
        return `
          <a class="chapter-card" href="${c.file}">
            <span class="chapter-num">${i === 0 ? '—' : i}</span>
            <span class="chapter-info">
              <span class="chapter-title">${c.title}</span>
              <span class="chapter-meta">${c.meta}</span>
              <span class="bar"><span style="width:${done}%"></span></span>
            </span>
            <span class="chapter-status">${status}</span>
          </a>`;
      }).join('');
    }
  }

  /* ---------- События ---------- */
  function bindEvents() {
    document.addEventListener('click', e => {
      const toggle = e.target.closest('[data-toggle]');
      if (toggle) {
        togglePanel(toggle.dataset.toggle);
        return;
      }

      if (e.target.closest('[data-close], #overlay')) {
        closeAll();
        return;
      }

      const setBtn = e.target.closest('[data-set]');
      if (setBtn) {
        settings[setBtn.dataset.set] = setBtn.dataset.value;
        saveSettings();
        return;
      }

      const sizeBtn = e.target.closest('[data-size]');
      if (sizeBtn) {
        const next = settings.size + Number(sizeBtn.dataset.size);
        settings.size = Math.min(SIZE_MAX, Math.max(SIZE_MIN, next));
        saveSettings();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeAll();
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }

  /* ---------- Запуск ---------- */
  function init() {
    applySettings();

    const savedEntry = isReader
      ? (store.get(KEYS.progress, {})[chapterId] || null)
      : null;

    buildChrome();
    syncSettingsUI();
    bindEvents();
    renderTocProgress();

    if (page === 'home') renderHome();

    if (isReader) {
      initReader();
      onScroll();
      window.addEventListener('load', () => restorePosition(savedEntry));
    }
  }

  init();
})();
