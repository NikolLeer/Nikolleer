/* Szenen: Die Ebenen eines Projektbilds bewegen sich je nach Tiefe unterschiedlich stark.
   Am Rechner folgen sie der Maus, auf dem Handy wiegen sie sich sanft von selbst.
   Beim Scrollen verschieben sie sich gegeneinander. Bei reduzierter Bewegung bleibt alles still. */
(function () {
  var stages = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  if (!stages.length || !("IntersectionObserver" in window)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var mx = -1, my = -1, moved = 0;
  if (fine) {
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; moved = performance.now();
    }, { passive: true });
  }

  var live = [];
  var running = false;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var i = live.indexOf(e.target);
      if (e.isIntersecting && i < 0) live.push(e.target);
      if (!e.isIntersecting && i > -1) live.splice(i, 1);
    });
    if (live.length && !running) { running = true; requestAnimationFrame(frame); }
  }, { rootMargin: "100px" });

  stages.forEach(function (s, i) {
    s._x = 0; s._y = 0; s._sx = 0; s._sy = 0; s._seed = i * 1.7;
    s._set = s.querySelector(".scene__set");
    io.observe(s);
  });

  var clamp = function (v, a) { return v < -a ? -a : v > a ? a : v; };

  function frame(t) {
    if (!live.length) { running = false; return; }
    var vw = window.innerWidth, vh = window.innerHeight;
    var follow = fine && mx >= 0 && t - moved < 6000;
    for (var i = 0; i < live.length; i++) {
      var s = live[i];
      var r = s.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var tx, ty;
      if (follow) {
        tx = clamp((mx - cx) / (r.width * 0.6), 1);
        ty = clamp((my - cy) / (r.height * 0.6), 1);
      } else {
        tx = Math.sin(t / 2600 + s._seed) * 0.55;
        ty = Math.cos(t / 3300 + s._seed) * 0.45;
      }
      var sx = clamp((cx - vw / 2) / vw, 0.8);
      var sy = clamp((cy - vh / 2) / vh, 0.8);
      s._x += (tx - s._x) * 0.07;
      s._y += (ty - s._y) * 0.07;
      s._sx += (sx - s._sx) * 0.2;
      s._sy += (sy - s._sy) * 0.2;
      var st = s._set.style;
      st.setProperty("--mx", s._x.toFixed(3));
      st.setProperty("--my", s._y.toFixed(3));
      st.setProperty("--sx", s._sx.toFixed(3));
      st.setProperty("--sy", s._sy.toFixed(3));
    }
    requestAnimationFrame(frame);
  }
})();
