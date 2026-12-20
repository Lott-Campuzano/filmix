# Supabase y correo

FLMX funciona sin base de datos: el catálogo es un JSON versionado y las
solicitudes pueden ir por GitHub. Supabase solo se usa para recibir
solicitudes de forma privada y avisar por correo.

## Qué se guarda

Tabla `public.flmx_requests`, con prefijo `flmx_` porque el proyecto de
Supabase es compartido con otras aplicaciones.

| Columna | Uso |
| --- | --- |
| `id` | UUID de la solicitud. |
| `created_at`, `updated_at` | Fechas de creación y último cambio. |
| `kind` | `upload` o `license`. |
| `status` | `new`, `reviewing`, `accepted`, `rejected` o `spam`. |
| `title` | Título corto de la solicitud. |
| `requester` | Nombre de quien envía. |
| `contact` | Correo de contacto, opcional. |
| `payload` | `jsonb` con el mensaje, los campos del formulario y la página de origen. |
| `source` | `web` por ahora. |
| `notes` | Notas privadas del owner. |

La tabla tiene RLS activado y **no tiene políticas públicas**. El navegador
no puede leerla ni escribirla: solo la función `/api/request` con la
`service_role` key.

## Puesta en marcha

1. Crea el proyecto en [supabase.com](https://supabase.com) o usa el proyecto
   compartido.
2. Abre **SQL Editor** y ejecuta
   `supabase/migrations/20261209000000_flmx_requests.sql`.
3. En **Project Settings → API** copia `Project URL` y `service_role key`.
4. En Vercel → **Settings → Environment Variables** añade:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY` (opcional)
   - `FLMX_NOTIFY_EMAIL` (opcional)
   - `FLMX_FROM_EMAIL` (opcional)
   - `PUBLIC_FLMX_EMAIL` (opcional, correo visible en el sitio)
5. Vuelve a desplegar. La función vive en `api/request.js`.

Sin `SUPABASE_URL` o `SUPABASE_SERVICE_ROLE_KEY`, `/api/request` responde
`503 not_configured` y el cliente cae al issue público de GitHub. Ese es el
comportamiento esperado en local y en una instalación recién clonada.

## Resend

Resend solo envía el aviso al owner. La solicitud ya está guardada aunque el
correo falle. Para producción, verifica tu dominio y cambia
`FLMX_FROM_EMAIL`; el valor por defecto `onboarding@resend.dev` solo sirve
para pruebas.

## Probar el endpoint

Con el servidor de Vercel en marcha:

```powershell
$body = @{
  kind = "upload"
  title = "Prueba FLMX"
  body = "Solicitud de prueba con suficiente texto para pasar la validación."
  requester = "Prueba"
  contact = "prueba@example.com"
  fields = @{ name = "Prueba"; contact = "prueba@example.com" }
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:3000/api/request `
  -Method Post -ContentType "application/json" -Body $body
```

Respuestas:

- `200 { ok: true, id, email }`: guardada.
- `400`: datos inválidos; el cliente muestra el error y no abre GitHub.
- `502`: Supabase falló; el cliente cae a GitHub.
- `503 { code: "not_configured" }`: falta configuración; el cliente cae a GitHub.

## Consultar solicitudes

Desde el panel de Supabase o con SQL:

```sql
select id, created_at, kind, status, title, requester, contact
from public.flmx_requests
order by created_at desc
limit 50;
```

Para cambiar el estado:

```sql
update public.flmx_requests
set status = 'reviewing'
where id = 'UUID';
```

## Seguridad

- La `service_role` key omite RLS. No la expongas en el cliente ni la prefijes
  con `PUBLIC_`.
- El endpoint valida tipo, longitudes, correo y tamaño del cuerpo.
- El campo oculto `website` funciona como honeypot para bots.
- La CSP del sitio solo permite `connect-src 'self'`, así que el navegador no
  habla directamente con Supabase.
- Revisa periódicamente la tabla y borra spam o datos personales que ya no
  necesites.
