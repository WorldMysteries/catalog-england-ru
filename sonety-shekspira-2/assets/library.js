(() => {
  if (window.ShakespeareLibrary) return;
  const STORAGE = 'shakespeare-library-v1';
  const defaults = { bookmarks: [], read: [], last: null, theme: 'paper', font: 22, line: 1.8, language: 'ru', view: 'grid', filter: 'all', sort: 'asc', search: '', page: 1 };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE) || '{}'); } catch { saved = {}; }
  const state = { ...defaults, ...saved, filter: 'all', search: '', page: 1 };
  if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
  if (!Array.isArray(state.read)) state.read = [];
  state.bookmarks = [...new Set(state.bookmarks.filter(n => Number.isInteger(n) && n >= 1 && n <= 154))];
  state.read = [...new Set(state.read.filter(n => Number.isInteger(n) && n >= 1 && n <= 154))];
  let root = null;
  let currentPage = 'home';
  let currentId = 1;
  let toastTimer;
  let searchTimer;
  let speaking = false;
  let utterance = null;
  const views = () => window.SHAKESPEARE_VIEWS;
  const data = () => window.SONNETS;
  const save = () => { try { localStorage.setItem(STORAGE, JSON.stringify({ ...state, search: '', page: 1, filter: 'all' })); } catch {} };
  const normalize = s => String(s).toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/[.,!?;:«»"'—–-]/g, ' ').replace(/\s+/g, ' ').trim();
  const applySettings = () => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.style.setProperty('--reading-size', `${state.font}px`);
    document.documentElement.style.setProperty('--reading-line', state.line);
    document.querySelectorAll('.theme-toggle').forEach(el => {
      el.innerHTML = window.icon(state.theme === 'night' ? 'moon' : 'sun', 20);
      el.setAttribute('aria-label', state.theme === 'night' ? 'Включить дневную тему' : 'Включить ночную тему');
    });
    document.querySelectorAll('.theme-options button').forEach(el => el.classList.toggle('selected', el.dataset.value === state.theme));
  };
  const toast = message => {
    let el = document.getElementById('toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.innerHTML = `${window.icon('check', 17)}<span>${views().esc(message)}</span>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  };
  const filtered = () => {
    let list = data().filter(s => state.filter === 'all' || s.theme === state.filter);
    const q = normalize(state.search);
    if (q) {
      if (/^\d+$/.test(q)) list = list.filter(s => s.id === Number(q));
      else list = list.filter(s => normalize(s.title + ' ' + s.label + ' ' + s.lines.join(' ') + ' ' + s.english.join(' ')).includes(q));
    }
    return state.sort === 'desc' ? list.reverse() : list;
  };
  const renderCatalog = () => {
    const target = document.getElementById('catalog-results');
    if (!target) return;
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / 12));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * 12;
    const visible = list.slice(start, start + 12);
    target.className = `sonnet-grid ${state.view === 'list' ? 'list-view' : ''}`;
    target.innerHTML = visible.length ? visible.map(s => views().card(s, state)).join('') : `<div class="empty-results">${window.icon('search', 30)}<h3>Ничего не найдено</h3><p>Попробуйте другое слово, номер или тему.</p><button data-action="reset-search">Показать все сонеты</button></div>`;
    const count = document.getElementById('results-count');
    if (count) count.textContent = list.length ? `Показаны ${start + 1}–${Math.min(start + 12, list.length)} из ${list.length}` : '0 сонетов';
    const heading = document.querySelector('.catalog-heading h2');
    if (heading) heading.textContent = state.search ? 'Результаты поиска' : views().themes.find(t => t.id === state.filter)?.label || 'Все сонеты';
    const description = document.getElementById('catalog-description');
    if (description) description.textContent = state.search ? `По запросу «${state.search}» найдено: ${list.length}` : state.filter === 'all' ? '154 стихотворения. Одна великая история.' : `${list.length} сонетов — в одном настроении.`;
    const pagination = document.getElementById('catalog-pagination');
    if (pagination) pagination.innerHTML = views().pagination(list.length, state);
    const search = document.getElementById('catalog-search');
    if (search && search.value !== state.search) search.value = state.search;
    const sort = document.getElementById('sort-select');
    if (sort) sort.value = state.sort;
    document.querySelectorAll('.view-button').forEach(el => el.classList.toggle('active', el.dataset.view === state.view));
  };
  const render = () => {
    if (!root) return;
    const fn = views()[currentPage];
    if (!fn) return;
    root.innerHTML = currentPage === 'reader' ? fn(currentId, state) : fn(state);
    applySettings();
    if (currentPage === 'home') renderCatalog();
    if (currentPage === 'reader') {
      const active = root.querySelector('.contents-list a.active');
      const list = root.querySelector('.contents-list');
      if (active && list) list.scrollTop = active.offsetTop - list.offsetTop - 170;
      document.title = `Сонет ${currentId} — Уильям Шекспир`;
    } else {
      const titles = { home: 'Сонеты — Уильям Шекспир', author: 'Об авторе — Уильям Шекспир', book: 'О сборнике — Сонеты Шекспира', bookmarks: 'Мои закладки — Сонеты Шекспира' };
      document.title = titles[currentPage] || titles.home;
    }
  };
  const init = (element, options = {}) => {
    root = element;
    currentPage = options.page || 'home';
    currentId = Number(options.id) || 1;
    if (currentPage === 'reader') { state.last = currentId; save(); }
    render();
    return { state };
  };
  const refreshBookmarks = () => {
    document.querySelectorAll('.bookmark-count').forEach(el => el.textContent = state.bookmarks.length);
    document.querySelectorAll('[data-action="bookmark"]').forEach(el => {
      const id = Number(el.dataset.id);
      const saved = state.bookmarks.includes(id);
      el.classList.toggle('saved', saved);
      el.setAttribute('aria-label', saved ? 'Убрать закладку' : 'Сохранить сонет');
      el.setAttribute('title', saved ? 'Убрать закладку' : 'В закладки');
      if (el.classList.contains('settings-action')) el.innerHTML = `${window.icon('bookmark', 17)}<span>${saved ? 'В закладках' : 'В закладки'}</span>`;
    });
  };
  const toggleBookmark = id => {
    if (!id || id < 1 || id > 154) return;
    const exists = state.bookmarks.includes(id);
    state.bookmarks = exists ? state.bookmarks.filter(n => n !== id) : [...state.bookmarks, id];
    save();
    refreshBookmarks();
    if (currentPage === 'bookmarks') render();
    toast(exists ? `Сонет ${id} убран из закладок` : `Сонет ${id} сохранён в закладки`);
  };
  const closeModal = () => { document.querySelector('.modal-backdrop')?.remove(); document.body.style.overflow = ''; };
  const searchResults = query => {
    const q = normalize(query);
    let list = data();
    if (q) list = /^\d+$/.test(q) ? list.filter(s => s.id === Number(q)) : list.filter(s => normalize(s.title + ' ' + s.lines.join(' ') + ' ' + s.english.join(' ')).includes(q));
    else list = [18, 116, 130, 1, 29, 73].map(id => data().find(s => s.id === id));
    return list.slice(0, 8).map(s => `<a href="${views().sonnetHref(s.id)}"><span>${window.roman(s.id)}</span><div><h3>Сонет ${s.id}</h3><p>${views().esc(s.first)}</p></div>${window.icon('arrow', 17)}</a>`).join('') || '<div class="search-empty">Ничего не найдено. Попробуйте другой номер или строку.</div>';
  };
  const openSearch = () => {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<section class="modal" role="dialog" aria-modal="true" aria-label="Поиск по сонетам"><div class="modal-search-input">${window.icon('search', 22)}<input id="global-search" type="search" placeholder="Номер, строка или слово…" autocomplete="off" aria-label="Поиск по всем сонетам"><button data-action="close-modal" aria-label="Закрыть поиск">${window.icon('close', 21)}</button></div><div class="search-results" id="global-results">${searchResults('')}</div><div class="search-hint">154 сонета · Поиск по русскому тексту и оригиналу · Esc — закрыть</div></section>`;
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => document.getElementById('global-search')?.focus());
  };
  const confirmClear = () => {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<section class="modal confirm-modal" role="dialog" aria-modal="true" aria-label="Очистить закладки"><h2>Очистить закладки?</h2><p>Все сохранённые сонеты будут удалены из вашего списка.</p><div class="confirm-actions"><button data-action="close-modal">Отмена</button><button class="danger" data-action="confirm-clear">Очистить</button></div></section>`;
    document.body.appendChild(backdrop);
  };
  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(window.location.href);
      else {
        const input = document.createElement('textarea'); input.value = window.location.href; input.style.position = 'fixed'; input.style.opacity = '0'; document.body.appendChild(input); input.select(); document.execCommand('copy'); input.remove();
      }
      toast('Ссылка на сонет скопирована');
    } catch { toast('Скопируйте адрес страницы из строки браузера'); }
  };
  const listen = () => {
    if (!('speechSynthesis' in window)) { toast('Ваш браузер не поддерживает чтение вслух'); return; }
    if (speaking) { speechSynthesis.cancel(); speaking = false; document.querySelector('[data-action="listen"] span').textContent = 'Слушать сонет'; return; }
    const s = data().find(s => s.id === currentId);
    utterance = new SpeechSynthesisUtterance((state.language === 'en' ? s.english : s.lines).join('\n'));
    utterance.lang = state.language === 'en' ? 'en-GB' : 'ru-RU';
    utterance.rate = .85;
    const voice = speechSynthesis.getVoices().find(v => v.lang.startsWith(state.language === 'en' ? 'en' : 'ru'));
    if (voice) utterance.voice = voice;
    utterance.onend = () => { speaking = false; const label = document.querySelector('[data-action="listen"] span'); if (label) label.textContent = 'Слушать сонет'; };
    utterance.onerror = e => { speaking = false; if (e.error !== 'interrupted' && e.error !== 'canceled') toast('Голос недоступен в этом браузере'); const label = document.querySelector('[data-action="listen"] span'); if (label) label.textContent = 'Слушать сонет'; };
    speechSynthesis.speak(utterance); speaking = true;
    document.querySelector('[data-action="listen"] span').textContent = 'Остановить чтение';
  };
  const onClick = event => {
    if (event.target.classList.contains('modal-backdrop')) { closeModal(); return; }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    switch (action) {
      case 'filter': state.filter = button.dataset.themeFilter; state.page = 1; render(); break;
      case 'page': state.page = Number(button.dataset.page); renderCatalog(); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); break;
      case 'view': state.view = button.dataset.view; save(); renderCatalog(); break;
      case 'bookmark': toggleBookmark(Number(button.dataset.id)); break;
      case 'random': { const id = currentPage === 'reader' ? ((currentId + Math.floor(Math.random() * 153)) % 154) + 1 : Math.floor(Math.random() * 154) + 1; window.location.href = views().sonnetHref(id); break; }
      case 'search': openSearch(); break;
      case 'close-modal': closeModal(); break;
      case 'reset-search': state.search = ''; state.filter = 'all'; state.page = 1; render(); break;
      case 'theme': state.theme = state.theme === 'night' ? 'paper' : 'night'; save(); applySettings(); break;
      case 'set-theme': state.theme = button.dataset.value; save(); applySettings(); break;
      case 'font': state.font = Math.max(17, Math.min(30, state.font + Number(button.dataset.delta))); save(); applySettings(); document.getElementById('font-value').textContent = state.font; break;
      case 'language': state.language = button.dataset.value; save(); render(); break;
      case 'read': { const id = Number(button.dataset.id); if (state.read.includes(id)) { state.read = state.read.filter(n => n !== id); toast('Отметка о прочтении снята'); } else { state.read.push(id); toast('Сонет прочитан. Отличное начало!'); } save(); render(); break; }
      case 'listen': listen(); break;
      case 'copy': copy(); break;
      case 'settings': document.querySelector('.reader-settings')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'focus': { const active = document.body.classList.toggle('focus-mode'); button.innerHTML = `${window.icon('expand', 16)}<span>${active ? 'Выйти из фокуса' : 'Режим фокуса'}</span>`; break; }
      case 'menu': { const nav = document.querySelector('.mobile-nav'); nav.classList.toggle('open'); button.setAttribute('aria-expanded', nav.classList.contains('open')); break; }
      case 'top': window.scrollTo({ top: 0, behavior: 'smooth' }); break;
      case 'clear-bookmarks': confirmClear(); break;
      case 'confirm-clear': state.bookmarks = []; save(); closeModal(); render(); toast('Закладки очищены'); break;
    }
  };
  const onInput = event => {
    if (event.target.id === 'catalog-search') {
      state.search = event.target.value; state.page = 1; clearTimeout(searchTimer); searchTimer = setTimeout(renderCatalog, 100);
    }
    if (event.target.id === 'global-search') document.getElementById('global-results').innerHTML = searchResults(event.target.value);
    if (event.target.id === 'contents-search') {
      const n = Number(event.target.value);
      if (n >= 1 && n <= 154) { const el = document.querySelector(`.contents-list a[data-number="${n}"]`); const list = document.querySelector('.contents-list'); if (el && list) list.scrollTop = el.offsetTop - list.offsetTop - 150; document.querySelectorAll('.contents-list a').forEach(a => a.style.opacity = a.dataset.number === String(n) ? '1' : '.4'); }
      else document.querySelectorAll('.contents-list a').forEach(a => a.style.opacity = '1');
    }
  };
  const onChange = event => {
    if (event.target.id === 'sort-select') { state.sort = event.target.value; state.page = 1; save(); renderCatalog(); }
    if (event.target.id === 'line-spacing') { state.line = Number(event.target.value); save(); applySettings(); }
  };
  const onKey = event => {
    if (event.key === 'Escape') { closeModal(); document.querySelector('.mobile-nav')?.classList.remove('open'); return; }
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (event.key === '/' && !typing) { event.preventDefault(); openSearch(); }
    if (currentPage === 'reader' && !typing && !document.querySelector('.modal-backdrop')) {
      if (event.key === 'ArrowRight' && currentId < 154) window.location.href = views().sonnetHref(currentId + 1);
      if (event.key === 'ArrowLeft' && currentId > 1) window.location.href = views().sonnetHref(currentId - 1);
    }
    if (event.key === 'Enter' && event.target.id === 'contents-search') { const n = Number(event.target.value); if (n >= 1 && n <= 154) window.location.href = views().sonnetHref(n); }
    if (event.key === 'Enter' && event.target.id === 'global-search') { const first = document.querySelector('#global-results a'); if (first) window.location.href = first.href; }
  };
  document.addEventListener('error', event => {
    const image = event.target;
    if (image instanceof HTMLImageElement && image.src.includes('thumb.wikimedia.org') && image.src.includes('William_Shakespeare_by_John_Taylor')) {
      image.src = 'https://upload.wikimedia.org/wikipedia/commons/5/5e/William_Shakespeare_by_John_Taylor.jpg';
    }
  }, true);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  window.addEventListener('storage', e => { if (e.key === STORAGE) { try { const next = JSON.parse(e.newValue); if (Array.isArray(next.bookmarks)) state.bookmarks = next.bookmarks; if (Array.isArray(next.read)) state.read = next.read; refreshBookmarks(); } catch {} } });
  window.addEventListener('beforeunload', () => { if (speaking && 'speechSynthesis' in window) speechSynthesis.cancel(); });
  window.ShakespeareLibrary = { init, state, toast };
  applySettings();
  const staticRoot = document.getElementById('static-root');
  if (staticRoot) init(staticRoot, { page: staticRoot.dataset.page || 'home', id: Number(staticRoot.dataset.sonnet) || 1 });
})();
