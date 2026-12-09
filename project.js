/* Projektseiten: Großansicht für Bilder, Videos nur abspielen, wenn sie zu sehen sind,
   und das aktive Kapitel in der Übersicht markieren. */
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Großansicht ---------- */
  var dlg = document.getElementById("zoom");
  if (dlg && typeof dlg.showModal === "function") {
    var big = dlg.querySelector("img");
    var opener = null;
    document.querySelectorAll("button.zoom").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var img = btn.querySelector("img");
        if (!img) return;
        opener = btn;
        big.src = btn.getAttribute("data-full") || img.currentSrc || img.src;
        big.alt = img.alt;
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target === big) dlg.close(); });
    dlg.querySelector("[data-close]").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () {
      big.removeAttribute("src");
      if (opener) opener.focus();
    });
  } else {
    document.querySelectorAll("button.zoom").forEach(function (btn) { btn.disabled = true; });
  }

  /* ---------- Videos ---------- */
  // Ohne Wunsch nach weniger Bewegung laufen sie stumm in Schleife, sobald sie im Bild sind.
  // Mit dem Wunsch bleiben Standbild und Bedienelemente, gestartet wird nur auf Klick.
  var vids = document.querySelectorAll("video[data-auto]");
  if (!reduce && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (v.preload !== "auto") v.preload = "auto";
          var p = v.play();
          if (p && p.catch) p.catch(function () { v.controls = true; });
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { rootMargin: "120px 0px", threshold: 0.2 });
    vids.forEach(function (v) { v.controls = false; v.loop = true; vio.observe(v); });
  }

  /* ---------- Aktives Kapitel ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) map[s.id] = a; });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (map[e.target.id]) map[e.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }
})();
