export const TOC_GROUPS = [
  { key: "part1", title: "Часть I. Инкубаторий и идеальный Лондон", span: "главы 1–3" },
  { key: "part2", title: "Часть II. Трещины в стабильности", span: "главы 4–6" },
  { key: "part3", title: "Часть III. Резервация Мальпаис", span: "главы 7–9" },
  { key: "part4", title: "Часть IV. Дикарь в дивном новом мире", span: "главы 10–15" },
  { key: "part5", title: "Часть V. Спор о счастье и финал", span: "главы 16–18" },
  { key: "epilogue", title: "Послесловие", span: "судьба книги" }
];

export const GLOSSARY_GROUPS = [
  {
    category: "heroes",
    title: "Герои",
    items: [
      {
        id: "dzhon",
        name: "Джон (Дикарь)",
        role: "сын Линды и Директора",
        text: "Светлокожий юноша, выросший изгоем в резервации Мальпаис. Читать научился по учебнику эмбриологии и ветхому тому Уильяма Шекспира. Оказавшись в Лондоне, отвергает комфорт без смысла и требует «права на несчастье», не находя примирения ни со столицей, ни с суровой аскезой.",
        refs: [
          { label: "Гл. 7", href: "glava-07-malpais.html" },
          { label: "Гл. 8", href: "glava-08-istoriya-dzhona.html" },
          { label: "Гл. 17", href: "glava-17-pravo-na-neschaste.html" },
          { label: "Гл. 18", href: "glava-18-mayak-v-surree.html" }
        ]
      },
      {
        id: "bernard",
        name: "Бернард Маркс",
        role: "альфа-плюс, психолог",
        text: "Специалист по гипнопедии, болезненно невысокий и замкнутый (ходит слух об ошибке со спиртом в его зародышевой бутыли). Мечтает о глубоких чувствах и независимости, пока остаётся изгоем, но мгновенно поддаётся тщеславию после скандального триумфа — и ломается перед угрозой ссылки в Исландию.",
        refs: [
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 6", href: "glava-06-nado-li-byt-soboj.html" },
          { label: "Гл. 10", href: "glava-10-opala-direktora.html" },
          { label: "Гл. 16", href: "glava-16-beseda-o-stabilnosti.html" }
        ]
      },
      {
        id: "lenaina",
        name: "Ленайна Краун",
        role: "бета-плюс, лаборантка",
        text: "Очаровательная, искренне добродушная сотрудница Укупорочной, верная всем правилам лёгкой жизни и потребления. При этом неожиданно оказывается способной на долгую привязанность и настоящую растерянную боль — сначала к Генри Фостеру, а затем к непонятному ей Джону.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 6", href: "glava-06-nado-li-byt-soboj.html" },
          { label: "Гл. 13", href: "glava-13-burya-i-yarost.html" },
          { label: "Гл. 18", href: "glava-18-mayak-v-surree.html" }
        ]
      },
      {
        id: "mond",
        name: "Мустафа Монд",
        role: "Главноуправитель Западной Европы",
        text: "Один из десяти правителей Земли. В молодости — выдающийся физик, отказавшийся от запретной чистой науки ради поста хранителя всеобщей стабильности. В тайном сейфе держит Шекспира и Библию; защищает новый порядок не злобой, а холодной, печальной логикой.",
        refs: [
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 16", href: "glava-16-beseda-o-stabilnosti.html" },
          { label: "Гл. 17", href: "glava-17-pravo-na-neschaste.html" }
        ]
      },
      {
        id: "gelmgolc",
        name: "Гельмгольц Уотсон",
        role: "альфа-плюс, преподаватель и поэт",
        text: "Красивый, сильный и одарённый лектор Колледжа эмоциональной инженерии, единственный подлинный друг Бернарда. Тоскует не от обиды, а от избытка таланта в пустом мире; смело бросается на помощь Джону во время бунта и сам выбирает суровые, ветреные Фолклендские острова для ссылки.",
        refs: [
          { label: "Гл. 4", href: "glava-04-lift-i-krysha.html" },
          { label: "Гл. 12", href: "glava-12-bunt-dikarya.html" },
          { label: "Гл. 15", href: "glava-15-vybroshennaya-soma.html" },
          { label: "Гл. 16", href: "glava-16-beseda-o-stabilnosti.html" }
        ]
      },
      {
        id: "linda",
        name: "Линда",
        role: "бывшая бета-минус, мать Джона",
        text: "Женщина из Лондона, потерявшаяся в горах Нью-Мексико за четверть века до начала действия. Так и не сумев прижиться в Мальпаисе, искала утешения в мескале, а вернувшись в столицу и столкнувшись с брезгливостью к своей старости, навсегда ушла в смертельный «отпуск» под сомой.",
        refs: [
          { label: "Гл. 7", href: "glava-07-malpais.html" },
          { label: "Гл. 10", href: "glava-10-opala-direktora.html" },
          { label: "Гл. 14", href: "glava-14-bolnica-umiraniya.html" }
        ]
      },
      {
        id: "direktor",
        name: "Директор (Томакин)",
        role: "глава ЦЛИВЦ",
        text: "Важный, высокомерный руководитель Центрально-лондонского инкубатория, свято охраняющий кастовую мораль. Когда Бернард привселюдно выводит перед ним Линду и Джона, запретные слова «мать» и «отец» уничтожают его карьеру под истерический хохот сотрудников.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 6", href: "glava-06-nado-li-byt-soboj.html" },
          { label: "Гл. 10", href: "glava-10-opala-direktora.html" }
        ]
      },
      {
        id: "genri",
        name: "Генри Фостер",
        role: "альфа, сотрудник Инкубатория",
        text: "Образцовый гражданин Мирового Государства: вежлив, безупречно точен в цифрах и полностью лишён сомнений. С равным добродушным восхищением рассуждает и о рекордах рождаемости, и о переработке умерших в фосфорные удобрения.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 5", href: "glava-05-edinenie.html" }
        ]
      },
      {
        id: "fanni",
        name: "Фанни Краун",
        role: "бета, подруга Ленайны",
        text: "Здравомыслящий голос общепринятой морали: с искренней заботой отчитывает Ленайну за слишком долгую верность одному мужчине, а позже подталкивает её решительно прийти к Дикарю.",
        refs: [
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 13", href: "glava-13-burya-i-yarost.html" }
        ]
      },
      {
        id: "pope",
        name: "Попе",
        role: "житель Мальпаиса",
        text: "Любовник Линды в резервации, приносивший ей кувшины жгучего мескаля. Пробудил в маленьком Джоне мучительную ревность и стыд, но именно он случайно принёс из святилища старый том Шекспира, изменивший всю судьбу юноши.",
        refs: [
          { label: "Гл. 8", href: "glava-08-istoriya-dzhona.html" },
          { label: "Гл. 14", href: "glava-14-bolnica-umiraniya.html" }
        ]
      }
    ]
  },
  {
    category: "castes",
    title: "Пять каст",
    items: [
      {
        id: "alfy",
        name: "Альфы (α)",
        role: "цвет одежды — серый",
        text: "Высший слой интеллектуальной и управленческой элиты. Выращиваются индивидуально, без бокановскизации. Высоки, образованы и способны к самостоятельным решениям — но именно среди них чаще всего возникают опасные трещины сомнения.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 16", href: "glava-16-beseda-o-stabilnosti.html" }
        ]
      },
      {
        id: "bety",
        name: "Беты (β)",
        role: "цвет одежды — малиновый",
        text: "Вторая каста квалифицированных специалистов, техников и сотрудников лабораторий. Также рождаются по одному из каждой яйцеклетки и с детства радуются во сне, что им не приходится думать так тяжело, как альфам.",
        refs: [
          { label: "Гл. 2", href: "glava-02-pavlov.html" },
          { label: "Гл. 7", href: "glava-07-malpais.html" }
        ]
      },
      {
        id: "gammy",
        name: "Гаммы (γ)",
        role: "цвет одежды — зелёный",
        text: "Средне-низшая каста полуквалифицированных работников, прошедших умеренную бокановскизацию. Связующее звено между управляющими и массовым ручным трудом.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 2", href: "glava-02-pavlov.html" }
        ]
      },
      {
        id: "delty",
        name: "Дельты (δ)",
        role: "цвет одежды — хаки",
        text: "Массовая каста одинаковых близнецов, обслуживающих фабрики, транспорт и больницы. С младенчества им прививают электрическим током ненависть к книгам и бесплатным цветам, а конфетами — безразличие к смерти.",
        refs: [
          { label: "Гл. 2", href: "glava-02-pavlov.html" },
          { label: "Гл. 14", href: "glava-14-bolnica-umiraniya.html" },
          { label: "Гл. 15", href: "glava-15-vybroshennaya-soma.html" }
        ]
      },
      {
        id: "epsilony",
        name: "Эпсилоны (ε)",
        role: "цвет одежды — чёрный",
        text: "Самая низкая каста для монотонной и тяжёлой работы (лифтёры, уборщики, разнорабочие). На стадии зародыша им урезают подачу кислорода до 70%, их не учат читать и писать, зато избавляют от малейшего недовольства своей долей.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 4", href: "glava-04-lift-i-krysha.html" }
        ]
      }
    ]
  },
  {
    category: "places",
    title: "Места",
    items: [
      {
        id: "inkubatorij",
        name: "Центрально-лондонский инкубаторий (ЦЛИВЦ)",
        role: "Лондон, 34 этажа",
        text: "Приземистое серое здание, где промышленным способом выращивают и воспитывают будущих граждан. Включает Оплодотворительную, Укупорочную, Зал предопределения, отделения рефлексов и спальни ночного внушения.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 2", href: "glava-02-pavlov.html" },
          { label: "Гл. 10", href: "glava-10-opala-direktora.html" }
        ]
      },
      {
        id: "malpais",
        name: "Резервация Мальпаис",
        role: "Нью-Мексико",
        text: "Окружённая проволокой под высоким напряжением засушливая область (в переводе с испанского — «дурная земля»). Осколок старого мира, где без благ науки сохранились материнство, древние культы, бедность, болезни и естественная смерть.",
        refs: [
          { label: "Гл. 7", href: "glava-07-malpais.html" },
          { label: "Гл. 8", href: "glava-08-istoriya-dzhona.html" }
        ]
      },
      {
        id: "bolnica",
        name: "Больница для умирающих",
        role: "Парк-Лейн, Челси",
        text: "Шестидесятиэтажная клиника с розовым освещением, ароматами, экранами у каждой кровати и обильными дозами сомы. Здесь проходит последняя встреча Джона с Линдой и детские экскурсии по приучению к смерти.",
        refs: [
          { label: "Гл. 14", href: "glava-14-bolnica-umiraniya.html" },
          { label: "Гл. 15", href: "glava-15-vybroshennaya-soma.html" }
        ]
      },
      {
        id: "mayak",
        name: "Старый маяк в Суррее",
        role: "вересковые холмы к югу от Лондона",
        text: "Заброшенная железобетонная башня бывшего воздушного маяка, выбранная Джоном для уединённой жизни, труда и очищения. Становится сценой нашествия зевак и трагической развязки романа.",
        refs: [
          { label: "Гл. 18", href: "glava-18-mayak-v-surree.html" }
        ]
      },
      {
        id: "ostrova",
        name: "Острова ссылки",
        role: "Исландия, Фолкленды, Маркизские и др.",
        text: "Удалённые территории, куда Мировое Государство без казней и тюрем отправляет слишком самостоятельных граждан. Для Бернарда это наказание, для Гельмгольца — долгожданная свобода творчества.",
        refs: [
          { label: "Гл. 6", href: "glava-06-nado-li-byt-soboj.html" },
          { label: "Гл. 16", href: "glava-16-beseda-o-stabilnosti.html" }
        ]
      }
    ]
  },
  {
    category: "terms",
    title: "Понятия и реалии",
    items: [
      {
        id: "soma",
        name: "Сома",
        role: "названа в честь ведического напитка",
        text: "Безупречное с точки зрения химии средство для бегства от тревоги, гнева и скуки — без головной боли и раскаяния. Малая доза убирает тень грусти, большая уносит в многочасовой «отпуск». Мустафа Монд иронично зовёт её «христианством без слёз».",
        refs: [
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 15", href: "glava-15-vybroshennaya-soma.html" },
          { label: "Гл. 17", href: "glava-17-pravo-na-neschaste.html" }
        ]
      },
      {
        id: "bokanovskizaciya",
        name: "Бокановскизация",
        role: "биологический стандарт",
        text: "Искусственно вызванное почкование одной оплодотворённой яйцеклетки, дающее до девяноста шести идентичных близнецов. В сочетании с ускорением созревания Подснапа обеспечивает фабрики одинаковой и предсказуемой рабочей силой.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 11", href: "glava-11-chudo-dlya-londona.html" }
        ]
      },
      {
        id: "gipnopediya",
        name: "Гипнопедия",
        role: "внушение во сне",
        text: "Повторение сотен и тысяч коротких благозвучных формул через скрытые в детских подушках динамики. Бесполезная для точных наук, она безотказно заменяет собой совесть, семейное воспитание и личный вкус.",
        refs: [
          { label: "Гл. 2", href: "glava-02-pavlov.html" },
          { label: "Гл. 8", href: "glava-08-istoriya-dzhona.html" }
        ]
      },
      {
        id: "era-forda",
        name: "Эра Форда",
        role: "летоисчисление (от 1908 года)",
        text: "Отсчёт времени в Мировом Государстве ведётся с года выпуска массового автомобиля «Форд-Т». Знак креста заменён буквой «Т» — символом конвейера и серийного производства. 632 год эры Форда равен 2540 году.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "О романе", href: "o-knige.html" }
        ]
      },
      {
        id: "chuvstvilki",
        name: "Чувствилки",
        role: "массовое развлечение",
        text: "Стереоскопическое кино будущего, дополненное органом запахов и передачей осязания через металлические ручки кресел. Заменяют драму и литературу непосредственным раздражением чувств.",
        refs: [
          { label: "Гл. 11", href: "glava-11-chudo-dlya-londona.html" },
          { label: "Гл. 18", href: "glava-18-mayak-v-surree.html" }
        ]
      },
      {
        id: "den-edineniya",
        name: "Вечер единения",
        role: "общинный обряд",
        text: "Проводится раз в две недели для групп из двенадцати человек (шесть мужчин и шесть женщин). Сочетает круговую чашу сомы, хоровое пение и круговой танец, доводящий участников до ощущения растворения в «Большем».",
        refs: [
          { label: "Гл. 5", href: "glava-05-edinenie.html" }
        ]
      },
      {
        id: "maltuzianskij-poyas",
        name: "Мальтузианский пояс",
        role: "элемент одежды",
        text: "Нарядный пояс-патронташ со средствами предупреждения беременности, который носят все способные к деторождению женщины. Назван по имени экономиста Томаса Мальтуса и символизирует полный запрет на естественное рождение.",
        refs: [
          { label: "Гл. 3", href: "glava-03-sad-i-golosa.html" },
          { label: "Гл. 7", href: "glava-07-malpais.html" }
        ]
      },
      {
        id: "kondicionirovanie",
        name: "Воспитательное привитие",
        role: "рефлексы и биохимия",
        text: "Непрерывная настройка человека от бутыли до юношества: кислородное ограничение, тепловые пробы, условные рефлексы по Павлову, гипнопедия и гормональная поддержка. Цель — сделать немыслимым сам вопрос о другой жизни.",
        refs: [
          { label: "Гл. 1", href: "glava-01-inkubatorij.html" },
          { label: "Гл. 2", href: "glava-02-pavlov.html" },
          { label: "Гл. 14", href: "glava-14-bolnica-umiraniya.html" }
        ]
      }
    ]
  }
];

export const COVER_SVG = `<svg viewBox="0 0 400 310" role="img" aria-label="Стилизованная книжная иллюстрация: башня инкубатория, стеклянные кольца, лучи и скалы пустыни Мальпаис">
  <rect width="400" height="310" fill="var(--bg)" />
  <!-- Тонкая рама в духе издания 1930-х годов -->
  <rect x="14" y="14" width="372" height="282" fill="none" stroke="var(--rule-strong)" stroke-width="1" />
  <rect x="20" y="20" width="360" height="270" fill="none" stroke="var(--rule)" stroke-width="0.75" />

  <!-- Мягкие лучи света из центра -->
  <g stroke="var(--rule)" stroke-width="0.8" opacity="0.85">
    <line x1="200" y1="138" x2="200" y2="28" />
    <line x1="200" y1="138" x2="122" y2="36" />
    <line x1="200" y1="138" x2="278" y2="36" />
    <line x1="200" y1="138" x2="62" y2="78" />
    <line x1="200" y1="138" x2="338" y2="78" />
    <line x1="200" y1="138" x2="38" y2="138" />
    <line x1="200" y1="138" x2="362" y2="138" />
  </g>

  <!-- Концентрические стеклянные кольца (символ колбы, циферблата и мира) -->
  <circle cx="200" cy="138" r="96" fill="var(--surface-alt)" stroke="var(--rule-strong)" stroke-width="1" />
  <circle cx="200" cy="138" r="76" fill="none" stroke="var(--brass)" stroke-width="1.1" stroke-dasharray="3 4" />
  <circle cx="200" cy="138" r="54" fill="var(--bg)" stroke="var(--accent)" stroke-width="1.2" opacity="0.92" />

  <!-- Солнце / диск маяка -->
  <circle cx="200" cy="112" r="19" fill="var(--brass)" opacity="0.88" />
  <circle cx="200" cy="112" r="25" fill="none" stroke="var(--brass)" stroke-width="0.75" opacity="0.6" />

  <!-- Силуэт ступенчатой башни Инкубатория / маяка в эстетике ар-деко -->
  <path d="M168 228 V148 H180 V126 H192 V98 H208 V126 H220 V148 H232 V228 Z" fill="var(--accent)" />
  <!-- Симметричные боковые крылья города -->
  <path d="M132 228 V178 H152 V160 H168 V228 Z" fill="var(--accent)" opacity="0.72" />
  <path d="M232 228 V160 H248 V178 H268 V228 Z" fill="var(--accent)" opacity="0.72" />
  <!-- Внутренняя эмблема T и вертикальные прорези окон -->
  <line x1="186" y1="142" x2="214" y2="142" stroke="var(--surface)" stroke-width="2.2" />
  <line x1="200" y1="142" x2="200" y2="212" stroke="var(--surface)" stroke-width="2.2" />
  <g stroke="var(--surface)" stroke-width="1" opacity="0.62">
    <line x1="188" y1="158" x2="188" y2="210" />
    <line x1="212" y1="158" x2="212" y2="210" />
    <line x1="174" y1="168" x2="174" y2="210" />
    <line x1="226" y1="168" x2="226" y2="210" />
  </g>

  <!-- Террасы пустыни Мальпаис на переднем плане -->
  <path d="M20 236 L78 216 H124 L152 228 H248 L280 212 H326 L380 234 V290 H20 Z" fill="var(--surface-alt)" stroke="var(--rule-strong)" stroke-width="1" />
  <path d="M20 256 L112 240 L176 252 L244 238 L318 250 L380 242 V290 H20 Z" fill="var(--brass)" opacity="0.22" />

  <!-- Стрелка компаса (отсылка к финалу на маяке) -->
  <g transform="translate(200 264)" stroke="var(--brass)" stroke-width="1.1" fill="none">
    <line x1="-54" y1="0" x2="54" y2="0" opacity="0.7" />
    <polygon points="0,-10 3.6,0 0,10 -3.6,0" fill="var(--brass)" />
    <polygon points="-11,0 0,-2.8 11,0 0,2.8" fill="var(--accent)" stroke="var(--accent)" stroke-width="0.5" />
    <circle cx="0" cy="0" r="14" opacity="0.45" />
  </g>
</svg>`;

export const VIGNETTES = {
  hatchery: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="8" y1="21" x2="78" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="162" y1="21" x2="232" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <circle cx="98" cy="21" r="7" fill="none" stroke="var(--accent)" stroke-width="1.2" />
    <circle cx="120" cy="21" r="11" fill="var(--accent-soft)" stroke="var(--brass)" stroke-width="1.2" />
    <circle cx="120" cy="21" r="3" fill="var(--brass)" />
    <circle cx="142" cy="21" r="7" fill="none" stroke="var(--accent)" stroke-width="1.2" />
  </svg>`,
  cracks: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="8" y1="21" x2="76" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="164" y1="21" x2="232" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <path d="M84 26 Q102 15 120 26 T156 26" fill="none" stroke="var(--accent)" stroke-width="1.3" />
    <path d="M92 31 Q110 22 128 31 T148 30" fill="none" stroke="var(--rule-strong)" stroke-width="0.9" />
    <circle cx="120" cy="13" r="6" fill="none" stroke="var(--brass)" stroke-width="1.2" />
  </svg>`,
  malpais: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="8" y1="28" x2="74" y2="28" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="166" y1="28" x2="232" y2="28" stroke="var(--rule-strong)" stroke-width="1" />
    <path d="M74 28 L94 16 H112 L120 22 L129 14 H147 L166 28 Z" fill="var(--brass-soft)" stroke="var(--brass)" stroke-width="1.2" />
    <circle cx="120" cy="9" r="4" fill="var(--brass)" />
  </svg>`,
  london: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="8" y1="29" x2="82" y2="29" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="158" y1="29" x2="232" y2="29" stroke="var(--rule-strong)" stroke-width="1" />
    <path d="M86 29 V20 H98 V14 H111 V7 H129 V14 H142 V20 H154 V29 Z" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.2" />
    <line x1="114" y1="15" x2="126" y2="15" stroke="var(--brass)" stroke-width="1.3" />
    <line x1="120" y1="15" x2="120" y2="26" stroke="var(--brass)" stroke-width="1.3" />
  </svg>`,
  duel: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="8" y1="21" x2="88" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="152" y1="21" x2="232" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <circle cx="120" cy="21" r="14" fill="none" stroke="var(--rule-strong)" stroke-width="1" />
    <polygon points="120,5 123.8,21 120,37 116.2,21" fill="var(--brass)" />
    <polygon points="104,21 120,17.5 136,21 120,24.5" fill="var(--accent)" />
  </svg>`,
  epilogue: `<svg viewBox="0 0 240 42" aria-hidden="true">
    <line x1="16" y1="21" x2="96" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <line x1="144" y1="21" x2="224" y2="21" stroke="var(--rule-strong)" stroke-width="1" />
    <path d="M120 10 L123 18 L131 21 L123 24 L120 32 L117 24 L109 21 L117 18 Z" fill="var(--brass)" />
  </svg>`
};
