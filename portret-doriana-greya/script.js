(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var page = document.body.getAttribute('data-page') || '';
  var CHAPTERS = Array.isArray(window.DG_CHAPTERS) ? window.DG_CHAPTERS : [];
  var PARTS = Array.isArray(window.DG_PARTS) ? window.DG_PARTS : [];
  var STORE_KEY = 'dg-read-v1';

  var NAV_ITEMS = [
    { href: 'o-romane.html', label: 'Роман', pages: ['about', 'history'] },
    { href: 'syuzhet.html', label: 'Сюжет', pages: ['plot'] },
    { href: 'personazhi.html', label: 'Герои', pages: ['characters', 'character'] },
    { href: 'glavy.html', label: 'Главы', pages: ['chapters', 'chapter'] },
    { href: 'simvoly.html', label: 'Символы', pages: ['symbols', 'themes'] },
    { href: 'citaty.html', label: 'Цитаты', pages: ['quotes'] },
    { href: 'uayld.html', label: 'Уайльд', pages: ['author'] },
    { href: 'test.html', label: 'Тест', pages: ['quiz'] }
  ];

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function lockScroll(lock) {
    document.body.classList.toggle('menu-open', !!lock);
  }

  /* ---------- Иконка вкладки ---------- */
  function initFavicon() {
    if ($('link[rel="icon"]')) return;
    var link = document.createElement('link');
    link.rel = 'icon';
    link.href = 'data:image/svg+xml,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="6" fill="#0f231d"/><rect x="7" y="7" width="50" height="50" rx="2" fill="none" stroke="#b38a54" stroke-width="2"/><path d="M32 15l11 17-11 17-11-17z" fill="#dfc18c"/></svg>'
    );
    document.head.appendChild(link);
  }

  /* ---------- Шапка и мобильное меню ---------- */
  function initHeader() {
    var host = $('#site-header');
    if (!host) return;

    var active = null;
    NAV_ITEMS.forEach(function (item) {
      if (item.pages.indexOf(page) !== -1) active = item;
    });

    var links = NAV_ITEMS.map(function (item, index) {
      var isActive = active === item;
      return '<a class="nav__link' + (isActive ? ' is-active' : '') + '" href="' + item.href + '"' +
        (isActive ? ' aria-current="page"' : '') + ' data-num="' + String(index + 1).padStart(2, '0') + '">' +
        item.label + '</a>';
    }).join('');

    host.classList.add('site-header');
    host.innerHTML =
      '<div class="container header__inner">' +
        '<a class="brand" href="index.html" aria-label="Дориан Грей — на главную">' +
          '<span class="brand__mark" aria-hidden="true">DG</span>' +
          '<span class="brand__text"><strong>Дориан Грей</strong><small>роман Оскара Уайльда</small></span>' +
        '</a>' +
        '<nav class="nav" aria-label="Основная навигация">' + links + '</nav>' +
        '<button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-nav">' +
          '<span></span><span></span>' +
        '</button>' +
      '</div>';

    var mobile = document.createElement('nav');
    mobile.className = 'nav-mobile';
    mobile.id = 'mobile-nav';
    mobile.setAttribute('aria-label', 'Мобильная навигация');
    mobile.setAttribute('aria-hidden', 'true');
    mobile.innerHTML = links +
      '<p class="nav__note">Оскар Уайльд<br>«Портрет Дориана Грея»<br>1890–1891</p>';
    document.body.appendChild(mobile);

    var burger = $('.burger', host);

    function closeMenu() {
      if (!burger.classList.contains('is-active')) return;
      burger.classList.remove('is-active');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Открыть меню');
      mobile.classList.remove('is-open');
      mobile.setAttribute('aria-hidden', 'true');
      lockScroll(false);
    }

    burger.addEventListener('click', function () {
      var open = !burger.classList.contains('is-active');
      burger.classList.toggle('is-active', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      mobile.classList.toggle('is-open', open);
      mobile.setAttribute('aria-hidden', open ? 'false' : 'true');
      lockScroll(open);
      if (open) {
        var first = $('.nav__link', mobile);
        if (first) first.focus({ preventScroll: true });
      }
    });

    mobile.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1040) closeMenu();
    });

    function onScroll() {
      host.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Подвал ---------- */
  function initFooter() {
    var host = $('#site-footer');
    if (!host) return;
    host.classList.add('site-footer');
    host.innerHTML =
      '<div class="container">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            '<a class="brand" href="index.html" aria-label="Дориан Грей — на главную">' +
              '<span class="brand__mark" aria-hidden="true">DG</span>' +
              '<span class="brand__text"><strong>Дориан Грей</strong><small>роман Оскара Уайльда</small></span>' +
            '</a>' +
            '<p>История о юноше, который остался молодым, и о цене, которую за это заплатила его душа.</p>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h2 class="footer__title">Книга</h2>' +
            '<ul class="footer__links">' +
              '<li><a href="o-romane.html">О романе</a></li>' +
              '<li><a href="istoriya-romana.html">История издания</a></li>' +
              '<li><a href="syuzhet.html">Сюжет</a></li>' +
              '<li><a href="glavy.html">Все главы</a></li>' +
              '<li><a href="temy.html">Темы</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h2 class="footer__title">Герои</h2>' +
            '<ul class="footer__links">' +
              '<li><a href="personazhi.html">Все герои</a></li>' +
              '<li><a href="dorian-grey.html">Дориан Грей</a></li>' +
              '<li><a href="lord-genri.html">Лорд Генри</a></li>' +
              '<li><a href="bazil-holward.html">Бэзил Холуорд</a></li>' +
              '<li><a href="sibil-veyn.html">Сибила Вэйн</a></li>' +
            '</ul>' +
          '</div>' +
          '<div class="footer__col">' +
            '<h2 class="footer__title">Ещё</h2>' +
            '<ul class="footer__links">' +
              '<li><a href="simvoly.html">Символы</a></li>' +
              '<li><a href="citaty.html">Цитаты</a></li>' +
              '<li><a href="uayld.html">Об Уайльде</a></li>' +
              '<li><a href="ekranizacii.html">Дориан на экране</a></li>' +
              '<li><a href="test.html">Тест по роману</a></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<p>Оскар Уайльд · «Портрет Дориана Грея» · 1890–1891</p>' +
          '<p>Литературный путеводитель · <a href="karta-sajta.html">Карта сайта</a></p>' +
        '</div>' +
      '</div>';
  }

  /* ---------- Полоса прогресса чтения страницы ---------- */
  function initProgressBar() {
    var bar = document.createElement('div');
    bar.className = 'progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.width = (value * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- Кнопка «наверх» ---------- */
  function initToTop() {
    var btn = document.createElement('button');
    btn.className = 'to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Вернуться наверх');
    btn.innerHTML = '<span aria-hidden="true">↑</span>';
    document.body.appendChild(btn);

    function update() {
      btn.classList.toggle('is-visible', window.scrollY > 700);
    }
    window.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    update();
  }

  /* ---------- Портрет на обложке ---------- */
  function initWish() {
    var btn = $('[data-wish]');
    if (!btn) return;
    var frame = $('.frame');
    var hint = $('[data-wish-hint]');
    var label = $('.btn-label', btn);
    if (!frame || !label) return;

    btn.addEventListener('click', function () {
      var aged = frame.classList.toggle('is-aged');
      btn.setAttribute('aria-pressed', aged ? 'true' : 'false');
      label.textContent = aged ? 'Вернуть как было' : 'Пожелать невозможного';
      if (hint) {
        hint.textContent = aged
          ? 'Холст помнит то, чего не хочет помнить Дориан.'
          : 'Портрет пока безупречен.';
      }
    });
  }

  /* ---------- Появление блоков ---------- */
  function initReveal() {
    var nodes = $$('.reveal');
    if (!nodes.length) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });

    nodes.forEach(function (node) {
      node.classList.add('reveal-init');
      observer.observe(node);
    });

    window.setTimeout(function () {
      nodes.forEach(function (node) { node.classList.add('is-visible'); });
    }, 4500);
  }

  /* ---------- Прочитанные главы ---------- */
  function getRead() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data.filter(function (n) { return typeof n === 'number'; }) : [];
    } catch (error) {
      return [];
    }
  }

  function setRead(list) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch (error) { /* локальное хранилище недоступно — просто пропускаем */ }
  }

  function isRead(n) {
    return getRead().indexOf(n) !== -1;
  }

  function toggleRead(n) {
    var list = getRead();
    var index = list.indexOf(n);
    if (index === -1) list.push(n); else list.splice(index, 1);
    list.sort(function (a, b) { return a - b; });
    setRead(list);
    return index === -1;
  }

  /* ---------- Оглавление ---------- */
  function initChaptersHub() {
    var root = $('#chapters-hub');
    if (!root || !CHAPTERS.length) return;

    function partInfo(partNumber) {
      for (var i = 0; i < PARTS.length; i++) {
        if (PARTS[i].n === partNumber) return PARTS[i];
      }
      return { roman: '', title: '', range: '' };
    }

    function render() {
      var read = getRead();
      var readCount = CHAPTERS.filter(function (chapter) { return read.indexOf(chapter.n) !== -1; }).length;
      var total = CHAPTERS.length;
      var percent = total ? Math.round(readCount / total * 100) : 0;

      var html = '' +
        '<div class="progress-panel">' +
          '<div class="progress-panel__info">' +
            '<p class="progress-panel__title">Ваш путь по роману</p>' +
            '<p class="progress-panel__text">Прочитано ' + readCount + ' из ' + total + '</p>' +
          '</div>' +
          '<div class="progress-panel__bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + readCount + '" aria-label="Прочитанные главы"><span class="progress-panel__fill" style="width:' + percent + '%"></span></div>' +
          (readCount ? '<button class="progress-panel__reset" type="button" id="progress-reset">Сбросить отметки</button>' : '') +
        '</div>';

      PARTS.forEach(function (part) {
        var chapters = CHAPTERS.filter(function (chapter) { return chapter.part === part.n; });
        if (!chapters.length) return;
        html += '<section class="chapters-group" aria-labelledby="part-' + part.n + '">' +
          '<div class="chapters-group__head">' +
            '<span class="chapters-group__num" aria-hidden="true">' + part.roman + '</span>' +
            '<div><p class="eyebrow">' + part.range + '</p><h2 class="display display--sm" id="part-' + part.n + '">' + part.title + '</h2></div>' +
            '<span class="chapters-group__meta">' + chapters.length + ' глав</span>' +
          '</div>' +
          '<div class="chapter-list">' +
          chapters.map(function (chapter) {
            var flag = read.indexOf(chapter.n) !== -1;
            return '<a class="chapter-tile' + (flag ? ' is-read' : '') + '" href="glava-' + chapter.n + '.html" data-chapter="' + chapter.n + '">' +
              '<span class="chapter-tile__num" aria-hidden="true">' + String(chapter.n).padStart(2, '0') + '</span>' +
              '<span class="chapter-tile__body">' +
                '<span class="chapter-tile__title">' + chapter.title + '</span>' +
                '<span class="chapter-tile__text">' + chapter.idea + '</span>' +
              '</span>' +
              '<span class="chapter-tile__arrow" aria-hidden="true">' + (flag ? '✓ прочитано' : 'читать →') + '</span>' +
            '</a>';
          }).join('') +
          '</div>' +
        '</section>';
      });

      root.innerHTML = html;

      var reset = $('#progress-reset', root);
      if (reset) {
        reset.addEventListener('click', function () {
          setRead([]);
          render();
        });
      }
    }

    render();
  }

  /* ---------- Страница главы ---------- */
  function initChapterPage() {
    var root = $('#chapter-root');
    if (!root) return;

    var n = Number(document.body.getAttribute('data-chapter'));
    var chapter = null;
    var index = -1;

    for (var i = 0; i < CHAPTERS.length; i++) {
      if (Number(CHAPTERS[i].n) === n) { chapter = CHAPTERS[i]; index = i; break; }
    }

    if (!chapter) {
      root.innerHTML = '<article class="chapter-body"><div class="note"><p class="note__title">Глава не найдена</p><p>Вернитесь к <a href="glavy.html">оглавлению</a>, чтобы выбрать нужную главу.</p></div></article>';
      return;
    }

    function partInfo(partNumber) {
      for (var j = 0; j < PARTS.length; j++) {
        if (PARTS[j].n === partNumber) return PARTS[j];
      }
      return { roman: '', title: '', range: '' };
    }

    var part = partInfo(chapter.part);
    var prev = index > 0 ? CHAPTERS[index - 1] : null;
    var next = index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : null;

    var prevHtml = prev
      ? '<a class="chapter-nav__link" href="glava-' + prev.n + '.html"><span class="chapter-nav__label">← Предыдущая</span><span class="chapter-nav__title">Глава ' + prev.n + '. ' + prev.title + '</span></a>'
      : '<a class="chapter-nav__link" href="glavy.html"><span class="chapter-nav__label">← К началу</span><span class="chapter-nav__title">Все главы</span></a>';

    var nextHtml = next
      ? '<a class="chapter-nav__link chapter-nav__link--next" href="glava-' + next.n + '.html"><span class="chapter-nav__label">Следующая →</span><span class="chapter-nav__title">Глава ' + next.n + '. ' + next.title + '</span></a>'
      : '<a class="chapter-nav__link chapter-nav__link--next" href="glavy.html"><span class="chapter-nav__label">Финал →</span><span class="chapter-nav__title">Все главы</span></a>';

    var summaryHtml = chapter.summary.map(function (paragraph) {
      return '<p>' + paragraph + '</p>';
    }).join('');

    var notesHtml = chapter.notes.map(function (note) {
      return '<li>' + note + '</li>';
    }).join('');

    var pullHtml = chapter.pull
      ? '<blockquote class="chapter-voice"><p>«' + chapter.pull.text + '»</p><cite>' + chapter.pull.by + '</cite></blockquote>'
      : '';

    var read = isRead(chapter.n);

    root.innerHTML = '' +
      '<article class="chapter">' +
        '<header class="chapter-head">' +
          '<div class="container--narrow">' +
            '<nav class="crumbs" aria-label="Хлебные крошки">' +
              '<a href="index.html">Главная</a><span class="crumbs__sep" aria-hidden="true">/</span>' +
              '<a href="glavy.html">Главы</a><span class="crumbs__sep" aria-hidden="true">/</span>' +
              '<span aria-current="page">Глава ' + chapter.n + '</span>' +
            '</nav>' +
            '<p class="eyebrow">Часть ' + part.roman + ' · «' + part.title + '» · Глава ' + chapter.n + ' из ' + CHAPTERS.length + '</p>' +
            '<h1 class="page-title">' + chapter.title + '</h1>' +
            '<p class="page-lead">' + chapter.idea + '</p>' +
            '<ul class="chapter-meta">' +
              '<li>' + part.range + '</li>' +
              '<li>≈ ' + chapter.minutes + ' мин чтения</li>' +
              '<li>' + chapter.n + ' / ' + CHAPTERS.length + '</li>' +
            '</ul>' +
          '</div>' +
        '</header>' +
        '<div class="container--narrow chapter-body">' +
          '<div class="prose prose--intro">' + summaryHtml + '</div>' +
          '<section class="chapter-notes" aria-labelledby="chapter-notes-title">' +
            '<h2 class="chapter-notes__title" id="chapter-notes-title">Что важно заметить</h2>' +
            '<ol class="note-list">' + notesHtml + '</ol>' +
          '</section>' +
          pullHtml +
          '<div class="chapter-actions">' +
            '<button class="read-toggle' + (read ? ' is-read' : '') + '" type="button" id="read-toggle" aria-pressed="' + (read ? 'true' : 'false') + '">' +
              '<span id="read-toggle-text">' + (read ? 'Глава прочитана' : 'Отметить как прочитанную') + '</span>' +
            '</button>' +
            '<p class="chapter-actions__note">Отметка сохраняется в вашем браузере.</p>' +
          '</div>' +
          '<nav class="chapter-nav" aria-label="Навигация по главам">' +
            prevHtml +
            '<a class="chapter-nav__link chapter-nav__link--hub" href="glavy.html"><span class="chapter-nav__label">Оглавление</span><span class="chapter-nav__title">Все главы</span></a>' +
            nextHtml +
          '</nav>' +
        '</div>' +
      '</article>';

    var toggle = $('#read-toggle', root);
    var toggleText = $('#read-toggle-text', root);
    if (toggle) {
      toggle.addEventListener('click', function () {
        var nowRead = toggleRead(chapter.n);
        toggle.classList.toggle('is-read', nowRead);
        toggle.setAttribute('aria-pressed', nowRead ? 'true' : 'false');
        if (toggleText) toggleText.textContent = nowRead ? 'Глава прочитана' : 'Отметить как прочитанную';
      });
    }
  }

  /* ---------- Фильтры (цитаты, герои) ---------- */
  function initFilters() {
    var sets = $$('[data-filter-set]');
    sets.forEach(function (set) {
      var kind = set.getAttribute('data-filter-set');
      var cards = kind === 'quotes' ? $$('.quote-card') : kind === 'characters' ? $$('.cast-card') : [];
      var buttons = $$('[data-filter]', set);

      buttons.forEach(function (button) {
        button.addEventListener('click', function () {
          var filter = button.getAttribute('data-filter');
          buttons.forEach(function (b) {
            var active = b === button;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          cards.forEach(function (card) {
            var tags = (card.getAttribute('data-filter-value') || '').split(/\s+/);
            card.hidden = !(filter === 'all' || tags.indexOf(filter) !== -1);
          });
        });
      });
    });
  }

  /* ---------- Копирование ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      ta.style.top = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        var ok = document.execCommand('copy');
        ta.remove();
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (error) {
        ta.remove();
        reject(error);
      }
    });
  }

  function initQuotes() {
    var cards = $$('.quote-card');
    if (!cards.length) return;

    var randomText = $('#random-quote-text');
    var randomAuthor = $('#random-quote-author');
    var randomButton = $('#random-quote-btn');
    var lastIndex = -1;

    function pickRandom() {
      if (!randomText || !cards.length) return;
      var index = Math.floor(Math.random() * cards.length);
      if (cards.length > 1 && index === lastIndex) index = (index + 1) % cards.length;
      lastIndex = index;
      var textNode = $('.quote-card__text', cards[index]);
      var authorNode = $('.quote-card__author', cards[index]);
      randomText.textContent = textNode ? textNode.textContent.trim() : '';
      if (randomAuthor) randomAuthor.textContent = authorNode ? authorNode.textContent.trim() : '';
    }

    if (randomButton) {
      randomButton.addEventListener('click', pickRandom);
      pickRandom();
    }

    document.addEventListener('click', function (event) {
      var button = event.target.closest ? event.target.closest('[data-copy]') : null;
      if (!button) return;
      var card = button.closest('.quote-card');
      if (!card) return;
      var textNode = $('.quote-card__text', card);
      var authorNode = $('.quote-card__author', card);
      var text = (textNode ? textNode.textContent.trim() : '') + (authorNode ? ' — ' + authorNode.textContent.trim() : '');

      copyText(text).then(function () {
        button.textContent = 'Скопировано';
        button.classList.add('is-copied');
        window.setTimeout(function () {
          button.textContent = 'Скопировать';
          button.classList.remove('is-copied');
        }, 1800);
      }).catch(function () {
        button.textContent = 'Не удалось';
        window.setTimeout(function () { button.textContent = 'Скопировать'; }, 1800);
      });
    });
  }

  /* ---------- Тест ---------- */
  function initQuiz() {
    var form = $('#quiz-form');
    if (!form) return;
    var result = $('#quiz-result');
    var questions = $$('.question', form);

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var score = 0;

      questions.forEach(function (question) {
        var answer = question.getAttribute('data-answer');
        var chosen = $('input[type="radio"]:checked', question);
        var correct = chosen && chosen.value === answer;

        question.classList.remove('is-correct', 'is-wrong');
        question.classList.add(correct ? 'is-correct' : 'is-wrong');
        if (correct) score += 1;

        $$('.option', question).forEach(function (option) {
          var input = $('input[type="radio"]', option);
          option.classList.remove('is-right', 'is-wrong');
          if (input && input.value === answer) option.classList.add('is-right');
          if (!correct && chosen && input && input.value === chosen.value) option.classList.add('is-wrong');
        });

        var explain = $('.question__explain', question);
        if (explain) explain.hidden = false;
      });

      var total = questions.length;
      var message;
      if (score === total) {
        message = 'Безупречно. Вы заметили даже то, что многие пропускают между строк.';
      } else if (score >= Math.ceil(total * 0.8)) {
        message = 'Отличается. Роман вы знаете, но пара деталей всё ещё может вас удивить.';
      } else if (score >= Math.ceil(total * 0.5)) {
        message = 'Есть над чем поработать. Загляните в главы — там много подсказок.';
      } else {
        message = 'Похоже, пришло время перечитать роман. Начните с первой главы — она задаёт тон всему.';
      }

      if (result) {
        result.hidden = false;
        result.innerHTML =
          '<p class="quiz-result__score">' + score + ' из ' + total + '</p>' +
          '<p><strong>Ваш результат.</strong> ' + message + '</p>' +
          '<p class="small" style="margin-top:16px;color:rgba(244,237,223,.5)">Правильные ответы выделены в вопросах. Можно изменить выбор и проверить себя ещё раз.</p>';
        result.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Запуск ---------- */
  function boot() {
    initFavicon();
    initHeader();
    initFooter();
    initWish();
    initChapterPage();
    initChaptersHub();
    initFilters();
    initQuotes();
    initQuiz();
    initReveal();
    initProgressBar();
    initToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
