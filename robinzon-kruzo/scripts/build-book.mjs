/*
 * Генератор многостраничного издания «Робинзон Крузо».
 * Источник текста — Викитека, перевод М. А. Шишмарёвой (общественное достояние).
 * Запуск: node scripts/build-book.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'sources', 'ws-shishmaryova.json');
const OUT_GLAVY = path.join(ROOT, 'public', 'glavy');
const OUT_JS = path.join(ROOT, 'public', 'assets', 'js');

fs.mkdirSync(OUT_GLAVY, { recursive: true });
fs.mkdirSync(OUT_JS, { recursive: true });

const json = JSON.parse(fs.readFileSync(SRC, 'utf8'));
let WT = json.parse.wikitext['*'];

/* ------------------------------------------------------------------ */
/* Очистка и разбор виkitexтa                                          */
/* ------------------------------------------------------------------ */

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inlineToHtml(input) {
  let t = String(input || '');
  // вложенные шаблоны реплик
  t = t.replace(/\{\{Razr2\|([^}]+)\}\}/g, '$1');
  // оставшиеся шаблоны
  t = t.replace(/\{\{[^}]*\}\}/g, '');
  // сноски и исходные html-теги
  t = t.replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '');
  t = t.replace(/<ref[^>]*\/>/g, '');
  t = t.replace(/<[^>]+>/g, '');
  // вики-ссылки
  t = t.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1');
  t = t.replace(/\[\[([^\]]*)\]\]/g, '$1');
  t = t.replace(/\[https?:\/\/\S+\s+([^\]]*)\]/g, '$1');
  // типографика
  t = t.replace(/ /g, ' ');
  // курсив/жир -> маркеры
  t = t.replace(/'''''([^']*?)'''''/g, '\u0001s$1\u0002');
  t = t.replace(/'''([^']*?)'''/g, '\u0001b$1\u0002');
  t = t.replace(/''([^']*?)''/g, '\u0001i$1\u0002');
  t = escapeHtml(t);
  t = t
    .replace(/\u0001s(.*?)\u0002/g, '<strong><em>$1</em></strong>')
    .replace(/\u0001b(.*?)\u0002/g, '<strong>$1</strong>')
    .replace(/\u0001i(.*?)\u0002/g, '<em>$1</em>');
  return t.replace(/\s+/g, ' ').trim();
}

function plainText(input) {
  return inlineToHtml(input).replace(/<[^>]+>/g, '');
}

/* Разбор таблицы «Зло / Добро» */
function parseTable(wiki) {
  const rows = [];
  const chunks = wiki.split(/^\|-/m);
  for (const chunk of chunks) {
    const cells = [];
    const cellRe = /(?:^|\n)\s*\|(?!-)\s*([^\n]*)/g;
    let m;
    while ((m = cellRe.exec(chunk))) {
      let line = m[1];
      // атрибуты ячейки отделяются дополнительной вертикальной чертой
      const attrSplit = line.match(/^[^|]*?=\s*"[^"]*"\s*\|\s*([\s\S]*)$/);
      if (attrSplit) line = attrSplit[1];
      cells.push(plainText(line));
    }
    if (cells.length) rows.push(cells);
  }
  return rows;
}

/* Убираем служебный шаблон «Отексте» */
WT = WT.replace(/\{\{Отексте[\s\S]*?\n\}\}\s*/, '');
/* Эпиграф (длинное оригинальное заглавие) сохраняем в мету */
const epigraphMatch = WT.match(/\{\{эпиграф\|[^|]*\|([\s\S]*?)\}\}/);
const META = { fullTitle: epigraphMatch ? plainText(epigraphMatch[1]) : '' };
WT = WT.replace(/\{\{эпиграф\|[^|]*\|[\s\S]*?\}\}\s*/, '');
/* Отрезаем раздел примечаний и категории */
WT = WT.split('{{примечания')[0];

/* Таблицы -> плейсхолдеры */
const tables = [];
WT = WT.replace(/\{\|[\s\S]*?\|\}/g, (m) => {
  tables.push(parseTable(m));
  return `\n@@TABLE${tables.length - 1}@@\n`;
});

/* Блоки-сигналы */
WT = WT.replace(/<blockquote>/g, '\n@@BQON@@\n').replace(/<\/blockquote>/g, '\n@@BQOFF@@\n');
WT = WT.replace(/\{\{h3\|([^}|]+)[^}]*\}\}/g, '\n@@H3@@$1\n');
WT = WT.replace(/\{\{Razr2\|([^}]+)\}\}/g, '\n@@SPK@@$1@@ ');

const rawLines = WT.split('\n').map((l) => l.trim()).filter(Boolean);
const blocks = [];
let quote = false;
for (let line of rawLines) {
  if (line === '@@BQON@@') { quote = true; continue; }
  if (line === '@@BQOFF@@') { quote = false; continue; }
  let m;
  if ((m = line.match(/^@@TABLE(\d+)@@$/))) {
    blocks.push({ type: 'ledger', rows: tables[Number(m[1])], quote: false });
    continue;
  }
  if ((m = line.match(/^@@H3@@(.*)$/))) {
    blocks.push({ type: 'h3', text: plainText(m[1]), quote });
    continue;
  }
  let speaker = null;
  if ((m = line.match(/^@@SPK@@([^@]+)@@\s*\.?\s*([\s\S]*)$/))) {
    speaker = m[1].trim() === 'Господин' ? 'Робинзон' : m[1].trim();
    line = m[2];
  }
  const html = inlineToHtml(line);
  const text = html.replace(/<[^>]+>/g, '');
  if (!text) continue;
  blocks.push({ type: 'p', speaker, html, text, quote });
}

/* ------------------------------------------------------------------ */
/* План издания: 30 глав, 5 частей                                     */
/* ------------------------------------------------------------------ */

const PARTS = [
  { name: 'Бегство за море', img: 'part-1.jpg', blurb: 'Йорк, отчий дом и первый побег: шторм, Гвинея, плен у мавров и Бразилия.' },
  { name: 'Остров отчаяния', img: 'part-2.jpg', blurb: 'Крушение, плот с припасами, крепость, календарь, дневник, болезнь и первые походы по острову.' },
  { name: 'Хозяин острова', img: 'part-3.jpg', blurb: 'Гончарный круг и хлеб, челны и кожаный костюм, козье стадо и первый человеческий след.' },
  { name: 'Пятница', img: 'part-4.jpg', blurb: 'Людоеды и гибнущий корабль, спасение Пятницы, разговоры о Боге и битва у костра.' },
  { name: 'Парус домой', img: 'part-5.jpg', blurb: 'Английские мятежники, капитан и возвращение: Лиссабон, Пиренеи и финал.' },
];

const CHAPTERS = [
  { t: 'Семья Робинзона и побег из родного Йорка', a: { first: true }, tags: ['Йорк', 'отец Робинзона', '1 сентября 1651'],
    dek: 'Третьего сына зажиточного бременца манит море. Отец произносит пророческую речь о золотой середине — и всё же в недобрый час 1 сентября 1651 года Робинзон всходит на корабль.' },
  { t: 'Первый шторм и удачное плавание в Гвинею', a: { find: 'На шестой день по выходе в море' }, tags: ['Ярмут', 'шторм', 'Лондон', 'Гвинея'],
    dek: 'Жесточайший шторм у ярмутского рейда, обет, тут же забытый, и знакомство с капитаном, которое превращает юного беглеца в купца, торгующего с Гвинеей.' },
  { t: 'Плен у мавров и бегство с Ксури', a: { find: 'Так как мой новый хозяин' }, tags: ['Сале', 'мавры', 'Ксури', 'побег'],
    dek: 'Корабль захвачен сальскими корсарами; Робинзон становится рабом. Рыбацкая хитрость, лодка с провизией и верный мальчик Ксури — впереди открытый океан.' },
  { t: 'Встреча с дикарями и португальский капитан', a: { find: 'Невозможно описать, что за адский рев и вой' }, tags: ['африканский берег', 'дикари', 'лев', 'португальский капитан'],
    dek: 'Выстрелы из ружья удивляют береговых жителей, ночной лев ревёт у борта, а на горизонте появляется португальское судно, которое возвращает Робинзону свободу и надежду.' },
  { t: 'Жизнь в Бразилии и роковой рейс к Гвинее', a: { find: 'Закупив на все мои сто фунтов английских товаров' }, tags: ['Бразилия', 'плантация', 'работорговля', 'кораблекрушение'],
    dek: 'Бразилия, плантация и быстрое богатство. Но жажда приключений гонит Робинзона в новый рейс — и буря уносит корабль к берегам неведомого острова.' },
  { t: 'Крушение и первые часы на необитаемом берегу', a: { find: 'Очутившись на земле целым и невредимым' }, tags: ['Остров отчаяния', '30 сентября 1659', 'бухта'],
    dek: 'Волна выносит его на камни единственным живым. Ночь на ветвистом дереве, страх и благодарность — впереди двадцать восемь лет одинокой жизни.' },
  { t: 'Плот: переправа припасов с погибшего корабля', a: { find: 'Прежде всего мне нужна была лодка' }, tags: ['плот', 'ящики', 'оружие', 'порох'],
    dek: 'Отлив обнажает севший на мель корабль. Робинзон строит плот за плотом и переправляет на берег всё, что может спасти: ружья, порох, инструменты, парус и даже деньги.' },
  { t: 'Палатка и крепость: первый дом Робинзона', a: { find: 'После довольно долгих поисков я нашел' }, tags: ['палатка', 'крепость', 'пещера', 'гамак'],
    dek: 'На скате холма появляется площадка с полукругом кольев, канатная изгородь и пещера-кладовая. Дом должен защищать и от дикарей, и от непогоды.' },
  { t: 'Календарь и таблица добра и зла', a: { find: 'окончательно основался в своем новом жилище' }, tags: ['календарь', 'столб', 'Добро и Зло', 'размышления'],
    dek: 'Чтобы не потерять счёт времени, Робинзон врубает зарубки в большой столб. А в дневнике судьбы он сводит две колонки — зол и благ — и находит, что благодарить есть за что.' },
  { t: 'Дневник: «Остров отчаяния»', a: { heading: 'Дневник' }, tags: ['дневник', '30 сентября 1659', 'быт', 'охота'],
    dek: 'День за днём: как устроен стол, из чего сделаны стулья и полки, когда сеять ячмень и рис и почему остров получил страшное имя «Остров отчаяния».' },
  { t: 'Болезнь, сон и обращение', a: { find: 'Совсем плохо. Страшно боюсь расхвораться' }, tags: ['лихорадка', 'табак', 'страшный сон', 'покаяние'],
    dek: 'Июньская лихорадка валит его с ног. В бреду является страшный человек с копьём; Робинзон лечится табаком и ромом — и впервые по-настоящему молится.' },
  { t: 'Путешествие в глубь острова: долина и виноград', a: { find: 'На другой день, 16-го, я отправился той же дорогой' }, tags: ['долина', 'луга', 'виноград', 'лайм', 'черепаха'],
    dek: 'Оправившись, Робинзон идёт неизведанной дорогой и находит райскую низину: зелёные луга, табак, сахарный тростник, виноград и черепах величиной с добрую бочку.' },
  { t: 'Лесная дача и заготовка плодов', a: { find: 'К началу августа, как сказано, я закончил достройку шалаша' }, tags: ['дача', 'шалаш', 'изюм', 'запасы'],
    dek: 'В цветущей долине строится вторая резиденция — «дача». Виноград сушится на солнце изюмом, известь и смола идут в дело, а дожди задают свой ритм жизни.' },
  { t: 'Гончарные опыты, хлеб и печь', a: { find: 'приходилось сидеть в пещере, я делал' }, tags: ['глина', 'горшки', 'корзины', 'печь', 'хлеб'],
    dek: 'Кривые горшки, которые не держат воды, и, наконец, обжиг на огне; каменные ступка и пест, сито из платков и хлеб, испечённый в самодельной печи.' },
  { t: 'Первый челн: труд, который нельзя спустить на воду', a: { find: 'приступая к сооружению лодки' }, tags: ['пирога', 'кедр', 'канал', 'четыре года'],
    dek: 'Огромное дерево превращается в лодку длиной почти в тридцать футов — и лишь потом выясняется, что до воды не дотянуть даже каналом. Урок глупости и упорства.' },
  { t: 'Кожаная одежда, зонтик и плавание вокруг острова', a: { find: 'По части одежды я тоже обеднел' }, tags: ['козьи шкуры', 'зонтик', 'пирога', 'течение'],
    dek: 'Костюм и шапка из козьей кожи, складной зонтик от солнца и новая маленькая лодка. Морская прогулка едва не кончается гибелью у подводных рифов.' },
  { t: 'Приручение диких коз и молочное стадо', a: { find: 'Мой запас пороху начинал заметно убывать' }, tags: ['козы', 'волчьи ямы', 'загон', 'молоко', 'сыр'],
    dek: 'Порох на исходе — и Робинзон роет ямы, приручает козлят, строит загоны и через несколько лет получает собственное мясо, молоко, масло и сыр.' },
  { t: 'След ноги на песке', a: { find: 'Однажды около полудня я шел берегом моря' }, tags: ['след', 'страх', 'укрепления', 'роща'],
    dek: 'Один-единственный человеческий след на чистому песке переворачивает всю жизнь острова. Крепость окружает вторая стена, а перед ней вырастает защитная роща.' },
  { t: 'Костёр людоедов на берегу и тайный грот', a: { find: 'Добравшись до берега (это была часть острова' }, tags: ['людоеды', 'кострище', 'пещера-грот', 'козёл'],
    dek: 'На том берегу, где он никогда не бывал, лежат кости и черепа после дикого пира. Ужас сменяется холодным расчётом, а в скале открывается сухой и просторный грот.' },
  { t: 'Новые людоеды и гибель корабля у рифов', a: { find: 'Итак, шел двадцать третий год моего заточения' }, tags: ['декабрь', 'лодки дикарей', 'разбитый корабль', 'трупы'],
    dek: 'Двадцать третий год приносит два потрясения: очередной пир дикарей и корабль, разбитый о скалы в виду острова. С него не спасается никто — и Робинзон тоскует о собеседнике.' },
  { t: 'Сон о спасённом дикаре', a: { find: 'Однажды ночью, в мартовский период дождей' }, tags: ['сон', 'жажда свободы', 'засада', 'беглец'],
    dek: 'В мартовскую ночь ему снится, как он спасает дикаря, и этот сон становится планом. Полтора года наблюдений — и вот один из танцующих срывается и бежит прямо к его крепости.' },
  { t: 'Пятница: спасение и имя', a: { find: 'Но возвращаюсь к моему новому товарищу' }, tags: ['Пятница', 'выстрел', 'имя', 'дружба'],
    dek: 'Два преследователя повержены, беглец кладёт голову на ногу спасителя в знак покорности. Его нарекают Пятницей — в день, когда была дарована жизнь.' },
  { t: 'Уроки для Пятницы: язык, вера и обычаи', a: { find: 'С того времени, признаюсь, у меня засела мысль' }, tags: ['язык', 'Библия', 'Бенамуки', 'отец Пятницы'],
    dek: 'Пятница учится говорить по-английски, варить и печь; долгие беседы о Боге, дьяволе и родных берегах открывают Робинзону правду о соседнем материке и семнадцати белых людях.' },
  { t: 'Большая лодка для побега', a: { find: 'У костра, сбившись в плотную кучку' }, tags: ['лодка', 'оснастка', 'двадцать седьмой год', 'пир'],
    dek: 'Двадцать седьмой год: построена и оснащена новая лодка, но прежде чем она выйдет в море, на остров высаживаются три десятка дикарей с тремя пленниками.' },
  { t: 'Битва у костра: испанец и отец Пятницы', a: { find: 'Уже с неделю ожидал я своих путешественников' }, tags: ['битва', 'испанец', 'отец Пятницы', 'спасение'],
    dek: 'Мушкетный залп решает исход схватки: освобождены испанец и старик-отец Пятницы. Вчетвером они ждут урожая и строят лодку, чтобы отправить посланцев к белым людям.' },
  { t: 'Английский корабль у острова', a: { find: 'Я подошел к трем пленникам совсем близко' }, tags: ['английский корабль', 'шлюпка', 'капитан', 'пленники'],
    dek: 'Пока посланцев нет, у острова бросает якорь английское судно: команда взбунтовалась и высадила на берег капитана с двумя верными людьми. Робинзон является им под видом губернатора.' },
  { t: 'Схватка с бунтовщиками', a: { find: 'Недолго пробыли они в этой позе' }, tags: ['Уилл Аткинс', 'Том Смит', 'боцман', 'ночная атака'],
    dek: 'Хитрость с разведчиками, ночная перестрелка, пощада для побеждённых и страшный суд «губернатора» в пещере — мятежники one за другим складывают оружие.' },
  { t: 'Семь пушечных выстрелов: остров покинут', a: { find: 'Когда все было кончено, капитан приказал произвести семь пушечных выстрелов' }, tags: ['возвращение корабля', '19 декабря 1686', 'прощание'],
    dek: 'Капитан снова командует кораблём; семь пушечных выстрелов возвещают победу. 19 декабря 1686 года Робинзон после двадцати восьми лет и двух месяцев покидает остров.' },
  { t: 'Эпилог I: Англия, Лиссабон и бразильское состояние', a: { find: 'После продолжительного морского путешествия я прибыл в Англию' }, tags: ['11 июня 1687', 'Йоркшир', 'Лиссабон', 'плантация'],
    dek: 'В Англии он чужой: родных почти не осталось. Лиссабонский старик-капитан хранит его деньги, а бразильская плантация принесла целое состояние — и теперь нужно решить, как жить дальше.' },
  { t: 'Эпилог II: Пиренеи, волки и медведь', a: { find: 'Я был тогда настолько предубежден против всякой морской поездки' }, tags: ['Памплона', 'Пиренеи', 'волки', 'медведь', 'финал'],
    dek: 'Сухопутный путь через заснеженные Пиренеи: Пятница спасает проводника от волка и устраивает цирк с учёным медведем. Впереди — Англия, женитьба и мысль о новых странствиях.' },
];

/* ------------------------------------------------------------------ */
/* Разрезаем текст по якорям                                           */
/* ------------------------------------------------------------------ */

function norm(s) {
  return String(s).toLowerCase().replace(/\s+/g, ' ').replace(/ё/g, 'е').trim();
}

let cursor = 0;
const report = [];
const chapters = CHAPTERS.map((c, i) => {
  let idx = -1;
  if (c.a.first) {
    idx = 0;
  } else if (c.a.heading) {
    const needle = norm(c.a.heading);
    for (let k = cursor; k < blocks.length; k++) {
      if (blocks[k].type === 'h3' && norm(blocks[k].text).includes(needle)) { idx = k; break; }
    }
    if (idx === -1) { // запасной поиск по любому блоку
      for (let k = 0; k < blocks.length; k++) {
        if (norm(blocks[k].text || '').includes(needle)) { idx = k; break; }
      }
    }
  } else if (c.a.find) {
    const needle = norm(c.a.find);
    for (let k = cursor; k < blocks.length; k++) {
      if (norm(blocks[k].text || '').includes(needle)) { idx = k; break; }
    }
    if (idx === -1) {
      for (let k = 0; k < blocks.length; k++) {
        if (norm(blocks[k].text || '').includes(needle)) { idx = k; break; }
      }
    }
  }
  if (idx === -1) throw new Error(`Не найден якорь главы ${i + 1}: ${JSON.stringify(c.a)}`);
  if (idx < cursor) {
    // якорь найден раньше текущего курсора — допустимо только если это тот же блок
  }
  const start = idx;
  cursor = idx + 1;
  return { ...c, n: i + 1, part: Math.min(4, Math.floor(i / 6) === 0 ? (i < 5 ? 0 : i < 12 ? 1 : i < 18 ? 2 : i < 24 ? 3 : 4) : 4), start };
});
// явно проставляем части по диапазонам
const partOf = (n) => (n <= 5 ? 0 : n <= 12 ? 1 : n <= 18 ? 2 : n <= 24 ? 3 : 4);
chapters.forEach((ch) => { ch.part = partOf(ch.n); });
chapters.forEach((ch, i) => {
  const end = i + 1 < chapters.length ? chapters[i + 1].start : blocks.length;
  ch.end = end;
  const slice = blocks.slice(ch.start, ch.end);
  ch.blocks = slice;
  ch.chars = slice.reduce((acc, b) => acc + (b.text ? b.text.length : 0), 0);
  ch.words = Math.round(ch.chars / 6.4);
  ch.min = Math.max(2, Math.round(ch.words / 190));
  report.push({ n: ch.n, start: ch.start, blocks: slice.length, chars: ch.chars, min: ch.min, head: (slice[0]?.text || '').slice(0, 72) });
});

/* ------------------------------------------------------------------ */
/* Рендер блоков главы                                                 */
/* ------------------------------------------------------------------ */

function renderLedger(rows) {
  const out = [];
  out.push('<figure class="ledger" role="table" aria-label="Таблица добра и зла">');
  rows.forEach((r, ri) => {
    if (r.length < 2) return;
    if (ri === 0 || /^зло$/i.test(r[0]) || /^добро$/i.test(r[1])) {
      out.push('<div class="ledger-row ledger-head" role="row">');
      out.push(`<span role="columnheader">${escapeHtml(r[0])}</span>`);
      out.push(`<span role="columnheader">${escapeHtml(r[1])}</span>`);
      out.push('</div>');
    } else {
      out.push('<div class="ledger-row" role="row">');
      out.push(`<div class="ledger-bad" role="cell">${inlineToHtml(r[0])}</div>`);
      out.push(`<div class="ledger-good" role="cell">${inlineToHtml(r[1])}</div>`);
      out.push('</div>');
    }
  });
  out.push('</figure>');
  return out.join('\n');
}

function renderBlocks(list) {
  let html = '';
  let inQuote = false;
  let firstP = true;
  const openQuote = () => { if (!inQuote) { html += '<blockquote class="diary">'; inQuote = true; } };
  const closeQuote = () => { if (inQuote) { html += '</blockquote>'; inQuote = false; } };

  for (const b of list) {
    if (b.type === 'ledger') { closeQuote(); html += renderLedger(b.rows); continue; }
    if (b.type === 'h3') {
      if (b.quote) openQuote(); else closeQuote();
      html += `<h3 class="in-text-h">${escapeHtml(b.text)}</h3>`;
      continue;
    }
    if (b.quote) openQuote(); else closeQuote();
    const cls = [];
    if (firstP && b.type === 'p') { cls.push('dropcap'); firstP = false; }
    if (b.speaker) cls.push('replica');
    const classAttr = cls.length ? ` class="${cls.join(' ')}"` : '';
    if (b.speaker) {
      html += `<p${classAttr}><span class="who">${escapeHtml(b.speaker)}</span>${b.html}</p>`;
    } else {
      html += `<p${classAttr}>${b.html}</p>`;
    }
  }
  closeQuote();
  return html;
}

/* ------------------------------------------------------------------ */
/* Общая оболочка страницы                                             */
/* ------------------------------------------------------------------ */

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2316324f'/%3E%3Ccircle cx='32' cy='32' r='19' fill='none' stroke='%23c9a24b' stroke-width='2.5'/%3E%3Cpath d='M32 7v11M32 46v11M7 32h11M46 32h11' stroke='%23c9a24b' stroke-width='2.5' stroke-linecap='round'/%3E%3Cpath d='M32 21l4.5 11L32 43l-4.5-11z' fill='%23c9a24b'/%3E%3Ccircle cx='32' cy='32' r='2.4' fill='%23f6ecd2'/%3E%3C/svg%3E";

const NOFOUC = "(function(){try{var t=localStorage.getItem('rb:theme');if(!t){t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'night':'paper'}document.documentElement.setAttribute('data-theme',t);var f=localStorage.getItem('rb:fs');if(f)document.documentElement.setAttribute('data-fs',f);}catch(e){}})();";

function icon(name) {
  const I = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 18.5z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    compass: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="25" stroke="currentColor" stroke-width="2.4"/><path d="M32 10v6M32 48v6M10 32h6M48 32h6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M32 20l6 12-6 12-6-12z" fill="currentColor"/></svg>',
  };
  return I[name] || '';
}

function chrome({ base, title, description, bodyAttrs = '', content, jsonScripts = true }) {
  const rootPrefix = base === '../' ? '../' : '';
  return `<!doctype html>
<html lang="ru" data-theme="paper" data-fs="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<meta name="theme-color" content="#16324f">
<link rel="icon" href="${FAVICON}">
<script>${NOFOUC}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=PT+Serif:ital,wght@0,400;0,700;1,400&family=Manrope:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${base}assets/css/book.css">
</head>
<body ${bodyAttrs}>
<div class="progress" aria-hidden="true"><span id="progress-bar"></span></div>
<a class="skip-link" href="#main">Перейти к тексту</a>
<header class="site-header" id="site-header">
  <div class="header-inner">
    <button class="icon-btn menu-btn" id="drawer-open" type="button" aria-label="Открыть содержание" aria-controls="drawer" aria-expanded="false">${icon('menu')}</button>
    <a class="brand" href="${rootPrefix}index.html" aria-label="Робинзон Крузо — на главную">
      <span class="brand-mark" aria-hidden="true">${icon('compass')}</span>
      <span class="brand-text"><strong>Робинзон Крузо</strong><small>Даниэль Дефо · 1719</small></span>
    </a>
    <nav class="header-nav" aria-label="Основная навигация">
      <a href="${base}soderzhanie.html">Главы</a>
      <a href="${base}marshrut.html">Маршрут</a>
      <a href="${base}geroi.html">Герои</a>
      <a href="${base}o-knige.html">О книге</a>
      <a href="${base}author.html">Дефо</a>
    </nav>
    <div class="header-tools">
      <a class="icon-btn" href="${base}poisk.html" aria-label="Поиск по книге" title="Поиск">${icon('search')}</a>
      <div class="theme-seg" role="group" aria-label="Тема оформления">
        <button type="button" data-set-theme="paper" title="Бумажная тема" aria-label="Бумажная тема"><span class="dot dot-paper"></span></button>
        <button type="button" data-set-theme="sepia" title="Сепия" aria-label="Тема сепия"><span class="dot dot-sepia"></span></button>
        <button type="button" data-set-theme="night" title="Ночная тема" aria-label="Ночная тема"><span class="dot dot-night"></span></button>
      </div>
      <div class="fs-seg" role="group" aria-label="Размер шрифта">
        <button type="button" id="fs-down" aria-label="Уменьшить шрифт">А−</button>
        <button type="button" id="fs-up" aria-label="Увеличить шрифт">А+</button>
      </div>
      <button class="icon-btn bm-head" id="bm-toggle" type="button" aria-pressed="false" aria-label="Добавить главу в закладки" title="В закладки">${icon('bookmark')}</button>
    </div>
  </div>
</header>
<div class="drawer-overlay" id="drawer-overlay" hidden></div>
<aside class="drawer" id="drawer" aria-label="Содержание издания" aria-hidden="true">
  <div class="drawer-head">
    <span class="brand-text"><strong>Содержание</strong><small>30 глав и эпилоги</small></span>
    <button class="icon-btn" id="drawer-close" type="button" aria-label="Закрыть содержание"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  </div>
  <div class="drawer-progress">
    <div class="dp-track"><i id="drawer-progress-fill"></i></div>
    <span id="drawer-progress-text">0 / 30 прочитано</span>
  </div>
  <div class="drawer-filter">
    <input id="drawer-filter-input" type="search" placeholder="Найти главу…" aria-label="Фильтр глав по названию">
  </div>
  <nav class="drawer-nav" id="drawer-nav" aria-label="Список глав"></nav>
  <div class="drawer-foot">
    <a href="${base}zakladki.html">${icon('bookmark')}<span>Мои закладки</span></a>
    <a href="${base}poisk.html">${icon('search')}<span>Поиск по тексту</span></a>
  </div>
</aside>
${content}
<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <span class="brand-mark" aria-hidden="true">${icon('compass')}</span>
      <div>
        <p class="footer-title">Робинзон Крузо</p>
        <p class="footer-sub">Жизнь и удивительные приключения морехода из Йорка · издание для чтения</p>
      </div>
    </div>
    <nav class="footer-col" aria-label="Чтение">
      <h4>Чтение</h4>
      <a href="${base}soderzhanie.html">Оглавление · 30 глав</a>
      <a href="${base}glavy/glava-01.html">Начать с первой главы</a>
      <a href="${base}zakladki.html">Закладки и прогресс</a>
      <a href="${base}poisk.html">Поиск по книге</a>
    </nav>
    <nav class="footer-col" aria-label="Материалы">
      <h4>Материалы</h4>
      <a href="${base}marshrut.html">Маршрут Робинзона</a>
      <a href="${base}geroi.html">Герои и места</a>
      <a href="${base}citaty.html">Цитаты</a>
      <a href="${base}slovar.html">Словарь эпохи</a>
      <a href="${base}author.html">Даниэль Дефо</a>
      <a href="${base}o-knige.html">Об издании</a>
    </nav>
  </div>
  <div class="footer-bottom">
    <p>Текст романа — перевод М. А. Шишмарёвой (1935), общественное достояние; сверено с изданием Викитеки. Разделение на главы редакционное: в первом издании 1719 года глав нет.</p>
    <p class="footer-note">Тема, размер шрифта, закладки и отметки о чтении хранятся только в вашем браузере.</p>
  </div>
</footer>
<button class="to-top" id="to-top" type="button" aria-label="Вернуться наверх">${icon('arrowUp')}</button>
<script src="${base}assets/js/book-data.js" defer></script>
<script src="${base}assets/js/book.js" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Страницы глав                                                       */
/* ------------------------------------------------------------------ */

function chapterContent(ch) {
  const part = PARTS[ch.part];
  const prev = ch.n > 1 ? chapters[ch.n - 2] : null;
  const next = ch.n < chapters.length ? chapters[ch.n] : null; // следующая по n (индекс n)
  const partStart = ch.n === (ch.part === 0 ? 1 : ch.part === 1 ? 6 : ch.part === 2 ? 13 : ch.part === 3 ? 19 : 25);
  const figure = partStart
    ? `<figure class="part-figure">
        <img src="../assets/img/${part.img}" alt="Иллюстрация к части «${escapeHtml(part.name)}»" width="1280" height="720" loading="${ch.n <= 6 ? 'eager' : 'lazy'}">
        <figcaption><span>Часть ${['I', 'II', 'III', 'IV', 'V'][ch.part]}</span> ${escapeHtml(part.name)} — ${escapeHtml(part.blurb)}</figcaption>
      </figure>`
    : '';
  const tags = ch.tags.map((t) => `<a class="tag" href="../poisk.html?q=${encodeURIComponent(t)}">${escapeHtml(t)}</a>`).join('');
  const prevHtml = prev
    ? `<a class="pager-card pager-prev" href="glava-${String(prev.n).padStart(2, '0')}.html" rel="prev"><small>← Глава ${prev.n}</small><span>${escapeHtml(prev.t)}</span></a>`
    : `<a class="pager-card pager-prev" href="../soderzhanie.html"><small>← В начало</small><span>Все главы издания</span></a>`;
  const nextHtml = next
    ? `<a class="pager-card pager-next" href="glava-${String(next.n).padStart(2, '0')}.html" rel="next"><small>Глава ${next.n} →</small><span>${escapeHtml(next.t)}</span></a>`
    : `<a class="pager-card pager-next" href="../o-knige.html"><small>После романа →</small><span>Об издании и судьбе текста</span></a>`;

  return `<div class="progress" aria-hidden="true"><span id="progress-bar"></span></div>
<main id="main" class="reader-page" data-ch="${ch.n}" data-base="../">
  <article class="chapter" data-ch="${ch.n}">
    <nav class="breadcrumbs" aria-label="Хлебные крошки">
      <a href="../index.html">Издание</a><span class="sep">/</span><a href="../soderzhanie.html">Оглавление</a><span class="sep">/</span><span aria-current="page">Глава ${ch.n}</span>
    </nav>
    <header class="chapter-head">
      <p class="chapter-kicker"><span class="kicker-rule"></span>Часть ${['I', 'II', 'III', 'IV', 'V'][ch.part]} · Глава ${ch.n} из 30</p>
      <h1>${escapeHtml(ch.t)}</h1>
      <p class="chapter-dek">${escapeHtml(ch.dek)}</p>
      <div class="chapter-meta">
        <span class="meta-item">${icon('clock')} ~${ch.min} мин чтения</span>
        <span class="meta-item">${icon('book')} ${ch.chars.toLocaleString('ru-RU')} знаков</span>
        <span class="meta-spacer"></span>
        <button class="pill-btn" id="bm-toggle-2" type="button" aria-pressed="false">${icon('bookmark')}<span>В закладки</span></button>
        <button class="pill-btn" id="tts-toggle" type="button" aria-pressed="false">${icon('sound')}<span>Читать вслух</span></button>
        <button class="pill-btn icon-only" id="tts-stop" type="button" hidden aria-label="Остановить чтение вслух">■</button>
      </div>
    </header>
    ${figure}
    <div class="chapter-text" id="chapter-text">
${renderBlocks(ch.blocks)}
    </div>
    <div class="chapter-endmark" aria-hidden="true"><span class="em-line"></span>${icon('compass')}<span class="em-line"></span></div>
    <section class="chapter-tags" aria-label="Темы главы">
      <h2>В этой главе</h2>
      <div class="tag-row">${tags}</div>
    </section>
  </article>
  <nav class="pager" aria-label="Переход между главами">
    ${prevHtml}
    <a class="pager-toc" href="../soderzhanie.html">${icon('list')}<span>Оглавление</span></a>
    ${nextHtml}
  </nav>
  <section class="reader-note">
    <p>Заметки, закладки и отметка «прочитано» сохраняются в этом браузере. Спасибо, что читаете книги полностью.</p>
    <a class="text-btn" href="../zakladki.html">Открыть мои закладки →</a>
  </section>
</main>`;
}

for (const ch of chapters) {
  const html = chrome({
    base: '../',
    title: `Глава ${ch.n}. ${ch.t} — Робинзон Крузо — Дефо`,
    description: ch.dek,
    bodyAttrs: `data-page="reader" data-ch="${ch.n}" data-base="../"`,
    content: chapterContent(ch),
  });
  const file = path.join(OUT_GLAVY, `glava-${String(ch.n).padStart(2, '0')}.html`);
  fs.writeFileSync(file, html, 'utf8');
}

/* ------------------------------------------------------------------ */
/* Страница оглавления                                                 */
/* ------------------------------------------------------------------ */

function tocContent() {
  const groups = PARTS.map((p, pi) => {
    const items = chapters.filter((c) => c.part === pi).map((c) => `
        <li>
          <a class="toc-card" href="glavy/glava-${String(c.n).padStart(2, '0')}.html" data-ch="${c.n}">
            <span class="toc-num">${String(c.n).padStart(2, '0')}</span>
            <span class="toc-body">
              <span class="toc-title">${escapeHtml(c.t)}</span>
              <span class="toc-dek">${escapeHtml(c.dek)}</span>
              <span class="toc-meta"><span>${icon('clock')} ${c.min} мин</span><span class="toc-read" data-read-mark="${c.n}"></span></span>
            </span>
          </a>
        </li>`).join('');
    const firstN = chapters.find((c) => c.part === pi).n;
    return `
      <section class="toc-part" id="part-${pi + 1}">
        <header class="part-head">
          <span class="part-roman">${['I', 'II', 'III', 'IV', 'V'][pi]}</span>
          <div>
            <p class="part-kicker">Часть ${['I', 'II', 'III', 'IV', 'V'][pi]} · главы ${firstN}–${chapters.filter((c) => c.part === pi).slice(-1)[0].n}</p>
            <h2>${escapeHtml(p.name)}</h2>
            <p>${escapeHtml(p.blurb)}</p>
          </div>
        </header>
        <ol class="toc-list">${items}</ol>
      </section>`;
  }).join('');

  return `<main id="main" class="toc-page" data-page="toc" data-base="">
  <section class="page-hero toc-hero">
    <p class="overline">Полный текст романа · 30 глав и эпилоги</p>
    <h1>Оглавление издания</h1>
    <p class="page-lead">Роман публикуется в классическом переводе Марии Шишмарёвой. Оригинал 1719 года не был разделён на главы — деление на тридцать читательских глав выполнено редакцией этого издания по ключевым событиям повествования.</p>
    <div class="toc-overview">
      <div class="to-item"><strong>30</strong><span>глав и эпилогов</span></div>
      <div class="to-item"><strong>${chapters.reduce((a, c) => a + c.words, 0).toLocaleString('ru-RU')}</strong><span>слов в книге</span></div>
      <div class="to-item"><strong>28 лет</strong><span>на острове у Робинзона</span></div>
      <div class="to-progress">
        <div class="dp-track big"><i id="toc-progress-fill"></i></div>
        <span id="toc-progress-text">Отметьте первую прочитанную главу — прогресс появится здесь</span>
      </div>
    </div>
    <div class="toc-continue" id="continue-banner" hidden></div>
  </section>
  <div class="toc-layout">
    ${groups}
    <aside class="toc-side">
      <div class="side-card">
        <h3>Как устроено чтение</h3>
        <ul class="side-list">
          <li>Три темы: бумага, сепия и ночь</li>
          <li>Пять размеров шрифта — настройки сохраняются</li>
          <li>Закладка и отметка о прочитанной главе</li>
          <li>Поиск по всем главам с подсветкой слов</li>
          <li>Чтение вслух синтезатором браузера</li>
        </ul>
        <a class="btn-primary" href="glavy/glava-01.html">Начать чтение</a>
      </div>
      <div class="side-card side-quote">
        <p>«Внезапна радость, как и скорбь, ума лишает».</p>
        <span>Глава 6</span>
      </div>
    </aside>
  </div>
</main>`;
}

fs.writeFileSync(
  path.join(ROOT, 'public', 'soderzhanie.html'),
  chrome({
    base: '',
    title: 'Оглавление — Робинзон Крузо — Даниэль Дефо',
    description: 'Все 30 глав и эпилогов полного романа «Робинзон Крузо» в переводе М. А. Шишмарёвой: от побега из Йорка до возвращения в Англию.',
    bodyAttrs: 'data-page="toc" data-base=""',
    content: tocContent(),
  }),
  'utf8'
);

/* ------------------------------------------------------------------ */
/* book-data.js + search-index.js                                      */
/* ------------------------------------------------------------------ */

const data = {
  book: 'Робинзон Крузо',
  author: 'Даниэль Дефо',
  translator: 'М. А. Шишмарёва',
  parts: PARTS.map((p, i) => ({ name: p.name, roman: ['I', 'II', 'III', 'IV', 'V'][i], img: `assets/img/${p.img}`, blurb: p.blurb })),
  chapters: chapters.map((c) => ({
    n: c.n,
    id: `glava-${String(c.n).padStart(2, '0')}`,
    file: `glavy/glava-${String(c.n).padStart(2, '0')}.html`,
    part: c.part,
    title: c.t,
    dek: c.dek,
    min: c.min,
    chars: c.chars,
    words: c.words,
    tags: c.tags,
  })),
};
fs.writeFileSync(path.join(OUT_JS, 'book-data.js'), `window.RB = ${JSON.stringify(data, null, 0)};\n`, 'utf8');

const searchIndex = chapters.map((c) => ({
  n: c.n,
  id: `glava-${String(c.n).padStart(2, '0')}`,
  file: `glavy/glava-${String(c.n).padStart(2, '0')}.html`,
  title: c.t,
  part: c.part,
  paras: c.blocks.filter((b) => b.type === 'p').map((b) => b.text),
}));
fs.writeFileSync(path.join(OUT_JS, 'search-index.js'), `window.RB_SEARCH = ${JSON.stringify(searchIndex)};\n`, 'utf8');

/* ------------------------------------------------------------------ */
/* Отчёт                                                               */
/* ------------------------------------------------------------------ */

console.log(`Глав: ${chapters.length}; блоков: ${blocks.length}; символов: ${blocks.reduce((a, b) => a + (b.text ? b.text.length : 0), 0)}`);
for (const r of report) {
  console.log(String(r.n).padStart(2), `start=${String(r.start).padStart(3)}`, `blocks=${String(r.blocks).padStart(3)}`, `chars=${String(r.chars).padStart(6)}`, `~${String(r.min).padStart(2)}мин`, '|', r.head);
}
console.log('Готово: public/glavy, public/soderzhanie.html, public/assets/js');
