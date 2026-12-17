/* ==========================================================================
   Франкенштейн, или Современный Прометей — логика чтения и навигации
   ========================================================================== */
(function () {
  'use strict';

  var CATALOG = [{"slug":"predislovie.html","group":"intro","shortLabel":"Предисловие","tocTitle":"Предисловие. Вилла Диодати и замысел романа","title":"Вилла Диодати и замысел романа","kicker":"От автора · 1818 и 1831","narrator":"author","narratorLabel":"Мэри Шелли (вступление)","readMin":5},{"slug":"pismo-1.html","group":"intro","shortLabel":"Письмо I","tocTitle":"Письмо I. Санкт-Петербург: мечта о Севере","title":"Санкт-Петербург: мечта о Севере","kicker":"Письма Роберта Уолтона · Письмо I","narrator":"walton","narratorLabel":"Роберт Уолтон","readMin":4},{"slug":"pismo-2.html","group":"intro","shortLabel":"Письмо II","tocTitle":"Письмо II. Архангельск: тоска по другу","title":"Архангельск: тоска по другу","kicker":"Письма Роберта Уолтона · Письмо II","narrator":"walton","narratorLabel":"Роберт Уолтон","readMin":4},{"slug":"pismo-3.html","group":"intro","shortLabel":"Письмо III","tocTitle":"Письмо III. В открытом море: навстречу льдам","title":"В открытом море: навстречу льдам","kicker":"Письма Роберта Уолтона · Письмо III","narrator":"walton","narratorLabel":"Роберт Уолтон","readMin":3},{"slug":"pismo-4.html","group":"intro","shortLabel":"Письмо IV","tocTitle":"Письмо IV. Незнакомец на льдине","title":"Незнакомец на льдине","kicker":"Письма Роберта Уолтона · Письмо IV","narrator":"walton","narratorLabel":"Роберт Уолтон","readMin":5},{"slug":"glava-01.html","group":"part1","shortLabel":"Глава I","tocTitle":"Глава I. Женевский род и Элизабет","title":"Женевский род и Элизабет","kicker":"Часть I · Глава I","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-02.html","group":"part1","shortLabel":"Глава II","tocTitle":"Глава II. Запретные книги и молния","title":"Запретные книги и молния","kicker":"Часть I · Глава II","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-03.html","group":"part1","shortLabel":"Глава III","tocTitle":"Глава III. Смерть матери и Ингольштадт","title":"Смерть матери и Ингольштадт","kicker":"Часть I · Глава III","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-04.html","group":"part1","shortLabel":"Глава IV","tocTitle":"Глава IV. Тайна зарождения жизни","title":"Тайна зарождения жизни","kicker":"Часть I · Глава IV","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-05.html","group":"part1","shortLabel":"Глава V","tocTitle":"Глава V. Ноябрьская ночь: искра жизни","title":"Ноябрьская ночь: искра жизни","kicker":"Часть I · Глава V","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-06.html","group":"part1","shortLabel":"Глава VI","tocTitle":"Глава VI. Выздоровление и письмо из Женевы","title":"Выздоровление и письмо из Женевы","kicker":"Часть I · Глава VI","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-07.html","group":"part1","shortLabel":"Глава VII","tocTitle":"Глава VII. Убийство в Пленпале","title":"Убийство в Пленпале","kicker":"Часть I · Глава VII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-08.html","group":"part1","shortLabel":"Глава VIII","tocTitle":"Глава VIII. Суд и казнь Жюстины","title":"Суд и казнь Жюстины","kicker":"Часть I · Глава VIII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-09.html","group":"part2","shortLabel":"Глава IX","tocTitle":"Глава IX. Долина Шамони и Монблан","title":"Долина Шамони и Монблан","kicker":"Часть II · Глава IX","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-10.html","group":"part2","shortLabel":"Глава X","tocTitle":"Глава X. Встреча на леднике Мер-де-Глас","title":"Встреча на леднике Мер-де-Глас","kicker":"Часть II · Глава X","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":6},{"slug":"glava-11.html","group":"part2","shortLabel":"Глава XI","tocTitle":"Глава XI. Пробуждение и первые раны","title":"Пробуждение и первые раны","kicker":"Часть II · Глава XI","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":5},{"slug":"glava-12.html","group":"part2","shortLabel":"Глава XII","tocTitle":"Глава XII. Добрый дух хижины","title":"Добрый дух хижины","kicker":"Часть II · Глава XII","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":5},{"slug":"glava-13.html","group":"part2","shortLabel":"Глава XIII","tocTitle":"Глава XIII. Сафи и уроки истории","title":"Сафи и уроки истории","kicker":"Часть II · Глава XIII","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":4},{"slug":"glava-14.html","group":"part2","shortLabel":"Глава XIV","tocTitle":"Глава XIV. История семьи Де Лейси","title":"История семьи Де Лейси","kicker":"Часть II · Глава XIV","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":4},{"slug":"glava-15.html","group":"part2","shortLabel":"Глава XV","tocTitle":"Глава XV. Три книги и роковая встреча","title":"Три книги и роковая встреча","kicker":"Часть II · Глава XV","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":6},{"slug":"glava-16.html","group":"part2","shortLabel":"Глава XVI","tocTitle":"Глава XVI. Пожар, клятва мести и Пленпале","title":"Пожар, клятва мести и Пленпале","kicker":"Часть II · Глава XVI","narrator":"creature","narratorLabel":"Существо (в пересказе Виктора)","readMin":6},{"slug":"glava-17.html","group":"part3","shortLabel":"Глава XVII","tocTitle":"Глава XVII. Сделка на леднике","title":"Сделка на леднике","kicker":"Часть III · Глава XVII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-18.html","group":"part3","shortLabel":"Глава XVIII","tocTitle":"Глава XVIII. Отсрочка и путь по Рейну","title":"Отсрочка и путь по Рейну","kicker":"Часть III · Глава XVIII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-19.html","group":"part3","shortLabel":"Глава XIX","tocTitle":"Глава XIX. Уединение на Оркнейских островах","title":"Уединение на Оркнейских островах","kicker":"Часть III · Глава XIX","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-20.html","group":"part3","shortLabel":"Глава XX","tocTitle":"Глава XX. Разрушенная невеста и угроза","title":"Разрушенная невеста и угроза","kicker":"Часть III · Глава XX","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":6},{"slug":"glava-21.html","group":"part3","shortLabel":"Глава XXI","tocTitle":"Глава XXI. Берег Ирландии и гибель Клерваля","title":"Берег Ирландии и гибель Клерваля","kicker":"Часть III · Глава XXI","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-22.html","group":"part3","shortLabel":"Глава XXII","tocTitle":"Глава XXII. Возвращение и свадьба","title":"Возвращение и свадьба","kicker":"Часть III · Глава XXII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":4},{"slug":"glava-23.html","group":"part3","shortLabel":"Глава XXIII","tocTitle":"Глава XXIII. Брачная ночь в Эвиане","title":"Брачная ночь в Эвиане","kicker":"Часть III · Глава XXIII","narrator":"victor","narratorLabel":"Виктор Франкенштейн","readMin":5},{"slug":"glava-24.html","group":"part3","shortLabel":"Глава XXIV","tocTitle":"Глава XXIV. Погоня на край света и тьма","title":"Погоня на край света и тьма","kicker":"Часть III · Глава XXIV и финал","narrator":"walton-victor","narratorLabel":"Виктор Франкенштейн → Роберт Уолтон","readMin":7},{"slug":"posleslovie.html","group":"outro","shortLabel":"Послесловие","tocTitle":"Послесловие. Два столетия мифа","title":"Два столетия мифа","kicker":"Послесловие издания","narrator":"editor","narratorLabel":"Послесловие редакции","readMin":5}];
  var GROUPS = [
    { id: 'intro', title: 'Предисловие и письма' },
    { id: 'part1', title: 'Часть I. Замысел и падение' },
    { id: 'part2', title: 'Часть II. Голос отвергнутого' },
    { id: 'part3', title: 'Часть III. Договор и лёд' },
    { id: 'outro', title: 'Послесловие' }
  ];

  var PREFS_KEY = 'fr_prefs_v1';
  var STATE_KEY = 'fr_state_v1';

  var DEFAULT_PREFS = {
    theme: 'paper',
    size: 19,
    font: 'serif',
    leading: '1.74',
    measure: '40em',
    focus: false
  };

  var memStore = {};
  var toastTimer = null;
  var scrollSaveTimer = null;
  var lastScrollY = 0;
  var scrollTicking = false;
  var autoMarkedSlug = '';
  var activeTocGroup = 'all';
  var activeGlossaryGroup = 'all';

  function storageGet(key) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return memStore[key] || null;
    }
  }

  function storageSet(key, val) {
    memStore[key] = val;
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      /* Хранилище может быть недоступно в приватном режиме */
    }
  }

  function loadPrefs() {
    var saved = storageGet(PREFS_KEY);
    return Object.assign({}, DEFAULT_PREFS, saved || {});
  }

  function savePrefs(prefs) {
    storageSet(PREFS_KEY, prefs);
  }

  function loadState() {
    var saved = storageGet(STATE_KEY) || {};
    return {
      read: Array.isArray(saved.read) ? saved.read : [],
      bookmarks: Array.isArray(saved.bookmarks) ? saved.bookmarks : [],
      last: saved.last && typeof saved.last === 'object' ? saved.last : null
    };
  }

  function saveState(state) {
    storageSet(STATE_KEY, state);
  }

  function getPageSlug() {
    return document.body.getAttribute('data-page') || 'index.html';
  }

  function getPageKind() {
    return document.body.getAttribute('data-kind') || 'home';
  }

  function findChapter(slug) {
    for (var i = 0; i < CATALOG.length; i++) {
      if (CATALOG[i].slug === slug) return CATALOG[i];
    }
    return null;
  }

  function isBookmarked(state, slug) {
    for (var i = 0; i < state.bookmarks.length; i++) {
      if (state.bookmarks[i].slug === slug) return true;
    }
    return false;
  }

  function isRead(state, slug) {
    return state.read.indexOf(slug) !== -1;
  }

  function plural(n, one, few, many) {
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function formatDate(ts) {
    try {
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(ts));
    } catch (e) {
      return '';
    }
  }

  function showToast(msg) {
    var el = document.getElementById('book-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2200);
  }

  function applyPrefs(prefs) {
    var root = document.documentElement;
    root.dataset.theme = prefs.theme;
    root.dataset.font = prefs.font;
    root.dataset.focus = prefs.focus ? 'on' : 'off';
    root.style.setProperty('--reader-size', prefs.size + 'px');
    root.style.setProperty('--reader-leading', String(prefs.leading));
    root.style.setProperty('--reader-measure', String(prefs.measure));
    syncSettingsUI(prefs);
  }

  function syncSettingsUI(prefs) {
    var panel = document.getElementById('settings-panel');
    if (!panel) return;

    var swatches = panel.querySelectorAll('[data-pref-theme]');
    for (var i = 0; i < swatches.length; i++) {
      swatches[i].setAttribute('aria-pressed', swatches[i].getAttribute('data-pref-theme') === prefs.theme ? 'true' : 'false');
    }

    var fonts = panel.querySelectorAll('[data-pref-font]');
    for (var f = 0; f < fonts.length; f++) {
      fonts[f].setAttribute('aria-pressed', fonts[f].getAttribute('data-pref-font') === prefs.font ? 'true' : 'false');
    }

    var leadings = panel.querySelectorAll('[data-pref-leading]');
    for (var l = 0; l < leadings.length; l++) {
      leadings[l].setAttribute('aria-pressed', leadings[l].getAttribute('data-pref-leading') === String(prefs.leading) ? 'true' : 'false');
    }

    var measures = panel.querySelectorAll('[data-pref-measure]');
    for (var m = 0; m < measures.length; m++) {
      measures[m].setAttribute('aria-pressed', measures[m].getAttribute('data-pref-measure') === String(prefs.measure) ? 'true' : 'false');
    }

    var sizeVal = panel.querySelector('[data-size-value]');
    if (sizeVal) sizeVal.textContent = prefs.size + ' пт';

    var decBtn = panel.querySelector('[data-size-step="-1"]');
    var incBtn = panel.querySelector('[data-size-step="1"]');
    if (decBtn) decBtn.disabled = prefs.size <= 16;
    if (incBtn) incBtn.disabled = prefs.size >= 24;

    var focusBtn = panel.querySelector('[data-pref-focus]');
    if (focusBtn) {
      focusBtn.setAttribute('aria-pressed', prefs.focus ? 'true' : 'false');
      var pill = focusBtn.querySelector('.settings-toggle__pill');
      if (pill) pill.textContent = prefs.focus ? 'вкл' : 'выкл';
    }
  }

  function updatePrefs(patch) {
    var prefs = loadPrefs();
    Object.assign(prefs, patch);
    savePrefs(prefs);
    applyPrefs(prefs);
  }

  function setSettingsOpen(open) {
    var panel = document.getElementById('settings-panel');
    var btn = document.getElementById('settings-btn');
    if (!panel || !btn) return;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      syncSettingsUI(loadPrefs());
      var header = document.getElementById('site-header');
      if (header) header.classList.remove('is-hidden');
    }
  }

  function setDrawerOpen(open) {
    var drawer = document.getElementById('toc-drawer');
    var backdrop = document.getElementById('drawer-backdrop');
    var btn = document.getElementById('drawer-btn');
    if (!drawer || !backdrop) return;

    if (open) {
      setSettingsOpen(false);
      renderDrawer();
      drawer.hidden = false;
      backdrop.hidden = false;
      document.body.style.overflow = 'hidden';
      window.requestAnimationFrame(function () {
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        var current = drawer.querySelector('.drawer-link.is-current');
        if (current && current.scrollIntoView) {
          current.scrollIntoView({ block: 'center' });
        }
      });
      if (btn) btn.setAttribute('aria-expanded', 'true');
    } else {
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      document.body.style.overflow = '';
      if (btn) btn.setAttribute('aria-expanded', 'false');
      window.setTimeout(function () {
        if (!drawer.classList.contains('is-open')) {
          drawer.hidden = true;
          backdrop.hidden = true;
        }
      }, 240);
    }
  }

  function renderDrawer() {
    var body = document.getElementById('toc-drawer-body');
    var sub = document.getElementById('toc-drawer-sub');
    var search = document.getElementById('toc-drawer-search');
    if (!body) return;

    var state = loadState();
    var slug = getPageSlug();
    var query = search ? search.value.trim().toLowerCase() : '';

    if (sub) {
      sub.textContent = 'Прочитано ' + state.read.length + ' из ' + CATALOG.length;
    }

    var html = '';
    var totalShown = 0;
    for (var g = 0; g < GROUPS.length; g++) {
      var group = GROUPS[g];
      var items = '';
      for (var i = 0; i < CATALOG.length; i++) {
        var ch = CATALOG[i];
        if (ch.group !== group.id) continue;
        if (query && (ch.tocTitle + ' ' + ch.narratorLabel).toLowerCase().indexOf(query) === -1) {
          continue;
        }
        totalShown++;
        var cur = ch.slug === slug;
        var rd = isRead(state, ch.slug);
        var bm = isBookmarked(state, ch.slug);
        items += '<li><a class="drawer-link' + (cur ? ' is-current' : '') + '" href="' + ch.slug + '"' + (cur ? ' aria-current="page"' : '') + '>' +
          '<span class="drawer-link__text"><span class="voice-dot voice-dot--' + ch.narrator + '"></span><span>' + escapeHtml(ch.tocTitle) + '</span></span>' +
          '<span class="drawer-link__marks">' +
          (bm ? '<span class="drawer-mark-bm" title="В закладках"></span>' : '') +
          (rd ? '<span class="drawer-mark-read" title="Прочитано">✓</span>' : '') +
          '</span></a></li>';
      }
      if (items) {
        html += '<h3 class="drawer-group-title">' + escapeHtml(group.title) + '</h3><ul class="drawer-list">' + items + '</ul>';
      }
    }

    if (!totalShown) {
      html = '<p class="empty-state">Ничего не найдено по этому запросу.</p>';
    }
    body.innerHTML = html;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateHeaderState() {
    var state = loadState();
    var slug = getPageSlug();
    var kind = getPageKind();
    var ch = findChapter(slug);

    var center = document.getElementById('header-center');
    if (center) {
      if (kind === 'chapter' && ch) {
        var idx = CATALOG.indexOf(ch) + 1;
        center.textContent = ch.shortLabel + ' · ' + idx + ' / ' + CATALOG.length;
      } else {
        center.textContent = document.body.getAttribute('data-header-label') || '';
      }
    }

    var bmBtn = document.getElementById('header-bookmark-btn');
    if (bmBtn) {
      bmBtn.hidden = kind !== 'chapter';
      var active = isBookmarked(state, slug);
      bmBtn.classList.toggle('is-bookmarked', active);
      bmBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      bmBtn.setAttribute('title', active ? 'Убрать из закладок (B)' : 'Добавить в закладки (B)');
      bmBtn.setAttribute('aria-label', active ? 'Убрать страницу из закладок' : 'Добавить страницу в закладки');
    }

    var badges = document.querySelectorAll('[data-bookmark-count]');
    for (var i = 0; i < badges.length; i++) {
      var count = state.bookmarks.length;
      badges[i].textContent = String(count);
      badges[i].hidden = count === 0;
    }

    var navLinks = document.querySelectorAll('.header-nav a, .toc-drawer__foot a');
    for (var n = 0; n < navLinks.length; n++) {
      var href = navLinks[n].getAttribute('href');
      if (href === slug) {
        navLinks[n].setAttribute('aria-current', 'page');
      } else {
        navLinks[n].removeAttribute('aria-current');
      }
    }
  }

  function updateChapterActionButtons() {
    var slug = getPageSlug();
    var state = loadState();

    var bmBtns = document.querySelectorAll('[data-toggle-bookmark]');
    var activeBm = isBookmarked(state, slug);
    for (var i = 0; i < bmBtns.length; i++) {
      bmBtns[i].classList.toggle('is-bookmarked', activeBm);
      bmBtns[i].setAttribute('aria-pressed', activeBm ? 'true' : 'false');
      var txt = bmBtns[i].querySelector('[data-btn-text]');
      if (txt) txt.textContent = activeBm ? 'В закладках' : 'Добавить в закладки';
    }

    var rdBtns = document.querySelectorAll('[data-toggle-read]');
    var activeRd = isRead(state, slug);
    for (var r = 0; r < rdBtns.length; r++) {
      rdBtns[r].classList.toggle('is-read', activeRd);
      rdBtns[r].setAttribute('aria-pressed', activeRd ? 'true' : 'false');
      var rtxt = rdBtns[r].querySelector('[data-btn-text]');
      if (rtxt) rtxt.textContent = activeRd ? 'Прочитано' : 'Отметить прочитанной';
    }
  }

  function toggleBookmark(slug, silent) {
    var target = slug || getPageSlug();
    if (!findChapter(target)) return;
    var state = loadState();
    var idx = -1;
    for (var i = 0; i < state.bookmarks.length; i++) {
      if (state.bookmarks[i].slug === target) {
        idx = i;
        break;
      }
    }
    if (idx !== -1) {
      state.bookmarks.splice(idx, 1);
      saveState(state);
      if (!silent) showToast('Закладка удалена');
    } else {
      state.bookmarks.unshift({ slug: target, savedAt: Date.now() });
      saveState(state);
      if (!silent) showToast('Страница добавлена в закладки');
    }
    refreshPageViews();
  }

  function setReadStatus(slug, read, silent) {
    var target = slug || getPageSlug();
    if (!findChapter(target)) return;
    var state = loadState();
    var idx = state.read.indexOf(target);
    if (read && idx === -1) {
      state.read.push(target);
      saveState(state);
      if (!silent) showToast('Отмечено как прочитанное');
      refreshPageViews();
    } else if (!read && idx !== -1) {
      state.read.splice(idx, 1);
      saveState(state);
      if (!silent) showToast('Отметка о прочтении снята');
      refreshPageViews();
    }
  }

  function toggleRead(slug) {
    var target = slug || getPageSlug();
    var state = loadState();
    setReadStatus(target, !isRead(state, target), false);
  }

  function getScrollProgress() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
    if (maxScroll <= 10) return 1;
    return Math.min(1, Math.max(0, scrollTop / maxScroll));
  }

  function updateProgressRibbon() {
    var bar = document.getElementById('progress-bar');
    if (!bar) return;
    var kind = getPageKind();
    if (kind === 'chapter') {
      bar.style.width = (getScrollProgress() * 100).toFixed(1) + '%';
    } else {
      var state = loadState();
      var pct = CATALOG.length ? (state.read.length / CATALOG.length) * 100 : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateProgressRibbon();

      var y = window.scrollY || 0;
      var header = document.getElementById('site-header');
      var panel = document.getElementById('settings-panel');
      var drawer = document.getElementById('toc-drawer');
      var panelOpen = panel && !panel.hidden;
      var drawerOpen = drawer && drawer.classList.contains('is-open');

      if (header && getPageKind() === 'chapter' && !panelOpen && !drawerOpen) {
        if (y > 120 && y - lastScrollY > 10) {
          header.classList.add('is-hidden');
        } else if (lastScrollY - y > 8 || y < 60) {
          header.classList.remove('is-hidden');
        }
      } else if (header) {
        header.classList.remove('is-hidden');
      }
      lastScrollY = y;

      if (getPageKind() === 'chapter') {
        var slug = getPageSlug();
        var prog = getScrollProgress();
        if (prog >= 0.82 && autoMarkedSlug !== slug) {
          autoMarkedSlug = slug;
          var state = loadState();
          if (!isRead(state, slug)) {
            setReadStatus(slug, true, true);
          }
        }
        if (scrollSaveTimer) window.clearTimeout(scrollSaveTimer);
        scrollSaveTimer = window.setTimeout(function () {
          var st = loadState();
          st.last = { slug: slug, progress: Math.round(prog * 100) };
          saveState(st);
        }, 350);
      }
    });
  }

  function refreshHomePage() {
    if (getPageKind() !== 'home') return;
    var state = loadState();

    var readCount = state.read.length;
    var total = CATALOG.length;
    var pct = total ? Math.round((readCount / total) * 100) : 0;

    var fill = document.getElementById('home-progress-fill');
    var text = document.getElementById('home-progress-text');
    if (fill) fill.style.width = pct + '%';
    if (text) {
      text.innerHTML = 'Прочитано <strong>' + readCount + ' из ' + total + '</strong> ' +
        plural(total, 'страницы', 'страниц', 'страниц') +
        (readCount > 0 ? ' (' + pct + '%)' : '');
    }

    var primaryCta = document.getElementById('hero-primary-cta');
    var startFresh = document.getElementById('hero-start-fresh');
    if (primaryCta && state.last && state.last.slug) {
      var lastCh = findChapter(state.last.slug);
      if (lastCh && lastCh.slug !== CATALOG[0].slug) {
        primaryCta.setAttribute('href', lastCh.slug);
        primaryCta.textContent = 'Продолжить: ' + lastCh.shortLabel;
        if (startFresh) startFresh.hidden = false;
      } else if (lastCh && state.last.progress > 10 && state.last.progress < 95) {
        primaryCta.setAttribute('href', lastCh.slug);
        primaryCta.textContent = 'Продолжить чтение';
        if (startFresh) startFresh.hidden = false;
      } else {
        primaryCta.setAttribute('href', CATALOG[0].slug);
        primaryCta.textContent = 'Начать чтение';
        if (startFresh) startFresh.hidden = true;
      }
    } else if (primaryCta) {
      primaryCta.setAttribute('href', CATALOG[0].slug);
      primaryCta.textContent = 'Начать чтение';
      if (startFresh) startFresh.hidden = true;
    }

    var rows = document.querySelectorAll('.toc-row[data-slug]');
    for (var i = 0; i < rows.length; i++) {
      var s = rows[i].getAttribute('data-slug');
      rows[i].classList.toggle('is-read', isRead(state, s));
      rows[i].classList.toggle('is-bookmarked', isBookmarked(state, s));
    }

    filterToc();
  }

  function filterToc() {
    var search = document.getElementById('toc-search');
    var groups = document.querySelectorAll('.toc-group[data-group]');
    var empty = document.getElementById('toc-empty');
    if (!groups.length) return;

    var q = search ? search.value.trim().toLowerCase() : '';
    var state = loadState();
    var visibleTotal = 0;

    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      var grpId = grp.getAttribute('data-group');
      var rows = grp.querySelectorAll('.toc-row');
      var visibleInGroup = 0;

      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var slug = row.getAttribute('data-slug');
        var hay = (row.textContent || '').toLowerCase();
        var matchGroup = activeTocGroup === 'all' ||
          (activeTocGroup === 'unread' ? !isRead(state, slug) : grpId === activeTocGroup);
        var matchQuery = !q || hay.indexOf(q) !== -1;
        var show = matchGroup && matchQuery;
        row.hidden = !show;
        if (show) {
          visibleInGroup++;
          visibleTotal++;
        }
      }
      grp.hidden = visibleInGroup === 0;
    }

    if (empty) empty.hidden = visibleTotal > 0;
  }

  function filterGlossary() {
    var search = document.getElementById('glossary-search');
    var groups = document.querySelectorAll('.glossary-group[data-group]');
    var empty = document.getElementById('glossary-empty');
    if (!groups.length) return;

    var q = search ? search.value.trim().toLowerCase() : '';
    var visibleTotal = 0;

    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      var grpId = grp.getAttribute('data-group');
      var cards = grp.querySelectorAll('.glossary-card');
      var visibleInGroup = 0;

      for (var c = 0; c < cards.length; c++) {
        var card = cards[c];
        var hay = (card.textContent || '').toLowerCase();
        var matchGroup = activeGlossaryGroup === 'all' || grpId === activeGlossaryGroup;
        var matchQuery = !q || hay.indexOf(q) !== -1;
        var show = matchGroup && matchQuery;
        card.hidden = !show;
        if (show) {
          visibleInGroup++;
          visibleTotal++;
        }
      }
      grp.hidden = visibleInGroup === 0;
    }

    if (empty) empty.hidden = visibleTotal > 0;
  }

  function renderBookmarksPage() {
    if (getPageKind() !== 'bookmarks') return;
    var state = loadState();
    var total = CATALOG.length;
    var readCount = state.read.length;
    var bmCount = state.bookmarks.length;
    var remMin = 0;
    for (var i = 0; i < CATALOG.length; i++) {
      if (!isRead(state, CATALOG[i].slug)) remMin += CATALOG[i].readMin || 4;
    }

    var elRead = document.getElementById('stat-read');
    var elBm = document.getElementById('stat-bookmarks');
    var elRem = document.getElementById('stat-remaining');
    var fill = document.getElementById('bm-progress-fill');
    var pct = total ? Math.round((readCount / total) * 100) : 0;

    if (elRead) elRead.textContent = readCount + ' / ' + total;
    if (elBm) elBm.textContent = String(bmCount);
    if (elRem) elRem.textContent = remMin > 0 ? '~' + remMin + ' мин' : 'Готово';
    if (fill) fill.style.width = pct + '%';

    var bmContainer = document.getElementById('bookmarks-list');
    if (bmContainer) {
      if (!bmCount) {
        bmContainer.innerHTML = '<div class="empty-state">У вас пока нет сохранённых закладок. Откройте любую главу и нажмите значок закладки в верхней панели или клавишу <strong>B</strong>.</div>';
      } else {
        var html = '<ul class="saved-list">';
        for (var b = 0; b < state.bookmarks.length; b++) {
          var item = state.bookmarks[b];
          var ch = findChapter(item.slug);
          if (!ch) continue;
          var dt = item.savedAt ? formatDate(item.savedAt) : '';
          html += '<li class="saved-item">' +
            '<a class="saved-item__link" href="' + ch.slug + '">' +
            '<span class="saved-item__title">' + escapeHtml(ch.tocTitle) + '</span>' +
            '<span class="saved-item__meta">' + escapeHtml(ch.kicker) + (dt ? ' · сохранено ' + escapeHtml(dt) : '') + '</span>' +
            '</a>' +
            '<button type="button" class="saved-item__remove" data-remove-bm="' + ch.slug + '">Убрать</button>' +
            '</li>';
        }
        html += '</ul>';
        bmContainer.innerHTML = html;
      }
    }

    var rdContainer = document.getElementById('read-list');
    if (rdContainer) {
      if (!readCount) {
        rdContainer.innerHTML = '<div class="empty-state">Вы ещё не отметили ни одной прочитанной страницы. Главы отмечаются автоматически, когда вы дочитываете их до конца.</div>';
      } else {
        var rhtml = '<ul class="saved-list">';
        for (var k = 0; k < CATALOG.length; k++) {
          var rch = CATALOG[k];
          if (!isRead(state, rch.slug)) continue;
          rhtml += '<li class="saved-item">' +
            '<a class="saved-item__link" href="' + rch.slug + '">' +
            '<span class="saved-item__title">' + escapeHtml(rch.tocTitle) + '</span>' +
            '<span class="saved-item__meta">' + escapeHtml(rch.kicker) + ' · ' + escapeHtml(rch.narratorLabel) + '</span>' +
            '</a>' +
            '<button type="button" class="saved-item__remove" data-unmark-read="' + rch.slug + '">Снять отметку</button>' +
            '</li>';
        }
        rhtml += '</ul>';
        rdContainer.innerHTML = rhtml;
      }
    }
  }

  function handleFootnoteClick(btn) {
    var id = btn.getAttribute('data-fn');
    var noteEl = document.getElementById('fn-text-' + id);
    if (!noteEl) return;

    var p = btn.closest('p');
    if (!p) return;

    var existing = p.nextElementSibling;
    if (existing && existing.classList.contains('fn-inline') && existing.getAttribute('data-fn-box') === id) {
      existing.remove();
      btn.setAttribute('aria-expanded', 'false');
      return;
    }

    if (existing && existing.classList.contains('fn-inline')) {
      var prevId = existing.getAttribute('data-fn-box');
      existing.remove();
      var prevBtn = document.querySelector('.fn-ref[data-fn="' + prevId + '"]');
      if (prevBtn) prevBtn.setAttribute('aria-expanded', 'false');
    }

    var box = document.createElement('aside');
    box.className = 'fn-inline';
    box.setAttribute('data-fn-box', id);
    box.setAttribute('role', 'note');
    box.innerHTML = '<div><strong>Примечание ' + escapeHtml(id) + '.</strong> ' + escapeHtml(noteEl.textContent) + '</div>' +
      '<button type="button" class="fn-inline__close" aria-label="Закрыть примечание">×</button>';
    p.parentNode.insertBefore(box, p.nextSibling);
    btn.setAttribute('aria-expanded', 'true');
  }

  function highlightTargetCard() {
    var cards = document.querySelectorAll('.glossary-card.is-targeted');
    for (var i = 0; i < cards.length; i++) cards[i].classList.remove('is-targeted');
    var hash = window.location.hash;
    if (!hash || hash.length < 2) return;
    var raw = hash.slice(1);
    if (raw.indexOf('#') !== -1) raw = raw.split('#').pop();
    var target = document.getElementById(decodeURIComponent(raw));
    if (target && target.classList.contains('glossary-card')) {
      target.classList.add('is-targeted');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function refreshPageViews() {
    updateHeaderState();
    updateChapterActionButtons();
    updateProgressRibbon();
    refreshHomePage();
    renderBookmarksPage();
    var drawer = document.getElementById('toc-drawer');
    if (drawer && drawer.classList.contains('is-open')) {
      renderDrawer();
    }
  }

  function bindGlobalEvents() {
    if (document.documentElement.dataset.bookBound === '1') return;
    document.documentElement.dataset.bookBound = '1';

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var drawerBtn = target.closest('#drawer-btn');
      if (drawerBtn) {
        var dr = document.getElementById('toc-drawer');
        setDrawerOpen(!(dr && dr.classList.contains('is-open')));
        return;
      }

      if (target.closest('#drawer-close') || target.closest('#drawer-backdrop')) {
        setDrawerOpen(false);
        return;
      }

      if (target.closest('.drawer-link') || target.closest('.toc-drawer__foot a')) {
        setDrawerOpen(false);
      }

      var settingsBtn = target.closest('#settings-btn');
      if (settingsBtn) {
        var sp = document.getElementById('settings-panel');
        setSettingsOpen(sp ? sp.hidden : false);
        return;
      }

      var themeBtn = target.closest('[data-pref-theme]');
      if (themeBtn) {
        updatePrefs({ theme: themeBtn.getAttribute('data-pref-theme') });
        return;
      }

      var fontBtn = target.closest('[data-pref-font]');
      if (fontBtn) {
        updatePrefs({ font: fontBtn.getAttribute('data-pref-font') });
        return;
      }

      var leadBtn = target.closest('[data-pref-leading]');
      if (leadBtn) {
        updatePrefs({ leading: leadBtn.getAttribute('data-pref-leading') });
        return;
      }

      var measBtn = target.closest('[data-pref-measure]');
      if (measBtn) {
        updatePrefs({ measure: measBtn.getAttribute('data-pref-measure') });
        return;
      }

      var sizeBtn = target.closest('[data-size-step]');
      if (sizeBtn) {
        var step = parseInt(sizeBtn.getAttribute('data-size-step'), 10);
        var cur = loadPrefs().size;
        var next = Math.min(24, Math.max(16, cur + step));
        updatePrefs({ size: next });
        return;
      }

      var focusBtn = target.closest('[data-pref-focus]');
      if (focusBtn) {
        var nowFocus = !loadPrefs().focus;
        updatePrefs({ focus: nowFocus });
        if (nowFocus) {
          setSettingsOpen(false);
          showToast('Режим фокуса включён (Esc — выйти)');
        }
        return;
      }

      if (target.closest('#focus-exit-btn')) {
        updatePrefs({ focus: false });
        return;
      }

      if (target.closest('#settings-reset-btn')) {
        savePrefs(DEFAULT_PREFS);
        applyPrefs(DEFAULT_PREFS);
        showToast('Настройки чтения сброшены');
        return;
      }

      if (target.closest('#header-bookmark-btn') || target.closest('[data-toggle-bookmark]')) {
        toggleBookmark();
        return;
      }

      if (target.closest('[data-toggle-read]')) {
        toggleRead();
        return;
      }

      var fnRef = target.closest('.fn-ref');
      if (fnRef) {
        e.preventDefault();
        handleFootnoteClick(fnRef);
        return;
      }

      var fnClose = target.closest('.fn-inline__close');
      if (fnClose) {
        var box = fnClose.closest('.fn-inline');
        if (box) {
          var fid = box.getAttribute('data-fn-box');
          box.remove();
          var ref = document.querySelector('.fn-ref[data-fn="' + fid + '"]');
          if (ref) ref.setAttribute('aria-expanded', 'false');
        }
        return;
      }

      var tocPill = target.closest('[data-toc-filter]');
      if (tocPill) {
        activeTocGroup = tocPill.getAttribute('data-toc-filter');
        var pills = document.querySelectorAll('[data-toc-filter]');
        for (var i = 0; i < pills.length; i++) {
          pills[i].setAttribute('aria-pressed', pills[i] === tocPill ? 'true' : 'false');
        }
        filterToc();
        return;
      }

      var glPill = target.closest('[data-glossary-filter]');
      if (glPill) {
        activeGlossaryGroup = glPill.getAttribute('data-glossary-filter');
        var gpills = document.querySelectorAll('[data-glossary-filter]');
        for (var g = 0; g < gpills.length; g++) {
          gpills[g].setAttribute('aria-pressed', gpills[g] === glPill ? 'true' : 'false');
        }
        filterGlossary();
        return;
      }

      var remBm = target.closest('[data-remove-bm]');
      if (remBm) {
        toggleBookmark(remBm.getAttribute('data-remove-bm'), false);
        return;
      }

      var unmarkRd = target.closest('[data-unmark-read]');
      if (unmarkRd) {
        setReadStatus(unmarkRd.getAttribute('data-unmark-read'), false, false);
        return;
      }

      if (target.closest('#reset-progress-trigger')) {
        var bar = document.getElementById('reset-confirm-bar');
        var trig = document.getElementById('reset-progress-trigger');
        if (bar) bar.hidden = false;
        if (trig) trig.hidden = true;
        return;
      }

      if (target.closest('#reset-progress-cancel')) {
        var cbar = document.getElementById('reset-confirm-bar');
        var ctrig = document.getElementById('reset-progress-trigger');
        if (cbar) cbar.hidden = true;
        if (ctrig) ctrig.hidden = false;
        return;
      }

      if (target.closest('#reset-progress-confirm')) {
        saveState({ read: [], bookmarks: [], last: null });
        var b2 = document.getElementById('reset-confirm-bar');
        var t2 = document.getElementById('reset-progress-trigger');
        if (b2) b2.hidden = true;
        if (t2) t2.hidden = false;
        showToast('Прогресс и закладки очищены');
        refreshPageViews();
        return;
      }

      var sp2 = document.getElementById('settings-panel');
      if (sp2 && !sp2.hidden && !target.closest('#settings-panel')) {
        setSettingsOpen(false);
      }
    });

    document.addEventListener('input', function (e) {
      var id = e.target && e.target.id;
      if (id === 'toc-drawer-search') renderDrawer();
      if (id === 'toc-search') filterToc();
      if (id === 'glossary-search') filterGlossary();
    });

    document.addEventListener('keydown', function (e) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      var typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);

      if (e.key === 'Escape') {
        var dr = document.getElementById('toc-drawer');
        var sp = document.getElementById('settings-panel');
        if (dr && dr.classList.contains('is-open')) {
          setDrawerOpen(false);
        } else if (sp && !sp.hidden) {
          setSettingsOpen(false);
        } else if (loadPrefs().focus) {
          updatePrefs({ focus: false });
          showToast('Режим фокуса выключен');
        }
        return;
      }

      if (typing) return;

      var k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' && getPageKind() === 'chapter') {
        var prev = document.querySelector('.pager__link--prev');
        if (prev) prev.click();
      } else if (e.key === 'ArrowRight' && getPageKind() === 'chapter') {
        var next = document.querySelector('.pager__link--next');
        if (next) next.click();
      } else if ((k === 'b' || k === 'и') && getPageKind() === 'chapter') {
        toggleBookmark();
      } else if (k === 't' || k === 'е') {
        var spanel = document.getElementById('settings-panel');
        setSettingsOpen(spanel ? spanel.hidden : false);
      } else if (k === 'm' || k === 'ь') {
        var drawer = document.getElementById('toc-drawer');
        setDrawerOpen(!(drawer && drawer.classList.contains('is-open')));
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateProgressRibbon, { passive: true });
    window.addEventListener('hashchange', highlightTargetCard);
  }

  function init() {
    autoMarkedSlug = '';
    activeTocGroup = 'all';
    activeGlossaryGroup = 'all';
    applyPrefs(loadPrefs());
    bindGlobalEvents();

    var header = document.getElementById('site-header');
    if (header) header.classList.remove('is-hidden');

    if (getPageKind() === 'chapter') {
      var slug = getPageSlug();
      var state = loadState();
      if (!state.last || state.last.slug !== slug) {
        state.last = { slug: slug, progress: 0 };
        saveState(state);
      }
    }

    refreshPageViews();

    if (getPageKind() === 'glossary') {
      highlightTargetCard();
    }
  }

  window.FrankensteinBook = {
    init: init,
    catalog: CATALOG,
    closeOverlays: function () {
      setDrawerOpen(false);
      setSettingsOpen(false);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
