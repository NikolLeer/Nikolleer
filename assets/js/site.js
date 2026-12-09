/* Gemeinsame Funktionen für alle Seiten:
   Sprachumschaltung, Navigation, E-Mail-Schutz, Einblenden beim Scrollen, Großansicht. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sprache ---------- */
  var meta = document.querySelector('meta[name="description"]');
  var texts = {
    de: { title: root.getAttribute("data-title-de") || document.title, desc: meta ? meta.getAttribute("content") : "" },
    en: { title: root.getAttribute("data-title-en") || document.title, desc: meta ? meta.getAttribute("data-en") || meta.getAttribute("content") : "" }
  };

  function setLang(lang, remember) {
    root.lang = lang;
    document.title = texts[lang].title;
    if (meta) meta.setAttribute("content", texts[lang].desc);

    // Bildbeschreibungen und Beschriftungen, die als Attribut vorliegen
    document.querySelectorAll("[data-alt-en]").forEach(function (el) {
      if (!el.hasAttribute("data-alt-de")) el.setAttribute("data-alt-de", el.getAttribute("alt") || "");
      el.setAttribute("alt", el.getAttribute(lang === "en" ? "data-alt-en" : "data-alt-de"));
    });
    document.querySelectorAll("[data-label-en]").forEach(function (el) {
      if (!el.hasAttribute("data-label-de")) el.setAttribute("data-label-de", el.getAttribute("aria-label") || "");
      el.setAttribute("aria-label", el.getAttribute(lang === "en" ? "data-label-en" : "data-label-de"));
    });

    // Interne Links tragen die Sprache weiter, auch ohne Speicher im Browser
    document.querySelectorAll('a[href$=".html"], a[href*=".html?"], a[href*=".html#"]').forEach(function (a) {
      var href = a.getAttribute("href");
      if (/^[a-z]+:/i.test(href)) return;
      var hash = "", i = href.indexOf("#");
      if (i > -1) { hash = href.slice(i); href = href.slice(0, i); }
      href = href.replace(/\?lang=(de|en)/, "");
      a.setAttribute("href", href + (lang === "en" ? "?lang=en" : "") + hash);
    });

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });

    if (remember) {
      try { localStorage.setItem("lang", lang); } catch (e) { /* nicht schlimm */ }
      try {
        var url = new URL(location.href);
        if (lang === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (e) { /* nicht schlimm */ }
    }
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang"), true); });
  });
  setLang(root.lang === "en" ? "en" : "de", false);

  /* ---------- Sicherheitsnetz für den 3D-Kopfbereich ---------- */
  // Kommt die 3D-Szene nicht rechtzeitig, erscheint der normale Schriftzug.
  if (root.classList.contains("gl-wait")) {
    var hasHero = !!document.querySelector(".hero__name");
    setTimeout(function () {
      if (!root.classList.contains("gl-on")) root.classList.remove("gl-wait");
    }, hasHero ? 5000 : 0);
  }

  /* ---------- Navigation bekommt Grund, sobald der Kopfbereich verlassen wird ---------- */
  var nav = document.querySelector(".nav");
  var sentinel = document.querySelector("[data-nav-sentinel]");
  if (nav && sentinel && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      nav.classList.toggle("is-past", !es[0].isIntersecting);
    }).observe(sentinel);
  } else if (nav) {
    nav.classList.add("is-past");
  }

  // Aktiven Abschnitt in der Navigation markieren
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) map[s.id] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (map[e.target.id]) map[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ---------- E-Mail erst im Browser zusammensetzen (gegen einfache Spam-Bots) ---------- */
  document.querySelectorAll("[data-mail]").forEach(function (el) {
    var addr = ["nikolleer", "googlemail.com"].join("@");
    el.setAttribute("href", "mailto:" + addr);
    var t = el.querySelector("[data-mail-text]");
    if (t) t.textContent = addr;
  });

  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Einblenden beim Scrollen ---------- */
  var reveal = document.querySelectorAll("[data-reveal]");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Großansicht (Dialog) ---------- */
  document.querySelectorAll("[data-open]").forEach(function (btn) {
    var dlg = document.getElementById(btn.getAttribute("data-open"));
    if (!dlg || typeof dlg.showModal !== "function") return;
    btn.addEventListener("click", function (e) { e.preventDefault(); dlg.showModal(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    var close = dlg.querySelector("[data-close]");
    if (close) close.addEventListener("click", function () { dlg.close(); });
  });
})();
