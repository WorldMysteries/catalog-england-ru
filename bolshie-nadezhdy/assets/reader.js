/* ============================================================
   БОЛЬШИЕ НАДЕЖДЫ — движок читального издания (чистый JS)
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- данные издания ---------------- */
  const CHAPTERS = [
    { n: 1, roman: 'I', file: 'glava-1.html', title: 'Могилы и человек с цепью',
      summary: 'Сочельник на кентском погосте. Пип разглядывает надгробия родителей — и из-за паперти вырастает беглый каторжник, которому нужны подпилок и еда.',
      place: 'Церковный погост у болот', time: 'Зимний вечер, канун Рождества', words: 1420, icon: 'graves',
      quote: 'А маленькое дрожащее существо, что затерялось среди всего этого и плачет от страха, — Пип.' },
    { n: 2, roman: 'II', file: 'glava-2.html', title: 'Хлеб с маслом и Щекотун',
      summary: 'Кузница, очаг и «воспитание своими руками». Пип прячет ломоть в штанину, глотает дегтярную воду и месит рождественский пудинг с грузом на ноге.',
      place: 'Дом и кузница Джо Гарджери', time: 'Тот же вечер', words: 2380, icon: 'hearth',
      quote: 'Мы с Джо были товарищами по несчастью, и у нас не было секретов друг от друга.' },
    { n: 3, roman: 'III', file: 'glava-3.html', title: 'Туман, паштет и подпилок',
      summary: 'Кража из кладовой, бег сквозь туман, чужой каторжник в широкополой шляпе — и завтрак на старой батарее, во время которого беглец узнаёт о своём враге.',
      place: 'Болота, старая батарея', time: 'Рождественское утро', words: 1960, icon: 'file',
      quote: 'Спасибо, мальчик. Паштет хоть куда.' },
    { n: 4, roman: 'IV', file: 'glava-4.html', title: 'Рождественский обед',
      summary: 'Гости, поучения о свинине и неблагодарных детях, деготь в бренди дяди Памблчука. Праздник кончается, когда в дверях вырастают солдаты с наручниками.',
      place: 'Кухня и парадная гостиная', time: 'Рождественский полдень', words: 2980, icon: 'table',
      quote: 'Будь благодарен тем, кто воспитал тебя своими руками.' },
    { n: 5, roman: 'V', file: 'glava-5.html', title: 'Облава на болотах',
      summary: 'Джо чинит наручники, отряд уходит в сумерки, а в канаве дерутся двое беглецов. Пип боится, что его сочтут доносчиком, — и молча просит прощения.',
      place: 'Кузница, болота, канава у реки', time: 'Второй час дня — ночь', words: 2870, icon: 'musket',
      quote: 'Я бы шиллинга не пожалел, если бы им удалось удрать, Пип.' },
    { n: 6, roman: 'VI', file: 'glava-6.html', title: 'Молчание у очага',
      summary: 'Каторжник берёт кражу на себя. Факелы гаснут в воде, Пип засыпает на плече у Джо — и решает никогда не признаваться в том, что сделал.',
      place: 'Пристань, плавучая тюрьма, кухня', time: 'Ночь Рождества', words: 1560, icon: 'boat',
      quote: 'В чём ты провинился, нам неизвестно, но мы не хотим, чтобы ты помер с голоду.' }
  ];

  const GLOSSARY = [
    { id: 'podpilok', term: 'Подпилок', kind: 'вещи', ch: 1, forms: ['подпилок', 'подпилка'],
      def: 'Небольшой напильник по металлу. Каторжнику он нужен, чтобы перепилить железное кольцо кандалов на ноге — единственный шанс уйти с болот.' },
    { id: 'kandaly', term: 'Кандалы, колодка', kind: 'закон', ch: 1, forms: ['цепью на ноге', 'колодника'],
      def: 'Кольцо на ноге с обрывком цепи — знак ссыльного каторжника. К кузнецу Джо солдаты придут именно с поломанными наручниками: замок отказал, а цепочка не держит.' },
    { id: 'barzha', term: 'Плавучая тюрьма', kind: 'закон', ch: 2, forms: ['баржи', 'барже', 'плавучая тюрьма'],
      def: 'Старые военные корабли, пришвартованные у берега и приспособленные под тюрьмы. Отсюда отправляли осуждённых на каторгу в Австралию; в романе баржа стоит за болотами, «как проклятый богом Ноев ковчег».' },
    { id: 'shekotun', term: 'Щекотун', kind: 'быт', ch: 2, forms: ['Щекотун'],
      def: 'Трость с навощённым концом, орудие домашнего воспитания миссис Джо. Название — злая ирония: «до блеска отполированная частым щекотанием моей спины».' },
    { id: 'degot', term: 'Дёгтярная вода', kind: 'быт', ch: 2, forms: ['дегтярной воды', 'дегтярную воду', 'дегтярной водой'],
      def: 'Модное в XVIII–XIX веках «лекарство от всех болезней» на основе берёзового дёгтя. Пипа поят ею при малейшей провинности; в рождественский вечер он по ошибке доливает её в бренди дяди Памблчука.' },
    { id: 'rukami', term: '«Воспитать своими руками»', kind: 'речь', ch: 2, forms: ['своими руками'],
      def: 'Выражение означало искусственное вскармливание вместо грудного. Пип понимает его буквально — как тяжёлую руку сестры, и в этом весь комизм и вся боль первых глав.' },
    { id: 'sochelnik', term: 'Сочельник', kind: 'быт', ch: 2, forms: ['сочельник'],
      def: 'Канун Рождества, 24 декабря. По английскому обычаю в этот день месят пудинг, который варят часами и подают на следующий день — отсюда весь праздничный переполох в доме.' },
    { id: 'batareya', term: 'Старая батарея', kind: 'места', ch: 1, forms: ['батарее', 'батарею', 'батарея'],
      def: 'Заброшенное земляное укрепление с пушкой на берегу реки. Такие батареи ставили против наполеоновского десанта; к 1810-м годам они обросли травой и стали ориентиром на болотах.' },
    { id: 'viselitsa', term: 'Виселица у реки', kind: 'места', ch: 1, forms: ['виселицу', 'виселице', 'виселица'],
      def: 'Столб с обрывками цепей, на котором некогда повесили пирата. Тело раньше оставляли в цепях на назидание проплывающим — деталь, задающая тон всему роману.' },
    { id: 'mayak', term: 'Маяк', kind: 'места', ch: 1, forms: ['маяк'],
      def: '«Очень безобразный, если подойти поближе, словно бочка, надетая на шест». Второй вертикальный ориентир пейзажа: маяк и виселица, спасение и кара.' },
    { id: 'pashtet', term: 'Свиной паштет', kind: 'быт', ch: 3, forms: ['паштет'],
      def: 'Праздничный пирог с рубленой свининой под толстой коркой, подарок дяди Памблчука. Его исчезновение из кладовой — пружина всего рождественского саспенса.' },
    { id: 'sherry', term: 'Херес и портвейн', kind: 'быт', ch: 4, forms: ['хереса', 'портвейна'],
      def: 'Креплёные вина, обязательный рождественский подарок respectable-обывателя. Памблчук из года в год приносит две бутылки и произносит одну и ту же фразу.' },
    { id: 'dengi', term: 'Шиллинг, пенс, фартинг', kind: 'быт', ch: 4, forms: ['шиллингов', 'шиллинга', 'пенни с фартингом'],
      def: 'До десятичной реформы: 1 фунт = 20 шиллингов = 240 пенсов, фартинг — четверть пенса. «Наш пенни с фартингом» — снисходительное прозвище Пипа.' },
    { id: 'psalom', term: 'Псаломщик', kind: 'люди', ch: 4, forms: ['псаломщик'],
      def: 'Мирянин, ведущий пение и чтения в приходской церкви. Мистер Уопсл уверен, что затмил бы священника, «будь двери церкви открыты», — то есть если бы церковь была открыта для любого проповедника.' },
    { id: 'kolesnik', term: 'Колесник', kind: 'люди', ch: 4, forms: ['колесник'],
      def: 'Мастер по телегам и колёсам. Мистер Хабл пахнет опилками — единственная тёплая подробность в хоре взрослых, поучающих мальчика.' },
    { id: 'transport', term: 'Каторга и ссылка', kind: 'закон', ch: 5, forms: ['каторжник', 'каторжника'],
      def: 'Transportation — высылка осуждённых в колонии. Побег с тюремной баржи карался особо; поэтому беглец берёт кражу на себя: мальчику это ничего не будет стоить, а ему уже нечего терять.' },
    { id: 'sergeant', term: 'Сержант с наручниками', kind: 'закон', ch: 5, forms: ['сержант'],
      def: 'Начальник команды солдат, ведущей облаву. Галантен с дамами, деловит с кузнецом: «Помните, вы служите его величеству королю».' },
    { id: 'flint', term: 'Огниво', kind: 'вещи', ch: 2, forms: ['огнивом'],
      def: 'Кремень и кресало: спички ещё не вошли в обиход, поэтому ночью зажечь свечу означало разбудить весь дом. Отсюда — невозможность украсть еду ночью.' }
  ];

  const CHARACTERS = [
    { name: 'Пип', mono: 'П', role: 'Рассказчик', group: 'Дом', color: 'ox',
      text: 'Филипп Пиррип, сирота семи лет. Всё, что он знает о родителях, вычитано из формы букв на надгробиях. Между страхом и совестью он выбирает молчание — и это первый взрослый выбор в его жизни.',
      quote: 'Я не мог иначе, сэр! Я взял не для себя!', ch: [1, 2, 3, 4, 5, 6] },
    { name: 'Джо Гарджери', mono: 'Дж', role: 'Кузнец, муж миссис Джо', group: 'Дом', color: 'br',
      text: 'Светловолосый великан с добрыми голубыми глазами: «Геркулес и по силе своей, и по слабости». Товарищ Пипа по несчастью, единственный, кто относится к мальчику как к равному.',
      quote: 'Я бы шиллинга не пожалел, если бы им удалось удрать, Пип.', ch: [2, 3, 4, 5, 6] },
    { name: 'Миссис Джо', mono: 'М', role: 'Сестра Пипа', group: 'Дом', color: 'ox',
      text: 'Старше брата на двадцать лет и не даёт забыть об этом ни минуты. Передник, утыканный булавками, Щекотун и дегтярная вода — три опоры её педагогики.',
      quote: 'Кто тебя воспитал своими руками?', ch: [2, 4, 5, 6] },
    { name: 'Беглый каторжник', mono: 'К', role: 'Человек с цепью на ноге', group: 'Болото', color: 'ga',
      text: 'Мокрый, хромой, голодный, с разбитой ногой — и с той единственной честностью, которая остаётся у человека, которому нечего терять. Он задерживает своего врага и берёт чужую вину на себя.',
      quote: 'Мне больше никакой пользы не надо. Я его задержал.', ch: [1, 3, 5, 6] },
    { name: 'Второй каторжник', mono: 'II', role: 'Человек в широкополой шляпе', group: 'Болото', color: 'pl',
      text: 'Разбитое лицо, бегающие глаза, вечная жалоба: «Он хотел меня убить». Его называют джентльменом — и в этом слове у Диккенса всегда прячется приговор.',
      quote: 'Врёт он! Всю жизнь врал и до смерти не перестанет.', ch: [3, 5] },
    { name: 'Дядя Памблчук', mono: 'П', role: 'Торговец зерном', group: 'Деревня', color: 'br',
      text: 'Состоятельный родственник с собственной тележкой, рыбьим ртом и манерой говорить о ребёнке так, будто того нет в комнате. Приносит херес, портвейн и паштет — и получает дёготь.',
      quote: 'Взять хотя бы свинину. Чем не тема?', ch: [4, 5, 6] },
    { name: 'Мистер Уопсл', mono: 'У', role: 'Псаломщик', group: 'Деревня', color: 'ga',
      text: 'Римский нос, огромный лысый лоб и раскатистый бас. Убеждён, что пропал бы для церкви великий проповедник, если бы двери церкви были открыты.',
      quote: 'То, что предосудительно в свинье, тем более предосудительно в мальчике.', ch: [4, 5, 6] },
    { name: 'Мистер Хабл', mono: 'Х', role: 'Колесник', group: 'Деревня', color: 'br',
      text: 'Сутулый старик, приятно пахнущий опилками. Немногословен, но именно ему принадлежит самая короткая рецензия на детскую природу.',
      quote: 'Такими уж родятся уродами.', ch: [4, 5] },
    { name: 'Миссис Хабл', mono: 'М', role: 'Жена колесника', group: 'Деревня', color: 'pl',
      text: 'Маленькая сухощавая женщина в небесно-голубом платье, притязающая на неувядаемую молодость. Её сострадание всегда достаётся взрослым, а не ребёнку.',
      quote: 'И почему это дети всегда такие неблагодарные?', ch: [4, 5] },
    { name: 'Сержант', mono: 'С', role: 'Начальник облавы', group: 'Корона', color: 'ga',
      text: 'Приносит сломанные наручники и забирает праздничный вечер. Учтив настолько, что даже обвинение звучит как комплимент.',
      quote: 'Помните, вы служите его величеству королю.', ch: [5, 6] }
  ];

  const ICONS = {
    book: '<path d="M3 4.5h6a3 3 0 0 1 3 3V21a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 4.5h-6a3 3 0 0 0-3 3V21a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h10M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    pause: '<path d="M8 4.5v15M16 4.5v15"/>',
    close: '<path d="M5 5l14 14M19 5L5 19"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    down: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>',
    up: '<path d="M12 20V8M6 13l6-6 6 6M4 4h16"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.9-.9 1.6v.6M12 17.2h.01"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>'
  };
  const VIGNETTES = {
    graves: '<path d="M6 52h84"/><path d="M14 52V38a6 6 0 0 1 12 0v14M34 52V41a5 5 0 0 1 10 0v11M52 52V43a4 4 0 0 1 8 0v9M68 52V45a3 3 0 0 1 6 0v7"/><path d="M84 52V16M78 22h12"/><path d="M20 30v-6M17 27h6"/><path d="M2 46c8-3 14 2 22-1M70 48c8-3 16 2 26-2"/>',
    hearth: '<path d="M10 54h76M18 54V20h60v34"/><path d="M30 54V36h36v18"/><path d="M42 48c0-5 6-6 4-12 6 4 8 8 8 12a6 6 0 0 1-12 0z"/><path d="M18 26h60"/><path d="M26 14c2 3-2 5 0 8M70 14c2 3-2 5 0 8"/>',
    file: '<path d="M8 44l40-28 8 6-40 28z"/><path d="M16 50l-8-6"/><path d="M56 22l10-8 8 6-10 8z"/><path d="M20 40l4 3M28 34l4 3M36 28l4 3"/><path d="M6 56h84"/>',
    table: '<path d="M8 34h80M14 34v18M82 34v18"/><path d="M34 34c0-8 6-12 14-12s14 4 14 12"/><path d="M48 22v-6"/><path d="M20 34v-6M76 34v-6"/><path d="M40 44h16"/>',
    musket: '<path d="M8 50l70-34"/><path d="M64 12l14 6-6 8"/><path d="M22 43l6 8M34 37l4 6"/><path d="M6 56h84"/><path d="M52 26c4 2 6 5 6 9"/>',
    boat: '<path d="M12 40h72l-10 12H22z"/><path d="M48 40V14M48 18l16 8-16 6"/><path d="M6 56c8-4 12 4 20 0s12 4 20 0 12 4 20 0 12 4 20 0"/>'
  };

  /* ---------------- хранилище ---------------- */
  const K = { s: 'ge:settings:v1', p: 'ge:progress:v1', b: 'ge:bookmarks:v1', st: 'ge:stats:v1' };
  function read(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  const DEFAULTS = {
    theme: 'paper', size: 20, lh: 1.72, width: 34, family: 'literata',
    justify: false, indent: true, hyph: false, warm: 0, ruler: false,
    focus: false, autoSpeed: 42
  };
  let S = Object.assign({}, DEFAULTS, read(K.s, {}));
  let P = read(K.p, {});
  let B = read(K.b, []);
  let ST = read(K.st, { seconds: 0 });

  const FAMILIES = {
    literata: "'Literata',Georgia,'Times New Roman',serif",
    georgia: "Georgia,'Times New Roman',serif",
    playfair: "'Playfair Display',Georgia,serif",
    sans: "'Golos Text','Segoe UI',system-ui,sans-serif"
  };
  const THEMES = [
    { id: 'paper', name: 'Бумага', c: '#e9dfcc' },
    { id: 'sepia', name: 'Сепия', c: '#e3d2b0' },
    { id: 'night', name: 'Ночь', c: '#12141a' },
    { id: 'contrast', name: 'Контраст', c: '#ffffff' }
  ];

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (n, cls) => '<svg viewBox="0 0 24 24" class="' + (cls || '') + '" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';
  const plural = (n, a, b, c) => { const m = n % 100, k = n % 10; return n + ' ' + (m > 4 && m < 21 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };
  const chByN = (n) => CHAPTERS.filter((c) => c.n === Number(n))[0];
  const minutes = (c) => Math.max(1, Math.round(c.words / 175));

  function saveS() { write(K.s, S); }
  function saveP() { write(K.p, P); }
  function saveB() { write(K.b, B); }

  function overall() {
    let sum = 0;
    CHAPTERS.forEach((c) => { const r = P[c.n]; sum += r ? (r.done ? 100 : clamp(r.pct || 0, 0, 100)) : 0; });
    return Math.round(sum / CHAPTERS.length);
  }
  function currentChapter() {
    let best = null;
    CHAPTERS.forEach((c) => {
      const r = P[c.n];
      if (r && !r.done && (r.pct || 0) > 1 && (!best || r.ts > best.ts)) best = { c: c, r: r };
    });
    if (best) return best;
    const next = CHAPTERS.filter((c) => !(P[c.n] && P[c.n].done))[0] || CHAPTERS[0];
    return { c: next, r: P[next.n] || { pct: 0 } };
  }

  /* ---------------- применение настроек ---------------- */
  function applySettings() {
    const r = document.documentElement.style;
    document.documentElement.dataset.theme = S.theme;
    r.setProperty('--rd-size', S.size + 'px');
    r.setProperty('--rd-lh', String(S.lh));
    r.setProperty('--rd-measure', S.width + 'rem');
    r.setProperty('--rd-family', FAMILIES[S.family] || FAMILIES.literata);
    r.setProperty('--rd-align', S.justify ? 'justify' : 'left');
    r.setProperty('--rd-indent', S.indent ? '1.6em' : '0');
    r.setProperty('--rd-gap', S.indent ? '0' : '.95em');
    r.setProperty('--warm', String(S.warm));
    document.body.classList.toggle('ruler-on', !!S.ruler);
    document.body.classList.toggle('focus-mode', !!S.focus);
    const t = $('#chapter-text');
    if (t) t.classList.toggle('on', !!S.hyph);
    syncControls();
  }
  function setSetting(key, val, quiet) {
    S[key] = val; saveS(); applySettings();
    if (!quiet && key === 'theme') {
      const t = THEMES.filter((x) => x.id === val)[0];
      toast('Оформление: ' + (t ? t.name : val));
    }
  }

  /* ---------------- уведомления ---------------- */
  let toastTimer = [];
  function toast(msg, opts) {
    opts = opts || {};
    const box = $('#toasts'); if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (opts.kind || '');
    el.innerHTML = '<span>' + esc(msg) + '</span>';
    if (opts.action) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = opts.action;
      b.addEventListener('click', () => { opts.onAction && opts.onAction(); close(); });
      el.appendChild(b);
    }
    box.appendChild(el);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    let done = false;
    function close() {
      if (done) return; done = true;
      el.classList.add('out'); setTimeout(() => el.remove(), 300);
    }
    const t = setTimeout(close, opts.ms || 4200);
    toastTimer.push(t);
    if (toastTimer.length > 12) { clearTimeout(toastTimer.shift()); }
    return close;
  }

  /* ---------------- общий каркас ---------------- */
  const NAV = [
    { href: 'index.html', label: 'Оглавление', page: 'home' },
    { href: 'personazhi.html', label: 'Персонажи', page: 'characters' },
    { href: 'slovar.html', label: 'Словарь', page: 'glossary' },
    { href: 'o-romane.html', label: 'О романе', page: 'about' },
    { href: 'zakladki.html', label: 'Закладки', page: 'bookmarks' }
  ];

  function buildChrome() {
    const page = document.body.dataset.page || '';
    const isReader = page === 'chapter';
    const cur = currentChapter();
    let readHref = cur.c.file;
    let readLabel = overall() > 0 ? 'Продолжить' : 'Читать';
    if (isReader) {
      const nx = chByN(Number(document.body.dataset.chapter) + 1);
      readHref = nx ? nx.file : 'zakladki.html';
      readLabel = nx ? 'Глава ' + nx.roman + ' →' : 'Тетрадь →';
    }

    const head = document.createElement('header');
    head.className = 'site-head';
    head.innerHTML =
      '<a class="brand" href="index.html"><span class="mono">БН</span><span><b>Большие надежды</b><span>Чарльз Диккенс · 1861</span></span></a>' +
      '<nav class="head-nav" aria-label="Разделы издания">' +
      NAV.map((n) => '<a href="' + n.href + '"' + (n.page === page ? ' aria-current="page"' : '') + '>' + n.label + '</a>').join('') +
      '</nav>' +
      '<div class="head-tools">' +
      '<div class="ring" id="head-ring" title="Прочитано"><svg viewBox="0 0 36 36"><circle class="bg" cx="18" cy="18" r="15.5"></circle><circle class="fg" cx="18" cy="18" r="15.5" stroke-dasharray="97.4" stroke-dashoffset="97.4"></circle></svg><b>0%</b></div>' +
      '<button class="icon-btn" id="btn-theme" type="button" title="Сменить оформление (T)" aria-label="Сменить оформление">' + ico('moon') + '</button>' +
      (isReader ? '<button class="icon-btn" id="btn-mark" type="button" title="Закладка на этом месте (B)" aria-label="Поставить закладку">' + ico('bookmark') + '</button>' : '') +
      (isReader ? '<button class="icon-btn rail-mobile-toggle" id="btn-rail" type="button" title="Настройки чтения" aria-label="Настройки чтения">' + ico('sliders') + '</button>' : '') +
      '<button class="icon-btn" id="btn-toc" type="button" title="Оглавление (G)" aria-label="Оглавление">' + ico('list') + '</button>' +
      '<a class="btn small head-read" href="' + readHref + '">' + readLabel + '</a>' +
      '</div>';
    document.body.appendChild(head);

    const line = document.createElement('div'); line.id = 'progress-line'; document.body.appendChild(line);
    const warm = document.createElement('div'); warm.id = 'warm-layer'; document.body.appendChild(warm);
    const ruler = document.createElement('div'); ruler.id = 'ruler'; document.body.appendChild(ruler);
    const toasts = document.createElement('div'); toasts.id = 'toasts'; toasts.setAttribute('aria-live', 'polite'); document.body.appendChild(toasts);

    const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.id = 'scrim'; document.body.appendChild(scrim);
    const drawer = document.createElement('aside');
    drawer.className = 'drawer'; drawer.id = 'drawer'; drawer.setAttribute('aria-label', 'Оглавление');
    drawer.innerHTML =
      '<div class="drawer-head"><h3>Оглавление</h3><button class="icon-btn" id="drawer-close" type="button" aria-label="Закрыть">' + ico('close') + '</button></div>' +
      '<div class="drawer-body" id="drawer-body"></div>';
    document.body.appendChild(drawer);

    const sel = document.createElement('div');
    sel.className = 'sel-bar'; sel.id = 'sel-bar';
    sel.innerHTML = '<button type="button" data-act="mark">' + ico('bookmark') + 'В закладки</button>' +
                    '<button type="button" data-act="copy">' + ico('copy') + 'Копировать</button>';
    document.body.appendChild(sel);

    const help = document.createElement('section');
    help.className = 'help-panel'; help.id = 'help';
    help.innerHTML = '<div class="wrap"><div class="sec-head" style="margin:0"><h2 style="font-size:24px">Клавиши чтения</h2>' +
      '<button class="btn ghost small" id="help-close" type="button">Закрыть</button></div>' +
      '<div class="help-grid">' +
      [['←  →', 'Предыдущая / следующая глава'], ['+  −', 'Размер шрифта'], ['T', 'Сменить оформление'],
       ['B', 'Закладка на этом месте'], ['G', 'Оглавление'], ['F', 'Режим сосредоточенности'],
       ['R', 'Линейка чтения'], ['P', 'Автопрокрутка'], ['?', 'Эта справка'], ['Esc', 'Закрыть панели']]
        .map((k) => '<div><span class="kbd">' + k[0] + '</span> ' + k[1] + '</div>').join('') +
      '</div></div>';
    document.body.appendChild(help);

    renderDrawer();

    $('#btn-toc').addEventListener('click', () => toggleDrawer());
    $('#drawer-close').addEventListener('click', () => toggleDrawer(false));
    scrim.addEventListener('click', () => { toggleDrawer(false); toggleRail(false); });
    $('#btn-theme').addEventListener('click', cycleTheme);
    $('#help-close').addEventListener('click', () => help.classList.remove('open'));
    const rb = $('#btn-rail'); if (rb) rb.addEventListener('click', () => toggleRail());
    const mb = $('#btn-mark'); if (mb) mb.addEventListener('click', () => markHere());

    window.addEventListener('scroll', () => {
      head.classList.toggle('stuck', window.scrollY > 12);
    }, { passive: true });
  }

  function renderDrawer() {
    const body = $('#drawer-body'); if (!body) return;
    const cur = currentChapter();
    const active = Number(document.body.dataset.chapter || 0);
    body.innerHTML =
      '<a class="btn" style="width:100%;justify-content:center;margin-bottom:18px" href="' + cur.c.file + '">' +
      (overall() > 0 ? 'Продолжить · глава ' + cur.c.roman : 'Начать чтение') + '</a>' +
      '<div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3);margin:6px 0 8px">Выпуск первый · Кентские болота</div>' +
      CHAPTERS.map((c) => {
        const r = P[c.n] || { pct: 0 };
        const pct = r.done ? 100 : Math.round(r.pct || 0);
        return '<a class="d-item" href="' + c.file + '"' + (c.n === active ? ' aria-current="true"' : '') + '>' +
          '<span class="rn">' + c.roman + '</span><span><b>' + esc(c.title) + '</b>' +
          '<small>' + minutes(c) + ' мин · ' + esc(c.place) + '</small></span>' +
          '<span class="pct">' + (r.done ? '✓' : pct ? pct + '%' : '—') + '</span></a>';
      }).join('') +
      '<div style="font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3);margin:22px 0 8px">Издание</div>' +
      NAV.filter((n) => n.page !== 'home').map((n) => '<a class="d-item" href="' + n.href + '"><span class="rn">§</span><span><b>' + n.label + '</b></span><span class="pct">→</span></a>').join('') +
      '<button class="btn ghost small" id="drawer-help" type="button" style="width:100%;justify-content:center;margin-top:18px">Клавиши чтения</button>';
    const hb = $('#drawer-help');
    if (hb) hb.addEventListener('click', () => { toggleDrawer(false); $('#help').classList.add('open'); });
  }

  function toggleDrawer(force) {
    const d = $('#drawer'), s = $('#scrim');
    const open = force === undefined ? !d.classList.contains('open') : force;
    if (open) renderDrawer();
    d.classList.toggle('open', open);
    const railEl = $('#rail');
    s.classList.toggle('on', open || !!(railEl && railEl.classList.contains('open')));
  }
  function toggleRail(force) {
    const r = $('#rail'); if (!r) return;
    const open = force === undefined ? !r.classList.contains('open') : force;
    r.classList.toggle('open', open);
    const s = $('#scrim');
    if (s) s.classList.toggle('on', open || $('#drawer').classList.contains('open'));
    const b = $('#btn-rail'); if (b) b.classList.toggle('on', open);
  }
  function cycleTheme() {
    const i = THEMES.findIndex((t) => t.id === S.theme);
    setSetting('theme', THEMES[(i + 1) % THEMES.length].id);
  }

  function setRing(pct) {
    const ring = $('#head-ring'); if (!ring) return;
    const c = 2 * Math.PI * 15.5;
    ring.querySelector('.fg').setAttribute('stroke-dasharray', c.toFixed(1));
    ring.querySelector('.fg').setAttribute('stroke-dashoffset', (c * (1 - clamp(pct, 0, 100) / 100)).toFixed(1));
    ring.querySelector('b').textContent = Math.round(pct) + '%';
  }

  /* ---------------- закладки ---------------- */
  function addBookmark(data) {
    B.unshift(data); saveB(); refreshBookmarkUI();
    return data;
  }
  function refreshBookmarkUI() {
    const page = document.body.dataset.page;
    if (page === 'bookmarks') renderBookmarksPage();
    const btn = $('#btn-mark');
    if (btn) {
      const n = Number(document.body.dataset.chapter);
      const has = B.some((b) => b.ch === n);
      btn.classList.toggle('on', has);
    }
    $$('[data-bm-ch]').forEach((b) => {
      const n = Number(b.dataset.bmCh);
      b.classList.toggle('on', B.some((x) => x.ch === n));
    });
    const cnt = $('#bm-count'); if (cnt) cnt.textContent = B.length;
  }
  function markHere() {
    const text = $('#chapter-text');
    if (!text) { window.location.href = 'zakladki.html'; return; }
    const n = Number(document.body.dataset.chapter);
    const p = paragraphAt();
    const txt = p && p.el ? p.el.textContent.replace('¶', '').trim() : '';
    const bm = addBookmark({
      id: n + '-' + Date.now(), ch: n, p: p ? p.i : 0, pct: Math.round(pctRead()),
      text: txt.slice(0, 320), ts: Date.now(), note: ''
    });
    toast('Закладка поставлена · глава ' + chByN(n).roman, {
      kind: 'ok', action: 'Отменить', onAction: () => { B = B.filter((x) => x.id !== bm.id); saveB(); refreshBookmarkUI(); }
    });
  }

  /* ---------------- читалка ---------------- */
  let article = null, paras = [], autoRAF = null, autoOn = false, lastT = 0, lastPct = -1, saveTimer = null;

  function pctRead() {
    if (!article) return 0;
    const top = article.getBoundingClientRect().top + window.scrollY;
    const h = article.offsetHeight || 1;
    return clamp(((window.scrollY + window.innerHeight - top) / h) * 100, 0, 100);
  }
  function paragraphAt() {
    if (!paras.length) return null;
    const y = window.scrollY + 90;
    let idx = 0;
    for (let i = 0; i < paras.length; i++) {
      const top = paras[i].getBoundingClientRect().top + window.scrollY;
      if (top <= y) idx = i; else break;
    }
    return { i: idx, el: paras[idx] };
  }

  function initReader() {
    article = $('#chapter-text');
    const n = Number(document.body.dataset.chapter);
    const meta = chByN(n);
    article.classList.add('text', 'hyph');

    wrapTerms(article);
    paras = $$('p', article);
    paras.forEach((p, i) => {
      p.id = 'p' + (i + 1);
      const a = document.createElement('a');
      a.className = 'anchor'; a.href = '#p' + (i + 1); a.textContent = '¶';
      a.title = 'Ссылка на абзац'; a.setAttribute('aria-label', 'Ссылка на абзац ' + (i + 1));
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const url = location.href.split('#')[0] + '#p' + (i + 1);
        history.replaceState(null, '', '#p' + (i + 1));
        copy(url, 'Ссылка на абзац скопирована');
      });
      p.appendChild(a);
    });

    // точные объёмы вместо оценочных
    const words = article.textContent.trim().split(/\s+/).length;
    const wc = $('#word-count'); if (wc) wc.textContent = plural(words, 'слово', 'слова', 'слов');
    const rt = $('#read-time'); if (rt) rt.textContent = Math.max(1, Math.round(words / 175)) + ' мин чтения';

    buildRail();
    applySettings();

    // восстановление позиции
    const hash = location.hash.match(/^#p(\d+)$/);
    const saved = P[n];
    if (hash) {
      const el = $('#p' + hash[1]);
      if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 60);
    } else if (saved && saved.pct > 4 && saved.pct < 97 && !saved.done) {
      setTimeout(() => {
        const top = article.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + (saved.pct / 100) * article.offsetHeight - window.innerHeight + 8);
        toast('Продолжаем с ' + Math.round(saved.pct) + '% главы', {
          action: 'С начала', onAction: () => window.scrollTo({ top: 0, behavior: 'smooth' })
        });
      }, 90);
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const pct = pctRead();
        $('#progress-line').style.width = pct + '%';
        setRing(pct);
        const left = $('#time-left');
        if (left) left.textContent = Math.max(0, Math.ceil((100 - pct) / 100 * (words / 175))) + ' мин до конца';
        if (Math.abs(pct - lastPct) > 0.7) {
          lastPct = pct;
          clearTimeout(saveTimer);
          saveTimer = setTimeout(() => {
            const p = paragraphAt();
            const prev = P[n] || {};
            P[n] = { pct: pct, p: p ? p.i : 0, done: prev.done || pct >= 98.5, ts: Date.now() };
            saveP();
            if (P[n].done && !prev.done) toast('Глава ' + meta.roman + ' прочитана', { kind: 'ok' });
          }, 400);
        }
      });
    }, { passive: true });

    // автопрокрутка: пауза при любом ручном движении
    ['wheel', 'touchstart', 'mousedown'].forEach((ev) =>
      window.addEventListener(ev, (e) => {
        const onButton = e.target && e.target.closest && e.target.closest('#c-auto');
        if (autoOn && !onButton) setAuto(false);
      }, { passive: true }));

    // выделение текста
    initSelection();

    // отметка о прочтении
    const done = $('#btn-done');
    if (done) {
      const sync = () => {
        const isDone = !!(P[n] && P[n].done);
        done.innerHTML = ico('check') + (isDone ? 'Прочитано' : 'Отметить прочитанным');
        done.classList.toggle('ghost', !isDone);
      };
      sync();
      done.addEventListener('click', () => {
        const cur = P[n] || { pct: 0, p: 0 };
        cur.done = !cur.done; cur.ts = Date.now();
        if (cur.done) cur.pct = 100;
        P[n] = cur; saveP(); sync(); renderDrawer();
        toast(cur.done ? 'Глава отмечена как прочитанная' : 'Отметка снята', { kind: cur.done ? 'ok' : '' });
      });
    }
    const top = $('#btn-top');
    if (top) top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const bmBtn = $('#btn-mark-page');
    if (bmBtn) bmBtn.addEventListener('click', markHere);

    // учёт времени чтения
    setInterval(() => {
      if (document.visibilityState === 'visible' && window.scrollY > 40) {
        ST.seconds = (ST.seconds || 0) + 5; write(K.st, ST);
      }
    }, 5000);

    setRing(pctRead());
    $('#progress-line').style.width = pctRead() + '%';
    refreshBookmarkUI();
  }

  /* --------- панель настроек --------- */
  function buildRail() {
    const rail = $('#rail'); if (!rail) return;
    rail.className = 'rail';
    rail.innerHTML =
      '<button class="btn small rail-close" id="c-close" type="button">Готово</button>' +
      '<h4>Настройка страницы</h4>' +
      '<div class="ctrl"><div class="ctrl-label"><span>Кегль</span><b id="v-size">' + S.size + ' px</b></div>' +
      '<input type="range" id="c-size" min="15" max="32" step="1" value="' + S.size + '" aria-label="Размер шрифта"></div>' +

      '<div class="ctrl"><div class="ctrl-label"><span>Интерлиньяж</span><b id="v-lh">' + S.lh.toFixed(2) + '</b></div>' +
      '<input type="range" id="c-lh" min="1.3" max="2.3" step="0.02" value="' + S.lh + '" aria-label="Межстрочный интервал"></div>' +

      '<div class="ctrl"><div class="ctrl-label"><span>Длина строки</span><b id="v-width">' + S.width + ' rem</b></div>' +
      '<input type="range" id="c-width" min="24" max="52" step="1" value="' + S.width + '" aria-label="Ширина полосы"></div>' +

      '<div class="ctrl"><div class="ctrl-label"><span>Гарнитура</span></div>' +
      '<div class="seg" id="c-family" role="group" aria-label="Гарнитура">' +
      [['literata', 'Литерата'], ['georgia', 'Georgia'], ['playfair', 'Антиква'], ['sans', 'Гротеск']]
        .map((f) => '<button type="button" data-v="' + f[0] + '" aria-pressed="' + (S.family === f[0]) + '">' + f[1] + '</button>').join('') +
      '</div></div>' +

      '<div class="ctrl"><div class="ctrl-label"><span>Оформление</span></div>' +
      '<div class="swatches" id="c-theme">' + THEMES.map((t) =>
        '<button type="button" class="swatch" data-v="' + t.id + '" aria-pressed="' + (S.theme === t.id) + '"><i style="background:' + t.c + '"></i>' + t.name + '</button>').join('') +
      '</div></div>' +

      '<div class="ctrl"><div class="ctrl-label"><span>Тёплый свет</span><b id="v-warm">' + S.warm + '%</b></div>' +
      '<input type="range" id="c-warm" min="0" max="100" step="1" value="' + S.warm + '" aria-label="Теплота экрана"></div>' +

      '<label class="switch"><span>Выключка по формату</span><input type="checkbox" id="c-justify"' + (S.justify ? ' checked' : '') + '><span class="track"></span></label>' +
      '<label class="switch"><span>Красная строка</span><input type="checkbox" id="c-indent"' + (S.indent ? ' checked' : '') + '><span class="track"></span></label>' +
      '<label class="switch"><span>Переносы</span><input type="checkbox" id="c-hyph"' + (S.hyph ? ' checked' : '') + '><span class="track"></span></label>' +
      '<label class="switch"><span>Линейка чтения</span><input type="checkbox" id="c-ruler"' + (S.ruler ? ' checked' : '') + '><span class="track"></span></label>' +
      '<label class="switch"><span>Сосредоточенность</span><input type="checkbox" id="c-focus"' + (S.focus ? ' checked' : '') + '><span class="track"></span></label>' +

      '<h4 style="margin-top:22px">Автопрокрутка</h4>' +
      '<div class="ctrl"><div class="ctrl-label"><span>Скорость</span><b id="v-speed">' + S.autoSpeed + ' пкс/с</b></div>' +
      '<input type="range" id="c-speed" min="12" max="150" step="2" value="' + S.autoSpeed + '" aria-label="Скорость автопрокрутки"></div>' +
      '<div class="rail-foot"><button class="btn small" id="c-auto" type="button">' + ico('play') + '<span>Пустить текст</span></button></div>' +

      '<div class="rail-foot" style="margin-top:14px"><button class="btn ghost small" id="c-reset" type="button">Сбросить всё</button>' +
      '<button class="btn ghost small" id="c-help" type="button">Клавиши</button></div>' +
      '<p class="rail-note">Настройки, закладки и место чтения хранятся только в этом браузере. <span id="time-left"></span></p>';

    const bind = (id, key, fmt, label) => {
      const inp = $('#' + id);
      inp.addEventListener('input', () => {
        const v = parseFloat(inp.value);
        setSetting(key, v, true);
        const out = $('#' + label); if (out) out.textContent = fmt(v);
      });
    };
    bind('c-size', 'size', (v) => v + ' px', 'v-size');
    bind('c-lh', 'lh', (v) => v.toFixed(2), 'v-lh');
    bind('c-width', 'width', (v) => v + ' rem', 'v-width');
    bind('c-warm', 'warm', (v) => v + '%', 'v-warm');
    bind('c-speed', 'autoSpeed', (v) => v + ' пкс/с', 'v-speed');

    $$('#c-family button').forEach((b) => b.addEventListener('click', () => setSetting('family', b.dataset.v, true)));
    $$('#c-theme button').forEach((b) => b.addEventListener('click', () => setSetting('theme', b.dataset.v)));
    [['c-justify', 'justify'], ['c-indent', 'indent'], ['c-hyph', 'hyph'], ['c-ruler', 'ruler'], ['c-focus', 'focus']]
      .forEach((p) => $('#' + p[0]).addEventListener('change', (e) => setSetting(p[1], e.target.checked, true)));

    $('#c-auto').addEventListener('click', () => setAuto(!autoOn));
    $('#c-help').addEventListener('click', () => { toggleRail(false); $('#help').classList.add('open'); });
    $('#c-close').addEventListener('click', () => toggleRail(false));
    $('#c-reset').addEventListener('click', () => {
      const before = Object.assign({}, S);
      setAuto(false);
      S = Object.assign({}, DEFAULTS); saveS(); applySettings(); buildRail();
      toast('Настройки сброшены', { action: 'Вернуть', onAction: () => { S = before; saveS(); applySettings(); buildRail(); } });
    });
  }

  function syncControls() {
    const set = (id, v) => { const e = $('#' + id); if (e) e.value = v; };
    set('c-size', S.size); set('c-lh', S.lh); set('c-width', S.width); set('c-warm', S.warm); set('c-speed', S.autoSpeed);
    const t = (id, v) => { const e = $('#' + id); if (e) e.textContent = v; };
    t('v-size', S.size + ' px'); t('v-lh', Number(S.lh).toFixed(2)); t('v-width', S.width + ' rem');
    t('v-warm', S.warm + '%'); t('v-speed', S.autoSpeed + ' пкс/с');
    $$('#c-family button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.family)));
    $$('#c-theme button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === S.theme)));
    [['c-justify', 'justify'], ['c-indent', 'indent'], ['c-hyph', 'hyph'], ['c-ruler', 'ruler'], ['c-focus', 'focus']]
      .forEach((p) => { const e = $('#' + p[0]); if (e) e.checked = !!S[p[1]]; });
    const th = $('#btn-theme');
    if (th) th.innerHTML = ico(S.theme === 'night' ? 'sun' : 'moon');
  }

  function setAuto(on) {
    const btn = $('#c-auto');
    autoOn = on;
    if (btn) {
      btn.innerHTML = ico(on ? 'pause' : 'play') + '<span>' + (on ? 'Остановить' : 'Пустить текст') + '</span>';
      btn.classList.toggle('ghost', on);
    }
    if (on) {
      lastT = 0;
      cancelAnimationFrame(autoRAF);
      autoRAF = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(autoRAF); autoRAF = null;
    }
  }
  function step(ts) {
    if (!autoOn) return;
    if (!lastT) lastT = ts;
    const dt = Math.min(0.05, (ts - lastT) / 1000); lastT = ts;
    window.scrollBy(0, S.autoSpeed * dt);
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
      setAuto(false); toast('Глава дочитана до конца', { kind: 'ok' }); return;
    }
    autoRAF = requestAnimationFrame(step);
  }

  /* --------- словарь в тексте --------- */
  function wrapTerms(root) {
    const ps = $$('p', root);
    GLOSSARY.forEach((g) => {
      let done = false;
      for (let i = 0; i < ps.length && !done; i++) {
        const walker = document.createTreeWalker(ps[i], NodeFilter.SHOW_TEXT, null);
        let node;
        while ((node = walker.nextNode())) {
          const txt = node.nodeValue;
          const letters = /[А-Яа-яЁё]/;
          let hit = -1, len = 0;
          g.forms.forEach((f) => {
            const idx = txt.toLowerCase().indexOf(f.toLowerCase());
            if (idx < 0) return;
            if (idx > 0 && letters.test(txt[idx - 1])) return;
            if (hit < 0 || idx < hit) { hit = idx; len = f.length; }
          });
          if (hit < 0) continue;
          while (hit + len < txt.length && letters.test(txt[hit + len])) len++;
          const before = txt.slice(0, hit), mid = txt.slice(hit, hit + len), after = txt.slice(hit + len);
          const span = document.createElement('span');
          span.className = 'term'; span.dataset.term = g.id; span.textContent = mid;
          span.setAttribute('role', 'button'); span.tabIndex = 0;
          const frag = document.createDocumentFragment();
          if (before) frag.appendChild(document.createTextNode(before));
          frag.appendChild(span);
          if (after) frag.appendChild(document.createTextNode(after));
          node.parentNode.replaceChild(frag, node);
          done = true; break;
        }
      }
    });
    root.addEventListener('click', (e) => {
      const t = e.target.closest('.term');
      if (t) { e.preventDefault(); showTerm(t); }
    });
    root.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('term')) { e.preventDefault(); showTerm(e.target); }
    });
  }
  let popEl = null;
  function showTerm(target) {
    closeTerm();
    const g = GLOSSARY.filter((x) => x.id === target.dataset.term)[0]; if (!g) return;
    popEl = document.createElement('div');
    popEl.className = 'term-pop';
    popEl.innerHTML = '<b>' + esc(g.term) + '</b><p>' + esc(g.def) + '</p><a href="slovar.html#' + g.id + '">Весь словарь →</a>';
    document.body.appendChild(popEl);
    const r = target.getBoundingClientRect();
    const w = popEl.offsetWidth, h = popEl.offsetHeight;
    let left = clamp(r.left + r.width / 2 - w / 2, 12, window.innerWidth - w - 12);
    let top = r.top - h - 12;
    if (top < 70) top = r.bottom + 12;
    popEl.style.left = (left + window.scrollX) + 'px';
    popEl.style.top = (top + window.scrollY) + 'px';
    requestAnimationFrame(() => popEl && popEl.classList.add('show'));
    setTimeout(() => document.addEventListener('click', outsideTerm), 0);
  }
  function outsideTerm(e) { if (popEl && !popEl.contains(e.target) && !e.target.classList.contains('term')) closeTerm(); }
  function closeTerm() {
    document.removeEventListener('click', outsideTerm);
    if (popEl) { popEl.remove(); popEl = null; }
  }

  /* --------- выделение → закладка --------- */
  function initSelection() {
    const bar = $('#sel-bar');
    let selText = '', selTimer = null;
    document.addEventListener('selectionchange', () => {
      clearTimeout(selTimer);
      selTimer = setTimeout(() => {
        const s = window.getSelection();
        if (!s || s.isCollapsed || !s.rangeCount) { bar.classList.remove('show'); return; }
        const txt = s.toString().trim();
        if (txt.length < 6 || !article.contains(s.anchorNode)) { bar.classList.remove('show'); return; }
        selText = txt;
        const r = s.getRangeAt(0).getBoundingClientRect();
        bar.classList.add('show');
        const bw = bar.offsetWidth;
        bar.style.left = clamp(r.left + r.width / 2 - bw / 2, 10, window.innerWidth - bw - 10) + 'px';
        bar.style.top = Math.max(66, r.top - 48) + 'px';
      }, 180);
    });
    bar.addEventListener('mousedown', (e) => e.preventDefault());
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const n = Number(document.body.dataset.chapter);
      if (b.dataset.act === 'copy') {
        copy(selText, 'Отрывок скопирован');
      } else {
        const p = paragraphAt();
        const bm = addBookmark({ id: n + '-' + Date.now(), ch: n, p: p ? p.i : 0, pct: Math.round(pctRead()), text: selText.slice(0, 400), ts: Date.now() });
        toast('Отрывок в закладках', { kind: 'ok', action: 'Отменить', onAction: () => { B = B.filter((x) => x.id !== bm.id); saveB(); refreshBookmarkUI(); } });
      }
      bar.classList.remove('show');
      window.getSelection().removeAllRanges();
    });
    window.addEventListener('scroll', () => bar.classList.remove('show'), { passive: true });
  }

  function copy(text, msg) {
    const done = () => toast(msg, { kind: 'ok' });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallback());
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('Не удалось скопировать', { kind: 'warn' }); }
      ta.remove();
    }
  }

  /* ---------------- главная ---------------- */
  function initHome() {
    const cur = currentChapter();
    const cont = $('#btn-continue');
    if (cont) {
      const started = overall() > 0;
      cont.href = cur.c.file + (cur.r && cur.r.p > 0 && cur.r.pct > 4 ? '#p' + (cur.r.p + 1) : '');
      cont.innerHTML = ico('book') + (started ? 'Продолжить · глава ' + cur.c.roman + ', ' + Math.round(cur.r.pct || 0) + '%' : 'Начать чтение');
    }
    $$('[data-ch]').forEach((card) => {
      const n = Number(card.dataset.ch);
      const r = P[n] || { pct: 0 };
      const pct = r.done ? 100 : Math.round(r.pct || 0);
      const bar = $('.mini-bar i', card); if (bar) bar.style.width = pct + '%';
      const pill = $('.state-pill', card);
      if (pill) {
        pill.className = 'state-pill ' + (r.done ? 'done' : pct > 0 ? 'reading' : '');
        pill.textContent = r.done ? 'Прочитано' : pct > 0 ? pct + '% прочитано' : 'Не начато';
      }
    });
    $$('[data-bm-ch]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      const n = Number(b.dataset.bmCh);
      const existing = B.filter((x) => x.ch === n);
      if (existing.length) {
        const removed = existing.slice();
        B = B.filter((x) => x.ch !== n); saveB(); refreshBookmarkUI();
        toast('Закладки главы убраны', { action: 'Вернуть', onAction: () => { B = removed.concat(B); saveB(); refreshBookmarkUI(); } });
      } else {
        const c = chByN(n);
        addBookmark({ id: n + '-' + Date.now(), ch: n, p: 0, pct: 0, text: c.quote, ts: Date.now() });
        toast('Глава ' + c.roman + ' в закладках', { kind: 'ok' });
      }
    }));
    const ov = $('#stat-progress'); if (ov) ov.textContent = overall() + '%';
    const ovb = $('#stat-progress-bar'); if (ovb) ovb.style.width = overall() + '%';
    const mins = $('#stat-minutes'); if (mins) mins.textContent = Math.round((ST.seconds || 0) / 60);
    const bmc = $('#stat-bm'); if (bmc) bmc.textContent = B.length;
    const total = CHAPTERS.reduce((a, c) => a + c.words, 0);
    const tw = $('#stat-words'); if (tw) tw.textContent = (total / 1000).toFixed(1).replace('.', ',') + ' тыс.';
    const tm = $('#stat-time'); if (tm) tm.textContent = Math.round(total / 175) + ' мин';
    setRing(overall());
    $('#progress-line').style.width = overall() + '%';
    initSearch();
    refreshBookmarkUI();
  }

  function searchIndex() {
    const idx = [];
    CHAPTERS.forEach((c) => idx.push({
      group: 'Главы', title: 'Глава ' + c.roman + '. ' + c.title, text: c.summary + ' ' + c.place + ' ' + c.time, href: c.file
    }));
    CHARACTERS.forEach((p) => idx.push({
      group: 'Персонажи', title: p.name, text: p.role + '. ' + p.text, href: 'personazhi.html#' + encodeURIComponent(p.name)
    }));
    GLOSSARY.forEach((g) => idx.push({ group: 'Словарь', title: g.term, text: g.def, href: 'slovar.html#' + g.id }));
    CHAPTERS.forEach((c) => idx.push({ group: 'Цитаты', title: '«' + c.quote + '»', text: 'Глава ' + c.roman + '. ' + c.title, href: c.file }));
    return idx;
  }
  function initSearch() {
    const input = $('#search'); if (!input) return;
    const box = $('#search-results');
    const idx = searchIndex();
    const clear = $('#search-clear');
    const hl = (s, q) => esc(s).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
    function run() {
      const q = input.value.trim();
      clear.style.display = q ? 'block' : 'none';
      if (q.length < 2) { box.innerHTML = ''; return; }
      const hits = idx.filter((i) => (i.title + ' ' + i.text).toLowerCase().indexOf(q.toLowerCase()) >= 0).slice(0, 14);
      if (!hits.length) { box.innerHTML = '<div class="empty-note">Ничего не нашлось. Попробуйте «паштет», «подпилок», «Памблчук» или «баржа».</div>'; return; }
      let html = '', lastGroup = '';
      hits.forEach((h) => {
        if (h.group !== lastGroup) { html += '<div class="sr-group">' + h.group + '</div>'; lastGroup = h.group; }
        html += '<a class="sr-item" href="' + h.href + '"><b>' + hl(h.title, q) + '</b><span>' + hl(h.text.slice(0, 150), q) + '…</span></a>';
      });
      box.innerHTML = html;
    }
    input.addEventListener('input', run);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const first = $('.sr-item', box); if (first) location.href = first.href; }
      if (e.key === 'Escape') { input.value = ''; run(); }
    });
    clear.addEventListener('click', () => { input.value = ''; run(); input.focus(); });
  }

  /* ---------------- страница закладок ---------------- */
  function renderBookmarksPage() {
    const grid = $('#bm-grid'); if (!grid) return;
    const filter = $('#bm-filter') ? $('#bm-filter').value : 'all';
    const sort = $('#bm-sort') ? $('#bm-sort').value : 'new';
    let list = B.slice();
    if (filter !== 'all') list = list.filter((b) => b.ch === Number(filter));
    list.sort(sort === 'new' ? (a, b) => b.ts - a.ts : (a, b) => (a.ch - b.ch) || (a.p - b.p));

    $('#bm-total').textContent = B.length;
    $('#bm-progress').textContent = overall() + '%';
    $('#bm-min').textContent = Math.round((ST.seconds || 0) / 60);
    $('#bm-done').textContent = CHAPTERS.filter((c) => P[c.n] && P[c.n].done).length;

    if (!list.length) {
      grid.innerHTML = '<div class="empty-note" style="grid-column:1/-1">Здесь появятся отмеченные места. Откройте любую главу, выделите фразу — и нажмите «В закладки». Или поставьте закладку клавишей <span class="kbd">B</span>.</div>';
    } else {
      grid.innerHTML = list.map((b) => {
        const c = chByN(b.ch) || CHAPTERS[0];
        const d = new Date(b.ts);
        const date = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + ', ' + d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        return '<article class="bm-card"><div class="bm-meta"><span>Глава ' + c.roman + ' · ' + (b.pct || 0) + '%</span><span>' + date + '</span></div>' +
          '<blockquote>' + esc(b.text || c.quote) + '</blockquote>' +
          '<div style="font-size:12.5px;color:var(--ink-3)">' + esc(c.title) + '</div>' +
          '<div class="bm-act"><a class="btn small" href="' + c.file + '#p' + ((b.p || 0) + 1) + '">Открыть место</a>' +
          '<button class="btn ghost small" data-copy="' + esc(b.id) + '" type="button">Копировать</button>' +
          '<button class="icon-btn" data-del="' + esc(b.id) + '" type="button" title="Удалить">' + ico('trash') + '</button></div></article>';
      }).join('');
    }

    $$('[data-del]', grid).forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.del, removed = B.filter((x) => x.id === id)[0];
      B = B.filter((x) => x.id !== id); saveB(); renderBookmarksPage();
      toast('Закладка удалена', { action: 'Вернуть', onAction: () => { B.unshift(removed); saveB(); renderBookmarksPage(); } });
    }));
    $$('[data-copy]', grid).forEach((btn) => btn.addEventListener('click', () => {
      const b = B.filter((x) => x.id === btn.dataset.copy)[0];
      if (b) copy('«' + b.text + '» — Чарльз Диккенс, «Большие надежды», глава ' + (chByN(b.ch) || CHAPTERS[0]).roman, 'Цитата скопирована');
    }));

    const tb = $('#progress-body');
    if (tb) {
      tb.innerHTML = CHAPTERS.map((c) => {
        const r = P[c.n] || { pct: 0 };
        const pct = r.done ? 100 : Math.round(r.pct || 0);
        return '<tr><td style="font-family:var(--display);color:var(--brass);font-size:18px">' + c.roman + '</td>' +
          '<td><a href="' + c.file + '">' + esc(c.title) + '</a><div style="font-size:12px;color:var(--ink-3);margin-top:3px" class="hide-sm">' + esc(c.place) + '</div></td>' +
          '<td><div class="pt-bar"><i style="width:' + pct + '%"></i></div></td>' +
          '<td style="font-variant-numeric:tabular-nums;color:var(--ink-2)">' + pct + '%</td>' +
          '<td class="hide-sm"><span class="state-pill ' + (r.done ? 'done' : pct ? 'reading' : '') + '">' + (r.done ? 'Прочитано' : pct ? 'Читаю' : 'Не начато') + '</span></td>' +
          '<td><button class="btn ghost small" data-reset="' + c.n + '" type="button">Сбросить</button></td></tr>';
      }).join('');
      $$('[data-reset]', tb).forEach((btn) => btn.addEventListener('click', () => {
        const n = Number(btn.dataset.reset), old = P[n];
        if (!old) { toast('Эта глава ещё не открывалась'); return; }
        delete P[n]; saveP(); renderBookmarksPage();
        toast('Прогресс главы сброшен', { action: 'Вернуть', onAction: () => { P[n] = old; saveP(); renderBookmarksPage(); } });
      }));
    }
    setRing(overall());
    $('#progress-line').style.width = overall() + '%';
  }

  function initBookmarksPage() {
    const f = $('#bm-filter');
    if (f) {
      f.innerHTML = '<option value="all">Все главы</option>' + CHAPTERS.map((c) => '<option value="' + c.n + '">Глава ' + c.roman + '</option>').join('');
      f.addEventListener('change', renderBookmarksPage);
    }
    const s = $('#bm-sort'); if (s) s.addEventListener('change', renderBookmarksPage);
    const ex = $('#bm-export');
    if (ex) ex.addEventListener('click', () => {
      const data = { book: 'Большие надежды', exported: new Date().toISOString(), bookmarks: B, progress: P, settings: S };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'bolshie-nadezhdy-zakladki.json';
      document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      toast('Файл закладок сохранён', { kind: 'ok' });
    });
    const imp = $('#bm-import');
    if (imp) imp.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0]; if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const data = JSON.parse(fr.result);
          if (Array.isArray(data.bookmarks)) {
            const ids = {}; B.forEach((b) => ids[b.id] = 1);
            data.bookmarks.forEach((b) => { if (!ids[b.id]) B.push(b); });
            B.sort((a, b) => b.ts - a.ts); saveB();
          }
          if (data.progress) { Object.keys(data.progress).forEach((k) => { if (!P[k]) P[k] = data.progress[k]; }); saveP(); }
          renderBookmarksPage();
          toast('Закладки загружены', { kind: 'ok' });
        } catch (err) { toast('Файл не похож на закладки издания', { kind: 'warn' }); }
      };
      fr.readAsText(file);
      e.target.value = '';
    });
    const clr = $('#bm-clear');
    if (clr) clr.addEventListener('click', () => {
      if (!B.length) { toast('Закладок пока нет'); return; }
      const old = B.slice();
      B = []; saveB(); renderBookmarksPage();
      toast('Все закладки удалены', { kind: 'warn', action: 'Вернуть', ms: 7000, onAction: () => { B = old; saveB(); renderBookmarksPage(); } });
    });
    renderBookmarksPage();
  }

  /* ---------------- словарь ---------------- */
  function initGlossaryPage() {
    const grid = $('#gl-grid'); if (!grid) return;
    const kinds = ['все'].concat(GLOSSARY.map((g) => g.kind).filter((v, i, a) => a.indexOf(v) === i));
    const row = $('#gl-filters');
    row.innerHTML = kinds.map((k, i) => '<button type="button" data-k="' + k + '" aria-pressed="' + (i === 0) + '">' + k[0].toUpperCase() + k.slice(1) + '</button>').join('');
    let active = 'все', q = '';
    function render() {
      const list = GLOSSARY.filter((g) => (active === 'все' || g.kind === active) &&
        (!q || (g.term + ' ' + g.def).toLowerCase().indexOf(q) >= 0));
      $('#gl-count').textContent = plural(list.length, 'статья', 'статьи', 'статей');
      grid.innerHTML = list.length ? list.map((g) =>
        '<article class="gl-item" id="' + g.id + '"><h3>' + esc(g.term) + ' <small>' + esc(g.kind) + '</small></h3>' +
        '<p>' + esc(g.def) + '</p><a class="src" href="' + chByN(g.ch).file + '">Впервые · глава ' + chByN(g.ch).roman + ' →</a></article>').join('')
        : '<div class="empty-note" style="grid-column:1/-1">По этому запросу статей нет.</div>';
    }
    row.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      active = b.dataset.k;
      $$('button', row).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
    });
    const inp = $('#gl-search');
    inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); render(); });
    render();
    if (location.hash) {
      const t = $(location.hash);
      if (t) setTimeout(() => t.scrollIntoView({ block: 'center' }), 120);
    }
  }

  /* ---------------- персонажи ---------------- */
  function initCharactersPage() {
    const grid = $('#ch-grid'); if (!grid) return;
    const groups = ['Все'].concat(CHARACTERS.map((c) => c.group).filter((v, i, a) => a.indexOf(v) === i));
    const row = $('#ch-filters');
    row.innerHTML = groups.map((g, i) => '<button type="button" data-g="' + g + '" aria-pressed="' + (i === 0) + '">' + g + '</button>').join('');
    let active = 'Все';
    function render() {
      const list = CHARACTERS.filter((c) => active === 'Все' || c.group === active);
      grid.innerHTML = list.map((c) =>
        '<article class="person" data-c="' + c.color + '" id="' + encodeURIComponent(c.name) + '">' +
        '<div class="mono">' + esc(c.mono) + '</div><div><h3>' + esc(c.name) + '</h3>' +
        '<div class="role">' + esc(c.role) + ' · ' + esc(c.group) + '</div>' +
        '<p>' + esc(c.text) + '</p><div class="line">«' + esc(c.quote) + '»</div>' +
        '<div class="where">Появляется: ' + c.ch.map((n) => '<a href="' + chByN(n).file + '">' + chByN(n).roman + '</a>').join('') + '</div>' +
        '</div></article>').join('');
    }
    row.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      active = b.dataset.g;
      $$('button', row).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      render();
      if (location.hash) history.replaceState(null, '', location.pathname);
    });
    render();
    if (location.hash) {
      const t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(() => t.scrollIntoView({ block: 'center' }), 120);
    }
  }

  /* ---------------- общее ---------------- */
  function initReveals() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .06 });
    els.forEach((e, i) => { e.style.transitionDelay = Math.min(i % 6, 5) * 60 + 'ms'; io.observe(e); });
  }

  function initKeys() {
    document.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
      const page = document.body.dataset.page;
      const n = Number(document.body.dataset.chapter || 0);
      if (e.key === 'Escape') { toggleDrawer(false); toggleRail(false); closeTerm(); $('#help').classList.remove('open'); $('#sel-bar').classList.remove('show'); return; }
      if (e.key === '?' || (e.key === '/' && e.shiftKey)) { e.preventDefault(); $('#help').classList.toggle('open'); return; }
      if (e.key === '/') { const s = $('#search'); if (s) { e.preventDefault(); s.focus(); } return; }
      const k = e.key.toLowerCase();
      if (k === 't' || k === 'е') { cycleTheme(); return; }
      if (k === 'g' || k === 'п') { e.preventDefault(); toggleDrawer(); return; }
      if (k === 'f' || k === 'а') { setSetting('focus', !S.focus, true); toast(S.focus ? 'Режим сосредоточенности' : 'Обычный вид'); return; }
      if (k === 'r' || k === 'к') { setSetting('ruler', !S.ruler, true); return; }
      if ((k === 'b' || k === 'и') && page === 'chapter') { markHere(); return; }
      if ((k === 'p' || k === 'з') && page === 'chapter') { e.preventDefault(); setAuto(!autoOn); return; }
      if (e.key === '+' || e.key === '=') { e.preventDefault(); setSetting('size', clamp(S.size + 1, 15, 32), true); return; }
      if (e.key === '-' || e.key === '_') { e.preventDefault(); setSetting('size', clamp(S.size - 1, 15, 32), true); return; }
      if (page === 'chapter' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const target = e.key === 'ArrowRight' ? chByN(n + 1) : chByN(n - 1);
        if (target) { e.preventDefault(); location.href = target.file; }
        else if (e.key === 'ArrowRight') { e.preventDefault(); location.href = 'zakladki.html'; }
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (!S.ruler) return;
      const r = $('#ruler'); if (r) r.style.top = (e.clientY - 17) + 'px';
    }, { passive: true });
  }

  function initFooter() {
    const f = $('#foot'); if (!f) return;
    f.className = 'site-foot';
    f.innerHTML = '<div class="wrap"><div class="foot-grid">' +
      '<div><h4>Большие надежды</h4><p>Чарльз Диккенс, 1860–1861. Роман воспитания, впервые выходивший еженедельными выпусками в журнале «Круглый год». Выпуск первый — «Кентские болота», главы I–VI.</p></div>' +
      '<div><h4>Издание</h4><div class="foot-links">' + NAV.map((n) => '<a href="' + n.href + '">' + n.label + '</a>').join('') + '</div></div>' +
      '<div><h4>Чтение</h4><div class="foot-links">' +
      '<a href="' + currentChapter().c.file + '">Продолжить чтение</a>' +
      '<a href="zakladki.html">Мои закладки</a>' +
      '<a href="#" id="foot-help">Клавиши и подсказки</a>' +
      '<a href="#" id="foot-theme">Сменить оформление</a></div></div>' +
      '</div><div class="foot-bottom"><span>Текст в общественном достоянии · классический русский перевод</span>' +
      '<span>Настройки и закладки хранятся в вашем браузере</span></div></div>';
    $('#foot-help').addEventListener('click', (e) => { e.preventDefault(); $('#help').classList.add('open'); });
    $('#foot-theme').addEventListener('click', (e) => { e.preventDefault(); cycleTheme(); });
  }

  /* ---------------- запуск ---------------- */
  function boot() {
    buildChrome();
    initFooter();
    applySettings();
    const page = document.body.dataset.page;
    if (page === 'chapter') initReader();
    else if (page === 'home') initHome();
    else if (page === 'bookmarks') initBookmarksPage();
    else if (page === 'glossary') initGlossaryPage();
    else if (page === 'characters') initCharactersPage();
    if (page !== 'chapter') { setRing(overall()); $('#progress-line').style.width = overall() + '%'; }
    initReveals();
    initKeys();
    window.addEventListener('resize', () => { closeTerm(); });
  }

  window.GE = {
    CHAPTERS: CHAPTERS, GLOSSARY: GLOSSARY, CHARACTERS: CHARACTERS, ICONS: ICONS, VIGNETTES: VIGNETTES,
    toast: toast, vignette: (k) => '<svg viewBox="0 0 96 60" aria-hidden="true">' + (VIGNETTES[k] || '') + '</svg>',
    ico: ico, minutes: minutes, chByN: chByN
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();