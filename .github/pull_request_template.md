# Pull request

## Qué cambia

<!-- Resume el cambio en una o dos frases. -->

## Tipo

- [ ] Corrección de bug
- [ ] Mejora de interfaz o accesibilidad
- [ ] Documentación
- [ ] Nuevo asset (solo owner)
- [ ] Cambio de infraestructura o workflow

## Cómo lo probé

<!-- Comandos, navegador, pasos manuales. -->

```bash
node tools/validate.mjs
python -m http.server 8080
```

## Checklist

- [ ] `node tools/validate.mjs` pasa.
- [ ] `assets/catalog.js` está regenerado si cambié `assets/catalog.json`.
- [ ] No añadí dependencias de producción ni tracking.
- [ ] Respeté la CSP y la accesibilidad.
- [ ] Si añadí un asset, tengo derechos y la licencia es correcta.
- [ ] No incluí tokens, datos personales ni secretos.
