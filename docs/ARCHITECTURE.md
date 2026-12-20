# Arquitectura

FLMX es un sitio estático multipágina. No hay SPA ni base de datos en el
camino de lectura: el catálogo se compila desde JSON y las fichas son páginas
estáticas.

## Flujo

```text
src/data/catalog.json
        │
        ├─ src/lib/catalog.ts ──► tarjetas, fichas, filtros, JSON del kit
        ├─ src/lib/licenses.ts ─► registro y tipo de licencia
        └─ tools/validate.mjs ──► CI y build

Astro ──► dist/ (HTML, CSS, JS, assets)
Vercel ─► estático + api/request.js
```

## Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Landing con categorías y destacados. |
| `/catalogo` | Catálogo completo con filtros en cliente. |
| `/recurso/{id}` | Ficha estática de cada recurso. |
| `/como-funciona` | Método, autoría y criterios. |
| `/legal` | Licencias, normas, privacidad y registro. |
| `/pedir` | Solicitud de carga y explicación de permisos. |
| `/owner` | Consola informativa del owner (`noindex`). |
| `/catalogo.json` | Catálogo para el kit local. |
| `/sitemap.xml` | Sitemap generado. |
| `/api/request` | Recibe solicitudes y las guarda en Supabase. |

## Cliente

`public/site.js` es JS vanilla y se carga con `defer`. Gestiona:

- tema automático/día/noche y `localStorage`;
- kit local (`flmx-kit-v1`);
- filtros por categoría, licencia, tipo, legacy, búsqueda y orden;
- apertura de fichas y previews;
- copia de enlaces;
- formularios de solicitud con `fetch("/api/request")` y caída a GitHub.

No hay islas de Astro ni frameworks de cliente. La CSP permite
`script-src 'self'`.

## Datos

`src/data/catalog.json` contiene 193 recursos y 10 categorías. Los tipos viven
en `src/lib/catalog.ts`. Las licencias viven en `src/lib/licenses.ts` y se
muestran con una insignia de tipo (`pública`, `permisiva`, `copyleft`,
`plataforma`, `freeware`, `personal`, `propietaria`, `a medida`).

`data/license-grants.json` es el registro público de permisos especiales.
Actualmente puede estar vacío: las licencias abiertas no necesitan registro.

## Solicitudes

`pedir` y las fichas envían un JSON a `/api/request`. La función:

1. valida tipo, longitudes, correo, honeypot y tamaño;
2. inserta en `public.flmx_requests` con la service role key;
3. si Resend está configurado, avisa al owner;
4. si Supabase no está configurado o falla, responde 503/502 y el cliente cae
   al issue público de GitHub.

La tabla tiene RLS sin políticas públicas. El navegador nunca habla con
Supabase directamente.

## Seguridad

`vercel.json` aplica:

- CSP con `default-src 'self'`, `script-src 'self'`, `object-src 'none'`,
  `frame-ancestors 'none'`;
- `X-Content-Type-Options: nosniff`;
- `X-Frame-Options: DENY`;
- `Referrer-Policy: strict-origin-when-cross-origin`;
- `Permissions-Policy` restrictiva;
- `Cross-Origin-Opener-Policy: same-origin`.

La CSP permite imágenes y medios solo de los dominios usados por el catálogo.
Si se añade un CDN nuevo, hay que actualizar `img-src` y `media-src`.

## Por qué estático

- Carga rápida y bajo coste.
- Catálogo auditable en Git.
- Sin cookies, analítica ni tracking.
- Fácil de desplegar en Vercel.
- Las solicitudes privadas se resuelven con una única función serverless.

## Límites conocidos

- El catálogo se edita en JSON; no hay panel de escritura.
- Solo el owner publica, mediante commits revisados.
- Los recursos externos pueden cambiar de licencia o desaparecer: por eso cada
  ficha guarda `verified` y el verificador de enlaces ayuda a detectarlo.
- Sin credenciales de Supabase, las solicitudes usan GitHub y son públicas.
