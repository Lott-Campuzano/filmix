/* Filmix — tienda abierta de recursos
   Catálogo, filtros, kit local, fichas con crédito y solicitudes.
   Sin frameworks, sin dependencias, sin tracking. */

(function () {
  "use strict";

  var CONFIG = window.FILMIX_CONFIG || {};
  var DATA = window.FILMIX_CATALOG || null;
  var THEME_KEY = "filmix-theme";
  var KIT_KEY = "filmix-kit-v1";
  var THEME_ORDER = ["auto", "day", "night"];
  var THEME_LABELS = { auto: "Auto", day: "Día", night: "Noche" };
  var THEME_ICONS = { auto: "[◐]", day: "[☀]", night: "[☾]" };

  var LICENSE_NAMES = {
    "CC0-1.0": "CC0 1.0",
    "CC-BY-4.0": "CC BY 4.0",
    "CC-BY-SA-4.0": "CC BY-SA 4.0",
    "MIT": "MIT",
    "ISC": "ISC",
    "Apache-2.0": "Apache 2.0",
    "OFL-1.1": "OFL 1.1",
    "ITF-FFL": "ITF Free Font License",
    "MIXKIT": "Mixkit License",
    "COVERR": "Coverr License",
    "PIXABAY": "Pixabay Content License",
    "CYMATICS": "Cymatics Free License",
    "IWLTBAP": "IWLTBAP Free License",
    "PEXELS": "Pexels License",
    "UNSPLASH": "Unsplash License",
    "CUSTOM": "Licencia a medida"
  };

  var LICENSE_SHORT = {
    "CC0-1.0": "CC0",
    "CC-BY-4.0": "CC BY",
    "CC-BY-SA-4.0": "CC BY-SA",
    "MIT": "MIT",
    "ISC": "ISC",
    "Apache-2.0": "Apache",
    "OFL-1.1": "OFL",
    "ITF-FFL": "ITF FFL",
    "MIXKIT": "MIXKIT",
    "COVERR": "COVERR",
    "PIXABAY": "PIXABAY",
    "CYMATICS": "CYMATICS",
    "IWLTBAP": "IWLTBAP",
    "PEXELS": "PEXELS",
    "UNSPLASH": "UNSPLASH",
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
  var SPOTLIGHT_IDS = ["openmax-opengrain", "font-fraunces", "openmax-opendrummer", "video-mixkit-transitions"];
  var FALLBACK_PALETTE = ["#0b0b0c", "#f4f1e9", "#c8ff3d"];
  var ICON_GLYPHS = ["◆", "●", "▲", "■", "✦", "◐"];

  var state = {
    category: "all",
    query: "",
    sort: "recent",
    license: "all",
    grants: [],
    kit: readKit()
  };

  var categories = [];
  var categoryMap = {};
  var assets = [];
  var assetMap = {};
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
      } else if (key === "text") {
        node.textContent = value;
      } else if (key === "dataset") {
        Object.keys(value).forEach(function (dataKey) {
          node.dataset[dataKey] = value[dataKey];
        });
      } else if (key === "style" && typeof value === "object") {
        Object.keys(value).forEach(function (styleKey) {
          node.style.setProperty(styleKey, value[styleKey]);
        });
      } else if (key.indexOf("on") === 0 && typeof value === "function") {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key in node && key.indexOf("-") < 0 && key !== "list" && key !== "form") {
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

  function clear(node) {
    if (node) node.replaceChildren();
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

  function isLocal(asset) {
    return asset.origin !== "external";
  }

  function paletteOf(asset) {
    var palette = asset.preview && Array.isArray(asset.preview.palette) ? asset.preview.palette : FALLBACK_PALETTE;
    return [
      palette[0] || FALLBACK_PALETTE[0],
      palette[1] || FALLBACK_PALETTE[1],
      palette[2] || FALLBACK_PALETTE[2]
    ];
  }

  function seedFor(value) {
    var seed = 0;
    var text = String(value || "filmix");
    for (var i = 0; i < text.length; i += 1) seed = (seed * 31 + text.charCodeAt(i)) % 100003;
    return seed || 7;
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
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b0b0c" : "#f4f1e9");

    var label = $("#theme-label");
    var icon = $("#theme-icon");
    var button = $("#theme-toggle");
    if (label) label.textContent = THEME_LABELS[themeMode];
    if (icon) icon.textContent = THEME_ICONS[themeMode];
    if (button) {
      var next = THEME_ORDER[(THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length];
      button.setAttribute("aria-label", "Tema " + THEME_LABELS[themeMode] + ". Cambiar a " + THEME_LABELS[next] + ".");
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

  /* — Previews generadas (CSS, sin imágenes externas) — */

  function buildPreview(asset, large) {
    var preview = asset.preview || {};
    var kind = preview.kind || "type";
    var palette = paletteOf(asset);
    var node = h("div", {
      class: "pv pv-" + kind,
      "aria-hidden": "true",
      style: {
        "--p1": palette[0],
        "--p2": palette[1],
        "--p3": palette[2]
      }
    });

    if (kind === "type") {
      node.appendChild(h("span", { class: "pv-type" }, preview.label || initials(asset.title)));
    } else if (kind === "wave") {
      var seed = seedFor(asset.id);
      for (var i = 0; i < 18; i += 1) {
        var height = 18 + ((seed * (i + 3) * 13) % 78);
        node.appendChild(h("span", { style: { height: height + "%" } }));
      }
    } else if (kind === "swatch") {
      node.appendChild(h("span", {}));
      node.appendChild(h("span", {}));
      node.appendChild(h("span", {}));
    } else if (kind === "grid") {
      for (var g = 0; g < 4; g += 1) node.appendChild(h("span", {}));
    } else if (kind === "frames") {
      node.appendChild(h("span", {}));
      node.appendChild(h("span", {}));
      node.appendChild(h("span", {}));
    } else if (kind === "mesh") {
      node.appendChild(h("div", { class: "pv-mesh" }));
    } else if (kind === "icons") {
      ICON_GLYPHS.forEach(function (glyph) {
        node.appendChild(h("span", {}, glyph));
      });
    } else if (kind === "code") {
      for (var c = 0; c < 5; c += 1) node.appendChild(h("span", {}));
    } else {
      node.appendChild(h("span", { class: "pv-type" }, preview.label || initials(asset.title)));
    }

    if (large) node.setAttribute("data-large", "true");
    return node;
  }

  function initials(value) {
    var clean = String(value || "FX").trim();
    var parts = clean.split(/\s+/).slice(0, 2);
    return parts.map(function (part) { return part.charAt(0).toUpperCase(); }).join("") || "FX";
  }

  function previewStyle(asset) {
    var palette = paletteOf(asset);
    return { "--p1": palette[0], "--p2": palette[1], "--p3": palette[2] };
  }

  /* — Catálogo — */

  function setupCatalog(data) {
    categories = Array.isArray(data.categories) ? data.categories : [];
    assets = Array.isArray(data.assets) ? data.assets : [];
    categoryMap = {};
    assetMap = {};
    categories.forEach(function (category) {
      categoryMap[category.id] = category;
    });
    assets.forEach(function (asset) {
      assetMap[asset.id] = asset;
    });

    state.kit = state.kit.filter(function (id) { return Boolean(assetMap[id]); });
    saveKit();

    var select = $("#request-category");
    if (select) {
      select.replaceChildren();
      categories.forEach(function (category) {
        select.appendChild(h("option", { value: category.id }, category.name));
      });
    }

    renderChips();
    renderLicenseFilter();
    renderSpotlight();
    renderStats();
    renderSources();
    syncKit();
  }

  function renderChips() {
    var row = $("#category-chips");
    if (!row) return;
    var counts = {};
    assets.forEach(function (asset) {
      counts[asset.category] = (counts[asset.category] || 0) + 1;
    });

    var chips = [chip("all", "Todos", assets.length)].concat(categories.map(function (category) {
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

  function renderLicenseFilter() {
    var select = $("#license-filter");
    if (!select) return;
    var seen = {};
    assets.forEach(function (asset) {
      if (asset.license) seen[asset.license] = true;
    });
    var ids = Object.keys(seen).sort(function (a, b) {
      return licenseName(a).localeCompare(licenseName(b), "es");
    });
    select.replaceChildren(h("option", { value: "all" }, "Todas"));
    ids.forEach(function (id) {
      select.appendChild(h("option", { value: id }, licenseName(id)));
    });
    select.value = state.license;
  }

  function filteredAssets() {
    var query = normalize(state.query).trim();
    var tokens = query ? query.split(/\s+/) : [];

    var list = assets.filter(function (asset) {
      if (state.category !== "all" && asset.category !== state.category) return false;
      if (state.license !== "all" && asset.license !== state.license) return false;
      if (!tokens.length) return true;
      var category = categoryFor(asset.category);
      var source = asset.source || {};
      var haystack = normalize([
        asset.title,
        asset.summary,
        asset.description,
        asset.author,
        source.site,
        source.editor,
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
    var fragment = document.createDocumentFragment();
    list.forEach(function (asset) {
      fragment.appendChild(buildCard(asset));
    });
    grid.replaceChildren(fragment);

    var empty = $("#catalog-empty");
    if (empty) empty.hidden = list.length > 0;

    var categoryLabel = state.category === "all" ? "todas las categorías" : categoryFor(state.category).name;
    var meta = $("#catalog-meta");
    if (meta) {
      meta.textContent =
        pad2(list.length) + " de " + pad2(assets.length) + " recursos · " +
        categoryLabel +
        (state.license === "all" ? "" : " · " + licenseName(state.license)) +
        " · orden: " +
        (state.sort === "recent" ? "recientes" : state.sort === "title" ? "título" : "categoría");
    }

    syncKitButtons();
  }

  function buildCard(asset) {
    var category = categoryFor(asset.category);
    var palette = paletteOf(asset);

    var preview = h(
      "div",
      { class: "p-preview", style: previewStyle(asset) },
      buildPreview(asset, false),
      h(
        "div",
        { class: "p-badges" },
        h("span", { class: "p-badge" }, category.name),
        h("span", { class: "p-badge p-badge-license" }, licenseShort(asset.license))
      )
    );

    var body = h(
      "div",
      { class: "p-body" },
      h("h3", { class: "p-title" }, asset.title),
      h("p", { class: "p-summary" }, asset.summary || ""),
      h(
        "p",
        { class: "p-source" },
        h("span", {}, isLocal(asset) ? "Original" : "Fuente"),
        h("strong", {}, isLocal(asset) ? "Filmix" : (asset.source && asset.source.site) || "Externo"),
        h("span", {}, "·"),
        h("span", {}, asset.author || (asset.source && asset.source.editor) || "—")
      ),
      h(
        "div",
        { class: "p-actions" },
        h(
          "button",
          {
            type: "button",
            class: "btn btn-small",
            "aria-label": "Ver ficha de " + asset.title,
            onclick: function () { openAsset(asset); }
          },
          "Ver ficha",
          h("span", { "aria-hidden": "true" }, "→")
        ),
        h(
          "button",
          {
            type: "button",
            class: "btn-icon kit-toggle",
            "data-kit-id": asset.id,
            "aria-pressed": isInKit(asset.id) ? "true" : "false",
            "aria-label": isInKit(asset.id) ? "Quitar " + asset.title + " de mi kit" : "Añadir " + asset.title + " a mi kit",
            title: "Añadir a mi kit",
            onclick: function () { toggleKit(asset.id); }
          },
          isInKit(asset.id) ? "✓" : "+"
        )
      )
    );

    return h("article", { class: "p-card", dataset: { category: asset.category }, style: { "--p1": palette[0], "--p2": palette[1], "--p3": palette[2] } }, preview, body);
  }

  /* — Destacado y fuentes — */

  function renderSpotlight() {
    var box = $("#spotlight-body");
    if (!box) return;
    var asset = null;
    for (var i = 0; i < SPOTLIGHT_IDS.length; i += 1) {
      if (assetMap[SPOTLIGHT_IDS[i]]) {
        asset = assetMap[SPOTLIGHT_IDS[i]];
        break;
      }
    }
    asset = asset || assets[0];
    if (!asset) return;

    box.replaceChildren(
      h(
        "div",
        { class: "detail-preview", style: previewStyle(asset) },
        buildPreview(asset, true)
      ),
      h("h3", {}, asset.title),
      h("p", {}, asset.summary || ""),
      h(
        "div",
        { class: "spot-meta" },
        h("span", {}, categoryFor(asset.category).name),
        h("span", {}, "·"),
        h("span", {}, licenseShort(asset.license)),
        h("span", {}, "·"),
        h("span", {}, asset.author || (asset.source && asset.source.site) || "Filmix")
      ),
      h(
        "div",
        { class: "spotlight-actions" },
        h("button", { type: "button", class: "btn btn-small btn-primary", onclick: function () { openAsset(asset); } }, "Ver ficha"),
        h("button", {
          type: "button",
          class: "btn btn-small kit-toggle",
          "data-kit-id": asset.id,
          "aria-pressed": isInKit(asset.id) ? "true" : "false",
          onclick: function () { toggleKit(asset.id); }
        }, isInKit(asset.id) ? "En mi kit ✓" : "Añadir al kit")
      )
    );
  }

  function renderStats() {
    var statList = $$("#hero-stats dd");
    if (!statList.length) return;
    var sites = {};
    var local = false;
    assets.forEach(function (asset) {
      if (isLocal(asset)) local = true;
      else if (asset.source && asset.source.site) sites[asset.source.site] = true;
    });
    var sourceCount = Object.keys(sites).length + (local ? 1 : 0);
    statList[0].textContent = String(assets.length);
    statList[1].textContent = String(sourceCount);
    statList[2].textContent = "0 €";
  }

  function renderSources() {
    var track = $("#source-ticker");
    if (!track) return;
    var names = [];
    assets.forEach(function (asset) {
      if (asset.source && asset.source.site && names.indexOf(asset.source.site) < 0) {
        names.push(asset.source.site);
      }
    });
    if (assets.some(isLocal)) names.unshift("Filmix original");
    if (!names.length) return;

    track.replaceChildren();
    [0, 1].forEach(function (pass) {
      names.forEach(function (name) {
        var span = h("span", {}, name);
        if (pass === 1) span.setAttribute("aria-hidden", "true");
        track.appendChild(span);
      });
    });
  }

  /* — Kit — */

  function readKit() {
    try {
      var raw = localStorage.getItem(KIT_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(function (id) { return typeof id === "string"; }) : [];
    } catch (error) {
      return [];
    }
  }

  function saveKit() {
    try {
      localStorage.setItem(KIT_KEY, JSON.stringify(state.kit));
    } catch (error) {
      /* sin almacenamiento: el kit vive solo en esta sesión */
    }
    syncKit();
  }

  function isInKit(id) {
    return state.kit.indexOf(id) >= 0;
  }

  function toggleKit(id) {
    var asset = assetMap[id];
    if (!asset) return;
    if (isInKit(id)) {
      state.kit = state.kit.filter(function (item) { return item !== id; });
      toast(asset.title + " fuera de tu kit.");
    } else {
      state.kit.push(id);
      toast(asset.title + " añadido a tu kit.");
    }
    saveKit();
    if ($("#kit-dialog") && $("#kit-dialog").open) renderKit();
    if ($("#asset-dialog") && $("#asset-dialog").open) {
      var detail = $("#asset-detail");
      if (detail && detail.dataset.assetId === id) openAsset(asset);
    }
  }

  function syncKit() {
    var count = state.kit.length;
    var countNode = $("#kit-count");
    if (countNode) countNode.textContent = String(count);
    var total = $("#kit-total");
    if (total) total.textContent = String(count);
    syncKitButtons();
  }

  function syncKitButtons() {
    $$(".kit-toggle").forEach(function (button) {
      var id = button.dataset.kitId;
      if (!id) return;
      var inside = isInKit(id);
      if (button.classList.contains("btn-icon")) {
        button.textContent = inside ? "✓" : "+";
      } else {
        button.textContent = inside ? "En mi kit ✓" : "Añadir al kit";
      }
      button.setAttribute("aria-pressed", inside ? "true" : "false");
      var asset = assetMap[id];
      if (asset) {
        button.setAttribute("aria-label", (inside ? "Quitar " : "Añadir ") + asset.title + (inside ? " de mi kit" : " a mi kit"));
      }
    });
  }

  function renderKit() {
    var list = $("#kit-list");
    var empty = $("#kit-empty");
    if (!list) return;
    var items = state.kit.map(function (id) { return assetMap[id]; }).filter(Boolean);
    list.replaceChildren();

    if (empty) empty.hidden = items.length > 0;

    items.forEach(function (asset) {
      var palette = paletteOf(asset);
      list.appendChild(
        h(
          "div",
          { class: "kit-item" },
          h(
            "div",
            { class: "kit-thumb", style: { "--p1": palette[0], "--p2": palette[1], "--p3": palette[2] } },
            categoryFor(asset.category).glyph || "?"
          ),
          h(
            "div",
            { class: "kit-item-body" },
            h("strong", {}, asset.title),
            h("span", {}, (isLocal(asset) ? "Original Filmix" : (asset.source && asset.source.site) || "Externo") + " · " + licenseShort(asset.license))
          ),
          h(
            "button",
            {
              type: "button",
              class: "btn-icon",
              "aria-label": "Quitar " + asset.title + " del kit",
              onclick: function () { toggleKit(asset.id); }
            },
            "×"
          )
        )
      );
    });

    syncKit();
  }

  function kitCreditsText() {
    var lines = state.kit.map(function (id) {
      var asset = assetMap[id];
      if (!asset) return null;
      var source = asset.source || {};
      var place = isLocal(asset) ? "Filmix" : [source.site, source.editor].filter(Boolean).join(" · ");
      var url = isLocal(asset)
        ? new URL((asset.files && asset.files[0] && asset.files[0].path) || "index.html", window.location.href).href
        : source.url || "";
      return "«" + asset.title + "» — " + (asset.author || source.editor || "Filmix") +
        ". " + place + ". Licencia: " + licenseName(asset.license) + "." +
        (url ? " " + url : "");
    }).filter(Boolean);
    return lines.length ? lines.join("\n") : "Tu kit está vacío.";
  }

  /* — Ficha de recurso — */

  function openAsset(asset) {
    var dialog = $("#asset-dialog");
    var detail = $("#asset-detail");
    if (!dialog || !detail) return;

    var category = categoryFor(asset.category);
    var files = asset.files || [];
    var links = asset.links || [];
    var source = asset.source || {};
    var local = isLocal(asset);
    var grants = state.grants.filter(function (grant) { return grant.assetId === asset.id; });

    detail.replaceChildren();
    detail.dataset.assetId = asset.id;

    detail.appendChild(
      h(
        "div",
        { class: "detail-head" },
        h("span", { class: "accent-text" }, category.name),
        h("span", { class: "license-badge" }, licenseName(asset.license)),
        h("span", {}, local ? "Original Filmix" : "Recurso externo"),
        grants.length ? h("span", {}, grants.length + " licencia" + (grants.length === 1 ? "" : "s") + " registrada" + (grants.length === 1 ? "" : "s")) : null
      )
    );
    detail.appendChild(h("h2", { id: "asset-dialog-title" }, asset.title));
    detail.appendChild(
      h("div", { class: "detail-preview", style: previewStyle(asset) }, buildPreview(asset, true))
    );
    detail.appendChild(h("p", { class: "detail-desc" }, asset.description || asset.summary || ""));

    detail.appendChild(
      h(
        "dl",
        { class: "asset-meta" },
        metaItem("Editor", asset.author || (source.site || "Filmix")),
        metaItem("Versión", asset.version ? "v" + asset.version : "—"),
        metaItem("Actualizado", formatDate(asset.updated)),
        metaItem("Formatos", (asset.formats || []).join(" · ") || "—")
      )
    );

    if (!local) {
      detail.appendChild(
        h(
          "div",
          { class: "source-box" },
          h("h3", {}, "Origen y agradecimiento"),
          h(
            "dl",
            {},
            h("dt", {}, "Sitio"),
            h("dd", {}, h("a", { href: source.url, target: "_blank", rel: "noopener noreferrer" }, source.site + " ↗")),
            h("dt", {}, "Editor"),
            h("dd", {}, source.editor || asset.author || "—"),
            h("dt", {}, "Crédito"),
            h("dd", {}, asset.author || source.editor || "—")
          ),
          h("p", { class: "source-thanks" }, source.thanks || "Gracias a su autor por liberarlo.")
        )
      );
    }

    if (asset.licenseNote) {
      detail.appendChild(h("p", { class: "asset-license-note" }, asset.licenseNote));
    }

    if (files.length) {
      var fileList = h("ul", { class: "file-list", "aria-label": "Archivos del recurso" });
      files.forEach(function (file) {
        fileList.appendChild(
          h(
            "li",
            {},
            h("span", {}, file.label || file.path),
            h("a", { href: file.path, download: "", rel: "noopener" }, "Descargar ↓")
          )
        );
      });
      detail.appendChild(fileList);
    }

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

    var actions = h("div", { class: "modal-actions" });

    if (!local && source.url) {
      actions.appendChild(
        h("a", { class: "btn btn-primary", href: source.url, target: "_blank", rel: "noopener noreferrer" }, "Abrir en " + source.site + " ↗")
      );
    }

    actions.appendChild(
      h(
        "button",
        {
          type: "button",
          class: "btn kit-toggle",
          "data-kit-id": asset.id,
          "aria-pressed": isInKit(asset.id) ? "true" : "false",
          onclick: function () { toggleKit(asset.id); }
        },
        isInKit(asset.id) ? "En mi kit ✓" : "Añadir al kit"
      )
    );

    if (local) {
      actions.appendChild(
        h(
          "button",
          { type: "button", class: "btn", onclick: function () { dialog.close(); openLicense(asset); } },
          "Solicitar licencia ↗"
        )
      );
    }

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
          "Ver en GitHub ↗"
        )
      );
    }

    actions.appendChild(h("button", { type: "button", class: "btn", "data-close-dialog": "" }, "Cerrar"));
    detail.appendChild(actions);

    openDialog(dialog);
    syncKitButtons();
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
    var status = $("#license-status");
    if (status) {
      status.textContent = "";
      status.classList.remove("is-error");
    }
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

    var asset = assetMap[$("#license-asset-id").value];
    if (!asset) {
      setStatus(status, "No se encontró el recurso. Cierra y vuelve a abrir la ficha.", true);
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
        var dialog = form.closest("dialog");
        if (dialog && dialog.open) dialog.close();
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
      "**Recurso:** " + asset.title + " (`" + asset.id + "`)",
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
      opened = window.open(url, "_blank");
      if (opened) opened.opener = null;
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
    $("#fallback-title").textContent = repoConfigured() ? "COPIA LA SOLICITUD." : "SOLICITUD PREPARADA.";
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
      var asset = assetMap[grant.assetId];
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
          h("strong", {}, asset ? asset.title : (grant.assetId || "Recurso")),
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
    document.addEventListener("click", function (event) {
      var closer = event.target.closest("[data-close-dialog]");
      if (closer) {
        closeDialog(closer.closest("dialog"));
      }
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
        setStatus($("#fallback-status"), ok ? "Texto copiado." : "No se pudo copiar. Selecciona el texto manualmente.", !ok);
      });
    }

    var search = $("#shop-search");
    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value;
        renderCatalog();
      });
    }

    var licenseFilter = $("#license-filter");
    if (licenseFilter) {
      licenseFilter.addEventListener("change", function () {
        state.license = licenseFilter.value;
        renderCatalog();
      });
    }

    var sort = $("#sort-select");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        renderCatalog();
      });
    }

    var themeButton = $("#theme-toggle");
    if (themeButton) themeButton.addEventListener("click", toggleTheme);

    var kitOpen = $("#kit-open");
    if (kitOpen) {
      kitOpen.addEventListener("click", function () {
        renderKit();
        openDialog($("#kit-dialog"));
      });
    }

    var kitCopy = $("#kit-copy");
    if (kitCopy) {
      kitCopy.addEventListener("click", async function () {
        var ok = await copyText(kitCreditsText());
        setStatus($("#kit-status"), ok ? "Créditos copiados al portapapeles." : "No se pudo copiar. Selecciona el texto manualmente.", !ok);
      });
    }

    var kitClear = $("#kit-clear");
    if (kitClear) {
      kitClear.addEventListener("click", function () {
        state.kit = [];
        saveKit();
        renderKit();
        toast("Kit vacío.");
      });
    }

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
            h("p", {}, "No se pudo cargar el catálogo. Abre el sitio con un servidor local: python -m http.server 8080"))
        );
      }
      return;
    }

    setupCatalog(data);
    renderCatalog();
    await loadGrants();
    renderCatalog();
    syncKit();
  }

  function loadCatalog() {
    if (DATA && Array.isArray(DATA.assets)) return Promise.resolve(DATA);
    return fetch("assets/catalog.json", { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .catch(function () {
        return null;
      });
  }

  boot();
})();
