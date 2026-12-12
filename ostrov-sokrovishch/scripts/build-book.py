#!/usr/bin/env python3
"""Build the standalone reading pages from the public-domain Wikisource text."""

import html
import math
import re
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
SOURCE_URL = (
    "https://ru.wikisource.org/wiki/"
    "%D0%9E%D1%81%D1%82%D1%80%D0%BE%D0%B2_%D1%81%D0%BE%D0%BA%D1%80%D0%BE%D0%B2%D0%B8%D1%89_"
    "(%D0%A1%D1%82%D0%B8%D0%B2%D0%B5%D0%BD%D1%81%D0%BE%D0%BD;_"
    "%D0%93%D1%80%D0%B8%D0%B3%D0%BE%D1%80%D1%8C%D0%B5%D0%B2%D0%B0)?action=render"
)
SOURCE_PAGE = "https://ru.wikisource.org/wiki/Остров_сокровищ_(Стивенсон;_Григорьева)"

PARTS = [
    ("I", "первая", "Старый буканьер"),
    ("II", "вторая", "Судовой повар"),
    ("III", "третья", "Приключения на берегу"),
    ("IV", "четвертая", "Частокол"),
    ("V", "пятая", "Мои приключения на море"),
    ("VI", "шестая", "Капитан Сильвер"),
]

COMPASS = '''<svg class="compass-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="19.5"/><circle cx="24" cy="24" r="13.5"/><path d="M24 3v8M24 37v8M3 24h8M37 24h8M9 9l5.5 5.5M33.5 33.5 39 39M39 9l-5.5 5.5M14.5 33.5 9 39"/><path d="m24 11 3.3 9.7L37 24l-9.7 3.3L24 37l-3.3-9.7L11 24l9.7-3.3L24 11Z"/><circle cx="24" cy="24" r="2.1"/></svg>'''
ARROW = '''<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'''
BACK = '''<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 12H5m6-6-6 6 6 6"/></svg>'''
BOOKMARK = '''<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 4.5h11v15l-5.5-3.8-5.5 3.8v-15Z"/></svg>'''


def plain(fragment):
    fragment = re.sub(r"<br\s*/?>", " ", fragment, flags=re.I)
    fragment = re.sub(r"<[^>]+>", "", fragment)
    fragment = html.unescape(fragment)
    return " ".join(fragment.replace("\xa0", " ").split())


def paragraph(fragment):
    fragment = re.sub(r"<sup\b[^>]*>.*?</sup>", "", fragment, flags=re.S | re.I)
    fragment = re.sub(r"<br\s*/?>", "\n", fragment, flags=re.I)
    fragment = re.sub(r"<[^>]+>", "", fragment)
    fragment = html.unescape(fragment)
    fragment = fragment.replace("\xa0", " ").replace("\u202f", " ").replace("\u2009", " ")
    fragment = fragment.replace("\u2007", " ").replace("\u200b", "").replace("—", "–")
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in fragment.splitlines()]
    return "\n".join(line for line in lines if line).strip()


def load_chapters():
    cache = Path("/tmp/treasure-source.html")
    if cache.exists():
        source = cache.read_text(encoding="utf-8")
    else:
        request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "LiteraryReader/1.0"})
        with urllib.request.urlopen(request, timeout=60) as response:
            source = response.read().decode("utf-8")

    pattern = re.compile(
        r'<div class="mw-heading mw-heading([34])"><h\1\b[^>]*>(.*?)</h\1>.*?</div>', re.S
    )
    headings = list(pattern.finditer(source))
    chapters = []
    part_index = -1
    for index, heading in enumerate(headings):
        title = plain(heading.group(2))
        if heading.group(1) == "3":
            if title.startswith("Часть "):
                part_index += 1
            continue
        end = headings[index + 1].start() if index + 1 < len(headings) else len(source)
        body = source[heading.end():end]
        blocks = re.findall(r"<p(?:\s[^>]*)?>(.*?)</p>", body, flags=re.S | re.I)
        paragraphs = [text for text in map(paragraph, blocks) if text]
        if not paragraphs:
            raise ValueError(f"No text for {title}")
        chapter_title = re.sub(r"^Глава\s+[IVXLC]+\.\s*", "", title)
        number = len(chapters) + 1
        if number == 1 and paragraphs[0].startswith("И о просьбе"):
            paragraphs[0] = paragraphs[0].replace("И о просьбе", "По просьбе", 1)
        word_count = sum(len(p.split()) for p in paragraphs)
        chapters.append({
            "number": number,
            "title": chapter_title,
            "part": part_index,
            "minutes": max(4, math.ceil(word_count / 190)),
            "paragraphs": paragraphs,
            "wordCount": word_count,
        })
    if len(chapters) != 34 or part_index != 5:
        raise ValueError(f"Expected 34 chapters in six parts, found {len(chapters)} / {part_index + 1}")
    return chapters


def esc(value):
    return html.escape(str(value), quote=True)


def chapter_href(number):
    return f"chapter-{number:02}.html"


def page_head(title, description):
    return f'''<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="{esc(description)}">
  <meta name="theme-color" content="#f7f5ed">
  <title>{esc(title)} | Остров сокровищ</title>
  <link rel="icon" href="./favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="./styles.css">
  <script src="./reader.js" defer></script>
</head>'''


def brand():
    return f'''<a class="brand" href="./index.html" aria-label="Остров сокровищ, на главную">{COMPASS}<span class="brand-copy"><strong>Остров сокровищ</strong><small>РОБЕРТ ЛЬЮИС СТИВЕНСОН</small></span></a>'''


def standard_header():
    return f'''<header class="site-header">
  <div class="header-inner">
    {brand()}
    <nav class="header-nav" aria-label="Основная навигация">
      <a href="./about.html">О книге</a><a href="./contents.html">Оглавление</a><a href="./characters.html">Герои</a>
    </nav>
    <a class="header-continue" data-continue href="./chapter-01.html"><span data-continue-label>Начать чтение</span>{ARROW}</a>
    <button class="mobile-menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню"><span></span><span></span></button>
  </div>
  <nav class="mobile-menu" id="mobile-menu" data-mobile-menu aria-label="Мобильная навигация" hidden>
    <a href="./about.html">О книге</a><a href="./contents.html">Оглавление</a><a href="./characters.html">Герои</a><a data-continue href="./chapter-01.html"><span data-continue-label>Начать чтение</span> {ARROW}</a>
  </nav>
</header>'''


def reader_header():
    return f'''<header class="site-header reader-header">
  <div class="header-inner reader-header-inner">
    {brand()}
    <a class="reader-toc-link" href="./contents.html"><span class="toc-grid" aria-hidden="true"></span> Оглавление</a>
    <div class="reader-actions">
      <div class="settings-wrap">
        <button class="reader-action settings-trigger" type="button" data-settings-toggle aria-expanded="false" aria-controls="reader-settings" aria-label="Настройки чтения">Аа</button>
        <div class="settings-panel" id="reader-settings" data-settings-panel hidden>
          <div class="settings-title">Настройки чтения <button type="button" class="settings-close" data-settings-close aria-label="Закрыть настройки">×</button></div>
          <div class="setting-label">Размер текста</div>
          <div class="font-control"><button type="button" data-font-down aria-label="Уменьшить размер текста">А−</button><output data-font-value>20</output><button type="button" data-font-up aria-label="Увеличить размер текста">А+</button></div>
          <div class="setting-label">Тема страницы</div>
          <div class="theme-options" role="group" aria-label="Тема страницы">
            <button type="button" data-theme-option="light" aria-label="Светлая тема" title="Светлая тема"><span class="theme-swatch swatch-light"></span><span>Светлая</span></button>
            <button type="button" data-theme-option="sepia" aria-label="Теплая тема" title="Теплая тема"><span class="theme-swatch swatch-sepia"></span><span>Теплая</span></button>
            <button type="button" data-theme-option="dark" aria-label="Ночная тема" title="Ночная тема"><span class="theme-swatch swatch-dark"></span><span>Ночная</span></button>
          </div>
        </div>
      </div>
      <button class="reader-action bookmark-toggle" type="button" data-bookmark-toggle aria-pressed="false" aria-label="Добавить главу в закладки" title="Добавить главу в закладки">{BOOKMARK}</button>
    </div>
  </div>
  <div class="reading-progress" role="progressbar" aria-label="Прогресс главы" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-progress><span data-progress-bar></span></div>
</header>'''


def footer():
    return f'''<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">{COMPASS}<div><strong>Остров сокровищ</strong><p>История, которая всегда с нами.</p></div></div>
    <div class="footer-links"><a href="./contents.html">Оглавление</a><a href="./characters.html">Герои</a><a href="./about.html">Об издании</a></div>
    <div class="footer-note">Роберт Льюис Стивенсон<br>Перевод О. Григорьевой, 1904</div>
  </div>
  <div class="footer-bottom">СОЗДАНО ДЛЯ ТЕХ, КТО ЛЮБИТ ЧИТАТЬ <span>1883 <i class="footer-diamond"></i> НАШИ ДНИ</span></div>
</footer>'''


def render_chapter(chapter, chapters):
    number = chapter["number"]
    roman, part_name, part_title = PARTS[chapter["part"]]
    paras = []
    for index, text in enumerate(chapter["paragraphs"]):
        class_name = ' class="opening-paragraph"' if index == 0 and re.match(r"[А-Яа-яЁё]", text) else ""
        content = esc(text).replace("\n", "<br>")
        paras.append(f"      <p{class_name}>{content}</p>")
    if number == 11:
        paras.append('      <p class="reading-footnote">Фартинг: мелкая английская монета, равная четверти пенни.</p>')
    prev_link = (
        f'<a class="chapter-direction previous" href="./{chapter_href(number - 1)}"><span>{BACK} Предыдущая глава</span><strong>{esc(chapters[number - 2]["title"])}</strong></a>'
        if number > 1 else '<span class="chapter-direction-placeholder"></span>'
    )
    next_link = (
        f'<a class="chapter-direction next" href="./{chapter_href(number + 1)}"><span>Следующая глава {ARROW}</span><strong>{esc(chapters[number]["title"])}</strong></a>'
        if number < len(chapters) else f'<a class="chapter-direction next" href="./contents.html"><span>К оглавлению {ARROW}</span><strong>Вернуться к книге</strong></a>'
    )
    body = "\n".join(paras)
    return f'''{page_head(f"Глава {number}. {chapter['title']}", f"Читайте главу {number} романа Роберта Льюиса Стивенсона «Остров сокровищ» в переводе О. Григорьевой.")}
<body class="reading-page" data-chapter="{number}" data-chapter-title="{esc(chapter['title'])}">
  {reader_header()}
  <main class="reading-main">
    <nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="./index.html">Главная</a><span>/</span><a href="./contents.html">Оглавление</a><span>/</span><span>Глава {number:02}</span></nav>
    <header class="chapter-heading">
      <p class="eyebrow">ЧАСТЬ {roman} <span class="eyebrow-divider"></span> {esc(part_title.upper())}</p>
      <p class="chapter-number">ГЛАВА {number:02}</p>
      <h1>{esc(chapter['title'])}</h1>
      <p class="chapter-byline">Роберт Льюис Стивенсон <span>·</span> {chapter['minutes']} мин чтения</p>
      <div class="heading-ornament"><span></span>{COMPASS}<span></span></div>
    </header>
    <article class="reading-content" aria-label="Текст главы">
{body}
    </article>
    <div class="chapter-end-mark" aria-hidden="true">{COMPASS}</div>
    <nav class="chapter-navigation" aria-label="Переход между главами">{prev_link}{next_link}</nav>
  </main>
  {footer()}
  <div class="reader-toast" data-toast role="status" aria-live="polite"></div>
</body>
</html>
'''


def render_contents(chapters):
    sections = []
    for index, (roman, part_name, part_title) in enumerate(PARTS):
        rows = []
        for chapter in (c for c in chapters if c["part"] == index):
            num = chapter["number"]
            search_terms = f"{num} {num:02} глава {num} {chapter['title'].lower()}"
            rows.append(f'''<a class="toc-row" href="./{chapter_href(num)}" data-chapter-item="{num}" data-search="{esc(search_terms)}"><span class="toc-number">{num:02}</span><span class="toc-title">{esc(chapter['title'])}<span class="bookmarked-mark" data-bookmark-mark="{num}" hidden aria-label="В закладках">{BOOKMARK}</span></span><span class="toc-time">{chapter['minutes']} мин</span><span class="toc-arrow">{ARROW}</span></a>''')
        sections.append(f'''<section class="toc-part" data-toc-section><div class="toc-part-heading"><span class="part-roman">{roman}</span><div><p>ЧАСТЬ {esc(part_name.upper())}</p><h2>{esc(part_title)}</h2></div></div><div class="toc-rows">{''.join(rows)}</div></section>''')
    return f'''{page_head('Оглавление', 'Все шесть частей и 34 главы романа «Остров сокровищ».')}
<body class="contents-page">
  {standard_header()}
  <main>
    <div class="page-intro section-shell">
      <nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="./index.html">Главная</a><span>/</span><span>Оглавление</span></nav>
      <p class="eyebrow"><span class="short-line"></span> ВСЕ ИСТОРИИ НАЧИНАЮТСЯ ЗДЕСЬ</p>
      <h1>Оглавление</h1>
      <p>Шесть частей. Тридцать четыре главы. Одно незабываемое путешествие.</p>
    </div>
    <div class="contents-layout section-shell">
      <aside class="contents-aside"><p class="eyebrow">ВАШЕ ПУТЕШЕСТВИЕ</p><h2>Продолжим?</h2><p data-progress-summary>Выберите главу, с которой хотите начать чтение.</p><a class="text-link" data-continue href="./chapter-01.html"><span data-continue-label>Начать чтение</span>{ARROW}</a><div class="aside-rule"></div><p class="aside-tip">Ваши закладки и место чтения сохраняются в этом браузере.</p></aside>
      <div class="contents-list">
        <div class="toc-tools"><label class="search-wrap"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4 4"/></svg><input type="search" data-chapter-search placeholder="Найти главу" aria-label="Найти главу"></label><button class="bookmark-filter" type="button" data-bookmark-filter aria-pressed="false">{BOOKMARK}<span>Закладки</span><span data-bookmark-count>0</span></button></div>
        {''.join(sections)}
        <p class="empty-results" data-empty-results hidden>Ничего не найдено. Попробуйте другой запрос или проверьте закладки.</p>
      </div>
    </div>
  </main>
  {footer()}
</body>
</html>
'''


def render_characters():
    characters = [
        ("01", "Джим Гаукинс", "Юный сын владельцев гостиницы «Адмирал Бенбоу». Его любопытство и смелость открывают дорогу к невероятному путешествию."),
        ("02", "Джон Сильвер", "Одноногий корабельный повар, красноречивый и обаятельный. За его приветливой улыбкой скрывается человек множества тайн."),
        ("03", "Доктор Лайвесей", "Врач и друг семьи Гаукинсов. Спокойствие, рассудительность и мужество не раз помогают ему в опасных обстоятельствах."),
        ("04", "Сквайр Трелоней", "Добродушный помещик, который с большим воодушевлением берется снарядить корабль для поисков сокровищ."),
        ("05", "Капитан Смоллет", "Опытный капитан «Испаньолы». Он знает цену дисциплине и не боится прямо говорить о том, что его тревожит."),
        ("06", "Бен Гунн", "Таинственный островитянин, которого Джим встречает вдали от товарищей. У него есть своя история и свои мечты."),
        ("07", "Билли Бонс", "Старый моряк со шрамом, чье появление в гостинице нарушает размеренную жизнь Джима и его семьи."),
        ("08", "Капитан Флинт", "Легендарный пират, чье имя заставляет вздрагивать даже бывалых моряков. Именно его карта становится началом этой истории."),
    ]
    places = [
        ("01", "«Адмирал Бенбоу»", "Гостиница на морском берегу, которой владеет семья Джима. Здесь начинается история старого моряка и его сундука."),
        ("02", "Бристоль", "Английский порт, где готовится к отплытию экспедиция на поиски клада."),
        ("03", "«Испаньола»", "Шхуна, снаряженная для путешествия к таинственному острову."),
        ("04", "Остров Сокровищ", "Затерянный среди моря остров с бухтами, лесистыми холмами и тайнами прошлого."),
        ("05", "Блокгауз", "Укрепленный деревянный дом на острове, окруженный частоколом."),
    ]
    rows = ''.join(f'<article class="character-row"><span>{number}</span><div><h2>{esc(name)}</h2><p>{esc(description)}</p></div></article>' for number, name, description in characters)
    place_rows = ''.join(f'<article class="character-row"><span>{number}</span><div><h3>{esc(name)}</h3><p>{esc(description)}</p></div></article>' for number, name, description in places)
    return f'''{page_head('Герои и места', 'Путеводитель по героям и местам приключенческого романа «Остров сокровищ».')}
<body>
  {standard_header()}
  <main>
    <div class="page-intro section-shell"><nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="./index.html">Главная</a><span>/</span><span>Герои и места</span></nav><p class="eyebrow"><span class="short-line"></span> ПУТЕВОДИТЕЛЬ ПО РОМАНУ</p><h1>Герои и места</h1><p>Те, с кем мы отправимся в плавание, и места, которые нам предстоит увидеть.</p></div>
    <div class="editorial-layout section-shell"><aside class="editorial-aside"><p class="eyebrow">НА БОРТУ «ИСПАНЬОЛЫ»</p><h2>У каждого своя история.</h2><p>Одни ищут приключений, другие мечтают о золоте. Но море приготовило испытания для каждого.</p><a class="text-link" href="./chapter-01.html">Начать читать {ARROW}</a></aside><div class="character-list">{rows}<section class="glossary-places" aria-labelledby="places-heading"><div class="glossary-heading"><p class="eyebrow">МАРШРУТ ПУТЕШЕСТВИЯ</p><h2 id="places-heading">Места действия</h2></div>{place_rows}</section></div></div>
  </main>
  {footer()}
</body>
</html>
'''


def render_about():
    return f'''{page_head('О книге', 'История создания романа Роберта Льюиса Стивенсона и сведения об этом издании.')}
<body>
  {standard_header()}
  <main>
    <div class="page-intro section-shell"><nav class="breadcrumbs" aria-label="Навигационная цепочка"><a href="./index.html">Главная</a><span>/</span><span>О книге</span></nav><p class="eyebrow"><span class="short-line"></span> ИСТОРИЯ ОДНОЙ ИСТОРИИ</p><h1>О книге</h1><p>Все началось с карты воображаемого острова.</p></div>
    <div class="about-layout section-shell"><div class="about-copy"><p class="eyebrow">РОБЕРТ ЛЬЮИС СТИВЕНСОН · 1883</p><h2>Остров, которого не было на карте</h2><p>Однажды Роберт Льюис Стивенсон нарисовал для своего пасынка карту вымышленного острова. На ней появились бухты, холмы и крестик, обозначавший зарытый клад. Вскоре воображаемая карта превратилась в историю о Джиме, пиратах и поисках сокровищ.</p><p>Роман печатался по главам в 1881–1882 годах, а в 1883 году вышел отдельной книгой. С тех пор «Остров сокровищ» стал одной из самых любимых историй о путешествиях, верности и отваге.</p><h2>Об этом издании</h2><p>Здесь собран полный текст романа в переводе О. Григорьевой, опубликованном в 1904 году. Перевод находится в общественном достоянии. В этом издании сохранены особенности исторического перевода; имена героев могут отличаться от привычных по другим переводам.</p><p>Источник текста: <a class="inline-link" href="{esc(SOURCE_PAGE)}" target="_blank" rel="noopener noreferrer">Викитека</a>. Для удобства главы перенумерованы последовательно, а очевидная опечатка в первом слове исправлена.</p><a class="primary-button" href="./chapter-01.html">Открыть первую главу {ARROW}</a></div><div class="about-art"><img src="./images/island-chart.jpg" alt="Старинная карта вымышленного острова с отметкой клада"><p>КАРТА ОСТРОВА <span>·</span> ИЛЛЮСТРАЦИЯ К РОМАНУ</p></div></div>
  </main>
  {footer()}
</body>
</html>
'''


def main():
    PUBLIC.mkdir(exist_ok=True)
    chapters = load_chapters()
    for chapter in chapters:
        (PUBLIC / chapter_href(chapter["number"])).write_text(render_chapter(chapter, chapters), encoding="utf-8")
    (PUBLIC / "contents.html").write_text(render_contents(chapters), encoding="utf-8")
    (PUBLIC / "characters.html").write_text(render_characters(), encoding="utf-8")
    (PUBLIC / "about.html").write_text(render_about(), encoding="utf-8")
    print(f"Generated {len(chapters)} chapters and three supporting pages ({sum(c['wordCount'] for c in chapters):,} words).")


if __name__ == "__main__":
    main()