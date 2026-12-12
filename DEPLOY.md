# Деплой

## Быстрый старт: Vercel (бесплатно, без карты)

Подходит, чтобы показать публичную часть сайта и SEO-раздел в интернете уже сегодня.

1. Зайдите на [vercel.com](https://vercel.com) → **Continue with GitHub** → разрешите доступ к репозиторию `MaxViner/infoAhtb`.
2. **Add New → Project → Import** `infoAhtb`. Framework определится как **Next.js** автоматически, менять Build Command не нужно.
3. **Environment Variables** (до первого деплоя):

| Переменная | Значение |
|---|---|
| `ADMIN_PASSWORD` | сильный пароль администратора |
| `AUTH_SECRET` | случайная строка 32+ символа |
| `CRON_SECRET` | случайная строка 32+ символа |
| `NEXT_PUBLIC_SITE_URL` | `https://<project>.vercel.app` (или свой домен) |

`DATA_DIR` задавать не нужно: на Vercel база автоматически создаётся в `/tmp` и засеивается при холодном старте. `NEXT_PUBLIC_SITE_URL` можно не задавать — подставится системный домен `*.vercel.app`, но для своего домена его нужно указать явно.

4. **Deploy**. После сборки проверьте `https://<project>.vercel.app/api/health` — должен вернуться `{"ok":true,...}`.
5. Каждый `git push` в `main` пересобирает и обновляет сайт.

**Ограничения бесплатного (Hobby) тарифа:** файловая система только для чтения, кроме `/tmp`, поэтому изменения из админки (импорт запросов, ручной refresh) не переживают холодный старт и не синхронизируются между инстансами. Публичные страницы, premium-разборы, sitemap и RSS работают штатно: данные засеиваются из кода при старте. Для постоянного хранения базы используйте Docker-вариант ниже.

## Продакшен: Timeweb Cloud · Apps

**Timeweb Cloud · Apps** — российский хостинг с деплоем из GitHub по Dockerfile, постоянным диском и HTTPS. Почему он:

- серверы в РФ: ниже задержка и лучше доверие для Яндекса;
- Docker-образ собирается из этого репозитория;
- постоянный диск для SQLite (`DATA_DIR=/data`);
- автоматический HTTPS и свой домен;
- нет привязки к Vercel, где SQLite-файл не переживает перезапуск.

Альтернативы без переписывания кода: любой VPS с Docker Compose, Railway, Render (с платным диском), Fly.io с volume.

## Что уже в репозитории

- `Dockerfile` — standalone-сборка Next.js на Node 24 (нужен для `node:sqlite`).
- `docker-compose.yml` — запуск на VPS с постоянным томом.
- `.github/workflows/ci.yml` — typecheck и build на каждый push.
- `.github/workflows/refresh.yml` — обновление источников по расписанию через `/api/cron/refresh`.

## Шаг 1. Репозиторий

```powershell
git init
git add .
git commit -m "Ahtubinsk analytics: dashboard, premium SEO playbook, SEO foundation"
git branch -M main
git remote add origin https://github.com/MaxViner/infoAhtb.git
git push -u origin main
```

Если Git попросит пароль — используйте Personal Access Token GitHub вместо пароля.

## Шаг 2. Приложение в Timeweb Cloud

1. Зарегистрируйтесь в [Timeweb Cloud](https://timeweb.cloud) и создайте проект.
2. **Apps → Создать приложение → Docker**.
3. Подключите GitHub и выберите репозиторий `MaxViner/infoAhtb`, ветку `main`.
4. Dockerfile — в корне, порт приложения — `3000`.
5. Ресурсы для старта: 1 vCPU, 1 ГБ RAM, 1 ГБ диска.
6. Создайте постоянный диск и смонтируйте его в `/data`.
7. Healthcheck: `GET /api/health`, ожидаемый код `200`.
8. Добавьте переменные окружения:

| Переменная | Значение |
|---|---|
| `DATA_DIR` | `/data` |
| `ADMIN_PASSWORD` | сильный пароль администратора |
| `AUTH_SECRET` | случайная строка 32+ символа |
| `CRON_SECRET` | случайная строка 32+ символа |
| `COOKIE_SECURE` | `true` |
| `NEXT_PUBLIC_SITE_URL` | `https://ваш-домен.ru` |
| `NEXT_PUBLIC_GOOGLE_VERIFICATION` | код из Google Search Console (если используется) |
| `NEXT_PUBLIC_YANDEX_VERIFICATION` | код из Яндекс.Вебмастера (если используется) |

`NEXT_PUBLIC_SITE_URL` передаётся и в runtime, и в build args — от него строятся canonical, sitemap, RSS и Open Graph.

9. Подключите домен и включите HTTPS.
10. После первого запуска откройте `/api/health` — база создастся и заполнится автоматически.

## Шаг 3. Обновление источников по расписанию

В GitHub → **Settings → Secrets and variables → Actions** добавьте:

- `SITE_URL` = `https://ваш-домен.ru`;
- `CRON_SECRET` = тот же секрет, что в приложении.

Workflow `Refresh sources` будет вызывать `POST /api/cron/refresh` каждые 6 часов. Расписание меняется в `.github/workflows/refresh.yml`.

## Шаг 4. Домен и SEO

1. Выберите домен: например, `ahtubinsk-analytics.ru` или `info-ahtubinsk.ru`.
2. Привяжите его в Timeweb Cloud, дождитесь выпуска сертификата.
3. Проверьте:
   - `https://домен/robots.txt` — без `Disallow: /` и со ссылкой на sitemap;
   - `https://домен/sitemap.xml` — все публичные страницы и `/premium/seo`;
   - `https://домен/feed.xml` — RSS;
   - `https://домен/premium/seo` — canonical и JSON-LD.
4. Добавьте сайт в [Яндекс.Вебмастер](https://webmaster.yandex.ru) и [Google Search Console](https://search.google.com/search-console).
5. Подтвердите владение мета-тегом (переменные `NEXT_PUBLIC_*_VERIFICATION`) или DNS-записью.
6. Отправьте `sitemap.xml` на индексацию.
7. Подключите [Яндекс.Метрику](https://metrika.yandex.ru), создайте цели на заявки и звонки.

## Шаг 5. Резервные копии

SQLite-файл лежит в `/data/ahtubinsk.db`. Настройте ежедневное копирование диска средствами Timeweb Cloud или скачивание файла по расписанию. Без постоянного диска данные теряются при пересборке.

## Локальная проверка Docker

```powershell
docker build --build-arg NEXT_PUBLIC_SITE_URL=http://localhost:3000 -t ahtubinsk-analytics .
docker run --rm -p 3000:3000 -v ahtubinsk-data:/data `
  -e ADMIN_PASSWORD=ahtubinsk2026 `
  -e AUTH_SECRET=local-secret `
  -e CRON_SECRET=local-cron `
  -e NEXT_PUBLIC_SITE_URL=http://localhost:3000 `
  ahtubinsk-analytics
```

Откройте `http://localhost:3000/api/health`.
