/* FLMX — segunda pasada: código, extensiones, apps abiertas y paletas.
   Añade categorías nuevas y recursos con licencia verificable. */

import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../src/data/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(FILE, "utf8"));
const today = "2026-12-08";

/* — Categorías nuevas — */
const categories = [
  {
    id: "code", name: "Código y frameworks", dir: "assets/code", prefix: "code", glyph: "{}",
    tagline: "Frameworks, librerías y herramientas para construir interfaces y productos.",
  },
  {
    id: "extensions", name: "Extensiones y plugins", dir: "assets/extensions", prefix: "ext", glyph: "+",
    tagline: "Ampliaciones para VS Code, JetBrains y apps creativas.",
  },
];

for (const category of categories) {
  if (!catalog.categories.some((c) => c.id === category.id)) {
    const index = catalog.categories.findIndex((c) => c.id === "design");
    catalog.categories.splice(index + 1, 0, category);
  }
}

const design = catalog.categories.find((c) => c.id === "design");
if (design) design.tagline = "Iconos, ilustraciones, sistemas visuales y plantillas.";
const tools = catalog.categories.find((c) => c.id === "tools");
if (tools) tools.tagline = "Apps, plugins y utilidades abiertas para el flujo creativo.";
const color = catalog.categories.find((c) => c.id === "color");
if (color) color.tagline = "LUTs, paletas y herramientas de grading.";

/* — Mover frameworks de design a code — */
const codeIds = new Set([
  "design-bootstrap", "design-tailwind-css", "design-bulma", "design-pico-css",
  "design-htmx", "design-alpinejs", "design-swiper", "design-threejs",
]);
for (const asset of catalog.assets) {
  if (codeIds.has(asset.id)) asset.category = "code";
}

/* — Utilidades — */
const palettes = [
  ["#0b0b0c", "#f4f1e9", "#c8ff3d"],
  ["#04131a", "#e9fbff", "#22d3ee"],
  ["#0f0817", "#f3ecff", "#a78bfa"],
  ["#150e04", "#fff6e5", "#fbbf24"],
  ["#06120c", "#eafff2", "#34d399"],
  ["#12070d", "#ffeef5", "#ff4d8d"],
];
let seed = catalog.assets.length;
const preview = (kind = "code") => ({ kind, palette: palettes[(seed++) % palettes.length] });

function note(license) {
  const notes = {
    "MIT": "MIT: uso, modificación y redistribución permitidos conservando el aviso de copyright y la licencia.",
    "Apache-2.0": "Apache 2.0: uso comercial y modificación permitidos, conservando avisos de licencia y patentes.",
    "LGPL-2.1": "LGPL 2.1 (copyleft débil): puedes enlazar y usar la librería en proyectos abiertos o privados, pero las modificaciones a la propia librería deben compartirse bajo la misma licencia.",
    "LGPL-3.0": "LGPL 3.0 (copyleft débil): uso en proyectos abiertos o privados, compartiendo las modificaciones de la librería.",
    "MPL-2.0": "MPL 2.0 (copyleft por archivo): puedes usar y combinar el software; los archivos modificados deben publicarse bajo MPL.",
    "GPL-2.0": "GPL 2.0 o posterior (copyleft): puedes usar, estudiar, modificar y redistribuir el software bajo la misma licencia.",
    "GPL-3.0": "GPL 3.0 (copyleft): puedes usar, estudiar, modificar y redistribuir el software bajo la misma licencia.",
    "BSD-3-Clause": "BSD 3-Clause: uso, modificación y redistribución permitidos conservando el aviso de copyright y la licencia.",
    "CC0-1.0": "CC0 1.0: dominio público voluntario. Puedes usar, adaptar y redistribuir sin pedir permiso.",
    "CUSTOM": "Licencia propia del autor. Revisa el enlace de la ficha antes de reutilizar; puede tener condiciones de atribución o límites de redistribución.",
  };
  return notes[license] || "Consulta la ficha del recurso y la licencia original antes de reutilizarlo.";
}

/* — Nuevos recursos — */
const additions = [
  /* Código */
  {
    id: "code-prettier", title: "Prettier", category: "code", origin: "external",
    summary: "Formateador de código con opiniones claras para JS, TS, CSS, Markdown, JSON y más.",
    description: "Prettier elimina discusiones de estilo al formatear el código de forma consistente. Se integra con editores, hooks de git y CI, y entiende lenguajes de plantilla, estilos y datos. Es una pieza básica para equipos que quieren diffs legibles.",
    tags: ["formato", "calidad", "javascript", "equipo"], formats: ["npm", "CLI", "VS Code"],
    license: "MIT", author: "Prettier team",
    source: { site: "Prettier", url: "https://prettier.io/", editor: "Prettier team", thanks: "Gracias al equipo de Prettier por hacer que el estilo deje de ser una discusión." },
  },
  {
    id: "code-eslint", title: "ESLint", category: "code", origin: "external",
    summary: "Linter configurable para encontrar errores y mantener convenciones en JavaScript y TypeScript.",
    description: "ESLint analiza el código y señala errores, imports muertos, malas prácticas y reglas de estilo personalizadas. Su sistema de plugins cubre React, Vue, Astro, accesibilidad y testing. Es el estándar de calidad en el ecosistema JS.",
    tags: ["linter", "calidad", "javascript", "typescript"], formats: ["npm", "CLI", "VS Code"],
    license: "MIT", author: "ESLint team",
    source: { site: "ESLint", url: "https://eslint.org/", editor: "ESLint team", thanks: "Gracias al equipo de ESLint por mantener un ecosistema de reglas abierto." },
  },
  {
    id: "code-vite", title: "Vite", category: "code", origin: "external",
    summary: "Servidor de desarrollo instantáneo y empaquetador para proyectos web modernos.",
    description: "Vite aprovecha los módulos nativos del navegador en desarrollo y Rollup en producción. Su configuración es pequeña, el hot reload es inmediato y su ecosistema de plugins cubre frameworks, CSS y assets. Es la base de Astro, SvelteKit, Nuxt y muchos más.",
    tags: ["build", "dev-server", "frontend", "rendimiento"], formats: ["npm", "CLI"],
    license: "MIT", author: "Vite team · Evan You",
    source: { site: "Vite", url: "https://vite.dev/", editor: "Vite team", thanks: "Gracias a Evan You y al equipo de Vite por acelerar el desarrollo frontend." },
  },
  {
    id: "code-astro", title: "Astro", category: "code", origin: "external",
    summary: "Framework para sitios centrados en contenido: HTML estático por defecto e islas interactivas.",
    description: "Astro renderiza páginas en el servidor o en build y envía solo el JavaScript necesario. Sus islas permiten mezclar componentes de React, Vue, Svelte o vanilla sin hidratar toda la página. Es una elección sólida para blogs, documentación y catálogos.",
    tags: ["framework", "ssg", "contenido", "islas"], formats: ["npm", "CLI"],
    license: "MIT", author: "Astro team · The Astro Technology Company",
    source: { site: "Astro", url: "https://astro.build/", editor: "Astro team", thanks: "Gracias al equipo de Astro por demostrar que se puede enviar menos JavaScript." },
  },
  {
    id: "code-excalidraw", title: "Excalidraw", category: "code", origin: "external",
    summary: "Pizarra colaborativa de estilo dibujado a mano, con exportación a SVG y PNG.",
    description: "Excalidraw es perfecta para wireframes, diagramas y explicaciones rápidas. Su estética de trazo imperfecto baja la presión del diseño y mantiene el foco en la idea. Se puede usar en la web, autoalojar o integrar como componente.",
    tags: ["diagramas", "wireframes", "colaboracion", "svg"], formats: ["Web", "npm", "SVG"],
    license: "MIT", author: "Excalidraw team",
    source: { site: "Excalidraw", url: "https://excalidraw.com/", editor: "Excalidraw team", thanks: "Gracias al equipo de Excalidraw por una herramienta que hace divertido explicar ideas." },
  },
  {
    id: "code-mermaid", title: "Mermaid", category: "code", origin: "external",
    summary: "Diagramas y gráficos generados desde texto, integrables en Markdown y documentación.",
    description: "Mermaid convierte sintaxis tipo Markdown en diagramas de flujo, secuencia, Gantt, clases y estados. Se renderiza en GitHub, GitLab, Obsidian y muchas wikis. Es ideal para documentación versionada y diagramas que no se desactualizan.",
    tags: ["diagramas", "markdown", "documentacion", "texto"], formats: ["JS", "CLI", "Markdown"],
    license: "MIT", author: "Mermaid team",
    source: { site: "Mermaid", url: "https://mermaid.js.org/", editor: "Mermaid team", thanks: "Gracias al equipo de Mermaid por hacer que los diagramas vivan en el repositorio." },
  },
  {
    id: "code-p5js", title: "p5.js", category: "code", origin: "external",
    summary: "Biblioteca de creative coding para dibujar, animar y experimentar en el navegador.",
    description: "p5.js traduce el lenguaje de Processing a JavaScript con una API accesible para artistas, docentes y diseñadores. Permite trabajar con canvas, sonido, cámara y datos. Su comunidad publica sketches, libros y ejemplos abiertos.",
    tags: ["creative-coding", "canvas", "arte", "educacion"], formats: ["JS", "npm", "Web"],
    license: "LGPL-2.1", author: "p5.js community · Processing Foundation",
    source: { site: "p5.js", url: "https://p5js.org/", editor: "Processing Foundation", thanks: "Gracias a la Processing Foundation por acercar la programación creativa a todo el mundo." },
  },
  {
    id: "code-storybook", title: "Storybook", category: "code", origin: "external",
    summary: "Taller de componentes aislado para documentar estados, probar variantes y revisar UI.",
    description: "Storybook permite construir y revisar componentes fuera de la app, con controles para cambiar props y estados. Se integra con React, Vue, Svelte, Angular y web components, y sirve como documentación viva del sistema de diseño.",
    tags: ["componentes", "documentacion", "ui", "testing"], formats: ["npm", "Web"],
    license: "MIT", author: "Storybook team",
    source: { site: "Storybook", url: "https://storybook.js.org/", editor: "Storybook team", thanks: "Gracias al equipo de Storybook por profesionalizar la revisión de interfaces." },
  },
  {
    id: "code-videojs", title: "Video.js", category: "code", origin: "external",
    summary: "Reproductor de vídeo HTML5 extensible, con subtítulos, skins y soporte de streaming.",
    description: "Video.js envuelve el elemento video con una API consistente, controles accesibles y plugins para HLS, DASH, calidad y analítica. Funciona en todos los navegadores modernos y se puede estilizar con CSS. Es una base sólida para plataformas de vídeo.",
    tags: ["video", "reproductor", "html5", "streaming"], formats: ["JS", "CSS", "npm"],
    license: "Apache-2.0", author: "Video.js contributors",
    source: { site: "Video.js", url: "https://videojs.com/", editor: "Video.js contributors", thanks: "Gracias a la comunidad de Video.js por un reproductor abierto y mantenido." },
  },
  {
    id: "code-tonejs", title: "Tone.js", category: "code", origin: "external",
    summary: "Framework de audio web para síntesis, secuenciación y efectos en el navegador.",
    description: "Tone.js construye sobre Web Audio una API musical: osciladores, samplers, transporte, efectos y síntesis. Es ideal para instrumentos interactivos, instalaciones y visualizadores. Incluye ejemplos y documentación para aprender haciendo.",
    tags: ["audio", "web-audio", "sintesis", "musica"], formats: ["JS", "npm"],
    license: "MIT", author: "Tone.js contributors",
    source: { site: "Tone.js", url: "https://tonejs.github.io/", editor: "Tone.js contributors", thanks: "Gracias a la comunidad de Tone.js por acercar la música generativa al navegador." },
  },
  {
    id: "code-playwright", title: "Playwright", category: "code", origin: "external",
    summary: "Automatización de navegadores para tests end-to-end, capturas y scraping responsable.",
    description: "Playwright controla Chromium, Firefox y WebKit con una API única. Permite probar flujos reales, generar capturas, medir accesibilidad y ejecutar en CI. Es una herramienta clave para equipos que publican interfaces con frecuencia.",
    tags: ["testing", "navegador", "e2e", "automatizacion"], formats: ["npm", "CLI"],
    license: "Apache-2.0", author: "Microsoft",
    source: { site: "Playwright", url: "https://playwright.dev/", editor: "Microsoft", thanks: "Gracias al equipo de Playwright por hacer los tests de navegador menos frágiles." },
  },
  {
    id: "code-radix-ui", title: "Radix UI", category: "code", origin: "external",
    summary: "Primitivas accesibles sin estilos para construir menús, diálogos, tabs y formularios.",
    description: "Radix ofrece componentes sin opinión visual pero con comportamiento accesible resuelto: foco, teclado, ARIA y portales. Es la base de shadcn/ui y de muchos sistemas de diseño. Se puede usar con React o con las primitivas de otros frameworks.",
    tags: ["componentes", "accesibilidad", "react", "headless"], formats: ["npm", "React"],
    license: "MIT", author: "WorkOS · Radix UI team",
    source: { site: "Radix UI", url: "https://www.radix-ui.com/", editor: "Radix UI team", thanks: "Gracias al equipo de Radix por resolver la accesibilidad de los componentes difíciles." },
  },
  {
    id: "code-material-ui", title: "Material UI", category: "code", origin: "external",
    summary: "Sistema de componentes React con Material Design, theming y utilidades de estilo.",
    description: "MUI implementa Material Design con una API madura de componentes, tokens y temas. Es una opción productiva para paneles y apps internas, y su ecosistema incluye datagrid, fechas y gráficos. La versión Community es MIT.",
    tags: ["react", "componentes", "material", "sistema"], formats: ["npm", "React"],
    license: "MIT", author: "MUI team",
    source: { site: "Material UI", url: "https://mui.com/", editor: "MUI team", thanks: "Gracias al equipo de MUI por mantener una base de componentes enorme y documentada." },
  },
  {
    id: "code-chakra-ui", title: "Chakra UI", category: "code", origin: "external",
    summary: "Componentes React accesibles con props de estilo, temas y modo oscuro integrado.",
    description: "Chakra prioriza la velocidad de composición: estilos por props, variantes y tokens consistentes. Incluye componentes accesibles y una API de formularios muy directa. Es útil para productos que necesitan una identidad propia sin construir todo desde cero.",
    tags: ["react", "componentes", "accesibilidad", "tema"], formats: ["npm", "React"],
    license: "MIT", author: "Chakra UI team · Segun Adebayo",
    source: { site: "Chakra UI", url: "https://chakra-ui.com/", editor: "Chakra UI team", thanks: "Gracias a Segun Adebayo y al equipo de Chakra por una API cómoda y accesible." },
  },
  {
    id: "code-daisyui", title: "DaisyUI", category: "code", origin: "external",
    summary: "Componentes y temas para Tailwind con clases semánticas y modo oscuro listo.",
    description: "DaisyUI añade componentes como botones, modales, tabs y tablas sobre Tailwind, usando clases legibles y temas predefinidos. Reduce el ruido de utilidades en el marcado y acelera prototipos. Su licencia MIT permite personalizarlo.",
    tags: ["tailwind", "componentes", "temas", "css"], formats: ["CSS", "npm"],
    license: "MIT", author: "Pouya Saadeghi",
    source: { site: "DaisyUI", url: "https://daisyui.com/", editor: "Pouya Saadeghi", thanks: "Gracias a Pouya Saadeghi por una capa de componentes práctica sobre Tailwind." },
  },

  /* Extensiones */
  {
    id: "ext-prettier-vscode", title: "Prettier · VS Code", category: "extensions", origin: "external",
    summary: "Extensión oficial que formatea al guardar con la configuración de Prettier del proyecto.",
    description: "Integra Prettier en VS Code para formatear archivos al guardar o con un atajo. Respeta la configuración del repo y funciona con la mayoría de lenguajes. Es la extensión que evita formateos manuales y ruido en los diffs.",
    tags: ["vscode", "formato", "prettier", "productividad"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Prettier team",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode", editor: "Prettier team", thanks: "Gracias al equipo de Prettier por mantener la extensión oficial." },
  },
  {
    id: "ext-eslint-vscode", title: "ESLint · VS Code", category: "extensions", origin: "external",
    summary: "Extensión oficial de ESLint con diagnósticos en el editor y arreglos rápidos.",
    description: "Muestra los errores y avisos de ESLint directamente en VS Code, con acceso a la regla y a fixes automáticos. Soporta flat config y proyectos monorepo. Es la pareja natural de Prettier si separas formato y calidad.",
    tags: ["vscode", "linter", "eslint", "calidad"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Microsoft",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint", editor: "Microsoft", thanks: "Gracias a Microsoft por mantener la extensión oficial de ESLint." },
  },
  {
    id: "ext-error-lens", title: "Error Lens", category: "extensions", origin: "external",
    summary: "Muestra el mensaje de error junto a la línea que lo provoca, sin abrir el panel.",
    description: "Error Lens pinta el diagnóstico en la misma línea del código, con severidad y mensaje. Reduce el viaje visual al panel de problemas y acelera la corrección. Funciona con cualquier lenguaje que publique diagnósticos en VS Code.",
    tags: ["vscode", "errores", "diagnostico", "productividad"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Alexander Plopu",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=usernamehw.errorlens", editor: "Alexander Plopu", thanks: "Gracias a Alexander Plopu por una extensión pequeña que cambia la forma de depurar." },
  },
  {
    id: "ext-tailwind-intellisense", title: "Tailwind CSS IntelliSense", category: "extensions", origin: "external",
    summary: "Autocompletado, linting y previsualización de clases de Tailwind en el editor.",
    description: "La extensión oficial de Tailwind añade autocompletado de clases, información de CSS generado, linting de conflictos y soporte para variantes. Reconoce la configuración del proyecto y los archivos de plantilla. Es casi obligatoria si trabajas con utilidades.",
    tags: ["vscode", "tailwind", "autocompletado", "css"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Tailwind Labs",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss", editor: "Tailwind Labs", thanks: "Gracias a Tailwind Labs por una extensión que hace legible el sistema de utilidades." },
  },
  {
    id: "ext-ruff", title: "Ruff · VS Code", category: "extensions", origin: "external",
    summary: "Linter y formateador de Python extremadamente rápido, integrado en VS Code.",
    description: "Ruff reemplaza varias herramientas de Python con un solo binario en Rust. La extensión ofrece diagnósticos, orden de imports y formato al guardar. Es una forma sencilla de unificar calidad en proyectos Python sin perder velocidad.",
    tags: ["vscode", "python", "linter", "formato"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Astral",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=charliermarsh.ruff", editor: "Astral", thanks: "Gracias a Astral por demostrar que las herramientas de Python también pueden ser rápidas." },
  },
  {
    id: "ext-live-server", title: "Live Server", category: "extensions", origin: "external",
    summary: "Servidor local con recarga automática para HTML, CSS y JavaScript sin configuración.",
    description: "Live Server levanta un servidor estático y recarga el navegador al guardar. Es útil para maquetas, demos y proyectos sin bundler. Para apps con build conviene usar el servidor del propio framework, pero para HTML plano sigue siendo inmediato.",
    tags: ["vscode", "servidor", "html", "recarga"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Ritwick Dey",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer", editor: "Ritwick Dey", thanks: "Gracias a Ritwick Dey por la extensión que usó casi todo el que empezó con HTML." },
  },
  {
    id: "ext-material-icon-theme", title: "Material Icon Theme", category: "extensions", origin: "external",
    summary: "Iconos de archivos y carpetas para VS Code, con cobertura de lenguajes y frameworks.",
    description: "Material Icon Theme asigna iconos reconocibles a archivos, carpetas y configuraciones. Mejora la orientación en proyectos grandes sin cambiar el comportamiento del editor. Se puede personalizar y combinar con cualquier tema de color.",
    tags: ["vscode", "iconos", "tema", "archivos"], formats: ["VSIX", "Marketplace"],
    license: "MIT", author: "Material Extensions",
    source: { site: "Visual Studio Marketplace", url: "https://marketplace.visualstudio.com/items?itemName=PKief.material-icon-theme", editor: "Material Extensions", thanks: "Gracias a Material Extensions por mantener el set de iconos más instalado de VS Code." },
  },
  {
    id: "ext-continue", title: "Continue", category: "extensions", origin: "external",
    summary: "Asistente de código abierto para VS Code y JetBrains con modelos locales o remotos.",
    description: "Continue permite conectar modelos de lenguaje al editor, con chat, autocompletado y edición guiada. Al ser abierto, se puede usar con Ollama, servidores propios o APIs externas. Es una alternativa auditable a los asistentes cerrados.",
    tags: ["vscode", "jetbrains", "ia", "codigo-abierto"], formats: ["VSIX", "JetBrains", "npm"],
    license: "Apache-2.0", author: "Continue",
    source: { site: "Continue", url: "https://continue.dev/", editor: "Continue", thanks: "Gracias al equipo de Continue por una capa de IA que puedes inspeccionar y autoalojar." },
  },
  {
    id: "ext-cline", title: "Cline", category: "extensions", origin: "external",
    summary: "Agente de programación abierto para VS Code que lee el repo y propone cambios.",
    description: "Cline combina un agente con herramientas de edición, terminal y navegador. Puede explicar código, ejecutar tareas y preparar cambios, siempre con confirmación del usuario. Su licencia Apache permite revisar y adaptar el comportamiento.",
    tags: ["vscode", "ia", "agente", "codigo-abierto"], formats: ["VSIX", "Marketplace"],
    license: "Apache-2.0", author: "Cline",
    source: { site: "Cline", url: "https://cline.bot/", editor: "Cline", thanks: "Gracias al equipo de Cline por mantener el agente abierto y con control humano." },
  },
  {
    id: "ext-ideavim", title: "IdeaVim", category: "extensions", origin: "external",
    summary: "Emulación de Vim para los IDEs de JetBrains, con keymaps y plugins de la comunidad.",
    description: "IdeaVim lleva los modos y comandos de Vim a IntelliJ IDEA, WebStorm, PyCharm y compañía. Soporta macros, registers, surround y una configuración compartida con Vim. Es la extensión que permite no elegir entre Vim y un IDE completo.",
    tags: ["jetbrains", "vim", "teclado", "productividad"], formats: ["JetBrains", "Marketplace"],
    license: "MIT", author: "JetBrains",
    source: { site: "JetBrains Marketplace", url: "https://plugins.jetbrains.com/plugin/164-ideavim", editor: "JetBrains", thanks: "Gracias a JetBrains por mantener IdeaVim dentro del ecosistema oficial." },
  },
  {
    id: "ext-key-promoter-x", title: "Key Promoter X", category: "extensions", origin: "external",
    summary: "Aprende atajos de teclado de JetBrains mientras trabajas, sin estudiar una lista.",
    description: "Key Promoter X detecta cuando usas el ratón para una acción que tiene atajo y te lo muestra. Con el tiempo, el editor se vuelve más rápido sin esfuerzo consciente. Es una extensión pequeña con un impacto grande en productividad.",
    tags: ["jetbrains", "atajos", "productividad", "aprendizaje"], formats: ["JetBrains", "Marketplace"],
    license: "BSD-3-Clause", author: "Patrick Scheibe",
    source: { site: "JetBrains Marketplace", url: "https://plugins.jetbrains.com/plugin/9792-key-promoter-x", editor: "Patrick Scheibe", thanks: "Gracias a Patrick Scheibe por enseñar atajos en el momento exacto." },
  },
  {
    id: "ext-acejump", title: "AceJump", category: "extensions", origin: "external",
    summary: "Salta a cualquier punto visible del editor con dos o tres pulsaciones.",
    description: "AceJump etiqueta el texto visible con letras y te permite saltar a una palabra, línea o carácter. Reduce el uso del ratón y los desplazamientos largos. Es una extensión clásica para quienes quieren navegar código a velocidad de teclado.",
    tags: ["jetbrains", "navegacion", "teclado", "productividad"], formats: ["JetBrains", "Marketplace"],
    license: "GPL-3.0", author: "AceJump contributors",
    source: { site: "JetBrains Marketplace", url: "https://plugins.jetbrains.com/plugin/7086-acejump", editor: "AceJump contributors", thanks: "Gracias a la comunidad de AceJump por una navegación que se siente como un juego." },
  },
  {
    id: "ext-sonarlint", title: "SonarLint", category: "extensions", origin: "external",
    summary: "Detección temprana de bugs y problemas de calidad en JetBrains y VS Code.",
    description: "SonarLint analiza el código mientras escribes y explica cada problema con una regla. Se conecta con SonarQube o SonarCloud para compartir configuración de equipo. Es útil para corregir deuda técnica antes de abrir el pull request.",
    tags: ["jetbrains", "vscode", "calidad", "seguridad"], formats: ["JetBrains", "VSIX"],
    license: "LGPL-3.0", author: "SonarSource",
    source: { site: "SonarLint", url: "https://www.sonarsource.com/products/sonarlint/", editor: "SonarSource", thanks: "Gracias a SonarSource por llevar el análisis estático al momento de escribir." },
  },

  /* Herramientas abiertas */
  {
    id: "tools-vscodium", title: "VSCodium", category: "tools", origin: "external",
    summary: "Build libre de VS Code, sin telemetría ni marketplace propietario por defecto.",
    description: "VSCodium empaqueta el código abierto de VS Code con una configuración distinta: sin telemetría de Microsoft y con acceso a Open VSX. Es una opción para quien quiere el editor que ya conoce con más control sobre lo que se ejecuta.",
    tags: ["editor", "codigo-abierto", "sin-telemetria", "ide"], formats: ["EXE", "DMG", "AppImage"],
    license: "MIT", author: "VSCodium contributors",
    source: { site: "VSCodium", url: "https://vscodium.com/", editor: "VSCodium contributors", thanks: "Gracias a la comunidad de VSCodium por ofrecer una distribución controlable del editor." },
  },
  {
    id: "tools-neovim", title: "Neovim", category: "tools", origin: "external",
    summary: "Editor de texto modal, extensible con Lua, pensado para trabajar desde la terminal.",
    description: "Neovim moderniza Vim con API asíncrona, LSP, Tree-sitter y configuración en Lua. Es la base de distribuciones como LazyVim y AstroNvim. Su modelo de edición recompensa la memoria muscular y funciona en cualquier servidor.",
    tags: ["editor", "terminal", "vim", "lua"], formats: ["EXE", "AppImage", "tar.gz"],
    license: "Apache-2.0", author: "Neovim contributors",
    source: { site: "Neovim", url: "https://neovim.io/", editor: "Neovim contributors", thanks: "Gracias a la comunidad de Neovim por mantener vivo y moderno el editor modal." },
  },
  {
    id: "tools-penpot", title: "Penpot", category: "tools", origin: "external",
    summary: "Herramienta de diseño y prototipado open source que trabaja con estándares web.",
    description: "Penpot diseña interfaces en el navegador con componentes, tokens, prototipos y colaboración en tiempo real. Usa SVG y CSS como ciudadanos de primera, lo que facilita el traspaso a código. Se puede autoalojar y su licencia MPL protege las modificaciones.",
    tags: ["diseño", "prototipos", "open-source", "colaboracion"], formats: ["Web", "Docker", "SVG"],
    license: "MPL-2.0", author: "Kaleidos · Penpot",
    source: { site: "Penpot", url: "https://penpot.app/", editor: "Kaleidos", thanks: "Gracias a Kaleidos por demostrar que el diseño de producto también puede ser abierto." },
  },
  {
    id: "tools-audacity", title: "Audacity", category: "tools", origin: "external",
    summary: "Editor de audio multipista para grabación, limpieza, corte y exportación.",
    description: "Audacity graba, edita y procesa audio con una curva de aprendizaje baja. Permite limpiar voces, recortar samples, aplicar efectos y exportar a formatos habituales. Sigue siendo una puerta de entrada sólida al audio digital libre.",
    tags: ["audio", "edicion", "grabacion", "gpl"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-2.0", author: "Audacity team",
    source: { site: "Audacity", url: "https://www.audacityteam.org/", editor: "Audacity team", thanks: "Gracias al equipo de Audacity por décadas de edición de audio accesible." },
  },
  {
    id: "tools-kdenlive", title: "Kdenlive", category: "tools", origin: "external",
    summary: "Editor de vídeo no lineal libre con multipista, efectos y proxies.",
    description: "Kdenlive cubre montaje multipista, títulos, transiciones, corrección de color y exportación. Usa MLT y FFmpeg por debajo, así que entiende una enorme variedad de formatos. Es una alternativa completa para edición en Linux, Windows y macOS.",
    tags: ["video", "edicion", "multipista", "gpl"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-2.0", author: "KDE Community",
    source: { site: "Kdenlive", url: "https://kdenlive.org/", editor: "KDE Community", thanks: "Gracias a la comunidad de KDE por un editor de vídeo libre y ambicioso." },
  },
  {
    id: "tools-obs-studio", title: "OBS Studio", category: "tools", origin: "external",
    summary: "Captura, grabación y streaming en directo con escenas, fuentes y plugins.",
    description: "OBS es el estándar abierto para grabar pantalla y emitir en directo. Permite componer escenas, mezclar audio, usar cámara y automatizar con plugins. También sirve para grabar demos y tutoriales con calidad profesional.",
    tags: ["streaming", "grabacion", "pantalla", "gpl"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-2.0", author: "OBS Project",
    source: { site: "OBS Studio", url: "https://obsproject.com/", editor: "OBS Project", thanks: "Gracias al proyecto OBS por sostener la infraestructura del directo abierto." },
  },
  {
    id: "tools-fontforge", title: "FontForge", category: "tools", origin: "external",
    summary: "Editor de tipografías libre para dibujar, convertir y generar fuentes.",
    description: "FontForge permite abrir, editar y generar fuentes en formatos habituales, con herramientas de contorno, métricas y scripting. Es menos amable que un editor comercial, pero es una pieza fundamental del ecosistema tipográfico abierto.",
    tags: ["tipografia", "fuentes", "edicion", "gpl"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-3.0", author: "FontForge contributors",
    source: { site: "FontForge", url: "https://fontforge.org/", editor: "FontForge contributors", thanks: "Gracias a la comunidad de FontForge por mantener accesible la edición de fuentes." },
  },
  {
    id: "tools-procreate-handbook", title: "Procreate Handbook", category: "tools", origin: "external",
    summary: "Manual oficial de Procreate: gestos, pinceles, capas, animación y exportación.",
    description: "El manual de Procreate explica la app de principio a fin con capturas y ejemplos. Es la referencia para entender gestos, modos de fusión, pinceles y ajustes antes de instalar packs de terceros. El acceso es abierto, pero el contenido sigue siendo propiedad de Savage Interactive.",
    tags: ["procreate", "ipad", "manual", "aprendizaje"], formats: ["Web"],
    license: "CUSTOM", author: "Savage Interactive",
    source: { site: "Procreate Help", url: "https://help.procreate.com/", editor: "Savage Interactive", thanks: "Gracias a Savage Interactive por documentar la app con este nivel de detalle." },
  },

  /* Color y paletas */
  {
    id: "color-open-color", title: "Open Color", category: "color", origin: "external",
    summary: "Paleta de colores abierta y equilibrada para interfaces, con escala por tono.",
    description: "Open Color define una escala de grises y colores con pasos consistentes, pensada para UI. Se puede importar en Figma, Procreate, CSS o JavaScript. Su licencia MIT permite usarla sin atribución y adaptar los pasos.",
    tags: ["paleta", "color", "ui", "procreate"], formats: ["CSS", "SCSS", "HEX", "Procreate"],
    license: "MIT", author: "Heejin Lee",
    source: { site: "Open Color", url: "https://yeun.github.io/open-color/", editor: "Heejin Lee", thanks: "Gracias a Heejin Lee por una paleta que ordena el color sin quitarle carácter." },
  },
  {
    id: "color-catppuccin", title: "Catppuccin", category: "color", origin: "external",
    summary: "Paleta pastel para editores, terminales y apps, con cuatro variantes y muchos ports.",
    description: "Catppuccin nació como tema de editor y creció hasta cubrir terminales, navegadores, herramientas y apps de diseño. Sus cuatro variantes (Latte, Frappé, Macchiato, Mocha) mantienen contraste y armonía. La paleta se puede importar en Procreate o Figma.",
    tags: ["paleta", "tema", "pastel", "procreate"], formats: ["HEX", "CSS", "Procreate", "Ports"],
    license: "MIT", author: "Catppuccin community",
    source: { site: "Catppuccin", url: "https://catppuccin.com/", editor: "Catppuccin community", thanks: "Gracias a la comunidad de Catppuccin por un tema que se volvió lenguaje visual compartido." },
  },
  {
    id: "color-nord", title: "Nord", category: "color", origin: "external",
    summary: "Paleta ártica de tonos fríos y bajo contraste, popular en editores y terminales.",
    description: "Nord propone una paleta de azules, grises y acentos fríos con una sensación tranquila. Funciona bien en interfaces de datos y entornos de larga duración. Se distribuye con licencia MIT y tiene ports para casi cualquier herramienta.",
    tags: ["paleta", "tema", "frio", "procreate"], formats: ["HEX", "CSS", "Procreate"],
    license: "MIT", author: "Arctic Ice Studio",
    source: { site: "Nord", url: "https://www.nordtheme.com/", editor: "Arctic Ice Studio", thanks: "Gracias a Arctic Ice Studio por una paleta que hizo del frío un estilo." },
  },

  /* Diseño e ilustración */
  {
    id: "design-undraw", title: "unDraw", category: "design", origin: "external",
    summary: "Ilustraciones SVG personalizables por color para productos, onboarding y marketing.",
    description: "unDraw ofrece escenas vectoriales con un color de acento editable, pensadas para interfaces y presentaciones. Su licencia permite uso personal y comercial sin atribución, pero no revender las ilustraciones tal cual. Es una forma rápida de humanizar una pantalla vacía.",
    tags: ["ilustracion", "svg", "producto", "onboarding"], formats: ["SVG", "PNG"],
    license: "CUSTOM", author: "Katerina Limpitsouni",
    source: { site: "unDraw", url: "https://undraw.co/", editor: "Katerina Limpitsouni", thanks: "Gracias a Katerina Limpitsouni por una biblioteca que entendió el valor del color editable." },
  },
  {
    id: "design-dicebear", title: "DiceBear", category: "design", origin: "external",
    summary: "Avatares generativos por API o npm, con estilos ilustrados y parámetros reproducibles.",
    description: "DiceBear genera avatares deterministas a partir de una semilla, útil para usuarios de prueba, comunidades y prototipos. Ofrece muchos estilos y una API HTTP. El código es MIT, pero cada estilo puede tener su propia licencia; revisa la ficha del estilo elegido.",
    tags: ["avatares", "generativo", "api", "prototipos"], formats: ["SVG", "PNG", "API", "npm"],
    license: "MIT", author: "DiceBear",
    source: { site: "DiceBear", url: "https://www.dicebear.com/", editor: "DiceBear", thanks: "Gracias al equipo de DiceBear por avatares que no parecen todos el mismo placeholder." },
  },
  {
    id: "design-devices-css", title: "Devices.css", category: "design", origin: "external",
    summary: "Marcos CSS de móviles, tablets y portátiles para presentar capturas de producto.",
    description: "Devices.css dibuja dispositivos con CSS puro, sin imágenes externas. Sirve para maquetas de portada, páginas de producto y presentaciones. Es ligero, responsive y fácil de ajustar a una identidad propia.",
    tags: ["mockups", "css", "dispositivos", "presentacion"], formats: ["CSS", "HTML"],
    license: "MIT", author: "Devices.css contributors",
    source: { site: "Devices.css", url: "https://devicescss.xyz/", editor: "Devices.css contributors", thanks: "Gracias a la comunidad de Devices.css por maquetas que pesan kilobytes." },
  },
];

const existing = new Set(catalog.assets.map((a) => a.id));
let added = 0;
for (const extra of additions) {
  if (existing.has(extra.id)) continue;
  catalog.assets.push({
    version: "1.0.0",
    updated: today,
    licenseNote: note(extra.license),
    preview: preview(extra.category === "tools" ? "code" : extra.category === "color" ? "swatch" : "icons"),
    files: [],
    ...extra,
  });
  added += 1;
}

/* — Pósters reales vía Open Graph (best effort) — */
async function fetchPoster(url) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(12000),
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122 Safari/537.36",
        "Accept-Language": "es,en;q=0.8",
      },
    });
    if (!response.ok) return null;
    const html = await response.text();
    const match =
      html.match(/<meta[^>]+(?:property|name)=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']og:image["']/i);
    if (!match) return null;
    const value = match[1].replace(/&amp;/g, "&").trim();
    return /^https?:\/\//.test(value) ? value : null;
  } catch {
    return null;
  }
}

const targets = catalog.assets.filter((a) => !a.media?.poster && a.origin === "external");
const queue = targets.map((a) => a.source.url);
const results = new Map();

async function worker() {
  while (queue.length) {
    const url = queue.shift();
    if (!url || results.has(url)) continue;
    results.set(url, await fetchPoster(url));
  }
}

await Promise.all(Array.from({ length: 6 }, worker));

let posters = 0;
for (const asset of catalog.assets) {
  const poster = asset.source && results.get(asset.source.url);
  if (poster && !asset.media?.poster) {
    asset.media = { ...(asset.media || {}), poster };
    posters += 1;
  }
}

catalog.updated = today;
catalog.version = "2026.12.08";

await writeFile(FILE, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log(`Catálogo: ${catalog.assets.length} recursos · ${added} nuevos · ${posters} pósters.`);
