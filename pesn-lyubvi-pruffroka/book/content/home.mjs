import { esc, icon } from "../templates/page.mjs";

const TOC = [
  {
    no: "I",
    title: "Любовная песнь Дж. Альфреда Пруфрока",
    desc: "Поэма · русский перевод и английский оригинал · 131 строка",
    go: "Читать",
    path: "ru/song.html",
  },
  {
    no: "II",
    title: "Как устроена поэма",
    desc: "Комментарий I · голос, композиция, строфика и ритм",
    go: "Открыть",
    path: "ru/commentary.html",
  },
  {
    no: "III",
    title: "Образы",
    desc: "Комментарий II · вечер-пациент, жёлтый туман, кофейные ложки, русалки",
    go: "Открыть",
    path: "ru/images.html",
  },
  {
    no: "IV",
    title: "Отсылки и контекст",
    desc: "Комментарий III · Данте, Шекспир, Марвелл, Евангелие, французский след",
    go: "Открыть",
    path: "ru/allusions.html",
  },
  {
    no: "V",
    title: "Послесловие. История текста",
    desc: "От тетради 1910 года до первой книги 1917-го",
    go: "Открыть",
    path: "ru/history.html",
  },
  {
    no: "VI",
    title: "Об авторе",
    desc: "Т. С. Элиот (1888–1965): краткая хроника, книги, даты",
    go: "Открыть",
    path: "about.html",
  },
  {
    no: "VII",
    title: "Об издании",
    desc: "Источники текста, принципы перевода, конфиденциальность",
    go: "Открыть",
    path: "colophon.html",
  },
];

export function renderHome(ctx) {
  const rows = TOC.map(
    (r, i) => `<li>
      <a class="toc-row${i === 0 ? " toc-row--lead" : ""}" href="${ctx.href(r.path)}">
        <span class="toc-row__no" aria-hidden="true">${esc(r.no)}</span>
        <span class="toc-row__body">
          <span class="toc-row__t">${esc(r.title)}</span>
          <span class="toc-row__d">${esc(r.desc)}</span>
        </span>
        <span class="toc-row__go">${esc(r.go)} ${icon("arrowRight")}</span>
      </a>
    </li>`,
  ).join("\n");

  return `<section class="hero" aria-labelledby="hero-title">
  <div class="wrap hero__grid">
    <div class="hero__text">
      <p class="eyebrow">Т. С. Элиот <span class="eyebrow__sep">·</span> 1915</p>
      <h1 class="display hero__title" id="hero-title"><span class="hero__title-main">Любовная песнь</span><span class="hero__title-sub">Дж. Альфреда Пруфрока</span></h1>
      <p class="lede">Поэма о человеке, который идёт через вечерний город задать вопрос — и не решается его задать. Русский перевод, английский оригинал, комментарий и история текста.</p>
      <figure class="hero__quote">
        <blockquote><p>Пойдём же, ты и я, —<br>когда вечер раскинулся по небу,<br>как пациент, усыплённый эфиром, на столе;</p></blockquote>
        <figcaption>строки 1–3</figcaption>
      </figure>
      <div class="hero__actions">
        <a class="btn btn--solid" href="${ctx.href("ru/song.html")}">Читать поэму ${icon("arrowRight")}</a>
        <a class="btn btn--ghost" href="#toc">Оглавление</a>
      </div>
      <dl class="hero__meta">
        <div><dt>Впервые</dt><dd><span lang="en">Poetry</span>, июнь 1915</dd></div>
        <div><dt>Объём</dt><dd>131 строка · 18 строф</dd></div>
        <div><dt>Чтение</dt><dd>около 10 минут</dd></div>
      </dl>
    </div>
    <figure class="hero__plate">
      <div class="plate">
        <img src="static/img/cover.jpg" width="920" height="1228" alt="Окно лондонского дома в сумерках: за стёклами — туман, газовый фонарь и крыши; в комнате — кресло, столик с чашкой и закрытая книга." fetchpriority="high" decoding="async">
      </div>
      <figcaption><span>Фронтиспис</span><span>Окно в сумерках</span></figcaption>
    </figure>
  </div>
</section>

<section class="shelf" id="shelf" hidden aria-labelledby="shelf-title">
  <div class="wrap">
    <header class="sec-head sec-head--row">
      <div><p class="eyebrow">Продолжить</p><h2 class="display" id="shelf-title">Ваше место в книге</h2></div>
    </header>
    <div class="shelf__grid">
      <div class="last" id="shelfLast"></div>
      <div class="marks" id="shelfMarks" hidden>
        <h3 class="marks__k">Закладки</h3>
        <ul class="marks__list" id="shelfMarksList"></ul>
      </div>
    </div>
  </div>
</section>

<section class="intro" id="about-book" aria-labelledby="intro-title">
  <div class="wrap intro__grid">
    <div class="intro__side">
      <p class="eyebrow">Об издании</p>
      <h2 class="display intro__title" id="intro-title">Одна прогулка, которая длится всю жизнь</h2>
    </div>
    <div class="intro__text">
      <p class="intro__first">«Любовная песнь Дж. Альфреда Пруфрока» начинается как приглашение на прогулку, а оказывается разговором с самим собой — и с нами. За сто с лишним лет она стала одной из точек отсчёта для поэзии XX века: её запинающийся голос, кофейные ложки, жёлтый туман и русалки вошли в язык.</p>
      <p>Это издание — для медленного чтения. Здесь есть русский перевод, который строка в строку следует за оригиналом, сам оригинал с той же нумерацией строк, комментарий о том, как поэма устроена и на что она отзывается, и короткая история текста.</p>
      <p>Ничего не нужно принимать на веру: перевод можно сверить с английским, а тёмные места — с примечаниями. Для этого всё и собрано под одной обложкой.</p>
    </div>
  </div>
</section>

<section class="contents" id="toc" aria-labelledby="toc-title">
  <div class="wrap">
    <header class="sec-head sec-head--row">
      <div><p class="eyebrow">Оглавление</p><h2 class="display" id="toc-title">Что читать</h2></div>
      <p class="sec-head__note">Семь страниц: поэма, три части комментария, послесловие и справка.</p>
    </header>
    <ol class="toc-list">
${rows}
    </ol>
    <p class="toc-en"><a href="${ctx.href("en/poem.html")}" hreflang="en" lang="en">The Love Song of J. Alfred Prufrock</a> <span>— оригинал на английском</span></p>
  </div>
</section>

<section class="how" id="how" aria-labelledby="how-title">
  <div class="wrap">
    <header class="sec-head">
      <p class="eyebrow">Как читать</p>
      <h2 class="display" id="how-title">Тихо и по-своему</h2>
    </header>
    <div class="how__grid">
      <article class="how__item">
        <span class="how__no" aria-hidden="true">01</span>
        <h3>Свет</h3>
        <p>Три темы оформления — светлая, сепия и ночная. Переключатель в правом верхнем углу; выбор запомнится.</p>
      </article>
      <article class="how__item">
        <span class="how__no" aria-hidden="true">02</span>
        <h3>Кегль</h3>
        <p>На страницах чтения рядом с оглавлением страницы есть кнопки «A−» и «A+»: размер текста меняется на ходу.</p>
      </article>
      <article class="how__item">
        <span class="how__no" aria-hidden="true">03</span>
        <h3>Место</h3>
        <p>Издание запоминает, где вы остановились, а закладка сохраняет точку в тексте. Эти сведения остаются в вашем браузере.</p>
      </article>
      <article class="how__item">
        <span class="how__no" aria-hidden="true">04</span>
        <h3>Шаг</h3>
        <p>Стрелки ← и → листают соседние страницы. Внизу страницы чтения — переход к следующему разделу и подсказка, что дальше.</p>
      </article>
    </div>
  </div>
</section>

<section class="closing" aria-labelledby="closing-title">
  <div class="wrap closing__in">
    <p class="eyebrow" id="closing-title">Последние строки</p>
    <blockquote lang="en">
      <p>We have lingered in the chambers of the sea<br>By sea-girls wreathed with seaweed red and brown<br>Till human voices wake us, and we drown.</p>
    </blockquote>
    <p class="closing__ru">…пока человеческие голоса не разбудят нас, и мы тонем.</p>
  </div>
</section>`;
}
