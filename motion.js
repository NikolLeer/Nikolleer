/* Bewegung für die Varianten: Text aus der Maske, Bilder beim Scrollen, leichte Parallaxe. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  // Text in Wörter oder Buchstaben zerlegen, jedes Stück in einer Maske
  document.querySelectorAll("[data-split]").forEach(function (el) {
    var mode = el.getAttribute("data-split"); // "words" | "chars"
    var lines = el.innerHTML.split(/<br\s*\/?>/i);
    var i = 0;
    el.setAttribute("aria-label", lines.map(function (l) { var d = document.createElement("div"); d.innerHTML = l; return d.textContent; }).join(" ").replace(/\s+/g, " ").trim());
    el.innerHTML = lines.map(function (line) {
      var tmp = document.createElement("div"); tmp.innerHTML = line;
      var text = tmp.textContent;
      var parts = mode === "chars" ? Array.from(text) : text.split(/(\s+)/);
      return '<span class="ln" aria-hidden="true">' + parts.map(function (p) {
        if (/^\s+$/.test(p)) return p;
        if (p === " ") return " ";
        return '<span class="mk"><span class="pc" style="--i:' + (i++) + '">' + p + "</span></span>";
      }).join("") + "</span>";
    }).join("");
  });

  function go() { document.documentElement.classList.add("is-loaded"); }
  if (reduce) go();
  else {
    var img = document.querySelector("[data-hero-img]");
    var ready = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      img && !img.complete ? new Promise(function (r) { img.onload = img.onerror = r; }) : Promise.resolve()
    ]);
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { requestAnimationFrame(go); });
  }

  // Beim Scrollen einblenden
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll("[data-reveal]").forEach(function (el) { io.observe(el); });

  // Parallaxe
  var par = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  if (!reduce && par.length) {
    var tick = false;
    var run = function () {
      tick = false;
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.parentElement.getBoundingClientRect();
        var c = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.transform = "translate3d(0," + (c * parseFloat(el.dataset.parallax) * -100).toFixed(2) + "px,0)";
      });
    };
    window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }
})();
