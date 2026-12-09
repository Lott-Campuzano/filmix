# Publicar en Filmix

Solo el owner publica. No hay una contraseña de administrador en el sitio: la
autorización real es el **permiso de escritura del repositorio de GitHub**. Este
documento explica cómo crear el token, usar el panel, usar el CLI y desplegar sin
romper el catálogo.

## 1. Requisitos

- Una cuenta de GitHub con permiso de escritura sobre el repositorio.
- Un token **fine-grained** limitado a ese repositorio.
- Node.js 20 o superior para el CLI y la validación.
- Python 3 solo si quieres regenerar las LUTs o servir el sitio en local.

No necesitas npm, bundler ni backend.

## 2. Crear el token fine-grained

1. Abre GitHub → **Settings** → **Developer settings** → **Personal access tokens** →
   **Fine-grained tokens** → **Generate new token**.
2. **Repository access:** *Only select repositories* → elige tu `filmix`.
3. **Permissions:**
   - **Contents:** Read and write.
   - **Issues:** Read and write.
   - **Metadata:** Read (se añade sola).
4. Pon una caducidad corta (30–90 días). No uses un token clásico con permisos de más.
5. Genera y copia el token (`github_pat_…`). No lo pegues en el repositorio, en un issue
   ni en un chat.

El panel y el CLI solo necesitan `Contents` para publicar. `Issues` es para listar y
cerrar solicitudes desde el panel.

### Si el token se filtra

1. Revócalo en GitHub inmediatamente.
2. Revisa la actividad reciente del repositorio y los commits.
3. Crea un token nuevo con la misma caducidad corta.
4. Si hubo commits no autorizados, usa `git revert` o restaura la rama desde un commit
   conocido y revisa la protección de rama.

## 3. Publicar con el panel web

1. Abre `owner.html` en el sitio desplegado (o en local).
2. Rellena:
   - **Repositorio:** `usuario/filmix`.
   - **Rama:** normalmente `main`.
   - **Token:** el token fine-grained.
3. Pulsa **Conectar**. El panel comprueba el repo, la rama y los permisos.
4. En la pestaña **Publicar**, completa el formulario:
   - categoría y título;
   - resumen y descripción;
   - etiquetas y versión;
   - licencia base y nota;
   - archivos (máximo 20 MB cada uno);
   - README propio o uno generado.
5. Marca la confirmación de derechos y pulsa **Publicar asset**.

El panel crea los blobs, un árbol y **un solo commit** con:

```text
assets/<categoria>/<slug>/…
assets/catalog.json
assets/catalog.js
```

Si algo falla antes de actualizar la rama, no se publica nada. Si el commit se crea
pero el despliegue falla, el código sigue en `main` y puedes revertirlo.

### Recordar el token

La casilla **Recordar en esta pestaña** guarda el token en `sessionStorage`. Se borra al
cerrar la pestaña y nunca se escribe en el repositorio. Si no la marcas, el token vive
solo en memoria. No uses el panel en un equipo compartido.

### Protección de rama

Si `main` exige pull request o prohíbe pushes directos, el panel fallará al actualizar la
referencia. En ese caso:

1. Publica en una rama con el CLI (`--commit`, sin `--push` o con push a tu rama).
2. Abre un pull request.
3. Deja que CI valide y fusiona.

## 4. Publicar con el CLI

El CLI copia archivos al árbol, actualiza el catálogo, valida y restaura el catálogo si
la validación falla.

### Añadir un asset

```bash
node tools/publish.mjs \
  --category davinci-resolve \
  --title "Mi LUT" \
  --summary "LUT cálida para exteriores" \
  --description "LUT de 17 puntos pensada para footage log." \
  --files ./mi-lut/README.md,./mi-lut/mi-lut.cube \
  --license CC0-1.0 \
  --license-note "LUT original dedicada al dominio público." \
  --tags lut,exterior,log \
  --version 1.0.0 \
  --commit
```

- `--files` acepta rutas relativas separadas por comas.
- Si no pasas `--readme`, el CLI genera un `README.md` a partir de los metadatos.
- `--dry-run` muestra el plan sin escribir.
- `--force` permite usar una carpeta existente.
- `--commit` hace `git add -A` y `git commit`; `--push` hace además `git push`.
- Los nombres se normalizan: espacios a guiones y caracteres no seguros fuera.

### Emitir una licencia

```bash
node tools/publish.mjs license \
  --asset resolve-teal-orange \
  --holder "Estudio Demo" \
  --scope commercial \
  --project "Cortometraje" \
  --notes "Uso en campaña durante 12 meses." \
  --commit
```

- El ID se genera como `LIC-AAAA-0000`.
- `--scope`: `personal`, `commercial`, `client`, `education`, `redistribution` u `other`.
- `--private` guarda el titular como `Titular privado`. El JSON del repositorio es
  público; no escribas nombres reales si no están autorizados.

### Validar sin publicar

```bash
node tools/validate.mjs
```

Comprueba campos, rutas, archivos existentes, README por carpeta, tamaño, IDs de
licencia y sincronía entre `catalog.json` y `catalog.js`.

### Regenerar el catálogo

```bash
node tools/build-catalog.mjs
```

Después de editar `assets/catalog.json` a mano, ejecuta esto. No edites `catalog.js`.

## 5. Estructura que se publica

```text
assets/
├─ catalog.json                  Fuente de verdad
├─ catalog.js                    Generado
└─ <categoria>/<slug>/
   ├─ README.md                  Obligatorio
   └─ …                          Archivos del asset
data/
└─ license-grants.json           Registro público
```

Reglas rápidas:

- Un asset por carpeta.
- Slug en minúsculas con guiones.
- Nada de rutas absolutas, `..` ni enlaces simbólicos.
- Máximo 20 MB por archivo.
- Licencia compatible con el modelo de Filmix.

La especificación completa está en [`ASSET-SPEC.md`](ASSET-SPEC.md).

## 6. Despliegue en Vercel

El sitio no necesita build: Vercel sirve los archivos tal cual desde la raíz.

1. Sube el proyecto a `main`.
2. En Vercel, **Add New → Project** e importa `Lott-Campuzano/filmix`.
3. Configuración: framework **Other**, *Build Command* vacío y *Output Directory*
   la raíz (`.`).
4. Deploy. Cada push a `main` publica automáticamente.
5. Copia la URL de producción en `siteUrl` de `assets/site.config.js` para que el
   panel del owner enlace al sitio correcto.

El workflow `.github/workflows/validate.yml` valida el catálogo en pushes y pull
requests. Si el despliegue falla, revisa primero la validación y luego los logs de
Vercel.

### Probar en local

```bash
python -m http.server 8080
```

Abre `http://localhost:8080`. El catálogo también funciona abriendo `index.html`
directamente, pero las solicitudes y el registro de licencias necesitan HTTP.

## 7. Revertir una publicación

Si publicaste un asset equivocado:

```bash
git log --oneline -5
git revert <commit>
git push
```

O desde el panel, corrige el catálogo y elimina los archivos en un commit nuevo. No
reescribas el historial de `main` si hay colaboradores: un `revert` es más seguro.

## 8. Checklist antes de publicar

- [ ] Tengo derechos sobre los archivos.
- [ ] La licencia declarada es correcta.
- [ ] El README explica qué es y cómo se usa.
- [ ] El asset no incluye material de terceros sin permiso.
- [ ] Los archivos pesan menos de 20 MB cada uno.
- [ ] `node tools/validate.mjs` pasa en local.
- [ ] El token caduca pronto y tiene permisos mínimos.
