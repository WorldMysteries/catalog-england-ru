/* Страница «Словарь»: фильтр по словам и значениям. */
(function () {
  'use strict';

  var input = document.getElementById('gloss-filter');
  if (!input) return;

  var entries = Array.prototype.slice.call(document.querySelectorAll('.entry'));
  var out = document.querySelector('[data-gloss-count]');
  var empty = document.getElementById('gloss-empty');

  function norm(s) {
    return s.toLowerCase().replace(/ё/g, 'е');
  }

  function apply() {
    var q = norm(input.value.trim());
    var n = 0;
    entries.forEach(function (e) {
      var show = !q || norm(e.textContent).indexOf(q) >= 0;
      e.hidden = !show;
      if (show) n++;
    });
    if (out) out.textContent = q ? 'Найдено слов: ' + n : 'Всего слов: ' + entries.length;
    if (empty) empty.hidden = n > 0;
  }

  input.addEventListener('input', apply);
  apply();
})();
