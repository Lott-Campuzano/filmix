/* Filmix — lógica del sitio
   Catálogo, tema por hora, solicitudes de carga y de licencia.
   Sin frameworks, sin dependencias, sin tracking. */

(function () {
  "use strict";

  var CONFIG = window.FILMIX_CONFIG || {};
  var DATA = window.FILMIX_CATALOG || null;
  var THEME_KEY = "filmix-theme";
  var THEME_ORDER = ["auto", "day", "night"];
  var THEME_LABELS = { auto: "Auto", day: "Día", night: "Noche" };
  var THEME_ICONS = { auto: "[◐]", day: "[☀]", night: "[☾]" };
  var LICENSE_NAMES = {
    "CC0-1.0": "CC0 1.0",
    "MIT": "MIT",
    "CC-BY-4.0": "CC BY 4.0",
    "CUSTOM": "A medida"
  };
  var LICENSE_SHORT = {
    "CC0-1.0": "CC0",
    "MIT": "MIT",
    "CC-BY-4.0": "CC BY",
    "CUSTOM": "A medida"
  };
  var SCOPE_LABELS = {
    personal: "Proyecto personal",
    commercial: "Comercial",
    client: "Cliente",
    education: "Educación",
    redistribution: "Redistribución",
    other: "Otro"
  };
  var CATEGORY_FALLBACK = { id: "unknown", name: "Otros", glyph: "?", dir: "assets" };

  var state = {
    category: "all",
    query: "",
    sort: "recent",
    grants: []
  };

  var categories = [];
  var categoryMap = {};
  var assets = [];
  var themeMode = readThemeMode();

  /* — Utilidades — */

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function h(tag, props) {
    var node = document.createElement(tag);
    var attrs = props || {};
    Object.keys(attrs).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === "class") {
        node.className = value;
      } else if (key === "dataset") {
        Object.keys(value).forEach(function (dataKey) {
          node.dataset[dataKey] = value[dataKey];
        });
      } else if (key.indexOf("on") === 0 && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === "text") {
        node.textContent = value;
      } else if (key in node && key !== "list" && key !== "form") {
        try {
          node[key] = value;
        } catch (error) {
          node.setAttribute(key, value === true ? "" : value);
        }
      } else {
        node.setAttribute(key, value === true ? "" : value);
      }
    });
    for (var i = 2; i < arguments.length; i += 1) {
      appendChild(node, arguments[i]);
    }
    return node;
  }

  function appendChild(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (item) { appendChild(node, item); });
      return;
    }
    node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function formatDate(value) {
    if (!value) return "—";
    var date = new Date(value + "T12:00:00");
    if (Number.isNaN(date.getTime())) return value;
    try {
      return new Intl.DateTimeFormat("es", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }).format(date);
    } catch (error) {
      return value;
    }
  }

  function formatTime(date) {
    try {
      return new Intl.DateTimeFormat("es", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(date || new Date());
    } catch (error) {
      return "--:--";
    }
  }

  function categoryFor(id) {
    return categoryMap[id] || CATEGORY_FALLBACK;
  }

  function licenseName(id) {
    return LICENSE_NAMES[id] || id || "Sin licencia";
  }

  function licenseShort(id) {
    return LICENSE_SHORT[id] || "Ver";
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* — Tema — */

  function readThemeMode() {
    try {
      var stored = localStorage.getItem(THEME_KEY);
      return THEME_ORDER.indexOf(stored) >= 0 ? stored : "auto";
    } catch (error) {
      return "auto";
    }
  }

  function isDaytime(now) {
    var hour = (now || new Date()).getHours();
    return hour >= 7 && hour < 19;
  }

  function resolvedTheme() {
    if (themeMode === "day") return "light";
    if (themeMode === "night") return "dark";
    return isDaytime() ? "light" : "dark";
  }

  function applyTheme() {
    var theme = resolvedTheme();
    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", themeMode);
    root.style.colorScheme = theme;

    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#08040f" : "#f6f0e4");

    var label = $("#theme-label");
    var icon = $("#theme-icon");
    var button = $("#theme-toggle");
    if (label) label.textContent = THEME_LABELS[themeMode];
    if (icon) icon.textContent = THEME_ICONS[themeMode];
    if (button) {
      button.setAttribute(
        "aria-label",
        "Tema " + THEME_LABELS[themeMode] + ". Cambiar a " +
          THEME_LABELS[THEME_ORDER[(THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length]] + "."
      );
    }

  }

  function toggleTheme() {
    var next = (THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length;
    themeMode = THEME_ORDER[next];
    try {
      localStorage.setItem(THEME_KEY, themeMode);
    } catch (error) {
      /* modo privado: el tema funciona igual en esta sesión */
    }
    applyTheme();
    toast("Tema: " + THEME_LABELS[themeMode] + (themeMode === "auto" ? " · " + (isDaytime() ? "día" : "noche") : ""));
  }

  function updateClock() {
    var clock = $("#clock");
    if (clock) clock.textContent = formatTime();
    if (themeMode === "auto") applyTheme();
  }

  /* — Catálogo — */

  function loadCatalog() {
    if (DATA) return Promise.resolve(DATA);
    return fetch("assets/catalog.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .catch(function () {
        return null;
      });
  }

  function setupCatalog(data) {
    categories = Array.isArray(data.categories) ? data.categories : [];
    assets = Array.isArray(data.assets) ? data.assets : [];
    categoryMap = {};
    categories.forEach(function (category) {
      categoryMap[category.id] = category;
    });

    var select = $("#request-category");
    if (select) {
      select.replaceChildren();
      categories.forEach(function (category) {
        select.appendChild(h("option", { value: category.id }, category.name));
      });
    }

    renderChips();
    renderCatalog();
  }

  function renderChips() {
    var row = $("#category-chips");
    if (!row) return;
    var counts = {};
    assets.forEach(function (asset) {
      counts[asset.category] = (counts[asset.category] || 0) + 1;
    });

    var chips = [
      chip("all", "Todos", assets.length)
    ].concat(categories.map(function (category) {
      return chip(category.id, category.name, counts[category.id] || 0);
    }));

    row.replaceChildren.apply(row, chips);
  }

  function chip(id, label, count) {
    return h(
      "button",
      {
        type: "button",
        class: "chip",
        "aria-pressed": state.category === id ? "true" : "false",
        onclick: function () {
          state.category = id;
          $$("#category-chips .chip").forEach(function (button) {
            button.setAttribute("aria-pressed", button.dataset.category === id ? "true" : "false");
          });
          renderCatalog();
        },
        dataset: { category: id }
      },
      label,
      h("span", { class: "chip-count" }, String(count))
    );
  }

  function filteredAssets() {
    var query = normalize(state.query).trim();
    var tokens = query ? query.split(/\s+/) : [];

    var list = assets.filter(function (asset) {
      if (state.category !== "all" && asset.category !== state.category) return false;
      if (!tokens.length) return true;
      var category = categoryFor(asset.category);
      var haystack = normalize([
        asset.title,
        asset.summary,
        asset.description,
        category.name,
        (asset.tags || []).join(" "),
        (asset.formats || []).join(" ")
      ].join(" "));
      return tokens.every(function (token) { return haystack.indexOf(token) >= 0; });
    });

    list.sort(function (a, b) {
      if (state.sort === "title") return a.title.localeCompare(b.title, "es");
      if (state.sort === "category") {
        var byCategory = categoryFor(a.category).name.localeCompare(categoryFor(b.category).name, "es");
        return byCategory || a.title.localeCompare(b.title, "es");
      }
      return String(b.updated || "").localeCompare(String(a.updated || "")) ||
        a.title.localeCompare(b.title, "es");
    });

    return list;
  }

  function renderCatalog() {
    var grid = $("#catalog-grid");
    if (!grid) return;
    var list = filteredAssets();

    grid.replaceChildren();
    list.forEach(function (asset) {
      grid.appendChild(buildCard(asset));
    });

    var empty = $("#catalog-empty");
    if (empty) empty.hidden = list.length > 0;

    var categoryLabel = state.category === "all" ? "todas las categorías" : categoryFor(state.category).name;
    var meta = $("#catalog-meta");
    if (meta) {
      meta.textContent =
        pad2(list.length) + " de " + pad2(assets.length) + " recursos · " +
        categoryLabel + " · orden: " +
        (state.sort === "recent" ? "recientes" : state.sort === "title" ? "título" : "categoría");
    }
  }

  function buildCard(asset) {
    var category = categoryFor(asset.category);
    var files = asset.files || [];
    var card = h("article", {
      class: "card",
      dataset: { cat: asset.category }
    });

    card.appendChild(
      h(
        "div",
        { class: "card-art", "aria-hidden": "true" },
        h("span", { class: "card-glyph" }, category.glyph || "?")
      )
    );

    var body = h("div", { class: "card-body" });
    body.appendChild(
      h(
        "div",
        { class: "card-kicker" },
        h("span", { class: "card-cat" }, category.name),
        h("span", { class: "license-badge" }, licenseShort(asset.license))
      )
    );
    body.appendChild(h("h3", {}, asset.title));
    body.appendChild(h("p", { class: "card-summary" }, asset.summary || ""));

    var tags = h("ul", { class: "tags", "aria-label": "Etiquetas" });
    (asset.tags || []).slice(0, 4).forEach(function (tag) {
      tags.appendChild(h("li", {}, tag));
    });
    body.appendChild(tags);

    body.appendChild(
      h(
        "div",
        { class: "card-meta" },
        h("span", {}, "v" + asset.version),
        h("span", {}, (asset.formats || []).join(" · "))
      )
    );

    body.appendChild(
      h(
        "div",
        { class: "card-actions" },
        h(
          "button",
          {
            type: "button",
            class: "btn btn-small",
            "aria-label": "Ver ficha de " + asset.title,
            onclick: function () { openAsset(asset); }
          },
          "Ficha",
          h("span", { "aria-hidden": "true" }, "→")
        ),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-small btn-license",
            "aria-label": "Solicitar licencia para " + asset.title,
            onclick: function () { openLicense(asset); }
          },
          "Licencia",
          h("span", { "aria-hidden": "true" }, "↗")
        )
      )
    );

    if (!files.length) {
      body.appendChild(h("p", { class: "card-note muted" }, "Sin archivos publicados."));
    }

    card.appendChild(body);
    return card;
  }

  /* — Ficha de asset — */

  function openAsset(asset) {
    var dialog = $("#asset-dialog");
    var detail = $("#asset-detail");
    if (!dialog || !detail) return;

    var category = categoryFor(asset.category);
    var files = asset.files || [];
    var grants = state.grants.filter(function (grant) { return grant.assetId === asset.id; });

    detail.replaceChildren();
    detail.appendChild(
      h(
        "div",
        { class: "asset-detail-head" },
        h("span", { class: "card-cat accent-text" }, category.name),
        h("span", { "aria-hidden": "true" }, "·"),
        h("span", { class: "license-badge" }, licenseName(asset.license)),
        grants.length ? h("span", {}, "· " + grants.length + " licencia" + (grants.length === 1 ? "" : "s") + " registrada" + (grants.length === 1 ? "" : "s")) : null
      )
    );
    detail.appendChild(h("h2", { id: "asset-dialog-title" }, asset.title));
    detail.appendChild(h("p", { class: "asset-detail-desc" }, asset.description || asset.summary || ""));

    detail.appendChild(
      h(
        "dl",
        { class: "asset-meta" },
        metaItem("Versión", "v" + asset.version),
        metaItem("Actualizado", formatDate(asset.updated)),
        metaItem("Autor", asset.author || "Filmix"),
        metaItem("Formatos", (asset.formats || []).join(" · ") || "—")
      )
    );

    if (files.length) {
      var list = h("ul", { class: "file-list", "aria-label": "Archivos del recurso" });
      files.forEach(function (file) {
        list.appendChild(
          h(
            "li",
            {},
            h("span", {}, file.label || file.path),
            h(
              "a",
              {
                href: file.path,
                download: "",
                rel: "noopener"
              },
              "Descargar",
              h("span", { "aria-hidden": "true" }, " ↓")
            )
          )
        );
      });
      detail.appendChild(list);
    }

    if (asset.licenseNote) {
      detail.appendChild(h("p", { class: "asset-license-note" }, asset.licenseNote));
    }

    var links = asset.links || [];
    if (links.length) {
      var linkList = h("ul", { class: "file-list", "aria-label": "Enlaces del recurso" });
      links.forEach(function (link) {
        linkList.appendChild(
          h(
            "li",
            {},
            h("span", {}, link.label || link.url),
            h("a", { href: link.url, target: "_blank", rel: "noopener noreferrer" }, "Abrir ↗")
          )
        );
      });
      detail.appendChild(linkList);
    }

    var actions = h(
      "div",
      { class: "modal-actions" },
      h(
        "button",
        {
          type: "button",
          class: "btn btn-primary",
          onclick: function () {
            dialog.close();
            openLicense(asset);
          }
        },
        "Solicitar licencia",
        h("span", { "aria-hidden": "true" }, "↗")
      )
    );

    if (repoConfigured() && files.length) {
      var folder = files[0].path.split("/").slice(0, -1).join("/");
      actions.appendChild(
        h(
          "a",
          {
            class: "btn",
            href: githubUrl("/tree/" + branchName() + "/" + folder),
            target: "_blank",
            rel: "noopener noreferrer"
          },
          "Ver en GitHub",
          h("span", { "aria-hidden": "true" }, "↗")
        )
      );
    }

    actions.appendChild(
      h("button", { type: "button", class: "btn", "data-close-dialog": "" }, "Cerrar")
    );
    detail.appendChild(actions);

    openDialog(dialog);
  }

  function metaItem(label, value) {
    return h("div", {}, h("dt", {}, label), h("dd", {}, value || "—"));
  }

  /* — Solicitud de licencia — */

  function openLicense(asset) {
    var dialog = $("#license-dialog");
    var form = $("#license-form");
    if (!dialog || !form) return;
    if (CONFIG.requests && CONFIG.requests.licenses === false) {
      toast("Las solicitudes de licencia están cerradas temporalmente.");
      return;
    }

    form.reset();
    $("#license-asset-id").value = asset.id;
    $("#license-asset-name").value = asset.title + " — " + licenseName(asset.license);
    $("#license-asset-line").textContent =
      "Solicitud para “" + asset.title + "”. Licencia base: " + licenseName(asset.license) +
      ". El owner revisará el uso y responderá en el issue.";
    $("#license-status").textContent = "";
    $("#license-status").classList.remove("is-error");
    openDialog(dialog);
  }

  function handleLicenseSubmit(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = $("#license-status");
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var asset = assets.find(function (item) {
      return item.id === $("#license-asset-id").value;
    });
    if (!asset) {
      setStatus(status, "No se encontró el asset. Cierra y vuelve a abrir la ficha.", true);
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    var body = licenseBody(asset, data);
    var title = "[Licencia] " + asset.title + " — " + (SCOPE_LABELS[data.use] || data.use);
    var opened = dispatchRequest({
      title: title,
      body: body,
      labels: ["license-request"],
      status: status,
      success: "Solicitud abierta en GitHub. Revisa la pestaña nueva."
    });

    if (opened) {
      setTimeout(function () {
        if (form.closest("dialog") && form.closest("dialog").open) form.closest("dialog").close();
        toast("Solicitud de licencia abierta en GitHub.");
      }, 350);
    }
  }

  /* — Solicitud de carga — */

  function handleUploadSubmit(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = $("#upload-status");
    if (CONFIG.requests && CONFIG.requests.uploads === false) {
      setStatus(status, "Las solicitudes de carga están cerradas temporalmente.", true);
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    var category = categoryFor(data.category);
    var body = uploadBody(data, category);
    var title = "[Carga] " + String(data.title).trim() + " — " + category.name;

    var opened = dispatchRequest({
      title: title,
      body: body,
      labels: ["asset-request", "upload-request"],
      status: status,
      success: "Solicitud abierta en GitHub. El owner la revisará antes de publicar."
    });

    if (opened) {
      form.reset();
      toast("Solicitud de carga abierta en GitHub.");
    }
  }

  function uploadBody(data, category) {
    return [
      "<!-- filmix:upload-request -->",
      "",
      "## Solicitud de carga",
      "",
      "**Recurso:** " + clean(data.title),
      "**Categoría:** " + category.name + " (`" + category.id + "`)",
      "**Formato:** " + (clean(data.format) || "No especificado"),
      "**Licencia propuesta:** " + licenseName(data.license),
      "**Enlace de referencia:** " + (clean(data.link) || "No indicado"),
      "**Solicitante:** " + (clean(data.name) || "Anónimo"),
      "**Contacto:** " + (clean(data.contact) || "No indicado"),
      "",
      "### Qué es y para qué sirve",
      "",
      cleanMultiline(data.description),
      "",
      "### Checklist",
      "",
      "- [x] Confirmo que el recurso es mío o tengo permiso para compartirlo.",
      "- [x] Entiendo que esta solicitud es pública.",
      "- [ ] Revisión del owner.",
      "",
      "---",
      "Enviada desde Filmix. Solo el owner puede publicar recursos en el catálogo."
    ].join("\n");
  }

  function licenseBody(asset, data) {
    return [
      "<!-- filmix:license-request -->",
      "",
      "## Solicitud de licencia",
      "",
      "**Asset:** " + asset.title + " (`" + asset.id + "`)",
      "**Licencia base:** " + licenseName(asset.license),
      "**Tipo de uso:** " + (SCOPE_LABELS[data.use] || data.use),
      "**Proyecto:** " + clean(data.project),
      "**Solicitante:** " + clean(data.name),
      "**Contacto:** " + clean(data.contact),
      "",
      "### Detalles del uso",
      "",
      cleanMultiline(data.details) || "Sin detalles adicionales.",
      "",
      "### Declaración",
      "",
      "- [x] Entiendo que esta solicitud no concede la licencia hasta que el owner responda.",
      "- [x] Acepto que el hilo de la solicitud sea público.",
      "",
      "---",
      "Enviada desde Filmix. Licencia base: " + licenseName(asset.license) + "."
    ].join("\n");
  }

  function clean(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function cleanMultiline(value) {
    return String(value || "").replace(/\r\n/g, "\n").trim();
  }

  /* — Envío de solicitudes — */

  function repoConfigured() {
    var repo = String(CONFIG.repo || "").trim();
    return /^[\w.-]+\/[\w.-]+$/.test(repo) && !/^TU-USUARIO\//i.test(repo);
  }

  function branchName() {
    return String(CONFIG.branch || "main");
  }

  function githubUrl(path) {
    return "https://github.com/" + String(CONFIG.repo || "").replace(/\/+$/, "") + path;
  }

  function issueUrl(title, body, labels) {
    var params = new URLSearchParams();
    params.set("title", title);
    params.set("body", body);
    if (labels && labels.length) params.set("labels", labels.join(","));
    return githubUrl("/issues/new") + "?" + params.toString();
  }

  function dispatchRequest(options) {
    var status = options.status;
    if (!repoConfigured()) {
      showFallback(options.title, options.body);
      setStatus(status, "Solicitud preparada. Cópiala y envíala al owner.");
      return false;
    }

    var url = issueUrl(options.title, options.body, options.labels);
    var opened = null;
    try {
      opened = window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      opened = null;
    }

    if (!opened) {
      showFallback(options.title, options.body);
      setStatus(status, "El navegador bloqueó la pestaña. Copia la solicitud desde la ventana.", true);
      return false;
    }

    setStatus(status, options.success || "Solicitud abierta en GitHub.");
    return true;
  }

  function setStatus(node, message, isError) {
    if (!node) return;
    node.textContent = message || "";
    node.classList.toggle("is-error", Boolean(isError));
  }

  function showFallback(title, body) {
    var dialog = $("#fallback-dialog");
    var text = $("#fallback-text");
    if (!dialog || !text) return;

    var fullText = "Título: " + title + "\n\n" + body;
    $("#fallback-title").textContent = repoConfigured() ? "Copia la solicitud" : "Solicitud preparada";
    $("#fallback-lede").textContent = repoConfigured()
      ? "No se pudo abrir GitHub automáticamente. Copia este texto y pégalo en un issue nuevo."
      : "El repositorio aún no está conectado en assets/site.config.js. Copia este texto y envíalo al owner por el canal que prefieras.";

    text.value = fullText;
    $("#fallback-status").textContent = "";

    var mail = $("#fallback-mail");
    if (mail) {
      if (CONFIG.contactEmail) {
        mail.href = "mailto:" + CONFIG.contactEmail +
          "?subject=" + encodeURIComponent(title) +
          "&body=" + encodeURIComponent(body);
        mail.hidden = false;
      } else {
        mail.hidden = true;
        mail.removeAttribute("href");
      }
    }

    openDialog(dialog);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (copyError) {
        ok = false;
      }
      document.body.removeChild(area);
      return ok;
    }
  }

  /* — Licencias registradas — */

  function loadGrants() {
    return fetch("data/license-grants.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) {
        state.grants = Array.isArray(data.grants) ? data.grants : [];
      })
      .catch(function () {
        state.grants = [];
      })
      .then(function () {
        renderGrants();
      });
  }

  function renderGrants() {
    var box = $("#grants-list");
    if (!box) return;
    var grants = state.grants.slice().sort(function (a, b) {
      return String(b.issued || "").localeCompare(String(a.issued || ""));
    });

    if (!grants.length) {
      box.replaceChildren(
        h("p", { class: "muted" }, "Todavía no hay licencias registradas. Las solicitudes aprobadas aparecerán aquí.")
      );
      return;
    }

    box.replaceChildren();
    grants.slice(0, 4).forEach(function (grant) {
      var asset = assets.find(function (item) { return item.id === grant.assetId; });
      var holder = grant.public === false ? "Titular privado" : (grant.holder || "Titular");
      box.appendChild(
        h(
          "article",
          { class: "grant" },
          h(
            "div",
            { class: "grant-top" },
            h("span", {}, grant.id || "LIC"),
            h("span", {}, formatDate(grant.issued))
          ),
          h("strong", {}, asset ? asset.title : (grant.assetId || "Asset")),
          h("p", {}, holder + " · " + (SCOPE_LABELS[grant.scope] || grant.scope || "Uso") +
            (grant.project ? " · " + grant.project : ""))
        )
      );
    });
  }

  /* — UI general — */

  var toastTimer = null;

  function toast(message) {
    var node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.hidden = true;
    }, 4200);
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function setupDialogs() {
    $$("[data-close-dialog]").forEach(function (button) {
      button.addEventListener("click", function () {
        closeDialog(button.closest("dialog"));
      });
    });

    $$("dialog").forEach(function (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) closeDialog(dialog);
      });
    });
  }

  function setupForms() {
    var upload = $("#upload-form");
    if (upload) upload.addEventListener("submit", handleUploadSubmit);

    var license = $("#license-form");
    if (license) license.addEventListener("submit", handleLicenseSubmit);

    var copy = $("#fallback-copy");
    if (copy) {
      copy.addEventListener("click", async function () {
        var ok = await copyText($("#fallback-text").value);
        var status = $("#fallback-status");
        setStatus(status, ok ? "Texto copiado." : "No se pudo copiar. Selecciona el texto manualmente.", !ok);
      });
    }

    var search = $("#catalog-search");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        renderCatalog();
      });
    }

    var sort = $("#catalog-sort");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderCatalog();
      });
    }

    var themeButton = $("#theme-toggle");
    if (themeButton) themeButton.addEventListener("click", toggleTheme);

    document.addEventListener("keydown", function (event) {
      var target = event.target;
      var typing = target && (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      );
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        if (search) search.focus();
      }
    });
  }

  /* — Arranque — */

  async function boot() {
    setupDialogs();
    setupForms();
    applyTheme();
    updateClock();
    window.setInterval(updateClock, 30000);

    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    var data = await loadCatalog();
    if (!data) {
      var grid = $("#catalog-grid");
      if (grid) {
        grid.replaceChildren(
          h("div", { class: "empty-state" },
            h("pre", { "aria-hidden": "true" }, "┌──────────────────┐\n│  catálogo offline│\n└──────────────────┘"),
            h("p", {}, "No se pudo cargar el catálogo. Abre el sitio con un servidor local: python -m http.server 8080")
          )
        );
      }
      return;
    }

    setupCatalog(data);
    await loadGrants();
    renderCatalog();
  }

  boot();
})();
