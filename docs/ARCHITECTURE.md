# Arquitectura

FLMX es un sitio estático multipágina. No hay SPA ni base de datos en el camino
de lectura: el catálogo se compila desde JSON y las fichas son páginas
estáticas. Se publica en GitHub Pages como *project site* en
<https://lott-campuzano.github.io/filmix/>.

`src/data/catalog.json` es la fuente única del catálogo y vive versionado en git:
no hay base de datos ni copia paralela en `public/`. La cola diaria
(`tools/inbox/`) y el registro de permisos (`data/license-grants.json`) también
están en git, así que todo el estado publicado se puede restaurar desde un commit
anterior.

## Flujo

```text
src/data/catalog.json
        │
        ├─ src/lib/catalog.ts ──► tarjetas, fichas, filtros, JSON del kit
        ├─ src/lib/licenses.ts ─► registro de licencias abiertas
        ├─ src/lib/paths.ts ────► SITE_URL, BASE, href(), asset()
        └─ tools/validate.mjs ──► CI y build

Astro ──► dist/ (HTML, CSS, JS, assets) ──► GitHub Actions ──► GitHub Pages
tools/discover-daily.mjs ──► tools/inbox/ (cola revisada por el owner)
```

## Rutas

Todas las rutas lógicas viven bajo la base `/filmix/` en producción.

| Ruta | Contenido |
| --- | --- |
| `/` | Portada editorial con índice de categorías y destacados. |
| `/catalogo/` | Catálogo completo con filtros en cliente. |
| `/recurso/{id}/` | Ficha estática de cada recurso. |
| `/fuentes/` | Directorio de 99 sitios de tipografía. |
| `/novedades/` | Cola de descubrimiento diario y su proceso. |
| `/gracias/` | Agradecimientos con perfiles verificados. |
| `/como-funciona/` | Método, autoría, proceso y preguntas frecuentes. |
| `/legal/` | Normas, licencias, créditos, registro y privacidad. |
| `/pedir/` | Solicitud de carga y explicación de permisos. |
| `/owner/` | Consola informativa del owner (`noindex`). |
| `/catalogo.json` | Catálogo resumido para el kit local. |
| `/sitemap.xml` | Sitemap absoluto con la base de Pages. |
| `/robots.txt` | Rastreadores y sitemap. |

## Rutas y base

`astro.config.mjs` define `site` y `base` por entorno:

- `SITE_URL` (por defecto `https://lott-campuzano.github.io`)
- `BASE_PATH` (por defecto `/filmix`)

`src/lib/paths.ts` exporta `SITE_ORIGIN`, `BASE`, `SITE_URL`, `href()`,
`asset()` y `stripBase()`. Las páginas Astro usan `href()` para enlaces
internos y `asset()` para archivos de `public/`; `public/site.js` lee
`data-base` del `<body>` y construye las rutas con `route()`.

El `BaseLayout` calcula la URL canónica con `SITE_URL` + ruta lógica y añade
la barra final (`trailingSlash: "always"`, `build.format: "directory"`).

## Cliente

`public/site.js` es JS vanilla y se carga con `defer`. Gestiona:

- tema automático/día/noche y `localStorage` (`flmx-theme`);
- menú móvil;
- kit local (`flmx-kit-v1`) con datos de `/catalogo.json`;
- filtros por categoría, licencia, tipo, legacy, búsqueda y orden;
- copia de enlaces y créditos;
- formularios de solicitud: si `data-api` está vacío intenta abrir un issue de
  GitHub; si hay API configurada hace `POST` y cae al issue o al diálogo de
  texto copiable cuando falla.

No hay islas de Astro ni frameworks de cliente.

## Datos

- `src/data/catalog.json`: 1000 recursos y 10 categorías. Los tipos viven en
  `src/lib/catalog.ts`.
- `src/lib/licenses.ts`: 23 licencias abiertas; el tipo puede ser `public`,
  `permissive` o `copyleft`.
- `src/data/font-sources.json`: directorio de sitios de tipografía.
- `src/data/credits.json`: perfiles de agradecimiento verificados.
- `data/license-grants.json`: registro público de permisos especiales. Puede
  estar vacío: las licencias abiertas no necesitan registro.

## Solicitudes

En GitHub Pages no hay backend. `pedir` y las fichas preparan un issue público
de GitHub con el texto completo; si el navegador bloquea la pestaña o no hay
repo configurado, `FallbackDialog` muestra el texto para copiarlo y un enlace
`mailto:` si `PUBLIC_FLMX_EMAIL` está definido.

Opcionalmente, `PUBLIC_FLMX_API` permite apuntar a un endpoint propio (por
ejemplo, una función serverless en otro dominio). El navegador solo habla con
ese endpoint; nunca con una base de datos directamente.

## Seguridad

Al ser un sitio estático en GitHub Pages no se pueden enviar cabeceras HTTP
propias. La CSP se inyecta en producción como `<meta http-equiv="Content-Security-Policy">`
desde `src/layouts/BaseLayout.astro`:

```text
default-src 'self'; img-src 'self' data: https:; media-src 'self' https:;
font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self';
connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self';
form-action 'self'; manifest-src 'self'
```

- Solo se cargan fuentes autoalojadas (Inter y JetBrains Mono).
- Los estilos de `@font-face` se inyectan en línea; no hay scripts en línea.
- Las imágenes y medios externos se cargan por HTTPS desde sus fuentes
  originales.
- `referrer` es `strict-origin-when-cross-origin`.
- No hay cookies, analítica ni píxeles de seguimiento.

## Por qué estático

- Carga rápida y coste cero en GitHub Pages.
- Catálogo auditable en Git.
- Sin cookies, analítica ni tracking.
- Sin secretos en el navegador.

## Límites conocidos

- El catálogo se edita en JSON; no hay panel de escritura.
- Solo el owner publica, mediante commits revisados.
- Los recursos externos pueden cambiar de licencia o desaparecer: cada ficha
  guarda `verified` y `tools/check-links.mjs` ayuda a detectarlo.
- Sin `PUBLIC_FLMX_API`, las solicitudes son públicas (issue de GitHub o texto
  enviado por la persona).
- La URL de Pages incluye el usuario mientras no haya dominio propio.
