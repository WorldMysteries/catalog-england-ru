/* ============================================================
   Сквозь зеркало — общий код (чистый JS, без зависимостей)
   ============================================================ */
(function () {
  const KEY = 'zaz.theme';
  const stored = localStorage.getItem(KEY);
  const theme = stored === 'yav' ? 'yav' : 'zaz';
  document.documentElement.setAttribute('data-theme', theme);

  const ZG = (window.ZG = window.ZG || {});

  /* --- тема: Явь ↔ Зазеркалье (инверсия мира) --- */
  ZG.theme = () => document.documentElement.getAttribute('data-theme');
  ZG.setTheme = (t) => {
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(KEY, t);
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      b.querySelector('span') && (b.querySelector('span').textContent = t === 'zaz' ? 'Зазеркалье' : 'Явь');
    });
    window.dispatchEvent(new CustomEvent('zg:theme', { detail: t }));
  };
  ZG.toggleTheme = () => ZG.setTheme(ZG.theme() === 'zaz' ? 'yav' : 'zaz');

  /* --- появление при прокрутке --- */
  ZG.reveals = () => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    document.querySelectorAll('[data-reveal]').forEach((el, i) => {
      if (!el.style.transitionDelay) el.style.transitionDelay = Math.min(i % 6, 5) * 70 + 'ms';
      io.observe(el);
    });
  };

  /* --- стеклянный блик, следующий за курсором --- */
  ZG.sheen = () => {
    let raf = 0;
    window.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        document.documentElement.style.setProperty('--px', (e.clientX / innerWidth) * 100 + '%');
        document.documentElement.style.setProperty('--py', (e.clientY / innerHeight) * 100 + '%');
      });
    }, { passive: true });
  };

  /* --- полоса прогресса чтения --- */
  ZG.progress = (bar) => {
    if (!bar) return;
    const fill = bar.querySelector('i');
    const upd = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      fill.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
    return upd;
  };

  /* --- зеркальное переставление букв при наведении --- */
  const GLYPHS = '∀⇋ЯЗЕРКАЛО scmwoz#∆⌐¬';
  ZG.scrambleOnHover = () => {
    document.querySelectorAll('[data-scramble]').forEach((el) => {
      const original = el.textContent;
      let timer = null;
      const run = () => {
        clearInterval(timer);
        let frame = 0;
        timer = setInterval(() => {
          el.textContent = original.split('').map((ch, i) => {
            if (ch === ' ') return ' ';
            if (i < frame / 2) return ch;
            return GLYPHS[(Math.random() * GLYPHS.length) | 0];
          }).join('');
          if (frame / 2 > original.length) { clearInterval(timer); el.textContent = original; }
          frame++;
        }, 28);
      };
      el.addEventListener('mouseenter', run);
      el.addEventListener('focus', run);
    });
  };

  /* --- счётчики, «живые» элементы --- */
  ZG.countUp = () => {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const to = +el.dataset.count;
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        const step = Math.max(1, Math.round(to / 34));
        const t = setInterval(() => { n += step; if (n >= to) { n = to; clearInterval(t); } el.textContent = n; }, 34);
      }), { threshold: .5 });
      io.observe(el);
    });
  };

  /* --- фон + шапка --- */
  ZG.mountChrome = (active) => {
    const bg = document.createElement('div');
    bg.innerHTML =
      '<div class="bg-layer bg-glow"></div><div class="bg-layer bg-checker"></div>' +
      '<div class="bg-layer bg-sheen"></div><div class="bg-layer bg-grain"></div>';
    bg.className = 'bg-stack';
    bg.setAttribute('aria-hidden', 'true');
    document.body.prepend(bg);

    document.querySelectorAll('[data-theme-toggle]').forEach((b) =>
      b.addEventListener('click', ZG.toggleTheme));

    document.querySelectorAll('.nav a').forEach((a) => {
      if (active && a.dataset.page === active) a.classList.add('on');
    });

    const burger = document.querySelector('.burger');
    if (burger) burger.addEventListener('click', () => document.querySelector('.nav').classList.toggle('open'));

    document.querySelectorAll('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));
    ZG.setTheme(ZG.theme());
  };

  ZG.copy = (txt, done) => {
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); done && done();
  };

  document.addEventListener('DOMContentLoaded', () => {
    ZG.reveals();
    ZG.sheen();
    ZG.scrambleOnHover();
    ZG.countUp();
  });
})();
