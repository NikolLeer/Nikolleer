/* Sprache vor dem ersten Bild festlegen, damit nichts umspringt.
   Reihenfolge: ?lang=en in der Adresse, dann die zuletzt gewählte Sprache, sonst Deutsch. */
(function () {
  "use strict";
  var lang = "de";
  try {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "de") lang = q;
    else if (localStorage.getItem("lang") === "en") lang = "en";
  } catch (e) { /* ohne Speicher bleibt es bei Deutsch */ }
  document.documentElement.lang = lang;
  document.documentElement.classList.add("js");

  // 3D-Kopfbereich nur, wenn der Browser WebGL kann, keine reduzierte Bewegung wünscht
  // und keinen Datensparmodus nutzt. Sonst bleibt der normale Schriftzug.
  try {
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var save = navigator.connection && navigator.connection.saveData;
    if (!calm && !save && window.WebGLRenderingContext) document.documentElement.classList.add("gl-wait");
  } catch (e) { /* dann eben ohne 3D */ }
})();
