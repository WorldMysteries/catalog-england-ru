(function () {
  var root = document.documentElement;
  var body = document.body;

  // Размер шрифта (сохраняется в localStorage)
  var size = parseInt(localStorage.getItem('wells-fs'), 10) || 19;
  function applySize() {
    size = Math.min(26, Math.max(14, size));
    root.style.setProperty('--fs', size + 'px');
    localStorage.setItem('wells-fs', size);
  }
  applySize();

  // Тема
  if (localStorage.getItem('wells-theme') === 'dark') body.classList.add('dark');

  document.querySelectorAll('[data-font]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      size += parseInt(btn.getAttribute('data-font'), 10);
      applySize();
    });
  });

  var themeBtn = document.getElementById('theme');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      body.classList.toggle('dark');
      localStorage.setItem('wells-theme', body.classList.contains('dark') ? 'dark' : 'light');
    });
  }

  // Полоса прогресса чтения
  var bar = document.getElementById('bar');
  if (bar) {
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // Навигация стрелками клавиатуры
  document.addEventListener('keydown', function (e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    var sel = e.key === 'ArrowRight' ? '[data-next]' : e.key === 'ArrowLeft' ? '[data-prev]' : null;
    if (!sel) return;
    var a = document.querySelector(sel);
    if (a) window.location.href = a.getAttribute('href');
  });
})();
