# Filmix UI Kit

```
</>  tokens + web components
sin build · sin framework · MIT
```

Kit mínimo para interfaces con estética de terminal. Incluye tokens de color,
tipografía y espaciado, más dos web components: `<fx-badge>` y `<fx-card>`.

## Archivos

- `filmix-ui.css` — tokens y estilos base.
- `filmix-ui.js` — definición de los Custom Elements.
- `demo.html` — demo con cambio de tema y ejemplos.

## Uso rápido

```html
<link rel="stylesheet" href="filmix-ui.css">
<script src="filmix-ui.js" defer></script>

<fx-card>
  <fx-badge tone="accent">nuevo</fx-badge>
  <h3>Neon Drift</h3>
  <p>Receta de bajo para Vital.</p>
</fx-card>
```

## Tokens

| Token | Uso |
|---|---|
| `--fx-bg` | Fondo de página |
| `--fx-panel` | Superficie de tarjetas |
| `--fx-ink` | Texto principal |
| `--fx-muted` | Texto secundario |
| `--fx-line` | Bordes |
| `--fx-accent` | Acento |
| `--fx-radius` | Radio (por defecto 2px) |
| `--fx-font` | Tipografía mono |

El tema se activa con `data-theme="light"` o `data-theme="dark"` en `<html>`.
Si no hay atributo, respeta `prefers-color-scheme`.

## Componentes

### `<fx-badge>`

Etiqueta compacta. Atributos: `tone` (`neutral`, `accent`, `warn`, `info`).

```html
<fx-badge tone="accent">CC0</fx-badge>
```

### `<fx-card>`

Contenedor con borde, fondo y hover. No impone estructura interna.

```html
<fx-card>
  <h3>Título</h3>
  <p>Contenido</p>
</fx-card>
```

## Accesibilidad

- Los componentes no secuestran el foco.
- Usa texto real, no solo color, para comunicar estado.
- Respeta `prefers-reduced-motion` en animaciones.
- El contraste de los tokens está pensado para texto normal, pero verifica tu combinación.

## Licencia

MIT. Conserva el aviso de licencia al redistribuir. Ver [`LICENSE`](../../../LICENSE).
Para garantías contractuales o soporte, solicita una licencia a medida desde la ficha.
