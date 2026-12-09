# Seguridad

## Reportar una vulnerabilidad

**No abras un issue público con detalles explotables.**

Usa el reporte privado de vulnerabilidades de GitHub:
**Security** → **Advisories** → **Report a vulnerability**.

Si el repositorio no tiene esa opción activada, abre un issue mínimo pidiendo un canal
privado, sin incluir el detalle técnico ni datos de terceros.

Incluye:

- qué componente o flujo está afectado;
- pasos para reproducirlo;
- impacto que crees que tiene;
- versión o commit;
- si lo deseas, una propuesta de mitigación.

## Alcance

Este proyecto es un sitio estático más un panel que usa la API de GitHub. Los riesgos
principales son:

| Área | Riesgo | Estado |
|---|---|---|
| Token del owner | Robo o filtración | Fuera del repo; permiso mínimo; sessionStorage opcional |
| Publicación | Commit no autorizado | Requiere permiso de escritura de GitHub |
| Catálogo | XSS por contenido | Renderizado con DOM y `textContent`; CSP |
| Issues | Spam o phishing | Moderación y etiquetas |
| Registro de licencias | Datos personales | El JSON es público; titulares privados se redactan |
| Dependencias | Cadena de suministro | Cero dependencias de producción |
| Workflows | Deploy no autorizado | Permisos mínimos y fuente `main` |

## Manejo del token

- Usa un token **fine-grained** limitado a este repositorio.
- Permisos: `Contents: Read and write`, `Issues: Read and write`.
- Caducidad corta (30–90 días).
- No lo pegues en issues, capturas, commits ni chats.
- No uses el panel en un equipo compartido.
- Revócalo si sospechas que se filtró y revisa la actividad del repositorio.

El token se guarda en memoria y, si marcas la casilla, en `sessionStorage` de esa
pestaña. Nunca se escribe en el repositorio.

## Buenas prácticas para el owner

- Activa la protección de rama en `main`.
- Revisa los archivos antes de publicar: derechos, tamaño, formato y contenido.
- No publiques datos personales en `data/license-grants.json`.
- Mantén las etiquetas de issues limpias.
- Revisa los pull requests aunque vengan de colaboradores.
- Si `main` exige PR, publica en una rama y fusiona tras la validación.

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
