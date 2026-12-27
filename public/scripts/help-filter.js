/* FLMX — Filtro progresivo para /ayuda (compatible con CSP script-src 'self'). */
(() => {
  const input = document.getElementById("help-filter");
  const clearBtn = document.getElementById("help-clear");
  const countEl = document.getElementById("help-count");
  const emptyEl = document.getElementById("help-empty");
  const items = Array.from(document.querySelectorAll("[data-help-item]"));
  if (!input || !items.length) return;

  function update() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    items.forEach((item) => {
      const match = !q || item.textContent.toLowerCase().includes(q);
      item.hidden = !match;
      if (match) visible += 1;
      if (q && match) item.open = true;
    });
    if (countEl) {
      countEl.textContent =
        visible === 1 ? "1 solución disponible" : `${visible} soluciones disponibles`;
    }
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  input.addEventListener("input", update);
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      input.value = "";
      update();
      input.focus();
    });
  }
})();
