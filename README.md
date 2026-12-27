<p align="center"><img src="public/favicon.svg" width="84" height="84" alt="FLMX" /></p>

# FLMX

[English](#english) · [Español](#español) · [Live Site](https://lott-campuzano.github.io/filmix/)

---

<a id="english"></a>

## English

**Open archive of resources for creatives and engineers.**

FLMX brings together typefaces, video, audio, color, textures, design, stock, code, extensions, and tools. Every entry answers three questions: **who made it**, **where it comes from**, and **what its license allows**. External resources link straight to their official source; no third-party binaries are redistributed.

- Multi-page Astro + Tailwind site (Spanish UI).
- Live on GitHub Pages: <https://lott-campuzano.github.io/filmix/>
- 1,000+ resource catalog in `src/data/catalog.json`, strictly open licenses (public domain, permissive, or copyleft).
- Autonomous daily discovery, 6-layer security/anti-malware curation (`tools/auto-curate-publish.mjs`), and automatic GitHub Pages deployment with zero manual approvals.
- Open requests for anyone: opens a public GitHub issue or gives you copyable text. No mandatory backend, no cookies, no analytics.
- Two self-hosted typefaces: **Inter** and **JetBrains Mono** (SIL OFL 1.1).

### Tech stack

| Piece | Version / role |
| --- | --- |
| Astro | 7.4.14, static output |
| Tailwind CSS | 4.3.5 via `@tailwindcss/vite` |
| Client JS | `public/site.js`, no islands or UI frameworks |
| Data | `src/data/catalog.json` |
| Requests | GitHub issue or copyable text; optional external API |
| Deployment | GitHub Actions + GitHub Pages |

### Commands

```bash
npm install
npm run dev          # http://localhost:4321/filmix/
npm run validate     # schema, licenses, and local files
npm run discover     # daily candidate search (requires GITHUB_TOKEN)
npm run curate:auto  # 6-layer security, anti-malware & quality auto-curation
npm run check:links  # checks official URLs (network)
npm run build        # validates and builds dist/
npm run preview      # serves dist/
npm run check:types  # astro check (types and templates)
npm run test:unit    # 17 unit tests covering catalog, licenses, and security
npm run qa           # 13 QA domains (96 checks) across the repo
npm run behemoth:verify  # Behemoth contract + scanner self-check
npm run behemoth:qa  # build + Behemoth run-qa (includes unit tests)
npm run test:e2e     # Playwright: 1440/768/375, WCAG & APCA contrast
npm test             # full gate (mirrors test-gate.yml)
```

### Project structure

```text
data/license-grants.json    Public log of granted permissions
public/
  assets/                   Own assets and samples
  site.js                   Filters, kit, theme, copy, and requests
  theme-boot.js             Applies theme before first paint
  .nojekyll                 Disables Jekyll processing on GitHub Pages
src/
  components/               Header, footer, cards, previews, dialogs
  data/catalog.json         Single source of truth for the catalog
  data/font-sources.json    Directory of 99 typography sites (/fuentes)
  data/credits.json         Attribution / thank-you profiles (/gracias)
  layouts/BaseLayout.astro  Metadata, production CSP, and fonts
  lib/catalog.ts            Catalog types and helpers
  lib/licenses.ts           Open license registry
  lib/paths.ts              SITE_URL, BASE, href(), asset(), stripBase()
  lib/site.ts               Brand, navigation, and contact
  pages/                    Home, catalog, detail pages, fonts, updates,
                            credits, how it works, legal, request, and owner
  styles/global.css         Tokens, components, and visual direction
tools/
  validate.mjs              Catalog validation
  discover-daily.mjs        Daily discovery (GitHub, npm, Open VSX)
  auto-curate-publish.mjs   6-layer security, anti-malware & auto-publish gate
  inbox/                    Discovery queue (`queue.json`, `latest.json`) and
                            security metrics (`curation-metrics.json`)
  check-links.mjs           Link checker
  behemoth/                 Vendored Behemoth (MIT, pinned commit in FLMX.md)
scripts/
  unit-tests.mjs            Business, data, and security unit tests
  qa-suite.mjs              13-domain QA suite (ISO/IEC 25010 & 27001)
tests/e2e/                  Playwright: accessibility, contrast, filters, kit
playwright.config.ts        1440 / 768 / 375 viewports against `npm run preview`
.coderabbit.yaml            Automated review rules aligned with FLMX
.github/workflows/
  auto-discover-publish.yml Autonomous daily discovery, curation, security & Pages deploy
  validate.yml              Validation and build on push/PR
  test-gate.yml             Full gate for `test`, `main`, and PRs
  deploy-pages.yml          Build and deploy to GitHub Pages on push/manual
  discover-daily.yml        Manual queue-only discovery (no catalog writes)
docs/                       Architecture, publishing, discovery, etc.
```

### Catalog

Every resource lives in `src/data/catalog.json`. Core fields:

```json
{
  "id": "tools-krita",
  "title": "Krita",
  "category": "tools",
  "origin": "external",
  "summary": "Pintura digital libre.",
  "description": "…",
  "tags": ["pintura", "ilustración"],
  "formats": ["Standalone", "PSD"],
  "license": "GPL-3.0",
  "author": "Krita Foundation",
  "platforms": ["Windows", "macOS", "Linux"],
  "compatibility": ["Tableta gráfica", "Animación 2D"],
  "cost": "none",
  "account": "none",
  "repo": "https://github.com/KDE/krita",
  "source": {
    "site": "Krita",
    "url": "https://krita.org/",
    "editor": "Krita Foundation",
    "thanks": "Gracias a Krita Foundation por mantener Krita con una licencia abierta."
  },
  "preview": { "kind": "icons", "label": "KR", "palette": ["#181715", "#ece8dd", "#e06a4b"] },
  "updated": "2026-12-19",
  "verified": "2026-12-19"
}
```

Rules:

- `origin`: `external` (links to upstream) or `local` (own files under `public/assets/`).
- External entries omit `files`; local entries list paths relative to `public/`.
- `license` must exist in `src/lib/licenses.ts` and be open (`public`, `permissive`, or `copyleft`).
- `cost`: `none`, `optional`, `paid`, or `unknown`.
- `account`: `none`, `optional`, or `required`.
- `legacy`: flags older or unmaintained tools.
- `verified`: date the link was last checked.

Full schema in [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

### Licenses and credits

The catalog only accepts genuine open licenses: CC0, public domain, CC BY, CC BY-SA, MIT, ISC, 0BSD, Apache, BSD, GPL, LGPL, MPL, AGPL, EPL, EUPL, OFL, Zlib, BSL, and Unlicense. The license class (`public`, `permissive`, or `copyleft`) is shown on every card and detail page.

Platform licenses, freeware, "free" tiers that require an account, and personal-use-only licenses are kept out of the catalog. Directories that mix those font licenses live in `/fuentes` (`src/data/font-sources.json`) purely as a reference guide.

External resources belong to their authors. FLMX credits the site, publisher, and thank-you note, and links to the official source. If an asset cannot be credited or its license is unclear, it doesn't get published.

### Autonomous discovery, security curation & publishing

FLMX runs a zero-manual-approval daily cycle via `.github/workflows/auto-discover-publish.yml` (daily at `04:23 UTC` and manually via `workflow_dispatch` with `target`, `max_promote`, and `dry_run` inputs):

1. **Discovery (`tools/discover-daily.mjs`)**: scans GitHub, npm, and Open VSX for new open-licensed candidates and refreshes `tools/inbox/queue.json` and `tools/inbox/latest.json`.
2. **6-Layer Security, Anti-Corruption & Quality Gate (`tools/auto-curate-publish.mjs`)**:
   - **Layer A — Anti-Corruption & Schema Integrity**: captures baseline entry count and SHA-256 hash, enforces strict UTF-8/field bounds, rejects control chars/null bytes, and deduplicates against IDs, normalized titles, canonical URLs, repos, and package names.
   - **Layer B — SPDX Open-License Gate**: accepts only verified open licenses registered in `src/lib/licenses.ts`, rejecting compound expressions, proprietary/non-commercial traps, trialware, and email-to-download gates.
   - **Layer C — Anti-Malware & URL/Domain Defense**: enforces `https://` only; blocks raw IPs, private/loopback CIDRs, punycode/IDN homographs (`xn--`), URL shorteners, paste/file-drop hosts, direct executable/script extensions, XSS/HTML injection payloads, and Unicode BiDi/zero-width spoofing; performs live `HEAD`/`GET` verification (8 s timeout, max 4 validated redirects, HTTP 200–299, rejecting dangerous binary `Content-Type` and `Content-Disposition` headers).
   - **Layer D — Curation Quality Score (0–100)**: scores trusted open-source origin, community traction, maintenance freshness, verified license, metadata completeness, category relevance, and live HTTP check. Only candidates scoring `>= 80` are auto-promoted; lower-scoring or flagged entries are quarantined with explicit reasons.
   - **Layer E — Per-Run Blast-Radius Cap**: limits auto-promotions per run (default `FLMX_MAX_PROMOTE=25`) and asserts post-merge bounds (`baseline <= final <= baseline + cap`) to prevent mass corruption or truncation.
   - **Layer F — Atomic Write & Rollback**: snapshots original catalog/inbox bytes in memory, writes atomically via temp file rename, runs `validateProject()` (`tools/validate.mjs`) in-process, and restores original bytes automatically on any error.
3. **Repository-Wide Security & Build Gates**: runs `npm run validate`, `npm run behemoth:scan` (Behemoth anti-malware & supply-chain scanner), `npm run test:unit`, and full Astro production `npm run build`.
4. **Metrics & Automatic Pages Deployment**: writes structured security and curation telemetry (counts, SHA-256 before/after, rejection/quarantine breakdown, average scores, promoted list) to `tools/inbox/curation-metrics.json`, publishes a Markdown report to `GITHUB_STEP_SUMMARY`, uploads the metrics artifact, commits to `main`, and deploys the verified `dist/` directly to GitHub Pages via `actions/deploy-pages@v4` with zero manual approvals.

Run locally without modifying files or hitting the network:

```bash
node tools/auto-curate-publish.mjs --dry-run --skip-network
```

### Requests

- `/pedir` submits resource suggestions.
- Each resource page lets you request a specific permission grant.
- The site is static: the form opens a prefilled public GitHub issue. If the browser blocks the tab, it gives you copyable text to send to the owner.
- If `PUBLIC_FLMX_API` is set, the form tries `POST`ing to that endpoint first and falls back to GitHub if it fails or isn't configured.
- Anyone can submit suggestions; routine open-source curation runs autonomously through the 6-layer security pipeline.

See [`docs/REQUESTS.md`](docs/REQUESTS.md).

### Environment variables

None are required to publish on GitHub Pages. Copy `.env.example` to `.env` only if needed:

```env
PUBLIC_FLMX_EMAIL=
PUBLIC_FLMX_API=
SITE_URL=https://lott-campuzano.github.io
BASE_PATH=/filmix
GITHUB_TOKEN=
FLMX_MAX_PROMOTE=25
```

`GITHUB_TOKEN` is only used by daily discovery (Actions supplies `secrets.GITHUB_TOKEN`). `FLMX_MAX_PROMOTE` controls the per-run auto-promotion blast-radius cap (default `25`). `PUBLIC_FLMX_API` should point to your own endpoint accepting the form JSON and returning `{ "ok": true }`.

### Tests and gate

The `test` branch acts as the gate before `main`: if any check fails, changes stay on `test` and aren't merged. `.github/workflows/test-gate.yml` runs on pushes to `test`/`main` and pull requests:

1. `npm ci`, `npm audit --audit-level=high`, and `npm run check:types`.
2. `npm run validate` and `npm run build`.
3. `scripts/unit-tests.mjs` (catalog, open licenses, HTTPS URLs, font sources, branding, daily queue, autonomous security gate, and vendored Behemoth).
4. `tools/behemoth/bin/run-qa.mjs` (13 domains, 96 checks) and `npm run behemoth:verify` (contract + scanner self-check).
5. Playwright against `dist/` at 1440, 768, and 375: real WCAG AA & APCA contrast in day/night themes, skip-link, persistent theme, Escape handling, centered dialogs, catalog filters, local kit, fallback forms, and zero overflow.

Locally, `npm test` chains typechecking, unit tests, Behemoth QA, and E2E. If Playwright Chromium isn't installed, Windows falls back to Microsoft Edge; QA artifacts are gitignored.

### Deploying to GitHub Pages

This repo is a *project site*: the public URL is `https://lott-campuzano.github.io/filmix/`. That's why `astro.config.mjs` sets `site: "https://lott-campuzano.github.io"` and `base: "/filmix"`, and `src/lib/paths.ts` centralizes `href()` and `asset()` so every internal link carries the base path.

1. Under **Settings → Pages**, set the source to **GitHub Actions** (`build_type: workflow`).
2. `.github/workflows/auto-discover-publish.yml` runs daily at 04:23 UTC (and on `workflow_dispatch`), curates verified resources, commits to `main`, and deploys the verified `dist/` directly to GitHub Pages in the same workflow.
3. Every direct push to `main` also runs `.github/workflows/deploy-pages.yml`: `npm ci`, `npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`.
4. `public/.nojekyll` prevents Jekyll from touching the output.

A GitHub Pages project site URL always includes the user or org (`/filmix/`). Dropping it requires a custom domain (`CNAME`) or publishing under a user/org named `filmix`, along with updating `SITE_URL`, `BASE_PATH`, and the sitemap.

There is no `/api` backend on GitHub Pages: requests use GitHub issues or copyable text, and `/owner` is a read-only `noindex` console.

### Metrics & optional audit

Routine discovery, curation, verification, and publishing require zero manual approvals. Whenever you want to audit the pipeline:

1. Inspect `tools/inbox/curation-metrics.json` or the `flmx-curation-metrics` workflow artifact and GitHub Step Summary.
2. Trigger `.github/workflows/auto-discover-publish.yml` with `dry_run: true` to preview changes without writing to `src/data/catalog.json` or deploying.
3. For manual local edits, run `npm run validate`, `npm run behemoth:scan`, `npm run test:unit`, and `npm run build`.

Full checklist in [`docs/PUBLISHING.md`](docs/PUBLISHING.md).

### Trademarks

FLMX is the project's sole name. Cited trademarks and resources belong to their respective owners and are used for attribution and linking only. FLMX is not affiliated with them.

---

<a id="español"></a>

### Documentation & Help

- **Full manual (Getting Started → Troubleshooting):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Interactive Help page:** <https://lott-campuzano.github.io/filmix/ayuda>
- **Contact (only official channels):**
  - Open a GitHub Issue: <https://github.com/Lott-Campuzano/filmix/issues/new>
  - Email: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)

## Español

**Archivo abierto de recursos para creativos e ingenieros.**

FLMX reúne tipografías, vídeo, audio, color, texturas, diseño, stock, código, extensiones y herramientas. Cada ficha responde a tres preguntas: **quién lo hizo**, **de dónde viene** y **qué permite su licencia**. Los recursos externos se enlazan a su fuente oficial; no se redistribuyen binarios de terceros.

- Sitio multipágina en Astro + Tailwind, en español.
- Publicado en GitHub Pages: <https://lott-campuzano.github.io/filmix/>
- Catálogo de más de 1000 recursos en `src/data/catalog.json`, solo con licencias abiertas (públicas, permisivas o copyleft).
- Ciclo autónomo diario de descubrimiento, curación con 6 capas de seguridad y anti-malware (`tools/auto-curate-publish.mjs`) y despliegue automático en GitHub Pages sin aprobaciones manuales.
- Solicitudes abiertas a cualquiera: se abren como issue público de GitHub o se copian como texto. Sin backend obligatorio, sin cookies ni analítica.
- Dos tipografías autoalojadas: **Inter** y **JetBrains Mono** (SIL OFL 1.1).

### Stack

| Pieza | Versión / uso |
| --- | --- |
| Astro | 7.4.14, salida estática |
| Tailwind CSS | 4.3.5 con `@tailwindcss/vite` |
| JS de cliente | `public/site.js`, sin islas ni frameworks |
| Datos | `src/data/catalog.json` |
| Solicitudes | Issue de GitHub o texto copiable; API externa opcional |
| Despliegue | GitHub Actions + GitHub Pages |

### Comandos

```bash
npm install
npm run dev          # http://localhost:4321/filmix/
npm run validate     # esquema, licencias y archivos locales
npm run discover     # búsqueda diaria de candidatos (requiere GITHUB_TOKEN)
npm run curate:auto  # curación autónoma con 6 capas de seguridad y anti-malware
npm run check:links  # comprueba enlaces oficiales (red)
npm run build        # valida y genera dist/
npm run preview      # sirve dist/
npm run check:types  # astro check (tipos y plantillas)
npm run test:unit    # 17 pruebas unitarias de catálogo, licencias y seguridad
npm run qa           # 13 dominios QA (96 comprobaciones) sobre el repositorio
npm run behemoth:verify  # contrato Behemoth + autoverificación del escáner
npm run behemoth:qa  # build + Behemoth run-qa (incluye pruebas unitarias)
npm run test:e2e     # Playwright: 1440/768/375, contraste WCAG y APCA
npm test             # compuerta completa (equivale a test-gate.yml)
```

### Estructura

```text
data/license-grants.json    Registro público de permisos concedidos
public/
  assets/                   Recursos propios y muestras
  site.js                   Filtros, kit, tema, copia y solicitudes
  theme-boot.js             Tema antes del primer pintado
  .nojekyll                 Evita el procesado Jekyll en GitHub Pages
src/
  components/               Cabecera, pie, tarjetas, previews, diálogos
  data/catalog.json         Fuente única del catálogo
  data/font-sources.json    Directorio de 99 sitios de tipografía (/fuentes)
  data/credits.json         Perfiles de agradecimiento (/gracias)
  layouts/BaseLayout.astro  Metadatos, CSP en producción y fuentes
  lib/catalog.ts            Tipos y helpers del catálogo
  lib/licenses.ts           Registro de licencias abiertas
  lib/paths.ts              SITE_URL, BASE, href(), asset(), stripBase()
  lib/site.ts               Marca, navegación y contacto
  pages/                    Inicio, catálogo, fichas, fuentes, novedades,
                            gracias, cómo funciona, legal, pedir y owner
  styles/global.css         Tokens, componentes y dirección visual
tools/
  validate.mjs              Validación del catálogo
  discover-daily.mjs        Descubrimiento diario (GitHub, npm, Open VSX)
  auto-curate-publish.mjs   Compuerta autónoma de 6 capas (seguridad y curación)
  inbox/                    Cola de descubrimiento (`queue.json`, `latest.json`) y
                            métricas de seguridad (`curation-metrics.json`)
  check-links.mjs           Comprobación de enlaces
  behemoth/                 Behemoth vendorizado (MIT, commit fijado en FLMX.md)
scripts/
  unit-tests.mjs            Pruebas unitarias de negocio, datos y seguridad
  qa-suite.mjs              Suite QA de 13 dominios (ISO/IEC 25010 y 27001)
tests/e2e/                  Playwright: accesibilidad, contraste, filtros, kit
playwright.config.ts        Proyectos 1440 / 768 / 375 contra `npm run preview`
.coderabbit.yaml            Reglas de revisión automática alineadas con FLMX
.github/workflows/
  auto-discover-publish.yml Ciclo autónomo diario: descubrimiento, curación, seguridad y Pages
  validate.yml              Validación y build en push/PR
  test-gate.yml             Compuerta completa para `test`, `main` y PR
  deploy-pages.yml          Construcción y despliegue en GitHub Pages en push/manual
  discover-daily.yml        Búsqueda manual solo-cola (sin editar el catálogo)
docs/                       Arquitectura, publicación, descubrimiento, etc.
```

### Catálogo

Cada recurso vive en `src/data/catalog.json`. Campos principales:

```json
{
  "id": "tools-krita",
  "title": "Krita",
  "category": "tools",
  "origin": "external",
  "summary": "Pintura digital libre.",
  "description": "…",
  "tags": ["pintura", "ilustración"],
  "formats": ["Standalone", "PSD"],
  "license": "GPL-3.0",
  "author": "Krita Foundation",
  "platforms": ["Windows", "macOS", "Linux"],
  "compatibility": ["Tableta gráfica", "Animación 2D"],
  "cost": "none",
  "account": "none",
  "repo": "https://github.com/KDE/krita",
  "source": {
    "site": "Krita",
    "url": "https://krita.org/",
    "editor": "Krita Foundation",
    "thanks": "Gracias a Krita Foundation por mantener Krita con una licencia abierta."
  },
  "preview": { "kind": "icons", "label": "KR", "palette": ["#181715", "#ece8dd", "#e06a4b"] },
  "updated": "2026-12-19",
  "verified": "2026-12-19"
}
```

Reglas:

- `origin`: `external` (enlace a la fuente) o `local` (archivos propios en `public/assets/`).
- Los externos no llevan `files`; los locales sí, con rutas relativas a `public/`.
- `license` debe existir en `src/lib/licenses.ts` y ser abierta (`public`, `permissive` o `copyleft`).
- `cost`: `none`, `optional`, `paid` o `unknown`.
- `account`: `none`, `optional` o `required`.
- `legacy`: marca herramientas antiguas o sin mantenimiento.
- `verified`: fecha de la última revisión del enlace.

Esquema completo en [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

### Licencias y créditos

El catálogo solo admite licencias abiertas reales: CC0, dominio público, CC BY, CC BY-SA, MIT, ISC, 0BSD, Apache, BSD, GPL, LGPL, MPL, AGPL, EPL, EUPL, OFL, Zlib, BSL y Unlicense. El tipo (público, permisivo o copyleft) se muestra en cada tarjeta y ficha.

Las licencias de plataforma, el freeware, las ediciones «gratuitas» con cuenta obligatoria y las licencias solo para uso personal no entran al catálogo. Los directorios que mezclan ese tipo de fuentes viven en `/fuentes` (`src/data/font-sources.json`) solo como guía de consulta.

Los recursos externos pertenecen a sus autores. FLMX cita sitio, editor y agradecimiento, y enlaza a la fuente oficial. Si un recurso no se puede acreditar o su licencia no está clara, no se publica.

### Descubrimiento, curación segura y publicación autónoma

FLMX ejecuta un ciclo diario completamente autónomo sin aprobaciones manuales mediante `.github/workflows/auto-discover-publish.yml` (todos los días a las `04:23 UTC` y bajo demanda vía `workflow_dispatch` con parámetros `target`, `max_promote` y `dry_run`):

1. **Descubrimiento (`tools/discover-daily.mjs`)**: busca candidatos abiertos en GitHub, npm y Open VSX y actualiza `tools/inbox/queue.json` y `tools/inbox/latest.json`.
2. **Compuerta de 6 capas contra corrupción, malware y baja calidad (`tools/auto-curate-publish.mjs`)**:
   - **Capa A — Integridad y anti-corrupción**: calcula el conteo base y el hash SHA-256 de `src/data/catalog.json`, valida esquema estricto, UTF-8 limpio, límites de longitud, ausencia de caracteres de control o bytes nulos y deduplica por ID, título normalizado, URL canónica, repositorio y nombre de paquete.
   - **Capa B — Compuerta SPDX de licencias abiertas**: solo admite las 23 licencias abiertas registradas en `src/lib/licenses.ts`; descarta expresiones compuestas, trampas no comerciales, trialware y descargas condicionadas a registro o correo.
   - **Capa C — Defensa anti-malware y reputación de URLs**: exige `https://`; bloquea IPs directas, rangos privados/loopback, homógrafos punycode (`xn--`), acortadores, hosts de pastebin/drop, extensiones ejecutables o scripts directos, cargas XSS/HTML y spoofing Unicode BiDi/zero-width; realiza verificación HTTP en vivo (`HEAD`/`GET`, timeout de 8 s, máximo 4 redirecciones validadas, estado 200–299 y bloqueo de cabeceras `Content-Type` y `Content-Disposition` ejecutables).
   - **Capa D — Puntuación de curación (0–100)**: evalúa origen abierto confiable, tracción comunitaria, mantenimiento reciente, licencia verificada, calidad de metadatos, relevancia de categoría y verificación HTTP. Solo los candidatos con puntuación `>= 80` se autopromueven; el resto se rechaza o entra en cuarentena con motivo explícito.
   - **Capa E — Límite de radio de impacto**: acota las altas por ejecución (por defecto `FLMX_MAX_PROMOTE=25`) y comprueba que el catálogo resultante cumpla `base <= final <= base + tope` para impedir truncamientos o corrupción masiva.
   - **Capa F — Escritura atómica y reversión automática**: guarda instantánea en memoria de los archivos originales, escribe de forma atómica con archivo temporal, ejecuta `validateProject()` (`tools/validate.mjs`) en proceso y restaura los bytes originales automáticamente si ocurre cualquier fallo.
3. **Auditoría integral del repositorio y build**: ejecuta `npm run validate`, `npm run behemoth:scan` (escáner anti-malware y supply-chain Behemoth), `npm run test:unit` y el build completo de producción en Astro (`npm run build`).
4. **Métricas y despliegue directo en GitHub Pages**: guarda métricas detalladas (conteos, SHA-256 antes/después, desglose de rechazos y cuarentena, puntuación media y lista de promovidos) en `tools/inbox/curation-metrics.json`, publica un resumen Markdown en `GITHUB_STEP_SUMMARY`, sube el artefacto de métricas, hace commit en `main` y despliega `dist/` directamente en GitHub Pages con `actions/deploy-pages@v4` sin intervención manual.

Prueba local sin modificar archivos ni usar red:

```bash
node tools/auto-curate-publish.mjs --dry-run --skip-network
```

### Solicitudes

- `/pedir` propone recursos.
- La ficha de cada recurso permite pedir un permiso concreto.
- El sitio es estático: el formulario abre un issue público en GitHub con todos los datos redactados. Si el navegador bloquea la pestaña, muestra el texto para copiarlo y enviarlo al owner.
- Si se define `PUBLIC_FLMX_API`, el formulario intenta primero `POST` a ese endpoint y cae a GitHub si falla o no está configurado.
- Cualquiera puede enviar propuestas; la curación rutinaria de recursos abiertos corre de forma autónoma a través del pipeline seguro de 6 capas.

Ver [`docs/REQUESTS.md`](docs/REQUESTS.md).

### Variables de entorno

Ninguna es obligatoria para publicar en GitHub Pages. Copia `.env.example` a `.env` solo si necesitas alguna:

```env
PUBLIC_FLMX_EMAIL=
PUBLIC_FLMX_API=
SITE_URL=https://lott-campuzano.github.io
BASE_PATH=/filmix
GITHUB_TOKEN=
FLMX_MAX_PROMOTE=25
```

`GITHUB_TOKEN` solo lo usa el descubrimiento diario (en Actions se pasa `secrets.GITHUB_TOKEN`). `FLMX_MAX_PROMOTE` define el tope máximo de recursos autopublicados por ejecución (por defecto `25`). `PUBLIC_FLMX_API` debe apuntar a un endpoint propio que acepte el JSON del formulario y responda `{ "ok": true }`.

### Pruebas y compuerta

La rama `test` es la compuerta antes de `main`: si una prueba falla, el cambio se queda en `test` y no se fusiona. El workflow `.github/workflows/test-gate.yml` ejecuta en cada push a `test`/`main` y en pull requests:

1. `npm ci`, `npm audit --audit-level=high` y `npm run check:types`.
2. `npm run validate` y `npm run build`.
3. `scripts/unit-tests.mjs` (catálogo, licencias abiertas, URLs https, fuentes, marca, cola diaria, compuerta autónoma de seguridad y Behemoth vendorizado).
4. `tools/behemoth/bin/run-qa.mjs` (13 dominios, 96 comprobaciones) y `npm run behemoth:verify` (contrato + autoverificación del escáner).
5. Playwright contra `dist/` en 1440, 768 y 375: contraste real WCAG AA y APCA en tema día y noche, skip-link, tema persistente, Escape, diálogos centrados, filtros del catálogo, kit local, formularios con fallback y cero overflow.

En local, `npm test` encadena tipado, unitarias, Behemoth QA y E2E. Si no hay Chromium de Playwright, en Windows se usa el Microsoft Edge instalado; los artefactos de QA se ignoran en git.

### Despliegue en GitHub Pages

El repositorio es un *project site*: la URL pública es `https://lott-campuzano.github.io/filmix/`. Por eso `astro.config.mjs` usa `site: "https://lott-campuzano.github.io"` y `base: "/filmix"`, y `src/lib/paths.ts` concentra `href()` y `asset()` para que todos los enlaces internos incluyan la base.

1. En **Settings → Pages**, la fuente debe ser **GitHub Actions** (`build_type: workflow`).
2. `.github/workflows/auto-discover-publish.yml` corre a diario a las 04:23 UTC (y manualmente con `workflow_dispatch`), cura recursos verificados, actualiza `main` y despliega el `dist/` validado directamente en GitHub Pages dentro del mismo workflow.
3. Cada push directo a `main` también ejecuta `.github/workflows/deploy-pages.yml`: `npm ci`, `npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact` y `actions/deploy-pages`.
4. `public/.nojekyll` evita que Jekyll procese los archivos.

La URL de un project site de GitHub Pages siempre incluye el usuario o la organización (`/filmix/`). Para quitar el usuario haría falta un dominio propio (`CNAME`) o publicar desde una cuenta u organización llamada `filmix`; en ese caso habría que cambiar `SITE_URL`, `BASE_PATH` y el sitemap.

No hay backend `/api` en GitHub Pages: las solicitudes usan el issue de GitHub o el texto copiable, y `/owner` es solo una consola informativa con `noindex`.

### Métricas y auditoría opcional

El descubrimiento, la curación, la verificación y el despliegue funcionan sin aprobaciones manuales. Si deseas auditar el comportamiento en cualquier momento:

1. Revisa `tools/inbox/curation-metrics.json`, el artefacto `flmx-curation-metrics` y el resumen de ejecución en GitHub Actions.
2. Ejecuta `.github/workflows/auto-discover-publish.yml` con `dry_run: true` para simular altas y métricas sin escribir en `src/data/catalog.json` ni desplegar.
3. Para cambios manuales en local, ejecuta `npm run validate`, `npm run behemoth:scan`, `npm run test:unit` y `npm run build`.

Checklist detallada en [`docs/PUBLISHING.md`](docs/PUBLISHING.md).

### Marcas

FLMX es el único nombre del proyecto. Las marcas y recursos citados pertenecen a sus titulares; se usan con fines de atribución y enlace. FLMX no está afiliado a ellos.

### Documentación y Ayuda

- **Manual completo (Getting Started → Problemas y soluciones):** [`docs/DOCUMENTACION.md`](docs/DOCUMENTACION.md)
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/filmix/ayuda>
- **Contacto (únicos medios oficiales):**
  - Abrir un Issue en GitHub: <https://github.com/Lott-Campuzano/filmix/issues/new>
  - Correo electrónico: <mailto:lott-campuzano@proton.me> (`lott-campuzano@proton.me`)
