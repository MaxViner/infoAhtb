export interface SeedAudience {
  id: string;
  name: string;
  share: number;
  age: string;
  description: string;
  interests: string[];
  channels: string[];
  pains: string[];
  persona: string;
}

export const AUDIENCE_SEED: SeedAudience[] = [
  {
    id: "families",
    name: "Семьи с детьми",
    share: 24,
    age: "25–45",
    description:
      "Ядро платёжеспособного спроса: школы, садики, секции, медицина, ремонт, доставка. Решения принимаются совместно, важны отзывы и рекомендации знакомых.",
    interests: ["Семья и дети", "Дом и ремонт", "Здоровье", "Еда и доставка", "Образование"],
    channels: ["ВКонтакте", "WhatsApp", "Telegram-чаты", "Яндекс"],
    pains: ["Нехватка мест в садиках", "Мало детских секций", "Очереди в поликлинике", "Дорогая доставка"],
    persona:
      "Мария, 34 года, работает в бюджетной сфере, двое детей. Ищет садик, репетитора и мастера по ремонту с телефона, читает городские чаты."
  },
  {
    id: "military",
    name: "Сотрудники ГЛИЦ и силовых структур",
    share: 18,
    age: "25–55",
    description:
      "Сравнительно высокий и стабильный доход, частые командировки, чувствительность к недвижимости, авто и бытовым услугам. Сильная аудитория для B2B и премиальных услуг.",
    interests: ["Недвижимость", "Авто", "Ремонт", "Здоровье", "Туризм"],
    channels: ["ВКонтакте", "Telegram", "Одноклассники", "Сарафан"],
    pains: ["Сложно найти качественный сервис", "Мало информации о льготах", "Переезды и аренда"],
    persona:
      "Андрей, 41 год, инженер ГЛИЦ. Ценит время, заказывает услуги онлайн, готов платить за надёжность и гарантию."
  },
  {
    id: "youth",
    name: "Молодёжь и студенты",
    share: 15,
    age: "14–24",
    description:
      "Активны в VK и Telegram, чувствительны к цене, потребляют видео и мемы. Драйвер спроса на обучение, подработку, развлечения и локальные события.",
    interests: ["Образование", "Работа", "Развлечения", "Красота", "Покупки"],
    channels: ["ВКонтакте", "Telegram", "TikTok", "YouTube"],
    pains: ["Мало работы по специальности", "Нечем заняться", "Хочется уехать в крупный город"],
    persona:
      "Данил, 19 лет, учится в колледже. Ищет подработку и курсы, узнаёт о событиях из Telegram-канала."
  },
  {
    id: "middle-age",
    name: "Аудитория 45–65",
    share: 17,
    age: "45–65",
    description:
      "Дачники, автовладельцы, владельцы частных домов. Высокий спрос на ремонт, стройку, здоровье, юридические и финансовые услуги. Консервативны в выборе каналов.",
    interests: ["Дом и ремонт", "Здоровье", "Финансы", "Авто", "Город и новости"],
    channels: ["Одноклассники", "ВКонтакте", "WhatsApp", "Телевидение"],
    pains: ["Сложно разобраться в онлайн-сервисах", "Недоверие к новым подрядчикам", "Рост цен"],
    persona:
      "Сергей, 56 лет, владеет домом и участком. Ищет бригаду для ремонта, читает местные группы и спрашивает совета у соседей."
  },
  {
    id: "seniors",
    name: "Пенсионеры 65+",
    share: 10,
    age: "65+",
    description:
      "Нужны понятные интерфейсы, крупный шрифт и телефонная поддержка. Спрос на здоровье, госуслуги, аптеки, социальные услуги и досуг.",
    interests: ["Здоровье", "Госуслуги", "Город и новости", "Досуг"],
    channels: ["Телевидение", "Одноклассники", "WhatsApp", "Сарафан"],
    pains: ["Цифровой барьер", "Одиночество", "Трудности с записью к врачу"],
    persona:
      "Валентина, 69 лет, звонит в поликлинику и просит внука помочь с Госуслугами. Смотрит местные новости по ТВ."
  },
  {
    id: "business",
    name: "Предприниматели и самозанятые",
    share: 8,
    age: "25–55",
    description:
      "Владельцы кафе, магазинов, салонов, сервисов и подрядчики. Платят за заявки, сайты, рекламу и автоматизацию; решение принимают быстро при понятной окупаемости.",
    interests: ["Бизнес и услуги", "Реклама", "Недвижимость", "Финансы", "Логистика"],
    channels: ["Telegram", "ВКонтакте", "WhatsApp", "Личные встречи"],
    pains: ["Мало заявок", "Высокая конкуренция с сетевиками", "Нет времени на маркетинг"],
    persona:
      "Ольга, 38 лет, владелица салона красоты. Хочет стабильный поток клиентов, готова платить за SMM и карточки в картах."
  },
  {
    id: "tourists",
    name: "Туристы и рыбаки",
    share: 4,
    age: "30–60",
    description:
      "Сезонный поток из Москвы, Волгограда, Астрахани и других регионов. Ищут жильё, базы, рыбалку, экскурсии и трансфер. Высокий чек в сезон.",
    interests: ["Туризм", "Рыбалка", "Жильё", "Транспорт", "Еда"],
    channels: ["Яндекс", "Авито", "ВКонтакте", "Telegram", "Агрегаторы"],
    pains: ["Мало проверенной информации", "Сложно забронировать напрямую", "Нет понятных цен"],
    persona:
      "Игорь, 44 года, из Москвы. Планирует рыбалку на Ахтубе, ищет базу с лодками и бронью без комиссии."
  },
  {
    id: "remote",
    name: "Удалённые работники и релоканты",
    share: 4,
    age: "22–40",
    description:
      "Небольшая, но растущая группа. Нужны жильё, коворкинг, интернет, бытовые услуги и сообщество. Хорошая аудитория для цифровых продуктов.",
    interests: ["Недвижимость", "Работа", "Интернет", "Досуг", "Образование"],
    channels: ["Telegram", "ВКонтакте", "Профильные чаты", "Яндекс"],
    pains: ["Нестабильный интернет", "Мало сообщества", "Ограниченный выбор жилья"],
    persona:
      "Анна, 29 лет, дизайнер на удалёнке. Переехала из Волгограда, ищет квартиру, коворкинг и локальные знакомства."
  }
];

export interface SeedSource {
  id: string;
  name: string;
  type: "rss" | "html" | "nextdata" | "json" | "suggest" | "manual";
  url: string;
  category: string;
  schedule: "hourly" | "daily" | "weekly" | "manual";
  enabled: number;
  config: string;
  notes: string;
}

const cfg = (value: Record<string, unknown>) => JSON.stringify(value);

const DEMAND_PHRASES = [
  "ахтубинск ",
  "ахтубинск купить ",
  "ахтубинск заказать ",
  "ахтубинск доставка ",
  "ахтубинск ремонт ",
  "ахтубинск работа ",
  "ахтубинск аренда ",
  "ахтубинск салон ",
  "ахтубинск кафе ",
  "ахтубинск гостиница "
];

export const SOURCE_SEED: SeedSource[] = [
  {
    id: "ahtpravda",
    name: "Ахтубинская правда",
    type: "nextdata",
    url: "https://ahtpravda.ru/news",
    category: "Новости",
    schedule: "hourly",
    enabled: 1,
    config: cfg({ maxItems: 30, linkPrefix: "https://ahtpravda.ru" }),
    notes: "Городская газета. Лента /news отдаёт articles в __NEXT_DATA__ (initialMatters)."
  },
  {
    id: "adm-ahtubinsk",
    name: "Администрация города Ахтубинск",
    type: "html",
    url: "https://adm-ahtubinsk.ru/news",
    category: "Официально",
    schedule: "daily",
    enabled: 0,
    config: cfg({ linkIncludes: "/news/", minTitleLength: 20, maxItems: 25 }),
    notes:
      "Nuxt-портал: SSR-лента пустая, API /api/front/v1 требует токен сайта (header WhoKilledKenny). Включите после настройки интеграции."
  },
  {
    id: "moy-ahtubinsk",
    name: "Мой Ахтубинск",
    type: "json",
    url: "https://ahtmy.ru/api/news",
    category: "Новости",
    schedule: "daily",
    enabled: 1,
    config: cfg({
      titleField: "title",
      urlField: "id",
      urlPrefix: "https://ahtmy.ru/news",
      dateField: "date",
      summaryField: "description",
      maxItems: 20
    }),
    notes: "Городской портал. Публичный JSON /api/news; проект восстанавливается после атаки на хостинг."
  },
  {
    id: "bezformata",
    name: "БезФормата · Ахтубинск",
    type: "html",
    url: "https://ahtubinsk.bezformata.com/daynews/",
    category: "Новости",
    schedule: "daily",
    enabled: 1,
    config: cfg({
      linkIncludes: "bezformata.com",
      titleIncludes: "Ахтубин",
      minTitleLength: 25,
      maxItems: 20
    }),
    notes: "Агрегатор региональных новостей. Фильтр по упоминанию Ахтубинска."
  },
  {
    id: "suggest-google",
    name: "Google Autocomplete · Ахтубинск",
    type: "suggest",
    url: "https://suggestqueries.google.com/complete/search",
    category: "Поисковый спрос",
    schedule: "daily",
    enabled: 1,
    config: cfg({ engine: "google", phrases: DEMAND_PHRASES }),
    notes: "Реальные подсказки поиска. Обновляют семантику и выявляют новые формулировки."
  },
  {
    id: "suggest-yandex",
    name: "Яндекс Подсказки · Ахтубинск",
    type: "suggest",
    url: "https://suggest.yandex.ru/suggest-ff.cgi",
    category: "Поисковый спрос",
    schedule: "daily",
    enabled: 1,
    config: cfg({ engine: "yandex", phrases: DEMAND_PHRASES }),
    notes: "Подсказки Яндекса — ближе всего к реальному спросу в регионе."
  },
  {
    id: "suggest-ddg",
    name: "DuckDuckGo Autocomplete · Ахтубинск",
    type: "suggest",
    url: "https://duckduckgo.com/ac/",
    category: "Поисковый спрос",
    schedule: "weekly",
    enabled: 1,
    config: cfg({ engine: "ddg", phrases: DEMAND_PHRASES }),
    notes: "Дополнительный источник подсказок и перекрёстная проверка."
  },
  {
    id: "vk-admin",
    name: "ВКонтакте · Администрация Ахтубинска",
    type: "html",
    url: "https://vk.com/amahtubinsk",
    category: "Соцсети",
    schedule: "daily",
    enabled: 0,
    config: cfg({ linkIncludes: "/wall", minTitleLength: 25, maxItems: 20 }),
    notes: "VK часто отдаёт стену только авторизованным. Включайте после настройки доступа/прокси."
  },
  {
    id: "wordstat",
    name: "Яндекс Wordstat (импорт CSV)",
    type: "manual",
    url: "https://wordstat.yandex.ru",
    category: "Поисковый спрос",
    schedule: "manual",
    enabled: 0,
    config: cfg({ importFormat: "query;volume" }),
    notes: "Официальные частотности. Импортируйте CSV на странице «Поисковые запросы» — оценки заменятся на факт."
  },
  {
    id: "2gis",
    name: "2ГИС · Ахтубинск",
    type: "manual",
    url: "https://2gis.ru/ahtubinsk",
    category: "Бизнес-среда",
    schedule: "manual",
    enabled: 0,
    config: cfg({ api: "catalog", needsKey: true }),
    notes: "Подключение через API 2ГИС: количество и категории организаций, конкуренция по нишам."
  },
  {
    id: "avito",
    name: "Авито · Ахтубинск",
    type: "manual",
    url: "https://www.avito.ru/ahtubinsk",
    category: "Бизнес-среда",
    schedule: "manual",
    enabled: 0,
    config: cfg({ needsKey: true }),
    notes: "Ручной срез объявлений и цен. Автоматический сбор требует соблюдения правил площадки."
  }
];
