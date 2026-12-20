# Especificación de recursos

`src/data/catalog.json` es la fuente única. El validador
(`node tools/validate.mjs`) comprueba el esquema, las licencias y los archivos
antes de construir.

## Estructura del catálogo

```json
{
  "version": "2026.12.19",
  "updated": "2026-12-19",
  "categories": [
    {
      "id": "fonts",
      "name": "Tipografía",
      "dir": "assets/typefaces",
      "prefix": "font",
      "glyph": "Aa",
      "tagline": "Familias libres para interfaz, editorial y display."
    }
  ],
  "assets": []
}
```

Categorías actuales: `fonts`, `video`, `audio`, `color`, `textures`, `design`,
`extensions`, `code`, `stock` y `tools`.

## Recurso

| Campo | Obligatorio | Regla |
| --- | --- | --- |
| `id` | Sí | Slug único en kebab-case. |
| `title` | Sí | Nombre visible. |
| `category` | Sí | Debe existir en `categories`. |
| `origin` | Sí | `external` o `local`. |
| `summary` | Sí | Una frase para la tarjeta. |
| `description` | Sí | Texto de la ficha. |
| `tags` | Sí | Array no vacío de strings. |
| `formats` | Sí | Array no vacío de strings. |
| `license` | Sí | Id registrado en `src/lib/licenses.ts`. |
| `licenseNote` | No | Aclaración de la licencia concreta. |
| `author` | Sí | Persona, estudio o comunidad. |
| `source` | Sí | `site`, `url`, `editor` y `thanks`. |
| `platforms` | No | Sistemas disponibles. |
| `compatibility` | No | DAW, host, motor o dispositivo compatible. |
| `cost` | No | `none`, `optional`, `paid`, `unknown`. |
| `costNote` | No | Qué parte tiene coste. |
| `account` | No | `none`, `optional`, `required`. |
| `accountNote` | No | Dónde y para qué hace falta cuenta. |
| `repo` | No | URL https del repositorio. |
| `legacy` | No | `true` para proyectos antiguos o sin mantenimiento. |
| `verified` | No | Fecha `YYYY-MM-DD` de revisión del enlace. |
| `updated` | Sí | Fecha `YYYY-MM-DD` del último cambio. |
| `preview` | No | `kind`, `label` y `palette` para el fallback CSS. |
| `media` | No | `poster` y `sample { type, url }`. |
| `files` | Según origen | Vacío en externos; no vacío en locales. |
| `links` | No | Enlaces adicionales con `label` y `url` https. |

## Recursos externos

```json
{
  "id": "audio-dexed",
  "origin": "external",
  "license": "GPL-3.0",
  "platforms": ["Windows", "macOS", "Linux"],
  "compatibility": ["DAW con VST3/AU/LV2", "Standalone"],
  "cost": "none",
  "account": "none",
  "repo": "https://github.com/asb2m10/dexed",
  "source": {
    "site": "Dexed",
    "url": "https://asb2m10.github.io/dexed/",
    "editor": "asb2m10",
    "thanks": "Gracias a asb2m10 por publicar Dexed y mantener su licencia accesible."
  }
}
```

- No se alojan binarios de terceros.
- `source.url` debe ser la página oficial, no un reupload ni un acortador.
- Si el recurso requiere cuenta, dilo en `account` y `accountNote`.
- Si hay funciones o packs de pago, usa `cost: "optional"` o `"paid"`.

## Recursos locales

```json
{
  "id": "vital-neon-drift",
  "origin": "local",
  "files": [
    { "label": "Preset (.vital)", "path": "assets/audio/vital/neon-drift.vital" },
    { "label": "README", "path": "assets/audio/vital/neon-drift/README.md" }
  ]
}
```

- Las rutas son relativas a `public/` y deben empezar por `assets/`.
- Deben estar dentro de la carpeta de su categoría (`category.dir`).
- Máximo 20 MB por archivo.
- Se recomienda un `README.md` por carpeta con autoría y licencia.
- Solo se publican originales propios o proyectos con permiso explícito.

## Previews y medios

```json
{
  "preview": { "kind": "wave", "label": "DX", "palette": ["#181715", "#ece8dd", "#e06a4b"] },
  "media": {
    "poster": "https://opengraph.githubassets.com/1/asb2m10/dexed",
    "sample": { "type": "audio", "url": "https://cdn.freesound.org/previews/…mp3" }
  }
}
```

- `poster` puede ser https o una ruta `/assets/`.
- `sample.type` es `video` o `audio`; la URL debe ser reproducible.
- Si no hay póster, la tarjeta pinta el fallback CSS con `preview`.
- La CSP de `src/layouts/BaseLayout.astro` permite imágenes `https:` y medios
  `https:`; si se añade un tipo de medio nuevo (por ejemplo un `iframe`), hay
  que ampliar la directiva correspondiente.

## Registro de permisos

`data/license-grants.json` es público:

```json
{
  "version": 1,
  "updated": "2026-12-09",
  "grants": [
    {
      "id": "LIC-2026-0001",
      "assetId": "vital-neon-drift",
      "holder": "Titular privado",
      "scope": "commercial",
      "issued": "2026-12-09",
      "public": false
    }
  ]
}
```

Scopes: `personal`, `commercial`, `client`, `education`, `redistribution`,
`other`. Si el titular pide privacidad, usa `"Titular privado"`.

## Validación

```bash
node tools/validate.mjs
node tools/check-links.mjs
npm run build
```

El validador falla si:

- falta un campo obligatorio;
- la licencia no está registrada;
- un recurso externo declara archivos;
- un recurso local apunta a un archivo inexistente;
- una ruta se sale de `public/assets/`;
- una URL de crédito no es https;
- el registro de permisos referencia un recurso inexistente.
