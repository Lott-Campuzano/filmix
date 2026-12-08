#!/usr/bin/env node
/* Publicador de Filmix — solo para el owner.

   Añade un asset, actualiza el catálogo, valida y opcionalmente hace commit/push.
   También emite licencias en data/license-grants.json.

   Ejemplos:
     node tools/publish.mjs --category vital --title "Neon Drift" \
       --summary "Bajo synthwave" --files ./mi-preset/README.md,./mi-preset/preset.json \
       --license CC0-1.0 --tags bass,synthwave --commit

     node tools/publish.mjs license --asset vital-neon-drift \
       --holder "Estudio Demo" --scope commercial --project "Cortometraje" --commit

   Sin argumentos abre un asistente interactivo. */

import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import {
  ROOT,
  CATALOG_JSON,
  GRANTS_JSON,
  LICENSES,
  SCOPES,
  MAX_FILE_BYTES,
  readJson,
  writeCatalogJs,
  slugify,
  today,
  humanizeName,
  formatFor
} from "./catalog.mjs";
import { validateProject } from "./validate.mjs";

const HELP = `
Filmix · publicador del owner

Uso:
  node tools/publish.mjs [opciones]                 Añadir un asset
  node tools/publish.mjs license [opciones]         Registrar una licencia

Opciones de asset:
  --category <id>        vital | affinity | davinci-resolve | web-components
  --title <texto>        Título del recurso
  --summary <texto>      Resumen corto para la tarjeta
  --description <texto>  Descripción larga (por defecto: summary)
  --files <a,b,...>      Archivos a publicar (rutas locales)
  --readme <ruta>        README.md propio (opcional)
  --license <id>         CC0-1.0 | MIT | CC-BY-4.0 | CUSTOM (por defecto CC0-1.0)
  --license-note <txt>   Nota de licencia (por defecto: texto estándar)
  --tags <a,b>           Etiquetas (por defecto: id de categoría)
  --version <x.y.z>      Versión (por defecto 1.0.0)
  --author <texto>       Autor (por defecto Filmix)
  --slug <slug>          Carpeta e id (por defecto: título)
  --id <slug>            ID completo del asset (por defecto: prefijo-slug)
  --force                Permite escribir en una carpeta existente
  --dry-run              Muestra el plan sin escribir nada

Opciones de licencia:
  --asset <id>           Asset licenciado
  --holder <texto>       Titular de la licencia
  --scope <tipo>         personal | commercial | client | education | redistribution | other
  --project <texto>      Proyecto
  --notes <texto>        Notas internas
  --issued <YYYY-MM-DD>  Fecha (por defecto: hoy)
  --private              No mostrar el titular en el sitio
  --id <LIC-AAAA-0000>   ID manual

Opciones comunes:
  --commit               git add + git commit
  --push                 git push (implica que ya existe commit)
  --help                 Muestra esta ayuda

El publicador valida el catálogo antes de confirmar. Si la validación falla,
restaura catalog.json y catalog.js.
`;

const BOOLEAN_FLAGS = new Set([
  "commit", "push", "dry-run", "force", "private", "public", "help"
]);

const LICENSE_NOTES = {
  "CC0-1.0": "Recurso original dedicado al dominio público. Úsalo, modifícalo y compártelo sin pedir permiso.",
  "MIT": "Código bajo MIT. Conserva el aviso de licencia al redistribuirlo.",
  "CC-BY-4.0": "Recurso original bajo CC BY 4.0. Se permite el uso con atribución razonable.",
  "CUSTOM": "Licencia a medida. Revisa los términos acordados con el owner antes de usar el recurso."
};

function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const equals = arg.indexOf("=");
      const key = (equals >= 0 ? arg.slice(2, equals) : arg.slice(2)).trim();
      if (!key) continue;
      if (equals >= 0) {
        flags[key] = arg.slice(equals + 1);
      } else if (BOOLEAN_FLAGS.has(key)) {
        flags[key] = true;
      } else if (argv[i + 1] && !argv[i + 1].startsWith("--")) {
        flags[key] = argv[++i];
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function fail(message) {
  console.error("");
  console.error("✗ " + message);
  process.exit(1);
}

function warn(message) {
  console.warn("! " + message);
}

function assertAllowed(value, set, label) {
  if (!set.has(value)) {
    fail(`${label} no válido: "${value}". Valores: ${Array.from(set).join(", ")}`);
  }
}

function splitList(value) {
  if (!value) return [];
  return String(value).split(",").map((item) => item.trim()).filter(Boolean);
}

function safeFileName(name) {
  const base = path.basename(name).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const cleaned = base
    .replace(/\s+/g, "-")
    .replace(/[^A-Za-z0-9._-]/g, "")
    .replace(/^-+|-+$/g, "");
  if (!cleaned) return "archivo";
  if (cleaned.toLowerCase() === "readme.md") return "README.md";
  return cleaned;
}

function git(args) {
  const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || "git falló").trim());
  }
  return result.stdout.trim();
}

function runGitFlow(flags, message) {
  if (!flags.commit && !flags.push) return;
  const inside = spawnSync("git", ["rev-parse", "--is-inside-work-tree"], { cwd: ROOT, encoding: "utf8" });
  if (inside.status !== 0) fail("Este directorio no es un repositorio git. Ejecuta git init primero.");

  if (flags.commit) {
    console.log("→ git add -A");
    git(["add", "-A"]);
    console.log("→ git commit");
    git(["commit", "-m", message]);
    console.log("  commit creado: " + message);
  }
  if (flags.push) {
    console.log("→ git push");
    git(["push"]);
    console.log("  push completado");
  }
}

function readmeTemplate(asset, fileNames) {
  return [
    "# " + asset.title,
    "",
    asset.summary,
    "",
    asset.description !== asset.summary ? asset.description + "\n" : "",
    "## Archivos",
    "",
    ...fileNames.map((name) => "- `" + name + "`"),
    "",
    "## Licencia",
    "",
    asset.licenseNote,
    "",
    "Publicado con Filmix. Si necesitas otros términos, abre una solicitud de licencia.",
    ""
  ].filter((line) => line !== undefined).join("\n");
}

function nextLicenseId(grants, issued) {
  const year = String(issued).slice(0, 4);
  let max = 0;
  for (const grant of grants) {
    const match = /^LIC-(\d{4})-(\d{4})$/.exec(grant.id || "");
    if (match && match[1] === year) max = Math.max(max, Number(match[2]));
  }
  return `LIC-${year}-${String(max + 1).padStart(4, "0")}`;
}

async function publishAsset(flags, ask, rlState) {
  const data = await readJson(CATALOG_JSON);
  const categoryId = flags.category || await ask("Categoría (vital, affinity, davinci-resolve, web-components)", "vital");
  assertAllowed(String(categoryId), new Set(data.categories.map((category) => category.id)), "Categoría");
  const category = data.categories.find((item) => item.id === categoryId);

  const title = flags.title || await ask("Título del recurso");
  if (!title) fail("Falta --title.");
  if (title.length > 80) fail("El título no puede superar 80 caracteres.");

  const summary = flags.summary || await ask("Resumen corto (para la tarjeta)");
  if (!summary) fail("Falta --summary.");
  if (summary.length > 220) warn("El resumen es largo; la tarjeta lo recortará visualmente.");

  let inputs = splitList(flags.files);
  if (!inputs.length) {
    const answer = await ask("Archivos separados por coma");
    inputs = splitList(answer);
  }
  if (!inputs.length) fail("Falta --files.");

  const slug = slugify(flags.slug || title);
  if (!slug) fail("El título no produce un slug válido. Usa --slug.");
  const id = flags.id ? String(flags.id) : `${category.prefix}-${slug}`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) fail("El id debe ser un slug en minúsculas.");
  if (data.assets.some((asset) => asset.id === id)) fail(`Ya existe un asset con id "${id}".`);

  const folder = `${category.dir}/${slug}`;
  const absoluteFolder = path.join(ROOT, folder);

  let folderExists = false;
  try {
    folderExists = (await stat(absoluteFolder)).isDirectory();
  } catch (error) {
    folderExists = false;
  }
  if (folderExists && !flags.force) {
    fail(`La carpeta ${folder} ya existe. Usa --force para escribir en ella.`);
  }

  const files = [];
  const labels = [];
  const seenNames = new Set();

  for (const input of inputs) {
    const absolute = path.resolve(process.cwd(), input);
    let info;
    try {
      info = await stat(absolute);
    } catch (error) {
      fail(`No existe el archivo: ${input}`);
    }
    if (!info.isFile()) fail(`No es un archivo: ${input}`);
    if (info.size > MAX_FILE_BYTES) fail(`El archivo supera 20 MB: ${input}`);

    const name = safeFileName(absolute);
    if (seenNames.has(name)) fail(`Dos archivos acaban con el mismo nombre: ${name}`);
    seenNames.add(name);
    files.push({ source: absolute, name, size: info.size });
    labels.push(name);
  }

  let readmeSource = flags.readme ? path.resolve(process.cwd(), flags.readme) : null;
  if (readmeSource) {
    try {
      const info = await stat(readmeSource);
      if (!info.isFile()) fail(`El README no es un archivo: ${flags.readme}`);
    } catch (error) {
      fail(`No existe el README: ${flags.readme}`);
    }
    if (seenNames.has("README.md")) fail("Ya hay un README.md entre los archivos; quita --readme.");
    seenNames.add("README.md");
  }

  const license = String(flags.license || "CC0-1.0");
  assertAllowed(license, LICENSES, "Licencia");
  const description = String(flags.description || summary);
  const author = String(flags.author || "Filmix");
  const version = String(flags.version || "1.0.0");
  if (!/^\d+\.\d+\.\d+$/.test(version)) fail("La versión debe tener formato 1.0.0.");

  const tags = splitList(flags.tags);
  if (!tags.length) tags.push(category.id);
  const formats = Array.from(new Set(files.map((file) => formatFor(file.name))));

  const asset = {
    id,
    title: String(title),
    category: category.id,
    summary: String(summary),
    description,
    tags,
    formats,
    license,
    licenseNote: String(flags["license-note"] || LICENSE_NOTES[license]),
    version,
    updated: today(),
    author,
    files: [],
    links: []
  };

  const date = today();
  data.version = date.replace(/-/g, ".");
  data.updated = date;
  data.assets.push(asset);

  if (flags["dry-run"]) {
    console.log("");
    console.log("Plan de publicación (dry run)");
    console.log("──────────────────────────────");
    console.log(`id        ${id}`);
    console.log(`carpeta   ${folder}`);
    console.log(`licencia  ${license}`);
    console.log(`archivos  ${files.length}${readmeSource ? " + README" : ""}`);
    files.forEach((file) => console.log(`  · ${file.name} (${(file.size / 1024).toFixed(1)} KB)`));
    console.log("");
    console.log("No se escribió nada.");
    return;
  }

  console.log("");
  console.log(`Publicando ${id}`);
  console.log("──────────────────────────────");
  await mkdir(absoluteFolder, { recursive: true });

  for (const file of files) {
    const target = path.join(absoluteFolder, file.name);
    await copyFile(file.source, target);
    asset.files.push({
      label: humanizeName(file.name),
      path: `${folder}/${file.name}`
    });
    console.log(`  + ${folder}/${file.name}`);
  }

  if (readmeSource) {
    await copyFile(readmeSource, path.join(absoluteFolder, "README.md"));
    console.log(`  + ${folder}/README.md`);
  } else if (!seenNames.has("README.md")) {
    await writeFile(
      path.join(absoluteFolder, "README.md"),
      readmeTemplate(asset, labels),
      "utf8"
    );
    console.log(`  + ${folder}/README.md (generado)`);
  }

  if (!asset.files.some((file) => /\/README\.md$/i.test(file.path))) {
    asset.files.unshift({ label: "Documentación", path: `${folder}/README.md` });
  }
  if (!asset.files.length) fail("El asset no tiene archivos.");

  const originalCatalog = await readFile(CATALOG_JSON, "utf8");
  let originalJs = "";
  try {
    originalJs = await readFile(path.join(ROOT, "assets", "catalog.js"), "utf8");
  } catch (error) {
    originalJs = "";
  }

  try {
    await writeFile(CATALOG_JSON, JSON.stringify(data, null, 2) + "\n", "utf8");
    await writeCatalogJs();
    const result = await validateProject({ quiet: true });
    if (result.errors.length) {
      throw new Error("Validación fallida:\n  - " + result.errors.join("\n  - "));
    }
  } catch (error) {
    await writeFile(CATALOG_JSON, originalCatalog, "utf8");
    if (originalJs) await writeFile(path.join(ROOT, "assets", "catalog.js"), originalJs, "utf8");
    fail(error.message + "\n  catálogo restaurado; los archivos copiados permanecen en " + folder);
  }

  console.log("");
  console.log("OK · asset publicado y catálogo validado.");
  console.log(`Ficha local: ${folder}/README.md`);
  console.log(`Siguiente: node tools/build-catalog.mjs (ya hecho)`);
  console.log(`GitHub: https://github.com/TU-USUARIO/filmix/tree/main/${folder}`);
  console.log("");
  runGitFlow(flags, `asset: añade ${id}`);

  if (!flags.commit) {
    console.log("Sin commit. Revisa los cambios y luego:");
    console.log(`  git add -A && git commit -m "asset: añade ${id}"`);
  }
}

async function issueLicense(flags, ask) {
  const data = await readJson(CATALOG_JSON);
  const grantsData = await readJson(GRANTS_JSON);

  const assetId = flags.asset || await ask("ID del asset (ej. vital-neon-drift)");
  if (!assetId) fail("Falta --asset.");
  const asset = data.assets.find((item) => item.id === assetId);
  if (!asset) fail(`No existe el asset "${assetId}".`);

  const holder = flags.holder || await ask("Titular de la licencia");
  if (!holder) fail("Falta --holder.");

  const scope = String(flags.scope || "commercial");
  assertAllowed(scope, SCOPES, "Scope");

  const issued = String(flags.issued || today());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issued)) fail("La fecha debe ser YYYY-MM-DD.");

  const id = String(flags.id || nextLicenseId(grantsData.grants, issued));
  if (!/^LIC-\d{4}-\d{4}$/.test(id)) fail("El id debe tener formato LIC-AAAA-0000.");
  if (grantsData.grants.some((grant) => grant.id === id)) fail(`Ya existe la licencia "${id}".`);

  const isPublic = !flags.private;
  const grant = {
    id,
    assetId,
    holder: isPublic ? String(holder) : "Titular privado",
    scope,
    project: String(flags.project || ""),
    notes: String(flags.notes || ""),
    issued,
    public: isPublic
  };

  grantsData.grants.push(grant);
  grantsData.updated = today();

  if (flags["dry-run"]) {
    console.log("");
    console.log("Plan de licencia (dry run)");
    console.log("──────────────────────────");
    console.log(JSON.stringify(grant, null, 2));
    console.log("");
    console.log("No se escribió nada.");
    return;
  }

  const original = await readFile(GRANTS_JSON, "utf8");
  try {
    await writeFile(GRANTS_JSON, JSON.stringify(grantsData, null, 2) + "\n", "utf8");
    const result = await validateProject({ quiet: true });
    if (result.errors.length) {
      throw new Error("Validación fallida:\n  - " + result.errors.join("\n  - "));
    }
  } catch (error) {
    await writeFile(GRANTS_JSON, original, "utf8");
    fail(error.message + "\n  registro restaurado");
  }

  console.log("");
  console.log(`OK · licencia ${id} registrada para ${asset.title}.`);
  console.log(`Titular: ${grant.holder} · ${scope} · ${issued}`);
  if (!grant.public) {
    console.log("Modo privado: se guardará como «Titular privado». El JSON del repo es público;");
    console.log("si necesitas el nombre real, guárdalo fuera del repositorio o en el issue.");
  }
  console.log("");
  runGitFlow(flags, `license(${assetId}): añade ${id}`);
}

async function main() {
  const { flags, positional } = parseArgs(process.argv.slice(2));
  if (flags.help || positional[0] === "help") {
    console.log(HELP);
    return;
  }

  let rl = null;
  let rlState = null;
  const ask = async (question, fallback) => {
    if (!stdin.isTTY) {
      throw new Error(`Falta un valor para "${question}" y no hay terminal interactiva.`);
    }
    if (!rl) {
      rl = readline.createInterface({ input: stdin, output: stdout });
      rlState = rl;
    }
    const suffix = fallback ? ` [${fallback}]` : "";
    const answer = (await rl.question(`${question}${suffix}: `)).trim();
    return answer || fallback || "";
  };

  try {
    if (positional[0] === "license") {
      await issueLicense(flags, ask);
    } else {
      await publishAsset(flags, ask, rlState);
    }
  } catch (error) {
    fail(error.message);
  } finally {
    if (rl) rl.close();
  }
}

main();
