/* Filmix — consola del owner
   Conecta con la API de GitHub usando un token fine-grained.
   Publica assets y emite licencias con commits atómicos.

   Seguridad: el token vive en memoria y, opcionalmente, en sessionStorage
   de esta pestaña. Nunca se escribe en el repositorio. */

(function () {
  "use strict";

  var CONFIG = window.FILMIX_CONFIG || {};
  var API = "https://api.github.com";
  var SESSION_KEY = "filmix-owner-session";
  var THEME_KEY = "filmix-theme";
  var THEME_ORDER = ["auto", "day", "night"];
  var THEME_LABELS = { auto: "Auto", day: "Día", night: "Noche" };
  var THEME_ICONS = { auto: "[◐]", day: "[☀]", night: "[☾]" };
  var MAX_FILE_BYTES = 20 * 1024 * 1024;
  var LICENSE_NOTES = {
    "CC0-1.0": "Recurso original dedicado al dominio público. Úsalo, modifícalo y compártelo sin pedir permiso.",
    "MIT": "Código bajo MIT. Conserva el aviso de licencia al redistribuirlo.",
    "CC-BY-4.0": "Recurso original bajo CC BY 4.0. Se permite el uso con atribución razonable.",
    "CUSTOM": "Licencia a medida. Revisa los términos acordados con el owner antes de usar el recurso."
  };
  var FORMAT_MAP = {
    ".md": "Markdown", ".json": "JSON", ".css": "CSS", ".js": "JavaScript",
    ".mjs": "JavaScript", ".html": "HTML", ".cube": "Cube LUT", ".vital": "Vital preset",
    ".amxd": "AMXD", ".maxpat": "Maxpat", ".txt": "Texto", ".svg": "SVG",
    ".png": "PNG", ".jpg": "JPG", ".jpeg": "JPG", ".webp": "WebP", ".pdf": "PDF", ".zip": "ZIP"
  };
  var PREVIEW_DEFAULTS = {
    fonts: { kind: "type", label: "Aa" },
    video: { kind: "frames" },
    audio: { kind: "wave" },
    color: { kind: "swatch" },
    textures: { kind: "mesh" },
    design: { kind: "code" },
    stock: { kind: "grid" },
    tools: { kind: "code" }
  };
  var PREVIEW_PALETTES = [
    ["#0b0b0c", "#f4f1e9", "#c8ff3d"],
    ["#04131a", "#e9fbff", "#22d3ee"],
    ["#0f0817", "#f3ecff", "#a78bfa"],
    ["#150e04", "#fff6e5", "#fbbf24"],
    ["#06120c", "#eafff2", "#34d399"],
    ["#12070d", "#ffeef5", "#ff4d8d"]
  ];

  var state = {
    repo: "",
    branch: "main",
    token: "",
    catalog: null,
    grants: null,
    issues: [],
    connected: false
  };

  var themeMode = readThemeMode();
  var logLines = [];

  /* — Utilidades DOM — */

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
      if (key === "class") node.className = value;
      else if (key === "dataset") Object.keys(value).forEach(function (k) { node.dataset[k] = value[k]; });
      else if (key.indexOf("on") === 0 && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key === "text") node.textContent = value;
      else if (key in node) {
        try { node[key] = value; } catch (error) { node.setAttribute(key, value === true ? "" : value); }
      } else node.setAttribute(key, value === true ? "" : value);
    });
    for (var i = 2; i < arguments.length; i += 1) addChild(node, arguments[i]);
    return node;
  }

  function addChild(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (item) { addChild(node, item); }); return; }
    node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  function setStatus(node, message, isError) {
    if (!node) return;
    node.textContent = message || "";
    node.classList.toggle("is-error", Boolean(isError));
  }

  function setBusy(button, busy, label) {
    if (!button) return;
    if (busy) {
      if (!button.dataset.original) button.dataset.original = button.innerHTML;
      button.disabled = true;
      button.textContent = label || "…";
    } else {
      button.disabled = false;
      if (button.dataset.original) {
        button.innerHTML = button.dataset.original;
        delete button.dataset.original;
      }
    }
  }

  function log(message, isError) {
    var time = new Date().toLocaleTimeString("es", { hour12: false });
    logLines.unshift("[" + time + "] " + (isError ? "✗ " : "· ") + message);
    if (logLines.length > 80) logLines.length = 80;
    var node = $("#owner-log");
    if (node) node.textContent = logLines.join("\n");
  }

  function pad(value, size) {
    return String(value).padStart(size || 2, "0");
  }

  function today() {
    var now = new Date();
    var local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function slugify(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  function safeFileName(name) {
    var base = String(name).split(/[\\/]/).pop().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    var cleaned = base.replace(/\s+/g, "-").replace(/[^A-Za-z0-9._-]/g, "").replace(/^-+|-+$/g, "");
    if (!cleaned) return "archivo";
    if (cleaned.toLowerCase() === "readme.md") return "README.md";
    return cleaned;
  }

  function formatFor(name) {
    var dot = String(name).lastIndexOf(".");
    var ext = dot >= 0 ? String(name).slice(dot).toLowerCase() : "";
    if (!ext) return "Archivo";
    return FORMAT_MAP[ext] || ext.replace(".", "").toUpperCase();
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(2) + " MB";
  }

  function formatDate(value) {
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value || "");
    try {
      return new Intl.DateTimeFormat("es", { day: "2-digit", month: "short", year: "numeric" }).format(date);
    } catch (error) {
      return String(value || "");
    }
  }

  function categoryMap() {
    var map = {};
    if (state.catalog && Array.isArray(state.catalog.categories)) {
      state.catalog.categories.forEach(function (category) { map[category.id] = category; });
    }
    return map;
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

  function resolvedTheme() {
    if (themeMode === "day") return "light";
    if (themeMode === "night") return "dark";
    var hour = new Date().getHours();
    return hour >= 7 && hour < 19 ? "light" : "dark";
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
    var clock = $("#clock");
    if (clock) {
      try {
        clock.textContent = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
      } catch (error) { clock.textContent = "--:--"; }
    }
  }

  function cycleTheme() {
    themeMode = THEME_ORDER[(THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length];
    try { localStorage.setItem(THEME_KEY, themeMode); } catch (error) { /* noop */ }
    applyTheme();
  }

  /* — API de GitHub — */

  class GhError extends Error {
    constructor(message, status) {
      super(message);
      this.name = "GhError";
      this.status = status;
    }
  }

  function repoPath(suffix) {
    var parts = state.repo.split("/");
    return "/repos/" + encodeURIComponent(parts[0]) + "/" + encodeURIComponent(parts[1]) + (suffix || "");
  }

  function encodePath(pathValue) {
    return String(pathValue).split("/").map(encodeURIComponent).join("/");
  }

  async function gh(pathname, options) {
    var opts = options || {};
    var headers = {
      "Authorization": "Bearer " + state.token,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    };
    if (opts.body) headers["Content-Type"] = "application/json";

    var response = await fetch(API + pathname, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body
    });

    var text = await response.text();
    var payload = null;
    if (text) {
      try { payload = JSON.parse(text); } catch (error) { payload = null; }
    }

    if (!response.ok) {
      var message = payload && payload.message ? payload.message : "HTTP " + response.status;
      throw new GhError(message, response.status);
    }
    return payload;
  }

  function errorMessage(error) {
    if (error instanceof GhError) {
      if (error.status === 401) return "Token inválido o expirado.";
      if (error.status === 403) return "El token no tiene permisos suficientes o se agotó el límite de la API.";
      if (error.status === 404) return "No se encontró el recurso. Revisa repo, rama y permisos.";
      if (error.status === 409) return "La rama cambió mientras publicabas. Actualiza y vuelve a intentar.";
      if (error.status === 422) return "GitHub rechazó la operación: " + error.message;
      return error.message;
    }
    return error.message || String(error);
  }

  /* — Conexión — */

  async function connect(event) {
    if (event) event.preventDefault();
    var repo = String($("#login-repo").value || "").trim();
    var branch = String($("#login-branch").value || "").trim() || "main";
    var token = String($("#login-token").value || "").trim();
    var remember = $("#login-remember").checked;
    var status = $("#login-status");
    var button = $("#connect-btn");

    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) {
      setStatus(status, "El repositorio debe tener formato usuario/repo.", true);
      return;
    }
    if (!/^[\w./-]+$/.test(branch)) {
      setStatus(status, "La rama no es válida.", true);
      return;
    }
    if (!token) {
      setStatus(status, "Pega un token fine-grained con Contents: Read and write.", true);
      return;
    }

    state.repo = repo;
    state.branch = branch;
    state.token = token;
    setStatus(status, "Conectando con GitHub…", false);
    setBusy(button, true, "Conectando…");

    try {
      var info = await gh(repoPath());
      if (info.permissions && info.permissions.push === false) {
        throw new Error("El token no tiene permiso de escritura (Contents: Read and write).");
      }
      if (!info.permissions && info.private) {
        log("Aviso: el repo es privado y la API no devolvió permissions. Se probará al publicar.");
      }
      await gh(repoPath("/branches/" + encodeURIComponent(state.branch)));
      state.connected = true;
      await refreshAll();

      $("#owner-workspace").hidden = false;
      $("#owner-repo-label").textContent = state.repo;
      $("#owner-branch-label").textContent = state.branch;
      var link = $("#owner-repo-link");
      link.href = "https://github.com/" + state.repo;
      setStatus(status, "Conectado. Panel desbloqueado.", false);

      if (remember) {
        try {
          sessionStorage.setItem(SESSION_KEY, JSON.stringify({ repo: repo, branch: branch, token: token }));
        } catch (error) { /* noop */ }
      } else {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* noop */ }
      }

      log("Conectado a " + state.repo + "@" + state.branch);
    } catch (error) {
      state.connected = false;
      $("#owner-workspace").hidden = true;
      setStatus(status, errorMessage(error), true);
      log(errorMessage(error), true);
    } finally {
      setBusy(button, false);
    }
  }

  async function refreshAll() {
    await loadCatalog();
    await loadGrants();
    await loadIssues();
  }

  async function loadCatalog() {
    var file = await gh(repoPath("/contents/assets/catalog.json?ref=" + encodeURIComponent(state.branch)));
    if (!file || !file.content) throw new Error("No se pudo leer assets/catalog.json del repositorio.");
    var text = decodeBase64(file.content);
    var data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error("assets/catalog.json no es JSON válido en la rama " + state.branch + ".");
    }
    state.catalog = data;
    populateCategories();
    populateAssetSelect();
  }

  async function loadGrants() {
    try {
      var file = await gh(repoPath("/contents/data/license-grants.json?ref=" + encodeURIComponent(state.branch)));
      var data = JSON.parse(decodeBase64(file.content));
      state.grants = data && Array.isArray(data.grants) ? data : { version: 1, updated: today(), grants: [] };
    } catch (error) {
      if (error instanceof GhError && error.status === 404) {
        state.grants = { version: 1, updated: today(), grants: [] };
        log("No existe data/license-grants.json; se creará al emitir la primera licencia.");
      } else {
        throw error;
      }
    }
  }

  async function loadIssues() {
    var list = $("#issue-list");
    if (!state.connected) return;
    try {
      var issues = await gh(repoPath("/issues?state=open&per_page=50&sort=created&direction=desc"));
      state.issues = (issues || []).filter(function (issue) {
        if (issue.pull_request) return false;
        var labels = (issue.labels || []).map(function (label) { return typeof label === "string" ? label : label.name; });
        return labels.indexOf("asset-request") >= 0 ||
          labels.indexOf("license-request") >= 0 ||
          /^\[(Carga|Licencia)\]/i.test(issue.title || "");
      });
      renderIssues();
    } catch (error) {
      if (list) {
        list.replaceChildren(h("p", { class: "muted" }, "No se pudieron cargar los issues: " + errorMessage(error)));
      }
      log("Issues: " + errorMessage(error), true);
    }
  }

  function populateCategories() {
    var select = $("#publish-category");
    if (!select || !state.catalog) return;
    var current = select.value;
    select.replaceChildren();
    (state.catalog.categories || []).forEach(function (category) {
      select.appendChild(h("option", { value: category.id }, category.name));
    });
    if (current) select.value = current;
    updateSlugPreview();
  }

  function populateAssetSelect() {
    var select = $("#license-asset");
    if (!select || !state.catalog) return;
    var current = select.value;
    select.replaceChildren();
    (state.catalog.assets || []).forEach(function (asset) {
      select.appendChild(h("option", { value: asset.id }, asset.title + " (" + asset.id + ")"));
    });
    if (current) select.value = current;
  }

  /* — Tabs — */

  function activateTab(name) {
    $$(".tab").forEach(function (tab) {
      var selected = tab.dataset.tab === name;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    $$(".owner-panel").forEach(function (panel) {
      panel.hidden = panel.id !== "panel-" + name;
    });
    if (name === "requests" && state.connected) loadIssues();
  }

  /* — Publicar — */

  function updateSlugPreview() {
    var title = $("#publish-title").value;
    var categoryId = $("#publish-category").value;
    var category = categoryMap()[categoryId];
    var preview = $("#slug-preview");
    if (!preview) return;
    if (!title || !category) {
      preview.textContent = "slug";
      return;
    }
    preview.textContent = category.prefix + "-" + (slugify(title) || "…");
  }

  function updateFilePreview() {
    var input = $("#publish-files");
    var readme = $("#publish-readme");
    var box = $("#file-preview");
    if (!box) return;
    var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
    var extra = readme && readme.files && readme.files[0] ? [readme.files[0]] : [];
    var all = files.concat(extra);
    if (!all.length) {
      box.textContent = "Ningún archivo seleccionado.";
      return;
    }
    box.replaceChildren();
    all.forEach(function (file) {
      box.appendChild(h("span", {}, file.name + " · " + formatBytes(file.size)));
    });
  }

  async function publish(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = $("#publish-status");
    var button = $("#publish-btn");
    var success = $("#publish-success");

    if (success) success.hidden = true;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (!state.connected || !state.catalog) {
      setStatus(status, "Conecta el repositorio antes de publicar.", true);
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    var fileInput = $("#publish-files");
    var readmeInput = $("#publish-readme");
    var files = fileInput && fileInput.files ? Array.prototype.slice.call(fileInput.files) : [];
    var readmeFile = readmeInput && readmeInput.files && readmeInput.files[0] ? readmeInput.files[0] : null;

    if (!files.length) {
      setStatus(status, "Selecciona al menos un archivo.", true);
      return;
    }
    var allFiles = files.concat(readmeFile ? [readmeFile] : []);
    for (var i = 0; i < allFiles.length; i += 1) {
      if (allFiles[i].size > MAX_FILE_BYTES) {
        setStatus(status, "El archivo " + allFiles[i].name + " supera 20 MB.", true);
        return;
      }
    }

    var category = categoryMap()[data.category];
    if (!category) {
      setStatus(status, "Categoría no válida.", true);
      return;
    }

    var title = String(data.title || "").trim();
    var slug = slugify(title);
    if (!slug) {
      setStatus(status, "El título no produce un slug válido.", true);
      return;
    }
    var id = category.prefix + "-" + slug;
    if ((state.catalog.assets || []).some(function (asset) { return asset.id === id; })) {
      setStatus(status, "Ya existe un asset con id " + id + ". Cambia el título.", true);
      return;
    }
    if (!/^\d+\.\d+\.\d+$/.test(String(data.version || ""))) {
      setStatus(status, "La versión debe tener formato 1.0.0.", true);
      return;
    }

    var folder = category.dir + "/" + slug;
    var version = String(data.version);
    var license = String(data.license);
    var tags = String(data.tags || "").split(",").map(function (tag) { return tag.trim(); }).filter(Boolean);
    if (!tags.length) tags = [category.id];

    var names = new Set();
    var prepared = [];
    try {
      for (var j = 0; j < files.length; j += 1) {
        var name = safeFileName(files[j].name);
        if (names.has(name)) throw new Error("Dos archivos acaban con el mismo nombre: " + name);
        names.add(name);
        prepared.push({ file: files[j], name: name, path: folder + "/" + name });
      }
    } catch (error) {
      setStatus(status, error.message, true);
      return;
    }

    if (readmeFile) {
      if (names.has("README.md")) {
        setStatus(status, "Ya hay un README.md entre los archivos; quita el README extra.", true);
        return;
      }
      prepared.push({ file: readmeFile, name: "README.md", path: folder + "/README.md" });
    }

    var previewBase = PREVIEW_DEFAULTS[category.id] || { kind: "type", label: "FX" };
    var preview = {
      kind: previewBase.kind,
      palette: PREVIEW_PALETTES[(state.catalog.assets || []).length % PREVIEW_PALETTES.length]
    };
    if (previewBase.label) preview.label = previewBase.label;

    var asset = {
      id: id,
      title: title,
      category: category.id,
      origin: "local",
      summary: String(data.summary || "").trim(),
      description: String(data.description || "").trim(),
      tags: tags,
      formats: Array.from(new Set(files.map(function (file) { return formatFor(file.name); }))),
      license: license,
      licenseNote: String(data.licenseNote || "").trim() || LICENSE_NOTES[license],
      version: version,
      updated: today(),
      author: "Filmix",
      preview: preview,
      files: prepared.map(function (item) {
        return { label: /^readme\.md$/i.test(item.name) ? "Documentación" : item.name, path: item.path };
      }),
      links: []
    };

    var hasReadme = prepared.some(function (item) { return /^README\.md$/i.test(item.name); });
    if (!hasReadme) {
      asset.files.push({ label: "Documentación", path: folder + "/README.md" });
    }

    setStatus(status, "Creando commit atómico…", false);
    setBusy(button, true, "Publicando…");

    try {
      var folderExists = true;
      try {
        await gh(repoPath("/contents/" + encodePath(folder) + "?ref=" + encodeURIComponent(state.branch)));
      } catch (error) {
        if (error instanceof GhError && error.status === 404) folderExists = false;
        else throw error;
      }
      if (folderExists) throw new Error("La carpeta " + folder + " ya existe en la rama. Cambia el título.");

      var head = await getHead();
      var entries = [];

      for (var k = 0; k < prepared.length; k += 1) {
        var base64 = await fileToBase64(prepared[k].file);
        var blob = await createBlob(base64);
        entries.push({ path: prepared[k].path, mode: "100644", type: "blob", sha: blob.sha });
      }

      if (!hasReadme) {
        var readmeText = readmeTemplate(asset, prepared.map(function (item) { return item.name; }));
        var readmeBlob = await createBlob(textToBase64(readmeText));
        entries.push({ path: folder + "/README.md", mode: "100644", type: "blob", sha: readmeBlob.sha });
      }

      var catalog = JSON.parse(JSON.stringify(state.catalog));
      catalog.assets.push(asset);
      catalog.updated = today();
      catalog.version = today().replace(/-/g, ".");

      var catalogJsonBlob = await createBlob(textToBase64(JSON.stringify(catalog, null, 2) + "\n"));
      entries.push({ path: "assets/catalog.json", mode: "100644", type: "blob", sha: catalogJsonBlob.sha });

      var catalogJsBlob = await createBlob(textToBase64(renderCatalogJs(catalog)));
      entries.push({ path: "assets/catalog.js", mode: "100644", type: "blob", sha: catalogJsBlob.sha });

      var commit = await commitTree("asset: añade " + id, entries, head.headSha, head.treeSha);
      state.catalog = catalog;
      populateAssetSelect();

      setStatus(status, "Asset publicado. El sitio lo mostrará cuando despliegue el commit.", false);
      log("Publicado " + id + " · commit " + commit.sha.slice(0, 7));

      if (success) {
        success.hidden = false;
        success.replaceChildren(
          h("strong", {}, "Publicado " + asset.title + "."),
          h("br"),
          h("a", { href: "https://github.com/" + state.repo + "/commit/" + commit.sha, target: "_blank", rel: "noopener noreferrer" }, "Ver commit " + commit.sha.slice(0, 7) + " ↗"),
          h("br"),
          h("a", { href: siteUrl() + "index.html#catalogo", target: "_blank", rel: "noopener noreferrer" }, siteUrl() + " ↗")
        );
      }
      form.reset();
      updateFilePreview();
      updateSlugPreview();
      try {
        await loadCatalog();
        await loadIssues();
      } catch (refreshError) {
        log("Publicado, pero no se pudo refrescar el panel: " + errorMessage(refreshError), true);
      }
    } catch (error) {
      setStatus(status, errorMessage(error), true);
      log("Publicar: " + errorMessage(error), true);
    } finally {
      setBusy(button, false);
    }
  }

  function readmeTemplate(asset, names) {
    return [
      "# " + asset.title,
      "",
      asset.summary,
      "",
      asset.description !== asset.summary ? asset.description + "\n" : "",
      "## Archivos",
      "",
      ...names.map(function (name) { return "- `" + name + "`"; }),
      "",
      "## Licencia",
      "",
      asset.licenseNote,
      "",
      "Publicado con Filmix. Si necesitas otros términos, abre una solicitud de licencia.",
      ""
    ].join("\n");
  }

  /* — Publicación atómica — */

  async function getHead() {
    var ref = await gh(repoPath("/git/ref/heads/" + encodeURIComponent(state.branch)));
    var commit = await gh(repoPath("/git/commits/" + ref.object.sha));
    return { headSha: ref.object.sha, treeSha: commit.tree.sha };
  }

  async function createBlob(base64) {
    return gh(repoPath("/git/blobs"), {
      method: "POST",
      body: JSON.stringify({ content: base64, encoding: "base64" })
    });
  }

  async function commitTree(message, entries, headSha, treeSha) {
    var tree = await gh(repoPath("/git/trees"), {
      method: "POST",
      body: JSON.stringify({ base_tree: treeSha, tree: entries })
    });
    var commit = await gh(repoPath("/git/commits"), {
      method: "POST",
      body: JSON.stringify({ message: message, tree: tree.sha, parents: [headSha] })
    });
    await gh(repoPath("/git/refs/heads/" + encodeURIComponent(state.branch)), {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false })
    });
    return commit;
  }

  /* — Licencias — */

  async function issueLicense(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = $("#license-status-owner");
    var button = $("#license-btn");
    var success = $("#license-success");
    if (success) success.hidden = true;

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    if (!state.connected || !state.catalog || !state.grants) {
      setStatus(status, "Conecta el repositorio antes de emitir una licencia.", true);
      return;
    }

    var data = Object.fromEntries(new FormData(form).entries());
    var asset = (state.catalog.assets || []).find(function (item) { return item.id === data.assetId; });
    if (!asset) {
      setStatus(status, "Selecciona un asset válido.", true);
      return;
    }

    var issued = today();
    var id = nextLicenseId(state.grants.grants, issued);
    var isPublic = Boolean(data.public);
    var grant = {
      id: id,
      assetId: asset.id,
      holder: isPublic ? String(data.holder || "").trim() : "Titular privado",
      scope: String(data.scope || "commercial"),
      project: String(data.project || "").trim(),
      notes: String(data.notes || "").trim(),
      issued: issued,
      public: isPublic
    };
    if (data.issue) grant.issue = Number(data.issue);

    setBusy(button, true, "Emitiendo…");
    setStatus(status, "Registrando licencia…", false);

    try {
      var head = await getHead();
      var grants = JSON.parse(JSON.stringify(state.grants));
      grants.grants.push(grant);
      grants.updated = today();

      var blob = await createBlob(textToBase64(JSON.stringify(grants, null, 2) + "\n"));
      var entries = [{ path: "data/license-grants.json", mode: "100644", type: "blob", sha: blob.sha }];
      var commit = await commitTree("license(" + asset.id + "): añade " + id, entries, head.headSha, head.treeSha);

      state.grants = grants;
      setStatus(status, "Licencia " + id + " registrada.", false);
      log("Licencia " + id + " · " + asset.id + " · " + grant.holder);

      if (success) {
        success.hidden = false;
        success.replaceChildren(
          h("strong", {}, "Licencia " + id + " emitida."),
          h("br"),
          h("a", { href: "https://github.com/" + state.repo + "/commit/" + commit.sha, target: "_blank", rel: "noopener noreferrer" }, "Ver commit ↗"),
          h("br"),
          h("a", { href: siteUrl() + "index.html#licencias", target: "_blank", rel: "noopener noreferrer" }, "Ver registro público ↗")
        );
      }
      form.reset();
      var pub = form.querySelector('[name="public"]');
      if (pub) pub.checked = true;
      try {
        await loadGrants();
      } catch (refreshError) {
        log("Licencia emitida, pero no se pudo refrescar el registro: " + errorMessage(refreshError), true);
      }
    } catch (error) {
      setStatus(status, errorMessage(error), true);
      log("Licencia: " + errorMessage(error), true);
    } finally {
      setBusy(button, false);
    }
  }

  function nextLicenseId(grants, issued) {
    var year = String(issued).slice(0, 4);
    var max = 0;
    (grants || []).forEach(function (grant) {
      var match = /^LIC-(\d{4})-(\d{4})$/.exec(grant.id || "");
      if (match && match[1] === year) max = Math.max(max, Number(match[2]));
    });
    return "LIC-" + year + "-" + pad(max + 1, 4);
  }

  /* — Issues — */

  function renderIssues() {
    var list = $("#issue-list");
    var count = $("#requests-count");
    if (count) count.textContent = state.issues.length ? "(" + state.issues.length + ")" : "";
    if (!list) return;

    if (!state.issues.length) {
      list.replaceChildren(h("p", { class: "muted" }, "No hay solicitudes abiertas con las etiquetas de Filmix."));
      return;
    }

    list.replaceChildren();
    state.issues.forEach(function (issue) {
      var labels = (issue.labels || []).map(function (label) {
        return typeof label === "string" ? label : label.name;
      });
      var type = labels.indexOf("license-request") >= 0 || /^\[Licencia\]/i.test(issue.title) ? "licencia" : "carga";

      var actions = h("div", { class: "issue-actions" });
      actions.appendChild(h("a", {
        class: "btn btn-small",
        href: issue.html_url,
        target: "_blank",
        rel: "noopener noreferrer"
      }, "Ver ↗"));
      actions.appendChild(h("button", {
        type: "button",
        class: "btn btn-small",
        onclick: function () { prefillFromIssue(issue, type); }
      }, "Usar"));
      actions.appendChild(h("button", {
        type: "button",
        class: "btn btn-small",
        onclick: function (event) { closeIssue(issue, event.currentTarget); }
      }, "Cerrar"));

      list.appendChild(
        h(
          "article",
          { class: "issue" },
          h(
            "div",
            { class: "issue-main" },
            h("p", { class: "issue-title" },
              h("a", { href: issue.html_url, target: "_blank", rel: "noopener noreferrer" }, "#" + issue.number + " " + issue.title)
            ),
            h("p", { class: "issue-meta" }, "por " + (issue.user ? issue.user.login : "?") + " · " + formatDate(issue.created_at)),
            h("div", { class: "issue-labels" },
              h("span", { class: "issue-label" }, type),
              labels.slice(0, 4).map(function (label) { return h("span", { class: "issue-label" }, label); })
            )
          ),
          actions
        )
      );
    });
  }

  async function closeIssue(issue, button) {
    if (!window.confirm("¿Cerrar el issue #" + issue.number + "?")) return;
    setBusy(button, true, "…");
    try {
      await gh(repoPath("/issues/" + issue.number), {
        method: "PATCH",
        body: JSON.stringify({ state: "closed" })
      });
      log("Issue #" + issue.number + " cerrado.");
      await loadIssues();
    } catch (error) {
      log("Cerrar issue: " + errorMessage(error), true);
      setBusy(button, false);
    }
  }

  function extractField(body, label) {
    var escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var match = String(body || "").match(new RegExp("\\*\\*" + escaped + ":\\*\\*\\s*([^\\n]+)", "i"));
    return match ? match[1].trim() : "";
  }

  function extractSection(body, heading) {
    var escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var match = String(body || "").match(new RegExp("###\\s+" + escaped + "\\s*\\n+([\\s\\S]*?)(?=\\n###|\\n---|$)", "i"));
    return match ? match[1].trim() : "";
  }

  function licenseFromText(text) {
    var value = String(text || "").toLowerCase();
    if (value.indexOf("cc0") >= 0) return "CC0-1.0";
    if (value.indexOf("mit") >= 0) return "MIT";
    if (value.indexOf("cc by") >= 0 || value.indexOf("cc-by") >= 0) return "CC-BY-4.0";
    if (value.indexOf("medida") >= 0 || value.indexOf("custom") >= 0) return "CUSTOM";
    return "CC0-1.0";
  }

  function categoryFromText(text) {
    var value = String(text || "").toLowerCase();
    var categories = state.catalog ? state.catalog.categories : [];
    for (var i = 0; i < categories.length; i += 1) {
      if (value.indexOf(categories[i].id.toLowerCase()) >= 0 ||
          value.indexOf(categories[i].name.toLowerCase()) >= 0) {
        return categories[i].id;
      }
    }
    return categories.length ? categories[0].id : "design";
  }

  function scopeFromText(text) {
    var value = String(text || "").toLowerCase();
    if (value.indexOf("cliente") >= 0 || value.indexOf("client") >= 0) return "client";
    if (value.indexOf("comercial") >= 0 || value.indexOf("commercial") >= 0) return "commercial";
    if (value.indexOf("educ") >= 0) return "education";
    if (value.indexOf("redistrib") >= 0) return "redistribution";
    if (value.indexOf("personal") >= 0) return "personal";
    return "other";
  }

  function prefillFromIssue(issue, type) {
    var body = issue.body || "";

    if (type === "licencia") {
      var assetText = extractField(body, "Asset");
      var idMatch = assetText.match(/\(([^)]+)\)/);
      var assetId = idMatch ? idMatch[1] : "";
      var asset = state.catalog && (state.catalog.assets || []).find(function (item) { return item.id === assetId; });
      if (!asset) {
        log("El issue no referencia un asset del catálogo actual.", true);
        return;
      }
      activateTab("licenses");
      $("#license-asset").value = asset.id;
      var form = $("#license-form");
      form.querySelector('[name="holder"]').value = extractField(body, "Solicitante");
      form.querySelector('[name="scope"]').value = scopeFromText(extractField(body, "Tipo de uso"));
      form.querySelector('[name="project"]').value = extractField(body, "Proyecto");
      form.querySelector('[name="issue"]').value = String(issue.number);
      form.querySelector('[name="notes"]').value = "Solicitud: " + issue.html_url;
      log("Formulario de licencia precargado desde #" + issue.number);
      return;
    }

    activateTab("publish");
    var title = extractField(body, "Recurso") || String(issue.title).replace(/^\[Carga\]\s*/i, "").split(" — ")[0];
    var category = categoryFromText(extractField(body, "Categoría"));
    var description = extractSection(body, "Qué es y para qué sirve") || body;
    var summary = description.replace(/\s+/g, " ").slice(0, 200);

    var form = $("#publish-form");
    form.querySelector('[name="title"]').value = title;
    $("#publish-category").value = category;
    form.querySelector('[name="summary"]').value = summary;
    form.querySelector('[name="description"]').value = description.slice(0, 2000);
    form.querySelector('[name="license"]').value = licenseFromText(extractField(body, "Licencia propuesta"));
    form.querySelector('[name="tags"]').value = category;
    updateSlugPreview();
    log("Formulario de publicación precargado desde #" + issue.number);
    $("#panel-publish").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* — Codificación — */

  async function fileToBase64(file) {
    var buffer = await file.arrayBuffer();
    return bytesToBase64(new Uint8Array(buffer));
  }

  function textToBase64(text) {
    return bytesToBase64(new TextEncoder().encode(text));
  }

  function bytesToBase64(bytes) {
    var binary = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function decodeBase64(content) {
    var binary = atob(String(content || "").replace(/\s/g, ""));
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function renderCatalogJs(data) {
    return [
      "/* GENERADO por tools/build-catalog.mjs — no editar a mano.",
      "   Fuente: assets/catalog.json. Ejecuta: node tools/build-catalog.mjs */",
      "window.FILMIX_CATALOG = " + JSON.stringify(data, null, 2) + ";",
      ""
    ].join("\n");
  }

  function siteUrl() {
    if (CONFIG.siteUrl) return String(CONFIG.siteUrl).replace(/\/?$/, "/");
    try {
      if (location.origin && location.origin !== "null") {
        return location.origin + location.pathname.replace(/[^/]*$/, "");
      }
    } catch (error) {
      /* sin location: usa la raíz relativa */
    }
    return "/";
  }

  /* — Sesión — */

  function readSession() {
    try {
      var raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.repo || !data.token) return null;
      return data;
    } catch (error) {
      return null;
    }
  }

  function disconnect() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* noop */ }
    state.connected = false;
    state.token = "";
    state.catalog = null;
    state.grants = null;
    state.issues = [];
    $("#owner-workspace").hidden = true;
    $("#login-token").value = "";
    setStatus($("#login-status"), "Desconectado. El token se borró de esta pestaña.", false);
    log("Sesión cerrada.");
  }

  /* — Arranque — */

  function setup() {
    applyTheme();
    window.setInterval(applyTheme, 30000);

    var themeButton = $("#theme-toggle");
    if (themeButton) themeButton.addEventListener("click", cycleTheme);

    var loginForm = $("#login-form");
    if (loginForm) loginForm.addEventListener("submit", connect);

    var disconnectButton = $("#disconnect-btn");
    if (disconnectButton) disconnectButton.addEventListener("click", disconnect);

    var tabs = $$(".tab");
    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activateTab(tab.dataset.tab); });
      tab.addEventListener("keydown", function (event) {
        var nextIndex = null;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = tabs.length - 1;
        if (nextIndex === null) return;
        event.preventDefault();
        tabs[nextIndex].focus();
        activateTab(tabs[nextIndex].dataset.tab);
      });
    });
    activateTab("publish");

    var publishForm = $("#publish-form");
    if (publishForm) publishForm.addEventListener("submit", publish);

    var licenseForm = $("#license-form");
    if (licenseForm) licenseForm.addEventListener("submit", issueLicense);

    var title = $("#publish-title");
    if (title) title.addEventListener("input", updateSlugPreview);

    var category = $("#publish-category");
    if (category) category.addEventListener("change", updateSlugPreview);

    var files = $("#publish-files");
    if (files) files.addEventListener("change", updateFilePreview);

    var readme = $("#publish-readme");
    if (readme) readme.addEventListener("change", updateFilePreview);

    var refresh = $("#refresh-issues");
    if (refresh) {
      refresh.addEventListener("click", async function () {
        setBusy(refresh, true, "…");
        await loadIssues();
        setBusy(refresh, false);
      });
    }

    var saved = readSession();
    var defaultRepo = CONFIG.repo && !/^TU-USUARIO\//i.test(CONFIG.repo) ? CONFIG.repo : "";
    $("#login-repo").value = saved ? saved.repo : defaultRepo;
    $("#login-branch").value = saved ? saved.branch : (CONFIG.branch || "main");

    if (saved) {
      $("#login-token").value = saved.token;
      setStatus($("#login-status"), "Sesión guardada en esta pestaña. Reconectando…", false);
      connect();
    }
  }

  setup();
})();
