/* Portafolio · Erick Barrena — interacciones */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) {
      return null;
    }
    return null;
  }

  /* ---------- Aviso breve ---------- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2200);
  }

  /* ---------- Idioma ---------- */
  var langs = ["es", "en"];
  var btnLang = document.getElementById("btnLang");
  var lang = (function () {
    var fromUrl = new URLSearchParams(location.search).get("lang");
    if (langs.indexOf(fromUrl) >= 0) return fromUrl;
    var saved = store("pf-lang");
    if (langs.indexOf(saved) >= 0) return saved;
    return (navigator.language || "es").toLowerCase().indexOf("en") === 0 ? "en" : "es";
  })();

  var labels = {
    es: { lang: "Change language to English", theme: "Cambiar tema", menuOpen: "Abrir menú", menuClose: "Cerrar menú", copied: "Correo copiado", copyFail: "No se pudo copiar" },
    en: { lang: "Cambiar idioma a español", theme: "Toggle theme", menuOpen: "Open menu", menuClose: "Close menu", copied: "Email copied", copyFail: "Couldn't copy" }
  };

  function setLang(next, opts) {
    lang = langs.indexOf(next) >= 0 ? next : "es";
    root.lang = lang;
    document.querySelectorAll("[data-es]").forEach(function (el) {
      var text = el.getAttribute("data-" + lang);
      if (text !== null) el.textContent = text;
    });
    btnLang.textContent = lang === "es" ? "EN" : "ES";
    btnLang.setAttribute("aria-label", labels[lang].lang);
    document.getElementById("btnTheme").setAttribute("aria-label", labels[lang].theme);
    updateMenuLabel();
    if (!opts || opts.save !== false) store("pf-lang", lang);
    var url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    document.dispatchEvent(new CustomEvent("pf:lang"));
  }

  btnLang.addEventListener("click", function () { setLang(lang === "es" ? "en" : "es"); });

  /* ---------- Tema ---------- */
  var btnTheme = document.getElementById("btnTheme");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function currentTheme() {
    var forced = root.getAttribute("data-theme");
    if (forced) return forced;
    return darkQuery.matches ? "dark" : "light";
  }

  btnTheme.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    store("pf-theme", next);
  });

  /* ---------- Menú móvil ---------- */
  var btnMenu = document.getElementById("btnMenu");
  var navLinks = document.getElementById("navLinks");

  function updateMenuLabel() {
    var open = btnMenu.getAttribute("aria-expanded") === "true";
    btnMenu.setAttribute("aria-label", open ? labels[lang].menuClose : labels[lang].menuOpen);
  }

  function setMenu(open) {
    btnMenu.setAttribute("aria-expanded", String(open));
    navLinks.classList.toggle("is-open", open);
    updateMenuLabel();
  }

  btnMenu.addEventListener("click", function () {
    setMenu(btnMenu.getAttribute("aria-expanded") !== "true");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", function (e) {
    if (e.matches) setMenu(false);
  });

  /* ---------- Barra al hacer scroll ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Sección activa ---------- */
  var navMap = {};
  navLinks.querySelectorAll('a[href^="#"]').forEach(function (a) {
    navMap[a.getAttribute("href").slice(1)] = a;
  });

  if ("IntersectionObserver" in window) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(navMap).forEach(function (id) {
          navMap[id].classList.toggle("is-active", id === entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { activeObserver.observe(s); });
  }

  /* ---------- Aparición y contadores ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var prefix = el.getAttribute("data-prefix") || "";
    if (reduceMotion || isNaN(target)) { el.textContent = prefix + target; return; }
    var start = null;
    var duration = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll("[data-count]").forEach(countUp);
        obs.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Copiar correo ---------- */
  var btnCopy = document.getElementById("btnCopy");
  if (btnCopy) {
    btnCopy.addEventListener("click", function () {
      var email = "ecodigyx@gmail.com";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { showToast(labels[lang].copied); },
          function () { showToast(labels[lang].copyFail); }
        );
      } else {
        showToast(labels[lang].copyFail);
      }
    });
  }

  /* ---------- Temática metro: líneas por tecnología ---------- */
  var techLine = {
    be: ["java", "spring", "jpa", "hibernate", "ejb", "rest", "maven"],
    db: ["sql", "mariadb", "postgresql", "mysql", "minio"],
    fe: ["jsp", "angular", "typescript", "javascript", "html", "flutter", "swing", "wordpress", "php"],
    qa: ["junit", "playwright", "pytest", "postman"],
    inf: ["docker", "github actions", "git", "payara", "tomcat", "jira", "rabbitmq", "kubernetes"]
  };
  document.querySelectorAll(".tags li").forEach(function (li) {
    var name = li.textContent.trim().toLowerCase();
    var order = ["qa", "inf", "db", "fe", "be"]; // las más específicas primero
    for (var i = 0; i < order.length; i++) {
      var keys = techLine[order[i]];
      for (var k = 0; k < keys.length; k++) {
        if (name.indexOf(keys[k]) === 0 || name === keys[k]) {
          li.setAttribute("data-line", order[i]);
          return;
        }
      }
    }
  });

  /* ---------- Temática metro: el tren avanza con el scroll ---------- */
  var metroLine = document.querySelector(".metro-line");
  var train = metroLine && metroLine.querySelector(".train");
  var trainTicking = false;

  function moveTrain() {
    trainTicking = false;
    if (!train) return;
    var rect = metroLine.getBoundingClientRect();
    var travel = Math.max(rect.height - train.offsetHeight - 20, 0);
    var progress = (window.innerHeight * 0.55 - rect.top) / rect.height;
    progress = Math.min(Math.max(progress, 0), 1);
    train.style.setProperty("--train-y", Math.round(10 + travel * progress) + "px");
  }
  function requestTrain() {
    if (!trainTicking) { trainTicking = true; requestAnimationFrame(moveTrain); }
  }
  if (train && !reduceMotion) {
    window.addEventListener("scroll", requestTrain, { passive: true });
    window.addEventListener("resize", requestTrain);
    moveTrain();
  }

  /* ---------- Galería de Spendify: dispositivo y pantalla en un mismo cuadro ---------- */
  var gallery = document.querySelector("[data-gallery]");
  if (gallery) {
    var shots = {
      inicio: {
        es: "Lo disponible para gastar hoy, lo que falta confirmar y el resumen del mes.",
        en: "What you can spend today, what is still to confirm and the month at a glance.",
        alt: {
          es: "Inicio de Spendify: $10,479.50 disponibles para gastar hoy, una repetición por confirmar y el resumen de diciembre.",
          en: "Spendify home: $10,479.50 available to spend today, one recurring item to confirm and the December summary."
        }
      },
      movimientos: {
        es: "Ingresos y gastos del mes, del más reciente al más antiguo.",
        en: "The month's income and expenses, newest first.",
        alt: {
          es: "Movimientos de diciembre: ingresos por $10,200.00 y gastos por $2,520.50, con cada movimiento y su categoría.",
          en: "December transactions: $10,200.00 income and $2,520.50 expenses, each with its category."
        }
      },
      presupuestos: {
        es: "Un límite por categoría y un aviso cuando te acercas.",
        en: "A limit per category and a heads-up when you get close.",
        alt: {
          es: "Presupuestos de diciembre: a Alimentos le quedan $274.50 de $2,000.00 y a Transporte $965.00 de $1,500.00.",
          en: "December budgets: Food has $274.50 left of $2,000.00 and Transport $965.00 left of $1,500.00."
        }
      },
      metas: {
        es: "Dinero apartado para cada meta y cuánto falta.",
        en: "Money set aside for each goal and how much is left.",
        alt: {
          es: "Mis metas: Viaje a Oaxaca con $4,500.00 de $12,000.00 y Fondo de emergencia con $3,000.00 de $20,000.00.",
          en: "My goals: Oaxaca trip at $4,500.00 of $12,000.00 and emergency fund at $3,000.00 of $20,000.00."
        }
      }
    };
    var devices = { desktop: { file: "escritorio", w: 1536, h: 960 }, mobile: { file: "movil", w: 618, h: 1350 } };
    var stage = gallery.querySelector(".gallery__stage");
    var link = gallery.querySelector(".gallery__shot");
    var img = link.querySelector("img");
    var caption = gallery.querySelector(".gallery__caption");
    var tablist = gallery.querySelector('[role="tablist"]');
    var tabs = Array.prototype.slice.call(gallery.querySelectorAll('[role="tab"]'));
    var deviceBtns = Array.prototype.slice.call(gallery.querySelectorAll("[data-device]")).filter(function (el) {
      return el.tagName === "BUTTON";
    });
    var state = {
      device: window.matchMedia("(max-width: 639px)").matches ? "mobile" : "desktop",
      screen: "inicio"
    };

    var srcFor = function (device, screen) { return "img/spendify/" + devices[device].file + "-" + screen + ".webp"; };

    var renderGallery = function () {
      var d = devices[state.device];
      var src = srcFor(state.device, state.screen);
      stage.setAttribute("data-device", state.device);
      if (img.getAttribute("src") !== src) {
        img.width = d.w; img.height = d.h;
        img.src = src;
        link.href = src;
      }
      img.alt = shots[state.screen].alt[lang];
      caption.textContent = shots[state.screen][lang];
      tablist.setAttribute("aria-label", tablist.getAttribute("data-" + lang + "-label"));
      deviceBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-device") === state.device));
      });
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-screen") === state.screen;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on) stage.setAttribute("aria-labelledby", t.id);
      });
    };

    deviceBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        state.device = b.getAttribute("data-device");
        renderGallery();
      });
    });
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        state.screen = t.getAttribute("data-screen");
        renderGallery();
      });
      // Flechas, Inicio y Fin mueven entre pestañas (patrón de pestañas de ARIA)
      t.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % tabs.length;
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = tabs.length - 1;
        if (next === null) return;
        e.preventDefault();
        state.screen = tabs[next].getAttribute("data-screen");
        renderGallery();
        tabs[next].focus();
      });
    });
    document.addEventListener("pf:lang", renderGallery);

    // Precarga las demás capturas cuando la galería está por verse (solo archivos del portafolio)
    var preloadGallery = function () {
      Object.keys(devices).forEach(function (dv) {
        Object.keys(shots).forEach(function (sc) { new Image().src = srcFor(dv, sc); });
      });
    };
    if ("IntersectionObserver" in window) {
      var galleryObserver = new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { obs.disconnect(); preloadGallery(); }
      }, { rootMargin: "300px" });
      galleryObserver.observe(gallery);
    }
    renderGallery();
  }

  setLang(lang, { save: false });
})();
