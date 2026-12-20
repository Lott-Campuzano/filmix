# ASCII Marquee

```
</>  <fx-ascii-marquee>  </>  MIT
marquesina accesible · una línea · sin dependencias
```

Componente para mostrar una tira de texto o etiquetas en movimiento. Se pausa al pasar
el ratón, respeta `prefers-reduced-motion` y expone una API mínima para controlarlo
desde JavaScript.

## Uso

```html
<script src="ascii-marquee.js" defer></script>

<fx-ascii-marquee speed="28" label="Especialidades de Filmix">
  <span>VITAL PRESETS</span>
  <span>◆</span>
  <span>AFFINITY ASSETS</span>
  <span>◆</span>
  <span>WEB COMPONENTS</span>
</fx-ascii-marquee>
```

## Atributos

| Atributo | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `speed` | segundos | `30` | Duración de un ciclo completo |
| `paused` | booleano | — | Arranca pausado |
| `label` | texto | — | Etiqueta accesible para el componente |

## API

```js
const marquee = document.querySelector("fx-ascii-marquee");
marquee.pause();
marquee.play();
marquee.toggle();
marquee.speed = 18; // segundos
```

## Accesibilidad

- El contenido se lee una vez; la copia visual duplicada queda oculta a tecnologías de asistencia.
- Con `prefers-reduced-motion: reduce` la animación se detiene y el contenido queda visible.
- La pausa al hover no es la única forma de detenerlo: usa la API si el movimiento es esencial.
- No pases HTML no confiable: el componente inserta el contenido como marcado.

## Licencia

MIT. Conserva el aviso de licencia al redistribuir. Ver [`LICENSE`](../../../LICENSE).
