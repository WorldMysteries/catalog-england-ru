(function () {
  var STORIES = [
    { file: '01-skandal-v-bogemii.html', title: 'Скандал в Богемии' },
    { file: '02-soyuz-ryzhikh.html', title: 'Союз рыжих' },
    { file: '03-delo-o-lichnosti.html', title: 'Дело о личности' },
    { file: '04-tayna-boskombskoj-doliny.html', title: 'Тайна Боскомской долины' },
    { file: '05-pyat-apelsinovyh-zernyshek.html', title: 'Пять апельсиновых зёрнышек' },
    { file: '06-chelovek-s-rassechennoj-gubou.html', title: 'Человек с рассечённой губой' },
    { file: '07-goluboj-karbunkul.html', title: 'Голубой карбункул' },
    { file: '08-pestraya-lenta.html', title: 'Пёстрая лента' },
    { file: '09-inzhener-s-bolshim-palcem.html', title: 'Инженер с большим пальцем' },
    { file: '10-blagorodny-kholostyak.html', title: 'Благородный холостяк' },
    { file: '11-berillovaya-diadema.html', title: 'Берилловая диадема' },
    { file: '12-mednye-buki.html', title: 'Медные буки' }
  ];

  var THEMES = ['light', 'sepia', 'dark'];

  var store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem('sh-' + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('sh-' + k, JSON.stringify(v)); } catch (e) {}
    }
  };

  function applyTheme(t) {
    document.documentElement.className = 'theme-' + t;
  }

  var file = location.pathname.split('/').pop() || 'index.html';
  var idx = -1;
  for (var i = 0; i < STORIES.length; i++) {
    if (STORIES[i].file === file) idx = i;
  }

  if (idx === -1) {
    initIndex();
  } else {
    initReader();
  }

  function initIndex() {
    applyTheme(store.get('theme', 'sepia'));

    var read = store.get('read', []);
    document.querySelectorAll('[data-story]').forEach(function (el) {
      if (read.indexOf(el.getAttribute('data-story')) !== -1) {
        el.classList.add('is-read');
      }
    });

    var last = store.get('last', null);
    var cont = document.getElementById('continue');
    if (cont && last) {
      cont.href = last.file;
      cont.textContent = 'Продолжить: ' + last.title;
      cont.hidden = false;
    }
  }

  function initReader() {
    var story = STORIES[idx];
    var prev = STORIES[idx - 1];
    var next = STORIES[idx + 1];

    var size = store.get('size', 18);
    var theme = store.get('theme', 'sepia');
    applyTheme(theme);
    document.documentElement.style.setProperty('--size', size + 'px');

    // Прогресс-бар и верхняя панель
    var prog = document.createElement('div');
    prog.className = 'progress';
    document.body.insertBefore(prog, document.body.firstChild);

    var bar = document.createElement('header');
    bar.className = 'bar';
    bar.innerHTML =
      '<a href="index.html">← Оглавление</a>' +
      '<div class="ctrl">' +
        '<button type="button" data-act="dec" title="Уменьшить шрифт">A−</button>' +
        '<button type="button" data-act="inc" title="Увеличить шрифт">A+</button>' +
        '<button type="button" data-act="theme" title="Сменить тему">◐</button>' +
      '</div>';
    document.body.insertBefore(bar, prog);

    // Оглавление по главам
    var main = document.getElementById('story');
    var chapters = main.querySelectorAll('section.chapter');
    if (chapters.length > 1) {
      var items = '';
      chapters.forEach(function (sec, n) {
        var h = sec.querySelector('h2');
        if (!h) return;
        var id = 'ch' + (n + 1);
        sec.id = id;
        items += '<li><a href="#' + id + '">' + h.textContent + '</a></li>';
      });
      var toc = document.createElement('nav');
      toc.className = 'toc';
      toc.innerHTML = '<p class="toc-title">Содержание</p><ol>' + items + '</ol>';
      main.querySelector('h1').insertAdjacentElement('afterend', toc);
    }

    // Навигация «назад / вперёд»
    var pager = document.createElement('nav');
    pager.className = 'pager';
    pager.innerHTML =
      (prev ? '<a href="' + prev.file + '">← ' + prev.title + '</a>' : '<span></span>') +
      (next ? '<a href="' + next.file + '">' + next.title + ' →</a>' : '<span></span>');
    main.insertAdjacentElement('afterend', pager);

    // Управление: размер, тема
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var act = b.getAttribute('data-act');
      if (act === 'inc' && size < 28) size += 2;
      if (act === 'dec' && size > 14) size -= 2;
      if (act === 'theme') {
        theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
        applyTheme(theme);
        store.set('theme', theme);
      }
      document.documentElement.style.setProperty('--size', size + 'px');
      store.set('size', size);
    });

    // Клавиши ← и → для перехода между рассказами
    document.addEventListener('keydown', function (e) {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight' && next) location.href = next.file;
      if (e.key === 'ArrowLeft' && prev) location.href = prev.file;
    });

    // Отметка «прочитано» и последний рассказ
    var read = store.get('read', []);
    if (read.indexOf(story.file) === -1) {
      read.push(story.file);
      store.set('read', read);
    }
    store.set('last', { file: story.file, title: story.title });

    // Прогресс и сохранение позиции
    var posKey = 'pos-' + story.file;
    var timer = null;

    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      prog.style.width = Math.min(100, p * 100) + '%';
      clearTimeout(timer);
      timer = setTimeout(function () {
        store.set(posKey, Math.round(window.scrollY));
      }, 300);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    // Восстановление позиции чтения
    var saved = store.get(posKey, 0);
    if (saved > 0) {
      setTimeout(function () {
        window.scrollTo({ top: saved, behavior: 'auto' });
      }, 60);
    }
    onScroll();
  }
})();
