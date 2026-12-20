/* FLMX — enriquece el catálogo con recursos abiertos verificables.
   Idempotente: solo añade ids que falten y asigna media si no existe. */

import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../src/data/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(FILE, "utf8"));
const today = "2026-12-08";

/* — 1. Lenguaje: fuera «gratis» y promesas de precio — */
const replacements = [
  ["Se distribuye gratis para uso personal y comercial", "Se distribuye para uso personal y comercial"],
  ["ITF Free Font License: gratis para uso personal y comercial", "ITF Free Font License: para uso personal y comercial"],
  ["servicio gratuito", "servicio abierto"],
  ["transiciones gratuitas", "transiciones abiertas"],
  ["Plantillas MOGRT gratuitas", "Plantillas MOGRT abiertas"],
  ["proyectos de After Effects gratuitos", "proyectos de After Effects abiertos"],
  ["sin marca de agua, gratis para uso comercial", "sin marca de agua, para uso comercial"],
  ["gratis previo registro", "con acceso previo registro"],
  ["bóveda de packs gratuitos", "bóveda de packs abiertos"],
  ["bóveda gratuita", "bóveda abierta"],
  ["El pack gratuito", "El pack abierto"],
  ["LUT gratuito", "LUT abierto"],
  ["LUTs escena-referidos gratuitos", "LUTs escena-referidos abiertos"],
  ["selección gratuita", "selección abierta"],
  ["otros packs gratuitos", "otros packs abiertos"],
  ["abierto y gratuito para producción", "abierto para producción"],
  ["gratis y sin atribución", "sin atribución"],
  ["cuenta gratuita", "cuenta"],
  ["gratuitas", "abiertas"],
  ["gratuitos", "abiertos"],
  ["gratuita", "abierta"],
  ["gratuito", "abierto"],
  ["gratis", "abierto"],
];

function clean(value) {
  if (typeof value !== "string") return value;
  let out = value;
  for (const [from, to] of replacements) out = out.split(from).join(to);
  return out;
}

for (const asset of catalog.assets) {
  for (const key of ["summary", "description", "licenseNote"]) {
    if (typeof asset[key] === "string") asset[key] = clean(asset[key]);
  }
  if (asset.source?.thanks) asset.source.thanks = clean(asset.source.thanks);
}

/* — 2. Identidad FLMX en recursos locales — */
const ui = catalog.assets.find((a) => a.id === "web-filmix-ui");
if (ui) {
  ui.id = "web-flmx-ui";
  ui.title = "FLMX UI";
  ui.summary = "Mini sistema de componentes para interfaces editoriales: botones, chips, tarjetas, tablas y diálogos sin dependencias.";
  ui.description = "FLMX UI es el kit que usa este sitio: un conjunto pequeño de componentes web con variables CSS, estados de foco visibles y soporte de tema claro/oscuro. No impone framework ni build; se copia, se ajusta y se usa.";
  ui.files = (ui.files || []).map((f) => ({
    ...f,
    path: f.path.replace("assets/design/filmix-ui/", "assets/design/flmx-ui/"),
  }));
  if (ui.source) ui.source.url = ui.source.url.replace("filmix-ui", "flmx-ui");
}

/* — 3. Media real (pósters y muestras) — */
const FS = (slug) => `https://api.fontsource.org/og/fonts/${slug}`;
const MIXKIT = (id) => ({
  poster: `https://assets.mixkit.co/video-templates/${id}/thumbnails/preview-0005.jpg`,
  sample: { type: "video", url: `https://assets.mixkit.co/video-templates/${id}/mixkit-${id}-360.mp4` },
});

const media = {
  "font-inter": { poster: FS("inter") },
  "font-space-grotesk": { poster: FS("space-grotesk") },
  "font-fraunces": { poster: FS("fraunces") },
  "font-jetbrains-mono": { poster: FS("jetbrains-mono") },
  "font-bricolage-grotesque": { poster: FS("bricolage-grotesque") },
  "video-mixkit-transitions": MIXKIT(131),
  "video-mixkit-premiere": MIXKIT(513),
  "video-mixkit-after-effects": MIXKIT(545),
  "video-coverr": {
    poster: "https://storage.googleapis.com/coverr-public/coverr_meta_image.jpg",
    sample: { type: "video", url: "https://cdn.coverr.co/videos/coverr-pouring-coffee-into-a-mug-1176/360p.mp4" },
  },
  "audio-mixkit-sfx": {
    sample: { type: "audio", url: "https://assets.mixkit.co/active_storage/sfx/213/213-preview.mp3" },
  },
  "audio-freesound-cc0": {
    sample: { type: "audio", url: "https://cdn.freesound.org/previews/885/885054_230160-lq.mp3" },
  },
  "color-iwltbap-log": { poster: "https://luts.iwltbap.com/images/card-fb.png" },
  "color-lutify-free": { poster: "https://d2hn7jzlo6ol55.cloudfront.net/wp-content/uploads/2019/05/free-luts-header.jpg" },
  "color-aces": { poster: "https://acescentral.com/wp-content/uploads/2024/06/NAB-2024-Panel-Image-1024x576.png" },
  "tex-polyhaven-hdris": { poster: "https://cdn.polyhaven.com/asset_img/thumbs/studio_small_03.png?width=800&height=450" },
  "tex-polyhaven-textures": { poster: "https://cdn.polyhaven.com/asset_img/thumbs/aerial_asphalt_01.png?width=800&height=450" },
  "tex-polyhaven-models": { poster: "https://cdn.polyhaven.com/asset_img/thumbs/Camera_01.png?width=800&height=450" },
  "tex-ambientcg": { poster: "https://ambientcg.com/api/metaimage-list" },
  "design-lucide": { poster: "https://lucide.dev/og.png" },
  "design-phosphor": { poster: "https://phosphoricons.com/phosphor-opengraph.png?v=2.0.2" },
  "design-tabler": { poster: "https://tabler.io/icons/opengraph-image-1v9qf3.png" },
  "design-shadcn": { poster: "https://ui.shadcn.com/og?title=shadcn%2Fui&description=Componentes%20accesibles%20que%20se%20copian%20al%20proyecto." },
  "stock-pexels-photos": { poster: "https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1200" },
  "stock-pexels-videos": {
    poster: "https://images.pexels.com/photos/3129957/pexels-photo-3129957.jpeg?auto=compress&cs=tinysrgb&w=1200",
    sample: { type: "video", url: "https://videos.pexels.com/video-files/3129957/3129957-hd_1920_1080_25fps.mp4" },
  },
  "stock-unsplash": { poster: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80" },
};

for (const [id, value] of Object.entries(media)) {
  const asset = catalog.assets.find((a) => a.id === id);
  if (asset) asset.media = { ...(asset.media || {}), ...value };
}

/* — 4. Nuevos recursos abiertos — */
const palettes = [
  ["#0b0b0c", "#f4f1e9", "#c8ff3d"],
  ["#04131a", "#e9fbff", "#22d3ee"],
  ["#0f0817", "#f3ecff", "#a78bfa"],
  ["#150e04", "#fff6e5", "#fbbf24"],
  ["#06120c", "#eafff2", "#34d399"],
  ["#12070d", "#ffeef5", "#ff4d8d"],
];

const base = (index, kind = "code") => ({
  kind,
  palette: palettes[index % palettes.length],
});

const additions = [
  {
    id: "design-font-awesome", title: "Font Awesome Free", category: "design", origin: "external",
    summary: "El set de iconos más reconocible de la web: marcas, interfaz y símbolos en SVG, fuentes y React.",
    description: "Font Awesome Free reúne miles de iconos en tres estilos (solid, regular y brands), pensados para interfaces, menús y botones. Se puede instalar por paquete o enlazar por CDN, y también existe como fuente de iconos. La versión Free es la que tiene licencia abierta; los estilos Pro son de pago.",
    tags: ["iconos", "svg", "fuentes", "interfaz"], formats: ["SVG", "WOFF2", "React"],
    license: "FONT-AWESOME", author: "Fonticons, Inc. / Dave Gandy",
    source: { site: "Font Awesome", url: "https://fontawesome.com/download", editor: "Fonticons, Inc.", thanks: "Gracias al equipo de Font Awesome por mantener una capa Free con licencia abierta y documentación clara." },
    preview: { ...base(0, "icons"), label: "FA" },
  },
  {
    id: "design-bootstrap", title: "Bootstrap", category: "design", origin: "external",
    summary: "Framework CSS con grid, componentes y utilidades. La base de miles de sitios y paneles.",
    description: "Bootstrap ofrece un sistema de grid responsive, componentes accesibles y utilidades listas para prototipar rápido. Su documentación es una referencia histórica de patrones de interfaz. Puedes usarlo por CDN o con Sass para personalizar tokens.",
    tags: ["css", "framework", "grid", "componentes"], formats: ["CSS", "Sass", "JS"],
    license: "MIT", author: "Bootstrap team · Mark Otto y Jacob Thornton",
    source: { site: "Bootstrap", url: "https://getbootstrap.com/", editor: "Bootstrap team", thanks: "Gracias al equipo de Bootstrap por mantener el framework documentado y con licencia MIT." },
    preview: base(1, "code"),
  },
  {
    id: "design-bootstrap-icons", title: "Bootstrap Icons", category: "design", origin: "external",
    summary: "Más de 2.000 iconos SVG coherentes con el lenguaje visual de Bootstrap, sin dependencias.",
    description: "Bootstrap Icons es una biblioteca de iconos SVG de trazo limpio que funciona con o sin Bootstrap. Se puede copiar el SVG, usar la fuente de iconos o instalar el paquete npm. Cada icono mantiene el mismo tamaño de caja y grosor.",
    tags: ["iconos", "svg", "bootstrap", "interfaz"], formats: ["SVG", "WOFF2", "npm"],
    license: "MIT", author: "Bootstrap team",
    source: { site: "Bootstrap Icons", url: "https://icons.getbootstrap.com/", editor: "Bootstrap team", thanks: "Gracias al equipo de Bootstrap por publicar estos iconos bajo MIT." },
    preview: { ...base(2, "icons"), label: "BI" },
  },
  {
    id: "design-heroicons", title: "Heroicons", category: "design", origin: "external",
    summary: "Iconos SVG de Tailwind Labs en variantes outline, solid y mini, dibujados para interfaces.",
    description: "Heroicons nace para acompañar interfaces hechas con Tailwind, pero funciona en cualquier proyecto. Cada icono existe en tres pesos y se puede copiar como SVG o instalar por npm. El trazo está optimizado para tamaños pequeños.",
    tags: ["iconos", "svg", "tailwind", "interfaz"], formats: ["SVG", "React", "npm"],
    license: "MIT", author: "Tailwind Labs",
    source: { site: "Heroicons", url: "https://heroicons.com/", editor: "Tailwind Labs", thanks: "Gracias a Tailwind Labs por mantener Heroicons como un set abierto y consistente." },
    preview: { ...base(3, "icons"), label: "HI" },
  },
  {
    id: "design-simple-icons", title: "Simple Icons", category: "design", origin: "external",
    summary: "Iconos de marcas y servicios en SVG, con nombres normalizados y paquetes para cada stack.",
    description: "Simple Icons recopila logotipos de marcas y productos en SVG monocromo. Es útil para pies de página, listas de integraciones y badges. Las marcas siguen siendo propiedad de sus titulares: la licencia CC0 cubre el archivo, no el uso de la marca.",
    tags: ["iconos", "marcas", "svg", "logos"], formats: ["SVG", "npm"],
    license: "CC0-1.0", author: "Simple Icons contributors",
    source: { site: "Simple Icons", url: "https://simpleicons.org/", editor: "Simple Icons contributors", thanks: "Gracias a la comunidad de Simple Icons por mantener el catálogo y avisar de las marcas registradas." },
    preview: { ...base(4, "icons"), label: "SI" },
  },
  {
    id: "design-remix-icon", title: "Remix Icon", category: "design", origin: "external",
    summary: "Set neutro de iconos para producto: líneas y rellenos con nombres legibles y cobertura amplia.",
    description: "Remix Icon es una familia de iconos de sistema con más de 2.000 piezas en estilo line y fill. Está pensada para interfaces densas y se distribuye como SVG, fuente y componentes. Su licencia Apache permite uso comercial sin atribución obligatoria.",
    tags: ["iconos", "svg", "producto", "sistema"], formats: ["SVG", "WOFF2", "React"],
    license: "Apache-2.0", author: "Remix Design",
    source: { site: "Remix Icon", url: "https://remixicon.com/", editor: "Remix Design", thanks: "Gracias a Remix Design por un set amplio y coherente bajo Apache 2.0." },
    preview: { ...base(5, "icons"), label: "RI" },
  },
  {
    id: "design-feather-icons", title: "Feather Icons", category: "design", origin: "external",
    summary: "Iconos de trazo mínimo, 24 px y una sola anchura. El clásico para interfaces tranquilas.",
    description: "Feather es un set pequeño y muy cuidado de iconos de contorno. Su rejilla de 24 px y su trazo uniforme hacen que combine con casi cualquier tipografía. Se puede copiar el SVG o instalar por npm.",
    tags: ["iconos", "svg", "minimal", "interfaz"], formats: ["SVG", "npm"],
    license: "MIT", author: "Cole Bemis",
    source: { site: "Feather", url: "https://feathericons.com/", editor: "Cole Bemis", thanks: "Gracias a Cole Bemis por un set que sigue siendo referencia de simplicidad." },
    preview: { ...base(0, "icons"), label: "FE" },
  },
  {
    id: "design-pixelarticons", title: "Pixelarticons", category: "design", origin: "external",
    summary: "Iconos pixel art de 24 px para interfaces retro, juegos y proyectos con estética de consola.",
    description: "Pixelarticons lleva el lenguaje del pixel art a los iconos de interfaz: rejilla estricta, bordes duros y siluetas legibles. Encaja con tipografías bitmap y con la estética de FLMX. Se distribuye como SVG y también como componentes.",
    tags: ["iconos", "pixel", "retro", "juegos"], formats: ["SVG", "React", "npm"],
    license: "MIT", author: "Gerrit Halfmann",
    source: { site: "Pixelarticons", url: "https://pixelarticons.com/", editor: "Gerrit Halfmann", thanks: "Gracias a Gerrit Halfmann por demostrar que el pixel art también puede ser un sistema de iconos." },
    preview: { ...base(1, "icons"), label: "PX" },
  },
  {
    id: "design-iconoir", title: "Iconoir", category: "design", origin: "external",
    summary: "Biblioteca de iconos SVG con trazo redondeado y un tono amable para producto y marketing.",
    description: "Iconoir agrupa más de 1.500 iconos de contorno con esquinas suaves. Está disponible en SVG, fuente y componentes React, y su licencia MIT permite adaptarlos sin fricción. Es una alternativa cuando Feather se queda corto.",
    tags: ["iconos", "svg", "producto", "mit"], formats: ["SVG", "React", "WOFF2"],
    license: "MIT", author: "Luca Burgio",
    source: { site: "Iconoir", url: "https://iconoir.com/", editor: "Luca Burgio", thanks: "Gracias a Luca Burgio y colaboradores por mantener Iconoir abierto." },
    preview: { ...base(2, "icons"), label: "IO" },
  },
  {
    id: "design-openmoji", title: "OpenMoji", category: "design", origin: "external",
    summary: "Emoji abiertos en SVG y PNG con un estilo de trazo reconocible y licencia copyleft.",
    description: "OpenMoji es un set de emoji de código abierto con más de 4.000 piezas, incluidos iconos de interfaz y símbolos. Su licencia CC BY-SA 4.0 exige atribución y compartir las adaptaciones bajo la misma licencia. Es una alternativa abierta a los emoji propietarios.",
    tags: ["emoji", "svg", "copyleft", "iconos"], formats: ["SVG", "PNG", "npm"],
    license: "CC-BY-SA-4.0", author: "OpenMoji · HfG Schwäbisch Gmünd",
    source: { site: "OpenMoji", url: "https://openmoji.org/", editor: "OpenMoji project", thanks: "Gracias al proyecto OpenMoji por mantener un set de emoji verdaderamente abierto y documentar la licencia." },
    preview: { ...base(3, "icons"), label: "OM" },
  },
  {
    id: "design-twemoji", title: "Twemoji", category: "design", origin: "external",
    summary: "Emoji de Twitter/X liberados como SVG, con nombres Unicode y forks mantenidos.",
    description: "Twemoji convierte los emoji Unicode en SVG y PNG consistentes en cualquier sistema. El proyecto original quedó archivado, pero el fork de la comunidad sigue actualizándolo. Los gráficos usan CC BY 4.0 y el código MIT.",
    tags: ["emoji", "svg", "unicode", "iconos"], formats: ["SVG", "PNG"],
    license: "CC-BY-4.0", author: "Twitter/X · comunidad jdecked",
    source: { site: "Twemoji", url: "https://github.com/jdecked/twemoji", editor: "jdecked y colaboradores", thanks: "Gracias a la comunidad que mantiene vivo Twemoji tras el archivo del repositorio original." },
    preview: { ...base(4, "icons"), label: "TW" },
  },
  {
    id: "design-tailwind-css", title: "Tailwind CSS", category: "design", origin: "external",
    summary: "Framework de utilidades para construir interfaces directamente en el marcado, con tokens y variantes.",
    description: "Tailwind propone un vocabulario de utilidades en lugar de componentes cerrados. Su configuración por tokens permite mantener color, tipografía y espaciado coherentes, y sus variantes cubren estados, responsive y tema oscuro. La versión 4 se integra como plugin de Vite.",
    tags: ["css", "framework", "utilidades", "diseño"], formats: ["CSS", "npm", "Vite"],
    license: "MIT", author: "Tailwind Labs",
    source: { site: "Tailwind CSS", url: "https://tailwindcss.com/", editor: "Tailwind Labs", thanks: "Gracias a Tailwind Labs por documentar el sistema y mantenerlo bajo MIT." },
    preview: base(5, "code"),
  },
  {
    id: "design-bulma", title: "Bulma", category: "design", origin: "external",
    summary: "Framework CSS basado en Flexbox, sin JavaScript y con clases legibles para prototipos rápidos.",
    description: "Bulma ofrece columnas, tarjetas, formularios y utilidades con una API de clases muy directa. No incluye JavaScript: los componentes interactivos se resuelven con HTML nativo o con el script que prefieras. Es una opción ligera para landing pages y paneles.",
    tags: ["css", "framework", "flexbox", "mit"], formats: ["CSS", "Sass"],
    license: "MIT", author: "Jeremy Thomas",
    source: { site: "Bulma", url: "https://bulma.io/", editor: "Jeremy Thomas", thanks: "Gracias a Jeremy Thomas por mantener Bulma independiente y documentado." },
    preview: base(0, "code"),
  },
  {
    id: "design-pico-css", title: "Pico CSS", category: "design", origin: "external",
    summary: "CSS semántico y minimalista: estiliza HTML nativo sin clases, ideal para prototipos y documentos.",
    description: "Pico CSS parte de la idea de que el HTML bien escrito debería verse bien sin clases. Define tipografía, formularios, tablas y espaciado a partir de elementos semánticos. Es perfecto para prototipos, blogs y herramientas internas que no quieren un framework pesado.",
    tags: ["css", "semantico", "minimal", "mit"], formats: ["CSS"],
    license: "MIT", author: "Lucas Larroche",
    source: { site: "Pico CSS", url: "https://picocss.com/", editor: "Lucas Larroche", thanks: "Gracias a Lucas Larroche por recordar que el HTML semántico también puede ser diseño." },
    preview: base(1, "code"),
  },
  {
    id: "design-htmx", title: "htmx", category: "design", origin: "external",
    summary: "Atributos HTML para hacer peticiones y actualizar fragmentos sin escribir JavaScript a mano.",
    description: "htmx permite declarar interacciones en el marcado: cargar fragmentos, enviar formularios y actualizar partes de la página con atributos. Reduce la necesidad de SPA para muchos casos y funciona bien con HTML renderizado en servidor. Su licencia BSD 2-Clause es permisiva.",
    tags: ["javascript", "html", "interactividad", "server"], formats: ["JS", "npm"],
    license: "BSD-2-Clause", author: "Carson Gross y colaboradores",
    source: { site: "htmx", url: "https://htmx.org/", editor: "Carson Gross", thanks: "Gracias a Carson Gross y a la comunidad de htmx por defender la simplicidad del HTML." },
    preview: base(2, "code"),
  },
  {
    id: "design-alpinejs", title: "Alpine.js", category: "design", origin: "external",
    summary: "Reactividad mínima en atributos HTML para menús, modales, pestañas y formularios pequeños.",
    description: "Alpine añade estado y directivas declarativas al HTML sin un build obligatorio. Es útil cuando necesitas un acordeón, un dropdown o un formulario reactivo y no quieres introducir un framework completo. Se puede cargar por CDN o empaquetar con Vite.",
    tags: ["javascript", "reactividad", "html", "ligero"], formats: ["JS", "npm", "CDN"],
    license: "MIT", author: "Caleb Porzio",
    source: { site: "Alpine.js", url: "https://alpinejs.dev/", editor: "Caleb Porzio", thanks: "Gracias a Caleb Porzio por una herramienta pequeña que resuelve problemas reales." },
    preview: base(3, "code"),
  },
  {
    id: "design-swiper", title: "Swiper", category: "design", origin: "external",
    summary: "Carrusel táctil con transiciones, accesibilidad y módulos para React, Vue y web components.",
    description: "Swiper es probablemente el carrusel más usado de la web. Soporta gestos, teclado, navegación, paginación, efectos 3D y virtualización de slides. Su API modular permite cargar solo lo necesario y su licencia MIT cubre uso comercial.",
    tags: ["javascript", "carrusel", "slider", "touch"], formats: ["JS", "CSS", "npm"],
    license: "MIT", author: "Vladimir Kharlampidi",
    source: { site: "Swiper", url: "https://swiperjs.com/", editor: "Vladimir Kharlampidi", thanks: "Gracias a Vladimir Kharlampidi por un componente que aguanta producción real." },
    preview: base(4, "frames"),
  },
  {
    id: "design-threejs", title: "Three.js", category: "design", origin: "external",
    summary: "La biblioteca de referencia para 3D en el navegador: escenas, materiales, luces y animación.",
    description: "Three.js envuelve WebGL en una API legible para crear escenas 3D, visualizadores y experiencias interactivas. Incluye cargadores de glTF, sombras, postprocesado y controles de cámara. Es la base de incontables portfolios y experimentos web.",
    tags: ["3d", "webgl", "javascript", "escena"], formats: ["JS", "npm"],
    license: "MIT", author: "three.js authors · Ricardo Cabello",
    source: { site: "Three.js", url: "https://threejs.org/", editor: "three.js authors", thanks: "Gracias a Ricardo Cabello y a la comunidad de three.js por acercar el 3D a la web." },
    preview: base(5, "mesh"),
  },
  {
    id: "font-league-moveable-type", title: "The League of Moveable Type", category: "fonts", origin: "external",
    summary: "Colectivo de tipografías libres con especímenes cuidados y licencias OFL claras.",
    description: "The League of Moveable Type publica familias tipográficas de código abierto con una selección pequeña pero muy cuidada. Cada fuente incluye espécimen, archivos y licencia. Es un buen punto de partida cuando buscas algo con carácter y no quieres recurrir a un catálogo masivo.",
    tags: ["tipografia", "ofl", "display", "editorial"], formats: ["OTF", "WOFF2", "TTF"],
    license: "OFL-1.1", author: "The League of Moveable Type",
    source: { site: "The League of Moveable Type", url: "https://www.theleagueofmoveabletype.com/", editor: "The League", thanks: "Gracias a The League por demostrar que una biblioteca pequeña y bien curada también es un servicio público." },
    preview: { ...base(0, "type"), label: "Lg", family: "serif" },
  },
  {
    id: "font-velvetyne", title: "Velvetyne Type Foundry", category: "fonts", origin: "external",
    summary: "Fundición experimental francesa con fuentes libres, raras y muy expresivas.",
    description: "Velvetyne publica tipografías experimentales bajo licencias abiertas, muchas veces OFL. Sus familias están pensadas para portadas, carteles y proyectos con personalidad fuerte. Cada ficha indica la licencia y los archivos disponibles.",
    tags: ["tipografia", "experimental", "display", "ofl"], formats: ["OTF", "TTF", "WOFF2"],
    license: "OFL-1.1", author: "Velvetyne Type Foundry",
    source: { site: "Velvetyne", url: "https://velvetyne.fr/", editor: "Velvetyne Type Foundry", thanks: "Gracias a Velvetyne por una de las colecciones más divertidas del tipo abierto." },
    preview: { ...base(1, "type"), label: "Vl", family: "display" },
  },
  {
    id: "stock-nasa-images", title: "NASA Image and Video Library", category: "stock", origin: "external",
    summary: "Archivo audiovisual de la NASA: misiones, planetas, tierra y material histórico en alta resolución.",
    description: "La biblioteca de la NASA reúne fotografías, vídeos y audio de dominio público. Es una fuente enorme para ciencia, espacio y documental. Algunas piezas pueden incluir material de terceros o logotipos; conviene revisar la ficha de cada archivo.",
    tags: ["espacio", "ciencia", "fotos", "dominio-publico"], formats: ["JPG", "PNG", "MP4"],
    license: "PUBLIC-DOMAIN", author: "NASA",
    source: { site: "NASA Images", url: "https://images.nasa.gov/", editor: "NASA", thanks: "Gracias a la NASA por poner su archivo audiovisual a disposición del público." },
    preview: base(2, "grid"),
  },
  {
    id: "stock-stocksnap", title: "StockSnap", category: "stock", origin: "external",
    summary: "Fotografía de archivo CC0 con búsqueda por tema y descarga sin registro.",
    description: "StockSnap publica fotos bajo CC0, lo que permite usarlas y adaptarlas sin atribución. Su catálogo está orientado a negocios, lifestyle y naturaleza. La calidad es variable, así que conviene filtrar por colección y revisar la ficha.",
    tags: ["fotos", "cc0", "lifestyle", "negocios"], formats: ["JPG"],
    license: "CC0-1.0", author: "StockSnap community",
    source: { site: "StockSnap", url: "https://stocksnap.io/", editor: "StockSnap", thanks: "Gracias a la comunidad de StockSnap por mantener un archivo CC0 sin fricción." },
    preview: base(3, "grid"),
  },
  {
    id: "stock-isorepublic", title: "ISO Republic", category: "stock", origin: "external",
    summary: "Fotos y vídeos de archivo con licencia CC0, curados por colecciones y temáticas.",
    description: "ISO Republic ofrece fotografía y clips con licencia CC0 para uso personal y comercial. Su selección tiende a un look editorial limpio: arquitectura, oficina, naturaleza y retrato. No requiere atribución, aunque se agradece.",
    tags: ["fotos", "video", "cc0", "editorial"], formats: ["JPG", "MP4"],
    license: "CC0-1.0", author: "ISO Republic",
    source: { site: "ISO Republic", url: "https://isorepublic.com/", editor: "ISO Republic", thanks: "Gracias a ISO Republic por mantener una biblioteca CC0 con criterio visual." },
    preview: base(4, "grid"),
  },
  {
    id: "stock-openclipart", title: "Openclipart", category: "stock", origin: "external",
    summary: "Miles de ilustraciones vectoriales CC0 para señales, objetos, personajes y diagramas.",
    description: "Openclipart es una biblioteca histórica de SVG en dominio público. Sirve para diagramas, infografías y material educativo. La calidad es irregular y el estilo es vintage, pero es una mina para piezas concretas que no encuentras en sets modernos.",
    tags: ["svg", "ilustracion", "cc0", "vectores"], formats: ["SVG", "PNG"],
    license: "CC0-1.0", author: "Openclipart community",
    source: { site: "Openclipart", url: "https://openclipart.org/", editor: "Openclipart community", thanks: "Gracias a la comunidad de Openclipart por dos décadas de vectores libres." },
    preview: base(5, "icons"),
  },
  {
    id: "stock-open-peeps", title: "Open Peeps", category: "stock", origin: "external",
    summary: "Ilustraciones de personas dibujadas a mano, combinables y en dominio público.",
    description: "Open Peeps es una biblioteca de personajes dibujados a mano con piezas intercambiables: cuerpos, peinados, ropa y gestos. Está pensada para escenas editoriales y onboarding. Su licencia CC0 permite modificarla sin atribución.",
    tags: ["ilustracion", "personas", "cc0", "editorial"], formats: ["SVG", "PNG", "Figma"],
    license: "CC0-1.0", author: "Pablo Stanley",
    source: { site: "Open Peeps", url: "https://www.openpeeps.com/", editor: "Pablo Stanley", thanks: "Gracias a Pablo Stanley por liberar Open Peeps en dominio público." },
    preview: base(0, "grid"),
  },
  {
    id: "stock-humaaans", title: "Humaaans", category: "stock", origin: "external",
    summary: "Ilustraciones modulares de personas para productos y presentaciones, con licencia CC BY.",
    description: "Humaaans permite mezclar cuerpos, posturas y peinados para crear escenas coherentes sin dibujar desde cero. Funciona muy bien en presentaciones, blogs y pantallas de producto. Requiere atribución a Pablo Stanley y no se puede revender tal cual.",
    tags: ["ilustracion", "personas", "modular", "cc-by"], formats: ["SVG", "Figma"],
    license: "CC-BY-4.0", author: "Pablo Stanley",
    source: { site: "Humaaans", url: "https://www.humaaans.com/", editor: "Pablo Stanley", thanks: "Gracias a Pablo Stanley por una biblioteca modular que facilitó ilustrar productos." },
    preview: base(1, "grid"),
  },
  {
    id: "tex-kenney", title: "Kenney Assets", category: "textures", origin: "external",
    summary: "Packs de assets para juegos en CC0: sprites, modelos 3D, UI, audio y texturas.",
    description: "Kenney publica packs completos y coherentes para prototipar juegos: personajes, escenarios, interfaces, iconos y efectos. Todo está en CC0, así que se puede usar y modificar sin atribución. Es una de las fuentes más generosas para game jams.",
    tags: ["juegos", "sprites", "3d", "cc0"], formats: ["PNG", "SVG", "GLB", "OGG"],
    license: "CC0-1.0", author: "Kenney Vleugels",
    source: { site: "Kenney", url: "https://kenney.nl/assets", editor: "Kenney", thanks: "Gracias a Kenney por una década de packs CC0 que han salvado miles de prototipos." },
    preview: base(2, "icons"),
  },
  {
    id: "tex-quaternius", title: "Quaternius", category: "textures", origin: "external",
    summary: "Modelos 3D de personajes, naturaleza y arquitectura en CC0, listos para importar.",
    description: "Quaternius publica packs de modelos 3D low poly con estilos coherentes y licencia CC0. Los archivos vienen en formatos habituales (FBX, OBJ, glTF) y están pensados para juegos, prototipos y escenas rápidas. No requiere atribución.",
    tags: ["3d", "lowpoly", "modelos", "cc0"], formats: ["FBX", "OBJ", "GLTF"],
    license: "CC0-1.0", author: "Quaternius",
    source: { site: "Quaternius", url: "https://quaternius.com/", editor: "Quaternius", thanks: "Gracias a Quaternius por liberar modelos 3D que cualquiera puede usar sin papeleo." },
    preview: base(3, "mesh"),
  },
  {
    id: "audio-incompetech", title: "Incompetech", category: "audio", origin: "external",
    summary: "Música de Kevin MacLeod con licencia CC BY: bandas sonoras por género y estado de ánimo.",
    description: "Incompetech es el archivo personal de Kevin MacLeod, referencia inevitable del vídeo amateur y educativo. Las pistas se organizan por género, tempo y humor, y se pueden descargar en MP3. Requieren atribución al autor y el enlace a la licencia CC BY.",
    tags: ["musica", "cc-by", "banda-sonora", "royalty-free"], formats: ["MP3"],
    license: "CC-BY-4.0", author: "Kevin MacLeod",
    source: { site: "Incompetech", url: "https://incompetech.com/music/royalty-free/", editor: "Kevin MacLeod", thanks: "Gracias a Kevin MacLeod por poner banda sonora a media internet con licencia CC BY." },
    preview: base(4, "wave"),
  },
  {
    id: "video-mazwai", title: "Mazwai", category: "video", origin: "external",
    summary: "Clips de cine con licencia CC BY 3.0, ideales para transiciones, fondos y moodboards.",
    description: "Mazwai selecciona clips de stock con una mirada cinematográfica: paisajes, ciudades, texturas y luz. Cada vídeo indica su autor y se distribuye bajo CC BY 3.0, así que hay que acreditar. Es una buena fuente cuando el clip de banco se siente demasiado corporativo.",
    tags: ["video", "stock", "cc-by", "cinematico"], formats: ["MP4", "MOV"],
    license: "CC-BY-3.0", author: "Mazwai y autores colaboradores",
    source: { site: "Mazwai", url: "https://mazwai.com/", editor: "Mazwai", thanks: "Gracias a Mazwai y a los cineastas que publican sus clips bajo CC BY." },
    preview: base(5, "frames"),
  },
  {
    id: "video-blender-open-movies", title: "Blender Open Movies", category: "video", origin: "external",
    summary: "Cortos y assets de las producciones abiertas de Blender Studio, con licencia CC BY.",
    description: "Blender Studio publica películas abiertas completas junto con personajes, escenarios y texturas. Es material de referencia para animación, 3D y montaje, y se puede reutilizar con atribución. Los archivos fuente están pensados para aprender del proceso.",
    tags: ["animacion", "3d", "cortos", "cc-by"], formats: ["MP4", "Blend", "glTF"],
    license: "CC-BY-4.0", author: "Blender Foundation / Blender Studio",
    source: { site: "Blender Studio", url: "https://studio.blender.org/", editor: "Blender Studio", thanks: "Gracias a Blender Studio por abrir no solo las películas, sino también sus archivos." },
    preview: base(0, "frames"),
  },
  {
    id: "tools-krita", title: "Krita", category: "tools", origin: "external",
    summary: "Estudio de pintura digital libre para ilustración, cómic, textura y animación 2D.",
    description: "Krita está diseñado para pintar: pinceles configurables, estabilizadores de trazo, plantillas de perspectiva y animación cuadro a cuadro. Es software libre bajo GPL 3.0, disponible en Windows, macOS y Linux. Una alternativa completa para ilustración sin suscripción.",
    tags: ["pintura", "ilustracion", "gpl", "copyleft"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-3.0", author: "Krita Foundation",
    source: { site: "Krita", url: "https://krita.org/", editor: "Krita Foundation", thanks: "Gracias a la Krita Foundation y a su comunidad por mantener una herramienta de pintura libre y potente." },
    preview: base(1, "code"),
  },
  {
    id: "tools-inkscape", title: "Inkscape", category: "tools", origin: "external",
    summary: "Editor vectorial libre con SVG nativo, trazado, tipografía y herramientas de precisión.",
    description: "Inkscape es el editor SVG de referencia en el ecosistema libre. Trabaja con estándares abiertos, tiene un motor de trazado potente y permite preparar archivos para impresión o web. Su licencia GPL 2.0 o posterior lo convierte en una pieza clave del flujo abierto.",
    tags: ["vector", "svg", "gpl", "copyleft"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-2.0", author: "Inkscape Project",
    source: { site: "Inkscape", url: "https://inkscape.org/", editor: "Inkscape Project", thanks: "Gracias al proyecto Inkscape por defender el SVG abierto durante más de veinte años." },
    preview: base(2, "code"),
  },
  {
    id: "tools-blender", title: "Blender", category: "tools", origin: "external",
    summary: "Suite libre de modelado, animación, render y composición 3D, con Cycles e Eevee.",
    description: "Blender cubre el pipeline 3D completo: modelado, escultura, UV, animación, simulación, render y edición de vídeo. Su comunidad produce tutoriales y assets abiertos, y su licencia GPL garantiza que el formato y las herramientas sigan siendo accesibles. Es la puerta de entrada al 3D libre.",
    tags: ["3d", "animacion", "render", "gpl"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-3.0", author: "Blender Foundation",
    source: { site: "Blender", url: "https://www.blender.org/", editor: "Blender Foundation", thanks: "Gracias a la Blender Foundation y a su comunidad por sostener el 3D abierto." },
    preview: base(3, "mesh"),
  },
  {
    id: "tools-gimp", title: "GIMP", category: "tools", origin: "external",
    summary: "Editor de imágenes libre para retoque, composición, color y automatización por lotes.",
    description: "GIMP ofrece capas, máscaras, selecciones, filtros y un motor de scripts para automatizar tareas. Es una alternativa consolidada para retoque y composición, con una comunidad enorme de plugins. Se distribuye bajo GPL 3.0.",
    tags: ["imagen", "retoque", "gpl", "copyleft"], formats: ["EXE", "DMG", "AppImage"],
    license: "GPL-3.0", author: "GIMP Development Team",
    source: { site: "GIMP", url: "https://www.gimp.org/", editor: "GIMP Development Team", thanks: "Gracias al equipo de GIMP por décadas de edición de imagen libre." },
    preview: base(4, "code"),
  },
];

const existing = new Set(catalog.assets.map((a) => a.id));
let added = 0;
for (const extra of additions) {
  if (existing.has(extra.id)) continue;
  catalog.assets.push({
    version: "1.0.0",
    updated: today,
    licenseNote: licenseNote(extra.license),
    files: [],
    ...extra,
  });
  added += 1;
}

function licenseNote(license) {
  const notes = {
    "FONT-AWESOME": "Font Awesome Free: iconos CC BY 4.0, fuentes SIL OFL 1.1 y código MIT. Conserva la atribución al redistribuir los iconos.",
    "MIT": "MIT: uso, modificación y redistribución permitidos conservando el aviso de copyright y la licencia.",
    "CC0-1.0": "CC0 1.0: dominio público voluntario. Puedes usar, adaptar y redistribuir sin pedir permiso.",
    "CC-BY-4.0": "CC BY 4.0: uso y adaptación permitidos con atribución razonable al autor.",
    "CC-BY-3.0": "CC BY 3.0: uso y adaptación permitidos con atribución al autor original.",
    "CC-BY-SA-4.0": "CC BY-SA 4.0 (copyleft): uso y adaptación con atribución, compartiendo los derivados bajo la misma licencia.",
    "Apache-2.0": "Apache 2.0: uso comercial y modificación permitidos, conservando avisos de licencia y patentes.",
    "BSD-2-Clause": "BSD 2-Clause: uso, modificación y redistribución permitidos conservando el aviso de copyright y la licencia.",
    "OFL-1.1": "SIL Open Font License 1.1: uso libre, incluido comercial, conservando la licencia. No se puede vender la fuente por sí sola.",
    "GPL-3.0": "GPL 3.0 (copyleft): puedes usar, estudiar, modificar y redistribuir el software bajo la misma licencia.",
    "GPL-2.0": "GPL 2.0 o posterior (copyleft): puedes usar, estudiar, modificar y redistribuir el software bajo la misma licencia.",
    "PUBLIC-DOMAIN": "Dominio público: sin restricciones conocidas. Algunas piezas pueden incluir material de terceros; revisa la ficha de cada archivo.",
  };
  return notes[license] || "Consulta la ficha del recurso y la licencia original antes de reutilizarlo.";
}

catalog.updated = today;
catalog.version = "2026.12.08";

await writeFile(FILE, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log(`Catálogo: ${catalog.assets.length} recursos · ${added} nuevos.`);
