/* Страница «Переводы»: выбор столбцов таблицы и режим «по строкам». */
(function () {
  'use strict';

  var box = document.getElementById('compare');
  if (!box || !window.OZ) return;

  var OZ = window.OZ;
  var st = OZ.state.settings;
  var table = box.querySelector('table');
  var narrow = window.innerWidth < 760;
  var line = 1;
  var total = table.querySelectorAll('tbody tr').length;

  if (!Array.isArray(st.cols)) st.cols = narrow ? ['lit', 'bryusov'] : ['lit', 'bryusov', 'balmont'];
  if (typeof st.linesMode !== 'boolean') st.linesMode = narrow;

  var chips = Array.prototype.slice.call(document.querySelectorAll('[data-col-toggle]'));
  var linesBox = document.getElementById('compare-lines');
  var linesToggle = document.querySelector('[data-lines-toggle]');
  var linesOut = linesBox ? linesBox.querySelector('output') : null;

  function apply() {
    Array.prototype.forEach.call(table.querySelectorAll('[data-col]'), function (c) {
      c.classList.toggle('is-hidden', st.cols.indexOf(c.getAttribute('data-col')) < 0);
    });
    chips.forEach(function (b) {
      b.setAttribute('aria-pressed', String(st.cols.indexOf(b.getAttribute('data-col-toggle')) >= 0));
    });
    box.classList.toggle('is-lines', !!st.linesMode);
    if (linesToggle) linesToggle.setAttribute('aria-pressed', String(!!st.linesMode));
    if (linesBox) linesBox.hidden = !st.linesMode;
    if (linesOut) linesOut.textContent = 'Строка ' + line + ' из ' + total;
    Array.prototype.forEach.call(table.querySelectorAll('tbody tr'), function (tr) {
      tr.classList.toggle('is-current', +tr.getAttribute('data-n') === line);
    });
    if (st.linesMode && window.innerWidth < 760) {
      var y = box.getBoundingClientRect().top + window.scrollY - 120;
      if (window.scrollY > y + 200) window.scrollTo(0, y);
    }
    OZ.save();
  }

  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-col-toggle');
      var i = st.cols.indexOf(id);
      if (i >= 0) st.cols.splice(i, 1); else st.cols.push(id);
      apply();
    });
  });

  if (linesToggle) {
    linesToggle.addEventListener('click', function () {
      st.linesMode = !st.linesMode;
      apply();
    });
  }

  if (linesBox) {
    linesBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-line-step]');
      if (!b) return;
      line = Math.min(total, Math.max(1, line + (+b.getAttribute('data-line-step'))));
      apply();
    });
  }

  apply();
})();
