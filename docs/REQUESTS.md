# Solicitudes

Cualquiera puede proponer un recurso o pedir un permiso. Solo el owner publica.

## Dos canales

| Canal | Cuándo | Visibilidad |
| --- | --- | --- |
| `/api/request` + Supabase | Configuración completa | Privada para el owner. |
| Issue de GitHub | Sin Supabase, error 502/503 o fallo de red | Pública. |
| Texto para copiar | Navegador bloquea la pestaña o no hay repo configurado | La persona decide cómo enviarlo. |

El cliente intenta primero la API. Si responde `503 not_configured`, `502
storage_failed` o hay un fallo de red, cae al flujo de GitHub sin perder el
texto.

## Solicitud de carga

Campos:

- nombre del recurso;
- categoría;
- formato principal;
- licencia propuesta;
- enlace de referencia;
- nombre y contacto, opcionales;
- descripción y utilidad;
- consentimiento.

El cuerpo se guarda tal cual en `payload.body` y los campos del formulario en
`payload.fields`. El asunto es `[Carga] {título} — {categoría}`.

## Solicitud de licencia

Se envía desde la ficha de un recurso. Campos:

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
2. Que la licencia permita el uso propuesto o que el autor pueda concederlo.
3. Que el crédito sea suficiente.
4. Que no haya binarios de terceros ni contenido dudoso.
5. Que el uso solicitado no contradiga la licencia original.

## Respuesta y registro

- Si se acepta una carga, se publica una ficha con `source`, `license`,
  `updated` y `verified`.
- Si se concede un permiso especial, se añade a `data/license-grants.json`.
- Si se rechaza, se explica el motivo.
- Las solicitudes con datos personales se revisan y se limpian cuando ya no
  son necesarias.

## Privacidad

- Con Supabase, la solicitud no es pública; solo la lee el owner.
- El correo de contacto es opcional en las cargas y obligatorio en las
  licencias para poder responder.
- No se usa cookies ni analítica.
- El formulario incluye un honeypot (`website`) que los bots suelen rellenar.

## Rate limiting

La función valida longitudes y descarta el honeypot. Para una protección más
fuerte, añade rate limiting en Vercel Firewall o un límite por IP en Supabase.
No se implementa un contador en memoria porque las funciones serverless no
comparten estado de forma fiable.
