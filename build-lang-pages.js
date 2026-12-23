/**
 * Собирает английскую и китайскую входные страницы из русской index.html.
 * Нужен, чтобы робот видел язык, title и текст без исполнения JavaScript.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = __dirname;

/**
 * Читает словари лендинга в изолированном контексте window.
 */
function loadDictionaries() {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "i18n.js"), "utf8"), sandbox);
  return sandbox.window;
}

/**
 * Возвращает строку словаря с учётом рынка Россия, как на живой странице по умолчанию.
 */
function translate(dicts, lang, key) {
  const market = (((dicts.SITE_MARKET || {}).rf || {})[lang] || {})[key];
  if (market) {
    return market;
  }
  return ((dicts.SITE_COPY || {})[lang] || {})[key] || "";
}

/**
 * Округляет рубли вверх до сотен выбранной валюты.
 */
function ceilHundreds(rub, rate) {
  return Math.ceil(rub / rate / 100) * 100;
}

/**
 * Форматирует цену так же, как script.js на соответствующей языковой версии.
 */
function formatMoney(lang, rub) {
  if (lang === "en") {
    return "$" + ceilHundreds(rub, 83.3603).toLocaleString("en-US");
  }
  if (lang === "zh") {
    return String(ceilHundreds(rub, 12.2625)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ¥";
  }
  return Number(rub).toLocaleString("ru-RU") + " ₽";
}

/**
 * Подставляет {{money:рубли}} уже отформатированной ценой.
 */
function applyMoneyTokens(lang, text) {
  return String(text).replace(/\{\{money:(\d+)\}\}/g, (_, rub) => formatMoney(lang, rub));
}

/**
 * Экранирует текст для вставки в HTML.
 */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Меняет относительные пути ассетов, потому что страница лежит в подпапке.
 */
function rebaseAssets(html) {
  return html
    .replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:)([^"]+)"/g, '$1="../$2"')
    .replace('href="/sitemap.xml"', 'href="/sitemap.xml"');
}

/**
 * Подставляет локализованный текст во все data-i18n узлы.
 */
function applyCopy(html, dicts, lang) {
  html = html.replace(/<([a-z0-9]+)([^>]*\sdata-i18n="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, key, inner) => {
    const value = applyMoneyTokens(lang, translate(dicts, lang, key));
    if (!value) {
      return full;
    }
    return "<" + tag + attrs + ">" + escapeHtml(value) + "</" + tag + ">";
  });

  html = html.replace(/<([a-z0-9]+)([^>]*\sdata-i18n-html="([^"]+)"[^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag, attrs, key, inner) => {
    const value = applyMoneyTokens(lang, translate(dicts, lang, key));
    if (!value) {
      return full;
    }
    return "<" + tag + attrs + ">" + value + "</" + tag + ">";
  });

  html = html.replace(/<([a-z0-9]+)([^>]*data-i18n-attr="([^"]+)"[^>]*)>/gi, (full, tag, attrs, spec) => {
    const splitAt = spec.indexOf(":");
    if (splitAt < 1) {
      return full;
    }
    const attr = spec.slice(0, splitAt);
    const key = spec.slice(splitAt + 1);
    const value = translate(dicts, lang, key);
    if (!value) {
      return full;
    }
    const attrRe = new RegExp(attr + '="[^"]*"');
    let nextAttrs = attrs;
    if (attrRe.test(nextAttrs)) {
      nextAttrs = nextAttrs.replace(attrRe, attr + '="' + escapeHtml(value) + '"');
    } else {
      nextAttrs += " " + attr + '="' + escapeHtml(value) + '"';
    }
    return "<" + tag + nextAttrs + ">";
  });

  html = html.replace(/<span data-price-rub="(\d+)">[^<]*<\/span>/g, (_, rub) => {
    return '<span data-price-rub="' + rub + '">' + formatMoney(lang, rub) + "</span>";
  });

  return html;
}

/**
 * Собирает JSON-LD языковой версии для статического HTML.
 */
function buildJsonLd(dicts, lang) {
  const htmlLang = lang === "zh" ? "zh-CN" : lang;
  const pageUrl = lang === "en" ? "https://lead-qa.ru/en/" : "https://lead-qa.ru/zh/";
  const currency = lang === "zh" ? "CNY" : "RUB";
  const auditPrice = lang === "zh" ? ceilHundreds(200000, 12.2625) : 200000;
  const implPrice = lang === "zh" ? ceilHundreds(450000, 12.2625) : 450000;
  const supportPrice = lang === "zh" ? ceilHundreds(400000, 12.2625) : 400000;
  const t = (key) => translate(dicts, lang, key);
  const faq = (key) => applyMoneyTokens(lang, t(key)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://lead-qa.ru/#website",
        url: pageUrl,
        name: "QA AI Process",
        description: t("jsonld.websiteDescription"),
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
        name: t("jsonld.personName"),
        jobTitle: t("jsonld.jobTitle"),
        url: "https://lead-qa.ru/",
        email: "krsk.1994@mail.ru",
        telephone: "+79535982808",
        sameAs: ["https://t.me/moganis"],
        knowsAbout: ["QA Lead", "test automation", "Python", "Playwright", "AI agents for QA", "CI/CD quality gates"],
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://lead-qa.ru/#service",
        name: "QA AI Process",
        url: pageUrl,
        image: "https://lead-qa.ru/og-image.svg",
        description: t("jsonld.serviceDescription"),
        provider: { "@id": "https://lead-qa.ru/#person" },
        areaServed: { "@type": "Country", name: t("jsonld.area") },
        serviceType: ["QA outsourcing", "Test automation", "QA process consulting", "AI-assisted QA"],
        offers: [
          { "@type": "Offer", name: t("jsonld.offer.audit"), price: String(auditPrice), priceCurrency: currency, description: t("jsonld.offer.auditDesc") },
          { "@type": "Offer", name: t("jsonld.offer.impl"), price: String(implPrice), priceCurrency: currency, unitText: "MONTH", description: t("jsonld.offer.implDesc") },
          { "@type": "Offer", name: t("jsonld.offer.support"), price: String(supportPrice), priceCurrency: currency, unitText: "MONTH", description: t("jsonld.offer.supportDesc") },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://lead-qa.ru/#faq",
        mainEntity: [
          { "@type": "Question", name: t("faq.1.q"), acceptedAnswer: { "@type": "Answer", text: faq("faq.1.a") } },
          { "@type": "Question", name: t("faq.2.q"), acceptedAnswer: { "@type": "Answer", text: faq("faq.2.a") } },
          { "@type": "Question", name: t("faq.3.q"), acceptedAnswer: { "@type": "Answer", text: faq("faq.3.a") } },
          { "@type": "Question", name: t("faq.4.q"), acceptedAnswer: { "@type": "Answer", text: faq("faq.4.a") } },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t("jsonld.crumb.home"), item: pageUrl },
          { "@type": "ListItem", position: 2, name: t("jsonld.crumb.budget"), item: pageUrl + "#budget" },
          { "@type": "ListItem", position: 3, name: t("jsonld.crumb.pricing"), item: pageUrl + "#pricing" },
          { "@type": "ListItem", position: 4, name: t("jsonld.crumb.proof"), item: pageUrl + "#proof" },
        ],
      },
    ],
  };
}

/**
 * Пишет одну языковую входную страницу.
 */
function writeLangPage(dicts, lang) {
  const htmlLang = lang === "zh" ? "zh-CN" : lang;
  const pageUrl = lang === "en" ? "https://lead-qa.ru/en/" : "https://lead-qa.ru/zh/";
  const locale = lang === "zh" ? "zh_CN" : "en_US";
  const languageName = lang === "zh" ? "Chinese" : "English";
  let html = fs.readFileSync(path.join(root, "index.html"), "utf8");

  html = html.replace('<html lang="ru">', '<html lang="' + htmlLang + '">');
  html = html.replace('<meta name="author" content="Алёшин Александр" />', '<meta name="author" content="Alexander Alyoshin" />');
  html = html.replace(/<title>[^<]*<\/title>/, "<title>" + escapeHtml(translate(dicts, lang, "meta.title")) + "</title>");
  html = html.replace(/<meta name="description" content="[^"]*" \/>/, '<meta name="description" content="' + escapeHtml(translate(dicts, lang, "meta.description")) + '" />');
  html = html.replace(/<meta name="keywords" content="[^"]*" \/>/, '<meta name="keywords" content="' + escapeHtml(translate(dicts, lang, "meta.keywords")) + '" />');
  html = html.replace(/<meta name="language" content="[^"]*" \/>/, '<meta name="language" content="' + languageName + '" />');
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, '<link rel="canonical" href="' + pageUrl + '" />');
  html = html.replace(/<meta property="og:locale" content="[^"]*" \/>/, '<meta property="og:locale" content="' + locale + '" />');
  html = html.replace(/<meta property="og:url" content="[^"]*" \/>/, '<meta property="og:url" content="' + pageUrl + '" />');
  html = html.replace(/<meta property="og:title" content="[^"]*" \/>/, '<meta property="og:title" content="' + escapeHtml(translate(dicts, lang, "meta.ogTitle")) + '" />');
  html = html.replace(/<meta property="og:description" content="[^"]*" \/>/, '<meta property="og:description" content="' + escapeHtml(translate(dicts, lang, "meta.ogDescription")) + '" />');
  html = html.replace(/<meta property="og:image:alt" content="[^"]*" \/>/, '<meta property="og:image:alt" content="' + escapeHtml(translate(dicts, lang, "meta.ogImageAlt")) + '" />');
  html = html.replace(/<meta name="twitter:title" content="[^"]*" \/>/, '<meta name="twitter:title" content="' + escapeHtml(translate(dicts, lang, "meta.twitterTitle")) + '" />');
  html = html.replace(/<meta name="twitter:description" content="[^"]*" \/>/, '<meta name="twitter:description" content="' + escapeHtml(translate(dicts, lang, "meta.twitterDescription")) + '" />');
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '<script type="application/ld+json">\n  ' + JSON.stringify(buildJsonLd(dicts, lang), null, 2) + "\n  </script>");

  html = applyCopy(html, dicts, lang);
  html = rebaseAssets(html);

  const dir = path.join(root, lang);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
}

/**
 * Точка входа: пересобирает /en/ и /zh/.
 */
function buildLangPages() {
  const dicts = loadDictionaries();
  writeLangPage(dicts, "en");
  writeLangPage(dicts, "zh");
}

buildLangPages();
