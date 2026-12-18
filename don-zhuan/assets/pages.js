(function () {
  'use strict';
  const B = window.Byron; const D = B.DATA;
  const main = document.getElementById('main-content'); const page = document.body.dataset.page;

  if (page === 'characters') {
    function group(c) {
      if (['Севилья','Путешествие','Остров'].includes(c.type)) return 'early';
      if (['Невольники','Сераль'].includes(c.type)) return 'seraglio';
      if (c.type === 'История') return 'history';
      if (c.type === 'Английский свет') return 'england';
      return 'other';
    }
    main.innerHTML = `<div class="inner-main"><header class="inner-hero"><div class="narrow-container"><span class="eyebrow">Указатель издания</span><h1>Люди и<br>их маски</h1><p>Двадцать фигур — от исторических современников до женщин Норманского аббатства. Найдите персонажа по имени, месту или сюжетной функции и перейдите к нужной песни.</p></div></header>
      <section class="inner-content"><div class="container"><div class="character-controls"><div class="search-input-wrap">${B.icons.search}<input class="text-input" id="character-search" type="search" placeholder="Например, Аидея, сераль или опекун…" aria-label="Поиск персонажа"></div><div style="display:flex;gap:6px;flex-wrap:wrap">${[['all','Все'],['early','Испания и остров'],['seraglio','Сераль'],['history','История'],['england','Англия']].map(([id,label],i) => `<button class="filter-btn${i===0?' is-active':''}" data-char-group="${id}" aria-pressed="${i===0}">${label}</button>`).join('')}</div></div>
      <p class="search-hint" id="character-count" aria-live="polite">Показано: 20</p><div class="character-list" id="character-list">${D.characters.map((c,i) => `<article class="character-full" id="char-${i}" data-group="${group(c)}" data-search="${B.escapeHTML((c.name+' '+c.type+' '+c.place+' '+c.text).toLocaleLowerCase('ru-RU'))}"><span class="char-index">${String(i+1).padStart(2,'0')}</span><h2>${B.escapeHTML(c.name)}</h2><span class="char-type">${B.escapeHTML(c.type)} · ${B.escapeHTML(c.place)}</span><p>${B.escapeHTML(c.text)}</p><div class="char-links">${c.links.map(id => { const canto = B.getCanto(id); return `<a href="${B.cantoUrl(id)}">${canto.roman} · ${B.escapeHTML(canto.shortTitle)}</a>`; }).join('')}</div></article>`).join('')}</div>
      <div class="empty-state" id="character-empty" hidden><h2>Никого с таким описанием</h2><p>Сотрите часть запроса или выберите «Все».</p></div></div></section></div>`;
    let activeGroup = 'all'; const input = document.getElementById('character-search');
    function filter() {
      const q = input.value.trim().toLocaleLowerCase('ru-RU').replace(/ё/g,'е'); let count = 0;
      document.querySelectorAll('.character-full').forEach(card => {
        const matchesText = !q || card.dataset.search.replace(/ё/g,'е').includes(q); const matchesGroup = activeGroup === 'all' || card.dataset.group === activeGroup;
        const show = matchesText && matchesGroup; card.classList.toggle('is-hidden', !show); if (show) count++;
      });
      document.getElementById('character-count').textContent = 'Показано: ' + count;
      document.getElementById('character-empty').hidden = count > 0;
    }
    input.addEventListener('input', filter);
    document.querySelectorAll('[data-char-group]').forEach(btn => btn.addEventListener('click', () => { activeGroup = btn.dataset.charGroup; document.querySelectorAll('[data-char-group]').forEach(b => { const active = b===btn; b.classList.toggle('is-active',active); b.setAttribute('aria-pressed',String(active)); }); filter(); }));
  }

  if (page === 'about') {
    const toggle = document.getElementById('rhyme-toggle');
    const lab = document.getElementById('rhyme-lab');
    if (toggle && lab) toggle.addEventListener('click', () => {
      const shown = lab.classList.toggle('show-rhymes');
      toggle.setAttribute('aria-pressed', String(shown));
      toggle.textContent = shown ? 'Скрыть схему рифм' : 'Показать схему рифм';
    });
  }

  if (page === 'bookmarks') {
    main.innerHTML = `<div class="inner-main"><header class="inner-hero"><div class="narrow-container"><span class="eyebrow">Личная коллекция · только на этом устройстве</span><h1>Мои<br>закладки</h1><p>Сохранённые страницы и октавы. Закладка страницы возвращает к позиции прокрутки, закладка октавы — непосредственно к тексту.</p></div></header><section class="inner-content"><div class="narrow-container"><div id="bookmark-summary"></div><div id="bookmark-list"></div></div></section></div>`;
    function hrefFor(mark) {
      if (mark.id.startsWith('stanza-')) return mark.page + '#octava';
      if (mark.scroll > 0) return mark.page + '?at=' + mark.scroll;
      return mark.page;
    }
    function render() {
      const marks = B.getBookmarks(); const summary = document.getElementById('bookmark-summary'); const list = document.getElementById('bookmark-list');
      summary.innerHTML = marks.length ? `<div class="section-head" style="margin-bottom:35px"><p style="max-width:none">Сохранено: <strong>${marks.length}</strong>. Данные не покидают браузер; экспорт создаёт обычный JSON-файл.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-small btn-outline" id="export-bookmarks">Экспорт JSON</button><button class="btn btn-small btn-outline danger-btn" id="clear-bookmarks">Очистить всё</button></div></div>` : '';
      list.className = marks.length ? 'bookmark-list' : '';
      list.innerHTML = marks.length ? marks.map(mark => `<article class="bookmark-item"><span class="bookmark-num">${B.escapeHTML(mark.roman)}</span><div><h2>${B.escapeHTML(mark.title)}</h2><p>${B.escapeHTML(mark.excerpt || 'Сохранённая позиция на странице чтения.')}</p><small>${B.formatDate(mark.date)}${mark.scroll ? ' · позиция ' + mark.scroll + ' px' : ''}</small></div><div class="bookmark-actions"><a class="tool-btn" href="${hrefFor(mark)}" aria-label="Открыть закладку">${B.icons.arrow}</a><button class="tool-btn danger-btn" data-remove-bookmark="${B.escapeHTML(mark.id)}" aria-label="Удалить закладку">${B.icons.trash}</button></div></article>`).join('') : `<div class="empty-state"><h2>Здесь пока тихо</h2><p>На любой песни нажмите «Сохранить место» или значок закладки рядом с октавой.</p><a class="btn" href="pesn-1.html">Открыть первую песнь ${B.icons.arrow}</a></div>`;
      const exportBtn = document.getElementById('export-bookmarks'); if (exportBtn) exportBtn.addEventListener('click', exportBookmarks);
      const clearBtn = document.getElementById('clear-bookmarks'); if (clearBtn) clearBtn.addEventListener('click', function () {
        if (this.dataset.confirm !== 'true') { this.dataset.confirm = 'true'; this.textContent = 'Нажмите ещё раз для очистки'; setTimeout(() => { if (this.isConnected) { this.dataset.confirm = 'false'; this.textContent = 'Очистить всё'; } }, 4500); return; }
        B.writeStore(B.KEYS.bookmarks, []); B.updateBookmarkUI(); B.toast('Все закладки удалены');
      });
      list.querySelectorAll('[data-remove-bookmark]').forEach(btn => btn.addEventListener('click', () => { const marksNow = B.getBookmarks().filter(m => m.id !== btn.dataset.removeBookmark); B.writeStore(B.KEYS.bookmarks, marksNow); B.updateBookmarkUI(); B.toast('Закладка удалена'); }));
    }
    function exportBookmarks() {
      const marks = B.getBookmarks(); if (!marks.length) return;
      const payload = { book: 'Джордж Гордон Байрон — Дон Жуан', exportedAt: new Date().toISOString(), bookmarks: marks };
      const blob = new Blob([JSON.stringify(payload,null,2)], {type:'application/json;charset=utf-8'}); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'byron-don-juan-bookmarks.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000); B.toast('Файл закладок подготовлен');
    }
    render(); document.addEventListener('byron:bookmarks', render);
  }
})();
