/* ==========================================================================
   Интерактивная карта походов и символика трёх шатров (karta.html)
   ========================================================================== */
(function () {
  'use strict';

  var STOPS = [
    {
      id: 'scythia',
      part: '1',
      kicker: 'Часть I · Акт I, сцена 2',
      title: 'Скифия (степной стан)',
      sub: 'Scythia · северные и восточные пределы у Каспия',
      text: 'Отсюда начинает путь пастух Тамерлан с отрядом из пятисот пеших и горсти всадников. Здесь он перехватывает караван Зенократы, сбрасывает пастуший плащ и одним красноречием переманивает персидского полководца Теридама с тысячью конников.',
      hist: 'В истории Тимур происходил не из «скифских пастухов», а из знатного тюркизированного монгольского рода барлас близ Кеша (Шахрисабза) в Мавераннахре. Для европейцев XVI века «Скифия» служила общим именем степного Востока.',
      href: 'chast-1-akt-1.html#s2',
      linkLabel: 'Читать Акт I (Часть I)'
    },
    {
      id: 'persepolis',
      part: '1',
      kicker: 'Часть I · Акты I–II',
      title: 'Персеполь',
      sub: 'Persepolis · столица Персии в пьесе',
      text: 'Двор слабого царя Микета и его честолюбивого брата Хосрова. Именно имя этого города завораживает Тамерлана в знаменитом рефрене: «И въехать с торжеством в Персеполь!». Победив обоих братьев, Тамерлан возлагает на себя персидскую корону.',
      hist: 'Древний Персеполь был сожжён Александром Македонским ещё в 330 г. до н. э., но в елизаветинской поэзии оставался блистательным символом персидской державы. Реальный Тимур подчинил раздробленный Иран в 1380–1390-х годах.',
      href: 'chast-1-akt-2.html#s5',
      linkLabel: 'Читать Акт II (Часть I)'
    },
    {
      id: 'constantinople',
      part: '1',
      kicker: 'Часть I · Акт III, сцена 1',
      title: 'Константинополь',
      sub: 'Constantinople · осаждённая столица греков',
      text: 'У стен города стоит османский император Баязид с царями Феса, Марокко и Алжира. Он вынужден снять осаду и поспешить на восток, когда узнаёт о стремительном возвышении Тамерлана.',
      hist: 'Исторически точно: вторжение Тимура в Анатолию заставило султана Баязида I снять многолетнюю блокаду Константинополя и отсрочило падение Византии ровно на полвека — до 1453 года.',
      href: 'chast-1-akt-3.html#s1',
      linkLabel: 'Читать Акт III (Часть I)'
    },
    {
      id: 'bithynia',
      part: '1',
      kicker: 'Часть I · Акт III, сцена 3',
      title: 'Вифиния (поле битвы с Баязидом)',
      sub: 'Bithynia · северо-запад Малой Азии',
      text: 'Здесь сходятся два войска, а перед боем и во время него ведут словесную дуэль Зенократа и царица Забина. Баязид разгромлен и взят в плен; вскоре его посадят в железную клетку и сделают подножием трона.',
      hist: 'В реальности знаменитая битва произошла 20 июля 1402 года под Анкарой (в центральной Анатолии). Баязид I действительно попал в плен и умер в марте 1403 года в Акшехире.',
      href: 'chast-1-akt-3.html#s3',
      linkLabel: 'Читать Акт III (Часть I)'
    },
    {
      id: 'memphis',
      part: '1',
      kicker: 'Часть I · Акт IV, сцены 1 и 3',
      title: 'Мемфис и Египет',
      sub: 'Memphis / Aegyptia · держава султана',
      text: 'Отец Зенократы, египетский султан, собирает войско вместе с её женихом, царём Аравии, чтобы снять осаду с Дамаска. Гонец именно здесь описывает султану грозный обычай трёх шатров Тамерлана.',
      hist: 'В финале Части II умирающий Тамерлан, глядя на карту близ Александрии, мечтает прорыть канал между Средиземным и Красным морями — почти за три столетия до открытия Суэцкого канала (1869).',
      href: 'chast-1-akt-4.html#s1',
      linkLabel: 'Читать Акт IV (Часть I)'
    },
    {
      id: 'damascus',
      part: '1',
      kicker: 'Часть I · Акты IV–V',
      title: 'Дамаск',
      sub: 'Damascus · кульминация первой части',
      text: 'Три дня осады — белый, алый и чёрный шатры. На третий день Тамерлан отвергает мольбу дамасских дев, произносит монолог «Что есть красота?», разбивает египтян, щадит султана и венчает Зенократу царицей среди тел Баязида, Забины и царя Аравии.',
      hist: 'Исторический Тимур взял и разорил мамлюкский Дамаск зимой 1400–1401 годов (там с ним, кстати, беседовал великий арабский историк Ибн Хальдун).',
      href: 'chast-1-akt-5.html',
      linkLabel: 'Читать Акт V (Часть I)'
    },
    {
      id: 'danube',
      part: '2',
      kicker: 'Часть II · Акты I–II',
      title: 'Дунай и Варна (рубеж Венгрии)',
      sub: 'Danubius · стан Оркана и Сигизмунда',
      text: 'Царь Натолии Оркан и венгерский король Сигизмунд клянутся соблюдать мир. Но советники убеждают Сигизмунда, что клятва «неверным» недействительна; он нарушает договор, и Оркан, призвав в свидетели самого Христа, разбивает его.',
      hist: 'Смелый анахронизм Марло: эпизод перенесён из истории битвы при Варне (1444), когда король Владислав III нарушил Сегедский мир с султаном Мурадом II — спустя 39 лет после смерти Тимура.',
      href: 'chast-2-akt-2.html#s1',
      linkLabel: 'Читать Акт II (Часть II)'
    },
    {
      id: 'larissa',
      part: '2',
      kicker: 'Часть II · Акты I–III',
      title: 'Ларисса',
      sub: 'Larissa · на стыке Сирии и турецких земель',
      text: 'Здесь Тамерлан проводит смотр сыновей и принимает трёх вассальных царей. Здесь же умирает Зенократа; в безумии горя Тамерлан сжигает город дотла, воздвигает над ним траурный столб и даёт сыновьям урок войны, рассекая собственную руку.',
      hist: 'Марло взял эту Лариссу не из Греции, а с карты Абрахама Ортелия (1570), где в Сирии (близ Оронта, античная Ларисса-Шайзар) значился одноимённый город.',
      href: 'chast-2-akt-2.html#s4',
      linkLabel: 'Читать Акт II (Часть II)'
    },
    {
      id: 'balsera',
      part: '2',
      kicker: 'Часть II · Акт III, сцены 3–4',
      title: 'Бальсера (Басра)',
      sub: 'Balsera · крепость у устья Евфрата и Тигра',
      text: 'Теридам и Техелл штурмуют крепость. Её начальник гибнет от ран, а его жена Олимпия убивает юного сына, чтобы спасти его от плена, и сжигает оба тела. Позже она обманом заставит влюблённого Теридама поразить её саму.',
      hist: 'На карте Ортелия Басра обозначена как Balsera (или Balsora). Сама же новелла о «мази неуязвимости» Олимпии восходит к «Неистовому Роланду» Ариосто (песнь XXIX, Изабелла и Родомонт).',
      href: 'chast-2-akt-3.html#s3',
      linkLabel: 'Читать Акт III (Часть II)'
    },
    {
      id: 'natolia',
      part: '2',
      kicker: 'Часть II · Акты III–IV',
      title: 'Натолия и Трапезунд (Алеппо / Асфальтис)',
      sub: 'Natolia & Trebizon · коалиция Каллапина',
      text: 'Бежавший из плена Каллапин собирает царей Натолии, Трапезунда, Сории и Иерусалима. После победы Тамерлан убивает оставшегося в шатре сына Калифаса, а пленных царей запрягает в свою золотую колесницу.',
      hist: 'В географии Марло равнины у озера Асфальтис (Мёртвого моря), Натолия и Бирон (Биреджик на Евфрате) соединены в стремительный поэтический маршрут, по которому пленные цари тянут колесницу по двадцать миль в день.',
      href: 'chast-2-akt-4.html#s3',
      linkLabel: 'Читать Акт IV (Часть II)'
    },
    {
      id: 'babylon',
      part: '2',
      kicker: 'Часть II · Акт V',
      title: 'Вавилон',
      sub: 'Babylon · последняя осада и смерть героя',
      text: 'Последний взятый город: наместника подвешивают на стене в цепях и расстреливают, жителей топят в озере. После сожжения священных книг Тамерлана внезапно настигает болезнь. Он требует карту мира, венчает Амираса и умирает подле гроба Зенократы.',
      hist: 'В Вавилоне умер Александр Македонский (323 г. до н. э.) — параллель, несомненно важная для Марло. Настоящий Тимур скончался в феврале 1405 года в Отраре (на Сырдарье), отправляясь в поход на Китай.',
      href: 'chast-2-akt-5.html',
      linkLabel: 'Читать Акт V (Часть II)'
    },
    {
      id: 'samarcanda',
      part: 'both',
      kicker: 'Часть II · Акт IV, сцена 3 (мечта героя)',
      title: 'Самарканд',
      sub: 'Samarcanda · «родной город» у вод Яксарта',
      text: 'Сам Тамерлан на сцене так и не возвращается сюда, но в конце четвёртого акта рисует сияющее видение: дворец выше башен Илиона и триумфальный въезд по улицам Самарканда в золотых доспехах с тройным алмазным султаном.',
      hist: 'Подлинная столица империи Тимуридов, которую Тимур украсил мечетями, медресе и садами (среди них мавзолей Гур-Эмир, где он погребён).',
      href: 'chast-2-akt-4.html#s3',
      linkLabel: 'К монологу о Самарканде'
    }
  ];

  var TENTS = {
    white: {
      title: 'Первый день — Белый шатёр',
      meaning: 'Милосердие и пощада при немедленной сдаче',
      text: 'Когда Тамерлан впервые разбивает лагерь под стенами осаждённого города, его шатры, знамёна и плюмаж на серебряном шлеме — белоснежные. Это знак того, что завоеватель довольствуется добычей и покорностью и не прольёт крови горожан. Для Дамаска этот день прошёл впустую: наместник ждал помощи из Египта.',
      scene: 'В Части I (IV.1–2) о белых шатрах рассказывает гонец султану; в V.1 Тамерлан упрекает дамасских дев, что город не прислал их, пока реяли его «молочно-белые флаги».',
      quote: '«В день первый, лишь раскинет он шатры, / Белы их ткани, и на шлеме ясном / Перо, как снег с серебряной искрой, / Вещает кротость: сытый лишь добычей, / Он крови не желает…»',
      cite: 'Часть I, акт IV, сцена 1 (редакционный перевод)'
    },
    red: {
      title: 'Второй день — Алый шатёр',
      meaning: 'Гнев и гибель всех, кто способен держать оружие',
      text: 'С восходом второй зари лагерь и одеяние Тамерлана сменяются на багряно-алые. Время бескровной сдачи истекло: теперь «возгоревшийся гнев должен быть утолён кровью» каждого вооружённого защитника, хотя женщины, старики и дети ещё могут уцелеть.',
      scene: 'В Части I (IV.4) Тамерлан выходит на пир под Дамаском «весь в алом» (all in scarlet), подносит Баязиду мясо на острие меча и велит подать соратникам «блюдо с коронами».',
      quote: '«Но чуть Аврора во второй взойдёт, / Как алый пурпур весь его убор: / Тогда зажжённый гнев зальётся кровью, / Не пощадив держащего клинок…»',
      cite: 'Часть I, акт IV, сцена 1 (редакционный перевод)'
    },
    black: {
      title: 'Третий день — Чёрный шатёр',
      meaning: 'Беспощадное истребление без различия пола и возраста',
      text: 'Если город не сдался и на второй день, воздвигается угольно-чёрный шатёр. Чёрными становятся копьё, щит, конь, доспехи и перья. Никакая мольба уже не способна отменить обет: город предаётся огню и мечу «без различия пола, звания и лет».',
      scene: 'В этом облачении Тамерлан встречает дев Дамаска в Части I (V.1) и въезжает в покорённый Вавилон в Части II (V.1). Цветовая триада заимствована Марло у Педро Мехии и Петра Перондина.',
      quote: '«А коль и те угрозы не смирят — / Черны знамёна, чёрен и шатёр; / Копьё, и щит, и конь, и шлем, и перья / Грозят лишь смертью и кромешным адом…»',
      cite: 'Часть I, акт IV, сцена 1 (редакционный перевод)'
    }
  };

  var pins = Array.prototype.slice.call(document.querySelectorAll('.atlas-pin[data-stop]'));
  var routes = Array.prototype.slice.call(document.querySelectorAll('.atlas-route'));
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-atlas-filter]'));
  var prevBtn = document.getElementById('atlas-prev');
  var nextBtn = document.getElementById('atlas-next');
  var stepEl = document.getElementById('atlas-step');
  var activeIdx = 0;
  var activeFilter = 'all';

  function visibleIndices() {
    var arr = [];
    STOPS.forEach(function (s, i) {
      if (activeFilter === 'all' || s.part === activeFilter || s.part === 'both') arr.push(i);
    });
    return arr;
  }

  function selectStop(id) {
    var idx = -1;
    for (var i = 0; i < STOPS.length; i++) {
      if (STOPS[i].id === id) { idx = i; break; }
    }
    if (idx === -1) return;
    activeIdx = idx;
    var s = STOPS[idx];

    pins.forEach(function (p) {
      var isAct = p.getAttribute('data-stop') === id;
      p.classList.toggle('is-active', isAct);
      p.setAttribute('aria-pressed', String(isAct));
    });

    var set = function (elId, val) {
      var el = document.getElementById(elId);
      if (el) el.textContent = val;
    };
    set('ap-kicker', s.kicker);
    set('ap-title', s.title);
    set('ap-sub', s.sub);
    set('ap-text', s.text);
    set('ap-hist', 'История и источник: ' + s.hist);
    var link = document.getElementById('ap-link');
    if (link) {
      link.setAttribute('href', s.href);
      link.textContent = s.linkLabel + ' →';
    }
    var vis = visibleIndices();
    var pos = vis.indexOf(activeIdx);
    if (stepEl) stepEl.textContent = (pos !== -1 ? pos + 1 : 1) + ' / ' + vis.length;
  }

  function applyFilter(mode) {
    activeFilter = mode;
    filterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-atlas-filter') === mode));
    });
    routes.forEach(function (r) {
      var rp = r.getAttribute('data-part');
      r.classList.toggle('is-dim', mode !== 'all' && rp !== mode);
    });
    pins.forEach(function (p) {
      var pp = p.getAttribute('data-part');
      var dim = mode !== 'all' && pp !== mode && pp !== 'both';
      p.classList.toggle('is-dim', dim);
    });
    var vis = visibleIndices();
    if (vis.indexOf(activeIdx) === -1 && vis.length) {
      selectStop(STOPS[vis[0]].id);
    } else if (stepEl) {
      stepEl.textContent = (vis.indexOf(activeIdx) + 1) + ' / ' + vis.length;
    }
  }

  pins.forEach(function (pin) {
    pin.addEventListener('click', function () {
      selectStop(pin.getAttribute('data-stop'));
    });
    pin.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectStop(pin.getAttribute('data-stop'));
      }
    });
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.getAttribute('data-atlas-filter'));
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      var vis = visibleIndices();
      var pos = vis.indexOf(activeIdx);
      var nextPos = (pos - 1 + vis.length) % vis.length;
      selectStop(STOPS[vis[nextPos]].id);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      var vis = visibleIndices();
      var pos = vis.indexOf(activeIdx);
      var nextPos = (pos + 1) % vis.length;
      selectStop(STOPS[vis[nextPos]].id);
    });
  }

  if (pins.length) selectStop('scythia');

  /* Три шатра */
  var tentTabs = Array.prototype.slice.call(document.querySelectorAll('[data-tent]'));
  function selectTent(key) {
    var t = TENTS[key];
    if (!t) return;
    tentTabs.forEach(function (b) {
      b.setAttribute('aria-selected', String(b.getAttribute('data-tent') === key));
    });
    var set = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('tent-title', t.title);
    set('tent-meaning', t.meaning);
    set('tent-text', t.text);
    set('tent-scene', t.scene);
    set('tent-quote', t.quote);
    set('tent-cite', t.cite);
  }
  tentTabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectTent(btn.getAttribute('data-tent'));
    });
  });
  if (tentTabs.length) selectTent('white');
})();
