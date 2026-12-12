import { CLUSTER_META } from "./analytics";

const RULES: { cluster: string; words: string[] }[] = [
  {
    cluster: "Город и новости",
    words: ["новост", "погод", "жкх", "авари", "дорог", "мэр", "администрац", "суд", "полици", "пожар", "снег", "город", "афиш", "объявлен", "транспорт", "автобус", "расписан"]
  },
  {
    cluster: "Работа и образование",
    words: ["работ", "вакан", "резюме", "зарплат", "вахт", "курс", "репетитор", "егэ", "огэ", "школ", "колледж", "универ", "образова", "обучен", "стажиров", "професси"]
  },
  {
    cluster: "Недвижимость",
    words: ["квартир", "дом", "аренд", "снять", "недвижим", "риэлтор", "участок", "ипотек", "жиль", "посуточ", "новострой", "земл"]
  },
  {
    cluster: "Авто и транспорт",
    words: ["авто", "машин", "шин", "запчаст", "сервис", "сто ", "автомой", "такси", "бензин", "электричк", "маршрутк", "поезд", "водител", "автошкол"]
  },
  {
    cluster: "Еда и доставка",
    words: ["доставк", "ед", "пицц", "суши", "кафе", "ресторан", "столов", "торт", "шашлык", "продукт", "кондитер", "кофе", "бар", "обед"]
  },
  {
    cluster: "Здоровье и красота",
    words: ["врач", "поликлиник", "больниц", "црб", "стоматолог", "клиник", "массаж", "маникюр", "парикмахер", "косметолог", "фитнес", "бассейн", "баня", "салон", "красот", "здоров", "аптек"]
  },
  {
    cluster: "Дом и ремонт",
    words: ["ремонт", "строй", "потолк", "окн", "мебел", "сантехник", "электрик", "грузоперевоз", "скважин", "септик", "кондиционер", "плитк", "обои", "двер", "забор", "отоплен"]
  },
  {
    cluster: "Туризм и отдых",
    words: ["рыбалк", "рыб", "отдых", "турбаз", "база отдыха", "гостиниц", "отел", "экскурс", "баскунчак", "лотос", "арбуз", "рак", "пляж", "турист", "кемпинг", "яхт"]
  },
  {
    cluster: "Бизнес и услуги",
    words: ["сайт", "смм", "smm", "реклам", "маркет", "бухгалтер", "юрист", "юридическ", "бизнес", "госзакуп", "маркетплейс", "полиграф", "видеосъем", "фото на документ", "логотип", "бренд"]
  },
  {
    cluster: "Покупки и маркетплейсы",
    words: ["авито", "2гис", "яндекс карт", "магнит", "распродаж", "купить телефон", "цветы", "зоомагазин", "маркетплейс", "ozon", "wildberries", "покупк", "магазин", "техник"]
  },
  {
    cluster: "Семья и дети",
    words: ["школ", "садик", "детск", "секци", "роддом", "мам", "ребен", "ребён", "подгузник", "игрушк", "выпускн", "лагер", "семь"]
  },
  {
    cluster: "Финансы и госуслуги",
    words: ["мфц", "госуслуг", "налог", "кредит", "вклад", "страхов", "банк", "пособ", "пенси", "субсид", "штраф", "паспорт", "загс"]
  }
];

export function classifyText(text: string): string {
  const value = text.toLowerCase();
  let best = { cluster: "Город и новости", score: 0 };
  for (const rule of RULES) {
    let score = 0;
    for (const word of rule.words) {
      if (value.includes(word)) score += word.length > 5 ? 2 : 1;
    }
    if (score > best.score) best = { cluster: rule.cluster, score };
  }
  return best.cluster;
}

export function extractKeywords(text: string, limit = 8): string[] {
  const dictionary = new Set<string>();
  for (const rule of RULES) {
    for (const word of rule.words) dictionary.add(word);
  }
  const value = text.toLowerCase();
  const found = [...dictionary].filter((word) => value.includes(word));
  return found.slice(0, limit);
}

const POSITIVE = ["откры", "запуск", "рост", "побед", "награ", "поддерж", "развит", "ремонт дорог", "благоустрой", "фестиваль", "ярмарка", "грант"];
const NEGATIVE = ["авари", "пожар", "дтп", "штраф", "закры", "срыв", "долг", "банкрот", "проблем", "жалоб", "отключ", "мошенн", "украл", "погиб", "травм"];

export function sentimentScore(text: string): number {
  const value = text.toLowerCase();
  let score = 0;
  for (const word of POSITIVE) if (value.includes(word)) score += 0.25;
  for (const word of NEGATIVE) if (value.includes(word)) score -= 0.25;
  return Math.max(-1, Math.min(1, score));
}

export function clusterColorFor(text: string): string {
  return CLUSTER_META[classifyText(text)]?.color ?? "#94a3b8";
}

export function estimateSuggestionVolume(query: string): number {
  let hash = 0;
  for (let i = 0; i < query.length; i += 1) {
    hash = (hash * 31 + query.charCodeAt(i)) % 100000;
  }
  const base = 25 + (hash % 110);
  const modifier = /купить|заказать|доставка|аренда|ремонт|гостиница|работа/i.test(query) ? 1.35 : 1;
  return Math.round(base * modifier);
}
