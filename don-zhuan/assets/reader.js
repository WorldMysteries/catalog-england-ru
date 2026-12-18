(function () {
  'use strict';
  const B = window.Byron;
  const c = B.getCanto(document.body.dataset.canto);
  const main = document.getElementById('main-content');
  if (!c || !main) { if (main) main.innerHTML = '<div class="empty-state"><h1>Страница не найдена</h1><a class="text-link" href="index.html">Вернуться к оглавлению</a></div>'; return; }
  const index = B.DATA.cantos.indexOf(c);
  const prev = B.DATA.cantos[index - 1]; const next = B.DATA.cantos[index + 1];
  document.title = c.number + '. ' + c.title + ' — Байрон, Дон Жуан';
  const desc = document.querySelector('meta[name="description"]'); if (desc) desc.content = c.dek;
  const excerpt = c.dek.replace(/\s+/g,' ').trim();
  const stanzaExcerpt = c.stanza.original.join(' ').slice(0, 220);

  function toolMarkup(mobile) {
    if (mobile) return `<div class="mobile-reading-bar" role="toolbar" aria-label="Настройки чтения">
      <button class="tool-btn" data-action="font-dec" aria-label="Уменьшить текст">${B.icons.minus}</button><button class="tool-btn" data-action="font-inc" aria-label="Увеличить текст">A${B.icons.plus}</button>
      <button class="tool-btn" data-action="cycle-leading" aria-label="Изменить межстрочный интервал">${B.icons.lines}</button>
      <button class="tool-btn" data-action="cycle-theme" aria-label="Сменить тему">${B.icons.sun}</button>
      <button class="tool-btn" data-bookmark-id="page-${c.id}" data-page-mark="true" data-excerpt="${B.escapeHTML(excerpt)}" aria-label="Сохранить место">${B.icons.bookmark}</button>
      <button class="tool-btn" data-action="open-menu" aria-label="Оглавление">${B.icons.menu}</button></div>`;
    return `<aside class="reader-tools" aria-label="Настройки и состояние чтения">
      <div class="tool-group"><div class="tool-label"><span>Прогресс страницы</span></div><div class="read-percent">0%</div></div>
      <div class="tool-group"><div class="tool-label"><span>Кегль</span><span class="font-size-value">20 px</span></div><div class="tool-row"><button class="tool-btn" data-action="font-dec" aria-label="Уменьшить текст">A−</button><button class="tool-btn" data-action="font-inc" aria-label="Увеличить текст">A+</button></div></div>
      <div class="tool-group"><div class="tool-label"><span>Интервал</span><span class="leading-value">1,75</span></div><button class="tool-btn wide" data-action="cycle-leading">${B.icons.lines} Изменить</button><div class="tool-label" style="margin-top:20px"><span>Ширина</span><span class="measure-value">средняя</span></div><button class="tool-btn wide" data-action="cycle-measure">${B.icons.width} Изменить</button></div>
      <div class="tool-group"><div class="tool-label"><span>Бумага</span></div><div class="tool-row"><button class="tool-btn" data-theme-choice="light" aria-label="Светлая тема"><i class="theme-dot"></i></button><button class="tool-btn" data-theme-choice="sepia" aria-label="Сепия"><i class="theme-dot sepia"></i></button><button class="tool-btn" data-theme-choice="dark" aria-label="Тёмная тема"><i class="theme-dot dark"></i></button></div></div>
      <div class="tool-group"><button class="tool-btn wide" data-bookmark-id="page-${c.id}" data-page-mark="true" data-excerpt="${B.escapeHTML(excerpt)}" aria-pressed="false">${B.icons.bookmark}<span data-save-label>Сохранить место</span></button><button class="tool-btn wide" data-action="copy-link">${B.icons.link} Скопировать ссылку</button><button class="tool-btn wide" data-action="print">${B.icons.print} Печать страницы</button></div>
      <button class="tool-btn wide" data-action="scroll-top">${B.icons.top} Наверх</button>
    </aside>`;
  }

  main.innerHTML = `<div class="reader-main">
    <header class="reader-hero" data-roman="${c.roman}"><div class="reader-hero-inner">
      <nav class="breadcrumbs" aria-label="Хлебные крошки"><a href="index.html">Дон Жуан</a><span>·</span><a href="index.html#contents">Оглавление</a><span>·</span><span>${B.escapeHTML(c.number)}</span></nav>
      <span class="eyebrow">${B.escapeHTML(c.place)} · ${B.escapeHTML(c.years)}</span><h1>${B.escapeHTML(c.title)}</h1><p class="reader-dek">${B.escapeHTML(c.dek)}</p>
      <div class="reader-meta"><span>${B.escapeHTML(c.number)}</span><span>${c.stanzas} октав в оригинале</span><span>${c.minutes} мин путеводителя</span></div>
    </div></header>
    <div class="reader-layout">
      <aside class="chapter-rail" aria-label="Песни поэмы"><span class="rail-title">Оглавление</span>${B.DATA.cantos.map(item => `<a class="rail-link${item.id === c.id ? ' is-current' : ''}" data-read-canto="${item.id}" href="${B.cantoUrl(item.id)}"${item.id === c.id ? ' aria-current="page"' : ''}><span>${item.roman}</span><span>${B.escapeHTML(item.shortTitle)}</span></a>`).join('')}</aside>
      <article class="reader-content">
        <section aria-labelledby="plot-heading"><div class="reader-section-label">01 · Ход песни</div><h2 id="plot-heading">Что происходит</h2>
          ${c.episodes.map((e,i) => `<section class="episode" id="episode-${i+1}"><span class="episode-num">${String(i+1).padStart(2,'0')}</span><div><h3>${B.escapeHTML(e.title)}</h3><p>${B.escapeHTML(e.text)}</p></div></section>`).join('')}
        </section>
        <section aria-labelledby="stanza-heading"><div class="reader-section-label">02 · Текст и голос</div><h2 id="stanza-heading">${c.stanza.original.length === 8 ? 'Ключевая октава' : 'Ключевой фрагмент'}</h2>
          <div class="stanza-block" id="octava"><div class="stanza-top"><span>${c.stanza.original.length === 8 ? 'Октава' : 'Фрагмент'} ${B.escapeHTML(c.stanza.number)} · английский оригинал</span><button class="stanza-bookmark" data-bookmark-id="stanza-${c.id}" data-title="${B.escapeHTML(c.number + '. Октава ' + c.stanza.number)}" data-excerpt="${B.escapeHTML(stanzaExcerpt)}" aria-label="Сохранить октаву в закладки" aria-pressed="false">${B.icons.bookmark}</button></div>
            <p class="stanza-lines" lang="en">${c.stanza.original.map(line => `<span>${B.escapeHTML(line)}</span>`).join('')}</p>
            <button class="translation-toggle" data-action="translation" aria-expanded="true">Скрыть смысловой перевод</button><div class="translation is-open"><div><p><small>Русский смысловой перевод редакции · не стихотворный</small>${B.escapeHTML(c.stanza.translation)}</p></div></div>
          </div>
          <div class="note-box"><strong>Редакционная заметка</strong><p>${B.escapeHTML(c.note)}</p></div>
          <div class="motifs" aria-label="Мотивы песни">${c.motifs.map(m => `<span class="motif">${B.escapeHTML(m)}</span>`).join('')}</div>
        </section>
        <section aria-labelledby="people-heading"><div class="reader-section-label">03 · Действующие лица</div><h2 id="people-heading">Кого держать в поле зрения</h2><div class="page-characters">${c.characters.map(name => { const idx = B.characterIndex(name); return idx >= 0 ? `<a href="personazhi.html#char-${idx}">${B.escapeHTML(name)} ↗</a>` : `<span>${B.escapeHTML(name)}</span>`; }).join('')}</div>
          <div class="reader-complete"><p>Отметка сохранится на этом устройстве и появится в общем оглавлении.</p><button class="btn btn-small btn-outline" data-read-canto="${c.id}" aria-pressed="false">${B.icons.check}<span data-read-label>Отметить прочитанной</span></button></div>
        </section>
      </article>
      ${toolMarkup(false)}
    </div>
    <nav class="chapter-navigation" aria-label="Соседние страницы">
      ${prev ? `<a class="chapter-nav-link" href="${B.cantoUrl(prev.id)}" rel="prev"><small>← Предыдущая · ${B.escapeHTML(prev.number)}</small><strong>${B.escapeHTML(prev.title)}</strong></a>` : `<a class="chapter-nav-link is-empty"><small>Начало издания</small><strong>Посвящение прочитано первым</strong></a>`}
      ${next ? `<a class="chapter-nav-link" href="${B.cantoUrl(next.id)}" rel="next"><small>Следующая · ${B.escapeHTML(next.number)} →</small><strong>${B.escapeHTML(next.title)}</strong></a>` : `<a class="chapter-nav-link" href="index.html#contents"><small>Конец рукописи · к оглавлению →</small><strong>Выбрать другую песнь</strong></a>`}
    </nav>${toolMarkup(true)}
  </div>`;

  B.updateBookmarkUI(); B.updateReadUI(); B.applySettings(); B.onScroll();
  const requestedPosition = Number(new URLSearchParams(location.search).get('at'));
  if (Number.isFinite(requestedPosition) && requestedPosition > 0) {
    setTimeout(() => {
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      scrollTo({ top: Math.min(requestedPosition, max), behavior: B.reducedMotion ? 'auto' : 'smooth' });
      B.toast('Открыта позиция из закладки');
    }, 250);
  }
  document.addEventListener('keydown', event => {
    if (!event.altKey || ['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return;
    if (event.altKey && event.key === 'ArrowLeft' && prev) { event.preventDefault(); location.href = B.cantoUrl(prev.id); }
    if (event.altKey && event.key === 'ArrowRight' && next) { event.preventDefault(); location.href = B.cantoUrl(next.id); }
  });
})();
