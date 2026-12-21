# Seguridad

## Reportar una vulnerabilidad

**No abras un issue público con detalles explotables.**

Usa el reporte privado de vulnerabilidades de GitHub:
**Security -> Advisories -> Report a vulnerability**.

Si el repositorio no tiene esa opción activada, abre un issue mínimo pidiendo un canal
privado, sin incluir el detalle técnico ni datos de terceros.

Incluye:

- qué componente o flujo está afectado;
- pasos para reproducirlo;
- impacto que crees que tiene;
- versión o commit;
- si lo deseas, una propuesta de mitigación.

## Alcance

FLMX es un sitio estático generado con Astro y publicado en GitHub Pages. No tiene
backend ni base de datos en el camino de lectura. Los riesgos principales son:

| Área | Riesgo | Estado |
|---|---|---|
| Catálogo | XSS por contenido | Astro escapa el HTML, `site.js` usa `textContent` y CSP estricta en producción |
| Recursos externos | Enlaces maliciosos o phishing | Solo HTTPS, sin `user:pass@` ni punycode; enlaces externos con `rel="noopener noreferrer"` |
| Solicitudes | Spam o phishing | Issues públicos con moderación; honeypot en formularios; sin credenciales |
| Cadena de suministro | Dependencias o scripts maliciosos | `npm ci`, `npm audit --audit-level=high`, escáner de Behemoth y archivos públicos revisados |
| Workflows | Deploy no autorizado | Permisos mínimos; Pages solo desde `main`; compuerta `test` antes de fusionar |
| Descubrimiento diario | Consumo de cuota o datos envenenados | Timeouts, reintentos, licencias abiertas y cola revisada por el owner |
| Datos personales | Publicación accidental | Sin cookies ni analítica; los issues son públicos y se pide no incluir datos sensibles |

## Tokens y secretos

- El sitio publicado no usa tokens: las solicitudes abren un issue de GitHub o copian el
  texto para enviarlo al owner.
- `GITHUB_TOKEN` solo existe en el workflow de descubrimiento diario, con permiso de
  escritura sobre el contenido del repositorio, y nunca se expone en el sitio.
- Si se configura `PUBLIC_FLMX_API`, el navegador solo habla con ese endpoint; nunca con
  una base de datos directamente.
- No pegues tokens, contraseñas ni claves en issues, capturas, commits ni chats.

## Compuerta de calidad y seguridad

La rama `test` es la compuerta obligatoria antes de `main`:

1. `npm run validate` valida catálogo, licencias y archivos locales.
2. `npm run build` genera el sitio estático y comprueba que el catálogo sea válido.
3. `node tools/behemoth/bin/run-qa.mjs --target .` ejecuta los 13 dominios ISO/IEC 25010
   y 27001, el escáner anti-malware/supply-chain y la suite específica del proyecto.
4. Las pruebas E2E de Playwright comprueban accesibilidad, contraste WCAG/APCA,
   navegación por teclado, ausencia de desbordamiento horizontal y flujos clave en
   escritorio, tableta y móvil.
5. `npm audit --audit-level=high` bloquea vulnerabilidades críticas o altas.

Documentación relacionada: `.coderabbit.yaml`, `tools/behemoth/` y
`.github/workflows/test-gate.yml`.

## Buenas prácticas para el owner

- Mantén protegida la rama `main` y revisa los changesets antes de fusionar.
- No publiques datos personales en `data/license-grants.json`.
- Revisa los archivos antes de publicar: derechos, tamaño, formato y contenido.
- Mantén las etiquetas de issues limpias y cierra los hilos resueltos.
- Revisa los pull requests aunque vengan de colaboradores.
- Si actualizas `tools/behemoth/`, revisa el diff contra el repositorio público
  `Lott-Campuzano/behemoth` y conserva su licencia MIT.

## Respuesta

El objetivo es acusar recibo en unos días y coordinar una corrección antes de cualquier
divulgación pública. Como el proyecto lo mantiene una persona, no hay SLA formal.

## Fuera de alcance

- Ataques de denegación de servicio contra GitHub.
- Ingeniería social contra el owner.
- Vulnerabilidades en el sitio publicado, GitHub Issues o la API de GitHub.
- Contenido de terceros publicado por error: repórtalo como issue normal si no hay
  riesgo de seguridad.

## Licencia

Este documento describe el modelo de seguridad del proyecto; no sustituye una auditoría
profesional ni asesoría legal.
