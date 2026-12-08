/* Utilidades compartidas del catálogo de Filmix. */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CATALOG_JSON = path.join(ROOT, "assets", "catalog.json");
export const CATALOG_JS = path.join(ROOT, "assets", "catalog.js");
export const GRANTS_JSON = path.join(ROOT, "data", "license-grants.json");

export const CATEGORY_IDS = new Set(["vital", "affinity", "davinci-resolve", "web-components"]);
export const LICENSES = new Set(["CC0-1.0", "MIT", "CC-BY-4.0", "CUSTOM"]);
export const SCOPES = new Set(["personal", "commercial", "client", "education", "redistribution", "other"]);
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

export async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

export function renderCatalogJs(data) {
  return [
    "/* GENERADO por tools/build-catalog.mjs — no editar a mano.",
    "   Fuente: assets/catalog.json. Ejecuta: node tools/build-catalog.mjs */",
    "window.FILMIX_CATALOG = " + JSON.stringify(data, null, 2) + ";",
    ""
  ].join("\n");
}

export async function writeCatalogJs(root = ROOT) {
  const data = await readJson(path.join(root, "assets", "catalog.json"));
  await writeFile(path.join(root, "assets", "catalog.js"), renderCatalogJs(data), "utf8");
  return data;
}

export function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function today() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

export function humanizeName(file) {
  const base = path.basename(file);
  if (/^readme\.md$/i.test(base)) return "Documentación";
  return base;
}

const FORMAT_MAP = {
  ".md": "Markdown",
  ".json": "JSON",
  ".css": "CSS",
  ".js": "JavaScript",
  ".mjs": "JavaScript",
  ".html": "HTML",
  ".cube": "Cube LUT",
  ".vital": "Vital preset",
  ".txt": "Texto",
  ".svg": "SVG",
  ".png": "PNG",
  ".jpg": "JPG",
  ".jpeg": "JPG",
  ".webp": "WebP",
  ".pdf": "PDF",
  ".zip": "ZIP"
};

export function formatFor(file) {
  const ext = path.extname(file).toLowerCase();
  if (!ext) return "Archivo";
  return FORMAT_MAP[ext] || ext.replace(".", "").toUpperCase();
}
