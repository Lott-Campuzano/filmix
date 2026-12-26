# FLMX

**Archivo abierto de recursos para creativos e ingenieros.**

FLMX reúne tipografías, vídeo, audio, color, texturas, diseño, stock, código,
extensiones y herramientas. Cada ficha responde a tres preguntas: **quién lo
hizo**, **de dónde viene** y **qué permite su licencia**. Los recursos externos
se enlazan a su fuente oficial; no se redistribuyen binarios de terceros.

- Sitio multipágina en Astro + Tailwind, en español.
- Publicado en GitHub Pages: <https://lott-campuzano.github.io/filmix/>
- Catálogo de 1000 recursos en `src/data/catalog.json`, solo con licencias
  abiertas (públicas, permisivas o copyleft).
- Descubrimiento diario de hasta 1000 candidatos nuevos en una cola revisada
  por el owner (`tools/inbox/`). Nada se publica sin revisión humana.
- Solicitudes abiertas a cualquiera: se abren como issue público de GitHub o se
  copian como texto. Sin backend obligatorio, sin cookies ni analítica.
- Dos tipografías autoalojadas: **Inter** y **JetBrains Mono** (SIL OFL 1.1).

## Stack

| Pieza | Versión / uso |
| --- | --- |
| Astro | 7.4.14, salida estática |
| Tailwind CSS | 4.3.5 con `@tailwindcss/vite` |
| JS de cliente | `public/site.js`, sin islas ni frameworks |
| Datos | `src/data/catalog.json` |
| Solicitudes | Issue de GitHub o texto copiable; API externa opcional |
| Despliegue | GitHub Actions + GitHub Pages |

## Comandos

```bash
npm install
npm run dev          # http://localhost:4321/filmix/
npm run validate     # esquema, licencias y archivos locales
npm run discover     # búsqueda diaria de candidatos (requiere GITHUB_TOKEN)
npm run check:links  # comprueba enlaces oficiales (red)
npm run build        # valida y genera dist/
npm run preview      # sirve dist/
npm run check:types  # astro check (tipos y plantillas)
npm run test:unit    # 16 pruebas unitarias de catálogo, licencias y seguridad
npm run qa           # 13 dominios QA (96 comprobaciones) sobre el repositorio
npm run behemoth:verify  # contrato Behemoth + autoverificación del escáner
npm run behemoth:qa  # build + Behemoth run-qa (incluye pruebas unitarias)
npm run test:e2e     # Playwright: 1440/768/375, contraste WCAG y APCA
npm test             # compuerta completa (equivale a test-gate.yml)
```

## Estructura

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
  inbox/                    Cola de revisión del owner (no publica nada)
  check-links.mjs           Comprobación de enlaces
  behemoth/                 Behemoth vendorizado (MIT, commit fijado en FLMX.md)
scripts/
  unit-tests.mjs            Pruebas unitarias de negocio, datos y seguridad
  qa-suite.mjs              Suite QA de 13 dominios (ISO/IEC 25010 y 27001)
tests/e2e/                  Playwright: accesibilidad, contraste, filtros, kit
playwright.config.ts        Proyectos 1440 / 768 / 375 contra `npm run preview`
.coderabbit.yaml            Reglas de revisión automática alineadas con FLMX
.github/workflows/
  validate.yml              Validación y build en push/PR
  test-gate.yml             Compuerta completa para `test`, `main` y PR
  deploy-pages.yml          Construcción y despliegue en GitHub Pages
  discover-daily.yml        Búsqueda diaria y actualización de la cola
docs/                       Arquitectura, publicación, descubrimiento, etc.
```

## Catálogo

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

- `origin`: `external` (enlace a la fuente) o `local` (archivos propios en
  `public/assets/`).
- Los externos no llevan `files`; los locales sí, con rutas relativas a
  `public/`.
- `license` debe existir en `src/lib/licenses.ts` y ser abierta (`public`,
  `permissive` o `copyleft`).
- `cost`: `none`, `optional`, `paid` o `unknown`.
- `account`: `none`, `optional` o `required`.
- `legacy`: marca herramientas antiguas o sin mantenimiento.
- `verified`: fecha de la última revisión del enlace.

Esquema completo en [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

## Licencias y créditos

El catálogo solo admite licencias abiertas reales: CC0, dominio público, CC BY,
CC BY-SA, MIT, ISC, 0BSD, Apache, BSD, GPL, LGPL, MPL, AGPL, EPL, EUPL, OFL,
Zlib, BSL y Unlicense. El tipo (público, permisivo o copyleft) se muestra en
cada tarjeta y ficha.

Las licencias de plataforma, el freeware, las ediciones «gratuitas» con cuenta
obligatoria y las licencias solo para uso personal no entran al catálogo. Los
directorios que mezclan ese tipo de fuentes viven en `/fuentes`
(`src/data/font-sources.json`) solo como guía de consulta.

Los recursos externos pertenecen a sus autores. FLMX cita sitio, editor y
agradecimiento, y enlaza a la fuente oficial. Si un recurso no se puede
acreditar o su licencia no está clara, no se publica.

## Descubrimiento diario

`tools/discover-daily.mjs` busca candidatos nuevos en GitHub, npm y Open VSX,
descarta lo que ya está en el catálogo o en la cola y exige una licencia abierta
reconocible. El workflow `.github/workflows/discover-daily.yml` lo ejecuta cada
día a las 04:23 UTC y guarda hasta 1000 candidatos pendientes en
`tools/inbox/queue.json` junto a un resumen en `tools/inbox/latest.json`.

La cola es una propuesta: **solo el owner publica**. El script nunca modifica
`src/data/catalog.json`. El flujo está explicado en [`docs/DISCOVERY.md`](docs/DISCOVERY.md)
y en la página `/novedades`.

## Solicitudes

- `/pedir` propone recursos.
- La ficha de cada recurso permite pedir un permiso concreto.
- El sitio es estático: el formulario abre un issue público en GitHub con todos
  los datos redactados. Si el navegador bloquea la pestaña, muestra el texto
  para copiarlo y enviarlo al owner.
- Si se define `PUBLIC_FLMX_API`, el formulario intenta primero `POST` a ese
  endpoint y cae a GitHub si falla o no está configurado.
- Solo el owner publica. Cualquiera puede solicitar.

Ver [`docs/REQUESTS.md`](docs/REQUESTS.md).

## Variables de entorno

Ninguna es obligatoria para publicar en GitHub Pages. Copia `.env.example` a
`.env` solo si necesitas alguna:

```env
PUBLIC_FLMX_EMAIL=
PUBLIC_FLMX_API=
SITE_URL=https://lott-campuzano.github.io
BASE_PATH=/filmix
GITHUB_TOKEN=
```

`GITHUB_TOKEN` solo lo usa el descubrimiento diario (en Actions se pasa
`secrets.GITHUB_TOKEN`). `PUBLIC_FLMX_API` debe apuntar a un endpoint propio
que acepte el JSON del formulario y responda `{ "ok": true }`.

## Pruebas y compuerta

La rama `test` es la compuerta antes de `main`: si una prueba falla, el cambio se
queda en `test` y no se fusiona. El workflow `.github/workflows/test-gate.yml`
ejecuta en cada push a `test`/`main` y en pull requests:

1. `npm ci`, `npm audit --audit-level=high` y `npm run check:types`.
2. `npm run validate` y `npm run build`.
3. `scripts/unit-tests.mjs` (catálogo, licencias abiertas, URLs https, fuentes,
   marca, cola diaria y Behemoth vendorizado).
4. `tools/behemoth/bin/run-qa.mjs` (13 dominios, 96 comprobaciones) y
   `npm run behemoth:verify` (contrato + autoverificación del escáner).
5. Playwright contra `dist/` en 1440, 768 y 375: contraste real WCAG AA y APCA
   en tema día y noche, skip-link, tema persistente, Escape, diálogos centrados,
   filtros del catálogo, kit local, formularios con fallback y cero overflow.

En local, `npm test` encadena tipado, unitarias, Behemoth QA y E2E. Si no hay
Chromium de Playwright, en Windows se usa el Microsoft Edge instalado; los
artefactos de QA se ignoran en git.

## Despliegue en GitHub Pages

El repositorio es un *project site*: la URL pública es
`https://lott-campuzano.github.io/filmix/`. Por eso `astro.config.mjs` usa
`site: "https://lott-campuzano.github.io"` y `base: "/filmix"`, y
`src/lib/paths.ts` concentra `href()` y `asset()` para que todos los enlaces
internos incluyan la base.

1. En **Settings → Pages**, la fuente debe ser **GitHub Actions**
   (`build_type: workflow`).
2. Cada push a `main` ejecuta `.github/workflows/deploy-pages.yml`:
   `npm ci`, `npm run build`, `actions/configure-pages`,
   `actions/upload-pages-artifact` y `actions/deploy-pages`.
3. El workflow también se ejecuta a diario a las 05:41 UTC para reflejar la
   cola de descubrimiento, y a mano con `workflow_dispatch`.
4. `public/.nojekyll` evita que Jekyll procese los archivos.

La URL de un project site de GitHub Pages siempre incluye el usuario o la
organización (`/filmix/`). Para quitar el usuario haría falta un dominio propio
(`CNAME`) o publicar desde una cuenta u organización llamada `filmix`; en ese
caso habría que cambiar `SITE_URL`, `BASE_PATH` y el sitemap.

No hay backend `/api` en GitHub Pages: las solicitudes usan el issue de GitHub o
el texto copiable, y `/owner` es solo una consola informativa con `noindex`.

## Actualización semanal

Cada semana:

1. Revisar `tools/inbox/queue.json` y las solicitudes abiertas en GitHub.
2. Verificar licencia, autor, coste, cuenta y plataformas en la fuente original.
3. Añadir o sustituir fichas en `src/data/catalog.json` con `updated` y
   `verified`, manteniendo 1000 recursos exactos.
4. Ejecutar `npm run validate`, `npm run check:links` y `npm run build`.
5. Revisar el diff, hacer commit y push. GitHub Actions despliega en Pages.
6. Anotar la revisión en el mensaje de commit.

Checklist detallada en [`docs/PUBLISHING.md`](docs/PUBLISHING.md).

## Marcas

FLMX es el único nombre del proyecto. Las marcas y recursos citados pertenecen
a sus titulares; se usan con fines de atribución y enlace. FLMX no está
afiliado a ellos.
