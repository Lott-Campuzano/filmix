/* FLMX — comportamiento del sitio.
   Tema, kit local, filtros del catálogo, fichas, solicitudes y copiado.
   Sin dependencias, sin tracking. */

(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;

  function normalizeBase(value) {
    var path = String(value || "/").replace(/\/+/g, "/");
    if (path.charAt(0) !== "/") path = "/" + path;
    if (path.charAt(path.length - 1) !== "/") path += "/";
    return path;
  }

  var BASE = normalizeBase(body.getAttribute("data-base") || "/");
  var CONFIG = {
    repo: body.getAttribute("data-repo") || "",
    branch: body.getAttribute("data-branch") || "main",
    contact: body.getAttribute("data-contact") || "",
    api: body.getAttribute("data-api") || "",
    uploads: body.getAttribute("data-uploads") !== "false",
    licenses: body.getAttribute("data-licenses") !== "false",
  };

  var THEME_KEY = "flmx-theme";
  var KIT_KEY = "flmx-kit-v1";
  var THEME_ORDER = ["auto", "day", "night"];
  var THEME_LABELS = { auto: "Auto", day: "Día", night: "Noche" };
  var THEME_ICONS = { auto: "◐", day: "○", night: "●" };
  var KIT_DATA = null;
  var kit = readKit();

  /* — Utilidades — */

  function route(path) {
    return BASE + String(path || "").replace(/^\/+/, "");
  }

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function clean(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function cleanMultiline(value) {
    return String(value || "").replace(/\r\n/g, "\n").trim();
  }

  function readKit() {
    try {
      var value = JSON.parse(localStorage.getItem(KIT_KEY) || "[]");
      return Array.isArray(value) ? value.filter(function (id) {
        return typeof id === "string";
      }) : [];
    } catch (error) {
      return [];
    }
  }

  function saveKit() {
    try {
      localStorage.setItem(KIT_KEY, JSON.stringify(kit));
    } catch (error) {
      /* almacenamiento lleno o bloqueado */
    }
  }

  function toast(message) {
    var node = document.createElement("div");
    node.className = "toast";
    node.setAttribute("role", "status");
    node.textContent = message;
    document.body.appendChild(node);
    window.setTimeout(function () {
      node.remove();
    }, 3400);
  }

  function copyText(value, status) {
    var done = function (ok) {
      if (status) {
        status.textContent = ok ? "Copiado al portapapeles." : "No se pudo copiar. Selecciona el texto manualmente.";
        status.classList.toggle("is-error", !ok);
      }
      if (ok) toast("Copiado al portapapeles.");
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(value).then(
        function () {
          done(true);
        },
        function () {
          done(fallbackCopy(value));
        },
      );
      return;
    }
    done(fallbackCopy(value));
  }

  function fallbackCopy(value) {
    var area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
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

  function applyTheme(mode) {
    var hour = new Date().getHours();
    var theme =
      mode === "auto" ? (hour >= 7 && hour < 19 ? "light" : "dark") : mode === "day" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-theme-mode", mode);
    root.style.colorScheme = theme;
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#111110" : "#f5f2ea");
    var icon = $("#theme-icon");
    var label = $("#theme-label");
    var button = $("#theme-toggle");
    if (icon) icon.textContent = THEME_ICONS[mode];
    if (label) label.textContent = THEME_LABELS[mode];
    if (button) button.setAttribute("aria-label", "Tema: " + THEME_LABELS[mode] + ". Cambiar tema.");
  }

  function initTheme() {
    var mode = readThemeMode();
    applyTheme(mode);
    var button = $("#theme-toggle");
    if (!button) return;
    button.addEventListener("click", function () {
      var current = root.getAttribute("data-theme-mode") || "auto";
      var next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (error) {
        /* sin persistencia */
      }
      applyTheme(next);
    });
  }

  /* — Menú móvil — */

  function initMenu() {
    var button = $("[data-menu-toggle]");
    var nav = $("#mobile-nav");
    if (!button || !nav) return;
    function setOpen(open) {
      button.setAttribute("aria-expanded", String(open));
      nav.hidden = !open;
      nav.classList.toggle("hidden", !open);
    }
    var kitMobile = $("#kit-open-mobile");
    if (kitMobile) {
      kitMobile.addEventListener("click", function () {
        setOpen(false);
      });
    }
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (button.getAttribute("aria-expanded") !== "true") return;
      setOpen(false);
      button.focus();
    });
  }

  /* — Diálogos — */

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function initDialogs() {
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
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      var open = $$("dialog[open]").pop();
      if (open) closeDialog(open);
    });
  }

  /* — Kit — */

  function kitHas(id) {
    return kit.indexOf(id) >= 0;
  }

  function toggleKit(id) {
    if (!id) return;
    var index = kit.indexOf(id);
    if (index >= 0) kit.splice(index, 1);
    else kit.push(id);
    saveKit();
    syncKit();
    toast(index >= 0 ? "Quitado de tu kit." : "Añadido a tu kit.");
  }

  function syncKit() {
    $$("[data-kit]").forEach(function (button) {
      var active = kitHas(button.getAttribute("data-kit"));
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("is-active", active);
      var icon = button.querySelector("[data-kit-icon]");
      var label = button.querySelector("[data-kit-label]");
      if (icon) icon.textContent = active ? "✓" : "+";
      else button.textContent = active ? "✓" : "+";
      if (label) label.textContent = active ? "En tu kit" : "Añadir a mi kit";
      var title = button.getAttribute("data-title") || "este recurso";
      button.setAttribute("aria-label", (active ? "Quitar " : "Añadir ") + title + (active ? " de tu kit" : " a tu kit"));
    });
    $$("#kit-count, #kit-count-mobile").forEach(function (node) {
      node.textContent = String(kit.length);
    });
  }

  function loadKitData() {
    if (KIT_DATA) return Promise.resolve(KIT_DATA);
    return fetch(route("catalogo.json"))
      .then(function (response) {
        if (!response.ok) throw new Error("catalog");
        return response.json();
      })
      .then(function (data) {
        KIT_DATA = data;
        return data;
      })
      .catch(function () {
        return { assets: [] };
      });
  }

  function creditFor(asset) {
    var author = asset.author || (asset.source && asset.source.editor) || "Autor original";
    var site = (asset.source && asset.source.site) || "FLMX";
    var license = asset.licenseName || asset.license || "Licencia original";
    var url = "";
    if (asset.origin === "external" && asset.source && asset.source.url) {
      url = asset.source.url;
    } else if (asset.files && asset.files.length) {
      url = window.location.origin + route(String(asset.files[0].path).replace(/^\/+/, ""));
    }
    return (
      "«" + asset.title + "» — " + author + ". " + site + ". Licencia: " + license + "." + (url ? " " + url : "")
    );
  }

  function renderKit(data) {
    var list = $("#kit-list");
    var empty = $("#kit-empty");
    if (!list) return;
    list.replaceChildren();

    var byId = {};
    (data.assets || []).forEach(function (asset) {
      byId[asset.id] = asset;
    });

    var items = kit
      .map(function (id) {
        return byId[id];
      })
      .filter(Boolean);

    if (!items.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;

    items.forEach(function (asset) {
      var row = document.createElement("div");
      row.className = "kit-item";

      var thumb = document.createElement("span");
      thumb.className = "kit-thumb";
      thumb.textContent = (asset.title || "?").charAt(0).toUpperCase();
      thumb.setAttribute("aria-hidden", "true");

      var bodyNode = document.createElement("div");
      bodyNode.className = "kit-item-body";
      var strong = document.createElement("strong");
      strong.textContent = asset.title;
      var meta = document.createElement("span");
      meta.textContent = asset.categoryName + " · " + asset.licenseShort;
      bodyNode.appendChild(strong);
      bodyNode.appendChild(meta);

      var link = document.createElement("a");
      link.className = "btn btn-small";
      link.href = route("recurso/" + asset.id + "/");
      link.textContent = "Abrir";

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn btn-small";
      remove.textContent = "Quitar";
      remove.addEventListener("click", function () {
        toggleKit(asset.id);
        renderKit(data);
      });

      row.appendChild(thumb);
      row.appendChild(bodyNode);
      row.appendChild(link);
      row.appendChild(remove);
      list.appendChild(row);
    });
  }

  function initKit() {
    syncKit();

    $$("[data-kit]").forEach(function (button) {
      button.addEventListener("click", function () {
        toggleKit(button.getAttribute("data-kit"));
      });
    });

    var openers = ["#kit-open", "#kit-open-mobile"].map(function (selector) {
      return $(selector);
    });

    openers.forEach(function (opener) {
      if (!opener) return;
      opener.addEventListener("click", function () {
        var dialog = $("#kit-dialog");
        if (!dialog) return;
        loadKitData().then(function (data) {
          renderKit(data);
          openDialog(dialog);
        });
      });
    });

    var copy = $("#kit-copy");
    if (copy) {
      copy.addEventListener("click", function () {
        var status = $("#kit-status");
        loadKitData().then(function (data) {
          var byId = {};
          (data.assets || []).forEach(function (asset) {
            byId[asset.id] = asset;
          });
          var lines = kit
            .map(function (id) {
              return byId[id];
            })
            .filter(Boolean)
            .map(creditFor);
          if (!lines.length) {
            if (status) status.textContent = "Añade algún recurso antes de copiar.";
            return;
          }
          copyText(lines.join("\n"), status);
        });
      });
    }

    var clear = $("#kit-clear");
    if (clear) {
      clear.addEventListener("click", function () {
        kit = [];
        saveKit();
        syncKit();
        loadKitData().then(renderKit);
        var status = $("#kit-status");
        if (status) status.textContent = "Kit vacío.";
      });
    }
  }

  /* — Catálogo — */

  function initCatalog() {
    var grid = $("#catalog-grid");
    if (!grid) return;

    var cards = $$("[data-asset-card]", grid);
    var chips = $$("[data-filter-category]");
    var search = $("#catalog-search");
    var license = $("#catalog-license");
    var kind = $("#catalog-kind");
    var legacy = $("#catalog-legacy");
    var sort = $("#catalog-sort");
    var count = $("#catalog-count");
    var empty = $("#catalog-empty");
    var reset = $("#catalog-reset");
    var state = {
      category: "all",
      query: "",
      license: "all",
      kind: "all",
      legacy: false,
      sort: "recent",
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get("c")) state.category = params.get("c");
    if (params.get("q")) state.query = params.get("q");
    if (params.get("lic")) state.license = params.get("lic");
    if (params.get("kind")) state.kind = params.get("kind");
    if (params.get("legacy") === "1") state.legacy = true;
    if (params.get("sort")) state.sort = params.get("sort");

    if (search) search.value = state.query;
    if (license) license.value = state.license;
    if (kind) kind.value = state.kind;
    if (sort) sort.value = state.sort;
    if (legacy) legacy.setAttribute("aria-pressed", String(state.legacy));

    function matches(card) {
      if (state.category !== "all" && card.getAttribute("data-category") !== state.category) return false;
      if (state.license !== "all" && card.getAttribute("data-license") !== state.license) return false;
      if (state.kind !== "all" && card.getAttribute("data-license-kind") !== state.kind) return false;
      if (state.legacy && card.getAttribute("data-legacy") !== "true") return false;
      if (state.query) {
        var haystack = card.getAttribute("data-search") || "";
        var tokens = normalize(state.query).split(" ");
        for (var index = 0; index < tokens.length; index += 1) {
          if (tokens[index] && haystack.indexOf(tokens[index]) < 0) return false;
        }
      }
      return true;
    }

    function sortCards(visible) {
      var sorted = visible.slice().sort(function (a, b) {
        if (state.sort === "title") {
          return (a.getAttribute("data-title") || "").localeCompare(b.getAttribute("data-title") || "", "es", {
            sensitivity: "base",
          });
        }
        if (state.sort === "category") {
          var byCategory = (a.getAttribute("data-category-name") || "").localeCompare(
            b.getAttribute("data-category-name") || "",
            "es",
          );
          if (byCategory !== 0) return byCategory;
          return (a.getAttribute("data-title") || "").localeCompare(b.getAttribute("data-title") || "", "es");
        }
        return (b.getAttribute("data-updated") || "").localeCompare(a.getAttribute("data-updated") || "");
      });
      sorted.forEach(function (card) {
        grid.appendChild(card);
      });
    }

    function apply() {
      var visible = [];
      cards.forEach(function (card) {
        var show = matches(card);
        card.hidden = !show;
        if (show) visible.push(card);
      });
      sortCards(visible);
      if (count) {
        count.textContent = visible.length === 1 ? "1 recurso" : visible.length + " recursos";
      }
      if (empty) empty.hidden = visible.length > 0;
      if (reset)
        reset.hidden = !(
          state.category !== "all" ||
          state.query ||
          state.license !== "all" ||
          state.kind !== "all" ||
          state.legacy
        );

      chips.forEach(function (chip) {
        var active = chip.getAttribute("data-filter-category") === state.category;
        chip.setAttribute("aria-pressed", String(active));
      });
      if (legacy) legacy.setAttribute("aria-pressed", String(state.legacy));

      var next = new URLSearchParams();
      if (state.category !== "all") next.set("c", state.category);
      if (state.query) next.set("q", state.query);
      if (state.license !== "all") next.set("lic", state.license);
      if (state.kind !== "all") next.set("kind", state.kind);
      if (state.legacy) next.set("legacy", "1");
      if (state.sort !== "recent") next.set("sort", state.sort);
      var query = next.toString();
      window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : ""));
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.category = chip.getAttribute("data-filter-category");
        apply();
      });
    });

    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          state.query = search.value;
          apply();
        }, 120);
      });
    }

    if (license) {
      license.addEventListener("change", function () {
        state.license = license.value;
        apply();
      });
    }

    if (kind) {
      kind.addEventListener("change", function () {
        state.kind = kind.value;
        apply();
      });
    }

    if (legacy) {
      legacy.addEventListener("click", function () {
        state.legacy = !state.legacy;
        apply();
      });
    }

    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        apply();
      });
    }

    if (reset) {
      reset.addEventListener("click", function () {
        state = { category: "all", query: "", license: "all", kind: "all", legacy: false, sort: "recent" };
        if (search) search.value = "";
        if (license) license.value = "all";
        if (kind) kind.value = "all";
        if (sort) sort.value = "recent";
        apply();
      });
    }

    var resetEmpty = $("#catalog-reset-empty");
    if (resetEmpty) {
      resetEmpty.addEventListener("click", function () {
        if (reset) reset.click();
      });
    }

    apply();
  }

  /* — Solicitudes — */

  function repoConfigured() {
    return /^[\w.-]+\/[\w.-]+$/.test(CONFIG.repo) && !/^TU-USUARIO\//i.test(CONFIG.repo);
  }

  function issueUrl(title, body, labels) {
    var params = new URLSearchParams();
    params.set("title", title);
    params.set("body", body);
    if (labels && labels.length) params.set("labels", labels.join(","));
    return "https://github.com/" + CONFIG.repo.replace(/\/+$/, "") + "/issues/new?" + params.toString();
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
    var full = "Título: " + title + "\n\n" + body;
    text.value = full;
    var lede = $("#fallback-lede");
    if (lede) {
      lede.textContent = repoConfigured()
        ? "No se pudo abrir GitHub automáticamente. Copia este texto y pégalo en un issue nuevo del repositorio."
        : "Copia este texto y envíalo al owner por el canal que prefieras.";
    }
    var mail = $("#fallback-mail");
    if (mail) {
      if (CONFIG.contact) {
        mail.href = "mailto:" + CONFIG.contact + "?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
        mail.hidden = false;
      } else {
        mail.hidden = true;
        mail.removeAttribute("href");
      }
    }
    var status = $("#fallback-status");
    if (status) status.textContent = "";
    openDialog(dialog);
  }

  function dispatchRequest(options) {
    if (!repoConfigured()) {
      showFallback(options.title, options.body);
      setStatus(options.status, "Solicitud preparada. Cópiala y envíala al owner.");
      return "fallback";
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
      setStatus(options.status, "El navegador bloqueó la pestaña. Copia la solicitud desde la ventana.", true);
      return "fallback";
    }
    setStatus(options.status, options.success || "Solicitud abierta en GitHub.");
    return "github";
  }

  function setBusy(button, busy) {
    if (!button) return;
    if (busy) {
      if (!button.hasAttribute("data-label")) button.setAttribute("data-label", button.textContent);
      button.disabled = true;
      button.textContent = "Enviando…";
    } else {
      button.disabled = false;
      if (button.hasAttribute("data-label")) button.textContent = button.getAttribute("data-label");
    }
  }

  function submitRequest(options) {
    var fields = options.fields || {};
    var payload = {
      kind: options.kind,
      title: options.title,
      body: options.body,
      requester: clean(fields.name || ""),
      contact: clean(fields.contact || ""),
      website: clean(fields.website || ""),
      page: window.location.pathname,
      fields: fields,
    };

    setStatus(options.status, "Enviando solicitud…");
    if (!CONFIG.api) return Promise.resolve(dispatchRequest(options));
    return fetch(CONFIG.api, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            return { status: response.status, data: data };
          });
      })
      .then(function (result) {
        if (result.status >= 200 && result.status < 300 && result.data.ok) {
          setStatus(options.status, options.apiSuccess || "Solicitud recibida. El owner la revisará.");
          return "api";
        }
        if (result.status === 503 || result.status === 404 || result.status >= 500) {
          return dispatchRequest(options);
        }
        setStatus(
          options.status,
          result.data.error || "No se pudo enviar la solicitud. Revisa los datos e inténtalo de nuevo.",
          true
        );
        return false;
      })
      .catch(function () {
        return dispatchRequest(options);
      });
  }

  function requestToast(delivery) {
    if (delivery === "api") return "Solicitud recibida. El owner la revisará.";
    if (delivery === "github") return "Solicitud abierta en GitHub.";
    if (delivery === "fallback") return "Solicitud copiada. Envíala al owner.";
    return "";
  }

  function initUploadForm() {
    var form = $("#upload-form");
    if (!form) return;
    var status = $("#upload-status");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!CONFIG.uploads) {
        setStatus(status, "Las solicitudes de carga están cerradas temporalmente.", true);
        return;
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = Object.fromEntries(new FormData(form).entries());
      var categorySelect = form.querySelector('[name="category"]');
      var licenseSelect = form.querySelector('[name="license"]');
      var category =
        categorySelect && categorySelect.selectedOptions[0]
          ? clean(categorySelect.selectedOptions[0].textContent)
          : clean(data.category);
      var license =
        licenseSelect && licenseSelect.selectedOptions[0]
          ? clean(licenseSelect.selectedOptions[0].textContent)
          : clean(data.license);
      var body = [
        "<!-- flmx:upload-request -->",
        "",
        "## Solicitud de carga",
        "",
        "**Recurso:** " + clean(data.title),
        "**Categoría:** " + category + " (`" + clean(data.category) + "`)",
        "**Formato:** " + (clean(data.format) || "No especificado"),
        "**Licencia propuesta:** " + license,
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
        "Enviada desde FLMX. Solo el owner publica recursos en el catálogo.",
      ].join("\n");

      var button = form.querySelector('button[type="submit"]');
      setBusy(button, true);
      submitRequest({
        kind: "upload",
        title: "[Carga] " + clean(data.title) + " — " + category,
        body: body,
        fields: data,
        labels: ["asset-request", "upload-request"],
        status: status,
        success: "Solicitud abierta en GitHub. El owner la revisará antes de publicar.",
      })
        .then(function (delivery) {
          if (!delivery) return;
          form.reset();
          toast(requestToast(delivery));
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  function initLicenseForm() {
    var form = $("#license-form");
    if (!form) return;
    var status = $("#license-status");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!CONFIG.licenses) {
        setStatus(status, "Las solicitudes de licencia están cerradas temporalmente.", true);
        return;
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = Object.fromEntries(new FormData(form).entries());
      var assetTitle = form.getAttribute("data-asset-title") || clean(data.assetName);
      var assetId = clean(data.assetId);
      var baseLicense = form.getAttribute("data-license-name") || "";
      var scope = clean(data.useLabel) || clean(data.use);
      var body = [
        "<!-- flmx:license-request -->",
        "",
        "## Solicitud de licencia",
        "",
        "**Recurso:** " + assetTitle + " (`" + assetId + "`)",
        "**Licencia base:** " + baseLicense,
        "**Tipo de uso:** " + scope,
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
        "Enviada desde FLMX. Licencia base: " + baseLicense + ".",
      ].join("\n");

      var button = form.querySelector('button[type="submit"]');
      setBusy(button, true);
      submitRequest({
        kind: "license",
        title: "[Licencia] " + assetTitle + " — " + scope,
        body: body,
        fields: data,
        labels: ["license-request"],
        status: status,
        success: "Solicitud abierta en GitHub. Revisa la pestaña nueva.",
      })
        .then(function (delivery) {
          if (!delivery) return;
          window.setTimeout(function () {
            form.reset();
          }, 300);
          toast(requestToast(delivery));
        })
        .finally(function () {
          setBusy(button, false);
        });
    });
  }

  /* — Varios — */

  function initCopyButtons() {
    $$("[data-copy]").forEach(function (button) {
      button.addEventListener("click", function () {
        var selector = button.getAttribute("data-copy");
        var target = selector ? $(selector) : null;
        var value = target ? (target.value || target.textContent) : "";
        copyText(value || "", null);
      });
    });

    $$("[data-copy-credit]").forEach(function (button) {
      button.addEventListener("click", function () {
        copyText(button.getAttribute("data-credit") || "", null);
      });
    });
  }

  function initSmoothAnchors() {
    $$('a[href^="#"]').forEach(function (link) {
      if (link.getAttribute("href") === "#") return;
      link.addEventListener("click", function (event) {
        var target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", link.getAttribute("href"));
      });
    });
  }

  function initCreditPhotos() {
    $$("[data-credit-photo]").forEach(function (img) {
      function fail() {
        img.hidden = true;
        var frame = img.closest(".credit-photo");
        if (frame) frame.classList.add("is-fallback");
      }
      img.addEventListener("error", fail);
      if (img.complete && img.naturalWidth === 0) fail();
    });
  }

  function ready() {
    initTheme();
    initMenu();
    initDialogs();
    initKit();
    initCatalog();
    initUploadForm();
    initLicenseForm();
    initCopyButtons();
    initSmoothAnchors();
    initCreditPhotos();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
