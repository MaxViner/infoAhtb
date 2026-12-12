export const CLUSTER_META: Record<
  string,
  { color: string; short: string; icon: string; description: string }
> = {
  "Город и новости": {
    color: "#22d3ee",
    short: "Город",
    icon: "Building2",
    description: "Погода, новости, транспорт, объявления и справочная информация"
  },
  "Работа и образование": {
    color: "#a3e635",
    short: "Работа",
    icon: "Briefcase",
    description: "Вакансии, вахта, курсы, репетиторы и учебные заведения"
  },
  Недвижимость: {
    color: "#f59e0b",
    short: "Недвижимость",
    icon: "Home",
    description: "Аренда, покупка, посуточное жильё и земля"
  },
  "Авто и транспорт": {
    color: "#60a5fa",
    short: "Авто",
    icon: "Car",
    description: "Автосервис, запчасти, такси и междугородние поездки"
  },
  "Еда и доставка": {
    color: "#fb7185",
    short: "Еда",
    icon: "UtensilsCrossed",
    description: "Кафе, доставка, кондитерские и продуктовые заказы"
  },
  "Здоровье и красота": {
    color: "#c084fc",
    short: "Здоровье",
    icon: "HeartPulse",
    description: "Медицина, стоматология, салоны, фитнес и wellness"
  },
  "Дом и ремонт": {
    color: "#f97316",
    short: "Дом",
    icon: "Hammer",
    description: "Ремонт, стройка, мебель, мастера и инженерные системы"
  },
  "Туризм и отдых": {
    color: "#2dd4bf",
    short: "Туризм",
    icon: "Waves",
    description: "Рыбалка, базы отдыха, гостиницы и экскурсии"
  },
  "Бизнес и услуги": {
    color: "#e879f9",
    short: "Бизнес",
    icon: "ChartNoAxesCombined",
    description: "Сайты, реклама, SMM, бухгалтерия и юридические услуги"
  },
  "Покупки и маркетплейсы": {
    color: "#facc15",
    short: "Покупки",
    icon: "ShoppingBag",
    description: "Маркетплейсы, магазины, техника и товары повседневного спроса"
  },
  "Семья и дети": {
    color: "#34d399",
    short: "Семья",
    icon: "Baby",
    description: "Школы, садики, секции, праздники и детские товары"
  },
  "Финансы и госуслуги": {
    color: "#94a3b8",
    short: "Финансы",
    icon: "Landmark",
    description: "МФЦ, налоги, кредиты, вклады и страхование"
  }
};

export const NICHE_SIGNAL_CLUSTER: Record<string, string> = {
  Медиа: "Город и новости",
  SMM: "Бизнес и услуги",
  SEO: "Бизнес и услуги",
  Разработка: "Бизнес и услуги",
  "E-commerce": "Покупки и маркетплейсы",
  Продакшн: "Бизнес и услуги",
  Performance: "Бизнес и услуги",
  Автоматизация: "Бизнес и услуги",
  Образование: "Работа и образование",
  Туризм: "Туризм и отдых",
  События: "Город и новости",
  HR: "Работа и образование",
  АПК: "Туризм и отдых",
  Сервисы: "Дом и ремонт",
  Агентство: "Бизнес и услуги"
};

export function clusterMeta(cluster: string) {
  return (
    CLUSTER_META[cluster] ?? {
      color: "#94a3b8",
      short: cluster,
      icon: "CircleHelp",
      description: cluster
    }
  );
}

export interface ScoringWeights {
  demand: number;
  fit: number;
  margin: number;
  competition: number;
}

export const DEFAULT_WEIGHTS: ScoringWeights = {
  demand: 0.35,
  fit: 0.25,
  margin: 0.2,
  competition: 0.2
};

export function opportunityScore(
  input: { demand: number; fit: number; margin: number; competition: number },
  weights: ScoringWeights = DEFAULT_WEIGHTS
): number {
  const total =
    weights.demand + weights.fit + weights.margin + weights.competition || 1;
  const raw =
    input.demand * weights.demand +
    input.fit * weights.fit +
    input.margin * weights.margin +
    (100 - input.competition) * weights.competition;
  return Math.round((raw / total) * 10) / 10;
}

export function intentLabel(intent: string): string {
  const labels: Record<string, string> = {
    informational: "Информационный",
    commercial: "Коммерческий",
    transactional: "Транзакционный",
    navigational: "Навигационный"
  };
  return labels[intent] ?? intent;
}

export function confidenceLabel(value: string): string {
  const labels: Record<string, string> = {
    high: "высокая",
    medium: "средняя",
    low: "низкая"
  };
  return labels[value] ?? value;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("ru-RU").format(Math.round(value));
}

export function formatMoney(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(".", ",")} млн ₽`;
  }
  return `${formatNumber(value)} ₽`;
}

export function formatDate(value: string | null | undefined, withTime = false): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {})
  });
}

export function relativeTime(value: string | null | undefined): string {
  if (!value) return "ещё не запускался";
  const diff = Date.now() - new Date(value).getTime();
  if (Number.isNaN(diff)) return "—";
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} дн назад`;
  return formatDate(value);
}

export const METHODOLOGY = {
  versions: [
    {
      title: "Демографический контур",
      text:
        "Численность 34 873 человека (2025), доля онлайн-аудитории принята 78% с поправкой на возрастную структуру и проникновение смартфонов 86%. Это даёт оценку 27,2 тыс. уникальных пользователей в месяц."
    },
    {
      title: "Поисковый спрос",
      text:
        "Базовые частотности — модельная оценка на основе населения, структуры интересов и бенчмарков малых городов. Формулировки уточняются автодополнением Google, Яндекса и DuckDuckGo. Импорт Wordstat заменяет оценки фактическими частотностями и повышает уверенность до «высокой»."
    },
    {
      title: "Скоринг ниш",
      text:
        "Opportunity Score = 0,35 × спрос + 0,25 × соответствие аудитории + 0,20 × маржинальность + 0,20 × (100 − конкуренция). Веса меняются в настройках; формула прозрачна и воспроизводима."
    },
    {
      title: "Сигналы из открытых источников",
      text:
        "Новости, официальные анонсы и поисковые подсказки обновляются по расписанию. Каждый сигнал дедуплицируется по хешу, классифицируется по отраслям и хранится с датой публикации. Источники можно добавлять, отключать и перезапускать вручную."
    },
    {
      title: "Ограничения",
      text:
        "Ахтубинск — малый рынок: абсолютные частотности низкие, а конкуренция частично представлена игроками из Волгограда и Астрахани. Оценки выручки — гипотезы для проверки, а не гарантия. Перед инвестициями проведите 10–15 интервью с бизнесом и тестовую рекламную кампанию."
    }
  ]
};
