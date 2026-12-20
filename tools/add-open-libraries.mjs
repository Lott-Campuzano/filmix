#!/usr/bin/env node
/* FLMX — Bibliotecas y proyectos abiertos
   - Retira relleno de poco valor (paquetes npm genéricos, repos de IA sin recorrido
     y distribuciones de sistema operativo que no son recursos creativos).
   - Añade bibliotecas y proyectos de código abierto con licencia verificada
     (MIT, Apache-2.0, ISC, BSD, LGPL, GPL, MPL) y los publica con su ficha completa.
   - Mantiene el catálogo en exactamente 1000 recursos.

   Uso: node tools/add-open-libraries.mjs [--dry] */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG = path.join(ROOT, "src", "data", "catalog.json");
const TODAY = "2026-12-19";
const TARGET = 1000;

/* Relleno retirado: npm genéricos, repos de IA sin trayectoria y distros de sistema. */
const REMOVE_IDS = [
  // npm: paquetes genéricos, agentes y utilidades sin relación con recursos creativos abiertos
  "npm-cortico-world-zhaomuwen",
  "npm-factor-theme-ultra",
  "npm-blackbelt-technology-pi-dashboard-craft-apps",
  "npm-tapie-kr-inspire-react",
  "npm-clasp-to-core",
  "npm-sparkletree-core",
  "npm-assemblyline-agents-higgsfield",
  "npm-modelsalt-model-salt",
  "npm-jsonresume-theme-culinary-portfolio",
  "npm-margoengine-creative",
  "npm-turtlecode",
  "npm-dsh-jlc-art-pcb",
  "npm-pixcli",
  "npm-dsh-plugin-ramify",
  "npm-mcp-fal-ai-image",
  "npm-00bx-photoshop-mcp",
  "npm-rad-coder",
  "npm-versatly-openai-image-cli",
  "npm-uselamina-skill",
  "npm-adhd-agent",
  "npm-seed-publish",
  "npm-seed-breakpoints",
  "npm-seed-props",
  "npm-seed-border",
  "npm-contentinui",
  "npm-ghost-express-router",
  "npm-impeccable",
  "npm-gencurator-mcp",
  "npm-draw-on-canvas",
  "npm-cliui",
  // repos: envoltorios de IA, listas y experimentos sin mantenimiento claro
  "repo-evolink-ai-awesome-gpt-image-2-api-prompts",
  "repo-onuncapca1973-patchmind-free-api-for-blender",
  "repo-aqm857886159-nomi",
  "repo-samuraigpt-vibe-workflow",
  "repo-rookiestar28-minimaxh3-studio",
  "repo-techbeme-open-higgsfield",
  "repo-avabbbb-iris",
  "repo-dayaalamfarab1-open-higgsfield-ai-generator",
  "repo-whystrohm-shotkit",
  "repo-saihhold-zhao-polox-ai",
  "repo-echod886-dramacanva",
  "repo-clawnify-openstudio",
  "repo-nomie7-nano-banana-slides-prompter",
  "repo-mehranmarxian-openlayer",
  "repo-anil-matcha-awesome-vibecoded-saas",
  "repo-ebony-vinyl-eac-design-world",
  "repo-orderg-x-dsh-design-studio",
  "repo-fancyboi999-loomic",
  "repo-workingprototype-fuobe",
  "repo-cyberlesterr-paper-collage-video",
  "repo-ludwigkienle-ai-video-production-editor",
  "repo-scty-inc-agentcy-cli",
  "repo-mirror4869-material-workbench",
  "repo-dcc-mcp-dcc-mcp-core",
  "repo-anil-matcha-open-genjutsu",
  "repo-mohamedyoussouf-design-resources",
  // distribuciones de sistema operativo (no son recursos creativos)
  "tools-kde-plasma",
  "tools-gnome",
  "tools-mx-linux",
  "tools-ubuntu-studio",
  "tools-av-linux",
  "tools-fedora-design-suite",
];

const REMOVER = new Set(REMOVE_IDS);

const PALETTES = {
  rust: ["#1a1210", "#f6efe6", "#c4472c"],
  slate: ["#11161c", "#eef2f4", "#3c6e8f"],
  moss: ["#121712", "#eef1e6", "#5f7d4f"],
  ochre: ["#1b1710", "#f7f0de", "#b9852e"],
  plum: ["#17121a", "#f4eff5", "#7c5a86"],
  ink: ["#141413", "#f4f0e6", "#8a8578"],
};

function asset(entry) {
  const palette = PALETTES[entry.tone || "ink"];
  const base = {
    origin: "external",
    updated: TODAY,
    verified: TODAY,
    id: entry.id,
    title: entry.title,
    category: entry.category,
    author: entry.author,
    summary: entry.summary,
    description: entry.description,
    tags: entry.tags,
    formats: entry.formats,
    license: entry.license,
    platforms: entry.platforms,
    compatibility: entry.compatibility,
    cost: entry.cost || "none",
    account: entry.account || "none",
    source: {
      site: entry.site,
      url: entry.url,
      editor: entry.editor || entry.author,
      thanks: entry.thanks || `Gracias a ${entry.editor || entry.author} por publicar ${entry.title} con una licencia abierta.`,
    },
    preview: {
      kind: entry.kind || "code",
      label: entry.label || entry.title.slice(0, 2).toUpperCase(),
      palette,
    },
  };
  if (entry.repo) base.repo = entry.repo;
  if (entry.licenseNote) base.licenseNote = entry.licenseNote;
  if (entry.poster !== null) {
    base.media = {
      poster: entry.poster || (entry.repo ? `https://opengraph.githubassets.com/1/${entry.repo.replace("https://github.com/", "")}` : undefined),
    };
    if (!base.media.poster) delete base.media;
  }
  return base;
}

const LIB_PLATFORMS = ["Web", "Node.js"];

const ADDITIONS = [
  /* — Bibliotecas y motores — */
  asset({
    id: "design-babylonjs", title: "Babylon.js", category: "code", tone: "slate",
    author: "Microsoft y colaboradores", editor: "Babylon.js Team",
    site: "Babylon.js", url: "https://www.babylonjs.com/",
    repo: "https://github.com/BabylonJS/Babylon.js", license: "Apache-2.0",
    summary: "Motor 3D y de juegos para la web con WebGL, WebGPU, física y herramientas de editor.",
    description: "Babylon.js es un motor completo para experiencias 3D en el navegador: escenas, materiales PBR, animación esquelética, física y soporte de WebGPU. Incluye un inspector y un editor visual, y se usa tanto en videojuegos como en visualizadores industriales y proyectos interactivos.",
    tags: ["3d", "webgl", "webgpu", "motor", "juegos"], formats: ["JS", "npm", "TypeScript"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Node.js", "WebGPU"],
    thanks: "Gracias al equipo de Babylon.js y a su comunidad por mantener un motor 3D abierto y documentado.",
  }),
  asset({
    id: "design-pixijs", title: "PixiJS", category: "code", tone: "plum",
    author: "PixiJS Team", editor: "PixiJS Team",
    site: "PixiJS", url: "https://pixijs.com/",
    repo: "https://github.com/pixijs/pixijs", license: "MIT",
    summary: "Motor de renderizado 2D para web con WebGL y WebGPU, rápido y con API de escena.",
    description: "PixiJS dibuja gráficos 2D acelerados por GPU con una API de árbol de escena, sprites, texto, filtros y máscaras. Se usa para juegos, visualizaciones interactivas y contenido digital, y funciona con WebGL o WebGPU según el navegador.",
    tags: ["2d", "canvas", "webgl", "webgpu", "gráficos"], formats: ["JS", "npm", "TypeScript"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Node.js"],
  }),
  asset({
    id: "design-d3", title: "D3", category: "code", tone: "ochre",
    author: "Mike Bostock y colaboradores", editor: "Observable",
    site: "D3", url: "https://d3js.org/",
    repo: "https://github.com/d3/d3", license: "ISC",
    summary: "Biblioteca para visualización de datos: enlaza datos al DOM, SVG y Canvas.",
    description: "D3 (Data-Driven Documents) permite construir visualizaciones a medida combinando datos con SVG, Canvas y HTML. Ofrece escalas, ejes, formas, geografía, transiciones y utilidades de análisis; no impone un tipo de gráfico, sino que da las piezas para diseñarlo.",
    tags: ["datos", "visualización", "svg", "gráficos", "web"], formats: ["JS", "npm", "SVG"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "SVG", "Canvas"],
  }),
  asset({
    id: "design-konva", title: "Konva", category: "code", tone: "slate",
    author: "Anton Lavrenov y Eric Rowell", editor: "Konva",
    site: "Konva", url: "https://konvajs.org/",
    repo: "https://github.com/konvajs/konva", license: "MIT",
    summary: "Framework de Canvas 2D para escenas interactivas, editores de diseño y pizarras.",
    description: "Konva ofrece un árbol de nodos sobre Canvas 2D con arrastre, transformaciones, eventos, filtros y capas. Su API orientada a objetos facilita construir editores visuales, lienzos colaborativos, juegos 2D y diagramas interactivos.",
    tags: ["canvas", "2d", "interactivo", "editor", "web"], formats: ["JS", "npm"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "React", "Vue"],
  }),
  asset({
    id: "design-roughjs", title: "Rough.js", category: "code", tone: "ochre",
    author: "Preet Shihn", editor: "Rough.js",
    site: "Rough.js", url: "https://roughjs.com/",
    repo: "https://github.com/rough-stuff/rough", license: "MIT",
    summary: "Dibuja formas con aspecto de boceto a mano alzada en Canvas y SVG.",
    description: "Rough.js genera primitivas gráficas con trazo irregular, como si se dibujaran a lápiz o rotulador. Sirve para wireframes, diagramas, ilustraciones generativas y visualizaciones con un aire artesanal, tanto en Canvas como en SVG.",
    tags: ["dibujo", "svg", "canvas", "sketch", "generativo"], formats: ["JS", "npm", "SVG"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "SVG", "Canvas"],
  }),
  asset({
    id: "design-lottie-web", title: "Lottie Web", category: "code", tone: "plum",
    author: "Airbnb", editor: "Airbnb",
    site: "Lottie", url: "https://airbnb.io/lottie/",
    repo: "https://github.com/airbnb/lottie-web", license: "MIT",
    summary: "Reproduce animaciones Lottie exportadas de After Effects en web, Android e iOS.",
    description: "lottie-web interpreta animaciones vectoriales en formato JSON (Bodymovin) y las dibuja con SVG, Canvas o renderizador HTML. Permite llevar animaciones de After Effects a productos digitales sin vídeo ni secuencias de imágenes.",
    tags: ["animación", "vector", "motion", "svg", "after effects"], formats: ["JS", "npm", "JSON"],
    platforms: ["Web", "Android", "iOS"], compatibility: ["Navegador", "React", "Vue"],
  }),
  asset({
    id: "design-svgjs", title: "SVG.js", category: "code", tone: "slate",
    author: "Wout Fierens y colaboradores", editor: "SVG.js",
    site: "SVG.js", url: "https://svgjs.dev/",
    repo: "https://github.com/svgdotjs/svg.js", license: "MIT",
    summary: "Biblioteca ligera para crear y animar SVG con una API encadenable.",
    description: "SVG.js trabaja directamente sobre el DOM SVG: crea formas, aplica transformaciones, anima atributos y maneja eventos sin dependencias. Es útil para gráficos ligeros, animaciones vectoriales e interfaces que necesitan manipular SVG con comodidad.",
    tags: ["svg", "vector", "animación", "web"], formats: ["JS", "npm", "SVG"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "SVG"],
  }),
  asset({
    id: "code-sharp", title: "Sharp", category: "code", tone: "moss",
    author: "Lovell Fuller y colaboradores", editor: "Sharp",
    site: "Sharp", url: "https://sharp.pixelplumbing.com/",
    repo: "https://github.com/lovell/sharp", license: "Apache-2.0",
    summary: "Procesamiento de imágenes para Node.js basado en libvips: rápido y con muchos formatos.",
    description: "Sharp redimensiona, recorta, rota y convierte imágenes JPEG, PNG, WebP, AVIF, TIFF y SVG desde Node.js. Su backend en libvips lo hace adecuado para pipelines de imágenes en servidor, generación de miniaturas y optimización de medios.",
    tags: ["imágenes", "node", "optimización", "webp", "avif"], formats: ["npm", "JS"],
    platforms: ["Node.js", "Windows", "macOS", "Linux"], compatibility: ["Node.js", "CLI"],
  }),
  asset({
    id: "code-libvips", title: "libvips", category: "code", tone: "moss",
    author: "John Cupitt y colaboradores", editor: "libvips",
    site: "libvips", url: "https://www.libvips.org/",
    repo: "https://github.com/libvips/libvips", license: "LGPL-2.1",
    summary: "Biblioteca de procesamiento de imágenes rápida y de bajo consumo de memoria.",
    description: "libvips procesa imágenes de gran tamaño con un modelo de demanda por regiones, lo que reduce el uso de memoria frente a otros enfoques. Sirve como motor para servidores de imágenes, aplicaciones de escritorio y herramientas de conversión por lotes.",
    tags: ["imágenes", "c", "procesamiento", "servidor", "ciencia"], formats: ["C", "CLI", "Bindings"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["C", "Python", "Node.js", "CLI"],
  }),
  asset({
    id: "code-opencv", title: "OpenCV", category: "code", tone: "slate",
    author: "OpenCV Foundation", editor: "OpenCV",
    site: "OpenCV", url: "https://opencv.org/",
    repo: "https://github.com/opencv/opencv", license: "Apache-2.0",
    summary: "Biblioteca de visión por computador e imágenes para C++, Python y más lenguajes.",
    description: "OpenCV reúne algoritmos de procesamiento de imagen y vídeo, detección de rasgos, calibración de cámaras, aprendizaje automático y análisis 3D. Es una base habitual en investigación, robótica, arte interactivo y aplicaciones de visión en tiempo real.",
    tags: ["visión", "imágenes", "vídeo", "python", "c++"], formats: ["C++", "Python", "JS", "Java"],
    platforms: ["Windows", "macOS", "Linux", "Web"], compatibility: ["Python", "C++", "JavaScript", "Java"],
  }),
  asset({
    id: "color-colorjs", title: "Color.js", category: "color", tone: "slate",
    author: "Lea Verou y Chris Lilley", editor: "Color.js",
    site: "Color.js", url: "https://colorjs.io/",
    repo: "https://github.com/color-js/color.js", license: "MIT",
    summary: "Conversión y manipulación de color en JavaScript por editores de las especificaciones CSS Color.",
    description: "Color.js implementa espacios de color modernos (OKLCH, Lab, P3, Rec.2020, entre otros), gamut mapping, diferencias perceptuales e interpolación. Su API sigue de cerca los borradores de CSS Color, lo que facilita prototipar paletas accesibles.",
    tags: ["color", "css", "oklch", "espacios de color", "javascript"], formats: ["JS", "npm", "ESM"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Node.js", "Deno"],
  }),
  asset({
    id: "color-culori", title: "Culori", category: "color", tone: "ochre",
    author: "Dan Burzo", editor: "Culori",
    site: "Culori", url: "https://culorijs.org/",
    repo: "https://github.com/Evercoder/culori", license: "MIT",
    summary: "Biblioteca completa de color para JavaScript: parseo, conversión, diferencia y escalas.",
    description: "Culori trabaja con una amplia variedad de espacios de color y modos CSS, permite comparar colores con métricas perceptuales, generar escalas e interpolar paletas. Su API funcional y modular encaja bien en herramientas de diseño y visualización.",
    tags: ["color", "paletas", "javascript", "perceptual", "css"], formats: ["JS", "npm", "ESM"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Node.js", "Deno"],
  }),
  asset({
    id: "code-wavesurfer", title: "WaveSurfer.js", category: "code", tone: "rust",
    author: "Katspaugh y colaboradores", editor: "WaveSurfer",
    site: "WaveSurfer.js", url: "https://wavesurfer.xyz/",
    repo: "https://github.com/katspaugh/wavesurfer.js", license: "BSD-3-Clause",
    summary: "Reproductor de audio con forma de onda interactiva para la web.",
    description: "WaveSurfer.js dibuja la onda de un audio sobre Canvas o SVG y añade reproducción, selección de regiones, marcadores y plugins de espectrograma o línea de tiempo. Se usa en editores de audio web, podcasts y herramientas de revisión.",
    tags: ["audio", "ondas", "reproductor", "canvas", "web"], formats: ["JS", "npm", "TypeScript"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Audio HTML5", "Web Audio"],
  }),
  asset({
    id: "design-matterjs", title: "Matter.js", category: "code", tone: "moss",
    author: "Liam Brummitt", editor: "Matter.js",
    site: "Matter.js", url: "https://brm.io/matter-js/",
    repo: "https://github.com/liabru/matter-js", license: "MIT",
    summary: "Motor de física 2D para la web: cuerpos rígidos, restricciones y colisiones.",
    description: "Matter.js simula cuerpos rígidos, compuestos, restricciones y colisiones en 2D. Se integra en Canvas o renderizadores propios y sirve para prototipos de juegos, instalaciones interactivas, animaciones físicas y visualizaciones.",
    tags: ["física", "2d", "juegos", "simulación", "web"], formats: ["JS", "npm"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Canvas", "Node.js"],
  }),
  asset({
    id: "design-fabricjs", title: "Fabric.js", category: "code", tone: "plum",
    author: "Fabric.js Team", editor: "Fabric.js",
    site: "Fabric.js", url: "https://www.fabricjs.com/",
    repo: "https://github.com/fabricjs/fabric.js", license: "MIT",
    summary: "Biblioteca de Canvas y SVG para editores gráficos interactivos en el navegador.",
    description: "Fabric.js añade a Canvas un modelo de objetos con selección, transformación, filtros y serialización, además de convertir entre SVG y Canvas. Es una base habitual para editores de imágenes, herramientas de anotación y diseñadores visuales en web.",
    tags: ["canvas", "svg", "editor", "gráficos", "web"], formats: ["JS", "npm", "TypeScript"],
    platforms: LIB_PLATFORMS, compatibility: ["Navegador", "Canvas", "SVG", "Node.js"],
  }),

  /* — Aplicaciones de escritorio abiertas — */
  asset({
    id: "tools-librecad", title: "LibreCAD", category: "tools", tone: "rust", kind: "grid",
    author: "LibreCAD Team", editor: "LibreCAD Team",
    site: "LibreCAD", url: "https://librecad.org/",
    repo: "https://github.com/LibreCAD/LibreCAD", license: "GPL-2.0",
    summary: "Programa de CAD 2D libre para planos técnicos, DXF y DWG.",
    description: "LibreCAD trabaja en dos dimensiones con capas, bloques, cotas y ajustes de precisión. Lee y escribe DXF y DWG, y exporta a PDF o SVG, por lo que sirve para planos de arquitectura, carpintería, instalaciones y piezas mecánicas sencillas.",
    tags: ["cad", "2d", "planos", "dxf", "dwg"], formats: ["Standalone", "DXF", "DWG", "PDF", "SVG"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["DXF", "DWG", "Impresión", "Plotter"],
  }),
  asset({
    id: "design-solvespace", title: "SolveSpace", category: "design", tone: "slate", kind: "mesh",
    author: "Whitequark y colaboradores", editor: "SolveSpace",
    site: "SolveSpace", url: "https://solvespace.com/",
    repo: "https://github.com/solvespace/solvespace", license: "GPL-3.0",
    summary: "CAD paramétrico 2D y 3D ligero para piezas, ensamblajes y planos de taller.",
    description: "SolveSpace resuelve restricciones geométricas para construir bocetos y sólidos paramétricos. Exporta STL, DXF y STEP, incluye un ensamblador de mecanismos y está pensado para piezas mecánicas y prototipos de fabricación digital.",
    tags: ["cad", "paramétrico", "3d", "mecánica", "fabricación"], formats: ["Standalone", "STEP", "STL", "DXF"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Impresión 3D", "CNC", "STEP"],
  }),
  asset({
    id: "tools-kicad", title: "KiCad", category: "tools", tone: "moss", kind: "grid",
    author: "KiCad Team", editor: "KiCad Developers",
    site: "KiCad", url: "https://www.kicad.org/",
    repo: "https://gitlab.com/kicad/code/kicad", license: "GPL-3.0",
    summary: "Suite libre de diseño electrónico: esquemas, PCB, simulación y visor 3D.",
    description: "KiCad cubre el flujo completo de diseño de circuitos impresos: captura de esquemas, asignación de huellas, enrutado de PCB, comprobación de reglas y generación de archivos de fabricación. Incluye simulación SPICE y un visor 3D del tablero.",
    tags: ["electrónica", "pcb", "esquemas", "hardware", "eda"], formats: ["Standalone", "Gerber", "STEP"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Fabricación PCB", "SPICE", "Gerber"],
  }),
  asset({
    id: "design-digikam", title: "digiKam", category: "design", tone: "ochre", kind: "grid",
    author: "KDE Community", editor: "Equipo de digiKam",
    site: "digiKam", url: "https://www.digikam.org/",
    repo: "https://invent.kde.org/graphics/digikam", license: "GPL-2.0",
    licenseNote: "GPL-2.0 o posterior: software libre con copyleft; puedes usar, estudiar, modificar y redistribuir bajo la misma licencia.",
    summary: "Gestor de fotografías profesional y libre para catalogar, editar y publicar colecciones.",
    description: "digiKam organiza archivos RAW y JPEG con etiquetas, rostros, álbumes, fechas y búsquedas. Incluye editor de imagen, gestión de metadatos y complementos de exportación, y está mantenido por la comunidad de KDE desde hace más de dos décadas.",
    tags: ["fotografía", "catálogo", "raw", "edición", "kde"], formats: ["Standalone", "RAW", "JPEG", "TIFF"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Cámaras RAW", "Editores externos"],
  }),
  asset({
    id: "audio-mixxx", title: "Mixxx", category: "audio", tone: "rust", kind: "wave",
    author: "Mixxx Development Team", editor: "Mixxx Development Team",
    site: "Mixxx", url: "https://mixxx.org/",
    repo: "https://github.com/mixxxdj/mixxx", license: "GPL-2.0",
    licenseNote: "GPL-2.0 o posterior: software libre con copyleft; puedes usar, estudiar, modificar y redistribuir bajo la misma licencia.",
    summary: "Software de DJ libre con mezcla en directo, controladores MIDI y análisis de pistas.",
    description: "Mixxx mezcla audio en tiempo real con dos o más platos virtuales, efectos, bucles, muestras y sincronización por beatgrid. Reconoce una larga lista de controladores MIDI e HID y permite pinchar desde bibliotecas locales sin depender de servicios de pago.",
    tags: ["dj", "mezcla", "música", "directo", "midi"], formats: ["Standalone", "FLAC", "WAV", "MP3", "OGG"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Controladoras MIDI", "HID", "Sistemas de sonido"],
  }),
  asset({
    id: "audio-hydrogen", title: "Hydrogen", category: "audio", tone: "plum", kind: "wave",
    author: "Hydrogen Team", editor: "Hydrogen Team",
    site: "Hydrogen", url: "https://hydrogen-music.org/",
    repo: "https://github.com/hydrogen-music/hydrogen", license: "GPL-2.0",
    summary: "Máquina de ritmos y secuenciador de batería libre para programar patrones y canciones.",
    description: "Hydrogen combina una caja de ritmos por pasos con un secuenciador de patrones y listas de canciones. Permite importar muestras propias, trabajar con capas y exportar pistas a WAV o MIDI para continuar la producción en un DAW.",
    tags: ["batería", "ritmo", "secuenciador", "samples", "midi"], formats: ["Standalone", "WAV", "MIDI"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["MIDI", "Exportación multipista", "JACK"],
  }),
  asset({
    id: "audio-vcv-rack", title: "VCV Rack", category: "audio", tone: "ochre", kind: "wave",
    author: "VCV", editor: "VCV",
    site: "VCV Rack", url: "https://vcvrack.com/",
    repo: "https://github.com/VCVRack/Rack", license: "GPL-3.0",
    licenseNote: "GPL-3.0 o posterior para el código y los binarios de Rack; los módulos de terceros conservan su propia licencia.",
    summary: "Estudio modular virtual que emula el flujo de un sintetizador Eurorack con parches y cables.",
    description: "VCV Rack reproduce la lógica de un modular físico: módulos que se conectan con cables, señales de control por voltaje, secuenciadores, filtros y efectos. El programa base es software libre y existe un catálogo amplio de módulos gratuitos y de pago de la comunidad.",
    tags: ["modular", "sintetizador", "eurorack", "música", "cv"], formats: ["Standalone", "VCV", "VST"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Módulos VCV", "MIDI", "DAW (plugin)"],
    cost: "optional",
    costNote: "Rack Free es gratuito; VCV Rack Pro y algunos módulos de terceros se venden por separado. El código de Rack es GPL-3.0.",
  }),
  asset({
    id: "audio-csound", title: "Csound", category: "audio", tone: "moss", kind: "wave",
    author: "Csound Developers", editor: "Csound Developers",
    site: "Csound", url: "https://csound.com/",
    repo: "https://github.com/csound/csound", license: "LGPL-2.1",
    summary: "Lenguaje y entorno de síntesis y procesamiento de sonido por código.",
    description: "Csound permite describir orquestas, instrumentos y partituras en un lenguaje propio, con más de mil opcodes de síntesis, análisis y procesado. Se usa en música algorítmica, investigación acústica y desarrollo de plugins, y se integra con Python, C y herramientas externas.",
    tags: ["síntesis", "lenguaje", "audio", "algorítmico", "dsp"], formats: ["Standalone", "Librería", "CLI", "CSD"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Python", "C", "MIDI", "DAW"],
  }),
  asset({
    id: "audio-carla", title: "Carla", category: "audio", tone: "slate", kind: "wave",
    author: "falkTX y colaboradores", editor: "KXStudio",
    site: "Carla", url: "https://kx.studio/Applications:Carla",
    repo: "https://github.com/falkTX/Carla", license: "GPL-2.0",
    licenseNote: "GPL-2.0 o posterior: software libre con copyleft; puedes usar, estudiar, modificar y redistribuir bajo la misma licencia.",
    summary: "Anfitrión de plugins de audio con soporte para LV2, VST, VST3, AU, SF2 y SFZ.",
    description: "Carla carga y encadena plugins y bancos de sonido en una interfaz de parcheo, con soporte para varios formatos y para JACK, ALSA, PulseAudio o sistemas de escritorio. Funciona como aplicación independiente o plugin dentro de un DAW.",
    tags: ["plugins", "anfitrión", "lv2", "vst", "audio"], formats: ["Standalone", "LV2", "VST"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["LV2", "VST", "VST3", "AU", "SFZ"],
  }),

  /* — Craft Apps (storytold) — */
  asset({
    id: "audio-soundcraft", title: "SoundCraft", category: "audio", tone: "rust", kind: "wave",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "SoundCraft", url: "https://getartcraft.com/apps/soundcraft",
    repo: "https://github.com/storytold/soundcraft", license: "Apache-2.0",
    summary: "Estación de audio digital (DAW) de código abierto escrita desde cero en Rust.",
    description: "SoundCraft es una estación de trabajo de audio integrada en el ecosistema ArtCraft. Propone un flujo limpio para pistas, edición y mezcla, con código Apache-2.0 y distribución comunitaria desde el repositorio del proyecto.",
    tags: ["daw", "audio", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Proyectos propios"],
    thanks: "Gracias a ArtCraft Team por publicar SoundCraft como software libre.",
  }),
  asset({
    id: "audio-loopcraft", title: "LoopCraft", category: "audio", tone: "ochre", kind: "wave",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "LoopCraft", url: "https://getartcraft.com/apps/loopcraft",
    repo: "https://github.com/storytold/loopcraft", license: "Apache-2.0",
    summary: "Estudio de producción musical y máquina de ritmos open source en Rust.",
    description: "LoopCraft se centra en la creación de ritmos, bucles y arreglos musicales dentro de la suite ArtCraft. Está escrito en Rust y se publica bajo Apache-2.0, con el repositorio como canal principal de descarga y desarrollo.",
    tags: ["música", "loops", "beat maker", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Proyectos propios"],
  }),
  asset({
    id: "design-pdfcraft", title: "PdfCraft", category: "design", tone: "rust", kind: "frames",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "PdfCraft", url: "https://getartcraft.com/apps/pdfcraft",
    repo: "https://github.com/storytold/pdfcraft", license: "Apache-2.0",
    summary: "Lector y editor de PDF de código abierto escrito en Rust.",
    description: "PdfCraft forma parte de las Craft Apps y aborda la lectura y edición de documentos PDF con una aplicación nativa en Rust. El código se publica bajo Apache-2.0 y el proyecto se distribuye desde su repositorio.",
    tags: ["pdf", "documentos", "rust", "open source", "artcraft"], formats: ["Standalone", "PDF"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "PDF"],
  }),
  asset({
    id: "design-figcraft", title: "FigCraft", category: "design", tone: "plum", kind: "grid",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "FigCraft", url: "https://getartcraft.com/apps/figcraft",
    repo: "https://github.com/storytold/figcraft", license: "Apache-2.0",
    summary: "Diseño de interfaces y prototipado colaborativo, reimplementado desde cero en Rust.",
    description: "FigCraft es una propuesta abierta para diseño de interfaz y prototipos dentro del ecosistema ArtCraft. Sigue un enfoque clean-room, con código Apache-2.0 y desarrollo activo en el repositorio de storytold.",
    tags: ["ui", "prototipado", "diseño", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Flujos de diseño"],
  }),
  asset({
    id: "design-cadcraft", title: "CadCraft", category: "design", tone: "slate", kind: "mesh",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "CadCraft", url: "https://github.com/storytold/cadcraft",
    repo: "https://github.com/storytold/cadcraft", license: "Apache-2.0",
    summary: "Aplicación de diseño y dibujo asistido por ordenador (CAD) open source en Rust.",
    description: "CadCraft es la pieza de CAD dentro de las Craft Apps: un proyecto clean-room escrito en Rust y publicado bajo Apache-2.0. Se encuentra en desarrollo activo y su repositorio es la referencia para descargar y seguir sus avances.",
    tags: ["cad", "dibujo", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Diseño técnico"],
  }),
  asset({
    id: "tex-texturecraft", title: "TextureCraft", category: "textures", tone: "moss", kind: "mesh",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "TextureCraft", url: "https://getartcraft.com/apps/texturecraft",
    repo: "https://github.com/storytold/texturecraft", license: "Apache-2.0",
    summary: "Flujo de pintura de texturas 3D de código abierto escrito en Rust.",
    description: "TextureCraft se orienta a la pintura y preparación de texturas para modelos 3D, con una aplicación nativa integrada en ArtCraft. El proyecto es Apache-2.0 y se desarrolla públicamente en GitHub.",
    tags: ["texturas", "3d", "pintura", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Flujos 3D"],
  }),
  asset({
    id: "design-vectorcraft", title: "VectorCraft", category: "design", tone: "ochre", kind: "grid",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "VectorCraft", url: "https://getartcraft.com/apps/vectorcraft",
    repo: "https://github.com/storytold/vectorcraft", license: "Apache-2.0",
    summary: "Herramienta de arte vectorial de código abierto escrita desde cero en Rust.",
    description: "VectorCraft cubre la ilustración y el dibujo vectorial dentro de la suite ArtCraft. Es un proyecto nativo en Rust, con licencia Apache-2.0, pensado para quien busca una alternativa abierta sin depender de la nube.",
    tags: ["vector", "ilustración", "diseño", "rust", "artcraft"], formats: ["Standalone", "SVG"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Flujos vectoriales"],
  }),
  asset({
    id: "tools-gridcraft", title: "GridCraft", category: "tools", tone: "moss", kind: "grid",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "GridCraft", url: "https://github.com/storytold/gridcraft",
    repo: "https://github.com/storytold/gridcraft", license: "Apache-2.0",
    summary: "Hoja de cálculo open source y clean-room escrita en Rust, dentro de ArtCraft.",
    description: "GridCraft es la apuesta de ArtCraft por una hoja de cálculo nativa y abierta, programada desde cero en Rust y publicada bajo Apache-2.0. El repositorio recoge el código y las notas de desarrollo.",
    tags: ["hoja de cálculo", "oficina", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Documentos tabulares"],
  }),
  asset({
    id: "design-designcraft", title: "DesignCraft", category: "design", tone: "slate", kind: "frames",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "DesignCraft", url: "https://getartcraft.com/apps/designcraft",
    repo: "https://github.com/storytold/designcraft", license: "Apache-2.0",
    summary: "Editor de páginas y maquetación editorial open source escrito en Rust.",
    description: "DesignCraft se ocupa del diseño de páginas y composición de layouts dentro de ArtCraft. Está escrito en Rust, se publica bajo Apache-2.0 y su código está disponible en GitHub para probarlo y contribuir.",
    tags: ["maquetación", "editorial", "diseño", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Impresión", "Digital"],
  }),
  asset({
    id: "video-anicraft", title: "AniCraft", category: "video", tone: "plum", kind: "frames",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "AniCraft", url: "https://github.com/storytold/anicraft",
    repo: "https://github.com/storytold/anicraft", license: "Apache-2.0",
    summary: "Editor de animación 2D de código abierto escrito desde cero en Rust.",
    description: "AniCraft es la herramienta de animación 2D de las Craft Apps. Se desarrolla en abierto bajo Apache-2.0, con una implementación nativa en Rust y el repositorio como punto de descarga y seguimiento.",
    tags: ["animación", "2d", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Animación 2D"],
  }),
  asset({
    id: "tex-materialcraft", title: "MaterialCraft", category: "textures", tone: "rust", kind: "mesh",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "MaterialCraft", url: "https://getartcraft.com/apps/materialcraft",
    repo: "https://github.com/storytold/materialcraft", license: "Apache-2.0",
    summary: "Diseñador de materiales basado en nodos, open source y escrito en Rust.",
    description: "MaterialCraft permite construir materiales mediante grafos de nodos dentro del ecosistema ArtCraft. Es una aplicación nativa en Rust con licencia Apache-2.0, orientada a flujos de trabajo 3D.",
    tags: ["materiales", "nodos", "3d", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Standalone", "Flujos 3D"],
  }),
  asset({
    id: "tools-craft-launcher", title: "Craft Launcher", category: "tools", tone: "ink", kind: "code",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "Craft Launcher", url: "https://github.com/storytold/craft-launcher",
    repo: "https://github.com/storytold/craft-launcher", license: "Apache-2.0",
    summary: "Lanzador unificado para instalar y abrir las Craft Apps de ArtCraft.",
    description: "Craft Launcher reúne las aplicaciones de ArtCraft en un solo punto de entrada: detecta, instala y abre las distintas Craft Apps. Está escrito en Rust y su código se publica bajo Apache-2.0.",
    tags: ["lanzador", "suite", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Craft Apps"],
  }),
  asset({
    id: "tools-fontcraft", title: "FontCraft", category: "tools", tone: "ochre", kind: "code",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "FontCraft", url: "https://github.com/storytold/fontcraft",
    repo: "https://github.com/storytold/fontcraft", license: "Apache-2.0",
    summary: "Gestor de fuentes multiplataforma para las Craft Apps, escrito en Rust.",
    description: "FontCraft administra y organiza fuentes tipográficas dentro del ecosistema ArtCraft. Es un proyecto nativo en Rust publicado bajo Apache-2.0, pensado para acompañar a las demás aplicaciones de la suite.",
    tags: ["fuentes", "tipografía", "gestor", "rust", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Craft Apps", "Fuentes locales"],
  }),

  /* — Ampliación: editores, motores, datos y utilidades abiertas — */
  asset({
    id: "design-graphite", title: "Graphite", category: "design", tone: "plum", kind: "mesh",
    author: "Graphite Editor Team", editor: "Graphite",
    site: "Graphite", url: "https://graphite.art", repo: "https://github.com/GraphiteEditor/Graphite", license: "Apache-2.0",
    summary: "Editor de gráficos vectoriales y motion graphics con flujo de nodos, escrito en Rust.",
    description: "Graphite combina herramientas de ilustración vectorial con un editor procedural por nodos. Funciona en el navegador y como aplicación de escritorio, y permite construir desde logotipos hasta animaciones y piezas generativas con un flujo no destructivo.",
    tags: ["vector", "diseño", "nodos", "motion", "rust"], formats: ["Web", "Standalone", "SVG"],
    platforms: ["Web", "Windows", "macOS", "Linux"], compatibility: ["Navegador", "Standalone", "SVG"],
  }),
  asset({
    id: "code-fonttools", title: "fontTools", category: "code", tone: "moss", kind: "code",
    author: "fontTools contributors", editor: "fontTools",
    site: "fontTools", url: "https://fonttools.readthedocs.io", repo: "https://github.com/fonttools/fonttools", license: "MIT",
    summary: "Biblioteca de Python para inspeccionar, convertir y modificar fuentes OpenType y TrueType.",
    description: "fontTools trabaja con fuentes TTF, OTF y WOFF: lee y edita tablas, convierte formatos, instancia fuentes variables y las optimiza. Es la base de herramientas de tipografía como fontmake o la generación de subconjuntos web.",
    tags: ["tipografía", "fuentes", "python", "opentype", "ttf"], formats: ["Python", "Biblioteca", "CLI"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Python", "TTF", "OTF", "WOFF2"],
  }),
  asset({
    id: "video-lossless-cut", title: "LosslessCut", category: "video", tone: "rust", kind: "frames",
    author: "Mikael Finstad y colaboradores", editor: "LosslessCut",
    site: "LosslessCut", url: "https://losslesscut.app", repo: "https://github.com/mifi/lossless-cut", license: "GPL-2.0",
    summary: "Editor de vídeo y audio que recorta y une sin recomprimir, conservando la calidad original.",
    description: "LosslessCut envuelve a FFmpeg en una interfaz sencilla para cortar segmentos, unir archivos y extraer pistas de vídeo o audio sin recodificar. Es útil para limpiar grabaciones largas, separar pistas o preparar material de montaje sin pérdida de calidad.",
    tags: ["vídeo", "audio", "recorte", "ffmpeg", "sin pérdida"], formats: ["Standalone", "MP4", "MKV", "MOV"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["FFmpeg", "Pistas de audio", "Subtítulos"],
  }),
  asset({
    id: "audio-qtractor", title: "Qtractor", category: "audio", tone: "ochre", kind: "wave",
    author: "Rui Nuno Capela", editor: "rncbc",
    site: "Qtractor", url: "https://qtractor.org", repo: "https://github.com/rncbc/qtractor", license: "GPL-2.0",
    summary: "DAW de audio y MIDI para Linux con mezclador, automatización y soporte de plugins.",
    description: "Qtractor es un secuenciador multipista para Linux basado en Qt. Organiza pistas de audio y MIDI, edita con piano roll, aplica automatización y carga plugins en formatos como LV2, VST, CLAP y DSSI.",
    tags: ["audio", "daw", "midi", "linux", "plugins"], formats: ["Standalone", "WAV", "MIDI"],
    platforms: ["Linux"], compatibility: ["JACK", "ALSA", "LV2", "VST", "CLAP"],
  }),
  asset({
    id: "audio-chuck", title: "ChucK", category: "audio", tone: "moss", kind: "wave",
    author: "Ge Wang y el equipo de ChucK", editor: "CCRMA · Stanford",
    site: "ChucK", url: "https://chuck.stanford.edu", repo: "https://github.com/ccrma/chuck", license: "GPL-2.0",
    summary: "Lenguaje de programación musical en tiempo real para síntesis y actuaciones en vivo.",
    description: "ChucK es un lenguaje de programación de audio con tipado de tiempo fuerte: permite escribir síntesis, secuencias y procesamiento en tiempo real con una sintaxis compacta. Se usa en live coding, investigación y enseñanza musical.",
    tags: ["audio", "live coding", "síntesis", "música", "lenguaje"], formats: ["Standalone", "Lenguaje", "CLI"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["MIDI", "OSC", "ChuGin", "Audicle"],
  }),
  asset({
    id: "tools-qgis", title: "QGIS", category: "tools", tone: "moss", kind: "grid",
    author: "QGIS Project", editor: "QGIS",
    site: "QGIS", url: "https://qgis.org", repo: "https://github.com/qgis/QGIS", license: "GPL-2.0",
    summary: "Sistema de información geográfica libre para crear mapas y analizar datos espaciales.",
    description: "QGIS trabaja con capas vectoriales y ráster, composición de mapas, análisis espacial y bases de datos geoespaciales. Sirve para cartografía, planificación territorial, estudios ambientales y visualización de datos sobre mapas.",
    tags: ["gis", "mapas", "cartografía", "datos", "geoespacial"], formats: ["Standalone", "GeoPackage", "GeoTIFF", "Shapefile"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["PostGIS", "WMS", "WMTS", "GDAL"],
  }),
  asset({
    id: "color-opencolorio", title: "OpenColorIO", category: "color", tone: "slate", kind: "swatch",
    author: "Academy Software Foundation", editor: "OpenColorIO",
    site: "OpenColorIO", url: "https://opencolorio.org", repo: "https://github.com/AcademySoftwareFoundation/OpenColorIO", license: "BSD-3-Clause",
    summary: "Sistema de gestión de color para producción audiovisual, usado en VFX y animación.",
    description: "OpenColorIO (OCIO) define transformaciones de color reproducibles entre espacios, cámaras, monitores y programas. Implementa la especificación ACES, se integra en Blender, Krita o Nuke y ofrece API en C++ y Python.",
    tags: ["color", "ocio", "aces", "vfx", "pipeline"], formats: ["Biblioteca", "CLI", "Config OCIO"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["C++", "Python", "ACES", "Blender", "Krita"],
  }),
  asset({
    id: "color-colour-science", title: "Colour", category: "color", tone: "slate", kind: "swatch",
    author: "Colour Developers", editor: "Colour Science",
    site: "Colour Science", url: "https://www.colour-science.org", repo: "https://github.com/colour-science/colour", license: "BSD-3-Clause",
    summary: "Biblioteca de Python para ciencia del color: conversiones, métricas y modelos de visión.",
    description: "Colour implementa espacios de color, funciones de transferencia, diferencias perceptuales, diagramas de cromaticidad y modelos de apariencia del color. Se usa en investigación, VFX y flujos de color basados en datos.",
    tags: ["color", "python", "ciencia", "percepción", "conversión"], formats: ["Python", "Biblioteca"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Python", "NumPy", "Jupyter"],
  }),
  asset({
    id: "code-model-viewer", title: "model-viewer", category: "code", tone: "slate", kind: "mesh",
    author: "Google", editor: "Google",
    site: "model-viewer", url: "https://modelviewer.dev", repo: "https://github.com/google/model-viewer", license: "Apache-2.0",
    summary: "Componente web para mostrar modelos 3D glTF con luz realista y realidad aumentada.",
    description: "model-viewer es un elemento HTML que renderiza modelos glTF y GLB con iluminación de entorno, sombras, animaciones y controles de cámara, además de soporte de AR en dispositivos compatibles. Se integra con una etiqueta y funciona en cualquier framework.",
    tags: ["3d", "gltf", "web components", "realidad aumentada", "web"], formats: ["JS", "npm", "Web Component"],
    platforms: ["Web", "Android", "iOS"], compatibility: ["glTF", "GLB", "React", "Vue"],
  }),
  asset({
    id: "code-echarts", title: "Apache ECharts", category: "code", tone: "ochre", kind: "grid",
    author: "Apache Software Foundation", editor: "Apache ECharts",
    site: "Apache ECharts", url: "https://echarts.apache.org", repo: "https://github.com/apache/echarts", license: "Apache-2.0",
    summary: "Biblioteca de visualización de datos con gráficos interactivos en Canvas y SVG.",
    description: "ECharts ofrece más de veinte familias de gráficos con animaciones, temas, ejes enriquecidos y representación en Canvas o SVG. Soporta grandes conjuntos de datos, mapas geográficos y renderizado del servidor con Node.js.",
    tags: ["datos", "gráficos", "visualización", "canvas", "svg"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web", "Node.js"], compatibility: ["Navegador", "React", "Vue", "SVG"],
  }),
  asset({
    id: "code-plotly", title: "Plotly.js", category: "code", tone: "slate", kind: "grid",
    author: "Plotly", editor: "Plotly",
    site: "Plotly.js", url: "https://plotly.com/javascript/", repo: "https://github.com/plotly/plotly.js", license: "MIT",
    summary: "Biblioteca de gráficos interactivos y científicos construida sobre D3 y WebGL.",
    description: "Plotly.js reúne más de cuarenta tipos de gráficos, desde líneas y dispersión hasta superficies 3D, mapas y diagramas de caja. Incluye zoom, selección, exportación a SVG, PNG y PDF, y funciona sin servidor.",
    tags: ["datos", "gráficos", "ciencia", "webgl", "svg"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web", "Node.js"], compatibility: ["Navegador", "React", "Python", "Jupyter"],
  }),
  asset({
    id: "code-chartjs", title: "Chart.js", category: "code", tone: "rust", kind: "grid",
    author: "Chart.js contributors", editor: "Chart.js",
    site: "Chart.js", url: "https://www.chartjs.org", repo: "https://github.com/chartjs/Chart.js", license: "MIT",
    summary: "Biblioteca ligera de gráficos HTML5 Canvas con animaciones y diseño responsivo.",
    description: "Chart.js dibuja gráficos de barras, líneas, sectores, radar, burbujas y dispersión sobre Canvas con una API sencilla. Incluye escalas, leyendas, tooltips y plugins, y se integra bien en paneles y aplicaciones web.",
    tags: ["datos", "gráficos", "canvas", "web", "javascript"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web"], compatibility: ["Navegador", "Canvas", "React", "Vue"],
  }),
  asset({
    id: "code-leaflet", title: "Leaflet", category: "code", tone: "moss", kind: "grid",
    author: "Volodymyr Agafonkin y colaboradores", editor: "Leaflet",
    site: "Leaflet", url: "https://leafletjs.com", repo: "https://github.com/Leaflet/Leaflet", license: "BSD-2-Clause",
    summary: "Biblioteca de mapas interactivos para web, ligera y con muchos complementos.",
    description: "Leaflet crea mapas interactivos con capas de teselas, marcadores, polígonos y controles, tanto en escritorio como en móvil. Es extensible mediante plugins y funciona con multitud de proveedores de mapas.",
    tags: ["mapas", "cartografía", "interactivo", "web", "geografía"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web", "Android", "iOS"], compatibility: ["Navegador", "Teselas XYZ", "GeoJSON"],
  }),
  asset({
    id: "code-bevy", title: "Bevy", category: "code", tone: "rust", kind: "mesh",
    author: "Bevy Foundation y colaboradores", editor: "Bevy",
    site: "Bevy", url: "https://bevy.org", repo: "https://github.com/bevyengine/bevy", license: "Apache-2.0",
    licenseNote: "Se publica con doble licencia MIT o Apache-2.0, a elección de quien la usa.",
    summary: "Motor de videojuegos en Rust con arquitectura ECS y enfoque en datos.",
    description: "Bevy es un motor de juegos escrito en Rust que organiza la lógica con un sistema de componentes (ECS). Ofrece renderizado 2D y 3D, entrada, audio, escenas y una API modular pensada para compilar de forma paralela y segura.",
    tags: ["juegos", "rust", "ecs", "motor", "3d"], formats: ["Rust", "Crate", "Biblioteca"],
    platforms: ["Windows", "macOS", "Linux", "Web"], compatibility: ["Rust", "Cargo", "WebGPU", "WASM"],
  }),
  asset({
    id: "tools-stencilcraft", title: "StencilCraft", category: "tools", tone: "ink", kind: "code",
    author: "ArtCraft Team", editor: "ArtCraft Team",
    site: "StencilCraft", url: "https://github.com/storytold/stencilcraft",
    repo: "https://github.com/storytold/stencilcraft", license: "Apache-2.0",
    summary: "Herramienta abierta de preparación de plantillas de corte, en desarrollo temprano.",
    description: "StencilCraft es un proyecto de ArtCraft escrito en Rust para preparar plantillas de corte dentro de su ecosistema de aplicaciones nativas. Está en una fase muy inicial de desarrollo y su repositorio es el canal público para seguir sus avances.",
    tags: ["plantillas", "corte", "rust", "open source", "artcraft"], formats: ["Standalone"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["Craft Apps", "En desarrollo"],
  }),

  /* — Ampliación: reproductores, motores y visualización — */
  asset({
    id: "video-vlc", title: "VLC media player", category: "video", tone: "ochre", kind: "frames",
    author: "VideoLAN", editor: "VideoLAN",
    site: "VideoLAN", url: "https://www.videolan.org/vlc/", repo: "https://github.com/videolan/vlc", license: "GPL-2.0",
    summary: "Reproductor multimedia libre que reproduce casi cualquier formato de vídeo y audio.",
    description: "VLC es un reproductor multiplataforma con sus propios códecs y demuxers, capaz de abrir archivos, discos, transmisiones en red y cámaras. También convierte, emite en streaming y funciona como servidor multimedia.",
    tags: ["reproductor", "vídeo", "audio", "streaming", "códecs"], formats: ["Standalone", "MP4", "MKV", "AVI", "MP3", "FLAC"],
    platforms: ["Windows", "macOS", "Linux", "Android", "iOS"], compatibility: ["Casi cualquier formato", "Red", "Streaming"],
  }),
  asset({
    id: "code-motion", title: "Motion", category: "code", tone: "plum", kind: "code",
    author: "Framer y colaboradores", editor: "Motion",
    site: "Motion", url: "https://motion.dev", repo: "https://github.com/motiondivision/motion", license: "MIT",
    summary: "Biblioteca de animación para JavaScript y React con gestos, transiciones y springs.",
    description: "Motion (antes Framer Motion) anima interfaces web con una API declarativa para React, JavaScript y Vue. Incluye transiciones de layout, gestos de arrastre, desplazamiento y física de resortes, con renderizado por hardware cuando es posible.",
    tags: ["animación", "react", "gestos", "ui", "javascript"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web"], compatibility: ["React", "Vue", "JavaScript", "Navegador"],
  }),
  asset({
    id: "code-observable-plot", title: "Observable Plot", category: "code", tone: "ochre", kind: "grid",
    author: "Observable", editor: "Observable",
    site: "Observable Plot", url: "https://observablehq.com/plot/", repo: "https://github.com/observablehq/plot", license: "ISC",
    summary: "Biblioteca de visualización de datos concisa y declarativa, construida sobre D3.",
    description: "Observable Plot ofrece funciones de alto nivel para explorar datos y crear gráficos con pocas líneas: marcas, escalas, facetas y transformaciones. Devuelve elementos SVG o HTML y se integra en cuadernos de Observable y aplicaciones web.",
    tags: ["datos", "gráficos", "visualización", "svg", "d3"], formats: ["JS", "npm", "SVG", "Biblioteca"],
    platforms: ["Web", "Node.js"], compatibility: ["Navegador", "Observable", "D3"],
  }),
  asset({
    id: "code-raylib", title: "raylib", category: "code", tone: "moss", kind: "mesh",
    author: "Ramon Santamaria y colaboradores", editor: "raysan5",
    site: "raylib", url: "https://www.raylib.com", repo: "https://github.com/raysan5/raylib", license: "Zlib",
    summary: "Biblioteca de programación de videojuegos sencilla y portable, escrita en C.",
    description: "raylib reúne ventanas, entrada, gráficos 2D y 3D, audio, texto y modelos en una API en C fácil de aprender. Compila en Windows, macOS, Linux y web, y tiene enlaces para multitud de lenguajes, por lo que sirve para juegos, prototipos y herramientas gráficas.",
    tags: ["juegos", "gráficos", "c", "2d", "3d"], formats: ["C", "Librería", "Bindings"],
    platforms: ["Windows", "macOS", "Linux", "Web"], compatibility: ["C", "C++", "Python", "Rust", "Go"],
  }),
  asset({
    id: "code-imgui", title: "Dear ImGui", category: "code", tone: "slate", kind: "code",
    author: "Omar Cornut y colaboradores", editor: "ocornut",
    site: "Dear ImGui", url: "https://github.com/ocornut/imgui", repo: "https://github.com/ocornut/imgui", license: "MIT",
    summary: "Biblioteca de interfaces gráficas inmediatas para herramientas y depuración en C++.",
    description: "Dear ImGui genera controles (ventanas, sliders, árboles, gráficos) con muy poco código y sin retener estado. Es habitual en editores, motores de juego y visores de datos, y se integra con backend de render como OpenGL, Vulkan, DirectX o WebGPU.",
    tags: ["interfaz", "c++", "herramientas", "guis", "editores"], formats: ["C++", "Librería"],
    platforms: ["Windows", "macOS", "Linux"], compatibility: ["C++", "OpenGL", "Vulkan", "DirectX", "WebGPU"],
  }),
  asset({
    id: "code-xyflow", title: "React Flow", category: "code", tone: "plum", kind: "mesh",
    author: "xyflow", editor: "xyflow",
    site: "xyflow", url: "https://xyflow.com", repo: "https://github.com/xyflow/xyflow", license: "MIT",
    summary: "Biblioteca para construir editores de nodos interactivos con React y Svelte.",
    description: "React Flow (y su versión para Svelte, Svelte Flow) permite crear grafos de nodos conectables: lienzos con zoom, aristas personalizables, selección, minimapa e inspector. Es una base para editores visuales, flujos de trabajo y herramientas no-code.",
    tags: ["nodos", "react", "svelte", "editor visual", "grafos"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web"], compatibility: ["React", "Svelte", "TypeScript"],
  }),
  asset({
    id: "code-cytoscape", title: "Cytoscape.js", category: "code", tone: "slate", kind: "mesh",
    author: "Max Franz y colaboradores", editor: "Cytoscape",
    site: "Cytoscape.js", url: "https://js.cytoscape.org", repo: "https://github.com/cytoscape/cytoscape.js", license: "MIT",
    summary: "Biblioteca de teoría de grafos y redes interactivas para navegador.",
    description: "Cytoscape.js dibuja y analiza redes y grafos con algoritmos de centralidad, recorridos y diseño de disposición. Funciona con Canvas y permite zoom, arrastre, selección y estilos condicionales, además de integración con Cytoscape de escritorio.",
    tags: ["grafos", "redes", "datos", "canvas", "visualización"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web", "Node.js"], compatibility: ["Navegador", "React", "Vue", "TypeScript"],
  }),
  asset({
    id: "code-openseadragon", title: "OpenSeadragon", category: "code", tone: "ochre", kind: "grid",
    author: "OpenSeadragon contributors", editor: "OpenSeadragon",
    site: "OpenSeadragon", url: "https://openseadragon.github.io", repo: "https://github.com/openseadragon/openseadragon", license: "BSD-3-Clause",
    summary: "Visor web de imágenes de alta resolución con zoom profundo y mosaicos.",
    description: "OpenSeadragon muestra imágenes gigapíxel mediante teselas y niveles de zoom, con paneo, vista general y navegación táctil. Se usa para cartografía, arte, colecciones museísticas y digitalización de documentos que no caben en una sola imagen.",
    tags: ["imágenes", "zoom", "teselas", "museos", "web"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web"], compatibility: ["Navegador", "DZI", "IIIF"],
  }),
  asset({
    id: "code-photoswipe", title: "PhotoSwipe", category: "code", tone: "ink", kind: "grid",
    author: "Dmitry Semenov y colaboradores", editor: "PhotoSwipe",
    site: "PhotoSwipe", url: "https://photoswipe.com", repo: "https://github.com/dimsemenov/PhotoSwipe", license: "MIT",
    summary: "Galería de imágenes táctil y accesible para sitios web, sin dependencias.",
    description: "PhotoSwipe es una galería JavaScript sin dependencias con gestos táctiles, zoom, miniaturas, etiquetas y navegación por teclado. Muestra imágenes, vídeos y HTML en un visor superpuesto y se puede integrar en cualquier sitio o framework.",
    tags: ["galería", "imágenes", "visor", "táctil", "web"], formats: ["JS", "npm", "Biblioteca"],
    platforms: ["Web"], compatibility: ["Navegador", "Móvil", "Escritorio"],
  }),
  asset({
    id: "code-tfjs", title: "TensorFlow.js", category: "code", tone: "rust", kind: "mesh",
    author: "Google", editor: "TensorFlow",
    site: "TensorFlow.js", url: "https://js.tensorflow.org", repo: "https://github.com/tensorflow/tfjs", license: "Apache-2.0",
    summary: "Biblioteca de aprendizaje automático que se ejecuta en el navegador y en Node.js.",
    description: "TensorFlow.js permite entrenar y ejecutar modelos de aprendizaje automático directamente en JavaScript, usando WebGL o WebAssembly para acelerar. Incluye capas de alto nivel, modelos preentrenados y herramientas para clasificación de imágenes, audio y texto en el cliente.",
    tags: ["machine learning", "javascript", "webgl", "modelos", "navegador"], formats: ["JS", "npm", "WASM", "Biblioteca"],
    platforms: ["Web", "Node.js"], compatibility: ["Navegador", "Node.js", "WebGL", "WebGPU"],
  }),
];

const raw = await readFile(CATALOG, "utf8");
const catalog = JSON.parse(raw);
const dry = process.argv.includes("--dry");

const before = catalog.assets.length;
const present = new Set(catalog.assets.map((item) => item.id));
const missingRemovals = REMOVE_IDS.filter((id) => !present.has(id));
const existingAdditions = ADDITIONS.filter((item) => present.has(item.id)).map((item) => item.id);
const duplicateAdditions = ADDITIONS.map((item) => item.id).filter((id, index, list) => list.indexOf(id) !== index);

if (missingRemovals.length) {
  console.error(`No existen en el catálogo: ${missingRemovals.join(", ")}`);
  process.exit(1);
}
if (existingAdditions.length) {
  console.error(`Ya existen en el catálogo: ${existingAdditions.join(", ")}`);
  process.exit(1);
}
if (duplicateAdditions.length) {
  console.error(`IDs duplicados en las altas: ${[...new Set(duplicateAdditions)].join(", ")}`);
  process.exit(1);
}
if (REMOVE_IDS.length !== ADDITIONS.length) {
  console.error(`Altas (${ADDITIONS.length}) y bajas (${REMOVE_IDS.length}) no coinciden.`);
  process.exit(1);
}
if (before - REMOVE_IDS.length + ADDITIONS.length !== TARGET) {
  console.error(`El total quedaría en ${before - REMOVE_IDS.length + ADDITIONS.length}, no en ${TARGET}.`);
  process.exit(1);
}

if (dry) {
  console.log(`Simulación: ${before} - ${REMOVE_IDS.length} + ${ADDITIONS.length} = ${before - REMOVE_IDS.length + ADDITIONS.length}`);
} else {
  const kept = catalog.assets.filter((item) => !REMOVER.has(item.id));
  // Las altas se insertan antes de las tipografías para que "recientes" muestre primero lo nuevo.
  const firstFont = kept.findIndex((item) => item.category === "fonts");
  const insertAt = firstFont >= 0 ? firstFont : kept.length;
  const merged = [...kept.slice(0, insertAt), ...ADDITIONS, ...kept.slice(insertAt)];
  catalog.assets = merged;
  catalog.version = "2026.12.19";
  catalog.updated = TODAY;
  await writeFile(CATALOG, JSON.stringify(catalog, null, 2) + "\n", "utf8");
  console.log(`Catálogo actualizado: ${before} → ${catalog.assets.length} recursos (${REMOVE_IDS.length} bajas, ${ADDITIONS.length} altas).`);
}
