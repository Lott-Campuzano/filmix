#!/usr/bin/env node
/* Valida el catálogo, los archivos, el registro de licencias y la sincronía
   entre catalog.json y catalog.js.

   Uso: node tools/validate.mjs [--quiet] */

import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ROOT,
  CATALOG_JSON,
  CATALOG_JS,
  GRANTS_JSON,
  CATEGORY_IDS,
  LICENSES,
  SCOPES,
  MAX_FILE_BYTES,
  readJson,
  renderCatalogJs
} from "./catalog.mjs";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VERSION_RE = /^\d+\.\d+\.\d+$/;
const LICENSE_ID_RE = /^LIC-\d{4}-\d{4}$/;

function isSafeRelative(file) {
  if (typeof file !== "string" || !file) return false;
  if (file.includes("\\") || file.includes("\0")) return false;
  if (file.startsWith("/") || /^[A-Za-z]:/.test(file)) return false;
  const normalized = path.posix.normalize(file);
  if (normalized.startsWith("../") || normalized === "..") return false;
  return normalized === file;
}

function isValidDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const date = new Date(value + "T12:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function validateProject(options = {}) {
  const root = options.root || ROOT;
  const quiet = Boolean(options.quiet);
  const errors = [];
  const warnings = [];
  const stats = { assets: 0, categories: 0, grants: 0, files: 0, bytes: 0 };

  let data;
  try {
    data = await readJson(path.join(root, "assets", "catalog.json"));
  } catch (error) {
    errors.push(`No se pudo leer assets/catalog.json: ${error.message}`);
    return { errors, warnings, stats, data: null };
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    errors.push("assets/catalog.json debe ser un objeto.");
    return { errors, warnings, stats, data: null };
  }

  if (typeof data.version !== "string" || !data.version) errors.push("catalog.version debe ser un string no vacío.");
  if (!isValidDate(data.updated)) errors.push("catalog.updated debe ser una fecha YYYY-MM-DD válida.");
  if (!Array.isArray(data.categories)) errors.push("catalog.categories debe ser un array.");
  if (!Array.isArray(data.assets)) errors.push("catalog.assets debe ser un array.");
  if (errors.length) return { errors, warnings, stats, data };

  const categoryMap = new Map();
  for (const [index, category] of data.categories.entries()) {
    const label = `categories[${index}]`;
    if (!category || typeof category !== "object") {
      errors.push(`${label} debe ser un objeto.`);
      continue;
    }
    if (!CATEGORY_IDS.has(category.id)) errors.push(`${label}.id no reconocido: ${category.id}`);
    if (categoryMap.has(category.id)) errors.push(`${label}.id duplicado: ${category.id}`);
    categoryMap.set(category.id, category);

    for (const key of ["name", "dir", "prefix", "glyph", "tagline"]) {
      if (typeof category[key] !== "string" || !category[key].trim()) {
        errors.push(`${label}.${key} debe ser un string no vacío.`);
      }
    }
    if (category.dir && !isSafeRelative(category.dir)) errors.push(`${label}.dir no es una ruta relativa segura.`);
    if (category.dir && !category.dir.startsWith("assets/")) errors.push(`${label}.dir debe vivir dentro de assets/.`);
    if (category.prefix && !ID_RE.test(category.prefix)) errors.push(`${label}.prefix debe ser un slug.`);
  }

  if (categoryMap.size !== CATEGORY_IDS.size) {
    warnings.push(`Hay ${categoryMap.size} categorías; se esperaban ${CATEGORY_IDS.size}.`);
  }
  stats.categories = categoryMap.size;

  const assetIds = new Set();
  const filePaths = new Set();

  for (const [index, asset] of data.assets.entries()) {
    const label = `assets[${index}]`;
    if (!asset || typeof asset !== "object") {
      errors.push(`${label} debe ser un objeto.`);
      continue;
    }

    if (typeof asset.id !== "string" || !ID_RE.test(asset.id)) {
      errors.push(`${label}.id debe ser un slug en minúsculas (${asset.id}).`);
    } else if (assetIds.has(asset.id)) {
      errors.push(`${label}.id duplicado: ${asset.id}`);
    } else {
      assetIds.add(asset.id);
    }

    const category = categoryMap.get(asset.category);
    if (!category) errors.push(`${label}.category no existe: ${asset.category}`);

    for (const key of ["title", "summary", "description", "licenseNote", "author"]) {
      if (typeof asset[key] !== "string" || !asset[key].trim()) {
        errors.push(`${label}.${key} debe ser un string no vacío.`);
      }
    }

    if (typeof asset.version !== "string" || !VERSION_RE.test(asset.version)) {
      errors.push(`${label}.version debe tener formato 1.0.0.`);
    }
    if (!isValidDate(asset.updated)) errors.push(`${label}.updated debe ser una fecha YYYY-MM-DD válida.`);
    if (!LICENSES.has(asset.license)) errors.push(`${label}.license no permitida: ${asset.license}`);

    if (!Array.isArray(asset.tags) || asset.tags.length === 0) {
      errors.push(`${label}.tags debe ser un array no vacío.`);
    } else if (asset.tags.some((tag) => typeof tag !== "string" || !tag.trim())) {
      errors.push(`${label}.tags contiene valores inválidos.`);
    }

    if (!Array.isArray(asset.formats) || asset.formats.length === 0) {
      errors.push(`${label}.formats debe ser un array no vacío.`);
    } else if (asset.formats.some((format) => typeof format !== "string" || !format.trim())) {
      errors.push(`${label}.formats contiene valores inválidos.`);
    }

    if (!Array.isArray(asset.files) || asset.files.length === 0) {
      errors.push(`${label}.files debe ser un array no vacío.`);
      continue;
    }

    let folder = null;

    for (const [fileIndex, file] of asset.files.entries()) {
      const fileLabel = `${label}.files[${fileIndex}]`;
      if (!file || typeof file !== "object") {
        errors.push(`${fileLabel} debe ser un objeto.`);
        continue;
      }
      if (typeof file.label !== "string" || !file.label.trim()) {
        errors.push(`${fileLabel}.label debe ser un string no vacío.`);
      }
      if (!isSafeRelative(file.path)) {
        errors.push(`${fileLabel}.path no es una ruta relativa segura: ${file.path}`);
        continue;
      }
      if (!file.path.startsWith("assets/")) {
        errors.push(`${fileLabel}.path debe empezar por assets/: ${file.path}`);
        continue;
      }
      if (category && category.dir && !file.path.startsWith(category.dir + "/")) {
        errors.push(`${fileLabel}.path debe estar dentro de ${category.dir}/: ${file.path}`);
        continue;
      }
      if (filePaths.has(file.path)) errors.push(`${fileLabel}.path está repetido en el catálogo: ${file.path}`);
      filePaths.add(file.path);

      const absolute = path.join(root, file.path);
      try {
        const info = await stat(absolute);
        if (!info.isFile()) {
          errors.push(`${fileLabel}.path no es un archivo: ${file.path}`);
        } else {
          stats.files += 1;
          stats.bytes += info.size;
          if (info.size > MAX_FILE_BYTES) {
            errors.push(`${fileLabel}.path supera 20 MB (${info.size} bytes): ${file.path}`);
          }
        }
      } catch (error) {
        errors.push(`${fileLabel}.path no existe: ${file.path}`);
      }

      if (category && category.dir) {
        const relative = file.path.slice(category.dir.length + 1);
        const top = relative.split("/")[0];
        if (!folder) folder = top;
      }
    }

    if (category && folder) {
      const readme = path.join(root, category.dir, folder, "README.md");
      try {
        const info = await stat(readme);
        if (!info.isFile()) errors.push(`${label}: falta README.md en ${category.dir}/${folder}/`);
      } catch (error) {
        errors.push(`${label}: falta README.md en ${category.dir}/${folder}/`);
      }
    }

    stats.assets += 1;
  }

  if (filePaths.size === 0) errors.push("El catálogo no declara archivos.");

  /* Sincronía catalog.json ↔ catalog.js */
  try {
    const generated = renderCatalogJs(data).replace(/\r\n/g, "\n");
    const current = (await readFile(path.join(root, "assets", "catalog.js"), "utf8")).replace(/\r\n/g, "\n");
    if (generated !== current) {
      errors.push("assets/catalog.js no está sincronizado con catalog.json. Ejecuta: node tools/build-catalog.mjs");
    }
  } catch (error) {
    errors.push(`No se pudo comprobar assets/catalog.js: ${error.message}`);
  }

  /* Registro de licencias */
  let grantsData = null;
  try {
    grantsData = await readJson(path.join(root, "data", "license-grants.json"));
    if (!grantsData || !Array.isArray(grantsData.grants)) {
      errors.push("data/license-grants.json debe tener un array grants.");
    } else {
      const grantIds = new Set();
      for (const [index, grant] of grantsData.grants.entries()) {
        const label = `grants[${index}]`;
        if (!grant || typeof grant !== "object") {
          errors.push(`${label} debe ser un objeto.`);
          continue;
        }
        if (typeof grant.id !== "string" || !LICENSE_ID_RE.test(grant.id)) {
          errors.push(`${label}.id debe tener formato LIC-AAAA-0000.`);
        } else if (grantIds.has(grant.id)) {
          errors.push(`${label}.id duplicado: ${grant.id}`);
        } else {
          grantIds.add(grant.id);
        }
        if (!assetIds.has(grant.assetId)) errors.push(`${label}.assetId no existe: ${grant.assetId}`);
        if (typeof grant.holder !== "string" || !grant.holder.trim()) errors.push(`${label}.holder está vacío.`);
        if (!SCOPES.has(grant.scope)) errors.push(`${label}.scope no permitido: ${grant.scope}`);
        if (!isValidDate(grant.issued)) errors.push(`${label}.issued debe ser una fecha válida.`);
        if (grant.public !== undefined && typeof grant.public !== "boolean") {
          errors.push(`${label}.public debe ser booleano.`);
        }
      }
      stats.grants = grantsData.grants.length;
    }
  } catch (error) {
    errors.push(`No se pudo leer data/license-grants.json: ${error.message}`);
  }

  if (!quiet) {
    console.log("");
    console.log("Filmix · validación del catálogo");
    console.log("────────────────────────────────");
    console.log(`assets      ${stats.assets}`);
    console.log(`categorías  ${stats.categories}`);
    console.log(`archivos    ${stats.files}`);
    console.log(`licencias   ${stats.grants}`);
    console.log(`peso        ${(stats.bytes / 1024).toFixed(1)} KB`);
    if (warnings.length) {
      console.log("");
      console.log("Avisos:");
      warnings.forEach((warning) => console.log(`  ! ${warning}`));
    }
    if (errors.length) {
      console.log("");
      console.log("Errores:");
      errors.forEach((error) => console.log(`  ✗ ${error}`));
      console.log("");
      console.log("Validación fallida.");
    } else {
      console.log("");
      console.log("OK · catálogo válido.");
    }
  }

  return { errors, warnings, stats, data, grants: grantsData };
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  const result = await validateProject({ quiet: process.argv.includes("--quiet") });
  process.exit(result.errors.length ? 1 : 0);
}
