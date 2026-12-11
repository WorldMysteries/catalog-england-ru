(() => {
  'use strict';

  const $ = (query, parent = document) => parent.querySelector(query);
  const $$ = (query, parent = document) => Array.from(parent.querySelectorAll(query));
  const root = document.documentElement;
  const chapter = Number(document.body.dataset.chapter || 0);
  const page = document.body.dataset.page;
  const bookKey = 'litera-island-bookmarks-v1';
  const readKey = 'litera-island-reading-v1';
  const fontKey = 'litera-reader-settings-v1';
  const themes = ['paper', 'light', 'dark'];
  const memory = {};
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const chapterPath = n => `./chapter-${String(n).padStart(2, '0')}.html`;
  const cleanObject = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? (memory[key] ?? fallback) : JSON.parse(raw);
    } catch { return memory[key] ?? fallback; }
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing still works for this page. */ }
  }
  function bookmarks() {
    const data = cleanObject(read(bookKey, {}));
    return { book: data.book === true, marks: cleanObject(data.marks) };
  }
  function reading() {
    const data = cleanObject(read(readKey, {}));
    return {
      last: Number.isInteger(data.last) && data.last >= 1 && data.last <= 12 ? data.last : 0,
      positions: cleanObject(data.positions),
      done: [...new Set(Array.isArray(data.done) ? data.done.filter(n => Number.isInteger(n) && n > 0 && n <= 12) : [])],
    };
  }

  let toastTimer;
  function notify(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2700);
  }

  function setTheme(value, save = true) {
    const theme = themes.includes(value) ? value : 'paper';
    root.dataset.theme = theme;
    $$('[data-theme-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    $('meta[name="theme-color"]').content = { paper: '#f8f6ef', light: '#ffffff', dark: '#242620' }[theme];
    if (save) {
      try { localStorage.setItem('litera-theme', theme); } catch { /* The active theme remains applied. */ }
    }
  }
  const storedSettings = cleanObject(read(fontKey, {}));
  const settings = {
    size: clamp(Number(storedSettings.size) || 20, 16, 28),
    family: storedSettings.family === 'sans' ? 'sans' : 'serif',
    spacing: storedSettings.spacing === 'wide' ? 'wide' : 'normal',
  };
  function applyFontSettings() {
    root.style.setProperty('--reading-size', `${settings.size}px`);
    root.style.setProperty('--reading-font', settings.family === 'serif' ? 'var(--serif)' : 'var(--sans)');
    root.style.setProperty('--reading-leading', settings.spacing === 'wide' ? '2.05' : '1.78');
    const output = $('#font-size-value');
    if (output) output.textContent = String(settings.size);
    $$('[data-font-change]').forEach(b => { b.disabled = Number(b.dataset.fontChange) < 0 ? settings.size <= 16 : settings.size >= 28; });
    $$('[data-font-family]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fontFamily === settings.family)));
    $$('[data-spacing]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spacing === settings.spacing)));
  }

  let lastFocus = null;
  function openDialog(id) {
    const dialog = document.getElementById(id);
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    lastFocus = document.activeElement;
    dialog.showModal();
    document.body.classList.add('dialog-open');
    if (id === 'chapter-menu') {
      const current = $('[aria-current="page"]', dialog);
      if (current) current.scrollIntoView({ block: 'nearest' });
    }
  }
  $$('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => {
      document.body.classList.remove('dialog-open');
      if (lastFocus instanceof HTMLElement && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    $$('a', dialog).forEach(a => a.addEventListener('click', () => dialog.close()));
  });

  function drawSaved() {
    const data = bookmarks();
    const validKeys = Object.keys(data.marks).filter(k => /^([1-9]|1[0-2])$/.test(k));
    const count = validKeys.length + Number(data.book);
    $$('.saved-dot').forEach(dot => { dot.hidden = count === 0; });
    $$('[data-save-book]').forEach(button => {
      button.setAttribute('aria-pressed', String(data.book));
      button.setAttribute('aria-label', data.book ? 'Удалить книгу из закладок' : 'Добавить книгу в закладки');
      button.title = button.getAttribute('aria-label');
      $('[data-save-label]', button).textContent = data.book ? 'В закладках' : 'В закладки';
    });
    const markButton = $('[data-save-place]');
    if (markButton) {
      const saved = Object.hasOwn(data.marks, chapter);
      markButton.setAttribute('aria-pressed', String(saved));
      markButton.setAttribute('aria-label', saved ? 'Удалить закладку этой главы' : 'Сохранить место в закладках');
      markButton.title = markButton.getAttribute('aria-label');
    }
    if (page !== 'bookmarks') return;
    $('#bookmark-empty').hidden = count > 0;
    $('#saved-items').hidden = count === 0;
    $('#saved-count').textContent = String(count).padStart(2, '0');
    $$('[data-saved-row]').forEach(row => {
      const key = row.dataset.savedRow;
      row.hidden = key === 'book' ? !data.book : !validKeys.includes(key);
      if (key !== 'book' && !row.hidden) {
        const percent = Math.round(clamp(Number(data.marks[key].ratio) || 0, 0, 1) * 100);
        $('.saved-position', row).textContent = percent === 0 ? 'Начало главы' : `Сохранённое место: ${percent}% главы`;
      }
    });
  }

  function drawReading() {
    const state = reading();
    const start = $('#start-reading');
    if (state.last && start) {
      start.href = `${chapterPath(state.last)}?resume=1`;
      $('span', start).textContent = 'Продолжить чтение';
      start.title = `Вернуться к главе ${state.last}`;
    }
    $$('[data-chapter-item]').forEach(item => {
      const finished = state.done.includes(Number(item.dataset.chapterItem));
      $('.chapter-status', item).hidden = !finished;
      item.classList.toggle('finished', finished);
    });
    const complete = $('[data-complete]');
    if (complete) {
      const checked = state.done.includes(chapter);
      complete.setAttribute('aria-pressed', String(checked));
      $('span', complete).textContent = checked ? 'Глава прочитана' : 'Отметить прочитанной';
    }
    const summary = $('#home-progress');
    if (summary && state.last) {
      summary.hidden = false;
      $('#home-progress-label').textContent = `Прочитано глав: ${state.done.length} из 12`;
      $('i', summary).style.width = `${state.done.length / 12 * 100}%`;
    }
    if (page === 'bookmarks' && state.last) {
      $('#resume-section').hidden = false;
      const row = $(`[data-saved-row="${state.last}"]`);
      $('#resume-title').textContent = `Глава ${state.last}. ${$('strong', row).textContent}`;
      $('#resume-link').href = `${chapterPath(state.last)}?resume=1`;
    }
  }

  // A paragraph-relative anchor survives font changes and different screen widths.
  function currentPlace() {
    const maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    const ratio = clamp(scrollY / maxScroll, 0, 1);
    const line = ($('.reading-toolbar')?.offsetHeight || 0) + 20;
    const paragraphs = $$('.chapter-prose p');
    const p = paragraphs.findIndex(el => el.getBoundingClientRect().bottom > line);
    if (p < 0 || (p === 0 && paragraphs[p].getBoundingClientRect().top > line)) return { ratio };
    const rect = paragraphs[p].getBoundingClientRect();
    return { ratio, para: p + 1, offset: clamp((line - rect.top) / rect.height, -.5, 1) };
  }
  function restorePlace(place) {
    if (!place || typeof place !== 'object') return;
    let y = clamp(Number(place.ratio) || 0, 0, 1) * (root.scrollHeight - innerHeight);
    const paragraph = Number.isInteger(place.para) ? $(`#paragraph-${place.para}`) : null;
    if (paragraph) {
      const rect = paragraph.getBoundingClientRect();
      y = scrollY + rect.top + rect.height * clamp(Number(place.offset) || 0, -.5, 1) - ($('.reading-toolbar').offsetHeight + 20);
    }
    window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
  }
  let readyToSave = false;
  let saveTimer;
  function savePosition() {
    if (!chapter || !readyToSave) return;
    const state = reading();
    state.last = chapter;
    state.positions[chapter] = currentPlace();
    write(readKey, state);
  }
  function markComplete(toggle) {
    const state = reading();
    if (toggle && state.done.includes(chapter)) state.done = state.done.filter(n => n !== chapter);
    else if (!state.done.includes(chapter)) state.done.push(chapter);
    write(readKey, state);
    drawReading();
  }
  function updateTrack() {
    const track = $('.reading-track');
    if (!track) return;
    const progress = clamp(scrollY / Math.max(1, root.scrollHeight - innerHeight), 0, 1);
    $('span', track).style.transform = `scaleX(${progress})`;
    track.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  let activeTab = 'people';
  function filterGuide() {
    const search = $('#guide-search');
    if (!search) return;
    const normalize = t => t.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
    const query = normalize(search.value);
    let results = 0;
    $$('.guide-entry', $(`#${activeTab}-panel`)).forEach(entry => {
      const matches = normalize(entry.dataset.searchText).includes(query);
      entry.hidden = !matches;
      if (matches) results++;
    });
    $('#search-empty').hidden = results > 0;
  }
  function setGuideTab(id) {
    activeTab = id === 'places' ? 'places' : 'people';
    $$('[data-guide-tab]').forEach(tab => {
      const selected = tab.dataset.guideTab === activeTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });
    filterGuide();
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-open')) return openDialog(button.dataset.open);
    if (button.hasAttribute('data-close')) return button.closest('dialog')?.close();
    if (button.hasAttribute('data-theme-choice')) return setTheme(button.dataset.themeChoice);
    if (button.hasAttribute('data-save-book')) {
      const data = bookmarks();
      data.book = !data.book;
      write(bookKey, data); drawSaved();
      return notify(data.book ? 'Книга добавлена в закладки' : 'Книга удалена из закладок');
    }
    if (button.hasAttribute('data-save-place')) {
      const data = bookmarks();
      if (Object.hasOwn(data.marks, chapter)) { delete data.marks[chapter]; notify('Закладка удалена'); }
      else { data.marks[chapter] = currentPlace(); notify('Место чтения сохранено в закладках'); }
      write(bookKey, data); return drawSaved();
    }
    if (button.hasAttribute('data-remove')) {
      const data = bookmarks();
      if (button.dataset.remove === 'book') data.book = false;
      else delete data.marks[button.dataset.remove];
      write(bookKey, data); drawSaved();
      const nextFocus = $('[data-saved-row]:not([hidden]) [data-remove]') || $('#bookmark-empty a');
      nextFocus?.focus({ preventScroll: true });
      return notify('Закладка удалена');
    }
    if (button.hasAttribute('data-complete')) {
      markComplete(true);
      return notify(reading().done.includes(chapter) ? 'Глава отмечена как прочитанная' : 'Отметка о прочтении снята');
    }
    if (button.hasAttribute('data-guide-tab')) return setGuideTab(button.dataset.guideTab);
    if (button.id === 'clear-search') { $('#guide-search').value = ''; filterGuide(); return $('#guide-search').focus(); }
    if (button.hasAttribute('data-font-change') || button.hasAttribute('data-font-family') || button.hasAttribute('data-spacing')) {
      const anchor = currentPlace();
      if (button.dataset.fontChange) settings.size = clamp(settings.size + Number(button.dataset.fontChange), 16, 28);
      if (button.dataset.fontFamily) settings.family = button.dataset.fontFamily;
      if (button.dataset.spacing) settings.spacing = button.dataset.spacing;
      write(fontKey, settings); applyFontSettings();
      if (anchor.para) restorePlace(anchor);
      updateTrack();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.target.matches('input, textarea, select') || $('dialog[open]')) return;
    if (event.target.matches('[data-guide-tab]') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      const id = event.key === 'Home' ? 'people' : event.key === 'End' ? 'places' : activeTab === 'people' ? 'places' : 'people';
      setGuideTab(id); $(`#${id}-tab`).focus();
    }
    if (chapter && event.altKey && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      $(event.key === 'ArrowRight' ? '[data-next]' : '[data-prev]')?.click();
    }
  });
  $('#guide-search')?.addEventListener('input', filterGuide);
  setTheme(root.dataset.theme, false);
  applyFontSettings();
  drawSaved();
  drawReading();

  if (chapter) {
    const state = reading();
    const query = new URLSearchParams(location.search);
    const place = query.has('bookmark') ? bookmarks().marks[chapter] : query.has('resume') ? state.positions[chapter] : null;
    state.last = chapter;
    write(readKey, state);
    const initializeReading = () => requestAnimationFrame(() => {
      if (place) restorePlace(place);
      readyToSave = true;
      updateTrack();
    });
    (document.fonts?.ready || Promise.resolve()).then(initializeReading);
    let framePending = false;
    window.addEventListener('scroll', () => {
      if (!framePending) { framePending = true; requestAnimationFrame(() => { updateTrack(); framePending = false; }); }
      clearTimeout(saveTimer); saveTimer = setTimeout(savePosition, 180);
    }, { passive: true });
    window.addEventListener('resize', updateTrack, { passive: true });
    window.addEventListener('pagehide', savePosition);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') savePosition(); });
    $('[data-next]')?.addEventListener('click', () => markComplete(false));
  }
  window.addEventListener('pageshow', () => { drawSaved(); drawReading(); });
  window.addEventListener('storage', event => {
    if (event.key === bookKey) drawSaved();
    if (event.key === readKey) drawReading();
    if (event.key === 'litera-theme') setTheme(event.newValue, false);
  });
})();