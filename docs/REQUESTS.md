# Solicitudes

Cualquiera puede proponer un recurso o pedir un permiso. Solo el owner publica.
El sitio es estático en GitHub Pages, así que no hay backend propio obligatorio.

## Canales

| Canal | Cuándo | Visibilidad |
| --- | --- | --- |
| Issue de GitHub | Por defecto (`data-api` vacío) | Pública, redactada por quien la envía. |
| `POST` a `PUBLIC_FLMX_API` | Si se define esa variable y el endpoint responde `{ "ok": true }` | Según el endpoint propio. |
| Texto para copiar | El navegador bloquea la pestaña, no hay repo configurado o la API falla | La persona decide cómo enviarlo. |

Sin `PUBLIC_FLMX_API`, el cliente abre directamente un issue nuevo en
`https://github.com/Lott-Campuzano/filmix/issues/new` con título, cuerpo y
etiqueta. Si `window.open` se bloquea, `FallbackDialog` muestra el texto
completo para copiarlo.

Si `PUBLIC_FLMX_API` está definido, el cliente hace primero `POST` con
`{ kind, title, body, requester, contact, website, page, fields }`. Si la API
responde `503`, `404`, `5xx` o hay fallo de red, cae al issue de GitHub sin
perder el texto. La CSP solo permite conexiones al propio origen (`connect-src
'self'`), así que para usar una API externa habría que ampliarla en
`src/layouts/BaseLayout.astro`.

## Solicitud de carga (`/pedir`)

Etiqueta de GitHub: `asset-request`.

Campos:

- nombre del recurso;
- categoría;
- formato principal;
- licencia propuesta (solo abiertas);
- enlace de referencia;
- nombre y contacto, opcionales;
- descripción y utilidad;
- consentimiento.

El cuerpo del issue empieza por `<!-- flmx:upload-request -->` y el asunto es
`[Carga] {título} - {categoría}`.

## Solicitud de licencia (ficha de recurso)

Etiqueta de GitHub: `license-request`.

Campos:

- `assetId` y `assetName`;
- tipo de uso (`personal`, `commercial`, `client`, `education`,
  `redistribution`, `other`);
- proyecto;
- nombre y correo;
- detalles;
- consentimiento.

El cuerpo incluye la licencia base y recuerda que la solicitud **no concede
derechos** hasta que el owner responda.

## Qué revisa el owner

1. Que el recurso exista y el enlace sea oficial.
2. Que la licencia sea abierta y permita el uso propuesto, o que el autor pueda
   concederlo.
3. Que el crédito sea suficiente.
4. Que no haya binarios de terceros ni contenido dudoso.
5. Que el uso solicitado no contradiga la licencia original.

## Respuesta y registro

- Si se acepta una carga, se publica una ficha con `source`, `license`,
  `updated` y `verified`, manteniendo 1000 recursos exactos.
- Si se concede un permiso especial, se añade a `data/license-grants.json`.
- Si se rechaza, se explica el motivo en el mismo issue.
- Los issues con datos personales se cierran cuando la solicitud deja de ser
  necesaria; no se copian a otros sitios.

## Privacidad

- Un issue de GitHub es público: quien lo envía decide qué datos pone.
- El correo de contacto es opcional en las cargas y obligatorio en las
  licencias para poder responder.
- No se usan cookies ni analítica.
- El formulario incluye un honeypot (`website`) que los bots suelen rellenar.
- Los límites de longitud los comprueba el formulario; GitHub limita el tamaño
  del issue.

## Si algún día hay backend

Un endpoint propio solo tiene sentido si se quiere recibir solicitudes
privadas. Debe aceptar el JSON anterior, validar longitudes, descartar el
honeypot, limitar la tasa por IP y responder `{ "ok": true }`. El navegador
nunca debe hablar con una base de datos directamente.
