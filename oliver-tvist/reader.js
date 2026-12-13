(function () {
  'use strict';

  const root = document.documentElement;
  const find = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const prefix = 'pereplet:oliver-twist:';
  const memory = new Map();
  const defaults = { theme: 'paper', light: 'paper', font: 'serif', size: 20, spacing: 'regular' };
  const file = number => 'glava-' + String(Number(number)).padStart(2, '0') + '.html';
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(prefix + key)) || memory.get(key);
    } catch {
      return memory.get(key);
    }
  }

  function store(key, value) {
    memory.set(key, value);
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch {
      // Storage may be disabled for local files. Reading still works in memory.
    }
  }

  function apply(settings) {
    root.dataset.theme = settings.theme;
    root.dataset.font = settings.font;
    root.dataset.spacing = settings.spacing;
    root.style.setProperty('--size', settings.size + 'px');
  }

  // Set the theme before the stylesheet paints, including on chapter changes.
  let settings = { ...defaults, ...read('settings') };
  apply(settings);

  function init() {
    const number = Number(document.body.dataset.chapter);
    const roman = document.body.dataset.roman;
    const text = find('#text');
    const paragraphs = text ? all('p', text) : [];
    const bar = find('.site-header');
    const progress = find('#progress');
    const topButton = find('#to-top');
    const library = find('#library');
    const contents = find('#contents');
    const entries = all('.toc-entry');
    const input = find('input[type="search"]');
    const mode = find('#mode');
    const toast = find('#toast');
    const start = find('#start');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let toastTimer;
    let saveTimer;
    let mounted = false;

    // Keep the paragraph and an offset within it, not a viewport-dependent page number.
    function position() {
      const top = bar.offsetHeight + 18;
      const element = paragraphs.find(p => p.getBoundingClientRect().bottom > top) || paragraphs.at(-1);
      const rect = element.getBoundingClientRect();
      const atStart = element === paragraphs[0] && rect.top > top + 1;
      return {
        number, roman,
        paragraph: atStart ? '' : element.id,
        offset: atStart ? 0 : clamp((top - rect.top) / rect.height, -1, 1),
        percent: progress.value,
      };
    }

    function restore(place) {
      if (!text || place?.number !== number) return;
      const target = document.getElementById(place.paragraph);
      if (!target) {
        window.scrollTo(0, 0);
      } else {
        const rect = target.getBoundingClientRect();
        window.scrollBy(0, rect.top + rect.height * place.offset - bar.offsetHeight - 18);
      }
      updateScroll();
    }

    function savePosition() {
      clearTimeout(saveTimer);
      if (!text || !mounted) return;
      const current = position();
      store('last', current);
      const history = read('progress') || {};
      if (history[number] !== current.percent) {
        history[number] = current.percent;
        store('progress', history);
      }
    }

    function updateScroll() {
      topButton.hidden = window.scrollY < innerHeight * .95;
      if (!text) return;
      const end = text.getBoundingClientRect().bottom + scrollY - innerHeight + 24;
      progress.value = clamp(Math.round(scrollY / Math.max(end, 1) * 100), 0, 100);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(savePosition, 220);
    }

    function updateStart() {
      const last = read('last');
      if (start && last) {
        start.href = file(last.number) + '#resume';
        find('span', start).textContent = 'Продолжить чтение';
        const hint = find('.resume-hint');
        hint.textContent = `Глава ${last.roman}` + (last.percent > 0 ? ` \u00b7 ${last.percent}%` : '');
        hint.hidden = false;
      }
      const history = read('progress') || {};
      for (const row of entries) {
        const percent = history[row.dataset.number] || 0;
        row.classList.toggle('reading', percent > 0);
        row.style.setProperty('--read', percent + '%');
      }
    }

    function syncSettings() {
      const night = settings.theme === 'night';
      mode.title = night ? 'Выключить ночную тему' : 'Включить ночную тему';
      mode.setAttribute('aria-label', mode.title);
      for (const button of all('[data-pref]')) {
        button.setAttribute('aria-pressed', String(settings[button.dataset.pref] === button.value));
      }
      find('#size-display').value = settings.size;
      find('[data-size="-1"]').disabled = settings.size <= 16;
      find('[data-size="1"]').disabled = settings.size >= 30;
    }

    function changeSettings(patch) {
      const place = text && position();
      Object.assign(settings, patch);
      if (settings.theme !== 'night') settings.light = settings.theme;
      store('settings', settings);
      apply(settings);
      syncSettings();
      if (place?.paragraph) {
        restore(place);
        document.fonts.ready.then(() => restore(place));
      }
    }

    mode.addEventListener('click', () => changeSettings({ theme: settings.theme === 'night' ? settings.light : 'night' }));
    for (const button of all('[data-pref]')) {
      button.addEventListener('click', () => changeSettings({ [button.dataset.pref]: button.value }));
    }
    for (const button of all('[data-size]')) {
      button.addEventListener('click', () => changeSettings({ size: clamp(settings.size + Number(button.dataset.size), 16, 30) }));
    }
    find('#reset-settings').addEventListener('click', () => changeSettings(defaults));

    function notify(message) {
      clearTimeout(toastTimer);
      find('span', toast).textContent = message;
      toast.hidden = false;
      toastTimer = setTimeout(() => { toast.hidden = true; }, 3300);
    }

    function syncMarks() {
      const marks = read('bookmarks') || {};
      const any = Object.keys(marks).length > 0;
      for (const button of all('[data-mark]')) {
        const active = Boolean(marks[button.dataset.mark]);
        const chapter = button.closest('.toc-entry')?.dataset.roman || roman;
        button.setAttribute('aria-pressed', String(active));
        button.title = active ? 'Убрать закладку' : 'Добавить закладку';
        button.setAttribute('aria-label', `${button.title}: глава ${chapter}`);
        if (text) find('span', button).textContent = active ? 'В закладках' : 'В закладки';
      }
      find('.tools [data-panel="bookmarks"]')?.classList.toggle('has-marks', any);
      find('#no-marks').hidden = any;
      const list = find('#marks-list');
      const template = find('#mark-template');
      list.replaceChildren();
      for (const mark of Object.values(marks).sort((a, b) => b.added - a.added)) {
        const row = template.content.firstElementChild.cloneNode(true);
        const link = find('a', row);
        link.href = file(mark.number) + (mark.paragraph ? '#bookmark' : '');
        find('strong', row).textContent = `Глава ${mark.roman}`;
        find('span', row).textContent = mark.excerpt;
        find('small', row).textContent = mark.paragraph ? `Прочитано в главе: ${mark.percent}%` : 'Начало главы';
        const remove = find('button', row);
        remove.setAttribute('aria-label', `Убрать закладку: глава ${mark.roman}`);
        remove.addEventListener('click', () => {
          const saved = read('bookmarks');
          delete saved[mark.number];
          store('bookmarks', saved);
          syncMarks();
          (find('button', list) || find('[data-close]', library)).focus();
        });
        link.addEventListener('click', event => {
          if (number !== mark.number || event.ctrlKey || event.metaKey) return;
          event.preventDefault();
          library.close();
          restore(mark);
        });
        list.append(row);
      }
    }

    for (const button of all('[data-mark]')) {
      button.addEventListener('click', () => {
        const row = button.closest('.toc-entry');
        const id = Number(button.dataset.mark);
        const marks = read('bookmarks') || {};
        if (marks[id]) {
          delete marks[id];
          notify('Закладка удалена');
        } else {
          const place = text ? position() : { number: id, roman: row.dataset.roman, paragraph: '' };
          const source = document.getElementById(place.paragraph) || (text ? find('.chapter-title') : find('.chapter-caption', row));
          const excerpt = source.textContent.trim().replace(/\s+/g, ' ').replace(/^(.{1,115})\s.+$/, '$1\u2026');
          marks[id] = { ...place, excerpt, added: Date.now() };
          notify('Закладка добавлена');
        }
        store('bookmarks', marks);
        syncMarks();
      });
    }

    function filter() {
      const value = input.value.trim().toLowerCase().replaceAll('ё', 'е');
      const query = value.replace(/^глава\s+/, '');
      const digits = /^\d+$/.test(query);
      const isRoman = /^[ivxl]+$/.test(query);
      const words = query.split(/\s+/);
      let count = 0;
      for (const row of entries) {
        if (digits) row.hidden = +row.dataset.number !== +query;
        else if (isRoman) row.hidden = row.dataset.roman.toLowerCase() !== query;
        else {
          const label = row.querySelector('a').textContent.toLowerCase().replaceAll('ё', 'е');
          row.hidden = !words.every(word => label.includes(word));
        }
        if (!row.hidden) count++;
      }
      find('.search-box .clear-search').hidden = !input.value;
      find('.empty-search').hidden = count > 0;
      const total = find('#count');
      const labels = { one: 'глава', few: 'главы', many: 'глав' };
      if (total) total.textContent = `${count} ${labels[new Intl.PluralRules('ru').select(count)]}`;
      if (library.open) find('.chapters').scrollTop = 0;
    }

    if (input) {
      input.addEventListener('input', filter);
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') find('.toc-entry:not([hidden]) a')?.click();
        if (event.key === 'Escape' && input.value) {
          event.preventDefault();
          input.value = '';
          filter();
        }
      });
      for (const reset of all('.clear-search')) {
        reset.addEventListener('click', () => {
          input.value = '';
          filter();
          input.focus();
        });
      }
    }

    function openPanel(panel) {
      toast.hidden = true;
      const showChapters = panel === 'chapters';
      if (text) {
        contents.hidden = !showChapters;
        for (const tab of all('button[data-panel]', library)) {
          tab.setAttribute('aria-pressed', String(tab.dataset.panel === panel));
        }
      }
      find('#marks').hidden = showChapters;
      if (!library.open) library.showModal();
      if (showChapters) {
        input.value = '';
        filter();
        const list = find('.chapters', contents);
        const current = find('[aria-current]', list);
        list.scrollTop = current.getBoundingClientRect().top - list.getBoundingClientRect().top - 1;
      }
    }

    for (const control of all('[data-panel]')) {
      control.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        openPanel(control.dataset.panel);
      });
    }
    for (const button of all('[data-open]')) {
      button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
    }
    for (const dialog of all('dialog')) {
      find('[data-close]', dialog).addEventListener('click', () => dialog.close());
      dialog.addEventListener('click', event => {
        if (event.target.closest('a')) dialog.close();
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
      });
    }

    document.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
      if (event.target.matches('input,textarea') || find('dialog[open]')) return;
      if (event.key === '/' && input) {
        event.preventDefault();
        if (text) openPanel('chapters');
        else contents.scrollIntoView();
        input.focus();
      } else if (text && !event.repeat && !window.getSelection().toString()) {
        if (event.key === 'ArrowLeft') find('.reader-nav [rel="prev"]')?.click();
        if (event.key === 'ArrowRight') find('.reader-nav [rel="next"]')?.click();
      }
    });
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }));

    function refresh() {
      settings = { ...defaults, ...read('settings') };
      apply(settings);
      syncSettings();
      syncMarks();
      updateStart();
      if (input) filter();
      updateScroll();
    }

    refresh();
    window.addEventListener('storage', event => {
      if (event.key === prefix + 'settings') refresh();
      if (event.key === prefix + 'bookmarks') syncMarks();
      if (event.key === prefix + 'last' && start) updateStart();
    });
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
    window.addEventListener('pagehide', savePosition);
    document.addEventListener('visibilitychange', () => { if (document.hidden) savePosition(); });

    if (text) {
      // Imported styles can still be loading at DOMContentLoaded. Wait for the
      // final text metrics before using a stored paragraph offset.
      window.addEventListener('load', async () => {
        await document.fonts.ready;
        if (location.hash === '#resume') restore(read('last'));
        if (location.hash === '#bookmark') restore(read('bookmarks')?.[number]);
        mounted = true;
        updateScroll();
        savePosition();
      }, { once: true });
    }
  }

  document.addEventListener('DOMContentLoaded', init, { once: true });
})();