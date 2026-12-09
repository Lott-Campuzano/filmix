# Arquitectura de Filmix

Filmix es un sitio estático con un modelo de permisos delegado en GitHub. No hay
servidor propio, base de datos ni panel con contraseña. Esa decisión es deliberada:
menos superficie, menos secretos y una frontera de seguridad que ya existe y se audita
en GitHub.

## 1. Principios

1. **Lectura pública, escritura restringida.** Cualquiera descarga y solicita. Solo la
   cuenta con permiso de escritura publica.
2. **Git es la base de datos.** El catálogo y el registro de licencias son archivos
   versionados. Cada cambio tiene commit, autor y historial.
3. **La seguridad no vive en el cliente.** Una contraseña en JavaScript sería teatro.
   La autorización real es el permiso del repositorio.
4. **Validación antes de publicar.** El panel y el CLI validan el catálogo; CI repite la
   validación antes de desplegar.
5. **Sin dependencias innecesarias.** HTML, CSS y JS nativos. Cero npm en producción.

## 2. Diagrama

```text
                         ┌──────────────────────────────┐
                         │      Hosting estático        │
                         │  index.html · styles.css     │
                         │  app.js · assets/catalog.js  │
                         └──────────────┬───────────────┘
                                        │ lectura
        visitante ──────────────────────┤
                                        │
                    ┌───────────────────▼───────────────────┐
                    │  Solicitud de carga / licencia        │
                    │  issues/new?title=…&body=…&labels=…   │
                    └───────────────────┬───────────────────┘
                                        │
                                  GitHub Issues
                                        │ revisión
                    ┌───────────────────▼───────────────────┐
                    │              OWNER                    │
                    │  owner.html + token fine-grained      │
                    │  o tools/publish.mjs                  │
                    └───────────────────┬───────────────────┘
                                        │ commit atómico
                    ┌───────────────────▼───────────────────┐
                    │  main: assets + catalog.json/js       │
                    │        data/license-grants.json       │
                    └───────────────────┬───────────────────┘
                                        │ Actions
                              validar → desplegar
```

## 3. Frontera de permisos

| Recurso | Quién | Cómo |
|---|---|---|
| Sitio y assets | Todos | GET público |
| Issues de solicitud | Cualquier cuenta de GitHub | Crear issue |
| `main` | Solo owner / colaboradores con write | Push o API |
| Emitir licencias | Solo owner | Panel o CLI |
| Despliegue | Actions | Push a `main` |

No existe un formulario que escriba en el catálogo sin credenciales. El panel del owner
pide un token; sin token, todas las llamadas de escritura fallan con 401/403.

### Por qué no hay contraseña de administrador en el frontend

Cualquier comprobación de contraseña hecha en JavaScript puede saltarse leyendo el
código. Si el sitio pudiera escribir con una clave embebida, esa clave sería pública.
Por eso la escritura se hace contra la API de GitHub con el token del owner, y el
token nunca se versiona.

## 4. Datos

### `assets/catalog.json`

Fuente de verdad del catálogo. Contiene categorías y assets con metadatos, licencia y
lista de archivos. Lo valida `tools/validate.mjs`.

### `assets/catalog.js`

Generado desde `catalog.json` por `tools/build-catalog.mjs`. Se sirve como script para
que el sitio funcione incluso abriendo el HTML sin servidor. **No se edita a mano.**
CI comprueba que ambos estén sincronizados.

### `data/license-grants.json`

Registro público de licencias aprobadas. Es un archivo del repositorio, por lo que
**todo su contenido es público**, incluido el campo `notes`. Cuando el owner marca una
licencia como privada, el titular se guarda como `"Titular privado"`; el nombre real no
se escribe en el JSON público.

### `assets/site.config.js`

Configuración pública: repo, rama, URL del sitio, email de contacto y flags de
solicitudes. Nunca contiene secretos.

## 5. Flujos

### 5.1 Solicitud de carga

1. El visitante rellena el formulario de `index.html`.
2. `app.js` construye un issue con campos en Markdown y etiquetas.
3. GitHub exige una cuenta para publicar el issue. Si el navegador bloquea la pestaña
   o el repo no está configurado, se muestra el texto para copiar.
4. El owner revisa derechos, licencia, formato y calidad.
5. Si acepta, publica con el panel o el CLI. El issue se cierra.

### 5.2 Publicación

1. El owner conecta el panel con un token fine-grained.
2. Se validan campos, tamaño y slugs en el navegador.
3. Se comprueba que la carpeta no exista.
4. Se crean blobs para cada archivo, `catalog.json` y `catalog.js`.
5. Se crea un árbol y **un commit atómico**; se actualiza la referencia de la rama.
6. GitHub Actions valida y despliega.
7. El asset aparece en el catálogo.

El CLI hace el mismo trabajo en local y puede hacer commit/push con Git.

### 5.3 Licencia

1. El visitante abre una solicitud desde la ficha del asset.
2. El owner revisa el uso y responde en el issue.
3. Si aprueba, emite una licencia `LIC-AAAA-0000` desde el panel o el CLI.
4. El registro público se actualiza y el sitio muestra el resumen.

## 6. Modelo de amenazas

| Amenaza | Impacto | Mitigación |
|---|---|---|
| Publicar sin permiso | Catálogo manipulado | Write de GitHub; token fuera del repo; revisión de commits |
| Robo de token | Escritura no autorizada | Token fine-grained, caducidad, sessionStorage opcional, revocación |
| Asset con copyright ajeno | Riesgo legal | Revisión del owner + declaración en el issue |
| Licencia malinterpretada | Disputa | Ficha con licencia base + registro de concesiones |
| Spam de issues | Ruido | Cuenta de GitHub, etiquetas, cierre/bloqueo, límites de GitHub |
| XSS en el catálogo | Ejecución en el navegador | El catálogo lo controla el owner; se renderiza con DOM y `textContent`; CSP |
| Defacement de la rama | Sitio alterado | Protección de rama, revisión de PR, historial git |
| Acciones mal configuradas | Deploy no autorizado | Permisos mínimos (`contents: read`, `pages: write`, `id-token: write`) |
| Fuga de datos en licencias | Privacidad | El JSON es público por diseño; titulares privados se redactan |

### Límites conocidos

- Solicitar un issue requiere cuenta de GitHub. Para quien no la tenga, el sitio ofrece
  copiar el texto o enviar email si hay `contactEmail`.
- Los assets no se analizan con antivirus. El owner debe revisar qué publica.
- El registro de licencias no es un contrato legal ni asesoría jurídica.
- Si `main` exige pull request, el panel no puede hacer push directo; usa el CLI y un PR.

## 7. Alternativas y migración

Si el catálogo crece o se necesita un formulario sin cuenta de GitHub, el siguiente paso
razonable es un backend con Supabase:

- Auth para el owner y roles.
- Storage para archivos.
- Tabla `requests` y `license_grants`.
- Edge Function para publicar con validación.

La estructura actual lo permite: `catalog.json` puede seguir siendo el snapshot público
y los issues pueden convivir con el formulario nuevo. No se migra nada hasta que haga
falta.

## 8. Decisiones registradas

- **Estático primero.** Un hosting estático es gratis, rápido y auditable.
- **Un asset, una carpeta, un README.** Facilita revisar y descargar.
- **Licencia base visible + solicitud.** Evita ambigüedad y deja rastro.
- **Catálogo generado.** `catalog.js` se deriva de JSON; nunca se edita a mano.
- **Commit atómico.** Archivos y metadatos entran juntos o no entran.
- **Titular privado redactado.** El repositorio es público; no se finge privacidad.
