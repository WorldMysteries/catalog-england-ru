(function () {
  'use strict';
  const B = window.Byron;
  const D = B.DATA;
  const main = document.getElementById('main-content');
  const recent = B.readStore(B.KEYS.recent, null);
  const featured = ['Дон Хуан', 'Аидея', 'Лейла', 'Леди Аделина', 'Аврора Раби', 'Герцогиня Фиц-Фулк'];
  const regionNames = { all: 'Все страницы', spain: 'Испания и море', aegean: 'Остров Аидеи', ottoman: 'Константинополь', war: 'Измаил', russia: 'Россия и дорога', england: 'Англия', prologue: 'Посвящение' };

  main.innerHTML = `
    <section class="home-hero" aria-labelledby="home-title">
      <div class="hero-inner">
        <div class="hero-copy">
          <div class="eyebrow hero-kicker">Джордж Гордон Байрон · 1819—1824</div>
          <h1 class="hero-title" id="home-title"><span class="title-line"><span>Дон</span></span><span class="title-line"><span>Жуан</span></span></h1>
          <div class="hero-subrow"><span class="hero-author">Эпопея без последней точки</span><span class="hero-years">16 песен<br>+ 14 октав</span></div>
          <p class="hero-description">От севильского дома до призрака в английском аббатстве — подробный путеводитель по самой дерзкой, смешной и печальной поэме романтизма.</p>
          <div class="hero-actions"><a class="btn" href="${recent ? recent.page : 'posvyashchenie.html'}">${recent ? 'Продолжить · ' + B.escapeHTML(recent.roman) : 'Начать чтение'} ${B.icons.arrow}</a><a class="text-link" href="#contents">Выбрать песнь <span class="arrow">↓</span></a></div>
        </div>
        <div class="hero-media-wrap"><div class="hero-media"><img src="assets/byron-hero.jpg" alt="Романтический портрет поэта на фоне моря и парусника — иллюстрация издания" width="720" height="1280"></div><div class="hero-index"><span><strong>16+I</strong>песен<br>в путеводителе</span></div><span class="hero-caption">Иллюстрация издания · 2026</span></div>
      </div>
      <span class="hero-vertical">Don Juan · a satiric epic</span><a class="hero-scroll" href="#introduction"><i></i> Листайте</a>
    </section>

    <section class="intro-section" id="introduction"><div class="container">
      <div class="intro-grid reveal"><blockquote class="intro-quote">«Я хочу героя: редкая потребность, когда каждый месяц является новый».<br><em>— первая октава</em></blockquote>
        <div class="intro-copy"><p class="lead">Это не жизнеописание закоренелого соблазнителя, а история юноши, которого мир постоянно застаёт врасплох.</p><p>Байрон соединяет путешествие с политическим памфлетом, любовный роман с разговором о деньгах, а античную эпопею — с интонацией остроумного собеседника. Герой движется по карте Европы; рассказчик — куда хочет.</p><p>Наше издание разбивает незавершённую поэму на отдельные страницы: сюжет без пропусков внутри каждой песни, ключевая октава в оригинале, смысловой перевод, мотивы и точные указания, где кончается текст и начинается интерпретация.</p><a class="text-link" href="putevoditel.html">Как устроен путеводитель <span class="arrow">→</span></a></div>
      </div>
      <div class="facts reveal-stagger"><div class="fact"><strong>1819</strong><span>Первые две песни</span></div><div class="fact"><strong>16 + I</strong><span>Завершённые и последняя</span></div><div class="fact"><strong>1 977</strong><span>Октавы в корпусе песен</span></div><div class="fact"><strong>ABABABCC</strong><span>Схема ottava rima</span></div></div>
    </div></section>

    <section class="contents-section" id="contents"><div class="container">
      <div class="section-head reveal"><div><span class="eyebrow">Маршрут чтения</span><h2 class="section-title">Восемнадцать<br><em>самостоятельных страниц</em></h2></div><p>Читайте подряд или открывайте отдельные части. Синопсисы следуют сюжету, а оригинальные октавы можно раскрыть рядом с русским смысловым переводом.</p></div>
      <div class="toc-filter" role="group" aria-label="Фильтр оглавления">${['all','spain','aegean','ottoman','war','russia','england'].map(r => `<button class="filter-btn${r === 'all' ? ' is-active' : ''}" data-region="${r}" aria-pressed="${r === 'all'}">${regionNames[r]}</button>`).join('')}</div>
      <div class="toc-list reveal" aria-live="polite">${D.cantos.map(c => `<a class="toc-row" data-region-row="${c.region}" data-read-canto="${c.id}" href="${B.cantoUrl(c.id)}"><span class="toc-num">${c.roman}</span><span class="toc-title"><small>${B.escapeHTML(c.number)} · ${c.minutes} мин</small>${B.escapeHTML(c.title)}<span class="read-dot" hidden>прочитано</span></span><p class="toc-dek">${B.escapeHTML(c.dek)}</p><span class="toc-place">${B.escapeHTML(c.place)}<br>${c.stanzas} октав в оригинале</span><span class="toc-arrow">→</span></a>`).join('')}</div>
    </div></section>

    <section class="journey-section" aria-label="География странствия"><div class="journey-sticky">
      <div class="journey-top"><div><span class="eyebrow">География как сюжет</span><h2 class="section-title">Весь мир —<br>смена декораций</h2></div><div class="journey-counter"><span id="journey-current">01</span> / 08<small id="journey-place">Севилья</small></div></div>
      <div class="route-world">
        <svg class="route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="route-base" pathLength="1" d="M19 62 C27 55 28 52 35 52 S48 65 54 67 S66 49 70 43 S77 30 76 25 S66 14 61 13 S43 19 32 22 S20 28 16 34"></path><path id="route-drawn" pathLength="1" d="M19 62 C27 55 28 52 35 52 S48 65 54 67 S66 49 70 43 S77 30 76 25 S66 14 61 13 S43 19 32 22 S20 28 16 34"></path></svg>
        ${D.journey.map((j,i) => `<a class="route-stop${i === 0 ? ' is-active' : ''}" data-route-stop="${i}" href="${B.cantoUrl(j.id)}" style="left:${j.x}%;top:${j.y}%" aria-label="${B.escapeHTML(j.place)} — открыть песнь"><span class="route-node"></span><span class="route-label">${B.escapeHTML(j.place)}</span></a>`).join('')}
        ${D.journey.map((j,i) => `<article class="route-card${i === 0 ? ' is-active' : ''}" data-route-card="${i}"><div class="route-card-num"><span>Остановка ${String(i+1).padStart(2,'0')}</span><span>${B.escapeHTML(j.label)}</span></div><h3>${B.escapeHTML(j.place)}</h3><p>${B.escapeHTML(j.text)}</p><a class="text-link" href="${B.cantoUrl(j.id)}">Открыть эту часть <span class="arrow">→</span></a></article>`).join('')}
      </div>
      <div class="journey-foot"><span>Прокручивайте, чтобы пройти маршрут</span><div class="journey-progress"><i></i></div><span>Севилья — Англия</span></div>
    </div></section>

    <section class="section"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Форма и интонация</span><h2 class="section-title">Как держится<br><em>эта книга</em></h2></div><p>Не только приключениями. У поэмы есть три опоры: математически точная строфа, непредсказуемый собеседник и свобода жанра.</p></div>
      <div class="anatomy-grid reveal-stagger"><article class="anatomy-item"><span class="anatomy-num">01 / Строфа</span><h3>Восемь строк,<br>два удара рифмы</h3><p>Шесть строк развивают мысль чередующимися рифмами; заключительное двустишие способно внезапно повернуть её в шутку.</p><div class="rhyme-mini"><span>Три перекрёстные пары <b>ABABAB</b></span><span>Финальное двустишие <b>CC</b></span></div></article>
      <article class="anatomy-item"><span class="anatomy-num">02 / Голос</span><h3>Автор входит<br>без стука</h3><p>Рассказчик перебивает сюжет, вспоминает собственную жизнь, спорит с критиками и читателем. Он не невидимый летописец, а самый деятельный персонаж.</p><a class="text-link" href="o-poeme.html#golos">О двойном взгляде <span class="arrow">→</span></a></article>
      <article class="anatomy-item"><span class="anatomy-num">03 / Жанр</span><h3>Эпопея,<br>которая всё может</h3><p>Плач Аидеи не отменяется каламбуром следующей страницы. Комическое и трагическое не сменяют друг друга по расписанию — они существуют одновременно.</p><a class="text-link" href="pesn-4.html">Испытать на песни IV <span class="arrow">→</span></a></article></div>
    </div></section>

    <section class="section characters-preview"><div class="container"><div class="section-head reveal"><div><span class="eyebrow">Люди, а не маски</span><h2 class="section-title">Встречи<br><em>на дороге</em></h2></div><p>Двадцать персонажей с привязкой к песням: от донны Инес и Ламбро до обитателей Норманского аббатства.</p></div>
      <div class="character-scroll reveal">${featured.map((name,i) => { const c = D.characters.find(x => x.name === name); const idx = D.characters.indexOf(c); return `<article class="character-card"><span class="char-index">${String(i+1).padStart(2,'0')}</span><h3>${B.escapeHTML(c.name)}</h3><span class="char-type">${B.escapeHTML(c.type)} · ${B.escapeHTML(c.place)}</span><p>${B.escapeHTML(c.text)}</p><a class="text-link" href="personazhi.html#char-${idx}">О персонаже <span class="arrow">→</span></a></article>`; }).join('')}</div>
      <div style="margin-top:32px"><a class="text-link" href="personazhi.html">Все персонажи и связи <span class="arrow">→</span></a></div>
    </div></section>

    <section class="reading-resume"><div class="container"><div class="resume-card reveal"><div><span class="eyebrow">Ваше чтение</span><h2>${recent ? B.escapeHTML(recent.title) : 'Начните с литературной дуэли'}</h2><p>${recent ? 'Последняя сохранённая позиция: ' + recent.percent + '% страницы. Настройки, закладки и отметки прочитанного уже ждут вас в этом браузере.' : 'Посвящение Саути — короткий вход в поэму: семнадцать октав о поэтической славе, политике и праве рассказчика говорить прямо.'}</p></div><a class="btn" href="${recent ? recent.page : 'posvyashchenie.html'}">${recent ? 'Вернуться к странице' : 'Открыть посвящение'} ${B.icons.arrow}</a></div></div></section>`;

  function setupFilters() {
    const buttons = document.querySelectorAll('[data-region]');
    buttons.forEach(button => button.addEventListener('click', () => {
      const region = button.dataset.region;
      buttons.forEach(b => { const active = b === button; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); });
      document.querySelectorAll('[data-region-row]').forEach(row => {
        const show = region === 'all' || row.dataset.regionRow === region || (region === 'spain' && row.dataset.regionRow === 'prologue');
        row.classList.toggle('is-hidden', !show);
      });
    }));
  }

  let scheduled = false;
  function updateScenes() {
    if (scheduled) return; scheduled = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const hero = document.querySelector('.home-hero');
      if (hero && !B.reducedMotion && y < innerHeight * 1.25) {
        const p = Math.max(0, Math.min(1, y / innerHeight));
        const image = document.querySelector('.hero-media img'); const media = document.querySelector('.hero-media'); const copy = document.querySelector('.hero-copy');
        if (image) image.style.transform = `translateY(${p * 8}%) scale(${1.08 + p * .11})`;
        if (media) media.style.transform = `translateY(${p * 5}%) scale(${1 + p * .035})`;
        if (copy) { copy.style.transform = `translateY(${p * 10}vh)`; copy.style.opacity = String(1 - p * .85); }
      }
      const section = document.querySelector('.journey-section');
      if (section && !B.reducedMotion) {
        const rect = section.getBoundingClientRect(); const range = section.offsetHeight - innerHeight;
        const p = Math.max(0, Math.min(1, -rect.top / Math.max(1,range)));
        const index = Math.min(D.journey.length - 1, Math.floor(p * D.journey.length));
        const world = document.querySelector('.route-world');
        if (world) world.style.transform = `perspective(1100px) rotateX(${(1-p) * 24}deg) rotateZ(${(1-p) * -5}deg) scale(${.88 + p * .12})`;
        const path = document.getElementById('route-drawn'); if (path) path.style.strokeDashoffset = String(1 - p);
        const progress = document.querySelector('.journey-progress i'); if (progress) progress.style.transform = `scaleX(${p})`;
        document.querySelectorAll('[data-route-stop]').forEach((el,i) => { el.classList.toggle('is-active', i === index); el.classList.toggle('is-past', i < index); });
        document.querySelectorAll('[data-route-card]').forEach((el,i) => { el.classList.toggle('is-active', i === index); el.classList.toggle('is-past', i < index); });
        const current = document.getElementById('journey-current'); const place = document.getElementById('journey-place');
        if (current) current.textContent = String(index + 1).padStart(2,'0'); if (place) place.textContent = D.journey[index].place;
      }
      scheduled = false;
    });
  }
  setupFilters(); B.updateReadUI(); updateScenes();
  addEventListener('scroll', updateScenes, { passive: true }); addEventListener('resize', updateScenes, { passive: true });
})();
