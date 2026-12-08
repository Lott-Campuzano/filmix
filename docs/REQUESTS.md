# Solicitudes

Filmix usa **GitHub Issues** como cola pública de solicitudes. Cualquier persona con
cuenta de GitHub puede pedir una carga o una licencia. Nadie puede publicar desde un
issue: la publicación es un acto separado del owner.

## 1. Por qué issues

- Son públicos y auditables.
- Tienen hilo, etiquetas y estado.
- Notifican al owner sin montar un backend.
- Permiten cerrar con una respuesta y un enlace al asset publicado.

El coste es que se necesita cuenta de GitHub. Para quien no la tenga, el sitio ofrece
copiar el texto de la solicitud o enviarlo por email si hay `contactEmail` configurado.

## 2. Solicitud de carga

### Desde el sitio

El formulario de `index.html` genera un issue con:

| Campo | Uso |
|---|---|
| Recurso | Nombre del asset |
| Categoría | Vital, Affinity, DaVinci Resolve o Web Components |
| Formato | `.vital`, `.cube`, CSS, pack, etc. |
| Licencia propuesta | CC0, MIT, CC BY o a medida |
| Enlace de referencia | Demo, repo, portfolio |
| Solicitante / contacto | Para responder |
| Descripción | Qué es y para qué sirve |
| Checklist | Derechos y carácter público |

Etiquetas: `asset-request`, `upload-request`.

### Desde GitHub

Usa la plantilla **Solicitud de carga** en `.github/ISSUE_TEMPLATE/asset-request.md`.
Rellena los mismos campos para que el owner pueda precargar el formulario.

### Qué revisa el owner

1. **Derechos:** ¿es original o hay permiso explícito?
2. **Licencia:** ¿es compatible con CC0, MIT o CC BY?
3. **Adecuación:** ¿encaja en alguna de las cuatro categorías?
4. **Calidad:** ¿el README explica el uso? ¿los archivos abren?
5. **Tamaño y formato:** ¿menos de 20 MB por archivo? ¿sin binarios opacos?

### Motivos habituales de rechazo

- Material con copyright ajeno o marcas registradas.
- Falta de permiso del autor original.
- Archivos corruptos o sin documentación.
- Licencia incompatible o contradictoria.
- Spam, autopromoción sin recurso o contenido malicioso.

El owner responde en el issue. Si se publica, comenta el enlace y cierra. Si se rechaza,
explica el motivo sin filtrar datos personales.

## 3. Solicitud de licencia

### Desde el sitio

La ficha de cada asset abre un formulario con:

| Campo | Uso |
|---|---|
| Asset | Título e ID |
| Tipo de uso | Personal, comercial, cliente, educación, redistribución, otro |
| Proyecto | Dónde se usará |
| Solicitante / contacto | Para responder |
| Detalles | Alcance, duración, modificaciones |
| Declaración | La solicitud no concede la licencia por sí sola |

Etiqueta: `license-request`.

### Qué revisa el owner

1. **Alcance:** ¿el uso encaja con la licencia base o necesita términos extra?
2. **Redistribución:** ¿el asset se empaqueta en un producto?
3. **Garantías:** ¿se piden indemnización o soporte?
4. **Atribución:** ¿cómo se acreditará?
5. **Datos:** ¿el titular autoriza aparecer en el registro público?

### Emisión

Si se aprueba, el owner registra una licencia `LIC-AAAA-0000` en
`data/license-grants.json` desde el panel o el CLI:

```bash
node tools/publish.mjs license --asset vital-neon-drift \
  --holder "Estudio Demo" --scope commercial --project "Cortometraje"
```

El sitio muestra un resumen del registro. El JSON completo es público.

> **Privacidad:** el repositorio es público. Si el titular no quiere aparecer, marca la
> licencia como privada: se guarda como `Titular privado`. No escribas direcciones,
> teléfonos ni datos sensibles en `notes`.

## 4. Etiquetas

| Etiqueta | Significado |
|---|---|
| `asset-request` | Petición de un recurso nuevo |
| `upload-request` | Alguien ofrece subir archivos |
| `license-request` | Petición de términos de uso |
| `needs-info` | Falta contexto o derechos |
| `accepted` | Aprobada, pendiente de publicar |
| `published` | Ya está en el catálogo |
| `declined` | Rechazada con motivo |

Crea las etiquetas en **Issues → Labels** antes de difundir el sitio.

## 5. Flujo de triage

```text
issue abierto
   │
   ├─ falta información ──→ needs-info ──→ respuesta ──→ cerrado o reabierto
   │
   ├─ rechazado ──────────→ declined ──→ comentario ──→ cerrado
   │
   └─ aceptado ───────────→ accepted
                              │
                        owner publica
                              │
                        published + enlace
                              │
                           cerrado
```

El panel del owner tiene una pestaña **Solicitudes** que lista los issues abiertos con
estas etiquetas y permite precargar el formulario de publicación o de licencia.

## 6. Moderación

- Un issue puede cerrarse sin publicar nada.
- El owner puede bloquear a cuentas que hacen spam.
- No se borran issues con información útil; se cierran con una explicación.
- Los datos personales que no deban ser públicos se piden por un canal privado y no se
  copian al repositorio.
- Las solicitudes no son contratos. Las licencias a medida se documentan aparte.

## 7. Plantillas

- [`../.github/ISSUE_TEMPLATE/asset-request.md`](../.github/ISSUE_TEMPLATE/asset-request.md)
- [`../.github/ISSUE_TEMPLATE/license-request.md`](../.github/ISSUE_TEMPLATE/license-request.md)
- [`../.github/ISSUE_TEMPLATE/config.yml`](../.github/ISSUE_TEMPLATE/config.yml)
