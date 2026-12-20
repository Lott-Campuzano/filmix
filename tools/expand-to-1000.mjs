#!/usr/bin/env node
/* Amplía el catálogo de FLMX hasta 1000 recursos reales.

   Fuentes:
   - Fontsource + Google Fonts (tipografías con licencia y diseñadores)
   - Open VSX (extensiones con licencia y repositorio)
   - npm registry (paquetes creativos con licencia y repositorio)
   - GitHub Search (repositorios con licencia, temas y descripción)

   No inventa fichas: cada entrada se construye con metadatos de la API.
   Los resultados se cachean en tools/cache/ para poder repetir el proceso.

   Uso: node tools/expand-to-1000.mjs
*/

import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = path.join(ROOT, "src", "data", "catalog.json");
const CACHE = path.join(ROOT, "tools", "cache");
const TODAY = "2026-12-19";
const TARGET = 1000;

const licenseSource = await readFile(path.join(ROOT, "src", "lib", "licenses.ts"), "utf8");
const LICENSE_IDS = new Set(
  [...licenseSource.matchAll(/^\s{2}"([A-Za-z0-9.+_-]+)":\s*\{/gm)].map((match) => match[1]),
);

const LICENSE_ALIASES = new Map([
  ["mit", "MIT"],
  ["isc", "ISC"],
  ["apache-2.0", "Apache-2.0"],
  ["bsd-2-clause", "BSD-2-Clause"],
  ["bsd-3-clause", "BSD-3-Clause"],
  ["gpl-2.0", "GPL-2.0"],
  ["gpl-2.0-only", "GPL-2.0"],
  ["gpl-2.0-or-later", "GPL-2.0"],
  ["gpl-3.0", "GPL-3.0"],
  ["gpl-3.0-only", "GPL-3.0"],
  ["gpl-3.0-or-later", "GPL-3.0"],
  ["lgpl-2.1", "LGPL-2.1"],
  ["lgpl-2.1-only", "LGPL-2.1"],
  ["lgpl-3.0", "LGPL-3.0"],
  ["lgpl-3.0-only", "LGPL-3.0"],
  ["agpl-3.0", "AGPL-3.0"],
  ["agpl-3.0-only", "AGPL-3.0"],
  ["mpl-2.0", "MPL-2.0"],
  ["epl-2.0", "EPL-2.0"],
  ["eupl-1.2", "EUPL-1.2"],
  ["cc0-1.0", "CC0-1.0"],
  ["cc-by-4.0", "CC-BY-4.0"],
  ["cc-by-sa-4.0", "CC-BY-SA-4.0"],
  ["unlicense", "Unlicense"],
  ["0bsd", "0BSD"],
  ["zlib", "Zlib"],
  ["bsl-1.0", "BSL-1.0"],
  ["ofl-1.1", "OFL-1.1"],
]);

function normalizeLicense(value) {
  if (!value) return null;
  const raw = String(value).trim();
  const alias = LICENSE_ALIASES.get(raw.toLowerCase());
  const id = alias || raw;
  return LICENSE_IDS.has(id) ? id : null;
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

function clean(value) {
  return String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value, max = 190) {
  const text = clean(value);
  if (text.length <= max) return text;
  return text.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

function initials(value) {
  const parts = clean(value).split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]).join("");
  return (letters || "FL").toUpperCase();
}

function repoUrl(value) {
  if (!value) return null;
  let url = typeof value === "string" ? value : value.url;
  if (!url || typeof url !== "string") return null;
  url = url.trim().replace(/^git\+/, "").replace(/^git:\/\//, "https://").replace(/\.git$/, "");
  if (url.startsWith("github:")) url = "https://github.com/" + url.slice(7);
  if (!/^https:\/\//i.test(url)) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.toString().replace(/\/$/, "") : null;
  } catch {
    return null;
  }
}

function keyTitle(value) {
  return slugify(value);
}

function keyUrl(value) {
  if (!value) return "";
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/^http:/, "https:")
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
}

async function fetchText(url, options = {}, tries = 3) {
  let lastError;
  for (let attempt = 0; attempt < tries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          "user-agent": "FLMX catalog builder (https://flmx.vercel.app)",
          ...(options.headers || {}),
        },
      });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 700 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function fetchJson(url, options = {}, tries = 3) {
  const text = await fetchText(url, { ...options, headers: { accept: "application/json", ...(options.headers || {}) } }, tries);
  return JSON.parse(text);
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current], current);
    }
  });
  await Promise.all(runners);
  return results;
}

async function cache(name, producer) {
  await mkdir(CACHE, { recursive: true });
  const file = path.join(CACHE, name);
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    const data = await producer();
    await writeFile(file, JSON.stringify(data, null, 2) + "\n", "utf8");
    return data;
  }
}

/* — Tipografías — */

const FONT_CATEGORIES = {
  "Sans Serif": { family: "sans", tag: "sans", label: "sans serif", palette: ["#0b0b0a", "#f4f1e9", "#c8ff3d"] },
  Serif: { family: "serif", tag: "serif", label: "serif", palette: ["#1a120b", "#f5ead9", "#e0a458"] },
  Display: { family: "display", tag: "display", label: "display", palette: ["#0a0a12", "#f6f0ff", "#b388ff"] },
  Handwriting: { family: "script", tag: "script", label: "caligráfica", palette: ["#1a0b12", "#fff0f6", "#ff7ab6"] },
  Monospace: { family: "mono", tag: "mono", label: "monoespaciada", palette: ["#08110f", "#eafff8", "#39ffb6"] },
};

async function loadFonts() {
  return cache("fonts.json", async () => {
    const [fontsource, googleRaw] = await Promise.all([
      fetchJson("https://api.fontsource.org/v1/fonts"),
      fetchText("https://fonts.google.com/metadata/fonts"),
    ]);
    const google = JSON.parse(googleRaw.replace(/^\)\]\}'\s*/, ""));
    const googleMap = new Map(
      (google.familyMetadataList || []).map((font) => [font.family.toLowerCase(), font]),
    );

    const fonts = fontsource
      .filter((font) => font.type === "google")
      .filter((font) => Array.isArray(font.subsets) && font.subsets.includes("latin"))
      .filter((font) => googleMap.has(font.family.toLowerCase()))
      .filter((font) => Boolean(normalizeLicense(font.license)))
      .sort((a, b) => {
        const pa = googleMap.get(a.family.toLowerCase())?.popularity ?? 99999;
        const pb = googleMap.get(b.family.toLowerCase())?.popularity ?? 99999;
        return pa - pb;
      });

    return { fonts };
  });
}

function fontEntry(font, google) {
  const meta = FONT_CATEGORIES[google.category] || FONT_CATEGORIES["Sans Serif"];
  const designers = Array.isArray(google.designers) && google.designers.length
    ? google.designers
    : ["Google Fonts"];
  const weights = Array.isArray(font.weights) ? [...new Set(font.weights)].sort((a, b) => a - b) : [];
  const styles = Array.isArray(font.styles) ? font.styles : [];
  const subsets = Array.isArray(font.subsets) ? font.subsets.filter((subset) => subset !== "menu") : [];
  const variable = Boolean(font.variable);
  const italic = styles.includes("italic");
  const family = font.family;
  const categoryLabel = meta.label;

  const summary = `Familia ${categoryLabel} de Google Fonts con ${weights.length || "varios"} ${
    weights.length === 1 ? "peso" : "pesos"
  }${italic ? " y cursiva" : ""}${variable ? "; incluye ejes variables" : ""}.`;

  const description = [
    `Diseñada por ${designers.join(", ")}.`,
    google.dateAdded ? `Publicada en Google Fonts el ${google.dateAdded}.` : "",
    google.lastModified ? `Última actualización: ${google.lastModified}.` : "",
    weights.length ? `Pesos disponibles: ${weights.join(", ")}.` : "",
    italic ? "Incluye estilos en cursiva." : "",
    subsets.length ? `Subsets: ${subsets.join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return {
    id: `font-${slugify(family)}`,
    title: family,
    category: "fonts",
    origin: "external",
    summary,
    description,
    tags: [meta.tag, "google-fonts", variable ? "variable" : "estatica", ...subsets.slice(0, 3)],
    formats: ["WOFF2", "TTF", ...(variable ? ["Variable"] : [])],
    license: normalizeLicense(font.license),
    author: designers.join(", "),
    source: {
      site: "Google Fonts",
      url: `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, "+")}`,
      editor: designers.join(", "),
      thanks: `Gracias a ${designers.join(", ")} por ${family}, publicada en Google Fonts.`,
    },
    preview: {
      kind: "type",
      label: "Aa",
      family: meta.family,
      palette: meta.palette,
    },
    platforms: ["Web"],
    compatibility: ["CSS", "Escritorio", "Web"],
    cost: "none",
    account: "none",
    verified: TODAY,
    updated: TODAY,
  };
}

/* — Extensiones de Open VSX — */

async function loadExtensions() {
  return cache("extensions.json", async () => {
    const pages = [];
    for (let offset = 0; offset < 400; offset += 100) {
      pages.push(
        await fetchJson(
          `https://open-vsx.org/api/-/search?size=100&sortBy=downloadCount&offset=${offset}`,
        ),
      );
    }
    const candidates = pages.flatMap((page) => page.extensions || []).slice(0, 340);
    const details = await mapLimit(candidates, 6, async (extension) => {
      try {
        const data = await fetchJson(
          `https://open-vsx.org/api/${encodeURIComponent(extension.namespace)}/${encodeURIComponent(extension.name)}`,
        );
        return { ...extension, details: data };
      } catch {
        return null;
      }
    });
    return { extensions: details.filter(Boolean) };
  });
}

function extensionEntry(extension) {
  const details = extension.details || {};
  const license = normalizeLicense(details.license);
  if (!license) return null;
  const repo = repoUrl(details.repository);
  if (!repo) return null;
  const description = clean(details.description || extension.description);
  if (!description) return null;

  const displayName = clean(details.displayName || extension.displayName || details.name || extension.name);
  const editor = clean(details.namespaceDisplayName || details.namespace || extension.namespace);
  const categories = Array.isArray(details.categories) ? details.categories : [];
  const version = clean(details.version || extension.version);

  return {
    id: `ext-${slugify(`${extension.namespace}-${extension.name}`)}`,
    title: displayName,
    category: "extensions",
    origin: "external",
    summary: `Extensión para VS Code: ${truncate(description)}`,
    description: `${displayName} es una extensión publicada en Open VSX por ${editor}. ${truncate(
      description,
      320,
    )}${version ? ` Versión ${version}.` : ""} Licencia ${license}.`,
    tags: [
      "vscode",
      "extension",
      slugify(editor),
      ...categories.map((category) => slugify(category)).slice(0, 3),
    ].filter(Boolean),
    formats: ["VSIX"],
    license,
    author: editor,
    source: {
      site: "Open VSX",
      url: `https://open-vsx.org/extension/${encodeURIComponent(extension.namespace)}/${encodeURIComponent(extension.name)}`,
      editor,
      thanks: `Gracias a ${editor} por publicar ${displayName} en Open VSX.`,
    },
    preview: {
      kind: "code",
      label: initials(displayName),
      palette: ["#0b0b0a", "#f4f1e9", "#6ee7ff"],
    },
    platforms: ["VS Code", "VSCodium"],
    compatibility: ["Visual Studio Code", "VSCodium", "Open VSX"],
    repo,
    cost: "none",
    account: "none",
    verified: TODAY,
    updated: TODAY,
  };
}

/* — Paquetes npm — */

const NPM_QUERIES = [
  "keywords:creative",
  "keywords:design",
  "keywords:audio",
  "keywords:video",
  "keywords:canvas",
  "keywords:animation",
  "keywords:color",
  "keywords:typography",
  "keywords:svg",
  "keywords:image",
  "keywords:generative",
  "keywords:webgl",
];

async function loadNpm() {
  return cache("npm.json", async () => {
    const packages = [];
    for (const query of NPM_QUERIES) {
      try {
        const result = await fetchJson(
          `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=100`,
        );
        packages.push(...(result.objects || []));
      } catch (error) {
        console.error(`npm: ${query}: ${error.message}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1400));
    }
    return { packages };
  });
}

function npmEntry(object) {
  const pkg = object.package || {};
  const license = normalizeLicense(pkg.license);
  if (!license) return null;
  const repo = repoUrl(pkg.links?.repository);
  if (!repo) return null;
  const description = clean(pkg.description);
  if (!description) return null;

  const name = clean(pkg.name);
  const author =
    (typeof pkg.author === "string" && clean(pkg.author)) ||
    clean(pkg.author?.name) ||
    clean(pkg.publisher?.username) ||
    "Comunidad npm";
  const keywords = Array.isArray(pkg.keywords) ? pkg.keywords : [];
  const version = clean(pkg.version);

  return {
    id: `npm-${slugify(name)}`,
    title: name,
    category: "code",
    origin: "external",
    summary: truncate(description),
    description: `${name} es un paquete npm mantenido por ${author}. ${truncate(
      description,
      320,
    )}${version ? ` Versión ${version}.` : ""} Licencia ${license}.`,
    tags: ["npm", "javascript", ...keywords.map((keyword) => slugify(keyword)).slice(0, 5)].filter(Boolean),
    formats: ["npm"],
    license,
    author,
    source: {
      site: "npm",
      url: `https://www.npmjs.com/package/${name}`,
      editor: author,
      thanks: `Gracias a ${author} por publicar ${name} en npm.`,
    },
    preview: {
      kind: "code",
      label: initials(name.replace(/^@/, "").replace(/[/-]/g, " ")),
      palette: ["#0b0b0a", "#f4f1e9", "#c8ff3d"],
    },
    platforms: ["Node.js", "Web"],
    compatibility: ["JavaScript", "TypeScript", "Navegador"],
    repo,
    cost: "none",
    account: "none",
    verified: TODAY,
    updated: TODAY,
  };
}

/* — Repositorios de GitHub — */

const GITHUB_QUERIES = [
  "topic:creative-tools fork:false stars:>50",
  "topic:design-tools fork:false stars:>50",
  "topic:audio fork:false stars:>100",
  "topic:video-editing fork:false stars:>100",
  "topic:3d fork:false stars:>100",
  "topic:font fork:false stars:>50",
  "topic:icons fork:false stars:>100",
  "topic:graphics fork:false stars:>100",
  "topic:animation fork:false stars:>100",
  "topic:photography fork:false stars:>100",
  "topic:pixel-art fork:false stars:>50",
  "topic:music fork:false stars:>100",
  "topic:blender-addon fork:false stars:>50",
  "topic:obs-plugin fork:false stars:>50",
  "topic:figma-plugin fork:false stars:>50",
  "topic:vst fork:false stars:>50",
];

function githubToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  if (process.env.GH_TOKEN) return process.env.GH_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

async function loadGitHub() {
  return cache("github.json", async () => {
    const token = githubToken();
    const headers = token ? { authorization: `Bearer ${token}` } : {};
    const items = [];
    for (const query of GITHUB_QUERIES) {
      try {
        const result = await fetchJson(
          `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=50`,
          { headers },
        );
        items.push(...(result.items || []));
      } catch (error) {
        console.error(`GitHub: ${query}: ${error.message}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1300));
    }
    return { items };
  });
}

const GITHUB_CATEGORIES = [
  ["audio", ["audio", "music", "vst", "synthesizer", "sample", "daw", "sound", "midi"]],
  ["video", ["video", "video-editing", "ffmpeg", "obs", "subtitle", "streaming"]],
  ["fonts", ["font", "typography", "typeface", "webfont"]],
  ["textures", ["3d", "texture", "hdri", "blender", "model", "mesh", "game-assets", "shader"]],
  ["design", ["design", "graphics", "icons", "illustration", "figma", "ui", "svg", "pixel-art", "animation"]],
  ["stock", ["stock", "photos", "images", "photography"]],
  ["code", ["code", "library", "framework", "developer-tools", "javascript", "typescript", "python"]],
  ["tools", ["tools", "cli", "productivity", "automation"]],
];

function githubCategory(topics) {
  for (const [category, needles] of GITHUB_CATEGORIES) {
    if (topics.some((topic) => needles.includes(topic.toLowerCase()))) return category;
  }
  return "code";
}

function githubPlatforms(language) {
  const value = String(language || "").toLowerCase();
  if (["javascript", "typescript", "html", "css", "vue", "svelte"].includes(value)) {
    return ["Web", "Node.js"];
  }
  if (value === "swift") return ["macOS", "iOS"];
  if (["kotlin", "java"].includes(value)) return ["Windows", "macOS", "Linux", "Android"];
  if (value === "c#") return ["Windows", "macOS", "Linux"];
  return ["Windows", "macOS", "Linux"];
}

function githubEntry(repo) {
  const license = normalizeLicense(repo.license?.spdx_id);
  if (!license) return null;
  const description = clean(repo.description);
  if (!description) return null;

  const topics = Array.isArray(repo.topics) ? repo.topics.filter(Boolean) : [];
  const owner = clean(repo.owner?.login) || "GitHub";
  const name = clean(repo.name);
  const fullName = clean(repo.full_name) || `${owner}/${name}`;
  const category = githubCategory(topics);
  const language = clean(repo.language);
  const archived = Boolean(repo.archived);
  const stars = Number(repo.stargazers_count || 0);

  const compatibility = ["Git", "Código abierto"];
  if (topics.some((topic) => ["vst", "audio", "music", "synthesizer"].includes(topic))) {
    compatibility.push("DAW / VST");
  }
  if (topics.includes("blender-addon")) compatibility.push("Blender");
  if (topics.includes("obs-plugin")) compatibility.push("OBS Studio");
  if (topics.includes("figma-plugin")) compatibility.push("Figma");

  return {
    id: `repo-${slugify(fullName)}`,
    title: name,
    category,
    origin: "external",
    summary: truncate(description),
    description: `${fullName} es un repositorio público de ${owner} con ${stars} estrellas. ${truncate(
      description,
      360,
    )} Lenguaje principal: ${language || "no indicado"}. Temas: ${topics.join(", ") || "sin temas"}.${
      archived ? " Archivado por el autor." : ""
    }`,
    tags: [
      ...topics.slice(0, 5),
      "github",
      language ? slugify(language) : "",
    ].filter(Boolean),
    formats: ["Repositorio", "Código fuente"],
    license,
    author: owner,
    source: {
      site: "GitHub",
      url: repo.html_url,
      editor: owner,
      thanks: `Gracias a ${owner} por publicar ${name} en GitHub.`,
    },
    preview: {
      kind: "code",
      label: initials(name.replace(/[-_]/g, " ")),
      palette: ["#0b0b0a", "#f4f1e9", "#c8ff3d"],
    },
    platforms: githubPlatforms(language),
    compatibility,
    repo: repo.html_url,
    ...(archived ? { legacy: true } : {}),
    cost: "none",
    account: "none",
    verified: TODAY,
    updated: TODAY,
  };
}

/* — Ensamblado — */

const catalog = JSON.parse(await readFile(CATALOG, "utf8"));
const existing = catalog.assets;

const seenTitles = new Set(existing.map((asset) => keyTitle(asset.title)));
const seenUrls = new Set(existing.map((asset) => keyUrl(asset.source?.url)));
const seenRepos = new Set(existing.map((asset) => keyUrl(asset.repo)));
const seenIds = new Set(existing.map((asset) => asset.id));

function canAdd(entry) {
  if (!entry) return false;
  const title = keyTitle(entry.title);
  const url = keyUrl(entry.source?.url);
  const repo = keyUrl(entry.repo);
  if (!title || !url) return false;
  if (seenTitles.has(title) || seenUrls.has(url)) return false;
  if (repo && seenRepos.has(repo)) return false;
  return true;
}

function mark(entry) {
  seenTitles.add(keyTitle(entry.title));
  seenUrls.add(keyUrl(entry.source?.url));
  if (entry.repo) seenRepos.add(keyUrl(entry.repo));
  seenIds.add(entry.id);
}

function uniqueId(base) {
  let id = slugify(base) || "recurso";
  if (!seenIds.has(id)) return id;
  let suffix = 2;
  while (seenIds.has(`${id}-${suffix}`)) suffix += 1;
  return `${id}-${suffix}`;
}

const used = new Set();

function add(entry) {
  if (!entry || used.has(entry) || !canAdd(entry)) return false;
  const final = { ...entry, id: uniqueId(entry.id) };
  used.add(entry);
  existing.push(final);
  mark(final);
  return true;
}

const fontsData = await loadFonts();
const googleRaw = await fetchText("https://fonts.google.com/metadata/fonts");
const google = JSON.parse(googleRaw.replace(/^\)\]\}'\s*/, ""));
const googleMap = new Map((google.familyMetadataList || []).map((font) => [font.family.toLowerCase(), font]));

const fontPool = fontsData.fonts
  .map((font) => fontEntry(font, googleMap.get(font.family.toLowerCase())))
  .filter(Boolean);

const extensionsData = await loadExtensions();
const extensionPool = extensionsData.extensions.map(extensionEntry).filter(Boolean);

const npmData = await loadNpm();
const npmPool = npmData.packages.map(npmEntry).filter(Boolean);

const githubData = await loadGitHub();
const githubPool = githubData.items.map(githubEntry).filter(Boolean);

const pools = {
  fonts: fontPool,
  extensions: extensionPool,
  npm: npmPool,
  github: githubPool,
};

const quotas = { fonts: 450, extensions: 160, npm: 120, github: 77 };
const counts = { fonts: 0, extensions: 0, npm: 0, github: 0 };

for (const key of Object.keys(quotas)) {
  for (const entry of pools[key]) {
    if (counts[key] >= quotas[key]) break;
    if (add(entry)) counts[key] += 1;
  }
}

let remaining = TARGET - existing.length;
while (remaining > 0) {
  let progressed = false;
  for (const key of ["fonts", "extensions", "npm", "github"]) {
    if (remaining <= 0) break;
    const entry = pools[key].find((candidate) => !used.has(candidate));
    if (entry && add(entry)) {
      counts[key] += 1;
      remaining -= 1;
      progressed = true;
    }
  }
  if (!progressed) break;
}

if (existing.length > TARGET) existing.length = TARGET;

catalog.version = "2026.12.19";
catalog.updated = TODAY;
await writeFile(CATALOG, JSON.stringify(catalog, null, 2) + "\n", "utf8");

console.log("FLMX · catálogo ampliado");
console.log(`  recursos totales: ${catalog.assets.length}`);
console.log(`  tipografías nuevas: ${counts.fonts}`);
console.log(`  extensiones nuevas: ${counts.extensions}`);
console.log(`  paquetes npm nuevos: ${counts.npm}`);
console.log(`  repositorios nuevos: ${counts.github}`);
if (catalog.assets.length !== TARGET) {
  console.warn(`  aviso: se esperaban ${TARGET} recursos; hay ${catalog.assets.length}`);
}
