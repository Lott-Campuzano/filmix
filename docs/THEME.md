# Tema y tipografía

FLMX cambia de tema según la hora local y permite forzarlo manualmente. La
dirección visual es de archivo editorial: papel y tinta, una sola tinta de
acento (terracota), sin degradados decorativos ni mosaicos.

## Modos

- `auto`: día de 07:00 a 19:00, noche de 19:00 a 07:00.
- `day`: claro.
- `night`: oscuro.

La preferencia se guarda en `localStorage` con la clave `flmx-theme`. El valor
almacenado es `auto`, `day` o `night`; el DOM recibe `data-theme="light"` o
`data-theme="dark"` y `data-theme-mode` con el modo elegido.
`public/theme-boot.js` se ejecuta antes del primer pintado para evitar el
parpadeo y también actualiza `meta[name="theme-color"]`.

## Orden del botón

```text
Auto → Día → Noche → Auto
```

El botón está en el encabezado, usa `aria-pressed`, icono (`◐`, `○`, `●`) y
texto visible. El cambio se anuncia en la región de estado.

## Tipografías

Solo hay dos familias, autoalojadas en `public/assets/fonts/`:

| Familia | Uso | Licencia |
| --- | --- | --- |
| **Inter** | Texto, títulos, interfaz | SIL OFL 1.1 |
| **JetBrains Mono** | Etiquetas, metadatos, cifras y código | SIL OFL 1.1 |

Se declaran con `@font-face` en `BaseLayout.astro` (en producción se inyectan
en línea, sin archivos CSS externos de fuentes), con `font-display: swap` y
preload de los pesos principales. No hay peticiones a Google Fonts ni a CDN de
fuentes.

Variables en `src/styles/global.css`:

```css
--font-sans: "Inter", system-ui, sans-serif;
--font-display: "Inter", system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, monospace;
--font-pixel: "JetBrains Mono", ui-monospace, monospace; /* alias heredado */
```

`--font-pixel` solo se conserva como alias de `--font-mono` para utilidades
antiguas; no es una tercera tipografía.

## Tokens de color

Los tokens viven en `src/styles/global.css`. El tema oscuro es el valor por
defecto en `:root`/`[data-theme="dark"]` y el claro en
`[data-theme="light"]`:

| Token | Noche | Día |
| --- | --- | --- |
| `--c-bg` | `#111110` | `#f5f2ea` |
| `--c-fg` | `#ece8dd` | `#17150f` |
| `--c-panel` | `#181715` | `#fbf9f3` |
| `--c-panel2` | `#211f1c` | `#ebe6da` |
| `--c-line` | `#2f2d28` | `#d8d2c3` |
| `--c-muted` | `#a39d8f` | `#686254` |
| `--c-accent` | `#e06a4b` | `#b23a22` |
| `--c-cool` | `#7fb2bd` | `#2e5c68` |

Tailwind v4 los expone con `@theme` como `--color-bg`, `--color-fg`,
`--color-panel`, `--color-line`, `--color-muted`, `--color-accent`, etc. Las
tarjetas, insignias y previews usan `color-mix()` para adaptarse al tema sin
duplicar reglas.

## Tipos de licencia

La insignia de cada tarjeta y ficha usa solo tres clases de licencia abierta:

- `badge-kind-public`: dominio público / CC0;
- `badge-kind-permissive`: MIT, Apache, BSD, ISC, OFL, Zlib, BSL, Unlicense;
- `badge-kind-copyleft`: GPL, LGPL, MPL, AGPL, EPL, EUPL, CC BY-SA;
- `badge-legacy`: recursos antiguos o sin mantenimiento.

No existen insignias de licencias propietarias, de plataforma ni de freeware
porque esos recursos no entran al catálogo.

## Probar

1. Abre el sitio.
2. Pulsa el botón de tema hasta pasar por los tres modos.
3. Recarga: la preferencia debe mantenerse.
4. En DevTools → Application → Local Storage:
   ```js
   localStorage.setItem("flmx-theme", "day");
   localStorage.setItem("flmx-theme", "night");
   localStorage.removeItem("flmx-theme");
   ```
5. Comprueba que el texto español mantiene tildes y eñes con Inter y JetBrains
   Mono.
