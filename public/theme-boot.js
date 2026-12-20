/* Resuelve el tema antes del primer pintado para evitar el flash. */
(function () {
  "use strict";
  try {
    var stored = localStorage.getItem("flmx-theme");
    var mode = stored === "day" || stored === "night" ? stored : "auto";
    var hour = new Date().getHours();
    var theme =
      mode === "auto"
        ? hour >= 7 && hour < 19
          ? "light"
          : "dark"
        : mode === "day"
          ? "light"
          : "dark";
    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", mode);
    root.style.colorScheme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b0b0a" : "#f4f1e9");
  } catch (error) {
    document.documentElement.setAttribute("data-theme", "dark");
  }
})();
