# Especificación de assets

Todo recurso publicado en Filmix cumple estas reglas. El validador las comprueba antes
de cada despliegue.

## 1. Carpetas

```text
assets/
├─ vital-presets/<slug>/README.md
├─ affinity/<slug>/README.md
├─ davinci-resolve/<slug>/README.md
└─ web-components/<slug>/README.md
```

- `<slug>` es minúsculas, números y guiones: `neon-drift`, `paper-ink`.
- Cada asset vive en su propia carpeta.
- Cada carpeta incluye un `README.md` con qué es, cómo se usa y su licencia.
- No se permiten rutas absolutas, `..` ni enlaces simbólicos.

## 2. Catálogo

`assets/catalog.json` es la fuente de verdad. `assets/catalog.js` se genera con:

```bash
node tools/build-catalog.mjs
```

No edites `catalog.js` a mano. CI comprueba la sincronía.

### Estructura

```json
{
  "version": "2026.12.07",
  "updated": "2026-12-07",
  "categories": [
    {
      "id": "vital",
      "name": "Vital",
      "dir": "assets/vital-presets",
      "prefix": "vital",
      "glyph": "~",
      "tagline": "Presets y recetas para el sintetizador Vital."
    }
  ],
  "assets": [
    {
      "id": "vital-neon-drift",
      "title": "Neon Drift",
      "category": "vital",
      "summary": "Bajo synthwave con movimiento lento.",
      "description": "Descripción larga con contexto y uso.",
      "tags": ["bass", "synthwave"],
      "formats": ["Markdown", "JSON"],
      "license": "CC0-1.0",
      "licenseNote": "Receta original dedicada al dominio público.",
      "version": "1.0.0",
      "updated": "2026-12-07",
      "author": "Filmix",
      "files": [
        {
          "label": "Receta completa",
          "path": "assets/vital-presets/neon-drift/README.md"
        }
      ],
      "links": []
    }
  ]
}
```

### Campos obligatorios

| Campo | Regla |
|---|---|
| `id` | Slug único en minúsculas |
| `title` | Texto no vacío |
| `category` | Una de las cuatro categorías |
| `summary` | Texto corto para la tarjeta |
| `description` | Texto largo para la ficha |
| `tags` | Array no vacío de strings |
| `formats` | Array no vacío de strings |
| `license` | `CC0-1.0`, `MIT`, `CC-BY-4.0` o `CUSTOM` |
| `licenseNote` | Texto no vacío |
| `version` | `1.0.0` |
| `updated` | `YYYY-MM-DD` válido |
| `author` | Texto no vacío |
| `files` | Array no vacío; cada archivo debe existir |
| `links` | Array (puede estar vacío) |

Cada archivo declara `label` y `path`. El `path` debe empezar por el `dir` de su
categoría y existir en el repositorio.

## 3. Licencias

| ID | Nombre | Obligaciones |
|---|---|---|
| `CC0-1.0` | CC0 1.0 | Ninguna; dominio público |
| `MIT` | MIT | Conservar aviso de copyright y licencia |
| `CC-BY-4.0` | CC BY 4.0 | Atribución razonable |
| `CUSTOM` | A medida | Términos acordados por el owner |

La licencia base se muestra en la ficha. Cualquier otro uso se solicita. Las licencias
a medida aprobadas se registran en `data/license-grants.json`.

## 4. Archivos

- Máximo **20 MB por archivo**.
- Nombres sin espacios; el publicador los normaliza.
- Nada de material con copyright ajeno, marcas registradas ni fuentes sin licencia.
- Un asset por carpeta. No mezcles dos recursos no relacionados.
- Los archivos grandes o binarios deben justificar su tamaño.
- Para packs de varios archivos, incluye un `README.md` que explique el conjunto.

## 5. Registro de licencias

```json
{
  "version": 1,
  "updated": "2026-12-07",
  "grants": [
    {
      "id": "LIC-2026-0001",
      "assetId": "vital-neon-drift",
      "holder": "Estudio Demo",
      "scope": "commercial",
      "project": "Cortometraje",
      "notes": "",
      "issued": "2026-12-07",
      "public": true
    }
  ]
}
```

- `id`: `LIC-AAAA-0000`, único.
- `assetId`: debe existir en el catálogo.
- `scope`: `personal`, `commercial`, `client`, `education`, `redistribution` u `other`.
- `issued`: fecha válida.
- `public`: booleano. Si es `false`, el titular se guarda como `"Titular privado"`.

**El JSON es público.** No escribas datos personales que el titular no haya autorizado.

## 6. Validar

```bash
node tools/validate.mjs
```

Comprueba:

- campos y tipos;
- IDs únicos;
- categorías y licencias válidas;
- rutas seguras y existentes;
- README por carpeta;
- tamaño máximo;
- sincronía `catalog.json` ↔ `catalog.js`;
- IDs y referencias del registro de licencias.

Salida esperada:

```text
OK · catálogo válido.
```

## 7. Publicar

Panel: [`owner.html`](../owner.html).

CLI:

```bash
node tools/publish.mjs --category affinity --title "Mi paleta" \
  --summary "Ocho tonos para editorial" \
  --files ./README.md,./palette.css,./palette.json \
  --license CC0-1.0 --tags palette,editorial --commit --push
```

El CLI copia los archivos, actualiza el catálogo, valida y restaura el catálogo si algo
falla. Los archivos copiados no se borran automáticamente: revísalos si hubo error.
