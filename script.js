/**
 * Инициализирует появление блоков при прокрутке через IntersectionObserver.
 */
function initScrollReveal() {
  const nodes = document.querySelectorAll(".reveal, .reveal-child");
  if (!nodes.length || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
  );

  nodes.forEach((node, index) => {
    if (node.classList.contains("reveal-child")) {
      node.style.setProperty("--delay", `${(index % 6) * 70}ms`);
    }
    observer.observe(node);
  });
}

/**
 * Подсвечивает шапку при прокрутке страницы вниз.
 */
function initStickyHeader() {
  const header = document.querySelector(".top");
  if (!header) {
    return;
  }

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Добавляет лёгкий параллакс свечениям фона от движения мыши.
 */
function initGlowParallax() {
  const glows = document.querySelectorAll(".bg-glow");
  if (!glows.length) {
    return;
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 18;
      const y = (event.clientY / window.innerHeight - 0.5) * 18;
      glows.forEach((glow, index) => {
        const factor = index === 0 ? 1 : -0.7;
        glow.style.translate = `${x * factor}px ${y * factor}px`;
      });
    },
    { passive: true }
  );
}

/** Открытая услуга, чтобы перерисовать модалку при смене языка. */
let openedPlanId = "";

/**
 * Официальный курс ЦБ РФ на 16.12.2026: сколько рублей стоит 1 доллар.
 */
function getUsdRubRate() {
  return 83.3603;
}

/**
 * Переводит сумму в рублях в доллары и округляет вверх до сотен долларов.
 */
function rubToUsdCeil(rub) {
  const amount = Number(rub);
  if (!amount || amount < 0) {
    return 0;
  }
  const exact = amount / getUsdRubRate();
  return Math.ceil(exact / 100) * 100;
}

/**
 * Официальный курс ЦБ РФ на 24.12.2026: сколько рублей стоит 1 юань.
 */
function getCnyRubRate() {
  return 12.2625;
}

/**
 * Переводит сумму в рублях в юани и округляет вверх до сотен юаней.
 */
function rubToCnyCeil(rub) {
  const amount = Number(rub);
  if (!amount || amount < 0) {
    return 0;
  }
  const exact = amount / getCnyRubRate();
  return Math.ceil(exact / 100) * 100;
}

/**
 * Ставит пробел как разделитель тысяч, без дробной части.
 */
function formatGroupedInt(amount) {
  return String(Math.round(Number(amount) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/**
 * Форматирует цену: рубли на русском, доллары на английском, юани на китайском.
 */
function formatMoney(rub) {
  const amount = Number(rub);
  if (getSiteLang() === "en") {
    return "$" + rubToUsdCeil(amount).toLocaleString("en-US");
  }
  if (getSiteLang() === "zh") {
    return formatGroupedInt(rubToCnyCeil(amount)) + " ¥";
  }
  return amount.toLocaleString("ru-RU") + " ₽";
}

/**
 * Подставляет {{money:рубли}} уже отформатированной ценой текущего языка.
 */
function applyMoneyTokens(text) {
  return String(text).replace(/\{\{money:(\d+)\}\}/g, (_, rub) => formatMoney(rub));
}

/**
 * Возвращает описание услуг для модального окна на текущем языке.
 * У разовой услуги свой суффикс цены, у месячных — «/ мес».
 */
function getPlanCatalog() {
  const lang = getSiteLang();
  const plans = (window.SITE_PLANS && window.SITE_PLANS[lang]) || window.SITE_PLANS.ru || {};
  const defaultSuffix = lang === "en" ? " / month" : lang === "zh" ? " / 月" : " / мес";
  const catalog = {};
  Object.keys(plans).forEach((id) => {
    const plan = plans[id];
    const suffix = Object.prototype.hasOwnProperty.call(plan, "priceSuffix") ? plan.priceSuffix : defaultSuffix;
    catalog[id] = Object.assign({}, plan, {
      price: formatMoney(plan.rub) + suffix,
    });
  });
  return catalog;
}

/**
 * Открывает модальное окно с полным составом выбранной услуги.
 */
function openPlanModal(planId) {
  const catalog = getPlanCatalog();
  const plan = catalog[planId];
  const modal = document.getElementById("plan-modal");
  if (!plan || !modal) {
    return;
  }

  document.getElementById("modal-title").textContent = plan.title;
  document.getElementById("modal-price").textContent = plan.price;
  document.getElementById("modal-lead").textContent = plan.lead;

  const list = document.getElementById("modal-list");
  list.innerHTML = "";
  plan.items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });

  openedPlanId = planId;
  modal.hidden = false;
  document.body.classList.add("modal-open");
}

/**
 * Закрывает модальное окно услуги.
 */
function closePlanModal() {
  const modal = document.getElementById("plan-modal");
  if (!modal) {
    return;
  }
  openedPlanId = "";
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}

/**
 * Вешает клики на карточки услуг и закрытие модалки.
 */
function initPlanModals() {
  document.querySelectorAll("[data-plan]").forEach((card) => {
    card.addEventListener("click", () => {
      openPlanModal(card.getAttribute("data-plan"));
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((node) => {
    node.addEventListener("click", closePlanModal);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closePlanModal();
    }
  });
}

/**
 * Возвращает SEO-конфиг сайта с безопасными значениями по умолчанию.
 */
function getSeoConfig() {
  const defaults = {
    siteUrl: "https://lead-qa.ru",
    yandexMetrikaId: "",
    googleAnalyticsId: "",
    yandexVerification: "",
    googleVerification: "",
  };
  return Object.assign(defaults, window.SITE_SEO || {});
}

/**
 * Подставляет коды подтверждения Яндекс/Google в meta-теги.
 */
function applyWebmasterVerification() {
  const config = getSeoConfig();
  const yandexMeta = document.querySelector('meta[name="yandex-verification"]');
  const googleMeta = document.querySelector('meta[name="google-site-verification"]');
  if (yandexMeta && config.yandexVerification) {
    yandexMeta.setAttribute("content", config.yandexVerification);
  }
  if (googleMeta && config.googleVerification) {
    googleMeta.setAttribute("content", config.googleVerification);
  }
}

/**
 * Подключает Яндекс.Метрику, если в конфиге указан ID счётчика.
 */
/**
 * Собирает все ID счётчиков Метрики из конфига, без пустых и повторов.
 */
function getMetrikaIds() {
  const config = getSeoConfig();
  const raw = [config.yandexMetrikaId].concat(config.yandexMetrikaExtraIds || []);
  const ids = [];
  raw.forEach((value) => {
    const id = String(value || "").trim();
    if (id && ids.indexOf(id) === -1) {
      ids.push(id);
    }
  });
  return ids;
}

/**
 * Подключает Яндекс.Метрику для всех счётчиков из конфига.
 */
function initYandexMetrika() {
  const ids = getMetrikaIds();
  if (!ids.length) {
    return;
  }

  window.ym =
    window.ym ||
    function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
  window.ym.l = Date.now();

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + encodeURIComponent(ids[0]);
  const firstScript = document.getElementsByTagName("script")[0];
  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(script, firstScript);
  } else {
    document.head.appendChild(script);
  }

  ids.forEach((id) => {
    window.ym(Number(id), "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });

    const noscript = document.createElement("noscript");
    noscript.innerHTML =
      '<div><img src="https://mc.yandex.ru/watch/' +
      id +
      '" style="position:absolute;left:-9999px" alt="" /></div>';
    document.body.appendChild(noscript);
  });
}

/**
 * Подключает Google Analytics 4, если указан Measurement ID.
 */
function initGoogleAnalytics() {
  const id = String(getSeoConfig().googleAnalyticsId || "").trim();
  if (!id) {
    return;
  }

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", id, { anonymize_ip: true });
}

/**
 * Отправляет событие цели в Метрику и GA4.
 */
function trackGoal(goalName, payload) {
  const name = goalName || "cta_click";
  const data = payload || {};
  const config = getSeoConfig();

  if (config.yandexMetrikaId && typeof window.ym === "function") {
    window.ym(Number(config.yandexMetrikaId), "reachGoal", name, data);
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", name, data);
  }
}

/**
 * Вешает трекинг кликов по Telegram / телефону / почте / data-goal.
 */
function initCtaTracking() {
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a, button");
    if (!link) {
      return;
    }

    const goal = link.getAttribute("data-goal");
    const href = link.getAttribute("href") || "";
    if (goal) {
      trackGoal(goal, { href: href });
      return;
    }
    if (href.indexOf("t.me/") !== -1) {
      trackGoal("cta_telegram", { href: href });
      return;
    }
    if (href.indexOf("tel:") === 0) {
      trackGoal("cta_phone", { href: href });
      return;
    }
    if (href.indexOf("mailto:") === 0) {
      trackGoal("cta_email", { href: href });
    }
  });
}

/**
 * Приводит код языка к ru, en или zh.
 */
function normalizeLang(value) {
  if (value === "en" || value === "zh") {
    return value;
  }
  return "ru";
}

/**
 * Возвращает выбранный язык: ru, en или zh.
 */
function getSiteLang() {
  return normalizeLang(window.__siteLang);
}

/**
 * Возвращает код языка для html и hreflang.
 */
function getHtmlLang() {
  const lang = getSiteLang();
  if (lang === "zh") {
    return "zh-CN";
  }
  return lang;
}

/**
 * Возвращает публичный адрес языковой версии.
 */
function getLangPageUrl(lang) {
  const siteUrl = String(getSeoConfig().siteUrl || "https://lead-qa.ru").replace(/\/$/, "");
  const code = normalizeLang(lang);
  if (code === "en") {
    return siteUrl + "/?lang=en";
  }
  if (code === "zh") {
    return siteUrl + "/?lang=zh";
  }
  return siteUrl + "/";
}

/**
 * Возвращает адрес HTML, который робот может открыть без JavaScript.
 */
function getLangHtmlUrl(lang) {
  const siteUrl = String(getSeoConfig().siteUrl || "https://lead-qa.ru").replace(/\/$/, "");
  const code = normalizeLang(lang);
  if (code === "en") {
    return siteUrl + "/en/";
  }
  if (code === "zh") {
    return siteUrl + "/zh/";
  }
  return siteUrl + "/";
}

/**
 * Возвращает выбранный рынок: rf (Россия) или intl (СНГ и Европа).
 */
function getSiteMarket() {
  return window.__siteMarket === "intl" ? "intl" : "rf";
}

/**
 * Возвращает строку интерфейса с учётом языка и рынка.
 */
function translate(key) {
  const lang = getSiteLang();
  const market = getSiteMarket();
  const common = (window.SITE_COPY && window.SITE_COPY[lang]) || {};
  const override =
    (window.SITE_MARKET &&
      window.SITE_MARKET[market] &&
      window.SITE_MARKET[market][lang]) ||
    {};
  if (Object.prototype.hasOwnProperty.call(override, key)) {
    return override[key];
  }
  if (Object.prototype.hasOwnProperty.call(common, key)) {
    return common[key];
  }
  return "";
}

/**
 * Читает язык и рынок из адреса, затем из сохранённого выбора.
 */
function readLocaleFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const path = String(window.location.pathname || "").replace(/\\/g, "/");
  let lang = params.get("lang");
  if (!lang && /\/en(\/|$)/.test(path)) {
    lang = "en";
  }
  if (!lang && /\/zh(\/|$)/.test(path)) {
    lang = "zh";
  }
  if (!lang) {
    lang = localStorage.getItem("site-lang") || "ru";
  }
  window.__siteLang = normalizeLang(lang);
  window.__siteMarket = "rf";
}

/**
 * Сохраняет язык и рынок в адресе, чтобы версией можно было поделиться.
 */
function writeLocaleToUrl() {
  const url = new URL(window.location.href);
  if (getSiteLang() === "ru") {
    url.searchParams.delete("lang");
  } else {
    url.searchParams.set("lang", getSiteLang());
  }
  url.searchParams.delete("market");
  window.history.replaceState({}, "", url);
  localStorage.setItem("site-lang", getSiteLang());
}

/**
 * Пишет content в meta-тег, если элемент есть на странице.
 */
function setMetaContent(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) {
    node.setAttribute("content", value);
  }
}

/**
 * Убирает HTML из строки, чтобы JSON-LD оставался обычным текстом.
 */
function stripHtml(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Добавляет якорь секции к адресу языковой версии.
 */
function withPageHash(pageUrl, hash) {
  const url = new URL(pageUrl);
  url.hash = hash;
  return url.toString();
}

/**
 * Собирает JSON-LD текущей языковой версии: сайт, услуга, FAQ и крошки.
 */
function buildJsonLd() {
  const lang = getSiteLang();
  const pageUrl = getLangPageUrl(lang);
  const htmlLang = getHtmlLang();
  const currency = lang === "zh" ? "CNY" : "RUB";
  const auditPrice = lang === "zh" ? rubToCnyCeil(200000) : 200000;
  const implPrice = lang === "zh" ? rubToCnyCeil(450000) : 450000;
  const supportPrice = lang === "zh" ? rubToCnyCeil(400000) : 400000;
  const faqAnswer = (key) => stripHtml(applyMoneyTokens(translate(key)));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://lead-qa.ru/#website",
        url: pageUrl,
        name: "QA AI Process",
        description: translate("jsonld.websiteDescription"),
        inLanguage: htmlLang,
        publisher: { "@id": "https://lead-qa.ru/#org" },
      },
      {
        "@type": "Organization",
        "@id": "https://lead-qa.ru/#org",
        name: "QA AI Process",
        url: "https://lead-qa.ru/",
        logo: "https://lead-qa.ru/favicon.svg",
        email: "krsk.1994@mail.ru",
        telephone: "+79535982808",
        taxID: "246105509439",
        sameAs: ["https://t.me/moganis"],
        areaServed: "RU",
        founder: { "@id": "https://lead-qa.ru/#person" },
      },
      {
        "@type": "Person",
        "@id": "https://lead-qa.ru/#person",
        name: translate("jsonld.personName"),
        jobTitle: translate("jsonld.jobTitle"),
        url: "https://lead-qa.ru/",
        email: "krsk.1994@mail.ru",
        telephone: "+79535982808",
        sameAs: ["https://t.me/moganis"],
        knowsAbout: [
          "QA Lead",
          "test automation",
          "Python",
          "Playwright",
          "AI agents for QA",
          "CI/CD quality gates",
        ],
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://lead-qa.ru/#service",
        name: "QA AI Process",
        url: pageUrl,
        image: "https://lead-qa.ru/og-image.svg",
        description: translate("jsonld.serviceDescription"),
        provider: { "@id": "https://lead-qa.ru/#person" },
        areaServed: {
          "@type": "Country",
          name: translate("jsonld.area"),
        },
        serviceType: ["QA outsourcing", "Test automation", "QA process consulting", "AI-assisted QA"],
        offers: [
          {
            "@type": "Offer",
            name: translate("jsonld.offer.audit"),
            price: String(auditPrice),
            priceCurrency: currency,
            description: translate("jsonld.offer.auditDesc"),
          },
          {
            "@type": "Offer",
            name: translate("jsonld.offer.impl"),
            price: String(implPrice),
            priceCurrency: currency,
            unitText: "MONTH",
            description: translate("jsonld.offer.implDesc"),
          },
          {
            "@type": "Offer",
            name: translate("jsonld.offer.support"),
            price: String(supportPrice),
            priceCurrency: currency,
            unitText: "MONTH",
            description: translate("jsonld.offer.supportDesc"),
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://lead-qa.ru/#faq",
        mainEntity: [
          {
            "@type": "Question",
            name: translate("faq.1.q"),
            acceptedAnswer: { "@type": "Answer", text: faqAnswer("faq.1.a") },
          },
          {
            "@type": "Question",
            name: translate("faq.2.q"),
            acceptedAnswer: { "@type": "Answer", text: faqAnswer("faq.2.a") },
          },
          {
            "@type": "Question",
            name: translate("faq.3.q"),
            acceptedAnswer: { "@type": "Answer", text: faqAnswer("faq.3.a") },
          },
          {
            "@type": "Question",
            name: translate("faq.4.q"),
            acceptedAnswer: { "@type": "Answer", text: faqAnswer("faq.4.a") },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: translate("jsonld.crumb.home"), item: pageUrl },
          { "@type": "ListItem", position: 2, name: translate("jsonld.crumb.budget"), item: withPageHash(pageUrl, "budget") },
          { "@type": "ListItem", position: 3, name: translate("jsonld.crumb.pricing"), item: withPageHash(pageUrl, "pricing") },
          { "@type": "ListItem", position: 4, name: translate("jsonld.crumb.proof"), item: withPageHash(pageUrl, "proof") },
        ],
      },
    ],
  };
}

/**
 * Обновляет поисковые теги под текущий язык: title, keywords, OG, Twitter и JSON-LD.
 */
function applySeoTags() {
  const lang = getSiteLang();
  const pageUrl = getLangPageUrl(lang);
  const title = translate("meta.title");
  const description = translate("meta.description");
  const keywords = translate("meta.keywords");
  if (title) {
    document.title = title;
  }
  setMetaContent('meta[name="description"]', description);
  setMetaContent('meta[name="keywords"]', keywords);
  setMetaContent('meta[name="language"]', lang === "zh" ? "Chinese" : lang === "en" ? "English" : "Russian");
  setMetaContent('meta[property="og:title"]', translate("meta.ogTitle") || title);
  setMetaContent('meta[property="og:description"]', translate("meta.ogDescription") || description);
  setMetaContent('meta[property="og:image:alt"]', translate("meta.ogImageAlt"));
  setMetaContent('meta[property="og:url"]', pageUrl);
  setMetaContent('meta[property="og:locale"]', lang === "zh" ? "zh_CN" : lang === "en" ? "en_US" : "ru_RU");
  setMetaContent('meta[name="twitter:title"]', translate("meta.twitterTitle") || title);
  setMetaContent('meta[name="twitter:description"]', translate("meta.twitterDescription") || description);

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    const path = String(window.location.pathname || "").replace(/\\/g, "/");
    if (/\/en(\/|$)/.test(path) || /\/zh(\/|$)/.test(path)) {
      canonical.setAttribute("href", getLangHtmlUrl(lang));
    } else {
      canonical.setAttribute("href", pageUrl);
    }
  }

  let jsonLd = document.querySelector('script[type="application/ld+json"]');
  if (!jsonLd) {
    jsonLd = document.createElement("script");
    jsonLd.type = "application/ld+json";
    document.head.appendChild(jsonLd);
  }
  jsonLd.textContent = JSON.stringify(buildJsonLd());
}

/**
 * Подставляет тексты страницы под текущий язык и рынок.
 */
function applyPageCopy() {
  document.documentElement.lang = getHtmlLang();
  applySeoTags();

  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const value = applyMoneyTokens(translate(node.getAttribute("data-i18n")));
    if (value) {
      node.textContent = value;
    }
  });
  document.querySelectorAll("[data-i18n-html]").forEach((node) => {
    const value = applyMoneyTokens(translate(node.getAttribute("data-i18n-html")));
    if (value) {
      node.innerHTML = value;
    }
  });
  document.querySelectorAll("[data-price-rub]").forEach((node) => {
    node.textContent = formatMoney(node.getAttribute("data-price-rub"));
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((node) => {
    const spec = node.getAttribute("data-i18n-attr") || "";
    const splitAt = spec.indexOf(":");
    if (splitAt < 1) {
      return;
    }
    const attr = spec.slice(0, splitAt);
    const key = spec.slice(splitAt + 1);
    const value = translate(key);
    if (value) {
      node.setAttribute(attr, value);
    }
  });

  document.querySelectorAll("[data-lang]").forEach((button) => {
    const active = button.getAttribute("data-lang") === getSiteLang();
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  document.querySelectorAll("[data-market]").forEach((button) => {
    const active = button.getAttribute("data-market") === getSiteMarket();
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  if (openedPlanId) {
    openPlanModal(openedPlanId);
  }
}

/**
 * Переключает язык и уводит со статической папки /en/ или /zh/ на адрес из спеки.
 */
function switchSiteLang(nextLang) {
  const lang = normalizeLang(nextLang);
  window.__siteLang = lang;
  localStorage.setItem("site-lang", lang);

  const path = String(window.location.pathname || "").replace(/\\/g, "/");
  const onLangFolder = /\/(en|zh)(\/index\.html)?\/?$/.test(path);
  if (onLangFolder) {
    const rootPath = path.replace(/\/(en|zh)(\/index\.html)?\/?$/, "/") || "/";
    const url = new URL(window.location.href);
    url.pathname = rootPath;
    if (lang === "ru") {
      url.searchParams.delete("lang");
    } else {
      url.searchParams.set("lang", lang);
    }
    url.searchParams.delete("market");
    window.location.href = url.toString();
    return;
  }

  writeLocaleToUrl();
  applyPageCopy();
}

/**
 * Вешает переключатель языка в шапке.
 */
function initLocaleSwitchers() {
  readLocaleFromUrl();
  applyPageCopy();

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      switchSiteLang(button.getAttribute("data-lang"));
    });
  });
}

/**
 * Открывает письмо PIX Robotics крупнее, чтобы его можно было прочитать.
 */
function openThanksLightbox() {
  const box = document.getElementById("thanks-lightbox");
  if (!box) {
    return;
  }
  box.hidden = false;
  document.body.classList.add("modal-open");
  const close = box.querySelector(".thanks-lightbox-close");
  if (close) {
    close.focus();
  }
}

/**
 * Закрывает увеличенное письмо и возвращает фокус на кнопку открытия.
 */
function closeThanksLightbox() {
  const box = document.getElementById("thanks-lightbox");
  if (!box || box.hidden) {
    return;
  }
  box.hidden = true;
  document.body.classList.remove("modal-open");
  const opener = document.querySelector("[data-open-thanks]");
  if (opener) {
    opener.focus();
  }
}

/**
 * Вешает открытие письма по клику и закрытие по кнопке, фону и Escape.
 */
function initThanksLightbox() {
  document.querySelectorAll("[data-open-thanks]").forEach((button) => {
    button.addEventListener("click", openThanksLightbox);
  });
  document.querySelectorAll("[data-close-thanks]").forEach((node) => {
    node.addEventListener("click", closeThanksLightbox);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    closeThanksLightbox();
  });
}

/**
 * Точка входа: навешивает все эффекты страницы после загрузки DOM.
 */
function bootWebsiteEffects() {
  initScrollReveal();
  initLocaleSwitchers();
  initStickyHeader();
  initGlowParallax();
  initPlanModals();
  initThanksLightbox();
  initCtaTracking();
  try {
    applyWebmasterVerification();
    initYandexMetrika();
    initGoogleAnalytics();
  } catch (error) {
    return;
  }
}

document.addEventListener("DOMContentLoaded", bootWebsiteEffects);
