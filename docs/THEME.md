# Tema dinámico

Filmix cambia de tema según la hora local del visitante y permite forzarlo manualmente.
No hay servidor ni preferencia de cuenta: todo ocurre en el navegador.

## 1. Regla

| Franja | Tema |
|---|---|
| 07:00–18:59 | Claro (`light`) |
| 19:00–06:59 | Oscuro (`dark`) |

La comprobación usa `new Date().getHours()` en la zona horaria del dispositivo. No se
consulta ninguna API ni se envía la hora a ningún sitio.

## 2. Modos

El botón del encabezado rota en este orden:

```text
Auto → Día → Noche → Auto …
```

- **Auto:** resuelve por hora local y se actualiza cada 30 segundos.
- **Día:** fuerza el tema claro.
- **Noche:** fuerza el tema oscuro.

La elección se guarda en `localStorage` con la clave `filmix-theme`. Si el navegador
bloquea el almacenamiento, el tema funciona igual durante la sesión.

## 3. Sin flash

`assets/theme-boot.js` se carga en `<head>` **antes** de `styles.css` y resuelve el tema
del primer frame. Después, `app.js` toma el control y actualiza la interfaz. Si el script
falla, el HTML arranca en oscuro.

El orden importa:

```html
<script src="assets/theme-boot.js"></script>
<link rel="stylesheet" href="styles.css">
```

No muevas el script al final del `<body>`: aparecería un destello claro u oscuro.

## 4. Atributos y tokens

El tema se aplica en `<html>`:

```html
<html data-theme="light" data-theme-mode="auto">
```

- `data-theme` es el tema resuelto (`light` o `dark`).
- `data-theme-mode` es la preferencia (`auto`, `day` o `night`).

Los colores y las dos tipografías viven en variables CSS definidas en `styles.css`:

```css
:root {
  --bg: #08040f;
  --ink: #f7f0ff;
  --lime: #d6ff00;
  --pink: #ff3dab;
  --cyan: #00eaff;
  --yellow: #ffe600;
  --font-display: "Doto", "Arial Black", sans-serif;
  --font-body: "Pixelify Sans", "Courier New", monospace;
}

[data-theme="light"] {
  --bg: #f6f0e4;
  --ink: #120e14;
  --lime: #c8ff00;
  --pink: #ff2e93;
  --cyan: #00e5ff;
  --yellow: #ffe500;
}
```

El tema oscuro es el valor por defecto; el claro se aplica con `data-theme="light"`.
Los componentes del kit usan sus propios tokens `--fx-*` y respetan
`data-theme` o `prefers-color-scheme`.

### Tipografía

- **Doto** (matriz LED) para titulares, marca y cifras.
- **Pixelify Sans** (8 bits) para texto, formularios y metadatos.
- Ambas se declaran con `@font-face` al principio de `styles.css`, se sirven desde
  `assets/fonts` y tienen licencia OFL. No hay enlaces a Google Fonts en tiempo de
  ejecución.

### Bitcrush y textura

`assets/bitcrush.js` lee `--lime`, `--pink` y `--cyan` para recolorear el logotipo
pixelado cuando cambia el tema. El canvas se dibuja a 240 × 56 y se escala con
`image-rendering: pixelated`. Si el visitante prefiere menos movimiento, se pinta un
único frame estático; también se pausa cuando la pestaña no está visible.

## 5. Accesibilidad

- El botón tiene `aria-label` que anuncia el modo actual y el siguiente.
- El modo visible (`Auto`, `Día`, `Noche`) aparece como texto dentro del botón.
- El contraste de ambos temas está pensado para texto normal; verifica cualquier
  combinación nueva con una herramienta de contraste.
- El cambio de tema no reinicia el foco ni cierra diálogos.
- El canvas y las transiciones respetan `prefers-reduced-motion`.

## 6. Probar

### Cambiar la hora del sistema

Ajusta la hora del dispositivo a las 12:00 y a las 23:00 con el modo **Auto**. El tema
debe cambiar sin recargar en un máximo de 30 segundos (o al recargar).

### Simular en DevTools

1. Abre DevTools → **Rendering** → **Emulate CSS media feature
   prefers-color-scheme**. Esto solo afecta a componentes que usan la media query; el
   sitio principal usa `data-theme`.
2. Para probar el arranque, borra `filmix-theme` en **Application → Local Storage** y
   recarga.

### Pruebas rápidas

```js
localStorage.setItem("filmix-theme", "day");   // fuerza claro
localStorage.setItem("filmix-theme", "night"); // fuerza oscuro
localStorage.removeItem("filmix-theme");       // vuelve a Auto
```

## 7. Personalizar

Para cambiar el horario, edita dos sitios:

- `assets/theme-boot.js`: la condición `hour >= 7 && hour < 19`.
- `app.js`: la función `isDaytime`.

Mantén ambos sincronizados. Si añades un modo nuevo, actualiza también:

- `THEME_ORDER`, `THEME_LABELS` y `THEME_ICONS` en `app.js`;
- `readThemeMode` en `theme-boot.js`;
- el ciclo de `owner.js` si el panel debe comportarse igual.

## 8. Variables de entorno y privacidad

No hay cookies, ni fingerprinting, ni peticiones de terceros. El único dato persistente
es la preferencia de tema en `localStorage`. El panel del owner usa `sessionStorage`
solo si se marca la casilla de recordar el token.
