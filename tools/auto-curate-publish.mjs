#!/usr/bin/env node
/**
 * FLMX — Pipeline autónomo de curación, seguridad anti-malware y publicación.
 *
 * Lee los candidatos generados por `tools/discover-daily.mjs` en `tools/inbox/queue.json`,
 * aplica 6 capas estrictas de integridad, licencias abiertas SPDX, defensa anti-malware/URL,
 * puntuación de calidad (>= 80/100), límite de radio de impacto por ejecución y escritura
 * atómica con reversión garantizada ante cualquier error de validación.
 *
 * Uso:
 *   node tools/auto-curate-publish.mjs
 *   node tools/auto-curate-publish.mjs --dry-run --skip-network
 *   node tools/auto-curate-publish.mjs --max-promote 25 --min-score 80
 *
 * Variables de entorno:
 *   FLMX_MAX_PROMOTE   Máximo de altas por ejecución (por defecto 25, rango 1..100)
 *   FLMX_MIN_SCORE     Puntuación mínima de curación 0..100 (por defecto 80)
 *   FLMX_INBOX_DIR     Carpeta de entrada/salida del inbox (por defecto tools/inbox)
 *   GITHUB_STEP_SUMMARY Ruta al resumen Markdown en GitHub Actions
 */

import crypto from "node:crypto";
import { existsSync } from "node:fs";
import { appendFile, mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CATALOG_JSON, ROOT, isHttpsUrl, readLicenseIds, slugify } from "./catalog.mjs";
import { validateProject } from "./validate.mjs";
import { hasDoubleExtension, isSafePublicUrl } from "./behemoth/bin/scan-malware.mjs";

const USER_AGENT = "FLMX-AutoCurate/1.0 (+https://github.com/Lott-Campuzano/filmix)";
const HTTP_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 4;

/* — Licencias abiertas SPDX admitidas (alineadas con src/lib/licenses.ts) — */

const LICENSE_ALIASES = new Map([
  ["mit", "MIT"],
  ["mit-0", "MIT"],
  ["isc", "ISC"],
  ["0bsd", "0BSD"],
  ["bsd-2-clause", "BSD-2-Clause"],
  ["bsd-3-clause", "BSD-3-Clause"],
  ["apache-2.0", "Apache-2.0"],
  ["apache2", "Apache-2.0"],
  ["apache", "Apache-2.0"],
  ["bsl-1.0", "BSL-1.0"],
  ["boost", "BSL-1.0"],
  ["unlicense", "Unlicense"],
  ["cc0-1.0", "CC0-1.0"],
  ["cc0", "CC0-1.0"],
  ["public-domain", "PUBLIC-DOMAIN"],
  ["zlib", "Zlib"],
  ["zlib-acknowledgement", "Zlib"],
  ["ofl-1.1", "OFL-1.1"],
  ["ofl", "OFL-1.1"],
  ["cc-by-3.0", "CC-BY-3.0"],
  ["cc-by-4.0", "CC-BY-4.0"],
  ["cc-by-sa-4.0", "CC-BY-SA-4.0"],
  ["gpl-2.0", "GPL-2.0"],
  ["gpl-2.0-only", "GPL-2.0"],
  ["gpl-2.0-or-later", "GPL-2.0"],
  ["gpl-3.0", "GPL-3.0"],
  ["gpl-3.0-only", "GPL-3.0"],
  ["gpl-3.0-or-later", "GPL-3.0"],
  ["lgpl-2.1", "LGPL-2.1"],
  ["lgpl-2.1-only", "LGPL-2.1"],
  ["lgpl-2.1-or-later", "LGPL-2.1"],
  ["lgpl-3.0", "LGPL-3.0"],
  ["lgpl-3.0-only", "LGPL-3.0"],
  ["lgpl-3.0-or-later", "LGPL-3.0"],
  ["agpl-3.0", "AGPL-3.0"],
  ["agpl-3.0-only", "AGPL-3.0"],
  ["agpl-3.0-or-later", "AGPL-3.0"],
  ["mpl-2.0", "MPL-2.0"],
  ["epl-2.0", "EPL-2.0"],
  ["eupl-1.2", "EUPL-1.2"],
]);

const LICENSE_NOTES = {
  "CC0-1.0": "Dominio público voluntario (CC0 1.0): uso, adaptación y redistribución sin restricciones.",
  "PUBLIC-DOMAIN": "Dominio público sin restricciones conocidas de copyright.",
  MIT: "MIT: uso, modificación y redistribución conservando el aviso de copyright y la licencia.",
  ISC: "ISC: licencia permisiva equivalente a MIT conservando el aviso de copyright.",
  "0BSD": "0BSD: licencia permisiva sin obligación de conservar aviso.",
  Unlicense: "The Unlicense: obra dedicada al dominio público sin atribución obligatoria.",
  Zlib: "zlib License: uso y redistribución permisivos conservando el aviso original.",
  "BSL-1.0": "Boost Software License 1.0: licencia permisiva para librerías y código fuente.",
  "EPL-2.0": "Eclipse Public License 2.0: copyleft débil por archivo.",
  "EUPL-1.2": "EUPL 1.2: licencia copyleft europea compatible con licencias libres.",
  "Apache-2.0": "Apache 2.0: uso comercial y modificación con avisos de licencia y patentes.",
  "BSD-2-Clause": "BSD 2-Clause: redistribución permitida conservando copyright y licencia.",
  "BSD-3-Clause": "BSD 3-Clause: redistribución permitida sin uso promocional del nombre del autor.",
  "OFL-1.1": "SIL Open Font License 1.1: fuente libre para uso comercial y derivación abierta.",
  "CC-BY-3.0": "CC BY 3.0: uso y adaptación con atribución al autor original.",
  "CC-BY-4.0": "CC BY 4.0: uso y adaptación con atribución razonable al autor original.",
  "CC-BY-SA-4.0": "CC BY-SA 4.0: uso y adaptación compartiendo derivados bajo la misma licencia.",
  "GPL-2.0": "GNU GPL 2.0: software libre con copyleft fuerte.",
  "GPL-3.0": "GNU GPL 3.0: software libre con copyleft fuerte.",
  "LGPL-2.1": "GNU LGPL 2.1: copyleft débil para librerías abiertas.",
  "LGPL-3.0": "GNU LGPL 3.0: copyleft débil para librerías abiertas.",
  "MPL-2.0": "Mozilla Public License 2.0: copyleft por archivo.",
  "AGPL-3.0": "GNU AGPL 3.0: copyleft fuerte también en uso como servicio en red.",
};

/* — Reglas de seguridad, anti-malware, integridad y política — */

const CONTROL_OR_CORRUPT_RE = /[\u0000-\u001f\u007f\uFFFD]/;
const SPOOFING_UNICODE_RE = /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/;
const XSS_INJECTION_RE =
  /<\s*\/?\s*(?:script|iframe|object|embed|svg|img|style|link|meta|form|base|applet)\b|javascript\s*:|vbscript\s*:|data\s*:\s*(?:text\/html|application\/|image\/svg)|\bon(?:error|load|click|mouseover|focus|blur|submit|change|input|keydown|keyup|pointerdown)\s*=|\beval\s*\(|document\.cookie|window\.location/i;

const LICENSE_TRAP_RE =
  /\b(non[- ]?commercial|nc-only|cc[- ]?by[- ]?nc|proprietary|all rights reserved|trialware|shareware|free trial|paid license|commercial license required|enterprise only|freemium|paywall|license key required|enter your email|email to download|sign up to download|login required|account required|subscribe to download|waitlist|demo only|crack|keygen|nulled|warez)\b/i;

const FORBIDDEN_BRAND_RE = /\bFilmix\b|\bTienda Abierta\b|\bOpenCreativa\b|\bFX\b/;
const FORBIDDEN_BRAND_LOOSE_RE = /tienda abierta|opencreativa/i;
const BANNED_CLOSED_APP_RE = /\bnuke\b/i;
const BANNED_CLOSED_DOMAIN_RE = /(?:affinity\.serif\.com|blackmagicdesign\.com)/i;

const OFFTOPIC_AI_RE =
  /\b(ai[- ]agents?|agent skills?|claude skills?|agentic|agent-native|llm|llms|mcp(?:[- ]server)?|prompt[- ]engineering|chatgpt|claude[- ]code|codex|vibe[- ]coding|agent harness|rag pipeline|vector database|machine learning|deep learning|neural networks?|fine-tuning|observability|telemetry|kubernetes|server monitoring|uptime monitoring|time series database|container orchestration|security scanner|vulnerability scanner|xss sanitizer)\b/i;
const OFFTOPIC_TOPICS = new Set([
  "ai-agents",
  "ai-agent",
  "agent-skills",
  "claude-skills",
  "agentic-ai",
  "llm",
  "llms",
  "mcp",
  "mcp-server",
  "prompt-engineering",
  "chatgpt",
  "claude-code",
  "codex",
  "openai",
  "langchain",
  "rag",
  "vector-database",
  "vibe-coding",
  "observability",
  "monitoring",
  "telemetry",
  "kubernetes",
  "k8s",
  "devops",
  "security-tools",
  "xss",
  "sanitizer",
]);

const RAW_IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const NUMERIC_IP_RE = /^(?:\d+|0x[0-9a-f]+)$/i;
const PRIVATE_V4_RE =
  /^(?:0\.|10\.|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|127\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|192\.0\.0\.|192\.0\.2\.|192\.168\.|198\.(?:18|19)\.|198\.51\.100\.|203\.0\.113\.|224\.|225\.|226\.|227\.|228\.|229\.|23\d\.|24\d\.|25[0-5]\.)/;

const SHORTENER_HOSTS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "cutt.ly",
  "rb.gy",
  "is.gd",
  "shorturl.at",
  "ow.ly",
  "rebrand.ly",
  "tiny.cc",
  "buff.ly",
  "adf.ly",
  "bit.do",
  "v.gd",
  "s.id",
  "lnkd.in",
  "shrtco.de",
  "t.ly",
  "short.io",
  "bl.ink",
  "clck.ru",
  "soo.gd",
  "mcaf.ee",
  "qr.ae",
]);

const PASTE_AND_DROP_HOSTS = new Set([
  "pastebin.com",
  "hastebin.com",
  "ghostbin.com",
  "paste.ee",
  "dpaste.org",
  "dpaste.com",
  "rentry.co",
  "rentry.org",
  "anonfiles.com",
  "mega.nz",
  "mediafire.com",
  "zippyshare.com",
  "wetransfer.com",
  "sendspace.com",
  "transfer.sh",
  "file.io",
  "catbox.moe",
  "litterbox.catbox.moe",
  "0x0.st",
  "gofile.io",
  "pixeldrain.com",
  "dropboxusercontent.com",
  "discord.gg",
  "cdn.discordapp.com",
  "t.me",
  "telegram.me",
]);

const EXECUTABLE_EXT_RE =
  /\.(?:exe|msi|msix|dmg|pkg|apk|bat|cmd|ps1|sh|bash|zsh|scr|vbs|vbe|jse|wsf|wsh|hta|jar|dll|sys|drv|com|cpl|pif|iso|img|rar|7z|deb|rpm|appimage|elf|bin|run|php|jsp|asp|aspx)(?:$|[?#])/i;

const DIRECT_SCRIPT_EXT_RE = /\.(?:js|mjs|cjs)(?:$|[?#])/i;

const REGISTRY_PKG_HOSTS = new Set([
  "github.com",
  "opengraph.githubassets.com",
  "gitlab.com",
  "codeberg.org",
  "npmjs.com",
  "open-vsx.org",
]);

const DANGEROUS_CONTENT_TYPES = new Set([
  "application/x-msdownload",
  "application/x-dosexec",
  "application/x-executable",
  "application/vnd.microsoft.portable-executable",
  "application/x-sh",
  "application/x-shellscript",
  "application/x-bat",
  "application/x-msi",
  "application/x-apple-diskimage",
  "application/vnd.android.package-archive",
  "application/java-archive",
  "application/x-mach-binary",
  "application/x-elf",
  "application/x-sharedlib",
  "application/x-csh",
  "application/octet-stream",
]);

const TRUSTED_OPEN_HOSTS = new Set([
  "github.com",
  "gitlab.com",
  "codeberg.org",
  "npmjs.com",
  "registry.npmjs.org",
  "open-vsx.org",
  "fonts.google.com",
  "fontsource.org",
  "wikimedia.org",
  "commons.wikimedia.org",
  "polyhaven.com",
  "ambientcg.com",
  "kenney.nl",
  "opengameart.org",
  "freesound.org",
  "blender.org",
  "krita.org",
  "inkscape.org",
  "godotengine.org",
  "freedesktop.org",
  "gnu.org",
  "apache.org",
  "mozilla.org",
  "khronos.org",
]);

const CATEGORY_KEYWORDS = {
  fonts: ["font", "fonts", "typeface", "typography", "webfont", "glyph", "opentype", "woff2", "variable-font", "lettering"],
  audio: ["audio", "music", "synth", "synthesizer", "dsp", "midi", "sound", "daw", "waveform", "web-audio", "webaudio", "sfx", "vst", "sampler", "tracker"],
  video: ["video", "ffmpeg", "subtitle", "subtitles", "caption", "codec", "screen", "recorder", "gif", "transcode", "timeline", "footage", "libav", "streaming"],
  color: ["color", "colors", "colour", "palette", "palettes", "gradient", "oklch", "colormap", "lut", "color-picker", "contrast", "hsl", "rgb"],
  textures: ["texture", "textures", "pbr", "hdri", "material", "materials", "procedural", "noise", "shader", "shaders", "voxel", "mesh", "3d-model", "gltf", "terrain"],
  stock: ["stock", "photo", "photos", "public-domain", "cc0", "clipart", "open-access", "archive", "wikimedia", "free-images"],
  extensions: ["vscode", "extension", "extensions", "open-vsx", "plugin", "theme", "linter", "formatter", "intellisense", "language-server", "ide"],
  tools: ["tool", "tools", "editor", "cad", "desktop", "devtools", "diagram", "diagrams", "whiteboard", "markdown", "notes", "converter", "cli"],
  design: ["design", "icon", "icons", "svg", "illustration", "vector", "drawing", "ui", "ux", "3d", "canvas", "graphics", "photo", "pixel-art", "mockup", "chart", "charts"],
  code: ["library", "framework", "sdk", "webgl", "webgpu", "threejs", "animation", "animations", "css", "tailwind", "component", "components", "creative-coding", "dataviz", "canvas"],
};

const CATEGORY_META = {
  fonts: {
    previewKind: "type",
    palette: ["#0b0b0c", "#f4f1e9", "#c8ff3d"],
    defaultFormats: ["OTF", "TTF", "WOFF2"],
    defaultPlatforms: ["Web", "Windows", "macOS", "Linux"],
    defaultCompatibility: ["CSS", "Escritorio", "Web"],
  },
  video: {
    previewKind: "frames",
    palette: ["#17121a", "#f4eff5", "#7c5a86"],
    defaultFormats: ["Código fuente", "Video"],
    defaultPlatforms: ["Windows", "macOS", "Linux"],
    defaultCompatibility: ["Postproducción", "Flujo audiovisual"],
  },
  audio: {
    previewKind: "wave",
    palette: ["#1a1210", "#f6efe6", "#c4472c"],
    defaultFormats: ["Código fuente", "Audio"],
    defaultPlatforms: ["Windows", "macOS", "Linux"],
    defaultCompatibility: ["Audio digital", "Producción sonora"],
  },
  color: {
    previewKind: "swatch",
    palette: ["#11161c", "#eef2f4", "#3c6e8f"],
    defaultFormats: ["Código fuente", "Paletas"],
    defaultPlatforms: ["Web", "Windows", "macOS", "Linux"],
    defaultCompatibility: ["Diseño visual", "Colorimetría"],
  },
  textures: {
    previewKind: "mesh",
    palette: ["#121712", "#eef1e6", "#5f7d4f"],
    defaultFormats: ["Código fuente", "3D"],
    defaultPlatforms: ["Windows", "macOS", "Linux"],
    defaultCompatibility: ["Flujos 3D", "Render PBR"],
  },
  design: {
    previewKind: "grid",
    palette: ["#11161c", "#eef2f4", "#3c6e8f"],
    defaultFormats: ["SVG", "Código fuente"],
    defaultPlatforms: ["Web", "Windows", "macOS", "Linux"],
    defaultCompatibility: ["Diseño gráfico", "Interfaces"],
  },
  extensions: {
    previewKind: "icons",
    palette: ["#0b0b0c", "#f4f1e9", "#c8ff3d"],
    defaultFormats: ["VSIX", "Open VSX"],
    defaultPlatforms: ["VS Code", "VSCodium"],
    defaultCompatibility: ["Editor de código", "Open VSX"],
  },
  code: {
    previewKind: "code",
    palette: ["#11161c", "#eef2f4", "#3c6e8f"],
    defaultFormats: ["Código fuente", "Web"],
    defaultPlatforms: ["Web", "Node.js"],
    defaultCompatibility: ["Navegador", "Node.js"],
  },
  stock: {
    previewKind: "grid",
    palette: ["#0f0817", "#f3ecff", "#a78bfa"],
    defaultFormats: ["Web", "Descarga"],
    defaultPlatforms: ["Web"],
    defaultCompatibility: ["Navegador", "Archivo abierto"],
  },
  tools: {
    previewKind: "grid",
    palette: ["#1a1210", "#f6efe6", "#c4472c"],
    defaultFormats: ["Standalone", "Código fuente"],
    defaultPlatforms: ["Windows", "macOS", "Linux"],
    defaultCompatibility: ["Escritorio", "Flujo creativo"],
  },
};

/* — Utilidades de parsing y sanitización — */

export function sha256Buffer(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

function parseCliArgs(argv = process.argv.slice(2)) {
  const readFlag = (name) => {
    const eq = argv.find((arg) => arg.startsWith(`${name}=`));
    if (eq) return eq.slice(name.length + 1);
    const idx = argv.indexOf(name);
    if (idx !== -1 && argv[idx + 1] && !argv[idx + 1].startsWith("--")) {
      return argv[idx + 1];
    }
    return "";
  };

  const dryRun = argv.includes("--dry-run") || process.env.FLMX_DRY_RUN === "1" || process.env.FLMX_DRY_RUN === "true";
  const skipNetwork = argv.includes("--skip-network") || process.env.FLMX_SKIP_NETWORK === "1";
  const quiet = argv.includes("--quiet");

  const rawMax = readFlag("--max-promote") || process.env.FLMX_MAX_PROMOTE || "25";
  const maxPromote = Math.max(1, Math.min(100, Math.floor(Number(rawMax) || 25)));

  const rawMinScore = readFlag("--min-score") || process.env.FLMX_MIN_SCORE || "80";
  const minScore = Math.max(0, Math.min(100, Number(rawMinScore) || 80));

  const inboxDir = path.resolve(ROOT, readFlag("--inbox") || process.env.FLMX_INBOX_DIR || "tools/inbox");

  return { dryRun, skipNetwork, quiet, maxPromote, minScore, inboxDir };
}

function normalizeText(value, max = 320) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function normalizeLicenseId(raw, allowedLicenses) {
  if (typeof raw !== "string") return { ok: false, reason: "license_missing_or_ambiguous" };
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) return { ok: false, reason: "license_missing_or_ambiguous" };
  if (/\b(?:or|and|with|noassertion|other|unlicensed|proprietary|see license)\b/i.test(cleaned)) {
    return { ok: false, reason: "license_missing_or_ambiguous" };
  }
  const canonical = LICENSE_ALIASES.get(cleaned.toLowerCase()) || (allowedLicenses.has(cleaned) ? cleaned : null);
  if (!canonical || !allowedLicenses.has(canonical)) {
    return { ok: false, reason: "license_not_in_open_registry" };
  }
  return { ok: true, license: canonical };
}

export function parseGitHubRepo(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "github.com") return "";
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return "";
    return `${parts[0]}/${parts[1].replace(/\.git$/i, "")}`.toLowerCase();
  } catch {
    return "";
  }
}

function parseGitHubRepoCasePreserving(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "github.com") return "";
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return "";
    return `${parts[0]}/${parts[1].replace(/\.git$/i, "")}`;
  } catch {
    return "";
  }
}

export function npmNameFromUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    if (host !== "npmjs.com" && host !== "registry.npmjs.org") return "";
    const match = url.pathname.match(/\/package\/(.+?)\/?$/);
    return match ? decodeURIComponent(match[1]).toLowerCase() : "";
  } catch {
    return "";
  }
}

export function openVsxKeyFromUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    if (url.hostname.toLowerCase().replace(/^www\./, "") !== "open-vsx.org") return "";
    const match = url.pathname.match(/\/extension\/([^/]+)\/([^/]+)/);
    return match ? `${match[1]}.${match[2]}`.toLowerCase() : "";
  } catch {
    return "";
  }
}

export function canonicalizeUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const url = new URL(raw.trim());
    url.hash = "";
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    return `${url.protocol}//${host}${pathname}${url.search}`;
  } catch {
    return "";
  }
}

function hostMatchesDomainSet(hostname, domainSet) {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  if (domainSet.has(host)) return true;
  for (const domain of domainSet) {
    if (host.endsWith(`.${domain}`)) return true;
  }
  return false;
}

/* — Capa C: Validación estática de URL y detección anti-malware/XSS — */

export function inspectTextSecurity(value) {
  if (typeof value !== "string") return { ok: true };
  if (SPOOFING_UNICODE_RE.test(value)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_bidi_or_zero_width_spoofing" };
  }
  if (CONTROL_OR_CORRUPT_RE.test(value)) {
    return { ok: false, layer: "layerA_schema_corruption", reason: "schema_control_or_corrupt_chars" };
  }
  if (XSS_INJECTION_RE.test(value)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_xss_or_injection_payload" };
  }
  return { ok: true };
}

export function validateSafeUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_non_https_url" };
  }
  const trimmed = rawUrl.trim();
  const textCheck = inspectTextSecurity(trimmed);
  if (!textCheck.ok) return textCheck;

  if (!isHttpsUrl(trimmed)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_non_https_url" };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_non_https_url" };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_non_https_url" };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_embedded_credentials" };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || !host.includes(".")) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_ip_or_private_host" };
  }
  if (host.includes("xn--") || /[^\x20-\x7e]/.test(host)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_punycode_homograph" };
  }
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.startsWith("[") ||
    RAW_IPV4_RE.test(host) ||
    NUMERIC_IP_RE.test(host) ||
    PRIVATE_V4_RE.test(host) ||
    !isSafePublicUrl(trimmed)
  ) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_ip_or_private_host" };
  }

  if (hostMatchesDomainSet(host, SHORTENER_HOSTS)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_url_shortener" };
  }
  if (hostMatchesDomainSet(host, PASTE_AND_DROP_HOSTS)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_paste_or_drop_host" };
  }

  const decodedPath = (() => {
    try {
      return decodeURIComponent(parsed.pathname);
    } catch {
      return parsed.pathname;
    }
  })();

  const bareHost = host.replace(/^www\./, "");
  const isRegistryPage =
    REGISTRY_PKG_HOSTS.has(bareHost) &&
    !/\/(?:releases\/download|raw|archive)\//i.test(decodedPath);

  if (EXECUTABLE_EXT_RE.test(decodedPath) || EXECUTABLE_EXT_RE.test(parsed.pathname)) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_executable_or_double_extension" };
  }
  if (!isRegistryPage && (DIRECT_SCRIPT_EXT_RE.test(decodedPath) || hasDoubleExtension(decodedPath))) {
    return { ok: false, layer: "layerC_malware_url_defense", reason: "security_executable_or_double_extension" };
  }

  if (BANNED_CLOSED_DOMAIN_RE.test(host)) {
    return { ok: false, layer: "layerA_schema_corruption", reason: "policy_forbidden_brand_or_closed_app" };
  }

  return { ok: true, url: parsed.toString(), host: bareHost };
}

/* — Capa C (red): Verificación HTTP en vivo con seguimiento controlado de redirecciones — */

function checkDangerousContentDisposition(headerValue) {
  if (!headerValue) return false;
  const match = headerValue.match(/filename\*?=(?:UTF-8''|")?([^";\r\n]+)/i);
  if (!match) return false;
  const filename = match[1].trim().replace(/^["']|["']$/g, "");
  return EXECUTABLE_EXT_RE.test(filename) || hasDoubleExtension(filename);
}

async function fetchSingleHop(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("timeout")), HTTP_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.5",
      },
    });
    const info = {
      status: response.status,
      location: response.headers.get("location") || "",
      contentType: (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase(),
      contentDisposition: response.headers.get("content-disposition") || "",
    };
    try {
      await response.body?.cancel();
    } catch {
      // Ignorar cancelación de stream ya cerrado.
    }
    return info;
  } finally {
    clearTimeout(timer);
  }
}

export async function verifyUrlLive(initialUrl) {
  let currentUrl = initialUrl;
  let redirects = 0;

  while (true) {
    const safety = validateSafeUrl(currentUrl);
    if (!safety.ok) {
      return {
        ok: false,
        layer: "layerC_malware_url_defense",
        reason: redirects > 0 ? "security_http_unsafe_redirect_target" : safety.reason,
        detail: currentUrl,
      };
    }

    let res;
    try {
      res = await fetchSingleHop(currentUrl, "HEAD");
      if ([403, 405, 429, 501].includes(res.status)) {
        res = await fetchSingleHop(currentUrl, "GET");
      }
    } catch {
      try {
        res = await fetchSingleHop(currentUrl, "GET");
      } catch (error) {
        return {
          ok: false,
          layer: "layerC_malware_url_defense",
          reason: "security_http_unreachable_or_timeout",
          detail: error?.message || "network error",
        };
      }
    }

    if ([301, 302, 303, 307, 308].includes(res.status) && res.location) {
      redirects += 1;
      if (redirects > MAX_REDIRECTS) {
        return {
          ok: false,
          layer: "layerC_malware_url_defense",
          reason: "security_http_too_many_redirects",
          detail: `>${MAX_REDIRECTS} redirects`,
        };
      }
      try {
        currentUrl = new URL(res.location, currentUrl).toString();
      } catch {
        return {
          ok: false,
          layer: "layerC_malware_url_defense",
          reason: "security_http_unsafe_redirect_target",
          detail: res.location,
        };
      }
      continue;
    }

    if (res.status < 200 || res.status > 299) {
      return {
        ok: false,
        layer: "layerC_malware_url_defense",
        reason: "security_http_bad_status",
        status: res.status,
        finalUrl: currentUrl,
      };
    }

    if (DANGEROUS_CONTENT_TYPES.has(res.contentType) || checkDangerousContentDisposition(res.contentDisposition)) {
      return {
        ok: false,
        layer: "layerC_malware_url_defense",
        reason: "security_http_dangerous_content_type",
        status: res.status,
        contentType: res.contentType,
        finalUrl: currentUrl,
      };
    }

    return {
      ok: true,
      status: res.status,
      finalUrl: currentUrl,
      contentType: res.contentType,
      redirects,
    };
  }
}

async function verifyCandidateLive(candidate) {
  const primaryCheck = await verifyUrlLive(candidate.url);
  if (primaryCheck.ok) {
    if (candidate.repo && canonicalizeUrl(candidate.repo) !== canonicalizeUrl(candidate.url)) {
      const repoCheck = await verifyUrlLive(candidate.repo);
      if (!repoCheck.ok) return repoCheck;
    }
    return primaryCheck;
  }

  // En GitHub Actions, www.npmjs.com suele responder 403 ante bots aunque el paquete sea válido.
  // Se valida contra la API oficial pública de registry.npmjs.org y el repositorio fuente si existe.
  if (candidate.source === "npm" && primaryCheck.status === 403) {
    const pkgName = npmNameFromUrl(candidate.url);
    if (pkgName) {
      const registryUrl = `https://registry.npmjs.org/${encodeURIComponent(pkgName)}`;
      const regCheck = await verifyUrlLive(registryUrl);
      if (regCheck.ok) {
        if (candidate.repo) {
          const repoCheck = await verifyUrlLive(candidate.repo);
          if (!repoCheck.ok) return repoCheck;
        }
        return { ...regCheck, verifiedVia: "registry.npmjs.org" };
      }
    }
  }

  return primaryCheck;
}

/* — Capa D: Puntuación de curación (0–100) — */

const NETWORK_SCORE_WEIGHT = 10;

function daysSince(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return Infinity;
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return Infinity;
  return Math.max(0, (Date.now() - parsed) / 86400000);
}

export function scoreCandidateStatic(candidate, primaryHost, hasSafeRepo) {
  // 1. Origen confiable (0..15)
  let origin = 3;
  if (hostMatchesDomainSet(primaryHost, TRUSTED_OPEN_HOSTS)) {
    if (candidate.source === "npm" || candidate.source === "openvsx") {
      origin = hasSafeRepo ? 14 : 7;
    } else {
      origin = 15;
    }
  } else if (hasSafeRepo) {
    origin = 10;
  }

  // 2. Tracción comunitaria (0..25)
  let traction = 0;
  const metrics = candidate.metrics || {};
  if (candidate.source === "github") {
    const stars = Number(metrics.stars) || 0;
    if (stars >= 10_000) traction = 25;
    else if (stars >= 3_000) traction = 22;
    else if (stars >= 1_000) traction = 18;
    else if (stars >= 400) traction = 14;
    else if (stars >= 150) traction = 10;
    else if (stars >= 50) traction = 6;
    else traction = 2;
  } else if (candidate.source === "npm") {
    const weekly = Number(metrics.weekly) || 0;
    if (weekly >= 2_000_000) traction = 25;
    else if (weekly >= 500_000) traction = 21;
    else if (weekly >= 100_000) traction = 17;
    else if (weekly >= 25_000) traction = 12;
    else if (weekly >= 5_000) traction = 7;
    else traction = 2;
  } else if (candidate.source === "openvsx") {
    const downloads = Number(metrics.downloads) || 0;
    if (downloads >= 500_000) traction = 25;
    else if (downloads >= 150_000) traction = 21;
    else if (downloads >= 50_000) traction = 17;
    else if (downloads >= 15_000) traction = 12;
    else if (downloads >= 3_000) traction = 7;
    else traction = 2;
  } else {
    traction = Math.round(Math.min(25, ((Number(candidate.score) || 0) / 100) * 25));
  }

  // 3. Mantenimiento y frescura (0..15, con penalización por abandono > 3 años)
  const ageDays = daysSince(candidate.pushedAt);
  let freshness = 0;
  if (ageDays <= 90) freshness = 15;
  else if (ageDays <= 180) freshness = 12;
  else if (ageDays <= 365) freshness = 8;
  else if (ageDays <= 730) freshness = 3;
  else if (ageDays > 1095) freshness = -5;

  // 4. Licencia abierta SPDX verificada (0..10)
  const license = 10;

  // 5. Calidad de descripción y metadatos (0..15)
  const summary = normalizeText(candidate.summary, 400);
  let metadata = 0;
  if (summary.length >= 50) metadata += 6;
  else if (summary.length >= 30) metadata += 4;
  else if (summary.length >= 18) metadata += 2;

  const wordCount = summary.split(/\s+/).filter((w) => w.length >= 2).length;
  const isGenericDesc = /^(?:test|todo|demo|my project|placeholder|untitled)\b/i.test(summary);
  if (wordCount >= 5 && !isGenericDesc) metadata += 3;

  const author = normalizeText(candidate.author, 100);
  const genericAuthor = !author || /^(?:github actions|comunidad npm|unknown|anonymous|bot)$/i.test(author);
  if (!genericAuthor) metadata += 3;
  else if (hasSafeRepo) metadata += 2;

  if (hasSafeRepo || (candidate.homepage && isHttpsUrl(candidate.homepage))) metadata += 3;
  metadata = Math.min(15, metadata);

  // 6. Etiquetas y relevancia de categoría (0..10)
  const topics = Array.isArray(candidate.topics) ? candidate.topics.filter((t) => typeof t === "string" && t.trim()) : [];
  let relevance = 0;
  if (topics.length >= 3) relevance += 4;
  else if (topics.length >= 1) relevance += 2;

  const keywords = CATEGORY_KEYWORDS[candidate.category] || [];
  const haystack = `${candidate.title} ${summary} ${topics.join(" ")}`.toLowerCase();
  let keywordHits = 0;
  for (const kw of keywords) {
    if (haystack.includes(kw)) keywordHits += 1;
  }
  if (keywordHits >= 3) relevance += 6;
  else if (keywordHits === 2) relevance += 4;
  else if (keywordHits === 1) relevance += 2;
  relevance = Math.min(10, relevance);

  const staticSubtotal = Math.max(0, origin + traction + freshness + license + metadata + relevance);
  return {
    staticSubtotal,
    breakdown: { origin, traction, freshness, license, metadata, relevance, network: 0 },
  };
}

/* — Construcción de ficha compatible con src/data/catalog.json — */

function deriveCleanAuthor(candidate) {
  const rawAuthor = normalizeText(candidate.author, 80);
  const repoCase = parseGitHubRepoCasePreserving(candidate.repo || candidate.url);
  const repoOwner = repoCase ? repoCase.split("/")[0] : "";

  if (!rawAuthor || /^(?:github actions|comunidad npm|unknown|bot)$/i.test(rawAuthor)) {
    if (repoOwner) return repoOwner;
  }
  return rawAuthor || repoOwner || "Comunidad abierta";
}

function twoLetterLabel(title) {
  const parts = String(title || "")
    .replace(/^@[^/]+\//, "")
    .replace(/[^A-Za-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  if (parts.length === 1 && parts[0].length >= 2) return parts[0].slice(0, 2).toUpperCase();
  return "FL";
}

function inferFormats(candidate) {
  const meta = CATEGORY_META[candidate.category] || CATEGORY_META.code;
  if (candidate.source === "npm") return ["JS", "npm"];
  if (candidate.source === "openvsx") return ["VSIX", "Open VSX"];
  return [...meta.defaultFormats];
}

function inferPlatforms(candidate) {
  const meta = CATEGORY_META[candidate.category] || CATEGORY_META.code;
  if (candidate.source === "npm") return ["Web", "Node.js"];
  if (candidate.source === "openvsx") return ["VS Code", "VSCodium"];
  return [...meta.defaultPlatforms];
}

function inferCompatibility(candidate) {
  const meta = CATEGORY_META[candidate.category] || CATEGORY_META.code;
  if (candidate.source === "npm") return ["Navegador", "Node.js"];
  if (candidate.source === "openvsx") return ["Editor de código", "Open VSX"];
  return [...meta.defaultCompatibility];
}

function buildCatalogAsset(candidate, categoryObj, verifiedLicense, todayStr, existingIds) {
  const prefix = categoryObj.prefix || candidate.category;
  const rawSlug = slugify(candidate.title.replace(/^@/, "").replace(/\//g, "-")) || slugify(candidate.id) || "recurso";
  const baseId = rawSlug.startsWith(`${prefix}-`) ? rawSlug : `${prefix}-${rawSlug}`;
  let finalId = baseId.slice(0, 64).replace(/-+$/, "");
  let suffix = 2;
  while (existingIds.has(finalId) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(finalId)) {
    finalId = `${baseId.slice(0, 58).replace(/-+$/, "")}-${suffix}`;
    suffix += 1;
  }

  const title = normalizeText(candidate.title, 120);
  const author = deriveCleanAuthor(candidate);
  const rawSummary = normalizeText(candidate.summary, 220);
  const summary = /[.!?]$/.test(rawSummary) ? rawSummary : `${rawSummary}.`;

  const sourceLabel =
    candidate.source === "github"
      ? "GitHub"
      : candidate.source === "npm"
        ? "npm"
        : candidate.source === "openvsx"
          ? "Open VSX"
          : "repositorio abierto";

  const signalParts = [];
  if (candidate.source === "github" && candidate.metrics?.stars) {
    signalParts.push(`${Number(candidate.metrics.stars).toLocaleString("en-US")} estrellas en GitHub`);
  } else if (candidate.source === "npm" && candidate.metrics?.weekly) {
    signalParts.push(`${Number(candidate.metrics.weekly).toLocaleString("en-US")} descargas semanales en npm`);
  } else if (candidate.source === "openvsx" && candidate.metrics?.downloads) {
    signalParts.push(`${Number(candidate.metrics.downloads).toLocaleString("en-US")} descargas en Open VSX`);
  }

  const provenance = signalParts.length
    ? `Proyecto de código abierto mantenido por ${author} bajo licencia ${verifiedLicense} (${signalParts.join(", ")}), incorporado mediante curación automática desde ${sourceLabel}.`
    : `Proyecto de código abierto mantenido por ${author} bajo licencia ${verifiedLicense}, incorporado mediante curación automática desde ${sourceLabel}.`;
  const description = `${summary} ${provenance}`.slice(0, 560);

  const rawTopics = Array.isArray(candidate.topics) ? candidate.topics : [];
  const tagSet = new Set();
  for (const rawTopic of rawTopics) {
    const cleaned = normalizeText(rawTopic, 36).toLowerCase();
    if (!cleaned) continue;
    if (!inspectTextSecurity(cleaned).ok) continue;
    if (FORBIDDEN_BRAND_RE.test(cleaned) || FORBIDDEN_BRAND_LOOSE_RE.test(cleaned) || BANNED_CLOSED_APP_RE.test(cleaned)) continue;
    tagSet.add(cleaned);
    if (tagSet.size >= 6) break;
  }
  if (tagSet.size < 2) {
    tagSet.add(candidate.category);
    tagSet.add(candidate.source || "open-source");
  }

  const meta = CATEGORY_META[candidate.category] || CATEGORY_META.code;
  const repoCase = parseGitHubRepoCasePreserving(candidate.repo || candidate.url);
  const repoUrl = candidate.repo && validateSafeUrl(candidate.repo).ok ? candidate.repo.trim() : "";

  const asset = {
    id: finalId,
    title,
    category: candidate.category,
    origin: "external",
    author,
    summary,
    description,
    tags: [...tagSet],
    formats: inferFormats(candidate),
    license: verifiedLicense,
    licenseNote: LICENSE_NOTES[verifiedLicense] || `Licencia abierta verificada (${verifiedLicense}).`,
    platforms: inferPlatforms(candidate),
    compatibility: inferCompatibility(candidate),
    cost: "none",
    account: "none",
    source: {
      site: title,
      url: candidate.url.trim(),
      editor: author,
      thanks: `Gracias a ${author} por publicar ${title} con una licencia abierta (${verifiedLicense}).`,
    },
    preview: {
      kind: meta.previewKind,
      label: candidate.category === "fonts" ? "Aa" : twoLetterLabel(title),
      ...(candidate.category === "fonts" ? { family: "sans" } : {}),
      palette: [...meta.palette],
    },
    updated: todayStr,
    verified: todayStr,
  };

  if (repoUrl) asset.repo = repoUrl;
  if (repoCase) {
    asset.media = {
      poster: `https://opengraph.githubassets.com/1/${repoCase}`,
    };
  }

  return asset;
}

function collectAllStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectAllStrings(item, out));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => collectAllStrings(item, out));
  return out;
}

function verifyConstructedAssetSafety(asset) {
  for (const str of collectAllStrings(asset)) {
    const check = inspectTextSecurity(str);
    if (!check.ok) return check;
    if (FORBIDDEN_BRAND_RE.test(str) || FORBIDDEN_BRAND_LOOSE_RE.test(str) || BANNED_CLOSED_APP_RE.test(str)) {
      return { ok: false, layer: "layerA_schema_corruption", reason: "policy_forbidden_brand_or_closed_app" };
    }
  }
  const urls = [asset.source?.url, asset.repo, asset.media?.poster].filter(Boolean);
  for (const url of urls) {
    const uCheck = validateSafeUrl(url);
    if (!uCheck.ok) return uCheck;
  }
  return { ok: true };
}

/* — Escritura atómica con rollback garantizado — */

async function atomicWriteFile(filePath, content) {
  const tmpPath = `${filePath}.tmp.${process.pid}.${Date.now()}`;
  await writeFile(tmpPath, content, "utf8");
  try {
    await rename(tmpPath, filePath);
  } catch (error) {
    await unlink(tmpPath).catch(() => {});
    throw error;
  }
}

async function restoreBackups(backups) {
  for (const [filePath, buffer] of backups.entries()) {
    if (buffer !== null) {
      await atomicWriteFile(filePath, buffer);
    }
  }
}

function countBy(list, keyFn) {
  const out = {};
  for (const item of list) {
    const key = keyFn(item) || "desconocido";
    out[key] = (out[key] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1]));
}

/* — Resumen Markdown (stdout + GITHUB_STEP_SUMMARY) — */

function renderMarkdownSummary(metrics) {
  const lines = [
    `## FLMX · Curación Autónoma y Seguridad (${metrics.dryRun ? "DRY-RUN" : "PUBLICACIÓN"})`,
    "",
    `- **Fecha UTC:** \`${metrics.timestamp}\``,
    `- **Verificación HTTP en vivo:** ${metrics.networkVerified ? "Activa (HEAD/GET + Content-Type + máx. 4 redirecciones)" : "Omitida (`--skip-network`)"}`,
    `- **Integridad del catálogo:** \`${metrics.integrity.baselineCount}\` → \`${metrics.integrity.finalCount}\` (${metrics.integrity.delta >= 0 ? "+" : ""}${metrics.integrity.delta} aplicados) · Validación: **${metrics.integrity.validationPassed ? "OK" : "FALLIDA"}**${metrics.integrity.rolledBack ? " (**REVERTIDO**)" : ""}`,
    `- **SHA-256 catálogo (antes):** \`${metrics.integrity.catalogSha256Before.slice(0, 16)}…\``,
    `- **SHA-256 catálogo (después):** \`${metrics.integrity.catalogSha256After.slice(0, 16)}…\``,
    "",
    "### Métricas del embudo de 6 capas",
    "",
    "| Métrica | Valor |",
    "| --- | ---: |",
    `| Candidatos analizados en inbox | ${metrics.pipeline.inboxScanned} |`,
    `| Aprobados Capa A (integridad y deduplicación) | ${metrics.pipeline.passedLayerA_schema} |`,
    `| Aprobados Capa B (licencias abiertas SPDX) | ${metrics.pipeline.passedLayerB_license} |`,
    `| Aprobados Capa C (anti-malware y URL estática) | ${metrics.pipeline.passedLayerC_staticSecurity} |`,
    `| Aprobados Capa D (calidad ≥ ${metrics.config.minScore}/100) | ${metrics.pipeline.passedLayerD_qualityThreshold} |`,
    `| Verificaciones HTTP en vivo ejecutadas / OK | ${metrics.pipeline.liveHttpChecked} / ${metrics.pipeline.liveHttpPassed} |`,
    `| **Promovidos${metrics.dryRun ? " (simulación)" : ""}** (tope ${metrics.config.maxPromote}/corrida) | **${metrics.pipeline.promotedCount}** |`,
    `| Diferidos por tope de impacto (próxima corrida) | ${metrics.pipeline.deferredByCapCount} |`,
    `| En cuarentena de seguridad / esquema / licencia | ${metrics.pipeline.quarantinedSecurityCount} |`,
    `| Puntuación media promovidos / analizados | ${metrics.pipeline.averagePromotedScore} / ${metrics.pipeline.averageScannedScore} |`,
    "",
  ];

  const breakdownEntries = Object.entries(metrics.rejectedBreakdown).sort((a, b) => b[1] - a[1]);
  if (breakdownEntries.length) {
    lines.push("### Motivos de rechazo y cuarentena", "", "| Motivo | Cantidad |", "| --- | ---: |");
    for (const [reason, count] of breakdownEntries) {
      lines.push(`| \`${reason}\` | ${count} |`);
    }
    lines.push("");
  }

  if (metrics.promoted.length) {
    lines.push(
      `### Recursos ${metrics.dryRun ? "elegibles para autopublicar (dry-run)" : "autopublicados en el catálogo"}`,
      "",
      "| ID catálogo | Título | Categoría | Licencia | Fuente | Score | HTTP |",
      "| --- | --- | --- | --- | --- | ---: | ---: |",
    );
    for (const item of metrics.promoted) {
      lines.push(
        `| \`${item.catalogId}\` | ${item.title} | \`${item.category}\` | \`${item.license}\` | ${item.source} | ${item.curationScore} | ${item.httpStatus ?? "offline"} |`,
      );
    }
    lines.push("");
  } else {
    lines.push("_No se promovieron recursos nuevos en esta ejecución._", "");
  }

  return lines.join("\n");
}

/* — Ejecución principal — */

export async function runAutoCurate(options = {}) {
  const cfg = { ...parseCliArgs(), ...options };
  const timestamp = new Date().toISOString();
  const todayStr = utcToday();
  const versionStr = todayStr.replace(/-/g, ".");

  const queuePath = path.join(cfg.inboxDir, "queue.json");
  const latestPath = path.join(cfg.inboxDir, "latest.json");
  const metricsPath = path.join(cfg.inboxDir, "curation-metrics.json");

  // 0. Leer estado base y respaldar en memoria para rollback atómico
  const catalogRawBefore = await readFile(CATALOG_JSON);
  const catalogSha256Before = sha256Buffer(catalogRawBefore);
  const catalog = JSON.parse(catalogRawBefore.toString("utf8"));

  if (!catalog || typeof catalog !== "object" || !Array.isArray(catalog.assets) || !Array.isArray(catalog.categories)) {
    throw new Error("Corrupción detectada en src/data/catalog.json: estructura raíz inválida.");
  }

  const queueRawBefore = existsSync(queuePath) ? await readFile(queuePath) : null;
  const latestRawBefore = existsSync(latestPath) ? await readFile(latestPath) : null;
  const backups = new Map([
    [CATALOG_JSON, catalogRawBefore],
    [queuePath, queueRawBefore],
    [latestPath, latestRawBefore],
  ]);

  const baselineCount = catalog.assets.length;
  const allowedLicenses = await readLicenseIds();
  const categoryMap = new Map(catalog.categories.map((cat) => [cat.id, cat]));

  // Índices de deduplicación del catálogo existente
  const existingIds = new Set();
  const existingTitles = new Set();
  const existingUrls = new Set();
  const existingRepos = new Set();
  const existingNpm = new Set();
  const existingOpenVsx = new Set();

  const registerUrl = (raw) => {
    const canon = canonicalizeUrl(raw);
    if (canon) existingUrls.add(canon);
    const repo = parseGitHubRepo(raw);
    if (repo) existingRepos.add(repo);
    const npm = npmNameFromUrl(raw);
    if (npm) existingNpm.add(npm);
    const ovsx = openVsxKeyFromUrl(raw);
    if (ovsx) existingOpenVsx.add(ovsx);
  };

  for (const asset of catalog.assets) {
    if (asset.id) existingIds.add(asset.id);
    if (asset.title) existingTitles.add(slugify(asset.title));
    registerUrl(asset.source?.url);
    registerUrl(asset.repo);
    for (const link of asset.links || []) registerUrl(link.url);
  }

  let queueData = { version: 1, updated: todayStr, target: 1000, pending: [] };
  if (queueRawBefore) {
    const parsedQueue = JSON.parse(queueRawBefore.toString("utf8"));
    if (parsedQueue && Array.isArray(parsedQueue.pending)) queueData = parsedQueue;
  }

  const candidates = queueData.pending;

  const rejectedByLayer = {
    layerA_schema_corruption: 0,
    layerB_license_gate: 0,
    layerC_malware_url_defense: 0,
    layerD_quality_score: 0,
  };
  const rejectedBreakdown = {};
  const quarantined = [];
  const quarantineIds = new Set();

  const recordRejection = (candidate, layer, reason, isSecurityQuarantine = false) => {
    rejectedByLayer[layer] = (rejectedByLayer[layer] || 0) + 1;
    rejectedBreakdown[reason] = (rejectedBreakdown[reason] || 0) + 1;
    if (isSecurityQuarantine) {
      if (candidate?.id) quarantineIds.add(candidate.id);
      if (quarantined.length < 50) {
        quarantined.push({
          candidateId: normalizeText(candidate?.id || "sin-id", 80),
          title: normalizeText(candidate?.title || "sin-título", 80),
          layer,
          reason,
        });
      }
    }
  };

  let passedLayerA = 0;
  let passedLayerB = 0;
  let passedLayerCStatic = 0;
  let scannedScoreSum = 0;
  let scannedScoreCount = 0;

  const qualifiedForNetwork = [];

  for (const candidate of candidates) {
    /* — Capa A: Anti-Corrupción e Integridad de Esquema — */
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_invalid_object", true);
      continue;
    }

    const reqFields = ["id", "title", "url", "license", "category", "summary"];
    const missingReq = reqFields.some((key) => typeof candidate[key] !== "string" || !candidate[key].trim());
    if (missingReq) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_missing_required_fields", true);
      continue;
    }

    if (!categoryMap.has(candidate.category)) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_invalid_category", true);
      continue;
    }

    const title = normalizeText(candidate.title, 200);
    const summary = normalizeText(candidate.summary, 600);
    const author = normalizeText(candidate.author || "", 200);
    if (
      title.length < 2 ||
      title.length > 120 ||
      summary.length < 18 ||
      summary.length > 400 ||
      author.length > 100 ||
      candidate.url.length > 300 ||
      (candidate.repo && String(candidate.repo).length > 300) ||
      (candidate.homepage && String(candidate.homepage).length > 300)
    ) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_length_out_of_bounds", true);
      continue;
    }

    const allCandidateStrings = collectAllStrings(candidate);
    let textThreat = null;
    for (const s of allCandidateStrings) {
      const check = inspectTextSecurity(s);
      if (!check.ok) {
        textThreat = check;
        break;
      }
    }
    if (textThreat) {
      recordRejection(candidate, textThreat.layer, textThreat.reason, true);
      continue;
    }

    const combinedText = `${title} ${summary} ${author} ${(candidate.topics || []).join(" ")}`;
    if (
      FORBIDDEN_BRAND_RE.test(combinedText) ||
      FORBIDDEN_BRAND_LOOSE_RE.test(combinedText) ||
      BANNED_CLOSED_APP_RE.test(`${candidate.id} ${title} ${candidate.url}`) ||
      BANNED_CLOSED_DOMAIN_RE.test(`${candidate.url} ${candidate.repo || ""} ${candidate.homepage || ""}`)
    ) {
      recordRejection(candidate, "layerA_schema_corruption", "policy_forbidden_brand_or_closed_app", true);
      continue;
    }

    const topicList = Array.isArray(candidate.topics) ? candidate.topics.map((t) => String(t).toLowerCase()) : [];
    if (topicList.some((t) => OFFTOPIC_TOPICS.has(t)) || OFFTOPIC_AI_RE.test(`${title} ${summary}`)) {
      recordRejection(candidate, "layerA_schema_corruption", "policy_offtopic_or_ai_hype", true);
      continue;
    }

    const titleSlug = slugify(title);
    const canonUrl = canonicalizeUrl(candidate.url);
    const repoSlug = parseGitHubRepo(candidate.repo || candidate.url);
    const npmName = npmNameFromUrl(candidate.url);
    const ovsxKey = openVsxKeyFromUrl(candidate.url);

    if (existingIds.has(candidate.id)) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_duplicate_id", true);
      continue;
    }
    if (titleSlug && existingTitles.has(titleSlug)) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_duplicate_title", true);
      continue;
    }
    if (canonUrl && existingUrls.has(canonUrl)) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_duplicate_url", true);
      continue;
    }
    if (
      (repoSlug && existingRepos.has(repoSlug)) ||
      (npmName && existingNpm.has(npmName)) ||
      (ovsxKey && existingOpenVsx.has(ovsxKey))
    ) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_duplicate_repo_or_pkg", true);
      continue;
    }

    passedLayerA += 1;

    /* — Capa B: Compuerta de Licencias Abiertas SPDX — */
    const licCheck = normalizeLicenseId(candidate.license, allowedLicenses);
    if (!licCheck.ok) {
      recordRejection(candidate, "layerB_license_gate", licCheck.reason, true);
      continue;
    }
    if (LICENSE_TRAP_RE.test(`${title} ${summary} ${candidate.license} ${topicList.join(" ")}`)) {
      recordRejection(candidate, "layerB_license_gate", "license_commercial_or_email_trap", true);
      continue;
    }

    passedLayerB += 1;

    /* — Capa C (estática): Defensa Anti-Malware, URL y Dominios — */
    const urlCheck = validateSafeUrl(candidate.url);
    if (!urlCheck.ok) {
      recordRejection(candidate, urlCheck.layer, urlCheck.reason, true);
      continue;
    }

    let hasSafeRepo = false;
    if (candidate.repo && String(candidate.repo).trim()) {
      const repoCheck = validateSafeUrl(candidate.repo);
      if (!repoCheck.ok) {
        recordRejection(candidate, repoCheck.layer, repoCheck.reason, true);
        continue;
      }
      hasSafeRepo = true;
    }

    if (candidate.homepage && String(candidate.homepage).trim()) {
      const hpCheck = validateSafeUrl(candidate.homepage);
      if (!hpCheck.ok) {
        recordRejection(candidate, hpCheck.layer, hpCheck.reason, true);
        continue;
      }
    }

    passedLayerCStatic += 1;

    /* — Capa D: Puntuación de Curación (0–100) — */
    const scored = scoreCandidateStatic(candidate, urlCheck.host, hasSafeRepo);
    const potentialTotal = Math.min(100, scored.staticSubtotal + NETWORK_SCORE_WEIGHT);
    scannedScoreSum += potentialTotal;
    scannedScoreCount += 1;

    if (potentialTotal < cfg.minScore) {
      recordRejection(candidate, "layerD_quality_score", "quality_below_threshold", false);
      continue;
    }

    qualifiedForNetwork.push({
      candidate,
      verifiedLicense: licCheck.license,
      primaryHost: urlCheck.host,
      potentialTotal,
      breakdown: scored.breakdown,
    });
  }

  // Ordenar candidatos aptos por puntuación de curación descendente (con balance entre fuentes)
  qualifiedForNetwork.sort((a, b) => {
    if (b.potentialTotal !== a.potentialTotal) return b.potentialTotal - a.potentialTotal;
    const scoreDiff = (Number(b.candidate.score) || 0) - (Number(a.candidate.score) || 0);
    if (scoreDiff !== 0) return scoreDiff;
    const dateDiff = String(b.candidate.pushedAt || "").localeCompare(String(a.candidate.pushedAt || ""));
    if (dateDiff !== 0) return dateDiff;
    return String(a.candidate.id).localeCompare(String(b.candidate.id));
  });

  // Balance ligero por fuente para enriquecer diversidad (máx. 60% de una misma fuente si hay otras disponibles)
  const orderedQualified = [];
  {
    const distinctSources = new Set(qualifiedForNetwork.map((entry) => entry.candidate.source || "other"));
    if (distinctSources.size > 1) {
      const perSourceSoftCap = Math.max(1, Math.ceil(cfg.maxPromote * 0.6));
      const usedPerSource = new Map();
      const overflow = [];
      for (const entry of qualifiedForNetwork) {
        const src = entry.candidate.source || "other";
        const count = usedPerSource.get(src) || 0;
        if (count < perSourceSoftCap) {
          orderedQualified.push(entry);
          usedPerSource.set(src, count + 1);
        } else {
          overflow.push(entry);
        }
      }
      orderedQualified.push(...overflow);
    } else {
      orderedQualified.push(...qualifiedForNetwork);
    }
  }

  /* — Capa C (en vivo) + Capa E (tope de impacto por ejecución) — */
  let liveHttpChecked = 0;
  let liveHttpPassed = 0;
  let deferredByCapCount = 0;

  const promotedAssets = [];
  const promotedMeta = [];
  const promotedCandidateIds = new Set();

  // Deduplicación intra-lote para evitar dos candidatos del mismo proyecto en una misma corrida
  const batchIds = new Set(existingIds);
  const batchTitles = new Set(existingTitles);
  const batchUrls = new Set(existingUrls);
  const batchRepos = new Set(existingRepos);
  const batchNpm = new Set(existingNpm);
  const batchOpenVsx = new Set(existingOpenVsx);

  for (const entry of orderedQualified) {
    const { candidate, verifiedLicense, breakdown } = entry;

    if (promotedAssets.length >= cfg.maxPromote) {
      deferredByCapCount += 1;
      continue;
    }

    const titleSlug = slugify(candidate.title);
    const canonUrl = canonicalizeUrl(candidate.url);
    const repoSlug = parseGitHubRepo(candidate.repo || candidate.url);
    const npmName = npmNameFromUrl(candidate.url);
    const ovsxKey = openVsxKeyFromUrl(candidate.url);

    if (
      (titleSlug && batchTitles.has(titleSlug)) ||
      (canonUrl && batchUrls.has(canonUrl)) ||
      (repoSlug && batchRepos.has(repoSlug)) ||
      (npmName && batchNpm.has(npmName)) ||
      (ovsxKey && batchOpenVsx.has(ovsxKey))
    ) {
      recordRejection(candidate, "layerA_schema_corruption", "schema_duplicate_repo_or_pkg", true);
      continue;
    }

    let httpStatus = null;
    if (!cfg.skipNetwork) {
      liveHttpChecked += 1;
      const liveCheck = await verifyCandidateLive(candidate);
      if (!liveCheck.ok) {
        const isPermanentSecurity =
          liveCheck.reason === "security_http_dangerous_content_type" ||
          liveCheck.reason === "security_http_unsafe_redirect_target" ||
          liveCheck.reason === "security_http_too_many_redirects";
        recordRejection(candidate, liveCheck.layer, liveCheck.reason, isPermanentSecurity);
        continue;
      }
      liveHttpPassed += 1;
      httpStatus = liveCheck.status;
    }

    const finalBreakdown = { ...breakdown, network: NETWORK_SCORE_WEIGHT };
    const finalScore = Math.max(
      0,
      Math.min(
        100,
        finalBreakdown.origin +
          finalBreakdown.traction +
          finalBreakdown.freshness +
          finalBreakdown.license +
          finalBreakdown.metadata +
          finalBreakdown.relevance +
          finalBreakdown.network,
      ),
    );

    if (finalScore < cfg.minScore) {
      recordRejection(candidate, "layerD_quality_score", "quality_below_threshold", false);
      continue;
    }

    const categoryObj = categoryMap.get(candidate.category);
    const asset = buildCatalogAsset(candidate, categoryObj, verifiedLicense, todayStr, batchIds);
    const postSafety = verifyConstructedAssetSafety(asset);
    if (!postSafety.ok) {
      recordRejection(candidate, postSafety.layer, postSafety.reason, true);
      continue;
    }

    batchIds.add(asset.id);
    if (titleSlug) batchTitles.add(titleSlug);
    if (canonUrl) batchUrls.add(canonUrl);
    if (repoSlug) batchRepos.add(repoSlug);
    if (npmName) batchNpm.add(npmName);
    if (ovsxKey) batchOpenVsx.add(ovsxKey);

    promotedAssets.push(asset);
    promotedCandidateIds.add(candidate.id);
    promotedMeta.push({
      candidateId: candidate.id,
      catalogId: asset.id,
      title: asset.title,
      category: asset.category,
      license: asset.license,
      source: candidate.source || "external",
      url: asset.source.url,
      curationScore: finalScore,
      scoreBreakdown: finalBreakdown,
      httpStatus,
      networkVerified: !cfg.skipNetwork,
    });
  }

  /* — Capa F: Escritura atómica + validación en proceso + rollback automático — */
  let catalogSha256After = catalogSha256Before;
  let finalCount = baselineCount;
  let validationPassed = true;
  let validationErrors = [];
  let validationWarnings = [];
  let rolledBack = false;

  if (!cfg.dryRun && promotedAssets.length > 0) {
    try {
      const nextCatalog = {
        ...catalog,
        version: versionStr,
        updated: todayStr,
        assets: [...catalog.assets, ...promotedAssets],
      };

      // Aserciones anti-corrupción y radio de impacto antes de escribir
      if (nextCatalog.assets.length < baselineCount) {
        throw new Error(`Violación anti-corrupción: conteo final (${nextCatalog.assets.length}) < base (${baselineCount}).`);
      }
      if (nextCatalog.assets.length > baselineCount + cfg.maxPromote) {
        throw new Error(
          `Violación de tope de impacto: conteo final (${nextCatalog.assets.length}) > base + cap (${baselineCount + cfg.maxPromote}).`,
        );
      }

      const serializedCatalog = `${JSON.stringify(nextCatalog, null, 2)}\n`;
      await atomicWriteFile(CATALOG_JSON, serializedCatalog);

      // Validación estricta en proceso con tools/validate.mjs
      const validation = await validateProject({ root: ROOT, quiet: true });
      validationErrors = validation.errors || [];
      validationWarnings = validation.warnings || [];
      if (validationErrors.length > 0) {
        throw new Error(`Validación del catálogo fallida: ${validationErrors.slice(0, 5).join(" | ")}`);
      }

      // Verificar integridad post-escritura desde disco
      const verifyRaw = await readFile(CATALOG_JSON);
      const verifyParsed = JSON.parse(verifyRaw.toString("utf8"));
      if (verifyParsed.assets.length !== baselineCount + promotedAssets.length) {
        throw new Error("Discrepancia en el conteo tras escritura atómica de src/data/catalog.json.");
      }

      catalogSha256After = sha256Buffer(verifyRaw);
      finalCount = verifyParsed.assets.length;

      // Depurar promovidos y cuarentena de tools/inbox/queue.json y sincronizar tools/inbox/latest.json
      const remainingPending = queueData.pending.filter(
        (item) => item && !promotedCandidateIds.has(item.id) && !quarantineIds.has(item.id),
      );
      const nextQueue = {
        ...queueData,
        updated: todayStr,
        note: "Cola de descubrimiento diario gestionada por el pipeline autónomo de curación y seguridad de FLMX.",
        pending: remainingPending,
      };
      await mkdir(cfg.inboxDir, { recursive: true });
      await atomicWriteFile(queuePath, `${JSON.stringify(nextQueue, null, 1)}\n`);

      let nextLatest = {
        version: 1,
        generatedAt: timestamp,
        runId: todayStr,
        target: nextQueue.target || 1000,
      };
      if (latestRawBefore) {
        try {
          nextLatest = JSON.parse(latestRawBefore.toString("utf8"));
        } catch {
          // Usar estructura limpia si latest.json previo estaba corrupto.
        }
      }
      nextLatest.catalog = {
        assets: finalCount,
        version: nextCatalog.version,
      };
      nextLatest.queue = {
        total: remainingPending.length,
        bySource: countBy(remainingPending, (item) => item.source),
        byCategory: countBy(remainingPending, (item) => item.category),
        byLicense: countBy(remainingPending, (item) => item.license),
        newest: remainingPending.slice(0, 24).map((item) => item.id),
      };
      nextLatest.curation = {
        lastRunAt: timestamp,
        promoted: promotedAssets.length,
        quarantined: quarantineIds.size,
        metricsFile: "tools/inbox/curation-metrics.json",
      };
      await atomicWriteFile(latestPath, `${JSON.stringify(nextLatest, null, 2)}\n`);
    } catch (error) {
      validationPassed = false;
      rolledBack = true;
      await restoreBackups(backups);
      const restoredRaw = await readFile(CATALOG_JSON);
      catalogSha256After = sha256Buffer(restoredRaw);
      finalCount = baselineCount;
      if (!validationErrors.length) validationErrors.push(error.message);
    }
  } else {
    // En dry-run o sin altas, confirmar también que el catálogo base sigue íntegro y válido
    const validation = await validateProject({ root: ROOT, quiet: true });
    validationErrors = validation.errors || [];
    validationWarnings = validation.warnings || [];
    validationPassed = validationErrors.length === 0;
  }

  const rejectedTotal = Object.values(rejectedByLayer).reduce((sum, n) => sum + n, 0);
  const averagePromotedScore = promotedMeta.length
    ? Math.round((promotedMeta.reduce((sum, item) => sum + item.curationScore, 0) / promotedMeta.length) * 10) / 10
    : 0;
  const averageScannedScore = scannedScoreCount
    ? Math.round((scannedScoreSum / scannedScoreCount) * 10) / 10
    : 0;

  const metrics = {
    version: 1,
    timestamp,
    dryRun: cfg.dryRun,
    networkVerified: !cfg.skipNetwork,
    config: {
      maxPromote: cfg.maxPromote,
      minScore: cfg.minScore,
      httpTimeoutMs: HTTP_TIMEOUT_MS,
      maxRedirects: MAX_REDIRECTS,
    },
    integrity: {
      baselineCount,
      finalCount,
      delta: finalCount - baselineCount,
      catalogSha256Before,
      catalogSha256After,
      validationPassed,
      validationErrors: validationErrors.length,
      validationWarnings: validationWarnings.length,
      rolledBack,
    },
    pipeline: {
      inboxScanned: candidates.length,
      passedLayerA_schema: passedLayerA,
      passedLayerB_license: passedLayerB,
      passedLayerC_staticSecurity: passedLayerCStatic,
      passedLayerD_qualityThreshold: qualifiedForNetwork.length,
      liveHttpChecked,
      liveHttpPassed,
      promotedCount: promotedMeta.length,
      deferredByCapCount,
      rejectedTotal,
      quarantinedSecurityCount: quarantineIds.size,
      averagePromotedScore,
      averageScannedScore,
    },
    rejectedByLayer,
    rejectedBreakdown,
    promoted: promotedMeta,
    quarantinedSample: quarantined,
  };

  await mkdir(cfg.inboxDir, { recursive: true });
  await atomicWriteFile(metricsPath, `${JSON.stringify(metrics, null, 2)}\n`);

  const summaryMd = renderMarkdownSummary(metrics);
  if (!cfg.quiet) {
    console.log(summaryMd);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summaryMd}\n`, "utf8").catch(() => {});
  }

  if (!validationPassed || rolledBack) {
    console.error("✗ Curación abortada con rollback atómico:", validationErrors.join(" | "));
    process.exitCode = 1;
  }

  return metrics;
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  await runAutoCurate();
}
