```text
███████╗██╗██╗     ███╗   ███╗██╗██╗  ██╗
██╔════╝██║██║     ████╗ ████║██║╚██╗██╔╝
█████╗  ██║██║     ██╔████╔██║██║ ╚███╔╝
██╔══╝  ██║██║     ██║╚██╔╝██║██║ ██╔██╗
██║     ██║███████╗██║ ╚═╝ ██║██║██╔╝ ██╗
╚═╝     ╚═╝╚══════╝╚═╝     ╚═╝╚═╝╚═╝  ╚═╝
```

# Filmix

**Assets libres para gente que hace cosas.**

Filmix es una biblioteca abierta de recursos para creativos: presets de Vital, paletas y
plantillas de Affinity, LUTs para DaVinci Resolve y componentes web. Se descarga sin
cuenta y sin tracking. **Cualquiera puede solicitar una carga o una licencia. Solo el
owner puede publicar recursos.**

El sitio cambia de tema según tu hora local: **día de 07:00 a 19:00**, **noche de 19:00
a 07:00**. El botón del encabezado rota entre **Auto → Día → Noche** y guarda la
preferencia en el navegador.

---

## Modelo de permisos

| Acción | Visitante | Colaborador | Owner |
|---|---|---|---|
| Ver y descargar assets | Sí | Sí | Sí |
| Solicitar una carga | Sí | Sí | Sí |
| Solicitar una licencia | Sí | Sí | Sí |
| Publicar / editar el catálogo | **No** | **No** | **Sí** |
| Emitir licencias | **No** | **No** | **Sí** |

La frontera de seguridad no es una contraseña en el navegador: es **el permiso de
escritura del repositorio de GitHub**. El panel del owner y el CLI necesitan un token
con `Contents: Read and write`. Sin ese token no se puede publicar nada.

---

## Dirección de arte

Filmix usa una estética pop de cartel callejero y tecnología de 8 bits: bordes duros,
sombras desplazadas, trama de puntos y una paleta ácida que cambia entre día y noche.

- **Doto** (matriz LED) para titulares y marca.
- **Pixelify Sans** (8 bits) para texto, controles y etiquetas.
- Ambas son de Google Fonts, se sirven desde `assets/fonts` con licencia OFL y no
  hacen peticiones externas.
- **Día:** papel cálido con lima, magenta, azul eléctrico, cian y naranja.
- **Noche:** fondo casi negro con los mismos neones a plena saturación.
- **Bitcrush:** `assets/bitcrush.js` dibuja el logotipo pixelado en canvas, con ruido,
  glitch y scanlines. Se pausa con `prefers-reduced-motion` y cuando la pestaña no está visible.

---

## Arrancar en local

No hay build, ni dependencias, ni base de datos. Solo HTML, CSS y JavaScript.

```bash
python -m http.server 8080
```

Abre `http://localhost:8080`.

En Windows:

```powershell
.\serve.ps1
```

En macOS/Linux:

```bash
chmod +x serve.sh
./serve.sh
```

> El catálogo se carga desde `assets/catalog.js` para funcionar incluso abriendo el
> archivo directamente, pero las solicitudes y el registro de licencias necesitan un
> servidor local o un hosting estático.

---

## Repositorio y despliegue

El código vive en [Lott-Campuzano/filmix](https://github.com/Lott-Campuzano/filmix). Es
un sitio estático sin build, pensado para desplegarse en Vercel (o cualquier hosting
estático) apuntando a la raíz del repositorio. `assets/site.config.js` y
`.github/ISSUE_TEMPLATE/config.yml` ya apuntan a ese repositorio.

Si haces un fork:

1. Edita `assets/site.config.js` con tu usuario y la URL pública de tu sitio.
2. Sustituye `Lott-Campuzano` en `.github/ISSUE_TEMPLATE/config.yml` por tu usuario.
3. Importa el repo en Vercel: framework **Other**, sin build command y salida en la
   raíz. Cada push a `main` publica automáticamente.
4. Crea las etiquetas `asset-request`, `upload-request` y `license-request` en
   **Issues → Labels**.

El workflow `.github/workflows/validate.yml` valida el catálogo en cada push y pull
request; el despliegue lo hace el hosting.

---

## Cómo funcionan las solicitudes

- **Carga**: el formulario de la web abre un issue con título, categoría, formato,
  licencia propuesta y contexto. Queda público y etiquetado.
- **Licencia**: la ficha de cada asset abre una solicitud con el uso previsto, el
  proyecto y el contacto. El owner responde en el issue.
- Si el repositorio no está configurado o el navegador bloquea la pestaña, la web
  muestra el texto listo para copiar y, si hay `contactEmail`, un enlace de email.

Detalles en [`docs/REQUESTS.md`](docs/REQUESTS.md).

---

## Publicar como owner

Hay dos caminos, ambos con validación:

### Panel web

Abre [`owner.html`](owner.html), conecta `usuario/repo`, la rama y un token
fine-grained con `Contents: Read and write` e `Issues: Read and write`.

El panel:

- publica archivos, `catalog.json` y `catalog.js` en **un commit atómico**;
- lista las solicitudes abiertas y permite precargar el formulario desde un issue;
- emite licencias en `data/license-grants.json`;
- no guarda el token salvo que marques “recordar en esta pestaña”.

### CLI

```bash
node tools/publish.mjs \
  --category davinci-resolve \
  --title "Mi LUT" \
  --summary "LUT cálida para exteriores" \
  --files ./lut/README.md,./lut/mi-lut.cube \
  --license CC0-1.0 \
  --tags lut,exterior \
  --commit
```

Otros comandos:

```bash
node tools/validate.mjs
node tools/build-catalog.mjs
node tools/publish.mjs license --asset resolve-teal-orange \
  --holder "Estudio Demo" --scope commercial --project "Cortometraje" --commit
```

Guía completa: [`docs/PUBLISHING.md`](docs/PUBLISHING.md).

---

## Estructura

```text
filmix/
├─ index.html               Sitio público
├─ styles.css               Tema claro/oscuro y componentes
├─ app.js                   Catálogo, tema, solicitudes
├─ owner.html               Panel privado del owner
├─ owner.js                 API de GitHub, publicación y licencias
├─ 404.html
├─ assets/
│  ├─ site.config.js        Repo, rama, contacto
│  ├─ theme-boot.js         Evita el flash de tema
│  ├─ bitcrush.js           Logo pixelado animado en canvas
│  ├─ catalog.json          Fuente de verdad del catálogo
│  ├─ catalog.js            Generado desde catalog.json
│  ├─ fonts/                Doto y Pixelify Sans (OFL)
│  ├─ vital-presets/
│  ├─ affinity/
│  ├─ davinci-resolve/
│  └─ web-components/
├─ data/
│  └─ license-grants.json   Registro público de licencias
├─ docs/
│  ├─ ARCHITECTURE.md
│  ├─ ASSET-SPEC.md
│  ├─ PUBLISHING.md
│  ├─ REQUESTS.md
│  └─ THEME.md
├─ tools/
│  ├─ build-catalog.mjs
│  ├─ validate.mjs
│  ├─ publish.mjs
│  └─ generate-luts.py
├─ .github/
│  ├─ workflows/validate.yml
│  ├─ ISSUE_TEMPLATE/
│  └─ pull_request_template.md
├─ CONTRIBUTING.md
├─ CODE_OF_CONDUCT.md
├─ SECURITY.md
├─ LICENSE                  Código · MIT
└─ LICENSE-ASSETS           Assets · CC0
```

---

## Licencias

- **Código del sitio y componentes:** MIT. Ver [`LICENSE`](LICENSE).
- **Assets creativos originales:** CC0 1.0. Ver [`LICENSE-ASSETS`](LICENSE-ASSETS).
- **Assets bajo CC BY 4.0:** se indica en la ficha y requiere atribución.
- **Licencias a medida:** se solicitan desde la ficha y se registran en
  [`data/license-grants.json`](data/license-grants.json).

Las marcas mencionadas (Vital, Affinity, DaVinci Resolve, etc.) pertenecen a sus
respectivos dueños. Filmix no está afiliado a ninguna.

---

## Documentación

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — permisos, flujos y modelo de amenazas.
- [`docs/ASSET-SPEC.md`](docs/ASSET-SPEC.md) — esquema del catálogo y reglas de archivos.
- [`docs/PUBLISHING.md`](docs/PUBLISHING.md) — panel, CLI, token y despliegue.
- [`docs/REQUESTS.md`](docs/REQUESTS.md) — solicitudes, etiquetas y revisión.
- [`docs/THEME.md`](docs/THEME.md) — tema dinámico y accesibilidad.
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — cómo proponer y qué no subir.
- [`SECURITY.md`](SECURITY.md) — reporte de vulnerabilidades y manejo del token.

---

## Roadmap

- [ ] Previews visuales por asset.
- [ ] Filtros por formato y licencia.
- [ ] Descarga ZIP por categoría.
- [ ] Verificación automática de enlaces y archivos.
- [ ] Búsqueda con índice estático.
- [ ] Migración opcional a backend con Supabase si el catálogo crece.

---

Hecho por y para creativos. Si usas Filmix, cuéntalo. Si mejoras un asset, compártelo.
