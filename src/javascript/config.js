// CONFIG
// Все настройки и данные синтезатора. Здесь можно менять звуки, рисунки и тексты,
// не трогая логику в engine.js и компонентах.

// Лады: steps — полутоны от тоники для 8 ступеней (0–7)
export const SCALES = [
  {
    name: 'Заупокой',
    hint: 'фригийский лад: полутон над тоникой давит и тревожит',
    steps: [0, 1, 3, 5, 7, 8, 10, 12]
  },
  {
    name: 'Плач',
    hint: 'минорная пентатоника, не фальшивит',
    steps: [0, 3, 5, 7, 10, 12, 15, 17]
  },
  {
    name: 'Обряд',
    hint: 'дорийский лад, звучит старинно',
    steps: [0, 2, 3, 5, 7, 9, 10, 12]
  },
  {
    name: 'Морок',
    hint: 'целотонный, как во сне',
    steps: [0, 2, 4, 6, 8, 10, 12, 14]
  }
]

// Голоса. У каждого свои 8 шагов и свои ручки. on — какие шаги звучат, degrees — ступень лада (0–7).
// modes (если есть) — готовые настрои: при выборе ручки встают в эти положения.
const VOWEL_MODES = [
  { name: 'А', hint: 'открытый, звонкий', values: { vowel: 0 } },
  { name: 'О', hint: 'округлый, грудной', values: { vowel: 1 } },
  { name: 'У', hint: 'глухой, как из-за леса', values: { vowel: 2 } }
]

const MAIDEN_KNOBS = (second) => [
  {
    prop: 'wax',
    name: 'Воск',
    hint: 'как мягко вступает голос',
    min: 0,
    max: 1,
    value: 0.3
  },
  {
    prop: 'tremble',
    name: 'Дрожь',
    hint: 'вибрато: вступает не сразу, как у живых певиц',
    min: 0,
    max: 1,
    value: 0.4
  },
  {
    prop: 'scoop',
    name: 'Подъезд',
    hint: 'въезжает в ноту снизу, по-народному',
    min: 0,
    max: 1,
    value: 0.4
  },
  {
    prop: 'breath',
    name: 'Дыхание',
    hint: 'сколько воздуха в голосе',
    min: 0,
    max: 1,
    value: 0.4
  },
  {
    prop: 'second',
    name: 'Подголосок',
    hint: 'ещё две девушки поют на кварту ниже',
    min: 0,
    max: 1,
    value: second
  }
]

export const VOICES = [
  {
    key: 'devitsa',
    name: 'Запевала',
    about:
      'Ведущий девичий голос: три певицы поют одну мелодию чуть вразнобой, как в народном хоре. С клавиатуры поёт она.',
    root: 'D4',
    interval: '4n',
    length: '4n',
    volume: 0.85,
    on: [1, 1, 1, 1, 1, 1, 1, 0],
    degrees: [3, 4, 5, 4, 3, 2, 3, 3],
    mode: 'А',
    modes: VOWEL_MODES,
    knobs: MAIDEN_KNOBS(0.3)
  },
  {
    key: 'podruzhki',
    name: 'Подружки',
    about:
      'Четыре голоса пониже. Отвечают запевале, подпевают и тянут ноты под ней.',
    root: 'D4',
    interval: '4n',
    length: '4n.',
    volume: 0.75,
    on: [0, 0, 0, 0, 1, 1, 1, 1],
    degrees: [0, 0, 0, 0, 2, 1, 2, 0],
    mode: 'О',
    modes: VOWEL_MODES,
    knobs: MAIDEN_KNOBS(0)
  },
  {
    key: 'zhaleika',
    name: 'Жалейка',
    about:
      'Народная дудочка с пищиком: гнусавая, с украшениями — перед нотой проскакивает соседняя.',
    root: 'D5',
    interval: '8n',
    length: '8n',
    volume: 0.7,
    on: [1, 1, 0, 1, 1, 0, 1, 0],
    degrees: [0, 1, 0, 2, 1, 0, 3, 1],
    knobs: [
      {
        prop: 'breath',
        name: 'Дыхание',
        hint: 'сколько воздуха в звуке',
        min: 0,
        max: 1,
        value: 0.4
      },
      {
        prop: 'ornament',
        name: 'Украшения',
        hint: 'как часто проскакивает соседняя нота',
        min: 0,
        max: 1,
        value: 0.4
      },
      {
        prop: 'tremble',
        name: 'Дрожь',
        hint: 'вибрато',
        min: 0,
        max: 1,
        value: 0.3
      },
      {
        prop: 'brightness',
        name: 'Яркость',
        hint: 'гнусавее или мягче',
        min: 0,
        max: 1,
        value: 0.5
      }
    ]
  },
  {
    key: 'sheptunya',
    name: 'Шептунья',
    about:
      'Бабка шепчет заговор. Ползунок шага выбирает гласную: а, э, и, о, у, ы, я, ё.',
    root: 'D4',
    interval: '16n',
    length: '16n',
    volume: 0.75,
    on: [1, 1, 0, 1, 1, 1, 0, 1],
    degrees: [0, 3, 0, 4, 1, 2, 0, 6],
    knobs: [
      {
        prop: 'hiss',
        name: 'Шипение',
        hint: 'сколько «ш» и «с» в шёпоте',
        min: 0,
        max: 1,
        value: 0.5
      },
      {
        prop: 'near',
        name: 'Близко',
        hint: 'шепчет у самого уха или поодаль',
        min: 0,
        max: 1,
        value: 0.6
      },
      {
        prop: 'stumble',
        name: 'Сбивчивость',
        hint: 'сбивается и пропускает слоги',
        min: 0,
        max: 1,
        value: 0.25
      }
    ]
  },
  {
    key: 'svecha',
    name: 'Свеча',
    about: 'Звонкий колокольчик свечи. Звенит восьмыми и долго тает.',
    root: 'D4',
    interval: '8n',
    length: '8n',
    volume: 0.7,
    on: [1, 0, 0, 1, 0, 0, 1, 0],
    degrees: [4, 2, 5, 3, 6, 2, 7, 4],
    knobs: [
      {
        prop: 'wax',
        name: 'Воск',
        hint: 'как мягко загорается звук',
        min: 0,
        max: 1,
        value: 0.15
      },
      {
        prop: 'ring',
        name: 'Звон',
        hint: 'как долго тает',
        min: 0,
        max: 1,
        value: 0.5
      },
      {
        prop: 'metal',
        name: 'Медь',
        hint: 'насколько металлический звон',
        min: 0,
        max: 1,
        value: 0.5
      }
    ]
  },
  {
    key: 'varga',
    name: 'Варган',
    about:
      'Пружинящий щипок. Тон один, а мелодию «вытягивает» рот — как у настоящего варгана.',
    root: 'D4',
    interval: '8n',
    length: '8n',
    volume: 0.7,
    on: [1, 0, 1, 1, 0, 1, 1, 0],
    degrees: [0, 0, 3, 2, 0, 3, 4, 2],
    knobs: [
      {
        prop: 'mouth',
        name: 'Рот',
        hint: 'насколько узко выбирает обертоны',
        min: 0,
        max: 1,
        value: 0.6
      },
      {
        prop: 'ring',
        name: 'Звон',
        hint: 'как долго дрожит язычок',
        min: 0,
        max: 1,
        value: 0.5
      },
      {
        prop: 'spring',
        name: 'Пружина',
        hint: 'насколько «боингает» щипок',
        min: 0,
        max: 1,
        value: 0.5
      }
    ]
  },
  {
    key: 'gul',
    name: 'Гул',
    about: 'Низкий гул из-под земли. Тянет длинные ноты.',
    root: 'D2',
    interval: '2n',
    length: '2n',
    volume: 0.8,
    on: [1, 0, 0, 1, 1, 0, 0, 1],
    degrees: [0, 0, 0, 3, 2, 0, 0, 4],
    knobs: [
      {
        prop: 'wax',
        name: 'Воск',
        hint: 'как мягко вступает',
        min: 0,
        max: 1,
        value: 0.2
      },
      {
        prop: 'depth',
        name: 'Глубина',
        hint: 'насколько открыт звук в начале ноты',
        min: 0,
        max: 1,
        value: 0.5
      },
      {
        prop: 'growl',
        name: 'Рык',
        hint: 'гудящий резонанс',
        min: 0,
        max: 1,
        value: 0.4
      }
    ]
  }
]

// Форманты гласных (Гц): через них пилообразная волна начинает «петь»
export const VOWELS = {
  А: [850, 1220, 2810, 3300],
  О: [600, 1000, 2800, 3300],
  У: [370, 950, 2670, 3300]
}
export const FORMANT_GAINS = [1, 0.7, 0.35, 0.2]

// Хор Нави: три группы, у каждой своя гласная и своя громкость
export const CHOIR_GROUPS = [
  { vowel: 'А', level: 0.5 },
  { vowel: 'О', level: 0.3 },
  { vowel: 'У', level: 0 }
]

// Шесть певчих: группа, базовая нота, длины нот в четвертях, сдвиг по ступеням, потолок ступени
export const CHOIR_VOICES = [
  {
    group: 0,
    root: 'D5',
    lengths: [2, 4, 4],
    offset: 0,
    maxDegree: 4,
    pan: -0.4
  },
  {
    group: 0,
    root: 'D4',
    lengths: [2, 2, 4],
    offset: 2,
    maxDegree: 7,
    pan: 0.3
  },
  {
    group: 1,
    root: 'D4',
    lengths: [4, 4, 6],
    offset: 0,
    maxDegree: 7,
    pan: -0.2
  },
  {
    group: 1,
    root: 'D3',
    lengths: [4, 6, 8],
    offset: 2,
    maxDegree: 5,
    pan: 0.4
  },
  {
    group: 2,
    root: 'D5',
    lengths: [4, 6, 8],
    offset: 0,
    maxDegree: 4,
    pan: 0.5
  },
  {
    group: 2,
    root: 'D3',
    lengths: [4, 8, 8],
    offset: 3,
    maxDegree: 7,
    pan: -0.5
  }
]

// Обережная вышивка — ритм. Каждый ряд — свой звук и своя нить.
export const RITUAL = [
  {
    key: 'udar',
    name: 'Удар',
    hint: 'глубокая бочка, высота падает',
    thread: 'black'
  },
  {
    key: 'baraban',
    name: 'Барабан',
    hint: 'большой обрядовый барабан',
    thread: 'black'
  },
  { key: 'hlopok', name: 'Хлопок', hint: 'хлопок в ладони', thread: 'red' },
  {
    key: 'shelest',
    name: 'Шелест',
    hint: 'быстрый высокий шорох',
    thread: 'white'
  },
  { key: 'buben', name: 'Бубен', hint: 'бубенцы ряженых', thread: 'red' },
  {
    key: 'shagi',
    name: 'Шаги',
    hint: 'хруст снега под ногами',
    thread: 'white'
  },
  { key: 'tresk', name: 'Треск', hint: 'лёд и костёр', thread: 'red' },
  { key: 'zvon', name: 'Звон', hint: 'дальний колокольчик', thread: 'white' }
]

// Готовые узоры: x — крестик, точка — пусто
export const RITUAL_PRESETS = {
  Святки: {
    udar: 'x.......x.......',
    shagi: 'x...x...x...x...',
    buben: '....x.......x...',
    tresk: '..x...x...x...x.',
    zvon: '.......x........'
  },
  Запев: {
    udar: 'x.......x.......',
    shelest: '....x.......x...',
    shagi: 'x...x...x...x...',
    tresk: '......x.......x.'
  },
  Ночь: {
    udar: 'x.........x.....',
    hlopok: '........x.......',
    shelest: 'x.x.x.x.x.x.xxxx',
    tresk: '...x.......x....'
  },
  Набег: {
    udar: 'x.......x.......',
    baraban: 'x.x.x.x.x.x.x.xx',
    hlopok: '....x.......x...',
    shelest: '..x...x...x...x.',
    zvon: 'x...............'
  },
  Пляска: {
    udar: 'x...x...x...x...',
    hlopok: '....x.......x...',
    shelest: '..x...x...x...x.',
    buben: 'x.xxx.xxx.xxx.xx',
    shagi: '.x...x...x...x..'
  },
  Ход: {
    udar: 'x.......x.......',
    shagi: 'x.x.x.x.x.x.x.x.',
    buben: 'x...x...x...x...'
  },
  Тишина: {}
}

// Нечисть, которую можно позвать из чащи. x — где стоит на сцене (0–1200)
export const CREATURES = [
  {
    key: 'leshy',
    name: 'Леший',
    what: 'уханье и «ау-у»',
    x: 330,
    svg: '<path d="M-40 0C-36-80-34-160-26-190C-30-205-20-222 0-224C20-222 30-205 26-190C34-160 36-80 40 0Z"/><path d="M-10-214L-30-258L-52-270M-30-258L-28-288M-40-264L-60-252M10-214L30-258L52-270M30-258L28-288M40-264L60-252M-26-150C-50-130-60-100-74-70M-74-70L-84-60M-74-70L-70-52M26-150C50-130 60-100 74-70M74-70L84-60M74-70L70-52" stroke="#1c2629" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-12-180C-14-150-8-130-4-110M0-178C0-150 2-128 4-104M12-180C14-152 10-132 8-112" stroke="#30403a" stroke-width="3" fill="none"/><circle class="eye" cx="-9" cy="-200" r="3.6"/><circle class="eye" cx="9" cy="-200" r="3.6"/>'
  },
  {
    key: 'kiki',
    name: 'Кикимора',
    what: 'хихиканье и шорох',
    x: 465,
    svg: '<path d="M-18 0C-22-40-20-80-12-100C-24-104-26-120-14-128C-6-134 8-134 16-126C26-118 22-104 12-100C20-80 22-40 18 0Z"/><path d="M-14-126C-30-110-34-80-42-58M-6-132C-24-120-26-96-30-80M14-126C30-112 34-86 40-64M6-132C20-124 24-104 26-88M-12-90C-40-80-50-60-62-40M-62-40L-72-34M-62-40L-70-26M-62-40L-60-24M12-90C34-84 44-70 54-54M54-54L64-50M54-54L62-40" stroke="#1d2427" stroke-width="3" fill="none" stroke-linecap="round"/><circle class="eye" cx="-5" cy="-117" r="2.6"/><circle class="eye" cx="6" cy="-117" r="2.6"/>'
  },
  {
    key: 'voron',
    name: 'Ворон',
    what: 'крылья и карканье',
    x: 600,
    svg: '<path d="M-34 0L-30-8C-40-20-44-40-36-58C-30-72-14-80 2-80C10-94 24-98 34-92L52-88L36-82C40-70 38-54 30-42L44 -6L36 0L22-30C14-24 4-22-6-24L-20 0Z"/><path d="M-30-58C-60-70-80-60-96-40C-80-46-66-44-56-38C-70-30-78-18-82-4C-62-20-44-28-28-34Z"/><path d="M28-60C56-80 82-78 100-62C84-62 72-58 64-50C78-46 88-36 92-22C72-34 52-38 34-40Z"/><circle class="eye" cx="22" cy="-86" r="3"/>'
  },
  {
    key: 'yaga',
    name: 'Баба Яга',
    what: 'скрипучий хохот',
    x: 760,
    svg: '<path d="M-55 0C-60-50-48-110-18-138C-8-150 6-158 22-156C40-154 52-140 50-122C62-118 70-112 66-106C58-104 52-104 48-100C46-70 50-30 45 0Z"/><path d="M68-140L84 0" stroke="#141a1c" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="-92" r="7"/><path d="M-30-120C-50-100-60-60-70-30" stroke="#141a1c" stroke-width="4" fill="none"/><circle class="eye" cx="36" cy="-128" r="3.4"/>'
  },
  {
    key: 'ryazhenyi',
    name: 'Ряженый',
    what: 'рык и бубенцы',
    x: 885,
    svg: '<path d="M-45 0C-44-80-38-150-24-180C-20-190 20-190 24-180C38-150 44-80 45 0Z"/><path d="M-10-205L-30-232L-58-238M-30-232L-34-258M-44-236L-52-262M10-205L30-232L58-238M30-232L34-258M44-236L52-262" stroke="#d8d3c6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-14-178C-16-200-10-214 0-214C10-214 16-200 14-178C10-168-10-168-14-178Z" fill="#d8d3c6"/><circle cx="-6" cy="-196" r="4" fill="#111"/><circle cx="6" cy="-196" r="4" fill="#111"/><circle class="eye red" cx="-6" cy="-196" r="1.6"/><circle class="eye red" cx="6" cy="-196" r="1.6"/>'
  }
]

// ---------- напевы ----------
// Готовые настрои всего синтезатора по мотивам песен-референсов.
// Мелодии свои: взяты темп, лад, характер ритма и манера пения, а не ноты песен.
const OFF = { on: [0, 0, 0, 0, 0, 0, 0, 0], degrees: [0, 0, 0, 0, 0, 0, 0, 0] }

export const NAPEVY = [
  {
    name: 'Ночь',
    hint: 'медленный тяжёлый бит, гулкая бочка, долгие девичьи голоса',
    bpm: 89,
    scale: 'Плач',
    ritual: 'Ночь',
    choir: { mode: 'hold', levels: [0.4, 0.3, 0.1] },
    voices: {
      devitsa: {
        on: [1, 0, 1, 1, 1, 0, 1, 0],
        degrees: [5, 5, 6, 5, 4, 4, 3, 3]
      },
      podruzhki: {
        on: [1, 0, 0, 0, 1, 0, 0, 0],
        degrees: [2, 0, 0, 0, 1, 0, 0, 0]
      },
      svecha: {
        on: [0, 0, 1, 0, 0, 0, 1, 0],
        degrees: [4, 4, 7, 4, 4, 4, 5, 4]
      },
      varga: OFF,
      gul: { on: [1, 0, 0, 0, 1, 0, 0, 0], degrees: [0, 0, 0, 0, 5, 0, 0, 0] }
    }
  },
  {
    name: 'Набег',
    hint: 'большие барабаны, отрывистые колокольчики, хор чеканит',
    bpm: 99,
    scale: 'Заупокой',
    ritual: 'Набег',
    choir: { mode: 'chant', levels: [0.6, 0.5, 0.3] },
    voices: {
      devitsa: {
        on: [1, 0, 0, 0, 1, 0, 0, 0],
        degrees: [4, 0, 0, 0, 5, 0, 0, 0]
      },
      podruzhki: {
        on: [1, 0, 0, 0, 1, 0, 0, 0],
        degrees: [2, 0, 0, 0, 3, 0, 0, 0]
      },
      svecha: {
        on: [1, 1, 1, 1, 1, 1, 1, 1],
        degrees: [0, 0, 4, 0, 3, 0, 2, 1]
      },
      varga: OFF,
      gul: { on: [1, 0, 1, 0, 1, 0, 1, 0], degrees: [0, 0, 0, 0, 1, 0, 0, 0] }
    }
  },
  {
    name: 'Пляска',
    hint: 'быстрый бит, варган пружинит, девицы перекликаются',
    bpm: 124,
    scale: 'Обряд',
    ritual: 'Пляска',
    choir: { mode: 'hold', levels: [0.2, 0, 0] },
    voices: {
      devitsa: {
        on: [1, 1, 1, 1, 0, 0, 0, 0],
        degrees: [4, 3, 4, 2, 0, 0, 0, 0]
      },
      podruzhki: {
        on: [0, 0, 0, 0, 1, 1, 1, 1],
        degrees: [0, 0, 0, 0, 2, 1, 2, 0]
      },
      svecha: OFF,
      varga: {
        on: [1, 1, 1, 0, 1, 1, 1, 1],
        degrees: [0, 3, 2, 0, 4, 3, 2, 3]
      },
      gul: { on: [1, 0, 1, 0, 1, 0, 1, 0], degrees: [0, 0, 0, 0, 1, 0, 0, 0] }
    }
  },
  {
    name: 'Святки',
    hint: 'спокойное гадание в лесу — как в самом начале',
    bpm: 72,
    scale: 'Заупокой',
    ritual: 'Святки',
    choir: { mode: 'hold', levels: [0.5, 0.3, 0] },
    voices: {}
  }
]

// ---------- обряды ----------
// Четыре песни-обряда, у каждого свой лад, темп, мелодии и ход.
// bar — с какого такта начинается кусок. voices — рисунки голосов на этот кусок
// (не указан — голос молчит), ritual — узор ритма, choir — хор,
// bridge — куда и за сколько тактов уходит огонёк на мосту,
// events — что ещё случается: гадания, нечисть, стук, «не оглядывайся».
// У запевалы, подружек и шептуньи 8 шагов — это 2 такта, у свечи, варгана и жалейки — 1 такт,
// у гула — 4 такта.

const p = (on, degrees) => ({ on, degrees })
const X = [1, 1, 1, 1, 1, 1, 1, 0] // семь нот и вдох
const CALL = [1, 1, 1, 1, 0, 0, 0, 0] // запев, потом пауза для ответа
const ANSWER = [0, 0, 0, 0, 1, 1, 1, 1] // ответ во второй половине

// общие подклады
const SVECHA = {
  sparse: p([1, 0, 0, 0, 0, 0, 1, 0], [4, 0, 0, 0, 0, 0, 3, 0]),
  soft: p([1, 0, 0, 1, 0, 0, 1, 0], [5, 0, 0, 4, 0, 0, 3, 0]),
  run: p([1, 1, 1, 1, 1, 1, 1, 1], [5, 3, 4, 3, 5, 3, 6, 4])
}
const VARGA = {
  pulse: p([1, 0, 1, 1, 0, 1, 1, 0], [0, 0, 3, 2, 0, 3, 4, 2]),
  drive: p([1, 1, 1, 0, 1, 1, 1, 1], [0, 3, 2, 0, 4, 3, 2, 3])
}
const GUL = {
  root: p([1, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]),
  walk: p([1, 0, 1, 0, 1, 0, 1, 0], [0, 0, 2, 0, 3, 0, 1, 0]),
  drive: p([1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 3, 3])
}
const HOLD = p([1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 2, 0, 0, 0])
const SHEP = {
  soft: p([1, 0, 1, 0, 1, 1, 0, 0], [0, 0, 3, 0, 4, 1, 0, 0]),
  spell: p([1, 1, 0, 1, 1, 1, 0, 1], [0, 3, 0, 4, 1, 2, 0, 6]),
  spell2: p([1, 1, 1, 1, 0, 1, 1, 0], [5, 1, 4, 2, 0, 3, 7, 0]),
  fast: p([1, 1, 1, 1, 1, 1, 1, 1], [2, 0, 4, 1, 3, 0, 5, 2])
}

// --- На суженого: лад «Плач» (0 ре, 1 фа, 2 соль, 3 ля, 4 до, 5 ре, 6 фа, 7 соль) ---
const S = {
  A: p(X, [3, 4, 5, 4, 3, 2, 3, 3]),
  B: p(X, [5, 6, 5, 4, 4, 3, 2, 2]),
  C: p([1, 1, 1, 1, 1, 1, 1, 1], [5, 6, 7, 6, 5, 4, 5, 5]),
  C2: p(X, [7, 6, 5, 4, 3, 4, 5, 5]),
  D: p([1, 1, 1, 0, 1, 1, 1, 0], [3, 2, 1, 1, 2, 1, 0, 0]),
  Acall: p(CALL, [3, 4, 5, 4, 0, 0, 0, 0]),
  Bcall: p(CALL, [5, 6, 5, 4, 0, 0, 0, 0]),
  Dcall: p(CALL, [3, 2, 1, 2, 0, 0, 0, 0]),
  Aans: p(ANSWER, [0, 0, 0, 0, 3, 2, 1, 2]),
  Bans: p(ANSWER, [0, 0, 0, 0, 3, 2, 2, 1]),
  Dans: p([0, 0, 0, 0, 1, 1, 0, 1], [0, 0, 0, 0, 1, 0, 0, 0]),
  Charm: p([1, 1, 1, 1, 1, 1, 1, 1], [3, 4, 5, 4, 3, 2, 3, 3]),
  C2harm: p(X, [5, 4, 3, 2, 1, 2, 3, 3])
}

// --- Колядки: лад «Обряд» (0 ре, 1 ми, 2 фа, 3 соль, 4 ля, 5 си, 6 до, 7 ре) ---
const K = {
  K1: p(X, [4, 4, 5, 4, 3, 2, 3, 3]),
  K2: p(X, [3, 4, 5, 6, 5, 4, 4, 4]),
  K3: p(X, [7, 6, 5, 4, 5, 4, 3, 3]),
  K4: p([1, 1, 1, 0, 1, 1, 1, 0], [4, 3, 2, 2, 1, 1, 0, 0]),
  K3harm: p(X, [5, 4, 3, 2, 3, 2, 1, 1]),
  // подружки выкрикивают «Ко-ля-да!»
  Koliada: p([0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 4, 4, 3, 0]),
  Z1: p([1, 1, 1, 1, 1, 1, 1, 1], [4, 5, 4, 3, 2, 3, 4, 4]),
  Z2: p(X, [5, 6, 7, 6, 5, 4, 5, 5]),
  Z3: p([1, 0, 1, 1, 1, 0, 1, 1], [4, 4, 3, 2, 1, 1, 0, 1])
}

// --- Заговор: лад «Заупокой» (0 ре, 1 ми-бемоль, 2 фа, 3 соль, 4 ля, 5 си-бемоль, 6 до, 7 ре) ---
const Z = {
  P1: p(X, [3, 3, 4, 3, 2, 1, 2, 2]),
  P2: p(X, [4, 5, 4, 3, 2, 3, 1, 1]),
  P3: p([1, 1, 1, 0, 1, 1, 1, 0], [2, 1, 0, 0, 1, 1, 0, 0]),
  P1harm: p(X, [1, 1, 2, 1, 0, 0, 0, 0]),
  P2harm: p(X, [2, 3, 2, 1, 0, 1, 0, 0]),
  // подружки тянут полутон «ре — ми-бемоль»: от него не по себе
  dread: p([1, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0])
}

// --- Деды: лад «Морок», целотонный (0 ре, 1 ми, 2 фа-диез, 3 соль-диез, 4 ля-диез, 5 до, 6 ре, 7 ми) ---
const D = {
  L1: p(X, [5, 4, 3, 4, 3, 2, 1, 1]),
  L2: p(X, [6, 5, 4, 5, 4, 3, 2, 2]),
  L3: p([1, 0, 1, 1, 1, 0, 1, 0], [3, 3, 2, 1, 0, 0, 0, 0]),
  L1call: p(CALL, [5, 4, 3, 4, 0, 0, 0, 0]),
  L2call: p(CALL, [6, 5, 4, 5, 0, 0, 0, 0]),
  // жалейка отвечает, как голос с той стороны
  Zans: p([0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 3, 2, 1, 0]),
  Zans2: p([0, 0, 0, 0, 1, 1, 1, 0], [0, 0, 0, 0, 4, 3, 1, 0])
}

export const RITES = [
  {
    key: 'suzheny',
    name: 'На суженого',
    hint: 'девичье гадание: зеркало, воск и шаги за воротами',
    bpm: 84,
    scale: 'Плач',
    bars: 40,
    parts: [
      {
        bar: 0,
        title: 'I. Свечи зажигаются',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        bridge: [0, 1],
        voices: { svecha: SVECHA.sparse, gul: GUL.root },
        events: ['steps']
      },
      {
        bar: 4,
        title: 'II. Запев',
        ritual: 'Запев',
        choir: { mode: 'hold', levels: [0.25, 0, 0] },
        voices: { devitsa: S.A, svecha: SVECHA.soft, gul: GUL.walk }
      },
      { bar: 6, voices: { devitsa: S.B, svecha: SVECHA.soft, gul: GUL.walk } },
      {
        bar: 8,
        voices: { devitsa: S.A, svecha: SVECHA.soft, gul: GUL.walk },
        events: ['leshy']
      },
      { bar: 10, voices: { devitsa: S.D, svecha: SVECHA.soft, gul: GUL.walk } },
      {
        bar: 12,
        title: 'III. Подружки отвечают',
        ritual: 'Ночь',
        choir: { mode: 'hold', levels: [0.35, 0.25, 0] },
        voices: {
          devitsa: S.Acall,
          podruzhki: S.Aans,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 14,
        voices: {
          devitsa: S.Bcall,
          podruzhki: S.Bans,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 16,
        voices: {
          devitsa: S.Acall,
          podruzhki: S.Aans,
          varga: VARGA.pulse,
          gul: GUL.walk
        },
        events: ['kiki']
      },
      {
        bar: 18,
        voices: {
          devitsa: S.Dcall,
          podruzhki: S.Dans,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 20,
        title: 'IV. Гадание у зеркала',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0.3, 0.3, 0.2] },
        voices: {
          podruzhki: HOLD,
          sheptunya: SHEP.soft,
          svecha: SVECHA.sparse,
          gul: GUL.root
        },
        events: ['mirror']
      },
      {
        bar: 22,
        voices: {
          podruzhki: HOLD,
          sheptunya: SHEP.soft,
          svecha: SVECHA.sparse,
          varga: VARGA.pulse,
          gul: GUL.root
        },
        events: ['wax', 'voron']
      },
      {
        bar: 24,
        title: 'V. Калинов мост',
        ritual: 'Набег',
        choir: { mode: 'chant', levels: [0.6, 0.5, 0.3] },
        bridge: [100, 8],
        voices: {
          devitsa: S.C,
          podruzhki: S.Charm,
          svecha: SVECHA.run,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 26,
        voices: {
          devitsa: S.C2,
          podruzhki: S.C2harm,
          svecha: SVECHA.run,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 28,
        voices: {
          devitsa: S.C,
          podruzhki: S.Charm,
          svecha: SVECHA.run,
          varga: VARGA.drive,
          gul: GUL.drive
        },
        events: ['ryazhenyi']
      },
      {
        bar: 30,
        voices: {
          devitsa: S.D,
          podruzhki: S.D,
          svecha: SVECHA.run,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 32,
        title: 'VI. Не оглядывайся',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        voices: { gul: GUL.root },
        events: ['yaga', 'look']
      },
      {
        bar: 34,
        title: 'VII. Шаги за воротами',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0.3, 0.15, 0] },
        bridge: [0, 4],
        voices: { devitsa: S.A, svecha: SVECHA.sparse, gul: GUL.root },
        events: ['knock']
      },
      {
        bar: 36,
        voices: {
          devitsa: S.D,
          podruzhki: S.D,
          svecha: SVECHA.sparse,
          gul: GUL.root
        }
      },
      {
        bar: 38,
        title: 'Суженый придёт…',
        voices: {},
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] }
      }
    ]
  },
  {
    key: 'koliadki',
    name: 'Колядки',
    hint: 'ряженые идут по дворам с бубнами, жалейкой и пляской',
    bpm: 112,
    scale: 'Обряд',
    bars: 36,
    parts: [
      {
        bar: 0,
        title: 'I. Ряженые идут',
        ritual: 'Ход',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        bridge: [0, 1],
        voices: { varga: VARGA.drive, gul: GUL.walk },
        events: ['ryazhenyi']
      },
      {
        bar: 4,
        title: 'II. Колядка',
        ritual: 'Пляска',
        choir: { mode: 'hold', levels: [0.3, 0.2, 0] },
        voices: {
          devitsa: K.K1,
          podruzhki: K.Koliada,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 6,
        voices: {
          devitsa: K.K2,
          podruzhki: K.Koliada,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 8,
        voices: {
          devitsa: K.K1,
          podruzhki: K.Koliada,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 10,
        voices: {
          devitsa: K.K4,
          podruzhki: K.Koliada,
          varga: VARGA.pulse,
          gul: GUL.walk
        }
      },
      {
        bar: 12,
        title: 'III. Стучат в окно',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        voices: { sheptunya: SHEP.soft, svecha: SVECHA.sparse, gul: GUL.root },
        events: ['knock']
      },
      {
        bar: 14,
        voices: { sheptunya: SHEP.soft, svecha: SVECHA.sparse, gul: GUL.root },
        events: ['kiki']
      },
      {
        bar: 16,
        title: 'IV. Пляска ряженых',
        ritual: 'Пляска',
        choir: { mode: 'chant', levels: [0.5, 0.4, 0.2] },
        voices: {
          zhaleika: K.Z1,
          podruzhki: K.Koliada,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 18,
        voices: {
          zhaleika: K.Z2,
          podruzhki: K.Koliada,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 20,
        voices: {
          zhaleika: K.Z1,
          podruzhki: K.Koliada,
          varga: VARGA.drive,
          gul: GUL.drive
        },
        events: ['ryazhenyi']
      },
      {
        bar: 22,
        voices: {
          zhaleika: K.Z3,
          podruzhki: K.Koliada,
          varga: VARGA.drive,
          gul: GUL.drive
        }
      },
      {
        bar: 24,
        title: 'V. Хоровод',
        ritual: 'Пляска',
        choir: { mode: 'chant', levels: [0.6, 0.5, 0.3] },
        voices: {
          devitsa: K.K3,
          podruzhki: K.K3harm,
          zhaleika: K.Z1,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 26,
        voices: {
          devitsa: K.K2,
          podruzhki: K.Koliada,
          zhaleika: K.Z2,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 28,
        voices: {
          devitsa: K.K3,
          podruzhki: K.K3harm,
          zhaleika: K.Z1,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 30,
        voices: {
          devitsa: K.K4,
          podruzhki: K.K4,
          zhaleika: K.Z3,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 32,
        title: 'VI. Уходят в ночь',
        ritual: 'Ход',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        voices: { zhaleika: K.Z3, gul: GUL.root },
        events: ['steps']
      },
      {
        bar: 34,
        title: 'Коляда ушла…',
        ritual: 'Тишина',
        voices: { zhaleika: K.Z3 }
      }
    ]
  },
  {
    key: 'zagovor',
    name: 'Заговор',
    hint: 'обережный круг: шёпот заговора, нечисть подступает, слово сильнее',
    bpm: 70,
    scale: 'Заупокой',
    bars: 34,
    parts: [
      {
        bar: 0,
        title: 'I. Круг из свечей',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        bridge: [0, 1],
        voices: { svecha: SVECHA.sparse, gul: GUL.root }
      },
      {
        bar: 4,
        title: 'II. Шёпот заговора',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0.35] },
        voices: { sheptunya: SHEP.spell, gul: GUL.root }
      },
      {
        bar: 8,
        voices: { sheptunya: SHEP.spell2, podruzhki: Z.dread, gul: GUL.root }
      },
      {
        bar: 12,
        title: 'III. Нечисть подходит',
        ritual: 'Ночь',
        bridge: [60, 8],
        choir: { mode: 'hold', levels: [0.2, 0.2, 0.4] },
        voices: { sheptunya: SHEP.fast, podruzhki: Z.dread, gul: GUL.walk },
        events: ['leshy']
      },
      {
        bar: 14,
        voices: { sheptunya: SHEP.fast, podruzhki: Z.dread, gul: GUL.walk },
        events: ['kiki']
      },
      {
        bar: 16,
        voices: { sheptunya: SHEP.fast, podruzhki: Z.dread, gul: GUL.walk },
        events: ['voron']
      },
      {
        bar: 18,
        voices: { sheptunya: SHEP.fast, podruzhki: Z.dread, gul: GUL.walk },
        events: ['ryazhenyi']
      },
      {
        bar: 20,
        title: 'IV. Слово сильнее',
        ritual: 'Набег',
        choir: { mode: 'chant', levels: [0.5, 0.4, 0.4] },
        voices: {
          devitsa: Z.P1,
          podruzhki: Z.P1harm,
          sheptunya: SHEP.spell,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 22,
        voices: {
          devitsa: Z.P2,
          podruzhki: Z.P2harm,
          sheptunya: SHEP.spell,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 24,
        voices: {
          devitsa: Z.P1,
          podruzhki: Z.P1harm,
          sheptunya: SHEP.spell2,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 26,
        voices: {
          devitsa: Z.P3,
          podruzhki: Z.P3,
          sheptunya: SHEP.spell2,
          svecha: SVECHA.run,
          gul: GUL.drive
        }
      },
      {
        bar: 28,
        title: 'V. Обережный круг',
        ritual: 'Тишина',
        bridge: [0, 4],
        choir: { mode: 'hold', levels: [0.4, 0.3, 0] },
        voices: {
          devitsa: Z.P1,
          podruzhki: Z.P1,
          svecha: SVECHA.sparse,
          gul: GUL.root
        }
      },
      {
        bar: 30,
        voices: {
          devitsa: Z.P3,
          podruzhki: Z.P3,
          svecha: SVECHA.sparse,
          gul: GUL.root
        }
      },
      {
        bar: 32,
        title: 'Нечисть ушла.',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        voices: { svecha: SVECHA.sparse }
      }
    ]
  },
  {
    key: 'dedy',
    name: 'Деды',
    hint: 'поминальный обряд: зовут предков, плачут и провожают тени',
    bpm: 64,
    scale: 'Морок',
    bars: 30,
    parts: [
      {
        bar: 0,
        title: 'I. Зов предков',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        bridge: [0, 1],
        voices: { svecha: SVECHA.sparse, gul: GUL.root },
        events: ['mirror']
      },
      {
        bar: 4,
        title: 'II. Причитание',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0.2, 0.2, 0.3] },
        voices: { devitsa: D.L1, podruzhki: HOLD, gul: GUL.root }
      },
      { bar: 6, voices: { devitsa: D.L2, podruzhki: HOLD, gul: GUL.root } },
      { bar: 8, voices: { devitsa: D.L1, podruzhki: HOLD, gul: GUL.root } },
      { bar: 10, voices: { devitsa: D.L3, podruzhki: HOLD, gul: GUL.root } },
      {
        bar: 12,
        title: 'III. Предки приходят',
        ritual: 'Тишина',
        bridge: [100, 8],
        choir: { mode: 'hold', levels: [0.4, 0.4, 0.5] },
        voices: { sheptunya: SHEP.soft, podruzhki: HOLD, gul: GUL.root },
        events: ['steps']
      },
      {
        bar: 16,
        voices: {
          sheptunya: SHEP.spell,
          podruzhki: HOLD,
          svecha: SVECHA.sparse,
          gul: GUL.root
        },
        events: ['voron']
      },
      {
        bar: 20,
        title: 'IV. Разговор с тенями',
        ritual: 'Запев',
        choir: { mode: 'hold', levels: [0.3, 0.2, 0.3] },
        voices: { devitsa: D.L1call, zhaleika: D.Zans, gul: GUL.walk }
      },
      {
        bar: 22,
        voices: { devitsa: D.L2call, zhaleika: D.Zans2, gul: GUL.walk }
      },
      {
        bar: 24,
        title: 'V. Проводы',
        ritual: 'Тишина',
        bridge: [0, 4],
        choir: { mode: 'hold', levels: [0.3, 0.2, 0] },
        voices: {
          devitsa: D.L3,
          podruzhki: D.L3,
          svecha: SVECHA.sparse,
          gul: GUL.root
        }
      },
      {
        bar: 26,
        voices: {
          devitsa: D.L1,
          podruzhki: HOLD,
          svecha: SVECHA.sparse,
          gul: GUL.root
        }
      },
      {
        bar: 28,
        title: 'Тени ушли…',
        ritual: 'Тишина',
        choir: { mode: 'hold', levels: [0, 0, 0] },
        voices: {}
      }
    ]
  }
]
