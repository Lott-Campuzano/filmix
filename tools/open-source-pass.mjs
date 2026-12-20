#!/usr/bin/env node
/* FLMX · Política de licencias abiertas
   - Elimina del catálogo todo recurso cuya licencia no sea de dominio público,
     permisiva o copyleft (es decir, todo lo que no sea código abierto real).
   - Añade los repositorios del owner (Lott-Campuzano) que tengan licencia
     abierta y descripción pública; los que no tengan licencia no entran.
   - Rellena hasta 1000 con tipografías abiertas verificadas de Fontsource/Google Fonts.

   Uso: node tools/open-source-pass.mjs
*/

import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = path.join(ROOT, "src", "data", "catalog.json");
const TODAY = "2026-12-19";
const TARGET = 1000;
const OWNER = "Lott-Campuzano";

/* — Utilidades — */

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

function keyUrl(value) {
  if (!value) return "";
  return String(value).trim().toLowerCase().replace(/^http:/, "https:").replace(/\.git$/, "").replace(/\/+$/, "");
}

/* — Licencias abiertas — */

const licenseSource = await readFile(path.join(ROOT, "src", "lib", "licenses.ts"), "utf8");
const OPEN_KINDS = new Set(["public", "permissive", "copyleft"]);
const OPEN_LICENSES = new Set();
const blockRe = /\n {2}"([^"]+)": \{([\s\S]*?)\n {2}\},/g;
let block;
while ((block = blockRe.exec(licenseSource))) {
  const kind = (block[2].match(/kind: "([^"]+)"/) || [])[1];
  if (kind && OPEN_KINDS.has(kind)) OPEN_LICENSES.add(block[1]);
}

const catalog = JSON.parse(await readFile(CATALOG, "utf8"));
const before = catalog.assets.length;

/* 1. Filtrar recursos que no sean de licencia abierta */

const removed = [];
catalog.assets = catalog.assets.filter((asset) => {
  if (OPEN_LICENSES.has(asset.license)) return true;
  removed.push({ id: asset.id, title: asset.title, license: asset.license, category: asset.category });
  return false;
});

await writeFile(
  path.join(ROOT, "tools", "removed-non-open.json"),
  JSON.stringify({ updated: TODAY, reason: "Licencia no abierta: solo se admiten dominio público, permisivas y copyleft.", removed }, null, 2) + "\n",
  "utf8",
);

/* 2. Repositorios abiertos del owner */

function normalizeLicense(value) {
  if (!value) return null;
  const map = { "mit": "MIT", "cc0-1.0": "CC0-1.0", "apache-2.0": "Apache-2.0", "gpl-3.0": "GPL-3.0", "agpl-3.0": "AGPL-3.0", "mpl-2.0": "MPL-2.0", "bsd-3-clause": "BSD-3-Clause", "isc": "ISC" };
  const id = map[String(value).toLowerCase()] || value;
  return OPEN_LICENSES.has(id) ? id : null;
}

const ownerMeta = {
  frequencia: {
    category: "audio",
    summary: "Radio en línea de Lott Campuzano: reproduce música, voces y texto a voz desde el navegador.",
    tags: ["radio", "música", "streaming", "typescript"],
    platforms: ["Web"],
  },
  "nostalgia-ui": {
    category: "design",
    summary: "Sistema de diseño táctil con Tailwind CSS, Framer Motion y Liquid Glass, con 20 presets de OS/TUI y estilos de radio.",
    tags: ["sistema-de-diseno", "tailwind", "framer-motion", "ui"],
    platforms: ["Web"],
  },
  wrench: {
    category: "tools",
    summary: "Instalador en un solo comando y preflight de dependencias para el ecosistema Nostalgia UI y Lott Campuzano.",
    tags: ["cli", "instalador", "automatizacion", "typescript"],
    platforms: ["Windows", "macOS", "Linux"],
  },
  behemoth: {
    category: "tools",
    summary: "Programa de pruebas E2E con Playwright, contraste WCAG/APCA y verificación de calidad y seguridad para La Freqüencia.",
    tags: ["testing", "playwright", "accesibilidad", "automatizacion"],
    platforms: ["Windows", "macOS", "Linux", "Node.js"],
  },
  "auto-git": {
    category: "tools",
    summary: "Práctica de automatización con GitHub: scripts para ejercitar el flujo de trabajo de Git y sus acciones.",
    tags: ["git", "github", "automatizacion", "javascript"],
    platforms: ["Node.js", "GitHub Actions"],
  },
  prometeo: {
    category: "tools",
    summary: "Chatbot orientado a la asistencia en crisis y recaídas emocionales, publicado como proyecto abierto.",
    tags: ["chatbot", "salud", "asistencia", "javascript"],
    platforms: ["Web"],
  },
  "mini-cloud": {
    category: "tools",
    summary: "Nube privada minimalista: repositorio colectivo de archivos con intercambio P2P entre máquinas.",
    tags: ["self-hosted", "p2p", "webrtc", "php"],
    platforms: ["Web", "Windows", "macOS", "Linux"],
  },
  "anaconda-quest-y2k": {
    category: "code",
    summary: "Videojuego educativo voxel en WebGL con Three.js y Tailwind para aprender Python, POO y Anaconda.",
    tags: ["videojuego", "webgl", "threejs", "educativo"],
    platforms: ["Web"],
  },
  "conception-reboot": {
    category: "design",
    summary: "Sitio web personal de Lott Campuzano con estética Y2K, escrito en CSS y HTML.",
    tags: ["web", "css", "html", "y2k"],
    platforms: ["Web"],
  },
  "galeria-campuzano": {
    category: "design",
    summary: "Galería de arte estática de Lott Campuzano en HTML, CSS y JavaScript sin frameworks.",
    tags: ["galeria", "arte", "estatico", "javascript"],
    platforms: ["Web"],
  },
  "oc1-studio": {
    category: "audio",
    summary: "Estudio de música en la terminal: secuenciador, chiptune 8-bit y control de Ableton vía Max for Live.",
    tags: ["daw", "chiptune", "terminal", "python"],
    platforms: ["Windows", "macOS", "Linux"],
  },
  "oc1-studio-landing": {
    category: "design",
    summary: "Landing de OC-1 STUDIO en HTML, CSS y JavaScript puros, con temas claro y oscuro.",
    tags: ["landing", "html", "css", "tema-oscuro"],
    platforms: ["Web"],
  },
  "HTML-components": {
    category: "code",
    summary: "Biblioteca de componentes y comandos HTML para estudiar y reutilizar Bootstrap y HTML.",
    tags: ["html", "componentes", "bootstrap", "biblioteca"],
    platforms: ["Web"],
  },
  "Retos-de-desarrollo-web": {
    category: "code",
    summary: "Compilación de retos y proyectos autoimpuestos para practicar desarrollo web.",
    tags: ["retos", "desarrollo-web", "css", "practica"],
    platforms: ["Web"],
  },
  "time-machine": {
    category: "tools",
    summary: "Scripts de respaldo para recuperar datos del servidor y restaurar instantáneas.",
    tags: ["backup", "shell", "servidor", "automatizacion"],
    platforms: ["Windows", "macOS", "Linux"],
  },
};

function languagePlatforms(language, fallback) {
  if (fallback) return fallback;
  const value = String(language || "").toLowerCase();
  if (["typescript", "javascript", "html", "css", "php"].includes(value)) return ["Web"];
  return ["Windows", "macOS", "Linux"];
}

const seenUrls = new Set(catalog.assets.map((asset) => keyUrl(asset.source?.url)).filter(Boolean));
const seenIds = new Set(catalog.assets.map((asset) => asset.id));

let reposRaw = "";
try {
  reposRaw = execFileSync(
    "gh",
    [
      "repo",
      "list",
      OWNER,
      "--limit",
      "100",
      "--json",
      "name,description,url,licenseInfo,primaryLanguage,repositoryTopics,isArchived,isFork,homepageUrl",
    ],
    { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 },
  );
} catch (error) {
  console.error("No se pudo consultar GitHub:", error.message);
}
const repos = (reposRaw ? JSON.parse(reposRaw) : []).map((repo) => ({
  name: repo.name,
  html_url: repo.url,
  description: repo.description,
  license: repo.licenseInfo ? { spdx_id: repo.licenseInfo.key } : null,
  primaryLanguage: repo.primaryLanguage,
  topics: Array.isArray(repo.repositoryTopics) ? repo.repositoryTopics.map((topic) => topic.name) : [],
  homepage: repo.homepageUrl || "",
  archived: Boolean(repo.isArchived),
  fork: Boolean(repo.isFork),
}));

const skippedUnlicensed = [];
const addedRepos = [];
const skippedExisting = [];

for (const repo of repos) {
  const license = normalizeLicense(repo.license?.spdx_id);
  const url = repo.html_url;
  if (keyUrl(url) === keyUrl(`https://github.com/${OWNER}/filmix`)) continue;
  if (!license) {
    skippedUnlicensed.push({ name: repo.name, reason: "Sin licencia abierta declarada" });
    continue;
  }
  if (seenUrls.has(keyUrl(url))) {
    skippedExisting.push(repo.name);
    continue;
  }
  const description = clean(repo.description);
  if (!description) {
    skippedUnlicensed.push({ name: repo.name, reason: "Sin descripción pública" });
    continue;
  }
  if (repo.name === OWNER) {
    skippedUnlicensed.push({ name: repo.name, reason: "Repositorio de perfil, no es un recurso" });
    continue;
  }

  const meta = ownerMeta[repo.name] || {};
  const topics = Array.isArray(repo.topics) ? repo.topics : [];
  const language = clean(repo.primaryLanguage?.name);
  const title = repo.name;
  let id = `repo-${slugify(title)}`;
  let suffix = 2;
  while (seenIds.has(id)) {
    id = `repo-${slugify(title)}-${suffix}`;
    suffix += 1;
  }
  seenIds.add(id);
  seenUrls.add(keyUrl(url));

  const category = meta.category || "tools";
  const summary = meta.summary || truncate(description);
  const tags = [
    ...(meta.tags || []),
    ...topics.map((topic) => slugify(topic)).slice(0, 4),
    "github",
    "codigo-abierto",
    language ? slugify(language) : "",
  ].filter((tag, index, list) => tag && list.indexOf(tag) === index);

  const entry = {
    id,
    title,
    category,
    origin: "external",
    summary,
    description: `${title} es un proyecto de código abierto de ${OWNER} publicado bajo licencia ${license}. ${description}.${language ? ` Lenguaje principal: ${language}.` : ""}${repo.homepage ? ` Demo: ${repo.homepage}` : ""}`,
    tags,
    formats: ["Repositorio", "Código fuente"],
    license,
    author: OWNER,
    source: {
      site: "GitHub",
      url,
      editor: OWNER,
      thanks: `Gracias a ${OWNER} por publicar ${title} como código abierto bajo ${license}.`,
    },
    preview: {
      kind: "code",
      label: title.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "FL",
      palette: ["#0b0b0a", "#f4f1e9", "#c8ff3d"],
    },
    platforms: languagePlatforms(language, meta.platforms),
    compatibility: ["Git", "Código abierto", ...(repo.topics?.includes("tailwind-css") ? ["Tailwind CSS"] : [])],
    repo: url,
    ...(repo.homepage ? { links: [{ label: "Demo", url: repo.homepage }] } : {}),
    cost: "none",
    account: "none",
    verified: TODAY,
    updated: TODAY,
  };

  catalog.assets.push(entry);
  addedRepos.push({ id, title, license });
}

/* 3. Rellenar hasta 1000 con tipografías abiertas verificadas */

const FONT_CATEGORIES = {
  "Sans Serif": { family: "sans", tag: "sans", label: "sans serif", palette: ["#0b0b0a", "#f4f1e9", "#c8ff3d"] },
  Serif: { family: "serif", tag: "serif", label: "serif", palette: ["#1a120b", "#f5ead9", "#e0a458"] },
  Display: { family: "display", tag: "display", label: "display", palette: ["#0a0a12", "#f6f0ff", "#b388ff"] },
  Handwriting: { family: "script", tag: "script", label: "caligráfica", palette: ["#1a0b12", "#fff0f6", "#ff7ab6"] },
  Monospace: { family: "mono", tag: "mono", label: "monoespaciada", palette: ["#08110f", "#eafff8", "#39ffb6"] },
};

const FONT_LICENSES = new Map([
  ["ofl-1.1", "OFL-1.1"],
  ["apache-2.0", "Apache-2.0"],
  ["cc0-1.0", "CC0-1.0"],
  ["mit", "MIT"],
  ["unlicense", "Unlicense"],
]);

const addedFonts = [];
if (catalog.assets.length < TARGET) {
  const fontsource = JSON.parse(await readFile(path.join(ROOT, "tools", "cache", "fonts.json"), "utf8")).fonts;
  const response = await fetch("https://fonts.google.com/metadata/fonts", {
    headers: { "user-agent": "FLMX catalog builder (https://flmx.vercel.app)" },
  });
  if (!response.ok) throw new Error(`Google Fonts metadata: ${response.status}`);
  const google = JSON.parse((await response.text()).replace(/^\)\]\}'\s*/, ""));
  const googleMap = new Map((google.familyMetadataList || []).map((font) => [font.family.toLowerCase(), font]));

  const seenTitles = new Set(catalog.assets.map((asset) => slugify(asset.title)));

  const sorted = [...fontsource].sort((a, b) => {
    const pa = googleMap.get(a.family.toLowerCase())?.popularity ?? 99999;
    const pb = googleMap.get(b.family.toLowerCase())?.popularity ?? 99999;
    return pa - pb;
  });

  for (const font of sorted) {
    if (catalog.assets.length >= TARGET) break;
    const meta = googleMap.get(font.family.toLowerCase());
    if (!meta) continue;
    if (!Array.isArray(font.subsets) || !font.subsets.includes("latin")) continue;
    const license = FONT_LICENSES.get(String(font.license || "").toLowerCase());
    if (!license || !OPEN_LICENSES.has(license)) continue;
    const titleKey = slugify(font.family);
    if (seenTitles.has(titleKey)) continue;
    seenTitles.add(titleKey);

    const cat = FONT_CATEGORIES[meta.category] || FONT_CATEGORIES["Sans Serif"];
    const designers = Array.isArray(meta.designers) && meta.designers.length ? meta.designers : ["Google Fonts"];
    const weights = Array.isArray(font.weights) ? [...new Set(font.weights)].sort((a, b) => a - b) : [];
    const styles = Array.isArray(font.styles) ? font.styles : [];
    const subsets = Array.isArray(font.subsets) ? font.subsets.filter((subset) => subset !== "menu") : [];
    const variable = Boolean(font.variable);
    const italic = styles.includes("italic");
    const family = font.family;

    let id = `font-${slugify(family)}`;
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `font-${slugify(family)}-${suffix}`;
      suffix += 1;
    }
    seenIds.add(id);

    catalog.assets.push({
      id,
      title: family,
      category: "fonts",
      origin: "external",
      summary: `Familia ${cat.label} de Google Fonts con ${weights.length || "varios"} ${weights.length === 1 ? "peso" : "pesos"}${italic ? " y cursiva" : ""}${variable ? "; incluye ejes variables" : ""}.`,
      description: [
        `Diseñada por ${designers.join(", ")}.`,
        meta.dateAdded ? `Publicada en Google Fonts el ${meta.dateAdded}.` : "",
        meta.lastModified ? `Última actualización: ${meta.lastModified}.` : "",
        weights.length ? `Pesos disponibles: ${weights.join(", ")}.` : "",
        italic ? "Incluye estilos en cursiva." : "",
        subsets.length ? `Subsets: ${subsets.join(", ")}.` : "",
      ].filter(Boolean).join(" "),
      tags: [cat.tag, "google-fonts", variable ? "variable" : "estatica", ...subsets.slice(0, 3)],
      formats: ["WOFF2", "TTF", ...(variable ? ["Variable"] : [])],
      license,
      author: designers.join(", "),
      source: {
        site: "Google Fonts",
        url: `https://fonts.google.com/specimen/${encodeURIComponent(family).replace(/%20/g, "+")}`,
        editor: designers.join(", "),
        thanks: `Gracias a ${designers.join(", ")} por ${family}, publicada en Google Fonts.`,
      },
      preview: { kind: "type", label: "Aa", family: cat.family, palette: cat.palette },
      platforms: ["Web"],
      compatibility: ["CSS", "Escritorio", "Web"],
      cost: "none",
      account: "none",
      verified: TODAY,
      updated: TODAY,
    });
    addedFonts.push(family);
  }
}

/* 4. Ajustar al objetivo exacto si los repositorios del owner superan el cupo */

if (catalog.assets.length > TARGET) {
  let index = catalog.assets.length - 1;
  while (catalog.assets.length > TARGET && index >= 0) {
    const asset = catalog.assets[index];
    if (asset.id.startsWith("font-") && asset.source?.site === "Google Fonts" && !asset.legacy) {
      catalog.assets.splice(index, 1);
    }
    index -= 1;
  }
}

/* 5. Guardar */

catalog.version = "2026.12.19";
catalog.updated = TODAY;
await writeFile(CATALOG, JSON.stringify(catalog, null, 2) + "\n", "utf8");

const byCategory = {};
for (const asset of catalog.assets) byCategory[asset.category] = (byCategory[asset.category] || 0) + 1;

console.log("FLMX · política de licencias abiertas");
console.log(`  antes: ${before}`);
console.log(`  eliminados por licencia no abierta: ${removed.length}`);
console.log(`  repositorios del owner añadidos: ${addedRepos.length}`);
for (const repo of addedRepos) console.log(`    + ${repo.id} (${repo.license})`);
console.log(`  repositorios sin licencia abierta o descripción (no añadidos): ${skippedUnlicensed.length}`);
for (const item of skippedUnlicensed) console.log(`    - ${item.name}: ${item.reason}`);
console.log(`  repositorios ya presentes: ${skippedExisting.length}`);
console.log(`  tipografías abiertas añadidas: ${addedFonts.length}`);
console.log(`  total final: ${catalog.assets.length}`);
console.log("  por categoría:", JSON.stringify(byCategory));
if (catalog.assets.length !== TARGET) console.warn(`  aviso: se esperaban ${TARGET} recursos.`);
