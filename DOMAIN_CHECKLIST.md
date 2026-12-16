# План запуска сайта за минимум денег + SEO

Сайт уже статический (`website/`). Цель: домен + HTTPS + индексация Google/Яндекс почти без ежемесячных платежей.

## Минимальный бюджет (ориентир)

| Статья | Куда | Цена |
|--------|------|------|
| Домен `.ru` на 1 год | Reg.ru / Beget / Timeweb | ~199–390 ₽ |
| Хостинг статики | Cloudflare Pages / GitHub Pages / Timeweb Pages | **0 ₽** |
| SSL | Let’s Encrypt у хостера / Cloudflare | **0 ₽** |
| Яндекс.Метрика | metrika.yandex.ru | **0 ₽** |
| Google Analytics 4 | analytics.google.com | **0 ₽** |
| Яндекс.Вебмастер | webmaster.yandex.ru | **0 ₽** |
| Google Search Console | search.google.com/search-console | **0 ₽** |
| **Итого старт** | | **~200–400 ₽/год** |

Дороже не нужно на старте: VPS, Битрикс, Tilda Pro, платный CDN — лишнее для одностраничника.

### Рекомендуемый дешёвый путь (РФ + SEO)

1. Купить `leadqa.ru` (или запасной из shortlist) у **Beget/Timeweb** — часто домен дешевле в акции.
2. Залить папку `website/` на **Cloudflare Pages** или **GitHub Pages** (бесплатно).
3. Домен → DNS Cloudflare (бесплатный план) → SSL Flexible/Full.
4. Если хотите «всё у одного РФ-хостера»: Timeweb Pages / Beget «сайт-визитка» — тоже ок, часто ~0–150 ₽/мес; для минимума лучше Pages = 0.

Не берите общий shared-хостинг «PHP+MySQL», если сайт только HTML/CSS/JS.

---

## Пошаговый план действий

### A. Домен и публикация

1. Whois: `leadqa.ru`, запасные `lead-qa.ru`, `autonoqa.ru`, `qaaiprocess.ru`.
2. Быстрый поиск товарного знака / совпадений бренда.
3. Купить `.ru` (минимум на 1 год).
4. Подтвердить администратора `.RU` через Госуслуги.
5. Создать репозиторий или проект Pages и залить содержимое `website/`.
6. Подключить домен (A/CNAME по инструкции хостера).
7. Проверить HTTPS и открытие с телефона.
8. Во всех файлах заменить `https://leadqa.ru` на ваш финальный домен, если он другой:
   - `index.html` (canonical, og, JSON-LD)
   - `sitemap.xml`
   - `robots.txt`
   - `seo-config.js`
   - `site.webmanifest` (при необходимости)

### B. Счётчики и вебмастера (обязательно)

9. **Яндекс.Метрика** → создать счётчик → ID вписать в `seo-config.js` → `yandexMetrikaId`.
10. **Google Analytics 4** → поток «Веб» → ID `G-...` в `seo-config.js` → `googleAnalyticsId`.
11. **Яндекс.Вебмастер** → добавить сайт → способ «meta-тег» → код в `seo-config.js` → `yandexVerification`.
12. **Google Search Console** → добавить ресурс URL-prefix → meta-тег → `googleVerification`.
13. В Вебмастере и GSC отправить `https://ВАШ_ДОМЕН/sitemap.xml`.
14. В Вебмастере: главная зеркало `https://`, регион «Россия», исключить www если не используете.

### C. SEO после запуска (бесплатно, даёт рост выдачи)

15. Проверить мобильную вёрстку и скорость (PageSpeed / Яндекс.Вебмастер → «Проверка ответа сервера»).
16. Заполнить NAP в футере единообразно (имя, телефон, Telegram, email) — уже на сайте.
17. Добавить сайт в Яндекс Бизнес (карточка услуг, даже remote) — сильный сигнал для Яндекса.
18. Раз в 1–2 недели публиковать полезный пост/кейс в Telegram и ставить ссылку на сайт (крауд/соцсигнал без покупки ссылок).
19. Собрать 3–5 внешних упоминаний: HH профиль, TenChat, VC/Sparabbit черновик, профиль на Хабре — ссылка на сайт.
20. Не покупать «1000 ссылок» и не набивать ключи — вредят.

### D. Контроль

21. Цели в Метрике: клик Telegram / `tel:` / `mailto:` (события уже шлются как `cta_click`, если на ссылке есть `data-goal` или это tg/tel/mailto).
22. Через 3–7 дней: «Индексирование» в GSC и «Страницы в поиске» в Вебмастере.
23. Обновить реквизиты в футере после перехода НПД → ИП.

---

## Что уже сделано в `website/` под поиск

- Title / description / keywords под RU-запросы
- `canonical`, `hreflang`, robots meta
- Open Graph + Twitter Card
- JSON-LD: WebSite, Organization, Person, ProfessionalService, FAQPage, BreadcrumbList
- `robots.txt` (Clean-param для Яндекса) + `sitemap.xml`
- FAQ-блок на странице (видимый контент = лучше сниппеты)
- `site.webmanifest`, `og-image.svg`, dns-prefetch к Метрике/Google
- Подключение Яндекс.Метрики и GA4 через `seo-config.js`
- События кликов CTA в аналитику

---

## После покупки домена: 3 правки руками

1. `seo-config.js` — `siteUrl`, ID Метрики, GA4, коды верификации.
2. Заменить `leadqa.ru` в sitemap/robots/meta, если домен другой.
3. (Опционально) сделать PNG 1200×630 из `og-image.svg` — часть мессенджеров лучше читает PNG.
