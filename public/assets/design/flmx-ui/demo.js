// Selector de tema de la demo de FLMX UI (archivo local: la CSP bloquea scripts inline).
document.querySelectorAll("[data-theme-set]").forEach(function (button) {
  button.addEventListener("click", function () {
    var value = button.getAttribute("data-theme-set");
    if (value === "auto") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", value);
    }
  });
});
