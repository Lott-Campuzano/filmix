/* Aplica el tema antes de pintar para evitar el flash claro/oscuro.
   La lógica completa vive en app.js; esto solo resuelve el primer frame. */
(function () {
  "use strict";
  try {
    var stored = localStorage.getItem("filmix-theme");
    var mode = stored === "day" || stored === "night" ? stored : "auto";
    var hour = new Date().getHours();
    var theme = mode === "auto" ? (hour >= 7 && hour < 19 ? "light" : "dark") : mode === "day" ? "light" : "dark";
    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", mode);
    root.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#08040f" : "#f6f0e4");
  } catch (error) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
