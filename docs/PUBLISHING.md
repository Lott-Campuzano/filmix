# Publicar y mantener FLMX

Solo el owner publica. Cualquiera puede pedir una carga o una licencia desde
el sitio. La frontera de escritura es el permiso de escritura del repositorio.

## Flujo semanal

1. **Revisar la cola.** Abrir `tools/inbox/queue.json` (o `/novedades/`) y las
   solicitudes abiertas en GitHub (`label:asset-request`, `label:license-request`).
2. **Verificar.** Abrir la fuente oficial y comprobar:
   - autor o comunidad;
   - licencia exacta y enlace a su texto (solo abiertas: públicas, permisivas o
     copyleft);
   - si hay coste adicional o funciones de pago;
   - si requiere cuenta en la web del autor;
   - sistemas y hosts compatibles;
   - que el enlace no sea un reupload, acortador o archivo ejecutable directo.
3. **Catalogar.** Añadir o sustituir el objeto en `src/data/catalog.json` con
   `updated` y `verified` en la fecha del cambio. El catálogo debe mantener
   exactamente 1000 recursos: si entra uno, sale otro de menor valor.
4. **Validar.**
   ```bash
   npm run validate
   npm run check:links
   npm run build
   ```
5. **Revisar.** Leer el diff, comprobar que no haya lenguaje de tienda ni
   precios, y que el crédito y el agradecimiento estén completos.
6. **Publicar.** Commit y push a `main`. GitHub Actions valida y despliega en
   GitHub Pages (`https://lott-campuzano.github.io/filmix/`).
7. **Anotar.** Dejar en el mensaje de commit qué se añadió, qué se verificó y
   qué enlaces fallaron.

## Añadir un recurso externo

Copia una ficha existente de la misma categoría y cambia los campos. Mínimo:

```json
{
  "id": "tools-ejemplo",
  "title": "Ejemplo",
  "category": "tools",
  "origin": "external",
  "summary": "Una frase clara.",
  "description": "Qué es, para quién y qué permite.",
  "tags": ["etiqueta"],
  "formats": ["Standalone"],
  "license": "GPL-3.0",
  "author": "Comunidad Ejemplo",
  "platforms": ["Windows", "macOS", "Linux"],
  "compatibility": ["Standalone"],
  "cost": "none",
  "account": "none",
  "repo": "https://github.com/ejemplo/proyecto",
  "source": {
    "site": "Ejemplo",
    "url": "https://ejemplo.org/",
    "editor": "Comunidad Ejemplo",
    "thanks": "Gracias a Comunidad Ejemplo por publicar Ejemplo con una licencia clara."
  },
  "preview": { "kind": "code", "label": "EJ", "palette": ["#181715", "#ece8dd", "#e06a4b"] },
  "updated": "2026-12-19",
  "verified": "2026-12-19"
}
```

Reglas de estilo:

- Español claro, sin superlativos de venta.
- Nada de «gratis», «precio» ni lenguaje de tienda.
- Si algo tiene coste, usar `cost` y `costNote`.
- Si requiere cuenta, usar `account` y `accountNote`.
- `legacy: true` para proyectos antiguos, archivados o sin mantenimiento.
- `repo` solo si existe un repositorio real.

## Añadir un recurso local

1. Crear la carpeta dentro de `public/assets/{categoria}/`.
2. Copiar solo archivos propios o con permiso explícito.
3. Añadir un `README.md` con autoría, licencia y fecha.
4. Declarar cada archivo en `files` con una ruta relativa a `public/`.
5. Ejecutar el validador: comprobará existencia, ruta y tamaño máximo (20 MB).

No se redistribuyen binarios de terceros. Para esos casos se usa
`origin: "external"` y se enlaza a la fuente oficial.

## Promover un candidato del inbox

1. Abrir el enlace del candidato en GitHub, npm u Open VSX y localizar el
   archivo `LICENSE` o la licencia declarada en la fuente.
2. Comprobar que la licencia normalizada coincide con la del catálogo. Si hay
   duda o es compuesta/ambigua, se descarta.
3. Verificar autor, cuenta requerida, coste y plataformas.
4. Escribir la ficha en español (el resumen del inbox es solo la descripción
   original de la fuente, sin traducir).
5. Elegir qué ficha de menor valor sale para mantener los 1000 recursos.
6. Quitar el candidato de `tools/inbox/queue.json` en el mismo commit (opcional
   pero recomendable, para que la cola refleje lo pendiente).

## Verificar enlaces

```bash
node tools/check-links.mjs
node tools/check-links.mjs --all       # incluye pósters y muestras
node tools/check-links.mjs --timeout=20000 --concurrency=4
```

Genera `tools/link-report.json`. Marca:

- HTTP sin cifrar;
- acortadores;
- descargas binarias directas;
- enlaces 4xx/5xx o inaccesibles.

Un 403 o 429 puede ser bloqueo a bots; ábrelo a mano antes de descartarlo.

## Revisar una solicitud

Las solicitudes llegan como issues públicos de GitHub (etiquetas
`asset-request`, `upload-request` o `license-request`). Si alguien envía el
texto por otro canal, se atiende igual.

1. Leer el recurso y el enlace.
2. Verificar la licencia en la fuente original.
3. Comprobar que el autor permite el uso propuesto.
4. Responder en el mismo canal.
5. Si se acepta, publicar la ficha o el permiso.
6. Si se concede un permiso especial, añadirlo a `data/license-grants.json`.
7. Si se rechaza, explicar el motivo sin juicios sobre la persona.

## Despliegue en GitHub Pages

- Fuente de Pages: **GitHub Actions** (`build_type: workflow`).
- Workflow: `.github/workflows/deploy-pages.yml` (push a `main`, diario a las
  05:41 UTC y manual).
- `SITE_URL=https://lott-campuzano.github.io`, `BASE_PATH=/filmix`.
- Salida: `dist/`, subida con `actions/upload-pages-artifact` y publicada con
  `actions/deploy-pages`.
- `public/.nojekyll` evita el procesado Jekyll.

Antes de dar por buena una semana:

```bash
npm run validate
npm run check:links
npm run build
npm test
```

La compuerta de CI está en `.github/workflows/test-gate.yml`; un cambio solo se
fusiona con `main` si esa ejecución termina en verde. Behemoth vive
vendorizado en `tools/behemoth/` (MIT, commit fijado en `tools/behemoth/FLMX.md`)
y `run-qa.mjs` invoca automáticamente `scripts/qa-suite.mjs` y
`scripts/unit-tests.mjs` si existen.

Y comprobar en producción `https://lott-campuzano.github.io/filmix/`, el
catálogo, una ficha, `/fuentes/`, `/novedades/`, `/gracias/`, `/legal/`,
`/pedir/`, `/sitemap.xml` y que el formulario abre el issue o muestra el texto
copiable.

## Reversión y recuperación

El sitio no tiene base de datos ni estado en servidor: todo se puede reconstruir
desde este repositorio. Si una publicación sale mal:

1. **Revertir el commit.** En `main`, revertir el cambio problemático con
   `git revert <commit>` (o abrir un PR de reversión desde `test`). El push a
   `main` lanza de nuevo `deploy-pages.yml`.
2. **Redesplegar una versión anterior.** En GitHub, abrir **Actions →
   deploy-pages**, elegir el último despliegue correcto y usar **Re-run all jobs**;
   o lanzar `workflow_dispatch` sobre el commit bueno. Pages guarda el historial
   de despliegues del entorno `github-pages`, así que también se puede volver a
   promover una ejecución anterior desde ahí.
3. **Catálogo.** La fuente única es `src/data/catalog.json` dentro de git. Un
   `git checkout <commit> -- src/data/catalog.json` restaura los 1000 recursos y
   `npm run validate && npm run build` confirma que sigue siendo válido.
4. **Cola diaria.** `tools/inbox/queue.json` y `tools/inbox/latest.json` también
   están versionados. Si la ejecución de `discover-daily` deja la cola corrupta o
   vacía, se restauran del commit anterior; la siguiente ejecución (04:23 UTC) la
   regenera sin tocar el catálogo publicado.
5. **Archivos locales.** Los recursos propios viven en `public/assets/` y en
   git; no se depende de ningún alojamiento externo para servirlos.
6. **Comprobación posterior.** Ejecutar `npm run validate`, `npm run build`,
   `node tools/behemoth/bin/run-qa.mjs --target .` y revisar
   `https://lott-campuzano.github.io/filmix/`. La rama `test` es la compuerta:
   solo se fusiona con `main` cuando pasa la compuerta completa.

La configuración del repositorio (Pages con origen **GitHub Actions**, rama
`main`, entorno `github-pages`) no se guarda en el código; si se pierde, se
vuelve a activar en **Settings → Pages → Source: GitHub Actions** y se lanza el
workflow manualmente.
