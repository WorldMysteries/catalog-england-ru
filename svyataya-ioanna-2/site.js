(function () {
  'use strict';

  // --- Settings keys
  const FS_KEY = 'sj-font-size';
  const NIGHT_KEY = 'sj-night-mode';

  // --- Apply saved settings early (called at bottom of body)
  function applySettings() {
    const body = document.body;
    const fs = localStorage.getItem(FS_KEY);
    if (fs) body.classList.add('fs-' + fs);
    if (localStorage.getItem(NIGHT_KEY) === '1') body.classList.add('night');
  }

  // --- Setup controls
  function setupControls() {
    const body = document.body;

    // Font size buttons
    const fsBtns = document.querySelectorAll('[data-fs]');
    const setFs = function (size) {
      body.classList.remove('fs-small', 'fs-large', 'fs-xlarge');
      if (size) body.classList.add('fs-' + size);
      localStorage.setItem(FS_KEY, size || '');
      fsBtns.forEach(b => b.classList.toggle('active', b.dataset.fs === (size || '')));
    };
    fsBtns.forEach(btn => {
      btn.addEventListener('click', () => setFs(btn.dataset.fs));
      if (btn.dataset.fs === (localStorage.getItem(FS_KEY) || '')) btn.classList.add('active');
    });

    // Night mode
    const nightBtn = document.getElementById('toggle-night');
    if (nightBtn) {
      if (body.classList.contains('night')) nightBtn.classList.add('active');
      nightBtn.addEventListener('click', () => {
        body.classList.toggle('night');
        const on = body.classList.contains('night');
        localStorage.setItem(NIGHT_KEY, on ? '1' : '0');
        nightBtn.classList.toggle('active', on);
        nightBtn.textContent = on ? '☀' : '☾';
        nightBtn.title = on ? 'Дневной режим' : 'Ночной режим';
      });
      nightBtn.textContent = body.classList.contains('night') ? '☀' : '☾';
      nightBtn.title = body.classList.contains('night') ? 'Дневной режим' : 'Ночной режим';
    }
  }

  // --- Reading progress bar
  function setupProgressBar() {
    const bar = document.getElementById('reading-progress');
    if (!bar) return;
    const update = () => {
      const h = document.documentElement;
      const scrollTop = h.scrollTop || document.body.scrollTop;
      const height = h.scrollHeight - h.clientHeight;
      const pct = height > 0 ? (scrollTop / height) * 100 : 0;
      bar.style.width = pct + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // --- Sidebar toggle (mobile)
  function setupSidebar() {
    const toggle = document.querySelector('.sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    const backdrop = document.querySelector('.sidebar-backdrop');
    if (!toggle || !sidebar) return;

    const close = function () {
      sidebar.classList.remove('open');
      if (backdrop) backdrop.classList.remove('open');
    };
    toggle.addEventListener('click', () => {
      const open = sidebar.classList.toggle('open');
      if (backdrop) backdrop.classList.toggle('open', open);
    });
    if (backdrop) backdrop.addEventListener('click', close);
    sidebar.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      if (window.innerWidth < 900) close();
    }));
  }

  // --- Highlight current chapter in TOC
  function highlightCurrent() {
    const currentFile = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.toc-list a').forEach(a => {
      const href = (a.getAttribute('href') || '').split('/').pop().toLowerCase();
      if (href === currentFile) a.classList.add('current');
    });
  }

  // --- Save reading position (per chapter)
  function setupBookmark() {
    const key = 'sj-pos-' + (location.pathname.split('/').pop() || 'index.html');
    const bar = document.getElementById('reading-progress');
    const rest = () => {
      const saved = parseFloat(localStorage.getItem(key) || '0');
      if (saved > 200) {
        const toast = document.createElement('div');
        toast.textContent = 'Перейти к месту, где вы остановились?';
        Object.assign(toast.style, {
          position: 'fixed', bottom: '20px', right: '20px',
          background: 'var(--accent)', color: 'white', padding: '12px 18px',
          borderRadius: '6px', cursor: 'pointer', zIndex: '200',
          font: '14px Helvetica, Arial, sans-serif', maxWidth: '280px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
        });
        let done = false;
        const go = () => {
          if (done) return; done = true;
          window.scrollTo(0, saved);
          toast.remove();
        };
        const dismiss = () => { if (done) return; done = true; toast.remove(); };
        toast.addEventListener('click', go);
        setTimeout(dismiss, 8000);
        document.body.appendChild(toast);
      }
    };
    if (bar && document.readyState === 'complete') setTimeout(rest, 600);
    else window.addEventListener('load', () => setTimeout(rest, 600));

    let t;
    window.addEventListener('scroll', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        localStorage.setItem(key, window.scrollY);
      }, 300);
    }, { passive: true });
  }

  // --- Init everything
  document.addEventListener('DOMContentLoaded', () => {
    applySettings();
    setupControls();
    setupProgressBar();
    setupSidebar();
    highlightCurrent();
    if (!location.pathname.endsWith('index.html') && location.pathname !== '/') setupBookmark();
  });
})();
