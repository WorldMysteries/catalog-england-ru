export const COVER_SVG = `<svg viewBox="0 0 420 310" role="img" aria-label="Белый Сфинкс на бронзовом пьедестале под дугой солнца и часовыми кольцами">
  <defs>
    <linearGradient id="tm-sky-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--art-sky-deep)"/>
      <stop offset="100%" stop-color="var(--art-sky)"/>
    </linearGradient>
  </defs>
  <rect width="420" height="310" fill="url(#tm-sky-grad)"/>
  <!-- Орбитальные дуги солнца и циферблат времени -->
  <circle cx="210" cy="142" r="108" fill="none" stroke="var(--art-sun)" stroke-opacity="0.32" stroke-width="1"/>
  <circle cx="210" cy="142" r="92" fill="none" stroke="var(--art-sun)" stroke-opacity="0.22" stroke-width="1" stroke-dasharray="3 5"/>
  <circle cx="210" cy="142" r="68" fill="var(--art-sun-pale)"/>
  <circle cx="210" cy="142" r="46" fill="var(--art-sun)"/>
  <!-- Серп затмения / далекого диска -->
  <circle cx="228" cy="134" r="39" fill="var(--art-sky-deep)" fill-opacity="0.58"/>
  <!-- Риски циферблата -->
  <g stroke="var(--art-stone-mid)" stroke-opacity="0.55" stroke-width="1.2">
    <line x1="210" y1="26" x2="210" y2="38"/>
    <line x1="210" y1="246" x2="210" y2="258"/>
    <line x1="94" y1="142" x2="106" y2="142"/>
    <line x1="314" y1="142" x2="326" y2="142"/>
    <line x1="128" y1="60" x2="136" y2="68"/>
    <line x1="292" y1="60" x2="284" y2="68"/>
    <line x1="128" y1="224" x2="136" y2="216"/>
    <line x1="292" y1="224" x2="284" y2="216"/>
  </g>
  <!-- Дальние холмы долины Темзы -->
  <path d="M0 214 Q95 190 198 206 T420 198 V310 H0 Z" fill="var(--art-stone-light)" fill-opacity="0.55"/>
  <path d="M0 230 Q140 212 260 226 T420 220 V310 H0 Z" fill="var(--art-ground)"/>
  <!-- Силуэты плакучих ив и кустов -->
  <g fill="var(--art-stone-mid)" fill-opacity="0.34">
    <ellipse cx="62" cy="212" rx="22" ry="30"/>
    <ellipse cx="86" cy="219" rx="16" ry="21"/>
    <ellipse cx="348" cy="208" rx="26" ry="34"/>
    <ellipse cx="322" cy="220" rx="15" ry="18"/>
  </g>
  <!-- Крылатый Белый Сфинкс на бронзовом пьедестале -->
  <g fill="var(--art-stone)">
    <!-- Ступени -->
    <rect x="132" y="256" width="156" height="8" rx="1"/>
    <rect x="142" y="248" width="136" height="8" rx="1"/>
    <!-- Бронзовый пьедестал и створки -->
    <rect x="154" y="198" width="112" height="50"/>
    <rect x="186" y="208" width="48" height="40" fill="var(--art-sky)" fill-opacity="0.24"/>
    <line x1="210" y1="208" x2="210" y2="248" stroke="var(--art-stone)" stroke-width="1.8"/>
    <circle cx="204" cy="229" r="2.1" fill="var(--art-sun)"/>
    <circle cx="216" cy="229" r="2.1" fill="var(--art-sun)"/>
    <!-- Карниз -->
    <rect x="148" y="192" width="124" height="6" rx="1"/>
    <!-- Крылья Сфинкса -->
    <path d="M196 168 L138 124 L147 148 L135 153 L156 172 L182 184 Z"/>
    <path d="M224 168 L282 124 L273 148 L285 153 L264 172 L238 184 Z"/>
    <!-- Корпус, лапы и голова -->
    <path d="M174 192 C178 176 190 166 210 166 C230 166 242 176 246 192 Z"/>
    <rect x="180" y="185" width="60" height="7" rx="2"/>
    <path d="M197 166 L201 140 Q210 132 219 140 L223 166 Z"/>
    <circle cx="210" cy="138" r="11"/>
    <path d="M194 148 Q210 123 226 148 L220 156 L200 156 Z" fill-opacity="0.78"/>
  </g>
  <!-- Лужайка и ось кварцевого рычага на переднем плане -->
  <line x1="36" y1="264" x2="384" y2="264" stroke="var(--art-stone-mid)" stroke-opacity="0.45" stroke-width="1"/>
  <text x="210" y="288" text-anchor="middle" font-family="'Cormorant Garamond', Georgia, serif" font-size="13" letter-spacing="4" fill="var(--art-stone-mid)">MDCCCXCV · DCCCII DCCCI</text>
</svg>`;

const FRAME = (inner, label) =>
  `<svg viewBox="0 0 280 54" role="img" aria-label="${label}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <line x1="6" y1="27" x2="94" y2="27" stroke="var(--rule)" stroke-width="1"/>
  <line x1="186" y1="27" x2="274" y2="27" stroke="var(--rule)" stroke-width="1"/>
  <circle cx="94" cy="27" r="2" fill="var(--accent)"/>
  <circle cx="186" cy="27" r="2" fill="var(--accent)"/>
  ${inner}
</svg>`;

export const VIGNETTES = {
  cube: FRAME(
    `<rect x="121" y="13" width="24" height="24" stroke="var(--art-stone)" stroke-width="1.3"/>
     <rect x="133" y="19" width="24" height="24" stroke="var(--accent)" stroke-width="1.2"/>
     <line x1="121" y1="13" x2="133" y2="19" stroke="var(--art-stone-mid)" stroke-width="0.9"/>
     <line x1="145" y1="13" x2="157" y2="19" stroke="var(--art-stone-mid)" stroke-width="0.9"/>
     <line x1="121" y1="37" x2="133" y2="43" stroke="var(--art-stone-mid)" stroke-width="0.9"/>
     <line x1="145" y1="37" x2="157" y2="43" stroke="var(--art-stone-mid)" stroke-width="0.9"/>`,
    'Геометрия четвёртого измерения'
  ),
  watch: FRAME(
    `<circle cx="140" cy="28" r="18" stroke="var(--art-stone)" stroke-width="1.3"/>
     <circle cx="140" cy="28" r="14" stroke="var(--accent)" stroke-opacity="0.55" stroke-width="0.9"/>
     <rect x="136" y="6" width="8" height="4" rx="1" stroke="var(--art-stone)" stroke-width="1.1"/>
     <line x1="140" y1="28" x2="140" y2="17" stroke="var(--art-stone)" stroke-width="1.4"/>
     <line x1="140" y1="28" x2="149" y2="33" stroke="var(--accent)" stroke-width="1.4"/>
     <circle cx="140" cy="28" r="2" fill="var(--accent)"/>`,
    'Карманные часы'
  ),
  dial: FRAME(
    `<path d="M110 38 A30 30 0 0 1 170 38" stroke="var(--art-stone)" stroke-width="1.2"/>
     <path d="M119 38 A21 21 0 0 1 161 38" stroke="var(--accent)" stroke-dasharray="2.5 3.5" stroke-width="1.2"/>
     <line x1="140" y1="38" x2="158" y2="15" stroke="var(--accent)" stroke-width="1.6"/>
     <circle cx="140" cy="38" r="3" fill="var(--art-stone)"/>
     <circle cx="158" cy="15" r="2.6" fill="var(--accent)"/>`,
    'Стрелка ускоряющегося времени'
  ),
  sphinx: FRAME(
    `<rect x="122" y="34" width="36" height="12" stroke="var(--art-stone)" stroke-width="1.2"/>
     <path d="M132 34 L112 18 L119 30 L127 34 Z" fill="var(--art-stone)" fill-opacity="0.8"/>
     <path d="M148 34 L168 18 L161 30 L153 34 Z" fill="var(--art-stone)" fill-opacity="0.8"/>
     <circle cx="140" cy="20" r="5" fill="var(--accent)"/>
     <path d="M133 34 L136 25 H144 L147 34 Z" fill="var(--art-stone)"/>`,
    'Силуэт Белого Сфинкса'
  ),
  doors: FRAME(
    `<rect x="120" y="11" width="40" height="33" stroke="var(--art-stone)" stroke-width="1.3"/>
     <line x1="140" y1="11" x2="140" y2="44" stroke="var(--art-stone)" stroke-width="1.2"/>
     <circle cx="134" cy="28" r="2.2" stroke="var(--accent)" stroke-width="1.2"/>
     <circle cx="146" cy="28" r="2.2" stroke="var(--accent)" stroke-width="1.2"/>
     <line x1="114" y1="44" x2="166" y2="44" stroke="var(--art-stone-mid)" stroke-width="1.2"/>`,
    'Запертые бронзовые створки'
  ),
  blossom: FRAME(
    `<path d="M140 44 V26" stroke="var(--art-stone)" stroke-width="1.2"/>
     <circle cx="140" cy="19" r="3.4" fill="var(--accent)"/>
     <ellipse cx="140" cy="12" rx="3" ry="5" stroke="var(--art-stone)" stroke-width="1.1"/>
     <ellipse cx="147" cy="19" rx="5" ry="3" stroke="var(--art-stone)" stroke-width="1.1"/>
     <ellipse cx="133" cy="19" rx="5" ry="3" stroke="var(--art-stone)" stroke-width="1.1"/>
     <ellipse cx="140" cy="26" rx="3" ry="5" stroke="var(--art-stone)" stroke-width="1.1"/>
     <path d="M116 42 Q128 38 140 42 T164 42" stroke="var(--accent)" stroke-opacity="0.65" stroke-width="1"/>`,
    'Речная волна и цветок Уины'
  ),
  shaft: FRAME(
    `<ellipse cx="140" cy="14" rx="22" ry="6" stroke="var(--art-stone)" stroke-width="1.2"/>
     <line x1="118" y1="14" x2="124" y2="45" stroke="var(--art-stone)" stroke-width="1.2"/>
     <line x1="162" y1="14" x2="156" y2="45" stroke="var(--art-stone)" stroke-width="1.2"/>
     <line x1="135" y1="19" x2="135" y2="45" stroke="var(--accent)" stroke-width="1"/>
     <line x1="145" y1="19" x2="145" y2="45" stroke="var(--accent)" stroke-width="1"/>
     <line x1="135" y1="25" x2="145" y2="25" stroke="var(--accent)" stroke-width="1"/>
     <line x1="135" y1="32" x2="145" y2="32" stroke="var(--accent)" stroke-width="1"/>
     <line x1="135" y1="39" x2="145" y2="39" stroke="var(--accent)" stroke-width="1"/>`,
    'Вентиляционный колодец'
  ),
  split: FRAME(
    `<circle cx="140" cy="27" r="18" stroke="var(--art-stone)" stroke-width="1.2"/>
     <path d="M122 27 A18 18 0 0 0 158 27 Z" fill="var(--art-stone)" fill-opacity="0.82"/>
     <circle cx="140" cy="18" r="4" fill="var(--accent)"/>
     <line x1="114" y1="27" x2="166" y2="27" stroke="var(--accent)" stroke-width="1.2"/>`,
    'Два мира — верхний и подземный'
  ),
  palace: FRAME(
    `<path d="M114 21 L140 10 L166 21 Z" stroke="var(--art-stone)" stroke-width="1.2"/>
     <line x1="120" y1="21" x2="120" y2="42" stroke="var(--art-stone)" stroke-width="1.6"/>
     <line x1="130" y1="21" x2="130" y2="42" stroke="var(--art-stone)" stroke-width="1.6"/>
     <line x1="140" y1="21" x2="140" y2="42" stroke="var(--accent)" stroke-width="1.6"/>
     <line x1="150" y1="21" x2="150" y2="42" stroke="var(--art-stone)" stroke-width="1.6"/>
     <line x1="160" y1="21" x2="160" y2="42" stroke="var(--art-stone)" stroke-width="1.6"/>
     <line x1="112" y1="42" x2="168" y2="42" stroke="var(--art-stone)" stroke-width="1.3"/>`,
    'Колоннада Дворца зелёного фарфора'
  ),
  flame: FRAME(
    `<path d="M140 9 C149 20 154 27 154 34 A14 14 0 0 1 126 34 C126 27 131 20 140 9 Z" stroke="var(--art-stone)" stroke-width="1.3"/>
     <path d="M140 20 C145 26 147 30 147 34 A7 7 0 0 1 133 34 C133 30 135 26 140 20 Z" fill="var(--accent)"/>
     <circle cx="119" cy="18" r="1.4" fill="var(--accent)"/>
     <circle cx="160" cy="15" r="1.6" fill="var(--accent)"/>
     <circle cx="164" cy="26" r="1.1" fill="var(--art-stone-mid)"/>`,
    'Огонь в ночном лесу'
  ),
  openDoors: FRAME(
    `<polygon points="116,13 128,17 128,40 116,44" stroke="var(--art-stone)" stroke-width="1.2" fill="var(--art-stone)" fill-opacity="0.14"/>
     <polygon points="164,13 152,17 152,40 164,44" stroke="var(--art-stone)" stroke-width="1.2" fill="var(--art-stone)" fill-opacity="0.14"/>
     <rect x="128" y="13" width="24" height="31" stroke="var(--art-stone-mid)" stroke-width="1"/>
     <circle cx="140" cy="29" r="5" stroke="var(--accent)" stroke-width="1.4"/>
     <line x1="140" y1="24" x2="146" y2="18" stroke="var(--accent)" stroke-width="1.4"/>`,
    'Раскрытые створки пьедестала'
  ),
  eclipse: FRAME(
    `<circle cx="140" cy="27" r="17" fill="var(--accent)" fill-opacity="0.88"/>
     <circle cx="145" cy="27" r="15.5" fill="var(--bg)"/>
     <line x1="108" y1="40" x2="172" y2="40" stroke="var(--art-stone)" stroke-width="1.2"/>
     <line x1="120" y1="44" x2="160" y2="44" stroke="var(--art-stone-mid)" stroke-opacity="0.6" stroke-width="1"/>`,
    'Затмение умирающего солнца'
  ),
  twoFlowers: FRAME(
    `<path d="M132 43 Q133 30 128 21" stroke="var(--art-stone)" stroke-width="1.2"/>
     <circle cx="128" cy="19" r="5" stroke="var(--accent)" stroke-width="1.2"/>
     <circle cx="128" cy="19" r="1.8" fill="var(--accent)"/>
     <path d="M148 43 Q147 31 153 22" stroke="var(--art-stone)" stroke-width="1.2"/>
     <circle cx="153" cy="20" r="5" stroke="var(--accent)" stroke-width="1.2"/>
     <circle cx="153" cy="20" r="1.8" fill="var(--accent)"/>
     <line x1="118" y1="43" x2="162" y2="43" stroke="var(--rule)" stroke-width="1"/>`,
    'Два белых увядших цветка'
  ),
  compass: FRAME(
    `<circle cx="140" cy="27" r="16" stroke="var(--art-stone)" stroke-width="1.2"/>
     <polygon points="140,12 144,27 140,42 136,27" stroke="var(--accent)" stroke-width="1.1" fill="var(--accent)" fill-opacity="0.24"/>
     <line x1="124" y1="27" x2="156" y2="27" stroke="var(--art-stone-mid)" stroke-width="1"/>
     <circle cx="140" cy="27" r="2" fill="var(--art-stone)"/>`,
    'Компас послесловия'
  )
};
