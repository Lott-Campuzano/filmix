# Descubrimiento diario

`tools/discover-daily.mjs` busca cada día recursos abiertos nuevos y los deja
en una cola de revisión. **No publica nada**: solo el owner promueve
candidatos a `src/data/catalog.json` tras comprobarlos a mano.

## Ejecución

- Workflow: `.github/workflows/discover-daily.yml`.
- Horario: todos los días a las 04:23 UTC (`cron: "23 4 * * *"`) y también a
  mano con `workflow_dispatch` (input opcional `target`).
- Node 22, sin dependencias externas.
- Variables: `GITHUB_TOKEN` (en Actions, `secrets.GITHUB_TOKEN`),
  `FLMX_TARGET` (por defecto 1000, máximo 2000) y `FLMX_INBOX_DIR` para
  cambiar la carpeta de salida.
- Al terminar, el workflow hace commit y push **solo** de `tools/inbox/` con
  `github-actions[bot]`. El push con `GITHUB_TOKEN` no dispara otros
  workflows; por eso `deploy-pages.yml` tiene su propio `schedule` a las 05:41
  UTC para reconstruir `/novedades/` con la cola nueva.

En local:

```bash
GITHUB_TOKEN=$(gh auth token) npm run discover
node tools/discover-daily.mjs --quick --dry-run     # prueba corta sin escribir
node tools/discover-daily.mjs --out=tools/cache/prueba
```

Opciones: `--quick`, `--dry-run`, `--out=<carpeta>`, `--target=<n>`.

## Fuentes

| Fuente | Cómo busca | Señal para ordenar |
| --- | --- | --- |
| GitHub | 30 consultas por `topic:` con `stars:>=N` y `pushed:>=2025-01-01` | estrellas y empuje reciente |
| npm | 23 consultas por `keywords:` (`size=100`) | descargas semanales y puntuación |
| Open VSX | 20 términos, top 60 por descargas, hasta 220 detalles `licenses`, `downloadCount`, `version` |

GitHub limita la búsqueda a 10 resultados por página y 1000 por consulta; el
script pagina hasta 2 páginas por consulta, espera 2,1 s entre búsquedas y
aplica reintentos con espera si recibe 403/429 (incluido `retry-after` y
`x-ratelimit-reset`). npm espera 800 ms entre consultas y reintenta con
espera creciente. El objetivo es que una ejecución completa termine en unos
pocos minutos sin agotar cuotas.

## Filtros

Un elemento solo entra en la cola si cumple todo:

1. **Licencia abierta reconocible.** Se normaliza la licencia declarada
   (`MIT`, `Apache-2.0`, `GPL-3.0`, `CC0-1.0`, `OFL-1.1`, etc.) con el mismo
   registro de 23 licencias de `src/lib/licenses.ts`. Las expresiones
   compuestas (`MIT OR Apache-2.0`, `... WITH ...`) y las no reconocidas se
   descartan: el owner las revisará a mano si aparecen en una solicitud.
2. **No duplicado.** Se excluye lo que ya está en el catálogo o en la cola
   anterior, comparando por repositorio de GitHub, nombre de paquete npm,
   extensión `namespace.name` de Open VSX y título normalizado. También se
   excluyen paquetes de una familia ya presente (`d3-*` si `d3` está) y
   paquetes `@fontsource/...` de familias que ya viven en el catálogo.
3. **Sin ruido de IA ni infraestructura.** Se descartan proyectos de agentes,
   LLM, MCP, RAG, machine learning, observabilidad, monitorización, Kubernetes,
   escáneres de seguridad, etc., por tema o por texto.
4. **Relación creativa.** La categoría se asigna por palabras clave en título,
   descripción y etiquetas; un candidato debe encajar en alguna de las diez
   categorías con puntuación mínima. Los repositorios archivados, forks y
   duplicados no se proponen.
5. **Umbrales mínimos.** GitHub: estrellas y actividad según la consulta y
   puntuación mínima. npm: descripciones de 18 caracteres o más, al menos 80
   descargas semanales o popularidad suficiente, y no marcados como inseguros.
   Open VSX: sin deprecar, con licencia abierta y descripción real.

La categoría es una sugerencia automática: el owner puede cambiarla al
promover el recurso.

## Cola

- Se fusiona la cola anterior con los candidatos nuevos, ordenando por
  `score` (señal pública + frescura + encaje de categoría).
- Se recorta a `TARGET` (1000 por defecto) con cuota por fuente para que npm
  no copie toda la cola: GitHub hasta 50 %, npm hasta 40 %, Open VSX hasta
  10 %; el resto se completa por puntuación.
- Cada candidato guarda `id`, `source`, `title`, `url`, `repo`, `homepage`,
  `author`, `license`, `category`, `summary` (texto original de la fuente, sin
  traducir), `topics`, `metrics`, `pushedAt`, `score` y `firstSeen`.
- El resto de candidatos quedan contados como descartados por límite.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `tools/inbox/queue.json` | Cola completa (`updated`, `target`, `pending` y metadatos de la pasada). |
| `tools/inbox/latest.json` | Resumen ligero de la última pasada: fecha, duración, recuentos por fuente, categoría y licencia, errores. |

`/novedades/` lee ambos archivos en tiempo de build y muestra el estado, los
24 candidatos con más puntuación y el reparto de la cola. Si la carpeta no
existe, la página muestra un estado vacío.

## Promover un candidato

1. Abrir el enlace oficial y leer la licencia en el repositorio o la fuente.
2. Comprobar autor, coste, cuenta requerida y plataformas.
3. Escribir la ficha en español y elegir qué recurso de menor valor sale para
   mantener 1000 exactos.
4. Quitar el candidato de `tools/inbox/queue.json` (recomendable) y ejecutar
   `npm run validate`, `npm run check:links` y `npm run build`.
5. Commit y push a `main`.
