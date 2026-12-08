/* GENERADO por tools/build-catalog.mjs — no editar a mano.
   Fuente: assets/catalog.json. Ejecuta: node tools/build-catalog.mjs */
window.FILMIX_CATALOG = {
  "version": "2026.12.07",
  "updated": "2026-12-07",
  "categories": [
    {
      "id": "vital",
      "name": "Vital",
      "dir": "assets/vital-presets",
      "prefix": "vital",
      "glyph": "V",
      "tagline": "Presets y recetas para el sintetizador Vital."
    },
    {
      "id": "affinity",
      "name": "Affinity",
      "dir": "assets/affinity",
      "prefix": "affinity",
      "glyph": "A",
      "tagline": "Paletas, plantillas y checklists para Designer, Photo y Publisher."
    },
    {
      "id": "davinci-resolve",
      "name": "DaVinci Resolve",
      "dir": "assets/davinci-resolve",
      "prefix": "resolve",
      "glyph": "D",
      "tagline": "LUTs y ayudas de color para edición y grading."
    },
    {
      "id": "web-components",
      "name": "Web Components",
      "dir": "assets/web-components",
      "prefix": "web",
      "glyph": "W",
      "tagline": "Componentes, tokens y starters para frontend."
    }
  ],
  "assets": [
    {
      "id": "vital-neon-drift",
      "title": "Neon Drift",
      "category": "vital",
      "summary": "Bajo sintético con movimiento lento, saturación controlada y reverb amplia para synthwave y electrónica nocturna.",
      "description": "Receta completa para reconstruir un bajo de synthwave en Vital. Incluye dos osciladores, sub, filtro con envolvente, chorus y una cadena de reverb/delay pensada para mezcla. El JSON trae los valores por bloque para copiarlos a mano o usarlos como referencia al diseñar tu propio patch.",
      "tags": [
        "bass",
        "synthwave",
        "vital",
        "starter"
      ],
      "formats": [
        "Markdown",
        "JSON"
      ],
      "license": "CC0-1.0",
      "licenseNote": "Receta original dedicada al dominio público. Úsala, modifícala y compártela sin pedir permiso.",
      "version": "1.0.0",
      "updated": "2026-12-07",
      "author": "Filmix",
      "files": [
        {
          "label": "Receta completa",
          "path": "assets/vital-presets/neon-drift/README.md"
        },
        {
          "label": "Parámetros en JSON",
          "path": "assets/vital-presets/neon-drift/neon-drift.json"
        }
      ],
      "links": []
    },
    {
      "id": "vital-glass-choir",
      "title": "Glass Choir",
      "category": "vital",
      "summary": "Pad cristalino con voces difusas, filtro lento y macro de movimiento para ambient, score y texturas.",
      "description": "Un pad brillante construido con una onda espectral, una capa de ruido filtrado y modulación lenta. La receta explica cómo controlar el brillo con la macro 1 y cómo evitar que el pad se coma la mezcla. Ideal como capa superior en ambient, trailers suaves y música incidental.",
      "tags": [
        "pad",
        "ambient",
        "score",
        "vital"
      ],
      "formats": [
        "Markdown",
        "JSON"
      ],
      "license": "CC0-1.0",
      "licenseNote": "Receta original dedicada al dominio público. Sin atribución obligatoria.",
      "version": "1.0.0",
      "updated": "2026-12-06",
      "author": "Filmix",
      "files": [
        {
          "label": "Receta completa",
          "path": "assets/vital-presets/glass-choir/README.md"
        },
        {
          "label": "Parámetros en JSON",
          "path": "assets/vital-presets/glass-choir/glass-choir.json"
        }
      ],
      "links": []
    },
    {
      "id": "affinity-paper-ink",
      "title": "Paper & Ink",
      "category": "affinity",
      "summary": "Paleta editorial de seis tonos cálidos y dos tintas de contraste para revistas, portadas y branding impreso.",
      "description": "Paleta pensada para proyectos editoriales en Affinity Publisher y Photo. Incluye variables CSS, un JSON con nombres y valores HEX, y una guía breve de combinaciones para fondo, texto, acento y líneas. Los tonos están elegidos para funcionar en impresión y en pantalla.",
      "tags": [
        "palette",
        "editorial",
        "print",
        "branding"
      ],
      "formats": [
        "CSS",
        "JSON",
        "Markdown"
      ],
      "license": "CC0-1.0",
      "licenseNote": "Paleta original dedicada al dominio público. Puedes usarla en proyectos comerciales sin atribución.",
      "version": "1.1.0",
      "updated": "2026-12-05",
      "author": "Filmix",
      "files": [
        {
          "label": "Guía de uso",
          "path": "assets/affinity/paper-ink/README.md"
        },
        {
          "label": "Variables CSS",
          "path": "assets/affinity/paper-ink/paper-ink.css"
        },
        {
          "label": "Paleta JSON",
          "path": "assets/affinity/paper-ink/paper-ink.json"
        }
      ],
      "links": []
    },
    {
      "id": "affinity-zine-grid",
      "title": "Zine Grid",
      "category": "affinity",
      "summary": "Sistema de retícula y checklist de impresión para montar un fanzine de 16 páginas sin pelearte con los márgenes.",
      "description": "Plantilla de trabajo para un fanzine grapado de 16 páginas en A5. Explica la retícula, los márgenes de seguridad, el orden de imposición y una checklist previa a enviar a imprenta. Está escrita para usarse junto a Affinity Publisher, pero sirve para cualquier herramienta de maquetación.",
      "tags": [
        "layout",
        "zine",
        "print",
        "publisher"
      ],
      "formats": [
        "Markdown"
      ],
      "license": "CC0-1.0",
      "licenseNote": "Guía original dedicada al dominio público. Adáptala a tu formato.",
      "version": "1.0.0",
      "updated": "2026-12-04",
      "author": "Filmix",
      "files": [
        {
          "label": "Sistema de retícula",
          "path": "assets/affinity/zine-grid/README.md"
        },
        {
          "label": "Retícula y medidas",
          "path": "assets/affinity/zine-grid/zine-grid.md"
        },
        {
          "label": "Checklist de impresión",
          "path": "assets/affinity/zine-grid/print-checklist.md"
        }
      ],
      "links": []
    },
    {
      "id": "resolve-teal-orange",
      "title": "Teal / Orange 17",
      "category": "davinci-resolve",
      "summary": "LUT 3D de 17 puntos con split-tone suave: sombras frías, luces cálidas y contraste contenido.",
      "description": "LUT pensada para footage log y para planos con piel. El split-tone es deliberadamente sutil para que puedas ajustar después en Color. Funciona bien como capa base en DaVinci Resolve, con la intensidad del nodo al 50–70 %. Incluye el archivo .cube listo para importar.",
      "tags": [
        "lut",
        "teal-orange",
        "color",
        "commercial"
      ],
      "formats": [
        "Cube LUT"
      ],
      "license": "CC0-1.0",
      "licenseNote": "LUT original dedicada al dominio público. Uso comercial permitido. Si necesitas garantías contractuales o redistribución en un producto, solicita una licencia.",
      "version": "1.0.0",
      "updated": "2026-12-03",
      "author": "Filmix",
      "files": [
        {
          "label": "Instrucciones",
          "path": "assets/davinci-resolve/teal-orange/README.md"
        },
        {
          "label": "LUT 3D (.cube)",
          "path": "assets/davinci-resolve/teal-orange/teal-orange-17.cube"
        }
      ],
      "links": []
    },
    {
      "id": "resolve-soft-film",
      "title": "Soft Film Contrast",
      "category": "davinci-resolve",
      "summary": "Curva de contraste con roll-off suave en luces y sombras ligeramente lavadas para una base fílmica.",
      "description": "LUT de contraste pensada para planos digitales limpios que necesitan una base menos clínica. Añade una curva en S suave, baja un poco la saturación en sombras y deja las luces con un roll-off progresivo. Úsala como primer nodo y corrige exposición antes de aplicarla.",
      "tags": [
        "lut",
        "film",
        "contrast",
        "grade"
      ],
      "formats": [
        "Cube LUT"
      ],
      "license": "CC0-1.0",
      "licenseNote": "LUT original dedicada al dominio público. Uso comercial permitido. Licencia a medida disponible para integración en productos.",
      "version": "1.0.0",
      "updated": "2026-12-02",
      "author": "Filmix",
      "files": [
        {
          "label": "Instrucciones",
          "path": "assets/davinci-resolve/soft-film/README.md"
        },
        {
          "label": "LUT 3D (.cube)",
          "path": "assets/davinci-resolve/soft-film/soft-film-contrast.cube"
        }
      ],
      "links": []
    },
    {
      "id": "web-filmix-ui",
      "title": "Filmix UI Kit",
      "category": "web-components",
      "summary": "Tokens CSS y dos web components sin dependencias: badge y card. La marquesina ASCII vive como componente independiente.",
      "description": "Kit mínimo para interfaces con estética de terminal. Incluye variables de color, tipografía y espaciado, más los componentes <fx-badge> y <fx-card> definidos con Custom Elements. No necesita build ni framework. El demo muestra el tema claro y oscuro, y cómo cambiar tokens. Para la marquesina, usa el asset ASCII Marquee.",
      "tags": [
        "css",
        "web-components",
        "tokens",
        "starter"
      ],
      "formats": [
        "CSS",
        "JavaScript",
        "HTML"
      ],
      "license": "MIT",
      "licenseNote": "Código bajo MIT: puedes usarlo, modificarlo y redistribuirlo conservando el aviso de licencia. Para uso en un producto que requiera indemnización o soporte, solicita una licencia a medida.",
      "version": "1.0.0",
      "updated": "2026-12-06",
      "author": "Filmix",
      "files": [
        {
          "label": "Documentación",
          "path": "assets/web-components/filmix-ui/README.md"
        },
        {
          "label": "Tokens y estilos",
          "path": "assets/web-components/filmix-ui/filmix-ui.css"
        },
        {
          "label": "Web components",
          "path": "assets/web-components/filmix-ui/filmix-ui.js"
        },
        {
          "label": "Demo",
          "path": "assets/web-components/filmix-ui/demo.html"
        }
      ],
      "links": []
    },
    {
      "id": "web-ascii-marquee",
      "title": "ASCII Marquee",
      "category": "web-components",
      "summary": "Marquesina accesible de una sola línea con control de velocidad, pausa y respeto por reduced motion.",
      "description": "Componente independiente para mostrar una tira de texto ASCII o etiquetas en movimiento. Usa <fx-ascii-marquee speed=\"28\"> y pasa los elementos como hijos. Se pausa al pasar el ratón, se detiene con prefers-reduced-motion y expone una API mínima para pausar o reanudar desde JavaScript.",
      "tags": [
        "ascii",
        "marquee",
        "accessibility",
        "web-components"
      ],
      "formats": [
        "JavaScript",
        "HTML"
      ],
      "license": "MIT",
      "licenseNote": "Código bajo MIT. Conserva el aviso de licencia al redistribuirlo.",
      "version": "1.0.0",
      "updated": "2026-12-05",
      "author": "Filmix",
      "files": [
        {
          "label": "Documentación",
          "path": "assets/web-components/ascii-marquee/README.md"
        },
        {
          "label": "Componente",
          "path": "assets/web-components/ascii-marquee/ascii-marquee.js"
        },
        {
          "label": "Demo",
          "path": "assets/web-components/ascii-marquee/demo.html"
        }
      ],
      "links": []
    }
  ]
};
