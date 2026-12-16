/* «Грозовой перевал» — поведение общих элементов страниц.
   Каждый блок сначала проверяет, есть ли нужный элемент на странице,
   поэтому один и тот же файл подключается ко всем разделам. */

document.documentElement.classList.add('js');

/* ---------- Активный пункт меню ---------- */
(function () {
  var page = window.location.pathname.split('/').pop() || 'index.html';
  var links = document.querySelectorAll('.main-nav a');
  links.forEach(function (link) {
    if (link.getAttribute('href') === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      /* Подкручиваем саму полосу меню к текущему разделу, не трогая страницу */
      var nav = link.closest('ul');
      if (nav) nav.scrollLeft = link.offsetLeft - nav.clientWidth / 2 + link.clientWidth / 2;
    }
  });
})();

/* ---------- Полоса чтения и кнопка наверх ---------- */
(function () {
  var bar = document.createElement('div');
  bar.id = 'progress';
  document.body.appendChild(bar);

  var top = document.createElement('button');
  top.id = 'to-top';
  top.type = 'button';
  top.setAttribute('aria-label', 'Вернуться наверх');
  top.textContent = '↑';
  document.body.appendChild(top);
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    top.classList.toggle('show', window.scrollY > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- Появление блоков при прокрутке ---------- */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('visible'); });
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el) { observer.observe(el); });
})();

/* ---------- Лёгкий параллакс первого экрана ---------- */
(function () {
  var bg = document.querySelector('[data-parallax]');
  if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      if (window.scrollY < window.innerHeight * 1.2) {
        bg.style.transform = 'translateY(' + window.scrollY * 0.22 + 'px)';
      }
      ticking = false;
    });
  }, { passive: true });
})();

/* ---------- Анимированные цифры ---------- */
(function () {
  var counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      var target = parseInt(entry.target.dataset.count, 10);
      var suffix = entry.target.dataset.suffix || '';
      var start = null;
      function step(time) {
        if (!start) start = time;
        var p = Math.min((time - start) / 1400, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        entry.target.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  counters.forEach(function (el) { observer.observe(el); });
})();

/* ---------- Фильтры карточек и поиск по цитатам ---------- */
(function () {
  var chips = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-category]');
  var search = document.querySelector('#quote-search');
  var empty = document.querySelector('#empty-state');
  var current = 'all';
  if (!cards.length) return;

  function apply() {
    var query = search ? search.value.trim().toLowerCase() : '';
    var visible = 0;
    cards.forEach(function (card) {
      var byFilter = current === 'all' || card.dataset.category.split(' ').indexOf(current) !== -1;
      var bySearch = !query || card.textContent.toLowerCase().indexOf(query) !== -1;
      card.classList.toggle('hidden', !(byFilter && bySearch));
      if (byFilter && bySearch) visible++;
    });
    if (empty) empty.classList.toggle('hidden', visible !== 0);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      current = chip.dataset.filter;
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);
})();

/* ---------- Копирование цитат ---------- */
(function () {
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.quote-card');
      var quote = card.querySelector('blockquote').textContent.trim();
      var author = card.querySelector('cite').textContent.trim();
      var text = quote + ' — ' + author + ', «Грозовой перевал»';
      function done() {
        var old = btn.textContent;
        btn.textContent = 'Скопировано';
        setTimeout(function () { btn.textContent = old; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () { fallback(); });
      } else { fallback(); }
      function fallback() {
        var area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        area.remove();
      }
    });
  });
})();

/* ---------- Спойлеры ---------- */
document.querySelectorAll('.spoiler-btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var box = btn.closest('.spoiler');
    var open = box.classList.toggle('open');
    btn.textContent = open ? 'Скрыть финал' : 'Я готов(а) — показать финал';
  });
});

/* ---------- Семейное древо: карточка выбранного героя ---------- */
(function () {
  var people = document.querySelectorAll('.tree-person');
  var panel = document.querySelector('#person-panel');
  if (!people.length || !panel) return;
  people.forEach(function (person) {
    person.addEventListener('click', function () {
      people.forEach(function (p) { p.classList.remove('selected'); });
      person.classList.add('selected');
      panel.querySelector('.big-letter').textContent = person.dataset.letter;
      panel.querySelector('h3').textContent = person.dataset.name;
      panel.querySelector('.panel-role').textContent = person.dataset.role;
      panel.querySelector('.panel-text').textContent = person.dataset.text;
      if (window.innerWidth < 780) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();

/* ---------- Ветер над пустошью на главной ---------- */
(function () {
  var range = document.querySelector('#wind-range');
  if (!range) return;
  var img = document.querySelector('#wind-img');
  var text = document.querySelector('#wind-text');
  var speed = document.querySelector('#wind-speed');
  var stages = [
    { to: 24, label: 'Тишина', text: 'Редкое утро без ветра. Вереск ещё хранит росу, и даже дом на юру кажется обычным каменным домом.' },
    { to: 49, label: 'Лёгкий бриз', text: 'Трава наклоняется в одну сторону. Кэтрин и Хитклиф в такие дни убегали на пустошь и пропадали до самого вечера.' },
    { to: 74, label: 'Крепкий ветер', text: '«Эпитет „грозовой“ указывает на те атмосферные явления, от ярости которых дом нисколько не защищён в непогоду».' },
    { to: 100, label: 'Буря', text: 'Снег заметает дорогу к Мызе Скворцов, ветка скребёт по стеклу, а за окном кто-то просит впустить его в дом…' }
  ];
  function update() {
    var value = parseInt(range.value, 10);
    var stage = stages.filter(function (s) { return value <= s.to; })[0];
    text.textContent = stage.text;
    speed.textContent = stage.label + ' · ' + value;
    img.style.filter = 'sepia(.3) saturate(' + (0.85 - value / 220) + ') contrast(' + (1 + value / 320) + ') brightness(' + (0.92 - value / 260) + ')';
    img.style.transform = 'scale(' + (1 + value / 900) + ')';
  }
  range.addEventListener('input', update);
  update();
})();

/* ---------- Год в подвале ---------- */
document.querySelectorAll('[data-year]').forEach(function (el) {
  el.textContent = new Date().getFullYear();
});
