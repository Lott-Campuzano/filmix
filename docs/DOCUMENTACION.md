# FLMX — Documentación completa (Getting Started → Problemas y soluciones)

> Manual de autoservicio para ejecutar **FLMX** en local, mantener el catálogo y la curación autónoma, pasar la compuerta de seguridad y resolver problemas frecuentes sin soporte externo.

- **Sitio web:** <https://lott-campuzano.github.io/filmix/>
- **Página de ayuda interactiva:** <https://lott-campuzano.github.io/filmix/ayuda>
- **Repositorio:** <https://github.com/Lott-Campuzano/filmix>
- **Licencia:** MIT (código y originales locales)

---

## 1. Descripción y arquitectura

**FLMX** es un archivo abierto de herramientas y recursos creativos construido con **Astro** y datos JSON versionados. Incluye un flujo de descubrimiento diario y curación autónoma con validación estricta de URLs, licencias abiertas, prevención XSS/BiDi y escaneo de malware antes de publicar.

```text
filmix/
├── src/
│   ├── lib/site.ts               # Configuración, navegación, footer y contacto
│   ├── data/                     # catalog.json, credits.json, font-sources.json
│   ├── layouts/BaseLayout.astro  # Layout base + CSP script-src 'self' + fuentes autoalojadas
│   └── pages/                    # Rutas Astro incluyendo /como-funciona y /ayuda
├── public/
│   ├── assets/fonts/             # Únicamente Inter y JetBrains Mono (4 woff2)
│   └── scripts/help-filter.js    # Filtro progresivo CSP-safe para /ayuda
├── tools/
│   ├── validate.mjs              # Validador de catálogo y archivos públicos
│   ├── auto-curate-publish.mjs   # Curación autónoma con filtros de seguridad
│   └── behemoth/                 # Escáner de calidad y malware fijado por commit
├── scripts/
│   ├── unit-tests.mjs            # Pruebas unitarias de negocio, marca y seguridad
│   └── qa-suite.mjs              # Suite de 13 dominios sobre dist/
└── docs/
    └── DOCUMENTACION.md          # Este manual completo
```

---

## 2. Getting Started (Inicio rápido)

### Requisitos

- **Node.js 22+** y `npm`.
- Navegador moderno para desarrollo y pruebas E2E.

### Instalación y verificación local

```bash
# 1. Clonar el repositorio
git clone https://github.com/Lott-Campuzano/filmix.git
cd filmix

# 2. Instalar dependencias
npm install

# 3. Validar catálogo y ejecutar pruebas unitarias + compuerta de seguridad
node tools/validate.mjs
npm run test:unit
npm run behemoth:verify

# 4. Servidor de desarrollo local
npm run dev

# 5. Compilar sitio de producción y auditar dist/
npm run build
npm run qa
```

---

## 3. Configuración y variables de entorno

| Variable | Propósito |
| --- | --- |
| `PUBLIC_FLMX_EMAIL` | Correo público mostrado en el sitio (si no se define, usa `lott-campuzano@proton.me`) |
| `PUBLIC_FLMX_API` | Endpoint opcional para solicitudes desde el cliente |

---

## 4. Guía de uso y mantenimiento

- **Explorar y guardar kit:** navega por `/catalogo`, `/fuentes` y `/novedades`; tu kit se guarda únicamente en `localStorage` (cero cookies ni trackers).
- **Descubrimiento y curación autónoma:** ejecuta `npm run curate:auto` para procesar candidatos de `tools/inbox/queue.json` con filtros anti-malware, anti-SSRF, anti-XSS y licencias abiertas verificables.
- **Compuerta completa antes de PR:** ejecuta `node tools/validate.mjs`, `npm run test:unit`, `npm run behemoth:verify` y `npm run build`.

---

## 5. Problemas comunes y soluciones (sin necesidad de soporte)

### 1. `npm run test:unit` falla por palabra de marca prohibida
- **Causa:** Las pruebas de marca verifican que solo se use **FLMX** en interfaz, datos, documentación y plantillas.
- **Solución:** Sustituye cualquier nombre antiguo por `FLMX` (la URL en minúsculas del repositorio GitHub sí está permitida) y vuelve a correr `npm run test:unit`.

### 2. La curación autónoma bloquea una URL o ficha
- **Causa:** `tools/auto-curate-publish.mjs` rechaza HTTP sin TLS, acortadores, IPs privadas/locales, `user:pass@host`, punycode/IDN, caracteres BiDi, dobles extensiones ejecutables y licencias cerradas o compuestas.
- **Solución:** Usa únicamente la URL oficial HTTPS del proyecto y una licencia abierta individual válida (ej. `MIT`, `Apache-2.0`, `CC0-1.0`, `GPL-3.0-only`).

### 3. Error en la prueba de fuentes (`public/assets/fonts/`)
- **Causa:** Se añadió un archivo de fuente extra o una referencia a Google Fonts en `BaseLayout.astro`.
- **Solución:** Mantén únicamente los 4 archivos `inter-latin.woff2`, `inter-latin-ext.woff2`, `jetbrains-mono-latin.woff2` y `jetbrains-mono-latin-ext.woff2`.

### 4. `qa-suite.mjs` reporta violación de CSP o script inline
- **Causa:** Producción aplica `script-src 'self'`.
- **Solución:** Elimina manejadores `on*=` inline y coloca tu JavaScript en `public/scripts/*.js` cargado con `<script defer src={asset("/scripts/...")}></script>`.

### 5. `validate.mjs` reporta un archivo local sin `README.md`
- **Causa:** Cada carpeta con recursos locales bajo `public/` debe incluir un `README.md` de atribución y licencia.
- **Solución:** Añade el `README.md` en la carpeta indicada por el error y ejecuta `node tools/validate.mjs`.

### 6. Mi kit guardado o el tema claro/oscuro se borra al cerrar
- **Causa:** Navegación privada o `localStorage` bloqueado.
- **Solución:** Permite almacenamiento local para el dominio en tu navegador.

### 7. `npm run behemoth:verify` falla en local
- **Causa:** Hay cambios en archivos públicos o scripts que activan una regla de seguridad o URL.
- **Solución:** Revisa la línea exacta reportada en terminal, corrígela y repite `npm run test:unit && npm run behemoth:verify`.

### Checklist de autodiagnóstico (5 pasos)
1. ¿Corriste `node tools/validate.mjs`?
2. ¿Pasaron todas las pruebas de `npm run test:unit`?
3. ¿Pasó `npm run behemoth:verify`?
4. ¿Conservaste exactamente los 4 `.woff2` permitidos en `public/assets/fonts/`?
5. ¿Corriste `npm run build` y confirmaste cero scripts inline?

---

## 6. Contacto oficial (únicos medios)

| Canal | Enlace / Dirección | Qué incluir |
| --- | --- | --- |
| **GitHub Issue** | <https://github.com/Lott-Campuzano/filmix/issues/new> | Comando, salida de error o ID de la ficha/licencia a corregir |
| **Correo electrónico** | [lott-campuzano@proton.me](mailto:lott-campuzano@proton.me) | Asunto `[FLMX] ...` y detalles claros para reproducir o acreditar |

---

Hecho con <3 por [Lott Campuzano](https://lott-campuzano.vercel.app/)
