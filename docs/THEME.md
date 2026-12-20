# Tema y tipografía

FLMX cambia de tema según la hora local y permite forzarlo manualmente.

## Modos

- `auto`: día de 07:00 a 19:00, noche de 19:00 a 07:00.
- `day`: claro.
- `night`: oscuro.

La preferencia se guarda en `localStorage` con la clave `flmx-theme`.
`public/theme-boot.js` se ejecuta antes del primer pintado para evitar el
parpadeo y aplica `data-theme` al elemento `<html>`.

## Orden del botón

```text
Auto → Día → Noche → Auto
```

El botón está en el encabezado y usa `aria-pressed` y texto visible. El cambio
se anuncia en la región de estado.

## Tipografías

Solo hay dos familias, autoalojadas en `public/assets/fonts/`:

| Familia | Uso | Licencia |
| --- | --- | --- |
| **Inter** | Texto, párrafos, interfaz | SIL OFL 1.1 |
| **JetBrains Mono** | Titulares, etiquetas, metadatos y código | SIL OFL 1.1 |

Se cargan con `@font-face`, `font-display: swap` y `unicode-range` para latín y
latín extendido. No hay peticiones a Google Fonts ni a CDN de fuentes.

Variables en `src/styles/global.css`:

```css
--font-sans: "Inter", system-ui, sans-serif;
--font-display: "JetBrains Mono", ui-monospace, monospace;
--font-pixel: "JetBrains Mono", ui-monospace, monospace;
```

`--font-pixel` se conserva como alias para las etiquetas pequeñas; no implica
una tercera tipografía.

## Tokens de color

Los tokens viven en `src/styles/global.css` y cambian con `[data-theme="day"]`
y `[data-theme="night"]`:

- `--c-bg`, `--c-panel`, `--c-line`, `--c-fg`, `--c-muted`;
- `--c-accent` (lima), `--c-hot` (magenta), `--c-cool` (cian).

Las tarjetas, insignias y previews usan `color-mix()` para adaptarse al tema
sin duplicar reglas.

## Tipos de licencia

La insignia de cada tarjeta y ficha usa:

- `badge-kind-public`: dominio público;
- `badge-kind-permissive`: MIT, Apache, BSD, ISC, OFL;
- `badge-kind-copyleft`: GPL, LGPL, MPL, AGPL, CC BY-SA;
- `badge-kind-platform`: licencias de plataforma;
- `badge-kind-freeware` / `badge-kind-personal`: uso personal;
- `badge-kind-proprietary` / `badge-kind-custom`: cerradas o a medida;
- `badge-legacy`: recursos antiguos.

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
