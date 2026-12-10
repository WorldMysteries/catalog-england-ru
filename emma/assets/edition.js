(() => {
  'use strict';

  const root = document.documentElement;
  const isChapter = root.dataset.page === 'chapter';
  const count = 55;
  const themes = { paper: '#f8f4ec', sepia: '#efe1c7', night: '#201c1d' };
  const versionFromQuery = { en: 'original', ru: 'pereskaz' };
  const memory = new Map();
  const key = (name) => `emma-edition:${name}`;
  const bound = (value, min, max) => Math.min(max, Math.max(min, value));
  const isNumber = (number) => Number.isInteger(number) && number >= 1 && number <= count;
  const version = (value) => value === 'original' ? 'original' : 'pereskaz';
  const chapterFile = (number) => `./glava-${String(number).padStart(2, '0')}.html`;
  const args = new URLSearchParams(location.search);

  function read(name, fallback) {
    if (memory.has(name)) return memory.get(name);
    try {
      return JSON.parse(localStorage.getItem(key(name))) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function write(name, value) {
    memory.set(name, value);
    try {
      localStorage.setItem(key(name), JSON.stringify(value));
    } catch {
      // Reading and navigation do not depend on storage being available.
    }
  }

  const savedPreferences = read('settings', {});
  const settings = {
    theme: Object.hasOwn(themes, savedPreferences.theme) ? savedPreferences.theme : 'paper',
    size: Number.isFinite(savedPreferences.size) ? bound(savedPreferences.size, 16, 30) : 20,
    version: version(savedPreferences.version),
  };

  function applyAppearance() {
    root.dataset.theme = settings.theme;
    root.style.setProperty('--reader-size', `${settings.size}px`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themes[settings.theme]);
  }

  if (isChapter) applyAppearance();

  function announce(message) {
    const status = document.querySelector('[data-status]');
    if (status) status.textContent = message;
  }

  function useTabs(name, defaultTab, onSelect) {
    const nav = document.querySelector(`[data-tab-group="${name}"]`);
    if (!nav) return null;
    const tabs = [...nav.querySelectorAll('[data-tab]')];
    const panels = new Map(tabs.map((tab) => [tab.dataset.tab, document.getElementById(tab.dataset.tab)]));
    let current;

    function select(id, animate = false) {
      const next = panels.has(id) ? id : defaultTab;
      if (next === current) return;
      current = next;
      for (const tab of tabs) {
        const panel = panels.get(tab.dataset.tab);
        const selected = tab.dataset.tab === next;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panel.hidden = !selected;
        panel.classList.toggle('panel-enter', selected && animate);
      }
      onSelect?.(next, animate);
    }

    function choose(tab) {
      if (tab.dataset.tab === current) return;
      try { history.pushState(null, '', tab.hash); } catch { /* Tabs still work without history. */ }
      select(tab.dataset.tab, true);
    }

    nav.setAttribute('role', 'tablist');
    tabs.forEach((tab, index) => {
      const panel = panels.get(tab.dataset.tab);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.removeAttribute('aria-label');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;

      tab.addEventListener('click', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        choose(tab);
      });
      tab.addEventListener('keydown', (event) => {
        const keys = {
          ArrowLeft: (index - 1 + tabs.length) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
          ' ': index,
        };
        if (!(event.key in keys) || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        const next = tabs[keys[event.key]];
        next.focus({ preventScroll: true });
        choose(next);
      });
    });

    const sync = () => select(location.hash.slice(1));
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    sync();
    return { panel: () => panels.get(current), current: () => current };
  }

  function savedBookmarks() {
    const items = read('bookmarks', []);
    return Array.isArray(items)
      ? items.filter((item) => item && isNumber(item.number) && typeof item.title === 'string')
      : [];
  }

  function textHref(number, mode, target) {
    const query = new URLSearchParams();
    query.set('text', mode === 'original' ? 'en' : 'ru');
    if (target) query.set(target, '1');
    return `${chapterFile(number)}?${query}`;
  }

  function syncBookmarkToggle(number) {
    const button = document.querySelector('[data-bookmark-toggle]');
    if (!button) return;
    const pressed = savedBookmarks().some((item) => item.number === number);
    const label = pressed ? 'Убрать закладку' : 'Добавить закладку';
    button.setAttribute('aria-pressed', String(pressed));
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function renderBookmarks() {
    const container = document.querySelector('[data-bookmarks]');
    if (!container) return;
    const items = savedBookmarks();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent = 'Здесь будут главы, которые вы сохраните во время чтения.';
      container.replaceChildren(empty);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'bookmark-items';
    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'bookmark-item';
      const link = document.createElement('a');
      link.href = textHref(item.number, item.version, 'mark');
      const details = document.createElement('span');
      details.textContent = `Том ${['I', 'II', 'III'][item.volume - 1] || 'I'} · Глава ${item.local || item.number}${item.version === 'original' ? ' · EN' : ''}`;
      link.append(details, item.title);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'icon-button';
      remove.dataset.removeBookmark = String(item.number);
      remove.setAttribute('aria-label', `Удалить закладку: ${item.title}`);
      remove.title = 'Удалить закладку';
      const close = document.querySelector('#dialog-bookmarks .sheet-header svg');
      if (close) remove.append(close.cloneNode(true));
      li.append(link, remove);
      list.append(li);
    }
    container.replaceChildren(list);
  }

  function setupDialogs() {
    let opener;
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-dialog-open]');
      if (button) {
        const dialog = document.getElementById(`dialog-${button.dataset.dialogOpen}`);
        if (!dialog || typeof dialog.showModal !== 'function' || dialog.open) return;
        const previous = button.closest('dialog');
        if (!previous) opener = button;
        previous?.close();
        if (button.dataset.dialogOpen === 'bookmarks') renderBookmarks();
        dialog.showModal();
        return;
      }

      const remove = event.target.closest('[data-remove-bookmark]');
      if (remove) {
        const before = [...document.querySelectorAll('[data-remove-bookmark]')];
        const index = before.indexOf(remove);
        const number = Number(remove.dataset.removeBookmark);
        write('bookmarks', savedBookmarks().filter((item) => item.number !== number));
        syncBookmarkToggle(Number(root.dataset.number));
        renderBookmarks();
        const after = [...document.querySelectorAll('[data-remove-bookmark]')];
        (after[Math.min(index, after.length - 1)] || document.querySelector('#dialog-bookmarks form button'))?.focus();
        announce('Закладка удалена');
      }
    });

    document.querySelectorAll('.sheet').forEach((dialog) => {
      dialog.addEventListener('click', (event) => {
        if (event.target.closest('a[href]')) dialog.close();
        if (event.target !== dialog) return;
        const { left, top, right, bottom } = dialog.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
      });
      dialog.addEventListener('close', () => {
        if (document.querySelector('.sheet[open]')) return;
        opener?.focus({ preventScroll: true });
        opener = null;
      });
    });
  }

  function updateResumeLink() {
    const link = document.querySelector('[data-resume]');
    if (!link) return;
    const latest = read('position', null);
    const saved = isNumber(latest?.number);
    link.href = saved ? textHref(latest.number, latest.version, 'resume') : chapterFile(1);
    link.querySelector('span').textContent = saved ? 'Продолжить чтение' : 'Начать чтение';
    document.querySelectorAll('[data-chapter-row]').forEach((row) => {
      row.toggleAttribute('data-current', saved && Number(row.dataset.chapterRow) === latest.number);
    });
  }

  function setupReader() {
    const number = Number(root.dataset.number);
    const title = document.getElementById('chapter-title').textContent;
    const requested = read('position', null);
    const bookmark = args.has('mark') ? savedBookmarks().find((item) => item.number === number) : null;
    const resume = args.has('resume') && requested?.number === number ? requested : null;
    const startingPoint = (bookmark || resume)?.point;
    const format = Object.hasOwn(versionFromQuery, args.get('text')) ? versionFromQuery[args.get('text')] : null;
    const preferred = format || (bookmark || resume)?.version || settings.version;
    const turnLinks = [...document.querySelectorAll('[data-turn]')];
    const progress = document.querySelector('[data-reading-progress]');
    const themeChoices = [...document.querySelectorAll('[data-theme-choice]')];
    const sizeButtons = [...document.querySelectorAll('[data-font-step]')];
    const output = document.querySelector('[data-font-size]');
    let pending = 0;
    let scheduled = 0;
    let restoring = Boolean(startingPoint);

    const tabs = useTabs('versions', version(preferred), (mode, changed) => {
      turnLinks.forEach((link) => {
        const url = new URL(link.href);
        url.searchParams.set('text', mode === 'original' ? 'en' : 'ru');
        link.href = url.href;
      });
      if (changed) {
        settings.version = mode;
        write('settings', settings);
      }
      requestAnimationFrame(() => measure(changed));
    });

    function refreshControls() {
      applyAppearance();
      themeChoices.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === settings.theme)));
      sizeButtons.forEach((button) => { button.disabled = Number(button.dataset.fontStep) < 0 ? settings.size <= 16 : settings.size >= 30; });
      output.textContent = settings.size;
    }

    // Anchor saved positions to a paragraph so they survive reflow on a different screen.
    function pointIn(panel) {
      const y = document.querySelector('.reader-header').offsetHeight + 24;
      if (panel.getBoundingClientRect().top > y) return { paragraph: -1, top: scrollY };
      const paragraphs = [...panel.querySelectorAll('p')];
      const index = paragraphs.findIndex((p) => p.getBoundingClientRect().bottom >= y);
      if (index < 0) return { paragraph: paragraphs.length - 1, share: 1 };
      const rect = paragraphs[index].getBoundingClientRect();
      return { paragraph: index, share: bound((y - rect.top) / (rect.height || 1), 0, 1) };
    }

    function goToPoint(panel, point) {
      const p = panel.querySelectorAll('p')[point.paragraph];
      if (p && Number.isFinite(point.share)) {
        const y = document.querySelector('.reader-header').offsetHeight + 24;
        const rect = p.getBoundingClientRect();
        window.scrollTo(0, scrollY + rect.top + rect.height * bound(point.share, 0, 1) - y);
      } else if (Number.isFinite(point.top)) {
        window.scrollTo(0, Math.max(0, point.top));
      }
    }

    let lastPoint = '';
    function measure(save = false) {
      const panel = tabs.panel();
      const rect = panel.getBoundingClientRect();
      const readShare = scrollY > 0 ? bound((innerHeight - rect.top) / (rect.height || 1), 0, 1) : 0;
      const whole = (number - 1 + readShare) / count;
      progress.style.setProperty('--progress', String(whole));
      progress.setAttribute('aria-valuenow', String(Math.round(whole * 100)));
      if (!save || restoring) return;
      const state = { number, version: tabs.current(), point: pointIn(panel) };
      const signature = JSON.stringify(state);
      if (signature === lastPoint) return;
      lastPoint = signature;
      write('position', state);
    }

    function onScroll() {
      if (!scheduled) {
        scheduled = requestAnimationFrame(() => {
          scheduled = 0;
          measure();
        });
      }
      clearTimeout(pending);
      pending = setTimeout(() => measure(true), 160);
    }

    themeChoices.forEach((button) => button.addEventListener('click', () => {
      settings.theme = button.dataset.themeChoice;
      refreshControls();
      write('settings', settings);
    }));
    sizeButtons.forEach((button) => button.addEventListener('click', () => {
      const before = pointIn(tabs.panel());
      settings.size = bound(settings.size + 2 * Number(button.dataset.fontStep), 16, 30);
      refreshControls();
      goToPoint(tabs.panel(), before);
      write('settings', settings);
      measure(true);
    }));

    document.querySelector('[data-bookmark-toggle]').addEventListener('click', () => {
      const items = savedBookmarks();
      const exists = items.some((item) => item.number === number);
      write('bookmarks', exists ? items.filter((item) => item.number !== number) : [{
        number,
        title,
        volume: Number(root.dataset.volume),
        local: root.dataset.localNumber,
        version: tabs.current(),
        point: pointIn(tabs.panel()),
      }, ...items]);
      syncBookmarkToggle(number);
      announce(exists ? 'Закладка удалена' : 'Закладка добавлена');
    });

    refreshControls();
    syncBookmarkToggle(number);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('pagehide', () => measure(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) measure(true); });

    if (startingPoint) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(() => {
        goToPoint(tabs.panel(), startingPoint);
        restoring = false;
        measure(true);
      }));
    } else {
      measure(true);
    }
  }

  function init() {
    root.classList.add('is-enhanced');
    setupDialogs();
    if (isChapter) setupReader();
    if (root.dataset.page === 'home') {
      useTabs('volumes', 'tom-1');
      updateResumeLink();
      if (/^#tom-[1-3]$/.test(location.hash) && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
        requestAnimationFrame(() => document.getElementById('oglavlenie').scrollIntoView());
      }
    }
    window.addEventListener('pageshow', () => {
      if (!isChapter) updateResumeLink();
      else syncBookmarkToggle(Number(root.dataset.number));
    });
    window.addEventListener('storage', (event) => {
      for (const name of ['settings', 'position', 'bookmarks']) {
        if (event.key === key(name) || event.key === null) memory.delete(name);
      }
      updateResumeLink();
      syncBookmarkToggle(Number(root.dataset.number));
      if (document.getElementById('dialog-bookmarks')?.open) renderBookmarks();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();