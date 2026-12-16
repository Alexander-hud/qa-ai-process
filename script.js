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

/**
 * Возвращает описание тарифов для модального окна.
 */
function getPlanCatalog() {
  return {
    automation: {
      title: "Automation",
      price: "320 000 ₽ / мес",
      lead: "Каркас автоматизации и рабочий набор тестов в вашем CI.",
      items: [
        "Обезличенный каркас Python · Pytest · Playwright со слоями",
        "Подключение к вашему GitLab/GitHub CI",
        "Smoke / приоритетные API и UI автотесты",
        "Allure-отчёты и базовые алерты по прогонам",
        "Поддержка и актуализация набора под изменения продукта",
        "Документация структуры фреймворка для вашей команды",
      ],
    },
    system: {
      title: "QA System",
      price: "400 000 ₽ / мес",
      lead: "Полный контур сопровождения системы качества и оптимизации бюджета QA.",
      items: [
        "Всё из Automation",
        "Стратегия тестирования и приоритезация покрытия",
        "Оркестратор AI с реальным опытом тестировщиков (роли, гейты, стандарты)",
        "CI-ревьюер MR / quality-gate без LLM в пайплайне",
        "Discovery стенда и API, честная матрица покрытия",
        "Кейсы, чек-листы, ревью документации по согласованному объёму",
        "Lead-процесс ревью и онбординга вашей команды",
        "Релизная поддержка авторегресса и разбор нестабильностей",
        "Фокус на снижении стоимости ручного регресса и бюджета QA",
      ],
    },
    build: {
      title: "Build",
      price: "450 000 ₽ / мес",
      lead: "Усиленная стройка системы на 1–3 месяца: быстрее поднять контур «под ключ».",
      items: [
        "Всё из QA System в ускоренном режиме",
        "Аудит текущего состояния и roadmap внедрения",
        "Подъём фреймворка, CI, Allure и первых критичных сценариев",
        "Внедрение оркестратора и правил работы с AI на проекте",
        "Настройка CI-ревьюера и стандарта слоёв тестов",
        "Передача практики команде: как писать и принимать автотесты",
        "Целевые KPI пилота: покрытие критичного пути, прогон в CI, отчётность",
      ],
    },
  };
}

/**
 * Открывает модальное окно с полным составом выбранного тарифа.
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

  modal.hidden = false;
  document.body.classList.add("modal-open");
}

/**
 * Закрывает модальное окно тарифа.
 */
function closePlanModal() {
  const modal = document.getElementById("plan-modal");
  if (!modal) {
    return;
  }
  modal.hidden = true;
  document.body.classList.remove("modal-open");
}

/**
 * Вешает клики на карточки тарифов и закрытие модалки.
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
function initYandexMetrika() {
  const id = String(getSeoConfig().yandexMetrikaId || "").trim();
  if (!id) {
    return;
  }

  windowYm =
    window.ym ||
    function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
  window.ym = ym;
  ym.l = Date.now();

  const script = document.createElement("script");
  script.async = true;
  script.src = "https://mc.yandex.ru/metrika/tag.js";
  document.head.appendChild(script);

  ym(Number(id), "init", {
    clickmap: true,
    trackLinks: true,
    accurateTrackBounce: true,
    webvisor: true,
    ecommerce: "dataLayer",
  });

  const noscript = document.createElement("noscript");
  noscript.innerHTML =
    '<div><img src="https://mc.yandex.ru/watch/' +
    id +
    '" style="position:absolute;left:-9999px" alt="" /></div>';
  document.body.appendChild(noscript);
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
 * Точка входа: навешивает все эффекты страницы после загрузки DOM.
 */
function bootWebsiteEffects() {
  applyWebmasterVerification();
  initYandexMetrika();
  initGoogleAnalytics();
  initCtaTracking();
  initScrollReveal();
  initStickyHeader();
  initGlowParallax();
  initPlanModals();
}

document.addEventListener("DOMContentLoaded", bootWebsiteEffects);
