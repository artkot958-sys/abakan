import type { AbakanDistrict, AbakanLandmark } from '../types/abakan';

export const ABAKAN_CENTER: [number, number] = [91.4424, 53.721];

export const ABAKAN_LANDMARKS: AbakanLandmark[] = [
  {
    id: 'pervomayskaya',
    name: 'Первомайская площадь и Дом Правительства РХ',
    shortName: 'Первомайская пл.',
    category: 'government',
    coordinates: [91.4424, 53.721],
    address: 'пр. Ленина, 67 / Первомайская площадь',
    heightMeters: 28,
    floors: 6,
    yearBuilt: '1958',
    description:
      'Административное сердце столицы Республики Хакасия. На площади расположены монументальный комплекс зданий Правительства Республики Хакасия, Верховный Совет, сквер, фонтаны, знак «Нулевой километр» и памятник В.И. Ленину.',
    highlights: [
      'Нулевой километр автодорог Хакасии',
      'Главная площадь республиканских торжеств',
      'Пересечение проспекта Ленина и улицы Щетинкина',
    ],
    cameraPitch: 60,
    cameraBearing: -25,
    cameraZoom: 16.4,
    modelType: 'government',
  },
  {
    id: 'cathedral',
    name: 'Спасо-Преображенский кафедральный собор',
    shortName: 'Преображенский собор',
    category: 'culture',
    coordinates: [91.4271, 53.742],
    address: 'пр. Дружбы Народов (Соборная пл.), 2',
    heightMeters: 49.2,
    floors: 2,
    yearBuilt: '2001',
    description:
      'Главный православный храм Хакасии и один из самых узнаваемых архитектурных символов Абакана. Белоснежный пятиглавый собор с пятиярусной колокольней, золотыми куполами и 12 колоколами.',
    highlights: [
      'Высота до маковки колокольни — 49,2 м',
      'Самый большой колокол весит 5 670 кг',
      'Окружён живописным Преображенским парком',
    ],
    cameraPitch: 62,
    cameraBearing: 35,
    cameraZoom: 16.5,
    modelType: 'cathedral',
  },
  {
    id: 'museum',
    name: 'Хакасский национальный краеведческий музей им. Л.Р. Кызласова',
    shortName: 'Музей им. Кызласова',
    category: 'culture',
    coordinates: [91.4745, 53.72],
    address: 'ул. Пушкина, 28А',
    heightMeters: 24,
    floors: 3,
    yearBuilt: '2017',
    description:
      'Уникальный культурно-музейный комплекс круглой формы со стеклянным атриумом, объединяющий крупнейшее собрание каменных изваяний Окуневской и Тагарской культур, экспозиции по истории и природе Хакасии.',
    highlights: [
      'Более 140 000 единиц хранения',
      'Зал древних каменных стел и петроглифов',
      'Расположен у входа в Парк культуры и отдыха',
    ],
    cameraPitch: 58,
    cameraBearing: -40,
    cameraZoom: 16.3,
    modelType: 'museum',
  },
  {
    id: 'sayany',
    name: 'Стадион «Саяны»',
    shortName: 'Стадион «Саяны»',
    category: 'sport',
    coordinates: [91.4494, 53.7275],
    address: 'ул. Чкалова, 39',
    heightMeters: 22,
    floors: 3,
    yearBuilt: '1987',
    description:
      'Главная спортивная арена Хакасии вместимостью 21 000 зрителей. Домашний стадион хоккейного клуба «Саяны» (хоккей с мячом) и площадка всероссийских соревнований.',
    highlights: [
      'Вместимость — 21 000 зрителей',
      'Легендарная арена русского хоккея с мячом',
      'Четыре высокие мачты стадионного освещения',
    ],
    cameraPitch: 56,
    cameraBearing: 20,
    cameraZoom: 16.0,
    modelType: 'stadium',
  },
  {
    id: 'park-pkio',
    name: 'Парк культуры и отдыха и Колесо обозрения',
    shortName: 'Парк отдыха',
    category: 'park',
    coordinates: [91.4835, 53.7145],
    address: 'ул. Катанова, 10 (Зона отдыха)',
    heightMeters: 38,
    yearBuilt: '1970-е',
    description:
      'Крупнейший зелёный массив Абакана площадью более 120 гектаров на острове между рекой Абакан и дренами. Популярное место для прогулок, велоспорта, пляжного отдыха и панорамных видов с колеса обозрения.',
    highlights: [
      'Площадь зелёной зоны — более 120 га',
      'Сосновые и берёзовые аллеи, каналы и озёра',
      'Круглогодичные беговые и велосипедные маршруты',
    ],
    cameraPitch: 60,
    cameraBearing: -55,
    cameraZoom: 15.4,
    modelType: 'ferris',
  },
  {
    id: 'samokhval',
    name: 'Мемориальный комплекс на горе Самохвал',
    shortName: 'Гора Самохвал',
    category: 'nature',
    coordinates: [91.5131, 53.7014],
    address: 'Гора Самохвал (юго-восток Абакана)',
    heightMeters: 120,
    yearBuilt: '2015',
    description:
      'Природная доминанта Минусинской котловины у слияния рек Абакан и Енисей. На вершине расположен мемориальный комплекс защитникам Отечества и панорамная смотровая площадка на весь город.',
    highlights: [
      'Лучшая обзорная точка на Абакан и долину Енисея',
      'Бронзовый мемориал Воину-освободителю',
      'Древний природный и исторический ландшафт',
    ],
    cameraPitch: 68,
    cameraBearing: -65,
    cameraZoom: 15.0,
    modelType: 'samokhval',
  },
  {
    id: 'railway',
    name: 'Железнодорожный вокзал Абакан',
    shortName: 'Ж/д вокзал',
    category: 'transport',
    coordinates: [91.4405, 53.7145],
    address: 'Вокзальная площадь, 17',
    heightMeters: 19,
    floors: 3,
    yearBuilt: '1965',
    description:
      'Ключевой транспортный узел Южно-Сибирской магистрали (линия Новокузнецк — Абакан — Тайшет). Обеспечивает прямое сообщение с Красноярском, Москвой, Новокузнецком и городами Сибири.',
    highlights: [
      'Узловая станция Красноярской железной дороги',
      'Исторический старт магистрали «Трасса мужества»',
      'Примыкает к парковой зоне и центру города',
    ],
    cameraPitch: 58,
    cameraBearing: 12,
    cameraZoom: 16.0,
    modelType: 'railway',
  },
  {
    id: 'airport',
    name: 'Международный аэропорт Абакан им. В.Г. Тихонова',
    shortName: 'Аэропорт Абакан',
    category: 'transport',
    coordinates: [91.3861, 53.7411],
    address: 'пр. Дружбы Народов, 59',
    heightMeters: 16,
    floors: 2,
    yearBuilt: '1938 / 1990-е',
    description:
      'Единственный международный аэропорт Республики Хакасия, расположенный в северо-западной черте города. Взлётно-посадочная полоса длиной 3 250 м способна принимать воздушные суда всех классов.',
    highlights: [
      'Код ИКАО: UNAA / ИАТА: ABA',
      'ВПП 02R/20L длиной 3 250 метров',
      '10 минут пути до делового центра Абакана',
    ],
    cameraPitch: 55,
    cameraBearing: 40,
    cameraZoom: 14.8,
    modelType: 'airport',
  },
  {
    id: 'sady-mechty',
    name: 'Парк топиарного искусства «Сады Мечты»',
    shortName: 'Сады Мечты',
    category: 'park',
    coordinates: [91.4331, 53.7418],
    address: 'пр. Дружбы Народов (Преображенский сквер)',
    heightMeters: 8,
    yearBuilt: '2012',
    description:
      'Ландшафтный парк современного топиарного и садового искусства на севере города. Стилизованные тематические зоны, водопады, Эйфелева башня в миниатюре, цветочные скульптуры.',
    highlights: [
      'Более 10 тематических ландшафтных садов',
      'Уникальные зелёные скульптуры и водоёмы',
      'В шаговой доступности от Преображенского собора',
    ],
    cameraPitch: 56,
    cameraBearing: -15,
    cameraZoom: 16.4,
    modelType: 'park',
  },
  {
    id: 'victory-park',
    name: 'Парк Победы и Мемориал Воинской Славы',
    shortName: 'Парк Победы',
    category: 'park',
    coordinates: [91.4275, 53.7248],
    address: 'пр. Ленина / ул. Советская',
    heightMeters: 21,
    yearBuilt: '1975',
    description:
      'Центральный мемориальный парк города с Вечным огнём, стелами памяти воинов Хакасии, аллеями каштанов и берёз и фонтанным комплексом.',
    highlights: [
      'Вечный огонь и мемориальный обелиск',
      'Уютные тенистые аллеи в центре Абакана',
      'Площадка городских памятных мероприятий',
    ],
    cameraPitch: 58,
    cameraBearing: 28,
    cameraZoom: 16.2,
    modelType: 'victory',
  },
  {
    id: 'khsu',
    name: 'Хакасский государственный университет им. Н.Ф. Катанова',
    shortName: 'ХГУ им. Катанова',
    category: 'culture',
    coordinates: [91.4455, 53.7202],
    address: 'пр. Ленина, 90',
    heightMeters: 22,
    floors: 5,
    yearBuilt: '1994 (основан в 1939)',
    description:
      'Крупнейший научно-образовательный центр Республики Хакасия, объединяющий учебные корпуса в центральной части Абакана, научную библиотеку и студенческий кампус.',
    highlights: [
      'Ведущий университет юга Восточной Сибири',
      'Расположен рядом с Первомайской площадью',
      'Около 8 000 студентов и 10 институтов',
    ],
    cameraPitch: 60,
    cameraBearing: -12,
    cameraZoom: 16.3,
    modelType: 'university',
  },
  {
    id: 'bulakin',
    name: 'Спорткомплекс им. Н.Г. Булакина («Абакан»)',
    shortName: 'СК им. Булакина',
    category: 'sport',
    coordinates: [91.4165, 53.7435],
    address: 'ул. Катанова / ул. Лермонтова, 22',
    heightMeters: 20,
    floors: 3,
    yearBuilt: '2014',
    description:
      'Современный многофункциональный спортивный комплекс с 50-метровым олимпийским бассейном, легкоатлетическим манежем, универсальными залами и ледовой инфраструктурой.',
    highlights: [
      'Бассейн олимпийского стандарта 50 м',
      'Назван в честь многолетнего мэра Абакана Н.Г. Булакина',
      'Центр спортивной жизни района Арбан и 4-го мкр-на',
    ],
    cameraPitch: 58,
    cameraBearing: 45,
    cameraZoom: 16.0,
    modelType: 'sportcomplex',
  },
  {
    id: 'kommunalny-bridge',
    name: 'Коммунальный мост через реку Абакан',
    shortName: 'Коммунальный мост',
    category: 'transport',
    coordinates: [91.472, 53.7035],
    address: 'Трасса Р-257 «Енисей» (южный выезд)',
    heightMeters: 16,
    yearBuilt: '1960-е / рек. 2010-е',
    description:
      'Основной автодорожный переход через реку Абакан на федеральной трассе Р-257 «Енисей», соединяющий Абакан с Минусинском, Подсиним и федеральным направлением на Кызыл.',
    highlights: [
      'Стратегическая артерия юга Сибири',
      'Соединяет город с горой Самохвал и трассой Р-257',
      'Панорамный вид на пойму реки Абакан',
    ],
    cameraPitch: 60,
    cameraBearing: -35,
    cameraZoom: 15.5,
    modelType: 'bridge',
  },
  {
    id: 'theater',
    name: 'Русский академический театр драмы им. М.Ю. Лермонтова',
    shortName: 'Театр им. Лермонтова',
    category: 'culture',
    coordinates: [91.4435, 53.7228],
    address: 'ул. Щетинкина, 12 / Театральная площадь',
    heightMeters: 19,
    floors: 3,
    yearBuilt: '1939 / 1978',
    description:
      'Старейший профессиональный театр Хакасии на Театральной площади. Фасад здания украшен выразительным монументальным мозаичным панно.',
    highlights: [
      'Театральная площадь напротив Первомайской площади',
      'Монументальная советская мозаика на фасаде',
      'Рядом расположен Хакасский театр драмы им. А.М. Топанова',
    ],
    cameraPitch: 60,
    cameraBearing: 15,
    cameraZoom: 16.5,
    modelType: 'theater',
  },
];

export const ABAKAN_DISTRICTS: AbakanDistrict[] = [
  {
    id: 'center',
    name: 'Центральный район',
    type: 'Историческое и деловое ядро',
    populationEst: '~48 000 жит.',
    avgFloors: '5–9 эт.',
    description:
      'Административный и культурный центр города: проспект Ленина, ул. Щетинкина, Первомайская и Театральная площади, ХГУ, основные музеи и театры.',
    color: '#38bdf8',
    center: [91.444, 53.722],
    polygon: [
      [91.425, 53.732],
      [91.458, 53.732],
      [91.466, 53.713],
      [91.430, 53.711],
    ],
  },
  {
    id: 'arban',
    name: 'Микрорайон Арбан',
    type: 'Новый жилой массив',
    populationEst: '~18 000 жит.',
    avgFloors: '9–16 эт.',
    description:
      'Динамично застраиваемый современный район на севере города вдоль ул. Кирова и ул. Арбан с высотными жилыми комплексами, парком и школами.',
    color: '#a855f7',
    center: [91.436, 53.749],
    polygon: [
      [91.415, 53.757],
      [91.455, 53.756],
      [91.452, 53.743],
      [91.418, 53.744],
    ],
  },
  {
    id: 'mkr4',
    name: '4-й микрорайон и Преображенский',
    type: 'Северная жилая застройка',
    populationEst: '~34 000 жит.',
    avgFloors: '5–14 эт.',
    description:
      'Крупный благоустроенный жилой сектор вдоль проспекта Дружбы Народов. Здесь находятся Преображенский собор, «Сады Мечты» и СК им. Булакина.',
    color: '#22d3ee',
    center: [91.424, 53.739],
    polygon: [
      [91.404, 53.745],
      [91.445, 53.744],
      [91.443, 53.732],
      [91.406, 53.733],
    ],
  },
  {
    id: 'mkr1-3',
    name: '1-й, 2-й и 3-й микрорайоны (МПС / Юго-Запад)',
    type: 'Жилой и учебный кластер',
    populationEst: '~36 000 жит.',
    avgFloors: '5–9 эт.',
    description:
      'Юго-западная часть Абакана в районе улиц Аскизская, Стофато, Пирятинская и железнодорожного узла. Спокойные зелёные дворы и развитая инфраструктура.',
    color: '#34d399',
    center: [91.413, 53.715],
    polygon: [
      [91.392, 53.728],
      [91.429, 53.727],
      [91.429, 53.704],
      [91.394, 53.705],
    ],
  },
  {
    id: 'gavan',
    name: 'Район Гавань и Космос',
    type: 'Восточный жилой пояс',
    populationEst: '~16 000 жит.',
    avgFloors: '1–5 эт.',
    description:
      'Уютный район между деловым центром и Парком культуры и отдыха: ул. Павших Коммунаров, ул. Пушкина, выход к дренам и Краеведческому музею.',
    color: '#fbbf24',
    center: [91.466, 53.726],
    polygon: [
      [91.456, 53.737],
      [91.479, 53.736],
      [91.477, 53.712],
      [91.458, 53.713],
    ],
  },
  {
    id: 'pkio-zone',
    name: 'Парковая зона (Зона отдыха)',
    type: 'Рекреационный остров',
    populationEst: 'Зелёный массив 120 га',
    avgFloors: 'Природный парк',
    description:
      'Главный природно-рекреационный оазис города на острове вдоль левого берега реки Абакан: велодорожки, пляжи, лесные массивы, протоки и колесо обозрения.',
    color: '#10b981',
    center: [91.484, 53.716],
    polygon: [
      [91.473, 53.727],
      [91.498, 53.725],
      [91.493, 53.704],
      [91.472, 53.706],
    ],
  },
  {
    id: 'sogra',
    name: 'Верхняя и Нижняя Согра',
    type: 'Прибрежный сектор',
    populationEst: '~12 000 жит.',
    avgFloors: '1–3 эт.',
    description:
      'Южный малоэтажный жилой массив Абакана вдоль защитной дамбы, реки Абакан и выезда на Коммунальный мост.',
    color: '#f97316',
    center: [91.448, 53.698],
    polygon: [
      [91.426, 53.708],
      [91.468, 53.706],
      [91.463, 53.691],
      [91.425, 53.693],
    ],
  },
  {
    id: 'krasny-abakan',
    name: 'Красный Абакан и Южный',
    type: 'Усадебная застройка',
    populationEst: '~14 000 жит.',
    avgFloors: '1–2 эт.',
    description:
      'Юго-западный сектор индивидуальной жилой застройки вдоль ул. Кедровая, Рублёва и выезда в сторону Белого Яра.',
    color: '#f43f5e',
    center: [91.385, 53.697],
    polygon: [
      [91.362, 53.708],
      [91.416, 53.706],
      [91.415, 53.685],
      [91.365, 53.688],
    ],
  },
  {
    id: 'zapadny',
    name: 'Западный и Аэропорт',
    type: 'Авиаузел и промкластер',
    populationEst: 'Индустриально-транспортная зона',
    avgFloors: '1–4 эт.',
    description:
      'Северо-западные ворота города: Международный аэропорт Абакан, логистические терминалы, Абаканский ипподром и промышленные предприятия.',
    color: '#64748b',
    center: [91.388, 53.739],
    polygon: [
      [91.365, 53.752],
      [91.408, 53.751],
      [91.404, 53.729],
      [91.366, 53.731],
    ],
  },
];

// GeoJSON: Rivers & Water Bodies (Abakan River, Yenisei River, Park Channels)
export const ABAKAN_WATER_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Река Абакан', kind: 'river' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.330, 53.672],
            [91.368, 53.679],
            [91.405, 53.684],
            [91.445, 53.691],
            [91.478, 53.701],
            [91.500, 53.715],
            [91.511, 53.734],
            [91.516, 53.753],
            [91.508, 53.754],
            [91.501, 53.736],
            [91.491, 53.719],
            [91.471, 53.706],
            [91.442, 53.696],
            [91.402, 53.689],
            [91.364, 53.684],
            [91.328, 53.678],
            [91.330, 53.672],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Река Енисей', kind: 'river' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.535, 53.670],
            [91.547, 53.672],
            [91.534, 53.718],
            [91.525, 53.754],
            [91.510, 53.785],
            [91.496, 53.784],
            [91.511, 53.752],
            [91.521, 53.716],
            [91.535, 53.670],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Дрена и озёра Парка культуры и отдыха', kind: 'canal' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.470, 53.707],
            [91.475, 53.714],
            [91.481, 53.723],
            [91.486, 53.729],
            [91.489, 53.728],
            [91.484, 53.722],
            [91.478, 53.713],
            [91.473, 53.706],
            [91.470, 53.707],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Озеро Баранка', kind: 'lake' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.485, 53.713],
            [91.491, 53.714],
            [91.493, 53.718],
            [91.487, 53.719],
            [91.484, 53.716],
            [91.485, 53.713],
          ],
        ],
      },
    },
  ],
};

// GeoJSON: Samokhval Mountain 3D Topographic Relief (extruded terraces)
export const SAMOKHVAL_TERRAIN_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Подножие горы Самохвал', height: 28, base: 0, color: '#2b473b' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.495, 53.708],
            [91.515, 53.711],
            [91.529, 53.704],
            [91.527, 53.690],
            [91.504, 53.688],
            [91.491, 53.697],
            [91.495, 53.708],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Склон горы Самохвал', height: 62, base: 28, color: '#375a47' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.501, 53.706],
            [91.515, 53.708],
            [91.523, 53.703],
            [91.521, 53.694],
            [91.507, 53.693],
            [91.498, 53.699],
            [91.501, 53.706],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Плато горы Самохвал', height: 94, base: 62, color: '#456f56' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.507, 53.704],
            [91.516, 53.705],
            [91.519, 53.701],
            [91.517, 53.697],
            [91.509, 53.697],
            [91.505, 53.701],
            [91.507, 53.704],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Вершина горы Самохвал', height: 118, base: 94, color: '#558467' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.5105, 53.7025],
            [91.515, 53.7028],
            [91.516, 53.7005],
            [91.512, 53.6998],
            [91.510, 53.701],
            [91.5105, 53.7025],
          ],
        ],
      },
    },
  ],
};

// GeoJSON: Parks and Green Zones
export const ABAKAN_PARKS_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { name: 'Парк культуры и отдыха (Зона отдыха)' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.474, 53.708],
            [91.484, 53.711],
            [91.494, 53.720],
            [91.497, 53.727],
            [91.487, 53.727],
            [91.478, 53.717],
            [91.474, 53.708],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Преображенский парк и «Сады Мечты»' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.424, 53.744],
            [91.436, 53.744],
            [91.436, 53.739],
            [91.424, 53.739],
            [91.424, 53.744],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Парк Победы' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.425, 53.727],
            [91.431, 53.727],
            [91.430, 53.723],
            [91.424, 53.723],
            [91.425, 53.727],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Черногорский парк' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.435, 53.726],
            [91.441, 53.726],
            [91.441, 53.723],
            [91.435, 53.723],
            [91.435, 53.726],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Детский парк «Орлёнок»' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [91.444, 53.725],
            [91.449, 53.725],
            [91.448, 53.723],
            [91.444, 53.723],
            [91.444, 53.725],
          ],
        ],
      },
    },
  ],
};

// GeoJSON: Major Streets, Avenues, Bridges & Railways of Abakan
export const ABAKAN_STREETS_GEOJSON: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    // Primary Avenues
    {
      type: 'Feature',
      properties: { name: 'проспект Ленина', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.421, 53.7155],
          [91.435, 53.7192],
          [91.4424, 53.721],
          [91.454, 53.724],
          [91.470, 53.7282],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Щетинкина', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.4455, 53.7145],
          [91.4424, 53.721],
          [91.4403, 53.7315],
          [91.4375, 53.739],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'проспект Дружбы Народов', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.4375, 53.739],
          [91.427, 53.7405],
          [91.412, 53.7425],
          [91.396, 53.7435],
          [91.386, 53.741],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Кирова', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.452, 53.717],
          [91.448, 53.727],
          [91.444, 53.738],
          [91.440, 53.752],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Пушкина', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.466, 53.708],
          [91.471, 53.718],
          [91.467, 53.728],
          [91.462, 53.739],
          [91.456, 53.748],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Крылова', kind: 'primary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.431, 53.716],
          [91.427, 53.726],
          [91.422, 53.738],
          [91.417, 53.752],
        ],
      },
    },
    // Secondary Urban Arterials
    {
      type: 'Feature',
      properties: { name: 'улица Тараса Шевченко', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.418, 53.720],
          [91.440, 53.726],
          [91.469, 53.734],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Некрасова', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.411, 53.733],
          [91.438, 53.736],
          [91.464, 53.740],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Кати Перекрещенко', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.404, 53.738],
          [91.425, 53.740],
          [91.446, 53.743],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Маршала Жукова', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.417, 53.728],
          [91.442, 53.731],
          [91.468, 53.736],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Чертыгашева', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.449, 53.715],
          [91.444, 53.725],
          [91.440, 53.735],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Хакасская', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.454, 53.713],
          [91.451, 53.724],
          [91.447, 53.735],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Советская', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.426, 53.713],
          [91.432, 53.723],
          [91.437, 53.734],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Катанова', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.442, 53.713],
          [91.462, 53.716],
          [91.477, 53.717],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'улица Аскизская', kind: 'secondary' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.392, 53.709],
          [91.415, 53.712],
          [91.435, 53.715],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Защитная дамба (Абаканская)', kind: 'highway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.420, 53.699],
          [91.448, 53.703],
          [91.471, 53.705],
          [91.482, 53.717],
          [91.490, 53.728],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Трасса Р-257 «Енисей» (Коммунальный мост)', kind: 'highway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.466, 53.708],
          [91.472, 53.7035],
          [91.483, 53.694],
          [91.498, 53.686],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'ВПП Аэропорт Абакан (02R/20L)', kind: 'runway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.374, 53.730],
          [91.392, 53.752],
        ],
      },
    },
    {
      type: 'Feature',
      properties: { name: 'Южно-Сибирская ж/д магистраль', kind: 'railway' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [91.355, 53.712],
          [91.410, 53.713],
          [91.4405, 53.7145],
          [91.454, 53.702],
          [91.461, 53.694],
          [91.495, 53.682],
        ],
      },
    },
  ],
};

// Deterministic pseudo-random helper for consistent urban blocks
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Check if a point is inside any water or park exclusion zone so buildings stay on dry urban land
function isExcludedZone(lon: number, lat: number): boolean {
  // Exclude rivers (Abakan River corridor & Yenisei East)
  if (lon > 91.503 && lat < 53.755) return true;
  if (lon > 91.492 && lat < 53.725) return true;
  if (lat < 53.706 && lon > 91.466) return true;
  if (lat < 53.694) return true;
  // Park of Culture and Rest island
  if (lon > 91.471 && lon < 91.500 && lat > 53.705 && lat < 53.729) return true;
  // Airport runway zone
  if (lon > 91.368 && lon < 91.398 && lat > 53.728 && lat < 53.756) return true;
  // Parks in center & north
  if (lon > 91.423 && lon < 91.437 && lat > 53.7385 && lat < 53.7445) return true; // Preobrazhensky / Sady Mechty
  if (lon > 91.423 && lon < 91.432 && lat > 53.7225 && lat < 53.7275) return true; // Victory Park
  if (lon > 91.434 && lon < 91.442 && lat > 53.7225 && lat < 53.7265) return true; // Chernogorsky Park
  // Sayany stadium footprint
  if (lon > 91.447 && lon < 91.452 && lat > 53.7258 && lat < 53.7292) return true;
  // Pervomayskaya square footprint
  if (lon > 91.4405 && lon < 91.4445 && lat > 53.7195 && lat < 53.7222) return true;
  return false;
}

function createRotatedBuildingFootprint(
  cx: number,
  cy: number,
  widthMeters: number,
  depthMeters: number,
  angleDeg: number
): [number, number][] {
  const rad = (angleDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);

  const metersPerDegLat = 111320;
  const metersPerDegLon = 111320 * Math.cos((cy * Math.PI) / 180);

  const hw = widthMeters / 2;
  const hd = depthMeters / 2;

  const corners: [number, number][] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ];

  const coords: [number, number][] = corners.map(([x, y]) => {
    const rx = x * cosA - y * sinA;
    const ry = x * sinA + y * cosA;
    return [
      Number((cx + rx / metersPerDegLon).toFixed(6)),
      Number((cy + ry / metersPerDegLat).toFixed(6)),
    ];
  });
  coords.push(coords[0]);
  return coords;
}

export function generateAbakanBuildingsGeoJSON(): GeoJSON.FeatureCollection {
  const rand = seededRandom(1931); // 1931 = year Abakan received city status!
  const features: GeoJSON.Feature[] = [];

  // Urban zones matching real Abakan morphology
  const zones = [
    // Central Downtown (aligned with ~22° Abakan street grid)
    {
      name: 'Центр',
      lonMin: 91.428,
      lonMax: 91.464,
      latMin: 53.714,
      latMax: 53.733,
      stepLon: 0.0022,
      stepLat: 0.0014,
      angle: 22,
      minH: 14,
      maxH: 34,
      kind: 'central',
    },
    // Arban & 4th Microdistrict (tall modern residential towers)
    {
      name: 'Арбан / 4-й мкр-н',
      lonMin: 91.406,
      lonMax: 91.454,
      latMin: 53.734,
      latMax: 53.755,
      stepLon: 0.0027,
      stepLat: 0.0018,
      angle: 14,
      minH: 22,
      maxH: 52,
      kind: 'tower',
    },
    // 1-3 Microdistricts / MPS (South-West)
    {
      name: 'МПС / 1–3 мкр-ны',
      lonMin: 91.394,
      lonMax: 91.427,
      latMin: 53.706,
      latMax: 53.729,
      stepLon: 0.0024,
      stepLat: 0.0016,
      angle: 18,
      minH: 12,
      maxH: 28,
      kind: 'residential',
    },
    // Gavan / Kosmos (East residential)
    {
      name: 'Гавань / Космос',
      lonMin: 91.455,
      lonMax: 91.478,
      latMin: 53.715,
      latMax: 53.738,
      stepLon: 0.0022,
      stepLat: 0.0015,
      angle: 16,
      minH: 9,
      maxH: 24,
      kind: 'residential',
    },
    // Nizhnyaya Sogra & Private sector
    {
      name: 'Согра / Красный Абакан',
      lonMin: 91.375,
      lonMax: 91.462,
      latMin: 53.694,
      latMax: 53.706,
      stepLon: 0.0025,
      stepLat: 0.0014,
      angle: 8,
      minH: 5,
      maxH: 10,
      kind: 'cottage',
    },
    // Industrial West
    {
      name: 'Западный промрайон',
      lonMin: 91.372,
      lonMax: 91.404,
      latMin: 53.716,
      latMax: 53.736,
      stepLon: 0.0034,
      stepLat: 0.0022,
      angle: 10,
      minH: 8,
      maxH: 18,
      kind: 'industrial',
    },
  ];

  let idCounter = 1;
  for (const zone of zones) {
    for (let lon = zone.lonMin; lon <= zone.lonMax; lon += zone.stepLon) {
      for (let lat = zone.latMin; lat <= zone.latMax; lat += zone.stepLat) {
        const jLon = lon + (rand() - 0.5) * zone.stepLon * 0.42;
        const jLat = lat + (rand() - 0.5) * zone.stepLat * 0.42;

        if (isExcludedZone(jLon, jLat)) continue;
        if (rand() < 0.14) continue; // open courtyards

        const h = Math.round(zone.minH + rand() * (zone.maxH - zone.minH));
        const floors = Math.max(1, Math.round(h / 3.1));

        let widthM = 34 + rand() * 36;
        let depthM = 14 + rand() * 14;
        if (zone.kind === 'tower') {
          widthM = 24 + rand() * 22;
          depthM = 20 + rand() * 16;
        } else if (zone.kind === 'cottage') {
          widthM = 14 + rand() * 10;
          depthM = 11 + rand() * 8;
        } else if (zone.kind === 'industrial') {
          widthM = 48 + rand() * 44;
          depthM = 24 + rand() * 20;
        }

        const angle = zone.angle + (rand() > 0.5 ? 0 : 90) + (rand() - 0.5) * 4;
        const ring = createRotatedBuildingFootprint(jLon, jLat, widthM, depthM, angle);

        let color = '#3b82f6';
        if (zone.kind === 'central') color = h > 24 ? '#38bdf8' : '#64748b';
        else if (zone.kind === 'tower') color = h > 36 ? '#818cf8' : '#60a5fa';
        else if (zone.kind === 'residential') color = '#475569';
        else if (zone.kind === 'cottage') color = '#78716c';
        else if (zone.kind === 'industrial') color = '#4b5563';

        features.push({
          type: 'Feature',
          id: idCounter++,
          properties: {
            id: `bld-${idCounter}`,
            name:
              zone.kind === 'tower'
                ? `Жилой комплекс (${zone.name})`
                : zone.kind === 'central'
                  ? `Городское здание (${zone.name})`
                  : zone.kind === 'industrial'
                    ? `Производственный корпус`
                    : `Жилая застройка (${zone.name})`,
            district: zone.name,
            height: h,
            base: 0,
            floors,
            kind: zone.kind,
            color,
          },
          geometry: {
            type: 'Polygon',
            coordinates: [ring],
          },
        });
      }
    }
  }

  return {
    type: 'FeatureCollection',
    features,
  };
}

export const ABAKAN_BUILDINGS_GEOJSON = generateAbakanBuildingsGeoJSON();
