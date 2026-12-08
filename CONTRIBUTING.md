# Contribuir a Filmix

Gracias por querer sumar. Filmix es una biblioteca abierta para creativos, pero el
catálogo no se publica solo. Hay dos formas de participar:

1. **Solicitar** un recurso, una mejora o una licencia.
2. **Proponer** cambios de código o documentación mediante un pull request.

La publicación de assets la hace el owner. Un pull request no convierte a nadie en owner.

## 1. Antes de abrir un issue

- Busca si ya existe una solicitud parecida.
- Lee la [especificación de assets](docs/ASSET-SPEC.md).
- Revisa las [licencias](LICENSE-ASSETS) y asegúrate de que el recurso puede compartirse.

## 2. Solicitar un recurso

Usa el formulario de la web o la plantilla **Solicitud de carga**. Incluye:

- qué es y para qué sirve;
- categoría y formato;
- licencia propuesta y permiso del autor;
- enlace de referencia si existe;
- tu nombre o alias y un contacto.

No adjuntes material con copyright ajeno, fuentes sin licencia, muestras de audio de
terceros ni archivos que no puedas compartir.

## 3. Pedir una licencia

Abre la ficha del asset y pulsa **Solicitar licencia**. Explica el uso previsto, el
proyecto y el alcance. La solicitud no concede permiso por sí sola: el owner responde y,
si aprueba, registra la licencia.

## 4. Proponer código o documentación

Los cambios de código son bienvenidos si mantienen el proyecto pequeño y sin
dependencias de producción.

### Flujo

1. Haz un fork o crea una rama.
2. Cambia lo mínimo necesario.
3. Ejecuta la validación:

   ```bash
   node tools/validate.mjs
   ```

4. Comprueba el sitio en local:

   ```bash
   python -m http.server 8080
   ```

5. Abre un pull request explicando el cambio y cómo lo probaste.

### Estilo

- HTML, CSS y JavaScript nativos. Sin frameworks ni build.
- Español en la interfaz y en la documentación; nombres de código en inglés cuando sean
  términos técnicos.
- Sin tracking ni CDNs. Las únicas fuentes son Doto y Pixelify Sans, autoalojadas en
  `assets/fonts` (OFL); no añadas enlaces a Google Fonts en tiempo de ejecución.
- Respeta la CSP: `script-src 'self'`, sin scripts inline.
- Renderiza datos con `textContent` y DOM, no con `innerHTML` sobre contenido del catálogo.
- Mantén la dirección pop/8-bit: paleta ácida, bordes duros, sombras desplazadas y
  trama de puntos. Usa solo `--font-display` (Doto) y `--font-body` (Pixelify Sans);
  los tokens viven en `styles.css`.
- Accesibilidad: foco visible, etiquetas reales, contraste y `prefers-reduced-motion`.

### Qué no aceptar

- Dependencias de producción o pasos de build.
- Analítica, píxeles o cookies.
- Contenido generado por IA sin revisión y sin derechos claros.
- Assets duplicados o packs mezclados sin relación.
- Cambios que rompan `catalog.json` o dejen `catalog.js` desincronizado.

## 5. Añadir un asset (solo owner)

Sigue [`docs/PUBLISHING.md`](docs/PUBLISHING.md). En resumen:

```bash
node tools/publish.mjs --category affinity --title "Mi paleta" \
  --summary "Ocho tonos para editorial" \
  --files ./README.md,./palette.css,./palette.json \
  --license CC0-1.0 --tags palette,editorial --commit
node tools/validate.mjs
```

Después de editar `assets/catalog.json`, regenera el catálogo:

```bash
node tools/build-catalog.mjs
```

## 6. Reportar un problema

- **Seguridad:** no abras un issue público. Lee [`SECURITY.md`](SECURITY.md).
- **Bug de la web:** describe navegador, pasos y resultado esperado.
- **Asset roto:** indica el ID, el archivo y qué falla.

## 7. Conducta

Al participar aceptas el [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). Sé directo con el
trabajo y respetuoso con las personas.

## 8. Licencia de las contribuciones

- El código que envíes se publica bajo MIT.
- Los assets creativos originales se publican bajo CC0 1.0, salvo que el owner acuerde
  otra licencia compatible y quede reflejada en la ficha.
- No envíes material sobre el que no puedas otorgar esos permisos.
