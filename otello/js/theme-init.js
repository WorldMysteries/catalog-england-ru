/* Применяет сохранённые настройки чтения до отрисовки страницы, чтобы не было «мигания». */
(function () {
  var h = document.documentElement;
  try {
    var p = JSON.parse(localStorage.getItem('otello:prefs') || '{}') || {};
    var theme = p.theme;
    if (!theme) {
      theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    h.setAttribute('data-theme', theme);
    if (p.font && p.font !== 'serif') h.setAttribute('data-font', p.font);
    if (p.lh && p.lh !== 'normal') h.setAttribute('data-lh', p.lh);
    if (p.measure && p.measure !== 'm') h.setAttribute('data-measure', p.measure);
    if (p.dirs === false) h.setAttribute('data-dirs', 'off');
    if (p.fs) h.style.setProperty('--fs', p.fs + 'px');
  } catch (e) {
    h.setAttribute('data-theme', 'light');
  }
})();
