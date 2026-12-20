# FLMX

**Repositorio comunitario de recursos abiertos para creativos e ingenieros.**

FLMX reúne tipografías, vídeo, audio, color, texturas, iconos, stock, código y
herramientas. Cada ficha responde a tres preguntas: **quién lo hizo**, **de
dónde viene** y **qué permite su licencia**. Los recursos externos se enlazan a
su fuente oficial; no se redistribuyen binarios de terceros.

- Sitio multipágina en Astro + Tailwind, en español.
- Catálogo versionado en `src/data/catalog.json`.
- Registro público de licencias en `data/license-grants.json`.
- Solicitudes privadas con Supabase + Resend, con caída al issue público de
  GitHub si no hay configuración.
- CSP estricta, sin cookies ni analítica.
- Dos tipografías autoalojadas: **Inter** y **JetBrains Mono** (SIL OFL 1.1).

## Stack

| Pieza | Versión / uso |
| --- | --- |
| Astro | 7.4.14, salida estática |
| Tailwind CSS | 4.3.5 con `@tailwindcss/vite` |
| JS de cliente | `public/site.js`, sin islas ni frameworks |
| Datos | `src/data/catalog.json` |
| Solicitudes | `api/request.js` (Vercel) + Supabase |
| Correo | Resend, opcional |
| Despliegue | Vercel |

## Comandos

```bash
npm install
npm run dev          # http://localhost:4321
npm run validate     # esquema, licencias y archivos locales
npm run check:links  # comprueba enlaces oficiales (red)
npm run build        # valida y genera dist/
npm run preview      # sirve dist/
```

## Estructura

```text
api/request.js              Función serverless de solicitudes
data/license-grants.json    Registro público de permisos
public/
  assets/                   Recursos propios y muestras
  site.js                   Filtros, kit, tema y formularios
  theme-boot.js             Tema antes del primer pintado
src/
  components/               Header, footer, tarjetas, previews, diálogos
  data/catalog.json         Fuente única del catálogo
  data/font-sources.json    Directorio de sitios de tipografía (/fuentes)
  data/credits.json         Perfiles de agradecimiento (/gracias)
  layouts/BaseLayout.astro  Metadatos, CSP-friendly y estructura
  lib/catalog.ts            Tipos y helpers del catálogo
  lib/licenses.ts           Registro de licencias y tipos
  lib/site.ts               Marca, navegación y contacto
  pages/                    Landing, catálogo, fichas, legal, pedir, owner
  styles/global.css         Tokens, tipografías y componentes
supabase/migrations/        SQL de flmx_requests
tools/                      Validación, enlaces y mantenimiento
docs/                       Arquitectura, publicación, solicitudes y Supabase
```

## Catálogo

Cada recurso vive en `src/data/catalog.json`. Campos principales:

```json
{
  "id": "tools-krita",
  "title": "Krita",
  "category": "tools",
  "origin": "external",
  "summary": "Pintura digital libre…",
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
    "thanks": "Gracias a Krita Foundation por mantener…"
  },
  "preview": { "kind": "icons", "label": "KR", "palette": ["#101010", "#f4f1e9", "#c8ff3d"] },
  "updated": "2026-12-09",
  "verified": "2026-12-09"
}
```

Reglas:

- `origin`: `external` (enlace) o `local` (archivos propios en `public/assets/`).
- Los externos no llevan `files`; los locales sí, con rutas relativas a `public/`.
- `license` debe existir en `src/lib/licenses.ts`.
- `cost`: `none`, `optional`, `paid` o `unknown`.
- `account`: `none`, `optional` o `required`.
- `legacy`: marca herramientas antiguas o sin mantenimiento.
- `verified`: fecha de la última revisión del enlace.

Esquema completo en [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md).

## Licencias y créditos

El catálogo solo admite licencias abiertas reales: CC0, dominio público, CC BY,
CC BY-SA, MIT, ISC, 0BSD, Apache, BSD, GPL, LGPL, MPL, AGPL, EPL, EUPL, OFL,
zlib, BSL y Unlicense. El tipo de licencia (pública, permisiva o copyleft) se
muestra como insignia en cada tarjeta y ficha.

Las licencias de plataforma, freeware, personales o propietarias no entran al
catálogo. Los directorios que mezclan ese tipo de fuentes viven en `/fuentes`
(`src/data/font-sources.json`) solo como guía de consulta, sin añadir sus
familias como recursos.

Los recursos externos pertenecen a sus autores. FLMX cita sitio, editor y
agradecimiento, y enlaza a la fuente oficial. Si un recurso no se puede
acreditar o su licencia no está clara, no se publica.

## Solicitudes

- `pedir` propone recursos.
- La ficha de cada recurso permite pedir un permiso concreto.
- Con Supabase configurado, la solicitud se guarda en `flmx_requests` y se avisa
  por correo al owner.
- Sin configuración, el cliente abre un issue público en GitHub o muestra el
  texto para copiarlo.
- Solo el owner publica. Cualquiera puede solicitar.

Ver [`docs/REQUESTS.md`](docs/REQUESTS.md) y [`docs/SUPABASE.md`](docs/SUPABASE.md).

## Variables de entorno

Copia `.env.example` a `.env` y configura lo mismo en Vercel:

```env
PUBLIC_FLMX_EMAIL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
FLMX_NOTIFY_EMAIL=
FLMX_FROM_EMAIL=FLMX <onboarding@resend.dev>
```

`SUPABASE_SERVICE_ROLE_KEY` nunca debe llevar prefijo `PUBLIC_` ni llegar al
navegador.

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Framework: Astro. Build: `npm run build`. Output: `dist`.
3. Añade las variables de entorno.
4. Despliega. `vercel.json` aplica CSP, cabeceras de seguridad y caché.
5. Comprueba `/catalogo`, `/recurso/tools-krita`, `/api/request` y `/sitemap.xml`.

No se usa GitHub Pages.

## Actualización semanal

Cada semana:

1. Buscar y verificar recursos nuevos o legacy.
2. Comprobar licencia, autor, coste, cuenta y sistemas.
3. Añadir la ficha al JSON con `updated` y `verified`.
4. Ejecutar `npm run validate`, `npm run check:links` y `npm run build`.
5. Revisar el diff, hacer commit y push. Vercel despliega.
6. Anotar la revisión en el historial del repositorio.

Checklist detallada en [`docs/PUBLISHING.md`](docs/PUBLISHING.md).

## Marcas

FLMX es el único nombre del proyecto. Las marcas y recursos citados pertenecen
a sus titulares; se usan con fines de atribución y enlace. FLMX no está
afiliado a ellos.
