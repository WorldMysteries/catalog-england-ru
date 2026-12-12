(() => {
  'use strict';

  const root = document.documentElement;
  const prefix = 'baskervilles:1:';
  const defaults = { theme: 'paper', day: 'paper', size: matchMedia('(max-width: 700px)').matches ? 19 : 21, font: 'serif', leading: '1.75' };
  let options = { ...defaults, ...read('settings', {}) };

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback; }
    catch { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(prefix + key, JSON.stringify(value)); return true; }
    catch { return false; }
  }

  function applyOptions() {
    root.dataset.theme = options.theme;
    root.dataset.font = options.font;
    root.style.setProperty('--reader-size', options.size + 'px');
    root.style.setProperty('--leading', options.leading);
  }

  // Apply the saved paper and typesetting before the body is painted.
  root.classList.add('js');
  applyOptions();
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    const $ = (selector, parent = document) => parent.querySelector(selector);
    const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
    const element = (tag, text, className) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      if (className) node.className = className;
      return node;
    };
    const catalog = JSON.parse($('#catalog').textContent);
    const current = Number(document.body.dataset.current) || 0;
    const chapter = number => catalog[number - 1];
    const header = $('.site-header');
    const paragraphs = all('#text > p');
    const text = $('#text');
    const bar = $('.reading-bar');
    const positionButtons = all('[data-position-mark]');
    const query = $('#query');
    const results = $('#search-results');
    const status = $('#search-status');
    const savedList = $('#saved-list');
    const currentMark = (c, p) => marks.find(m => m.c === c && m.p === p);
    let marks = read('bookmarks', []);
    let last = read('last', null);
    let readingProgress = read('progress', {});
    let noticeTimer, saveTimer, ready = false;
    let searchPending = false;

    function notify(message) {
      const notice = $('#notice');
      notice.textContent = message;
      notice.classList.add('visible');
      clearTimeout(noticeTimer);
      noticeTimer = setTimeout(() => notice.classList.remove('visible'), 2100);
    }

    function openPanel(id) {
      const panel = document.getElementById(id);
      $('dialog[open]')?.close();
      if (id === 'bookmarks') showMarks();
      if (id === 'search') search();
      panel.showModal();
      if (id === 'search') { query.focus(); query.select(); }
      if (id === 'chapters') $('.jump-list [aria-current]').scrollIntoView({ block: 'center' });
    }

    all('dialog').forEach(panel => {
      panel.addEventListener('click', event => {
        if (event.target === panel || event.target.closest('[data-close], a')) panel.close();
      });
    });
    all('[data-dialog]').forEach(button => {
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-controls', button.dataset.dialog);
      button.addEventListener('click', () => openPanel(button.dataset.dialog));
    });
    all('[data-contents]').forEach(link => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (current) {
        event.preventDefault();
        openPanel('chapters');
      } else if ($('#contents')) {
        event.preventDefault();
        if (location.hash !== '#contents') history.pushState(null, '', '#contents');
        $('#contents').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    }));

    // The reading position is an anchor in a paragraph, not a page pixel.
    // It survives a changed type size, line spacing or viewport width.
    const inset = () => header.offsetHeight + 16;
    function position() {
      const y = inset();
      const top = paragraphs[0].getBoundingClientRect().top;
      const total = Math.max(1, scrollY + text.getBoundingClientRect().bottom - innerHeight + bar.offsetHeight + 14);
      const percent = Math.max(0, Math.min(100, Math.floor(100 * scrollY / total)));
      if (top > y + 1) return { c: current, p: 0, offset: 0, percent };
      let left = 0, right = paragraphs.length - 1;
      while (left < right) {
        const mid = (left + right) >> 1;
        if (paragraphs[mid].getBoundingClientRect().bottom > y) right = mid;
        else left = mid + 1;
      }
      const rect = paragraphs[left].getBoundingClientRect();
      const offset = Math.min(.98, Math.max(0, (y - rect.top) / rect.height));
      return { c: current, p: left + 1, offset, percent };
    }

    function goTo(node, offset = 0) {
      const rect = node.getBoundingClientRect();
      window.scrollBy(0, rect.top - inset() + rect.height * offset);
    }

    function visitAnchor() {
      const p = Number(location.hash.match(/^#p(\d+)$/)?.[1]);
      const paragraph = paragraphs[p - 1];
      if (!paragraph) return;
      const params = new URLSearchParams(location.search);
      const locationMark = params.has('bookmark') ? currentMark(current, p) : null;
      const from = params.has('resume') && last?.c === current && last.p === p ? last : locationMark;
      const term = params.get('q');
      if (term && !paragraph.querySelector('mark')) {
        const original = paragraph.textContent;
        const at = normalize(original).indexOf(normalize(term));
        if (at >= 0) paragraph.replaceChildren(...highlight(original, at, term.length));
      }
      const hit = paragraph.querySelector('mark');
      if (hit) goTo(hit);
      else {
        goTo(paragraph, from?.offset);
        if (!params.has('resume')) paragraph.classList.add('landed');
      }
    }

    function saveLocation() {
      if (!ready) return;
      last = position();
      readingProgress[current] = last.percent;
      write('last', last);
      write('progress', readingProgress);
    }

    function markAddress(mark, kind) {
      const file = chapter(mark.c).href;
      return mark.p ? `${file}?${kind}#p${mark.p}` : file;
    }

    function showProgress() {
      if (last && chapter(last.c)) {
        const next = last.percent === 100;
        const finished = next && last.c === catalog.length;
        const target = next ? { c: finished ? 1 : last.c + 1, p: 0 } : last;
        all('[data-start]').forEach(link => {
          link.href = markAddress(target, 'resume');
          $('span', link).textContent = finished ? 'Читать заново' : 'Продолжить чтение';
        });
        const time = $('#time-label');
        if (time && !finished) {
          const at = !next && last.percent ? `, ${last.percent}%` : '';
          time.textContent = `Глава ${chapter(target.c).roman}${at}`;
        }
      }
      all('[data-minute]').forEach(label => {
        const percent = readingProgress[label.dataset.minute];
        if (!label.dataset.default) label.dataset.default = label.textContent;
        label.textContent = percent === 100 ? 'Прочитано' : percent ? `Прочитано ${percent}%` : label.dataset.default;
      });
    }

    function updateMarkButtons(p) {
      const marked = Boolean(currentMark(current, p));
      const label = marked ? 'Убрать закладку' : 'Поставить закладку';
      for (const button of positionButtons) {
        if (button.getAttribute('aria-pressed') === String(marked)) continue;
        button.setAttribute('aria-pressed', String(marked));
        button.setAttribute('aria-label', label);
        button.title = label;
        $('span', button).textContent = label;
      }
    }

    function showMarks() {
      $('.bookmarks-btn').classList.toggle('has-marks', marks.length > 0);
      all('[data-mark]').forEach(button => {
        const c = Number(button.dataset.mark);
        const marked = Boolean(currentMark(c, 0));
        button.title = marked ? 'Убрать из закладок' : 'Добавить в закладки';
        button.setAttribute('aria-label', `${button.title}: ${chapter(c).title}`);
        button.setAttribute('aria-pressed', String(marked));
      });
      if (current) updateMarkButtons(position().p);
      savedList.replaceChildren();
      $('#no-bookmarks').hidden = marks.length > 0;
      marks.forEach(mark => {
        const c = chapter(mark.c);
        const item = element('div', '', 'saved-item');
        const link = element('a', '', 'saved-link');
        link.href = markAddress(mark, 'bookmark');
        const label = `Глава ${c.roman}` + (mark.p ? `, ${mark.percent}%` : '');
        link.append(element('span', label), element('strong', c.title));
        if (mark.excerpt) link.append(element('p', mark.excerpt));
        const remove = element('button', '', 'icon-btn');
        remove.setAttribute('aria-label', `Удалить закладку: ${label}`);
        remove.title = 'Удалить закладку';
        remove.append($('.icon-close').cloneNode(true));
        remove.addEventListener('click', () => toggleMark(mark));
        item.append(link, remove);
        savedList.append(item);
      });
    }

    function toggleMark(mark) {
      const found = currentMark(mark.c, mark.p);
      if (found) marks = marks.filter(m => m !== found);
      else {
        if (mark.p) {
          const line = paragraphs[mark.p - 1].textContent.replace(/\s/g, ' ');
          const start = Math.max(0, Math.floor(line.length * mark.offset) - 15);
          mark.excerpt = excerpt(line, start, start + 112).text;
        }
        marks.unshift(mark);
      }
      const stored = write('bookmarks', marks);
      showMarks();
      if (!stored) notify('Браузер не разрешает сохранять закладки');
      else if (!$('dialog[open]')) notify(found ? 'Закладка удалена' : 'Закладка добавлена');
    }

    all('[data-mark]').forEach(button => button.addEventListener('click', () => toggleMark({ c: Number(button.dataset.mark), p: 0 })));
    positionButtons.forEach(button => button.addEventListener('click', () => toggleMark(position())));

    function syncSettings() {
      all('[data-option]').forEach(button => button.setAttribute('aria-pressed', String(button.value === options[button.dataset.option])));
      $('#font-size').textContent = options.size;
      $('[data-size="-1"]').disabled = options.size <= 15;
      $('[data-size="1"]').disabled = options.size >= 30;
      const caption = options.theme === 'night' ? 'Дневная тема' : 'Ночная тема';
      $('.night-caption').textContent = caption;
      $('.theme-btn').setAttribute('aria-label', caption);
      $('.theme-btn').title = caption;
    }

    function setOption(changes) {
      const here = current && position();
      Object.assign(options, changes);
      if (options.theme !== 'night') options.day = options.theme;
      applyOptions();
      syncSettings();
      write('settings', options);
      if (here?.p) goTo(paragraphs[here.p - 1], here.offset);
      if (current) updateReader();
    }

    all('[data-option]').forEach(button => button.addEventListener('click', () => setOption({ [button.dataset.option]: button.value })));
    all('[data-size]').forEach(button => button.addEventListener('click', () => setOption({ size: options.size + Number(button.dataset.size) })));
    all('[data-night]').forEach(button => button.addEventListener('click', () => setOption({ theme: options.theme === 'night' ? options.day : 'night' })));
    $('#reset-settings').addEventListener('click', () => setOption(defaults));

    const normalize = value => value.toLowerCase().replace(/ё/g, 'е').replace(/\s/g, ' ');
    function excerpt(value, start, end) {
      const left = value.lastIndexOf(' ', Math.max(0, start - 1)) + 1;
      const right = value.indexOf(' ', end);
      const prefix = left ? '\u2026' : '';
      const text = prefix + (right < 0 ? value.slice(left) : value.slice(left, right) + '\u2026');
      return { text, offset: left - prefix.length };
    }
    const highlight = (value, at, size) => [value.slice(0, at), element('mark', value.slice(at, at + size)), value.slice(at + size)];

    function search() {
      const needle = normalize(query.value.trim().replace(/\s+/g, ' '));
      results.replaceChildren();
      results.scrollTop = 0;
      if (needle.length < 2) {
        status.textContent = needle ? 'Введите хотя бы две буквы' : 'Поиск по тексту всех 15 глав';
        return;
      }
      if (!window.bookText) {
        if (searchPending) return;
        searchPending = true;
        status.textContent = 'Поиск...';
        const script = document.createElement('script');
        script.src = 'search-text.js';
        script.onload = () => { searchPending = false; search(); };
        script.onerror = () => { searchPending = false; status.textContent = 'Не удалось загрузить текст для поиска. Попробуйте ещё раз.'; };
        document.head.append(script);
        return;
      }
      const hits = [];
      window.bookText.forEach((lines, i) => {
        const c = catalog[i];
        [c.title, ...lines].forEach((line, p) => {
          const at = normalize(line).indexOf(needle);
          if (at !== -1) hits.push({ c, p, at, line });
        });
      });
      status.textContent = hits.length ? `Найдено фрагментов: ${hits.length}` : 'Ничего не найдено. Попробуйте другое слово.';

      function showMore() {
        $('.more-results', results)?.remove();
        hits.splice(0, 25).forEach(({ c, p, at, line }) => {
          const link = element('a', '', 'search-hit');
          link.href = p ? `${c.href}?q=${encodeURIComponent(needle)}#p${p}` : c.href;
          const start = Math.max(0, at - 50);
          const snippet = excerpt(line, start, at + needle.length + 82);
          const preview = element('p');
          preview.append(...highlight(snippet.text, at - snippet.offset, needle.length));
          link.append(element('span', `Глава ${c.roman}. ${c.title}`), preview);
          results.append(link);
        });
        if (hits.length) {
          const button = element('button', 'Показать ещё', 'more-results');
          button.addEventListener('click', showMore);
          results.append(button);
        }
      }
      showMore();
    }

    query.addEventListener('input', search);
    query.addEventListener('keydown', event => {
      if (event.key === 'Enter') $('.search-hit')?.click();
    });

    function updateReader() {
      const now = position();
      $('#progress-label').textContent = now.percent + '%';
      $('#progress-fill').style.transform = `scaleX(${now.percent / 100})`;
      updateMarkButtons(now.p);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveLocation, 250);
    }

    function refresh() {
      marks = read('bookmarks', marks);
      last = read('last', last);
      readingProgress = read('progress', readingProgress);
      options = read('settings', options);
      applyOptions();
      syncSettings();
      showProgress();
      showMarks();
    }

    refresh();
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
    if (current) {
      window.addEventListener('load', async () => {
        await document.fonts.ready;
        requestAnimationFrame(() => {
          visitAnchor();
          ready = true;
          updateReader();
        });
      });
      window.addEventListener('scroll', updateReader, { passive: true });
      window.addEventListener('resize', updateReader);
      window.addEventListener('hashchange', visitAnchor);
      window.addEventListener('pagehide', saveLocation);
      document.addEventListener('visibilitychange', () => { if (document.hidden) saveLocation(); });
    }

    document.addEventListener('keydown', event => {
      if ($('dialog[open]') || event.defaultPrevented || event.altKey || event.shiftKey) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openPanel('search');
      }
      if (current && !event.metaKey && !event.ctrlKey && !event.repeat && window.getSelection().isCollapsed) {
        if (event.key === 'ArrowLeft') $('#previous').click();
        if (event.key === 'ArrowRight') $('#next').click();
      }
    });
  }
})();