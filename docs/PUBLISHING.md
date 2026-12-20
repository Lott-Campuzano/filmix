# Publicar y mantener FLMX

Solo el owner publica. Cualquiera puede pedir una carga o una licencia desde
el sitio. La frontera de escritura es el permiso de escritura del repositorio.

## Flujo semanal

1. **Descubrir.** Buscar recursos nuevos, repositorios de GitHub/GitLab,
   proyectos legacy, VST, sistemas operativos creativos y herramientas de
   estudio.
2. **Verificar.** Abrir la fuente oficial y comprobar:
   - autor o comunidad;
   - licencia exacta y enlace a su texto;
   - si hay coste adicional o funciones de pago;
   - si requiere cuenta en la web del autor;
   - sistemas y hosts compatibles;
   - que el enlace no sea un reupload, acortador o archivo ejecutable directo.
3. **Catalogar.** Añadir el objeto a `src/data/catalog.json` con `updated` y
   `verified` en la fecha del cambio.
4. **Validar.**
   ```bash
   npm run validate
   npm run check:links
   npm run build
   ```
5. **Revisar.** Leer el diff, comprobar que no haya precios ni lenguaje de
   tienda, y que el crédito y el agradecimiento estén completos.
6. **Publicar.** Commit y push a `main`. Vercel construye y despliega.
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
  "preview": { "kind": "code", "label": "EJ", "palette": ["#0b0b0a", "#f4f1e9", "#c8ff3d"] },
  "updated": "2026-12-09",
  "verified": "2026-12-09"
}
```

Reglas de estilo:

- Español claro, sin superlativos de venta.
- Nada de “gratis”, “0 €”, “precio” ni “tienda”.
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

No se redistribuyen binarios de terceros. Para esos casos se usa `origin:
"external"` y se enlaza a la fuente oficial.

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

Las solicitudes llegan a `flmx_requests` (Supabase) y, si hay Resend, al correo
del owner. Sin configuración llegan como issue de GitHub.

1. Leer el recurso y el enlace.
2. Verificar la licencia en la fuente original.
3. Comprobar que el autor permite el uso propuesto.
4. Responder en el mismo canal.
5. Si se acepta, publicar la ficha o el permiso.
6. Si se concede un permiso especial, añadirlo a `data/license-grants.json`.
7. Si se rechaza, explicar el motivo sin juicios sobre la persona.

## Despliegue en Vercel

- Framework: Astro.
- Build: `npm run build`.
- Output: `dist`.
- Variables: ver `.env.example`.
- `vercel.json` aplica CSP, seguridad y caché.
- No se usa GitHub Pages.

Antes de dar por buena una semana:

```bash
npm run validate
npm run check:links
npm run build
```

Y comprobar en producción `/`, `/catalogo`, una ficha, `/legal`, `/pedir`,
`/sitemap.xml` y que el formulario responde (API o fallback).
