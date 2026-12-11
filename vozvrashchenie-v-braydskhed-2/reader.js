(function(){
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeBtn');
  var minusBtn = document.getElementById('minusBtn');
  var plusBtn = document.getElementById('plusBtn');
  var sizeDisplay = document.getElementById('sizeDisplay');
  var bookmarkBtn = document.getElementById('bookmarkBtn');
  var progress = document.getElementById('progress');

  var savedTheme = localStorage.getItem('reader-theme') || 'light';
  root.setAttribute('data-theme', savedTheme);
  if(themeBtn) themeBtn.textContent = savedTheme === 'dark' ? '\u2600' : '\u263C';

  if(themeBtn) themeBtn.addEventListener('click', function(){
    var cur = root.getAttribute('data-theme');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('reader-theme', next);
    if(themeBtn) themeBtn.textContent = next === 'dark' ? '\u2600' : '\u263C';
  });

  var size = parseFloat(localStorage.getItem('reader-font') || '18', 10);
  if(isNaN(size)) size = 18;
  root.style.setProperty('--font-size', size + 'px');
  if(sizeDisplay) sizeDisplay.textContent = size + 'px';

  function applySize(){
    root.style.setProperty('--font-size', size + 'px');
    if(sizeDisplay) sizeDisplay.textContent = size + 'px';
    localStorage.setItem('reader-font', String(size));
  }
  if(plusBtn) plusBtn.addEventListener('click', function(){ size = Math.min(size + 2, 32); applySize(); });
  if(minusBtn) minusBtn.addEventListener('click', function(){ size = Math.max(size - 2, 14); applySize(); });

  var path = location.pathname.split('/').pop();
  function updateBookmark(){
    var bm = JSON.parse(localStorage.getItem('reader-bookmarks') || '{}');
    if(bookmarkBtn){
      if(bm[path]) bookmarkBtn.classList.add('filled'); else bookmarkBtn.classList.remove('filled');
    }
  }
  if(bookmarkBtn){
    bookmarkBtn.addEventListener('click', function(){
      var bm = JSON.parse(localStorage.getItem('reader-bookmarks') || '{}');
      if(bm[path]){ delete bm[path]; } else { bm[path] = true; }
      localStorage.setItem('reader-bookmarks', JSON.stringify(bm));
      updateBookmark();
    });
  }
  updateBookmark();

  if(progress){
    window.addEventListener('scroll', function(){
      var st = window.pageYOffset || document.documentElement.scrollTop;
      var sh = document.documentElement.scrollHeight - window.innerHeight;
      var pct = sh > 0 ? (st / sh) * 100 : 0;
      progress.style.width = Math.min(Math.max(pct, 0), 100) + '%';
    });
  }

  var links = document.querySelectorAll('a');
  links.forEach(function(a){
    if(a.getAttribute('href') === path){ a.style.color = 'var(--accent)'; a.style.fontWeight = '700'; }
  });
})();