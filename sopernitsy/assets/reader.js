/* «Соперники» — Р. Б. Шеридан · Управление чтением, темами и закладками */
(function () {
  'use strict';

  var PREFIX = 'rivals:';
  var TOTAL_READING = 17;
  var FS_LABELS = ['Мелкий', 'Компактный', 'Обычный', 'Крупный', 'Очень крупный'];
  var root = document.documentElement;
  var body = document.body;

  function storeGet(key, fallback) {
    try {
      var v = window.localStorage.getItem(PREFIX + key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function storeSet(key, val) {
    try {
      window.localStorage.setItem(PREFIX + key, val);
    } catch (e) { /* ignore storage restrictions */ }
  }

  function storeGetJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(PREFIX + key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function storeSetJSON(key, val) {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(val));
    } catch (e) { /* ignore */ }
  }

  function norm(str) {
    return String(str || '').toLowerCase().replace(/ё/g, 'е').trim();
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function plural(n, one, few, many) {
    var m10 = n % 10;
    var m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
    return many;
  }

  /* ---------- Toast ---------- */
  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  /* ---------- Preferences ---------- */
  var state = {
    theme: root.getAttribute('data-theme') || 'paper',
    fs: parseInt(root.getAttribute('data-fs') || '2', 10),
    font: root.getAttribute('data-font') || 'serif',
    lh: root.getAttribute('data-lh') || 'normal',
    width: root.getAttribute('data-width') || 'book',
    layout: root.getAttribute('data-layout') || 'book',
    hints: root.getAttribute('data-hints') || 'on'
  };
  if (isNaN(state.fs) || state.fs < 0 || state.fs > 4) state.fs = 2;

  function syncPrefsUI() {
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-fs', String(state.fs));
    root.setAttribute('data-font', state.font);
    root.setAttribute('data-lh', state.lh);
    root.setAttribute('data-width', state.width);
    root.setAttribute('data-layout', state.layout);
    root.setAttribute('data-hints', state.hints);

    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-theme') === state.theme));
    });
    document.querySelectorAll('[data-set-font]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-font') === state.font));
    });
    document.querySelectorAll('[data-set-lh]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-lh') === state.lh));
    });
    document.querySelectorAll('[data-set-width]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-width') === state.width));
    });
    document.querySelectorAll('[data-set-layout]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-layout') === state.layout));
    });
    document.querySelectorAll('[data-fs-step="-1"]').forEach(function (btn) {
      btn.disabled = state.fs <= 0;
    });
    document.querySelectorAll('[data-fs-step="1"]').forEach(function (btn) {
      btn.disabled = state.fs >= 4;
    });
    var fsVal = document.getElementById('fs-val');
    if (fsVal) fsVal.textContent = FS_LABELS[state.fs];

    var hintsBox = document.getElementById('toggle-hints');
    if (hintsBox) hintsBox.checked = state.hints !== 'off';
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-set-theme]');
    if (t) {
      state.theme = t.getAttribute('data-set-theme');
      storeSet('theme', state.theme);
      syncPrefsUI();
      return;
    }
    var f = e.target.closest('[data-set-font]');
    if (f) {
      state.font = f.getAttribute('data-set-font');
      storeSet('font', state.font);
      syncPrefsUI();
      return;
    }
    var l = e.target.closest('[data-set-lh]');
    if (l) {
      state.lh = l.getAttribute('data-set-lh');
      storeSet('lh', state.lh);
      syncPrefsUI();
      return;
    }
    var w = e.target.closest('[data-set-width]');
    if (w) {
      state.width = w.getAttribute('data-set-width');
      storeSet('width', state.width);
      syncPrefsUI();
      return;
    }
    var ly = e.target.closest('[data-set-layout]');
    if (ly) {
      state.layout = ly.getAttribute('data-set-layout');
      storeSet('layout', state.layout);
      syncPrefsUI();
      return;
    }
    var step = e.target.closest('[data-fs-step]');
    if (step) {
      var delta = parseInt(step.getAttribute('data-fs-step'), 10);
      var next = Math.max(0, Math.min(4, state.fs + delta));
      if (next !== state.fs) {
        state.fs = next;
        storeSet('fs', String(state.fs));
        syncPrefsUI();
      }
    }
  });

  var hintsBox = document.getElementById('toggle-hints');
  if (hintsBox) {
    hintsBox.addEventListener('change', function () {
      state.hints = hintsBox.checked ? 'on' : 'off';
      storeSet('hints', state.hints);
      if (state.hints === 'off') closeNotePop();
      syncPrefsUI();
    });
  }

  syncPrefsUI();

  /* ---------- Settings Popover & Mobile Menu ---------- */
  var settingsBtn = document.getElementById('settings-btn');
  var settingsPop = document.getElementById('settings-pop');
  var settingsClose = document.getElementById('settings-close');
  var menuBtn = document.getElementById('menu-btn');
  var navLinks = document.getElementById('nav-links');

  function closeSettings() {
    if (!settingsPop || settingsPop.hidden) return;
    settingsPop.hidden = true;
    if (settingsBtn) settingsBtn.setAttribute('aria-expanded', 'false');
  }

  function closeMenu() {
    if (!navLinks || !navLinks.classList.contains('is-open')) return;
    navLinks.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }

  if (settingsBtn && settingsPop) {
    settingsBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = settingsPop.hidden;
      closeMenu();
      closeNotePop();
      settingsPop.hidden = !willOpen;
      settingsBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }
  if (settingsClose) {
    settingsClose.addEventListener('click', function () {
      closeSettings();
      if (settingsBtn) settingsBtn.focus();
    });
  }
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = !navLinks.classList.contains('is-open');
      closeSettings();
      navLinks.classList.toggle('is-open', willOpen);
      menuBtn.setAttribute('aria-expanded', String(willOpen));
    });
  }

  /* ---------- Bookmarks & Read State ---------- */
  function getBookmarks() {
    var list = storeGetJSON('bm', []);
    return Array.isArray(list) ? list : [];
  }

  function setBookmarks(list) {
    storeSetJSON('bm', list);
  }

  function getRead() {
    var list = storeGetJSON('read', []);
    return Array.isArray(list) ? list : [];
  }

  function setRead(list) {
    storeSetJSON('read', list);
  }

  function toggleBookmark(item) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.id === item.id; });
    var added;
    if (idx >= 0) {
      list.splice(idx, 1);
      added = false;
    } else {
      list.unshift(item);
      added = true;
    }
    setBookmarks(list);
    renderDrawerBookmarks();
    renderHomeState();
    return added;
  }

  function removeBookmark(id) {
    var list = getBookmarks().filter(function (b) { return b.id !== id; });
    setBookmarks(list);
    syncReaderBookmarks();
    renderDrawerBookmarks();
    renderHomeState();
    showToast('Закладка удалена');
  }

  /* ---------- Slide-over Drawer ---------- */
  var drawer = document.getElementById('drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var drawerClose = document.getElementById('drawer-close');
  var lastDrawerTrigger = null;

  function openDrawer(tabName, trigger) {
    if (!drawer || !backdrop) return;
    lastDrawerTrigger = trigger || null;
    closeSettings();
    closeMenu();
    closeNotePop();
    syncDrawerReadMarks();
    renderDrawerBookmarks();
    if (tabName) switchDrawerTab(tabName);
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('is-open');
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) backdrop.classList.remove('is-open');
    if (lastDrawerTrigger) {
      lastDrawerTrigger.focus();
      lastDrawerTrigger = null;
    }
  }

  function switchDrawerTab(name) {
    if (!drawer) return;
    drawer.querySelectorAll('[data-drawer-tab]').forEach(function (btn) {
      btn.setAttribute('aria-selected', String(btn.getAttribute('data-drawer-tab') === name));
    });
    drawer.querySelectorAll('[data-drawer-panel]').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-drawer-panel') !== name;
    });
  }

  function syncDrawerReadMarks() {
    if (!drawer) return;
    var read = getRead();
    drawer.querySelectorAll('.drawer-list a[data-slug]').forEach(function (a) {
      var sl = a.getAttribute('data-slug');
      var mark = a.querySelector('.d-mark');
      if (mark) mark.textContent = read.indexOf(sl) >= 0 ? '✓' : '';
    });
  }

  function renderDrawerBookmarks() {
    var box = document.getElementById('drawer-bm');
    var badge = document.getElementById('drawer-bm-count');
    var list = getBookmarks();
    if (badge) badge.textContent = list.length ? ' (' + list.length + ')' : '';
    if (!box) return;
    if (!list.length) {
      box.innerHTML = '<p class="drawer-empty">Закладок пока нет. Нажмите «В закладки» в начале любой картины или значок закладки рядом с понравившейся репликой.</p>';
      return;
    }
    var html = '<ul class="drawer-bm-list">';
    list.forEach(function (b) {
      html += '<li>' +
        '<a href="' + esc(b.href) + '">' + esc(b.title) + '</a>' +
        (b.excerpt ? '<span class="drawer-bm-quote">«' + esc(b.excerpt) + '»</span>' : '') +
        '<div class="drawer-bm-meta">' +
          '<span>' + (b.kind === 'quote' ? (b.speaker ? esc(b.speaker) : 'Реплика') : 'Раздел') + '</span>' +
          '<button type="button" class="link-btn" data-rm-bm="' + esc(b.id) + '">Удалить</button>' +
        '</div>' +
      '</li>';
    });
    html += '</ul>';
    box.innerHTML = html;
  }

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-open-drawer]');
    if (openBtn) {
      openDrawer(openBtn.getAttribute('data-open-drawer') || 'toc', openBtn);
      return;
    }
    var tabBtn = e.target.closest('[data-drawer-tab]');
    if (tabBtn) {
      switchDrawerTab(tabBtn.getAttribute('data-drawer-tab'));
      return;
    }
    var rmBtn = e.target.closest('[data-rm-bm]');
    if (rmBtn) {
      removeBookmark(rmBtn.getAttribute('data-rm-bm'));
      return;
    }
  });
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  /* ---------- Inline Note / Malapropism Popover ---------- */
  var notePop = null;
  var activeNoteTrigger = null;

  function ensureNotePop() {
    if (notePop) return notePop;
    notePop = document.createElement('div');
    notePop.className = 'note-pop';
    notePop.setAttribute('role', 'dialog');
    notePop.setAttribute('aria-label', 'Примечание');
    notePop.hidden = true;
    body.appendChild(notePop);
    return notePop;
  }

  function closeNotePop() {
    if (notePop && !notePop.hidden) {
      notePop.hidden = true;
    }
    if (activeNoteTrigger) {
      activeNoteTrigger.setAttribute('aria-expanded', 'false');
      activeNoteTrigger = null;
    }
  }

  function openNotePop(trigger, opts) {
    var pop = ensureNotePop();
    if (activeNoteTrigger === trigger && !pop.hidden) {
      closeNotePop();
      return;
    }
    closeNotePop();
    closeSettings();
    activeNoteTrigger = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    pop.classList.toggle('is-fn', opts.isFn);
    pop.innerHTML =
      '<div class="note-pop-head">' +
        '<span class="note-pop-kind">' + esc(opts.kind) + '</span>' +
        '<button type="button" class="settings-close" data-close-note aria-label="Закрыть примечание">×</button>' +
      '</div>' +
      (opts.title ? '<p class="note-pop-title">' + esc(opts.title) + '</p>' : '') +
      '<p class="note-pop-body">' + esc(opts.body) + '</p>' +
      (opts.href ? '<div class="note-pop-foot"><a href="' + esc(opts.href) + '">' + esc(opts.linkText || 'Открыть в словаре →') + '</a></div>' : '');

    pop.hidden = false;
    pop.style.left = '0px';
    pop.style.top = '0px';

    var rect = trigger.getBoundingClientRect();
    var popRect = pop.getBoundingClientRect();
    var scrollX = window.pageXOffset || document.documentElement.scrollLeft;
    var scrollY = window.pageYOffset || document.documentElement.scrollTop;
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;

    var left = rect.left + rect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(vw - popRect.width - 12, left));

    var top;
    if (rect.bottom + popRect.height + 14 <= vh) {
      top = rect.bottom + 8;
    } else if (rect.top - popRect.height - 14 >= 56) {
      top = rect.top - popRect.height - 8;
    } else {
      top = Math.max(64, rect.bottom + 8);
    }

    pop.style.left = Math.round(left + scrollX) + 'px';
    pop.style.top = Math.round(top + scrollY) + 'px';
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-close-note]')) {
      var prev = activeNoteTrigger;
      closeNotePop();
      if (prev) prev.focus();
      return;
    }
    var mp = e.target.closest('.malaprop');
    if (mp) {
      if (state.hints === 'off') return;
      e.preventDefault();
      e.stopPropagation();
      var said = mp.getAttribute('data-said') || mp.textContent.trim();
      var meant = mp.getAttribute('data-meant') || '';
      var note = mp.getAttribute('data-note') || '';
      var gid = mp.getAttribute('data-gid') || '';
      openNotePop(mp, {
        isFn: false,
        kind: 'Малапропизм',
        title: meant ? '«' + said + '» → ' + meant : '«' + said + '»',
        body: note,
        href: gid ? 'slovar.html#' + gid : 'slovar.html#malapropizmy',
        linkText: 'Все оговорки в словаре →'
      });
      return;
    }
    var fn = e.target.closest('.fn-ref');
    if (fn) {
      if (state.hints === 'off') return;
      e.preventDefault();
      e.stopPropagation();
      var fnTitle = fn.getAttribute('data-title') || '';
      var fnBody = fn.getAttribute('data-note') || '';
      var fnHref = fn.getAttribute('data-href') || fn.getAttribute('href') || '';
      var fnLabel = 'К списку примечаний ↓';
      if (fnHref.indexOf('slovar.html') === 0) fnLabel = 'Подробнее в словаре →';
      else if (fnHref.indexOf('o-komedii.html') === 0) fnLabel = 'Подробнее о комедии →';
      else if (fnHref.indexOf('personazhi.html') === 0) fnLabel = 'Герои и места →';
      openNotePop(fn, {
        isFn: true,
        kind: 'Примечание ' + fn.textContent.trim(),
        title: fnTitle,
        body: fnBody,
        href: fnHref,
        linkText: fnLabel
      });
      return;
    }

    var popLink = e.target.closest('.note-pop a[href^="#"]');
    if (popLink) {
      closeNotePop();
      var targetId = decodeURIComponent(popLink.getAttribute('href').slice(1));
      var targetEl = document.getElementById(targetId);
      if (targetEl) {
        var det = targetEl.closest('details');
        if (det) det.open = true;
      }
      return;
    }
    if (e.target.closest('.drawer-bm-list a')) {
      closeDrawer();
    }
    if (notePop && !notePop.hidden && !e.target.closest('.note-pop')) {
      closeNotePop();
    }
    if (settingsPop && !settingsPop.hidden && !e.target.closest('.settings-wrap')) {
      closeSettings();
    }
    if (navLinks && navLinks.classList.contains('is-open') && !e.target.closest('.top')) {
      closeMenu();
    }
  });

  window.addEventListener('resize', function () {
    if (notePop && !notePop.hidden) closeNotePop();
  });

  /* ---------- Reader Page Logic ---------- */
  var isReader = body.classList.contains('page-reader');
  var pageSlug = body.getAttribute('data-slug') || '';
  var pageTitle = body.getAttribute('data-title') || document.title;
  var pageHref = pageSlug ? pageSlug + '.html' : '';
  var bmBtn = document.getElementById('bm');
  var markReadBtn = document.getElementById('mark-read');
  var userUnmarkedRead = false;

  function syncReaderBookmarks() {
    if (!isReader) return;
    var list = getBookmarks();
    var ids = {};
    list.forEach(function (b) { ids[b.id] = true; });

    if (bmBtn) {
      var on = !!ids['page:' + pageSlug];
      bmBtn.setAttribute('aria-pressed', String(on));
      var lbl = bmBtn.querySelector('.bm-label');
      if (lbl) lbl.textContent = on ? 'В закладках' : 'В закладки';
    }
    document.querySelectorAll('.speech[id]').forEach(function (sp) {
      var sid = 'q:' + pageSlug + '#' + sp.id;
      var active = !!ids[sid];
      sp.classList.toggle('is-bookmarked', active);
      var b = sp.querySelector('.sp-bm[data-act="bm"]');
      if (b) {
        b.setAttribute('aria-pressed', String(active));
        b.setAttribute('title', active ? 'Убрать реплику из закладок' : 'Сохранить реплику в закладки');
        b.setAttribute('aria-label', active ? 'Убрать реплику из закладок' : 'Сохранить реплику в закладки');
      }
    });
  }

  function syncReadButton() {
    if (!markReadBtn || !pageSlug) return;
    var done = getRead().indexOf(pageSlug) >= 0;
    markReadBtn.setAttribute('aria-pressed', String(done));
    markReadBtn.textContent = done ? '✓ Прочитано' : 'Отметить прочитанным';
  }

  function markCurrentRead(flag) {
    if (!pageSlug) return;
    var list = getRead();
    var idx = list.indexOf(pageSlug);
    if (flag && idx < 0) {
      list.push(pageSlug);
      setRead(list);
      syncReadButton();
      syncDrawerReadMarks();
    } else if (!flag && idx >= 0) {
      list.splice(idx, 1);
      setRead(list);
      syncReadButton();
      syncDrawerReadMarks();
    }
  }

  if (isReader) {
    if (bmBtn) {
      bmBtn.addEventListener('click', function () {
        var added = toggleBookmark({
          id: 'page:' + pageSlug,
          href: pageHref,
          slug: pageSlug,
          title: pageTitle,
          kind: 'page',
          ts: Date.now()
        });
        syncReaderBookmarks();
        showToast(added ? 'Страница добавлена в закладки' : 'Закладка снята');
      });
    }

    if (markReadBtn) {
      markReadBtn.addEventListener('click', function () {
        var done = getRead().indexOf(pageSlug) >= 0;
        if (done) {
          userUnmarkedRead = true;
          markCurrentRead(false);
          showToast('Отметка о прочтении снята');
        } else {
          userUnmarkedRead = false;
          markCurrentRead(true);
          showToast('Раздел отмечен как прочитанный');
        }
      });
    }

    /* Attach subtle per-speech bookmark button */
    var bmSvg = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 2.5h8a.5.5 0 0 1 .5.5v10.5L8 10.6 3.5 13.5V3a.5.5 0 0 1 .5-.5Z"/></svg>';
    document.querySelectorAll('.speech[id]').forEach(function (sp) {
      var tools = document.createElement('span');
      tools.className = 'sp-tools';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sp-bm';
      btn.setAttribute('data-act', 'bm');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Сохранить реплику в закладки');
      btn.setAttribute('title', 'Сохранить реплику в закладки');
      btn.innerHTML = bmSvg;
      btn.addEventListener('click', function () {
        var bodyEl = sp.querySelector('.sp-body') || sp;
        var clone = bodyEl.cloneNode(true);
        clone.querySelectorAll('.fn-ref, .sp-tools').forEach(function (n) { n.remove(); });
        var raw = clone.textContent.replace(/\s+/g, ' ').trim();
        if (raw.length > 140) raw = raw.slice(0, 137).replace(/\s+\S*$/, '') + '…';
        var speaker = sp.getAttribute('data-speaker') || '';
        var added = toggleBookmark({
          id: 'q:' + pageSlug + '#' + sp.id,
          href: pageHref + '#' + sp.id,
          slug: pageSlug,
          title: pageTitle,
          speaker: speaker,
          excerpt: raw,
          kind: 'quote',
          ts: Date.now()
        });
        syncReaderBookmarks();
        showToast(added ? 'Реплика сохранена в закладки' : 'Реплика удалена из закладок');
      });
      tools.appendChild(btn);
      var target = sp.querySelector('.sp-body') || sp.querySelector('p') || sp;
      target.appendChild(tools);
    });

    syncReaderBookmarks();
    syncReadButton();

    /* Role highlighting */
    var playText = document.querySelector('.play-text');
    var castClear = document.getElementById('cast-clear');
    var activeRole = null;

    function applyRole(role) {
      activeRole = role;
      document.querySelectorAll('.cast-chip[data-role]').forEach(function (c) {
        c.setAttribute('aria-pressed', String(c.getAttribute('data-role') === role));
      });
      if (playText) {
        playText.classList.toggle('has-focus', !!role);
        playText.querySelectorAll('.speech').forEach(function (sp) {
          sp.classList.toggle('is-focused', !!role && sp.getAttribute('data-speaker') === role);
        });
      }
      if (castClear) castClear.hidden = !role;
    }

    document.querySelectorAll('.cast-chip[data-role]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var r = chip.getAttribute('data-role');
        applyRole(activeRole === r ? null : r);
      });
    });
    if (castClear) {
      castClear.addEventListener('click', function () { applyRole(null); });
    }

    /* Restore scroll position if opened via ?resume=1 */
    if (!window.location.hash && window.location.search.indexOf('resume=1') >= 0) {
      var last = storeGetJSON('last', null);
      if (last && last.slug === pageSlug && typeof last.y === 'number' && last.y > 80) {
        window.requestAnimationFrame(function () {
          window.scrollTo({ top: last.y, behavior: 'auto' });
        });
      }
    }

    /* Highlight hash target & open notes if linking to #fn- */
    function handleHash() {
      var h = window.location.hash;
      if (!h || h.length < 2) return;
      var el = document.getElementById(decodeURIComponent(h.slice(1)));
      if (!el) return;
      var det = el.closest('details');
      if (det) det.open = true;
      if (el.classList.contains('speech')) {
        el.classList.remove('is-target');
        void el.offsetWidth;
        el.classList.add('is-target');
      }
    }
    handleHash();
    window.addEventListener('hashchange', handleHash);
  }

  /* ---------- Scroll Progress & Back-to-top ---------- */
  var bar = document.getElementById('bar');
  var toTop = document.getElementById('to-top');
  var article = document.querySelector('article.ch');
  var saveTimer = null;
  var ticking = false;

  function updateScroll() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.max(0, Math.min(100, (y / docH) * 100)) : 100;

    if (bar) {
      bar.style.width = pct.toFixed(1) + '%';
    }
    if (toTop) {
      toTop.classList.toggle('is-visible', y > 480);
    }

    if (isReader && pageSlug) {
      var artPct = pct;
      if (article) {
        var rect = article.getBoundingClientRect();
        var total = rect.height - window.innerHeight * 0.65;
        if (total > 0) {
          artPct = Math.max(0, Math.min(100, ((window.innerHeight * 0.35 - rect.top) / total) * 100));
        } else {
          artPct = 100;
        }
      }
      if (!userUnmarkedRead && (artPct >= 90 || pct >= 92) && y > 120) {
        markCurrentRead(true);
      }
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        var anchor = '';
        var blocks = document.querySelectorAll('.speech[id], .prose-p[id]');
        for (var i = 0; i < blocks.length; i++) {
          var r = blocks[i].getBoundingClientRect();
          if (r.top >= 60 && r.top < window.innerHeight * 0.55) {
            anchor = blocks[i].id;
            break;
          }
        }
        storeSetJSON('last', {
          slug: pageSlug,
          href: pageHref,
          title: pageTitle,
          pct: Math.round(pct),
          anchor: anchor,
          y: Math.round(y),
          ts: Date.now()
        });
      }, 260);
    }
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (notePop && !notePop.hidden) { closeNotePop(); return; }
      if (settingsPop && !settingsPop.hidden) { closeSettings(); return; }
      if (drawer && drawer.classList.contains('is-open')) { closeDrawer(); return; }
      if (navLinks && navLinks.classList.contains('is-open')) { closeMenu(); return; }
      return;
    }
    if (!isReader) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || tag === 'button' || (e.target && e.target.isContentEditable)) return;
    if (drawer && drawer.classList.contains('is-open')) return;
    if (settingsPop && !settingsPop.hidden) return;
    if (notePop && !notePop.hidden) return;
    var sel = window.getSelection && window.getSelection().toString();
    if (sel) return;

    if (e.key === 'ArrowLeft') {
      var prev = document.querySelector('.pager a.prev[href]');
      if (prev) window.location.href = prev.getAttribute('href');
    } else if (e.key === 'ArrowRight') {
      var next = document.querySelector('.pager a.next[href]');
      if (next) window.location.href = next.getAttribute('href');
    }
  });

  /* ---------- Home Page State ---------- */
  function renderHomeState() {
    if (!body.classList.contains('page-home')) return;

    var read = getRead();
    var bms = getBookmarks();
    var last = storeGetJSON('last', null);

    /* Resume banner */
    var resume = document.getElementById('resume');
    if (resume) {
      if (last && last.href && last.title) {
        var targetHref = last.href + (last.anchor ? '#' + last.anchor : (last.y > 80 ? '?resume=1' : ''));
        var pctText = typeof last.pct === 'number' && last.pct > 0 ? ' · ' + last.pct + '%' : '';
        resume.innerHTML =
          '<div class="resume-info">Вы остановились здесь' + esc(pctText) +
            '<strong>' + esc(last.title) + '</strong>' +
          '</div>' +
          '<a class="resume-go" href="' + esc(targetHref) + '">Продолжить →</a>';
        resume.hidden = false;
      } else {
        resume.hidden = true;
      }
    }

    /* Overall progress */
    var validCount = 0;
    var bmSlugs = {};
    bms.forEach(function (b) { if (b.slug) bmSlugs[b.slug] = true; });

    document.querySelectorAll('.toc a[data-slug]').forEach(function (a) {
      var sl = a.getAttribute('data-slug');
      var isDone = read.indexOf(sl) >= 0;
      if (isDone) validCount++;
      a.classList.toggle('is-read', isDone);
      var st = a.querySelector('.k-status');
      if (st) {
        if (isDone) st.textContent = '✓ прочитано';
        else if (bmSlugs[sl]) st.textContent = '★ закладка';
        else st.textContent = '';
      }
    });

    var progCount = document.getElementById('prog-count');
    var progFill = document.getElementById('prog-fill');
    var progReset = document.getElementById('prog-reset');
    if (progCount) progCount.textContent = 'Прочитано ' + validCount + ' из ' + TOTAL_READING;
    if (progFill) progFill.style.width = Math.round((validCount / TOTAL_READING) * 100) + '%';
    if (progReset) progReset.hidden = validCount === 0 && !last;

    /* Bookmarks panel */
    var mine = document.getElementById('mine');
    var bmList = document.getElementById('bm-list');
    var mineCount = document.getElementById('mine-count');
    if (mine && bmList) {
      if (!bms.length) {
        mine.hidden = true;
      } else {
        mine.hidden = false;
        if (mineCount) mineCount.textContent = bms.length + ' ' + plural(bms.length, 'закладка', 'закладки', 'закладок');
        bmList.innerHTML = bms.map(function (b) {
          var kindLabel = b.kind === 'quote' ? (b.speaker ? b.speaker : 'реплика') : 'раздел';
          return '<li>' +
            '<div class="bm-main">' +
              '<a href="' + esc(b.href) + '">' + esc(b.title) + '</a>' +
              '<span class="bm-kind">' + esc(kindLabel) + '</span>' +
              (b.excerpt ? '<span class="bm-excerpt">«' + esc(b.excerpt) + '»</span>' : '') +
            '</div>' +
            '<button type="button" class="link-btn" data-rm-bm="' + esc(b.id) + '">Удалить</button>' +
          '</li>';
        }).join('');
      }
    }
  }

  var progResetBtn = document.getElementById('prog-reset');
  if (progResetBtn) {
    progResetBtn.addEventListener('click', function () {
      setRead([]);
      try { window.localStorage.removeItem(PREFIX + 'last'); } catch (e) {}
      renderHomeState();
      syncDrawerReadMarks();
      showToast('Прогресс чтения сброшен');
    });
  }

  /* TOC filter chips */
  var tocChips = document.querySelectorAll('.chip[data-filter]');
  if (tocChips.length) {
    tocChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var val = chip.getAttribute('data-filter');
        tocChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        document.querySelectorAll('.toc-group[data-group]').forEach(function (g) {
          g.hidden = val !== 'all' && g.getAttribute('data-group') !== val;
        });
      });
    });
  }

  /* Characters page filter */
  var charChips = document.querySelectorAll('.chip[data-char-filter]');
  if (charChips.length) {
    charChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var val = chip.getAttribute('data-char-filter');
        charChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        document.querySelectorAll('.char-section[data-group]').forEach(function (sec) {
          sec.hidden = val !== 'all' && sec.getAttribute('data-group') !== val;
        });
      });
    });
  }

  /* Glossary page filter + search */
  var glossChips = document.querySelectorAll('.chip[data-gloss-filter]');
  var glossInput = document.getElementById('gloss-q');
  var glossCount = document.getElementById('gloss-count');
  var glossEmpty = document.getElementById('gloss-empty');
  var glossCat = 'all';

  function applyGlossaryFilter() {
    var q = norm(glossInput ? glossInput.value : '');
    var visibleTotal = 0;
    document.querySelectorAll('.gloss-section[data-group]').forEach(function (sec) {
      var catOk = glossCat === 'all' || sec.getAttribute('data-group') === glossCat;
      var secVisible = 0;
      sec.querySelectorAll('.gloss-item').forEach(function (item) {
        var show = catOk && (!q || norm(item.textContent).indexOf(q) >= 0);
        item.hidden = !show;
        if (show) { secVisible++; visibleTotal++; }
      });
      sec.hidden = !catOk || secVisible === 0;
    });
    if (glossCount) {
      glossCount.textContent = 'Показано: ' + visibleTotal + ' ' + plural(visibleTotal, 'статья', 'статьи', 'статей');
    }
    if (glossEmpty) glossEmpty.hidden = visibleTotal > 0;
  }

  if (glossChips.length) {
    glossChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        glossCat = chip.getAttribute('data-gloss-filter');
        glossChips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        applyGlossaryFilter();
      });
    });
  }
  if (glossInput) {
    glossInput.addEventListener('input', applyGlossaryFilter);
  }

  renderHomeState();
  syncDrawerReadMarks();
  renderDrawerBookmarks();
})();
