/* Bewegung für alle Seiten: wechselndes Wort im Kopfbereich, Überschriften aus der Maske,
   Bilder mit Tiefe, eigener Mauszeiger und Knöpfe, die sich zur Maus ziehen.
   Bei reduzierter Bewegung bleibt alles ruhig und sofort sichtbar. */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) return;

  /* ---------- Wechselndes Wort, die Porträts färben sich passend ---------- */
  var tints = ["#FFA07F", "#B7A8FF", "#F6A6CB", "#C9F06A"];
  var frame = document.querySelector(".hero__frame");
  var aboutPhoto = document.querySelector(".about__photo");
  var slots = document.querySelectorAll(".slot");
  if (slots.length) {
    var step = 0;
    setInterval(function () {
      if (document.hidden) return;
      step++;
      slots.forEach(function (slot) {
        var words = slot.children;
        var n = words.length;
        for (var i = 0; i < n; i++) words[i].classList.remove("is-on", "is-out");
        words[(step - 1 + n) % n].classList.add("is-out");
        words[step % n].classList.add("is-on");
      });
      if (frame) frame.style.setProperty("--tint", tints[step % tints.length]);
      if (aboutPhoto) aboutPhoto.style.setProperty("--tint", tints[(step + 1) % tints.length]);
    }, 2400);
  }

  /* ---------- Überschriften: Wort für Wort aus einer unsichtbaren Kante ---------- */
  var heads = document.querySelectorAll(".sec__title, .ch__title, .contact__title, .pnext__title, .about__lead");
  var n = 0;
  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var parts = child.data.split(/(\s+)/);
        if (!child.data.trim()) return;
        var frag = document.createDocumentFragment();
        parts.forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var mk = document.createElement("i");
          mk.className = "mk";
          var pc = document.createElement("i");
          pc.className = "pc";
          pc.style.setProperty("--i", String(n++ % 14));
          pc.textContent = part;
          mk.appendChild(pc);
          frag.appendChild(mk);
        });
        child.parentNode.replaceChild(frag, child);
      } else if (child.nodeType === 1 && !child.matches("svg, .sr, .slot, a.proj-link")) {
        split(child);
      }
    });
  }
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-shown"); seen.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    heads.forEach(function (h) {
      n = 0;
      split(h);
      h.classList.add("is-split");
      seen.observe(h);
    });
  }

  /* ---------- Bilder mit Tiefe: leicht versetzt beim Scrollen, sanfter Zoom beim Erscheinen ---------- */
  var deep = Array.prototype.slice.call(document.querySelectorAll(".hero__frame, .about__photo, .pnext__media"));
  var active = [];
  if (deep.length && "IntersectionObserver" in window) {
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var i = active.indexOf(e.target);
        if (e.isIntersecting && i < 0) active.push(e.target);
        if (!e.isIntersecting && i > -1) active.splice(i, 1);
      });
      tick();
    });
    deep.forEach(function (el) { el.classList.add("has-depth"); vis.observe(el); });
    var ticking = false;
    var tick = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var vh = window.innerHeight;
        active.forEach(function (el) {
          var r = el.getBoundingClientRect();
          var c = (r.top + r.height / 2 - vh / 2) / vh;
          el.style.setProperty("--py", (c * -42).toFixed(1) + "px");
        });
      });
    };
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
  }

  var zoomers = document.querySelectorAll(".fig img, .figs img, .pair__imgs img, .ad img, .split img, .item img, .about__photo img");
  if (zoomers.length && "IntersectionObserver" in window) {
    var zin = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); zin.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    zoomers.forEach(function (img) { img.classList.add("zin"); zin.observe(img); });
  }

  if (!fine) return;

  /* ---------- Eigener Mauszeiger ---------- */
  var cur = document.createElement("div");
  cur.className = "cur";
  cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<span class="cur__dot"></span><span class="cur__ring"><span class="cur__label"></span></span>';
  document.body.appendChild(cur);
  var label = cur.querySelector(".cur__label");
  root.classList.add("has-cur");

  var mx = -100, my = -100, rx = -100, ry = -100, raf = 0, shown = false;
  function move(e) {
    mx = e.clientX; my = e.clientY;
    if (!shown) { shown = true; rx = mx; ry = my; cur.classList.add("is-on"); }
    if (!raf) raf = requestAnimationFrame(draw);
  }
  function draw() {
    raf = 0;
    rx += (mx - rx) * 0.2;
    ry += (my - ry) * 0.2;
    cur.style.setProperty("--x", mx + "px");
    cur.style.setProperty("--y", my + "px");
    cur.style.setProperty("--rx", rx.toFixed(1) + "px");
    cur.style.setProperty("--ry", ry.toFixed(1) + "px");
    if (Math.abs(mx - rx) > 0.3 || Math.abs(my - ry) > 0.3) raf = requestAnimationFrame(draw);
  }
  window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") move(e); }, { passive: true });
  document.addEventListener("mouseleave", function () { cur.classList.remove("is-on"); shown = false; });

  var words = {
    view: { de: "Ansehen", en: "View" },
    zoom: { de: "Vergrößern", en: "Enlarge" }
  };
  document.addEventListener("pointerover", function (e) {
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var kind = "";
    if (t.closest(".proj, .pnext__card")) kind = "view";
    else if (t.closest(".zoom")) kind = "zoom";
    cur.classList.toggle("is-view", !!kind);
    cur.classList.toggle("is-link", !kind && !!t.closest("a, button, [role='button'], summary, label"));
    if (kind) label.textContent = words[kind][root.lang === "en" ? "en" : "de"];
  });
  document.addEventListener("pointerdown", function () { cur.classList.add("is-down"); });
  document.addEventListener("pointerup", function () { cur.classList.remove("is-down"); });

  /* ---------- Knöpfe ziehen sich leicht zur Maus ---------- */
  document.querySelectorAll(".btn, .hero__badge").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) / r.width;
      var y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.setProperty("translate", (x * 10).toFixed(1) + "px " + (y * 8).toFixed(1) + "px");
    });
    b.addEventListener("pointerleave", function () { b.style.removeProperty("translate"); });
  });
})();
