/* ================================================================
   Титульный лист и служебные страницы: «продолжить чтение»,
   текущая глава в оглавлении, ротатор цитат, появление блоков
   ================================================================ */
(function () {
  'use strict';

  var STORE = { theme: 'kim.theme', last: 'kim.last', lastFrac: 'kim.lastFrac' };
  var doc = document.documentElement;
  var book = window.KIM_BOOK;

  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  /* Тема, выбранная в читалке, действует и на титульном листе */
  var theme = stored(STORE.theme);
  if (theme === 'lamp' || theme === 'night') doc.setAttribute('data-theme', theme);

  /* ---------- «Продолжить чтение» ---------- */
  var continueBtn = document.getElementById('continueBtn');
  if (continueBtn && book) {
    var last = stored(STORE.last);
    var frac = parseFloat(stored(STORE.lastFrac) || '0');
    var idx = -1;
    for (var i = 0; i < book.chapters.length; i++) {
      if (book.chapters[i].id === last) { idx = i; break; }
    }
    if (idx >= 0) {
      var target = idx;
      if (frac > 0.92 && idx + 1 < book.chapters.length) target = idx + 1; // глава дочитана — дальше
      var ch = book.chapters[target];
      continueBtn.href = 'chapters/' + ch.id + '.html';
      var label = continueBtn.querySelector('span');
      if (label) label.textContent = 'Продолжить · глава ' + ch.num;
      continueBtn.hidden = false;
    }
  }

  /* ---------- Отметка текущей главы в оглавлении ---------- */
  var lastId = stored(STORE.last);
  if (lastId) {
    var rows = document.querySelectorAll('.contents__row[data-id="' + lastId + '"]');
    for (var r = 0; r < rows.length; r++) rows[r].classList.add('is-current');
  }

  /* ---------- Ротатор цитат ---------- */
  var stage = document.getElementById('quoteStage');
  var dotsBox = document.getElementById('quoteDots');
  if (stage && dotsBox) {
    var slides = stage.querySelectorAll('.quotes__slide');
    var dots = dotsBox.querySelectorAll('.quotes__dot');
    var current = 0;
    var timer = null;

    function show(n) {
      current = (n + slides.length) % slides.length;
      for (var i = 0; i < slides.length; i++) {
        slides[i].classList.toggle('is-on', i === current);
        dots[i].classList.toggle('is-on', i === current);
      }
    }
    function restart() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { show(current + 1); }, 7000);
    }
    for (var d = 0; d < dots.length; d++) {
      (function (n) {
        dots[n].addEventListener('click', function () { show(n); restart(); });
      })(d);
    }
    stage.addEventListener('click', function () { show(current + 1); restart(); });
    restart();
  }

  /* ---------- Появление блоков при прокрутке ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('in');
            io.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    for (var j = 0; j < revealEls.length; j++) io.observe(revealEls[j]);
  } else {
    for (var k = 0; k < revealEls.length; k++) revealEls[k].classList.add('in');
  }
})();
