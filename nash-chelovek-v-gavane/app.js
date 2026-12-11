/* Тихий архив — навигация, читательские настройки, закладки, поиск */
(function () {
  'use strict';

  const chapters = [
    { n: 1, slug: 'chapter-1.html', title: 'Пылесосы и предложение', short: 'Пылесосы и предложение', dek: 'Гавана, дорогая дочь и человек из Лондона, который предлагает работу.', minutes: 8 },
    { n: 2, slug: 'chapter-2.html', title: 'Сеть из воздуха', short: 'Сеть из воздуха', dek: 'Первые донесения, выдуманные агенты и деньги, на которые можно жить.', minutes: 7 },
    { n: 3, slug: 'chapter-3.html', title: 'Атомный пылесос', short: 'Атомный пылесос', dek: 'Чертёж, который перепутали с секретным оружием. Лондон ликует.', minutes: 7 },
    { n: 4, slug: 'chapter-4.html', title: 'Тень Рауля', short: 'Тень Рауля', dek: 'Беатрис, реальная смерть вымышленного пилота и цена красивой истории.', minutes: 8 },
    { n: 5, slug: 'chapter-5.html', title: 'Собака, которая выпила виски', short: 'Собака и виски', dek: 'Званый обед, отравленный стакан и гибель доктора Хассельбахера.', minutes: 9 },
    { n: 6, slug: 'chapter-6.html', title: 'Шашки, микроточка, Лондон', short: 'Шашки и Лондон', dek: 'Месть, признание и бюрократия, которая решает не наказывать, а наградить.', minutes: 9 }
  ];

  const pages = [
    { slug: 'index.html', title: 'Оглавление издания', section: 'Издание', desc: 'Обложка, аннотация и все шесть глав романа «Наш человек в Гаване».' },
    { slug: 'chapter-1.html', title: 'Глава 1. Пылесосы и предложение', section: 'Читать', desc: 'Как продавец пылесосов принял предложение британской разведки.' },
    { slug: 'chapter-2.html', title: 'Глава 2. Сеть из воздуха', section: 'Читать', desc: 'Выдуманные агенты и первые фальшивые донесения Уормолда.' },
    { slug: 'chapter-3.html', title: 'Глава 3. Атомный пылесос', section: 'Читать', desc: 'Чертёж пылесоса становится схемой секретной установки.' },
    { slug: 'chapter-4.html', title: 'Глава 4. Тень Рауля', section: 'Читать', desc: 'Приезд Беатрис и первая реальная смерть вокруг вымысла.' },
    { slug: 'chapter-5.html', title: 'Глава 5. Собака, которая выпила виски', section: 'Читать', desc: 'Отравленный виски, смерть Хассельбахера и решение мстить.' },
    { slug: 'chapter-6.html', title: 'Глава 6. Шашки, микроточка, Лондон', section: 'Читать', desc: 'Сегура, список агентов, поединок с Картером и финал в Лондоне.' },
    { slug: 'personazhi.html', title: 'Герои и голоса', section: 'Справочник', desc: 'Уормолд, Милли, Беатрис, Сегура, Хассельбахер, Готорн и другие.' },
    { slug: 'karta.html', title: 'Гавана на карте', section: 'Атлас', desc: 'Магазин, бар, приморский клуб, отель и ночные улицы романа.' },
    { slug: 'o-romane.html', title: 'О романе', section: 'Контекст', desc: 'Грин и разведка, Куба Батисты, темы, приём, экранизация.' },
    { slug: 'posleslovie.html', title: 'Послесловие', section: 'Контекст', desc: 'История публикации, название, автомобили, архив и источники.' }
  ];

  const LS = {
    theme: 'tihiy:theme',
    size: 'tihiy:size',
    saved: 'tihiy:saved',
    last: 'tihiy:last',
    read: 'tihiy:read'
  };

  const root = document.documentElement;
  const page = document.body.dataset.page || 'home';
  const chapterN = Number(document.body.dataset.chapter || 0);
  const currentChapter = chapters.find(c => c.n === chapterN);
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
      catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }
  };

  const icon = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 4.5h12v16l-6-4-6 4v-16Z"/></svg>',
    bookFlag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 4.5h12v16l-6-4-6 4v-16Z"/></svg>',
    bookmarkFilled: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4.5h12v16l-6-4-6 4v-16Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.4 8.4 0 1 0 20 14.5Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3.5 6h17M3.5 12h17M3.5 18h17"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.2 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5.5C7 3.8 9.6 3.8 12 6c2.4-2.2 5-2.2 8-.5v13c-3-1.7-5.6-1.7-8 .5-2.4-2.2-5-2.2-8-.5v-13Z"/><path d="M12 6v13"/></svg>',
    type: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 6.5h10M9 6.5V19M6.5 19h5M14 11h6M17 11v8M15 19h4"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9.5 14.5 14.5 9.5M7.5 17.5l-1 1a3.5 3.5 0 0 1-5-5l3-3a3.5 3.5 0 0 1 5 0M16.5 6.5l1-1a3.5 3.5 0 1 1 5 5l-3 3a3.5 3.5 0 0 1-5 0"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3.1 2.5-5.4 5.5-5.4s5.5 2.3 5.5 5.4M16 5.2a3.2 3.2 0 0 1 0 5.9M17.5 14.9c2 .5 3.5 2.4 3.5 4.6"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 9V3.5h10V9M7 17H4.5V9h15v8H17M7 13h10v7H7v-7Z"/></svg>'
  };

  const markSvg = `<svg class="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="22" stroke="currentColor" stroke-width="1.1"/><path d="M24 16.5v17M11 14.5c4.6-1.8 8.4-1.6 13 2 4.6-3.6 8.4-3.8 13-2v17c-4.6-1.8-8.4-1.6-13 2-4.6-3.6-8.4-3.8-13-2v-17Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/><path d="M24 9.5v3" stroke="currentColor" stroke-width="1.1"/></svg>`;

  function themeIcon() {
    return root.dataset.theme === 'night' ? icon.sun : icon.moon;
  }

  function savedList() {
    const raw = store.get(LS.saved, []);
    return Array.isArray(raw) ? raw.map(Number).filter(n => chapters.some(c => c.n === n)) : [];
  }

  function readList() {
    const raw = store.get(LS.read, []);
    return Array.isArray(raw) ? raw.map(Number) : [];
  }

  function savedCount() {
    const list = savedList();
    const n = list.length;
    document.querySelectorAll('.js-saved-count').forEach(el => {
      el.textContent = n;
      el.hidden = n === 0;
    });
    document.querySelectorAll('[data-open-saved]').forEach(el => {
      el.setAttribute('aria-label', n ? `Закладки: ${n}` : 'Закладки');
    });
  }

  function setTheme(theme) {
    const allowed = ['paper', 'sepia', 'night'];
    const next = allowed.includes(theme) ? theme : 'paper';
    if (next === 'paper') delete root.dataset.theme;
    else root.dataset.theme = next;
    store.set(LS.theme, next);
    document.querySelectorAll('[data-theme-set]').forEach(btn => {
      const active = btn.getAttribute('data-theme-set') === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('.js-theme-btn').forEach(btn => {
      btn.innerHTML = themeIcon();
      btn.setAttribute('aria-label', next === 'night' ? 'Включить светлую тему' : 'Включить ночную тему');
      btn.setAttribute('title', next === 'night' ? 'Светлая тема' : 'Ночная тема');
    });
  }

  function cycleTheme() {
    const order = ['paper', 'sepia', 'night'];
    const now = root.dataset.theme || 'paper';
    setTheme(order[(order.indexOf(now) + 1) % order.length]);
  }

  function applySize(delta) {
    const current = Number(store.get(LS.size, 19));
    const next = Math.min(24, Math.max(16, current + delta));
    store.set(LS.size, next);
    root.style.setProperty('--reader-size', next + 'px');
    document.querySelectorAll('.js-size-value').forEach(el => el.textContent = next + ' px');
    toast('Размер текста: ' + next + ' px');
  }

  function restoreSize() {
    const size = Math.min(24, Math.max(16, Number(store.get(LS.size, 19)) || 19));
    root.style.setProperty('--reader-size', size + 'px');
    document.querySelectorAll('.js-size-value').forEach(el => el.textContent = size + ' px');
  }

  function toast(message) {
    let el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = icon.check + '<span>' + message + '</span>';
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  /* ---------- верх страницы ---------- */
  function navItems() {
    return [
      { href: 'index.html', label: 'Издание', key: 'home' },
      { href: 'o-romane.html', label: 'О романе', key: 'about' },
      { href: 'personazhi.html', label: 'Герои', key: 'characters' },
      { href: 'karta.html', label: 'Гавана', key: 'map' },
      { href: 'posleslovie.html', label: 'Послесловие', key: 'afterword' }
    ];
  }

  function buildTop() {
    const mount = document.getElementById('site-top');
    if (!mount) return;
    const current = page === 'chapter' ? 'home' : page;
    const links = navItems();
    const header = `
      <div class="topline">
        <div class="container">
          <div class="topline-note"><span class="dot"></span><span>Тихий архив · издания для медленного чтения</span></div>
          <div class="topline-right">
            <span>Грэм Грин</span>
            <a href="o-romane.html">Роман · 1958</a>
          </div>
        </div>
      </div>
      <header class="site-header" id="site-header">
        <div class="container header-inner">
          <a class="brand" href="index.html" aria-label="Тихий архив — на главную">
            ${markSvg}
            <span class="brand-text"><span class="brand-name">ТИХИЙ АРХИВ</span><span class="brand-sub">издания для чтения</span></span>
          </a>
          <nav class="main-nav" aria-label="Основная навигация">
            ${links.map(l => `<a href="${l.href}"${l.key === current ? ' aria-current="page"' : ''}>${l.label}</a>`).join('')}
          </nav>
          <div class="header-tools">
            <button class="icon-btn" type="button" data-open-search aria-label="Поиск по изданию" title="Поиск (Ctrl K)">${icon.search}</button>
            <button class="icon-btn" type="button" data-open-saved aria-label="Закладки" title="Закладки">
              ${icon.bookmark}<span class="badge-count js-saved-count" hidden>0</span>
            </button>
            <button class="icon-btn js-theme-btn" type="button" data-cycle-theme aria-label="Сменить тему" title="Тема чтения">${themeIcon()}</button>
            <button class="icon-btn menu-toggle" type="button" data-open-menu aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-nav">${icon.menu}</button>
          </div>
        </div>
        ${page === 'chapter' ? '<div class="header-progress" aria-hidden="true"><span id="header-progress-bar"></span></div>' : ''}
      </header>
      <nav class="mobile-nav" id="mobile-nav" aria-label="Мобильная навигация" aria-hidden="true">
        <div class="mobile-nav-head">
          <a class="brand" href="index.html">${markSvg}<span class="brand-text"><span class="brand-name">ТИХИЙ АРХИВ</span></span></a>
          <button class="icon-btn" type="button" data-close-menu aria-label="Закрыть меню">${icon.close}</button>
        </div>
        <a class="mobile-link" href="index.html">Издание <small>оглавление</small></a>
        <a class="mobile-link" href="chapter-1.html">Читать <small>6 глав</small></a>
        <a class="mobile-link" href="o-romane.html">О романе <small>контекст</small></a>
        <a class="mobile-link" href="personazhi.html">Герои <small>справочник</small></a>
        <a class="mobile-link" href="karta.html">Гавана <small>атлас</small></a>
        <a class="mobile-link" href="posleslovie.html">Послесловие <small>архив</small></a>
        <div class="mobile-nav-foot">Грэм Грин. «Наш человек в Гаване».<br>Издание-путеводитель, 2026.</div>
      </nav>`;
    mount.outerHTML = header;

    const headerEl = document.getElementById('site-header');
    const onScroll = () => headerEl.classList.toggle('is-scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    document.querySelectorAll('[data-open-menu]').forEach(btn => btn.addEventListener('click', openMenu));
    document.querySelectorAll('[data-close-menu]').forEach(btn => btn.addEventListener('click', closeMenu));
    document.querySelectorAll('.mobile-link').forEach(a => a.addEventListener('click', closeMenu));

    const mobileNav = document.getElementById('mobile-nav');
    function openMenu() {
      mobileNav.classList.add('is-open');
      mobileNav.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      document.querySelectorAll('[data-open-menu]').forEach(b => b.setAttribute('aria-expanded', 'true'));
      const close = mobileNav.querySelector('[data-close-menu]');
      if (close) close.focus();
    }
    function closeMenu() {
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      document.querySelectorAll('[data-open-menu]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    savedCount();
  }

  function buildFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-top">
            <div class="footer-brand">
              <a class="brand" href="index.html">${markSvg}<span class="brand-text"><span class="brand-name">ТИХИЙ АРХИВ</span><span class="brand-sub">издания для чтения</span></span></a>
              <p>Небольшие издания-путеводители по большим книгам. Крупный шрифт, тихие цвета, всё нужное под рукой.</p>
            </div>
            <div class="footer-col">
              <h3>Издание</h3>
              <a href="index.html">Оглавление</a>
              <a href="chapter-1.html">Начать чтение</a>
              <a href="personazhi.html">Герои и голоса</a>
              <a href="karta.html">Гавана на карте</a>
            </div>
            <div class="footer-col">
              <h3>Контекст</h3>
              <a href="o-romane.html">О романе</a>
              <a href="posleslovie.html">Послесловие</a>
              <a href="o-romane.html#adaptacii">Экранизация</a>
              <a href="posleslovie.html#istochniki">Источники</a>
            </div>
            <div class="footer-col">
              <h3>Редакция</h3>
              <p class="footer-note"><b>О текстах.</b> Это читательский путеводитель: главы изложены редакцией своими словами. Оригинальный текст романа и его перевод здесь не воспроизводятся.</p>
              <p class="footer-note" style="margin-top:10px">© 2026 Тихий архив. Дизайн и пересказ — редакция проекта.</p>
            </div>
          </div>
          <div class="footer-bottom">
            <span>Грэм Грин · Our Man in Havana · 1958</span>
            <span class="fb-links"><a href="o-romane.html">О проекте</a><a href="posleslovie.html#istochniki">Как сделан пересказ</a><a href="index.html">Наверх</a></span>
            <span class="footer-mark">${icon.book} читается неспешно</span>
          </div>
        </div>
      </footer>`;
  }

  /* ---------- модальные окна ---------- */
  function buildModals() {
    if (document.getElementById('search-modal')) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal-backdrop" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-title" aria-hidden="true">
        <div class="modal-panel">
          <div class="modal-head"><h2 id="search-modal-title">Поиск по изданию</h2><button class="icon-btn" type="button" data-close-modal aria-label="Закрыть поиск">${icon.close}</button></div>
          <label class="search-field" for="site-search">${icon.search}<input id="site-search" type="search" placeholder="Глава, герой, место…" autocomplete="off"><kbd>Esc</kbd></label>
          <div class="search-hint">Например: «Хассельбахер», «Рауль», «собака», «Сегура», «Лондон»</div>
          <div class="search-results" id="search-results" role="listbox" aria-label="Результаты поиска"></div>
          <div class="modal-foot"><span>Стрелки — переход по ссылке</span><span>${chapters.length + 5} материалов</span></div>
        </div>
      </div>
      <div class="modal-backdrop" id="saved-modal" role="dialog" aria-modal="true" aria-labelledby="saved-modal-title" aria-hidden="true">
        <div class="modal-panel">
          <div class="modal-head"><h2 id="saved-modal-title">Ваши закладки</h2><button class="icon-btn" type="button" data-close-modal aria-label="Закрыть закладки">${icon.close}</button></div>
          <div class="saved-list" id="saved-list"></div>
          <div class="modal-foot"><span>Закладки хранятся в этом браузере</span><button class="btn btn--ghost btn--sm" type="button" data-close-modal>Закрыть</button></div>
        </div>
      </div>`);

    const searchModal = document.getElementById('search-modal');
    const savedModal = document.getElementById('saved-modal');
    const input = document.getElementById('site-search');
    const results = document.getElementById('search-results');

    const focusables = modal => Array.from(modal.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'));

    function openModal(modal) {
      closeModal(searchModal); closeModal(savedModal);
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      setTimeout(() => {
        const f = modal.querySelector('input, button, a');
        if (f) f.focus();
      }, 40);
    }
    function closeModal(modal) {
      if (!modal) return;
      const wasOpen = modal.classList.contains('is-open');
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (wasOpen) document.body.classList.remove('no-scroll');
      if (wasOpen && document.activeElement && modal.contains(document.activeElement)) {
        const target = document.querySelector('[data-open-search]');
        if (target) target.focus();
      }
    }
    function openSearch() {
      renderSearch('');
      input.value = '';
      openModal(searchModal);
      setTimeout(() => input.focus(), 60);
    }
    function openSaved() {
      renderSaved();
      openModal(savedModal);
    }
    function renderSearch(query) {
      const q = query.trim().toLowerCase();
      const found = pages.filter(p => !q || (p.title + ' ' + p.desc + ' ' + p.section).toLowerCase().includes(q));
      if (!found.length) {
        results.innerHTML = '<div class="search-empty">Ничего не нашлось. Попробуйте «Сегура», «пылесос» или «Беатрис».</div>';
        return;
      }
      results.innerHTML = found.map(p => `
        <a class="search-result" href="${p.slug}" role="option">
          <span>${p.section}</span>
          <b>${p.title}</b>
          <p>${p.desc}</p>
        </a>`).join('');
    }
    function renderSaved() {
      const list = savedList();
      const mount = document.getElementById('saved-list');
      if (!list.length) {
        mount.innerHTML = `<div class="saved-empty">Пока пусто. Нажмите на флажок в читательском меню главы — и она появится здесь.<br><br><a class="text-link" href="chapter-1.html">Начать с первой главы</a></div>`;
        return;
      }
      mount.innerHTML = list.sort((a, b) => a - b).map(n => {
        const c = chapters.find(x => x.n === n);
        if (!c) return '';
        return `<div class="saved-item">
          <div><a class="saved-name" href="${c.slug}">Глава ${c.n}. ${c.short}</a><div class="saved-meta">${c.minutes} минут · ${readList().includes(c.n) ? 'прочитано' : 'в процессе'}</div></div>
          <div class="saved-actions"><a class="btn btn--outline btn--sm" href="${c.slug}">Читать</a><button class="saved-remove" type="button" data-remove-saved="${c.n}" aria-label="Убрать главу ${c.n} из закладок">${icon.close}</button></div>
        </div>`;
      }).join('');
      mount.querySelectorAll('[data-remove-saved]').forEach(btn => {
        btn.addEventListener('click', () => {
          const n = Number(btn.dataset.removeSaved);
          store.set(LS.saved, savedList().filter(x => x !== n));
          savedCount(); renderSaved(); syncBookmarkButtons();
          toast('Закладка убрана');
        });
      });
    }

    document.querySelectorAll('[data-open-search]').forEach(b => b.addEventListener('click', openSearch));
    document.querySelectorAll('[data-open-saved]').forEach(b => b.addEventListener('click', openSaved));
    document.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => {
      closeModal(searchModal); closeModal(savedModal);
    }));
    [searchModal, savedModal].forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModal(m); }));
    input.addEventListener('input', e => renderSearch(e.target.value));
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const first = results.querySelector('a'); if (first) window.location.href = first.href; }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeModal(searchModal); closeModal(savedModal); }
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openSearch(); }
      if (e.key === '/' && !/input|textarea|select/i.test(e.target.tagName)) { e.preventDefault(); openSearch(); }
    });
    document.addEventListener('keydown', e => {
      const open = document.querySelector('.modal-backdrop.is-open');
      if (e.key !== 'Tab' || !open) return;
      const items = focusables(open).filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---------- читалка ---------- */
  function buildReaderShell() {
    if (page !== 'chapter' || !currentChapter) return;
    const shell = document.querySelector('.reader-shell');
    if (!shell) return;
    const asideMount = document.getElementById('reader-aside');
    const railMount = document.getElementById('reader-rail');

    if (asideMount) {
      asideMount.innerHTML = `
        <div class="reader-aside-sticky">
          <div class="reader-aside">
            <div class="aside-overline">Ваше издание</div>
            <a class="aside-book" href="index.html">
              <span class="mini-cover">ГГ</span>
              <span><span class="ab-title">Наш человек в Гаване</span><span class="ab-author">Грэм Грин · 1958</span></span>
            </a>
            <div class="aside-overline">Содержание</div>
            <nav class="aside-toc" aria-label="Главы">
              ${chapters.map(c => `<a href="${c.slug}"${c.n === chapterN ? ' class="active" aria-current="page"' : ''}><span class="aside-num">${String(c.n).padStart(2, '0')}</span><span>${c.short}</span></a>`).join('')}
            </nav>
            <div class="aside-progress-box">
              <div class="aside-progress-label"><span>прочитано главы</span><b id="aside-progress-label">0%</b></div>
              <div class="mini-bar"><span id="header-progress-bar-mini"></span></div>
            </div>
            <div class="aside-links">
              <a href="personazhi.html">${icon.people}Герои и голоса</a>
              <a href="karta.html">${icon.map}Гавана на карте</a>
              <a href="o-romane.html">${icon.info}О романе</a>
            </div>
          </div>
        </div>`;
    }

    if (railMount) {
      railMount.innerHTML = `
        <div class="reader-rail">
          <div class="rail-card">
            <div class="rail-title">Прочитано</div>
            <div class="rail-progress">
              <div class="rail-ring" id="rail-ring" style="--p:0"><span>0%</span></div>
              <p><b>Глава ${chapterN} из 6</b><span id="rail-progress-caption">${currentChapter.minutes} минут чтения</span></p>
            </div>
            <div class="mini-bar"><span id="rail-progress-line"></span></div>
          </div>
          <div class="rail-card">
            <div class="rail-title">Настройки чтения</div>
            <button class="rail-btn js-bookmark is-active" type="button" data-bookmark="${chapterN}">${icon.bookmark}<span class="js-bookmark-label">Добавить закладку</span></button>
            <div class="type-row"><span>${icon.type ? 'Размер текста' : 'Размер текста'}</span><span class="js-size-value">19 px</span></div>
            <div class="type-controls" style="margin-bottom:10px">
              <button type="button" data-font="-1" aria-label="Уменьшить шрифт">A−</button>
              <button type="button" data-font="+1" aria-label="Увеличить шрифт">A+</button>
            </div>
            <div class="type-row"><span>Тема</span></div>
            <div class="theme-row">
              <button class="theme-dot" type="button" data-theme-set="paper" aria-label="Светлая тема" aria-pressed="true"></button>
              <button class="theme-dot" type="button" data-theme-set="sepia" aria-label="Сепия" aria-pressed="false"></button>
              <button class="theme-dot" type="button" data-theme-set="night" aria-label="Ночная тема" aria-pressed="false"></button>
            </div>
          </div>
          <div class="rail-card">
            <div class="rail-title">Связки</div>
            <a class="rail-btn" href="personazhi.html">${icon.people}<span>Кто есть кто</span></a>
            <a class="rail-btn" href="karta.html">${icon.map}<span>Карта Гаваны</span></a>
            <button class="rail-btn" type="button" data-print>${icon.print}<span>Версия для печати</span></button>
          </div>
          <div class="rail-hint">${icon.info}<p style="margin-top:7px">Клавиши <kbd>←</kbd> <kbd>→</kbd> листают главы. <kbd>B</kbd> ставит закладку. Настройки сохраняются.</p></div>
        </div>`;

      railMount.addEventListener('click', e => {
        const sizeBtn = e.target.closest('[data-font]');
        if (sizeBtn) { applySize(Number(sizeBtn.dataset.font)); return; }
        const printBtn = e.target.closest('[data-print]');
        if (printBtn) window.print();
      });
    }

    /* мобильная панель чтения */
    document.body.insertAdjacentHTML('beforeend', `
      <div class="reader-mobile-bar" aria-label="Панель чтения">
        <button type="button" data-mobile-toc aria-label="Оглавление">${icon.menu}<span>Главы</span></button>
        <button class="js-bookmark" type="button" data-bookmark="${chapterN}" aria-label="Добавить закладку">${icon.bookmark}<span class="js-bookmark-label">Закладка</span></button>
        <button type="button" data-font="-1" aria-label="Уменьшить шрифт">A−</button>
        <button type="button" data-font="+1" aria-label="Увеличить шрифт">A+</button>
        <button type="button" data-cycle-theme aria-label="Сменить тему">${themeIcon()}</button>
      </div>
      <div class="mobile-toc-panel" id="mobile-toc-panel" aria-hidden="true">
        <div class="mobile-toc-head"><span class="aside-overline">Содержание</span><button class="icon-btn" type="button" data-close-mobile-toc aria-label="Закрыть оглавление">${icon.close}</button></div>
        ${chapters.map(c => `<a href="${c.slug}" class="${c.n === chapterN ? 'is-active' : ''}"><span>${String(c.n).padStart(2, '0')}</span>${c.short}</a>`).join('')}
      </div>`);

    document.querySelectorAll('[data-font]').forEach(btn => {
      if (btn.closest('.reader-rail')) return;
      btn.addEventListener('click', () => applySize(Number(btn.dataset.font)));
    });
    const mobilePanel = document.getElementById('mobile-toc-panel');
    document.querySelectorAll('[data-mobile-toc]').forEach(btn => btn.addEventListener('click', () => {
      mobilePanel.classList.add('is-open');
      mobilePanel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    }));
    document.querySelectorAll('[data-close-mobile-toc]').forEach(btn => btn.addEventListener('click', closeMobileToc));
    mobilePanel.addEventListener('click', e => { if (e.target.tagName === 'A') closeMobileToc(); });
    function closeMobileToc() {
      mobilePanel.classList.remove('is-open');
      mobilePanel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    }

    /* навигация между главами */
    const endMount = document.getElementById('chapter-end-mount');
    if (endMount) {
      const prev = chapters.find(c => c.n === chapterN - 1);
      const next = chapters.find(c => c.n === chapterN + 1);
      endMount.innerHTML = `
        <div class="chapter-end">
          <div class="ce-kicker">Продолжить издание</div>
          <nav class="chapter-nav" aria-label="Соседние главы">
            ${prev ? `<a href="${prev.slug}"><span class="cn-label">${icon.arrowLeft} Глава ${prev.n}</span><span class="cn-name">${prev.short}</span></a>` : `<a href="index.html"><span class="cn-label">${icon.arrowLeft} Назад</span><span class="cn-name">Оглавление издания</span></a>`}
            ${next ? `<a class="next" href="${next.slug}"><span class="cn-label">Глава ${next.n} ${icon.arrow}</span><span class="cn-name">${next.short}</span></a>` : `<a class="next" href="posleslovie.html"><span class="cn-label">Дальше ${icon.arrow}</span><span class="cn-name">Послесловие и источники</span></a>`}
          </nav>
          <div class="chapter-footnote">${icon.info}<span>Это редакционный пересказ, а не фрагмент романа. Деление на шесть глав следует оригиналу, названия глав даны редакцией для навигации.</span></div>
        </div>`;
    }
  }

  /* ---------- закладки ---------- */
  function syncBookmarkButtons() {
    const list = savedList();
    document.querySelectorAll('[data-bookmark]').forEach(btn => {
      const n = Number(btn.dataset.bookmark);
      const on = list.includes(n);
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const label = btn.querySelector('.js-bookmark-label');
      if (label) label.textContent = on ? 'В закладках' : (page === 'chapter' ? 'Добавить закладку' : 'Закладка');
      const svgWrap = btn;
      if (on && btn.closest('.reader-rail')) {
        const svg = btn.querySelector('svg');
        if (svg) svg.style.fill = 'currentColor';
      } else {
        const svg = btn.querySelector('svg');
        if (svg) svg.style.fill = 'none';
      }
      if (label && page === 'chapter' && btn.closest('.reader-mobile-bar')) label.textContent = on ? 'В закладках' : 'Закладка';
    });
    savedCount();
  }

  function initBookmarks() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-bookmark]');
      if (!btn) return;
      const n = Number(btn.dataset.bookmark);
      let list = savedList();
      if (list.includes(n)) { list = list.filter(x => x !== n); toast('Глава убрана из закладок'); }
      else { list.push(n); toast('Глава добавлена в закладки'); }
      store.set(LS.saved, list);
      syncBookmarkButtons();
    });
    syncBookmarkButtons();
  }

  /* ---------- прогресс главы ---------- */
  function initProgress() {
    if (page !== 'chapter') return;
    store.set(LS.last, chapterN);
    const article = document.querySelector('.article-body');
    if (!article) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      const rect = article.getBoundingClientRect();
      const absoluteTop = window.scrollY + rect.top;
      const total = Math.max(1, rect.height - window.innerHeight * .7);
      const pct = Math.min(100, Math.max(0, Math.round(((window.scrollY + window.innerHeight * .55 - absoluteTop) / total) * 100)));
      const headerBar = document.getElementById('header-progress-bar');
      const mini = document.getElementById('header-progress-bar-mini');
      const railLine = document.getElementById('rail-progress-line');
      const ring = document.getElementById('rail-ring');
      const label = document.getElementById('aside-progress-label');
      if (headerBar) headerBar.style.width = pct + '%';
      if (mini) mini.style.width = pct + '%';
      if (railLine) railLine.style.width = pct + '%';
      if (label) label.textContent = pct + '%';
      if (ring) { ring.style.setProperty('--p', pct); const txt = ring.querySelector('span'); if (txt) txt.textContent = pct + '%'; }
      if (pct >= 85) {
        const read = readList();
        if (!read.includes(chapterN)) {
          read.push(chapterN);
          store.set(LS.read, read);
          syncHomeState();
        }
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();

    document.addEventListener('keydown', e => {
      if (/input|textarea|select/i.test(e.target.tagName) || document.querySelector('.modal-backdrop.is-open')) return;
      if (e.key === 'ArrowLeft' && chapterN > 1) window.location.href = chapters.find(c => c.n === chapterN - 1).slug;
      if (e.key === 'ArrowRight') window.location.href = chapterN < 6 ? chapters.find(c => c.n === chapterN + 1).slug : 'posleslovie.html';
      if (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') {
        const btn = document.querySelector('.reader-rail [data-bookmark], .reader-mobile-bar [data-bookmark]');
        if (btn) btn.click();
      }
    });
  }

  /* ---------- состояние на главной ---------- */
  function syncHomeState() {
    const read = readList();
    document.querySelectorAll('[data-chapter-status]').forEach(el => {
      const n = Number(el.dataset.chapterStatus);
      el.textContent = read.includes(n) ? 'прочитано' : '';
      el.classList.toggle('is-done', read.includes(n));
    });
    const last = Number(store.get(LS.last, 0));
    const target = last && chapters.find(c => c.n === last) ? chapters.find(c => c.n === last) : chapters[0];
    document.querySelectorAll('[data-continue-link]').forEach(a => a.href = target.slug);
    document.querySelectorAll('[data-continue-name]').forEach(el => el.textContent = last > 1 ? `Глава ${target.n}. ${target.short}` : 'с первой главы');
    const savedHome = document.querySelector('[data-home-saved]');
    if (savedHome) {
      const s = savedList();
      savedHome.href = s.length ? chapters.find(c => c.n === s[s.length - 1]).slug : 'index.html';
      const count = savedHome.querySelector('[data-home-saved-count]');
      if (count) count.textContent = s.length ? s.length : 'нет';
    }
    savedCount();
  }

  /* ---------- страница героев ---------- */
  function initCharacters() {
    const grid = document.getElementById('cast-grid');
    if (!grid) return;
    const input = document.getElementById('cast-search');
    const chips = Array.from(document.querySelectorAll('[data-filter]'));
    const cards = Array.from(grid.querySelectorAll('.person-card'));
    const countEl = document.getElementById('cast-count');
    const emptyEl = document.getElementById('cast-empty');
    let filter = 'all';
    function apply() {
      const q = (input ? input.value : '').trim().toLowerCase();
      let shown = 0;
      cards.forEach(card => {
        const hay = card.textContent.toLowerCase();
        const ok = (filter === 'all' || card.dataset.category === filter) && (!q || hay.includes(q));
        card.hidden = !ok;
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = shown + ' из ' + cards.length + ' героев';
      if (emptyEl) emptyEl.hidden = shown !== 0;
    }
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => { c.classList.remove('is-active'); c.setAttribute('aria-pressed', 'false'); });
      chip.classList.add('is-active');
      chip.setAttribute('aria-pressed', 'true');
      filter = chip.dataset.filter;
      apply();
    }));
    if (input) input.addEventListener('input', apply);
    apply();
  }

  /* ---------- карта ---------- */
  function initMap() {
    const points = document.querySelectorAll('.map-point');
    const places = document.querySelectorAll('.place-item');
    if (!points.length || !places.length) return;
    const activate = key => {
      points.forEach(p => p.classList.toggle('is-active', p.dataset.place === key));
      places.forEach(p => p.classList.toggle('is-active', p.dataset.place === key));
    };
    [...points, ...places].forEach(el => {
      el.addEventListener('click', () => activate(el.dataset.place));
      el.addEventListener('mouseenter', () => activate(el.dataset.place));
      el.addEventListener('focus', () => activate(el.dataset.place));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(el.dataset.place);
        }
      });
    });
  }

  /* ---------- анимация, темы, старт ---------- */
  function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('is-visible')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); } });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    items.forEach(i => io.observe(i));
  }

  function initGlobalControls() {
    document.querySelectorAll('[data-cycle-theme]').forEach(btn => btn.addEventListener('click', cycleTheme));
    document.addEventListener('click', e => {
      const themeBtn = e.target.closest('[data-theme-set]');
      if (themeBtn) setTheme(themeBtn.dataset.themeSet);
    });
    setTheme(store.get(LS.theme, 'paper'));
    restoreSize();
    initBookmarks();
  }

  buildTop();
  buildFooter();
  buildModals();
  buildReaderShell();
  initProgress();
  syncHomeState();
  initCharacters();
  initMap();
  initReveal();
  initGlobalControls();

  window.addEventListener('storage', e => {
    if (e.key && [LS.saved, LS.read, LS.last, LS.theme].includes(e.key)) {
      restoreSize(); setTheme(store.get(LS.theme, 'paper')); syncHomeState(); syncBookmarkButtons();
    }
  });
})();
