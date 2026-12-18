(function () {
  var root = document.documentElement;
  var savedTheme = localStorage.getItem('lear-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  var savedSize = parseInt(localStorage.getItem('lear-size'), 10);
  if (savedSize) root.style.setProperty('--font-size', savedSize + 'px');

  function currentSize() {
    return parseInt(getComputedStyle(root).getPropertyValue('--font-size'), 10) || 19;
  }

  var btnTheme = document.getElementById('theme');
  if (btnTheme) {
    btnTheme.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('lear-theme', next);
    });
  }

  var bigger = document.getElementById('bigger');
  var smaller = document.getElementById('smaller');
  function setSize(px) {
    px = Math.min(26, Math.max(14, px));
    root.style.setProperty('--font-size', px + 'px');
    localStorage.setItem('lear-size', px);
  }
  if (bigger) bigger.addEventListener('click', function () { setSize(currentSize() + 2); });
  if (smaller) smaller.addEventListener('click', function () { setSize(currentSize() - 2); });

  var bar = document.getElementById('progress');
  function updateProgress() {
    if (!bar) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = p + '%';
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Запоминаем позицию чтения для каждой страницы
  var key = 'lear-pos:' + location.pathname;
  var saved = parseInt(localStorage.getItem(key), 10);
  if (saved > 0) {
    window.scrollTo(0, saved);
  }
  var t;
  window.addEventListener('scroll', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      localStorage.setItem(key, String(window.scrollY));
    }, 200);
  }, { passive: true });

  // Клавиши ← → для перехода между актами
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea/i.test(e.target.tagName)) return;
    var sel = e.key === 'ArrowRight' ? 'a.next' : e.key === 'ArrowLeft' ? 'a.prev' : null;
    if (!sel) return;
    var a = document.querySelector(sel);
    if (a) location.href = a.getAttribute('href');
  });
})();
