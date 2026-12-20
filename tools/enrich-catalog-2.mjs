import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../src/data/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(file, "utf8"));
const today = "2026-12-09";

const defaults = {
  fonts: {
    platforms: ["Web"],
    compatibility: ["CSS", "Escritorio", "Web"],
  },
  video: {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Editor de vídeo", "Navegador"],
  },
  audio: {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Editor de audio", "DAW", "Navegador"],
  },
  color: {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["DaVinci Resolve", "Premiere Pro", "Final Cut Pro"],
  },
  textures: {
    platforms: ["Web"],
    compatibility: ["Blender", "Maya", "3ds Max", "Unreal", "Unity"],
  },
  design: {
    platforms: ["Web"],
    compatibility: ["Figma", "Illustrator", "Photoshop", "Web"],
  },
  extensions: {
    platforms: ["VS Code"],
    compatibility: ["Editor de código"],
  },
  code: {
    platforms: ["Web"],
    compatibility: ["Navegador", "Node.js"],
  },
  stock: {
    platforms: ["Web"],
    compatibility: ["Navegador", "Descarga"],
  },
  tools: {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Standalone"],
  },
};

const overrides = {
  "font-inter": { cost: "none", account: "none" },
  "font-space-grotesk": { cost: "none", account: "none" },
  "font-fraunces": { cost: "none", account: "none" },
  "font-jetbrains-mono": { cost: "none", account: "none" },
  "font-bricolage-grotesque": { cost: "none", account: "none" },
  "font-clash-display": {
    cost: "optional",
    costNote: "La familia se puede probar sin coste; algunas licencias de uso comercial o extensiones de la familia tienen condiciones propias.",
    account: "none",
  },
  "video-mixkit-transitions": { cost: "none", account: "none" },
  "video-mixkit-premiere": { cost: "none", account: "none" },
  "video-mixkit-after-effects": { cost: "none", account: "none" },
  "video-coverr": { cost: "none", account: "none" },
  "audio-pixabay-music": { cost: "none", account: "none" },
  "audio-mixkit-sfx": { cost: "none", account: "none" },
  "audio-freesound-cc0": {
    cost: "none",
    account: "required",
    accountNote: "Freesound pide una cuenta para descargar archivos, incluso con licencia CC0.",
  },
  "audio-cymatics-vault": {
    cost: "optional",
    costNote: "Hay packs de acceso abierto y colecciones de pago; cada pack indica sus condiciones.",
    account: "required",
    accountNote: "Requiere cuenta o correo para descargar los packs.",
  },
  "color-iwltbap-log": {
    cost: "optional",
    costNote: "Hay LUTs de acceso abierto y packs de pago.",
    account: "optional",
  },
  "color-iwltbap-sedona": {
    cost: "optional",
    costNote: "Hay LUTs de acceso abierto y packs de pago.",
    account: "optional",
  },
  "color-lutify-free": {
    cost: "optional",
    costNote: "Hay LUTs de muestra y colecciones de pago.",
    account: "optional",
  },
  "color-aces": { cost: "none", account: "none" },
  "tex-polyhaven-hdris": { cost: "none", account: "none" },
  "tex-polyhaven-textures": { cost: "none", account: "none" },
  "tex-polyhaven-models": { cost: "none", account: "none" },
  "tex-ambientcg": { cost: "none", account: "none" },
  "design-lucide": { cost: "none", account: "none" },
  "design-phosphor": { cost: "none", account: "none" },
  "design-tabler": { cost: "none", account: "none" },
  "design-shadcn": { cost: "none", account: "none" },
  "design-font-awesome": {
    cost: "optional",
    costNote: "Los iconos gratuitos se usan con atribución; los estilos Pro requieren suscripción.",
    account: "optional",
  },
  "stock-pexels-photos": { cost: "none", account: "none" },
  "stock-pexels-videos": { cost: "none", account: "none" },
  "stock-unsplash": { cost: "none", account: "none" },
  "openmax-opendrummer": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opensynth": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-openchord": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opengrain": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-openvisual": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opengrowl": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opencolor": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opennature": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "openmax-opengenius": { platforms: ["Ableton Live"], compatibility: ["Max for Live"], cost: "none", account: "none" },
  "design-undraw": { cost: "none", account: "none" },
  "design-dicebear": { cost: "none", account: "none" },
  "design-devices-css": { cost: "none", account: "none" },
  "ext-prettier-vscode": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-eslint-vscode": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-error-lens": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-tailwind-intellisense": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-ruff": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-live-server": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-material-icon-theme": { platforms: ["VS Code"], cost: "none", account: "none" },
  "ext-continue": { platforms: ["VS Code", "JetBrains IDE"], cost: "optional", costNote: "La extensión es abierta; los modelos de IA externos pueden tener coste.", account: "optional" },
  "ext-cline": { platforms: ["VS Code"], cost: "optional", costNote: "La extensión es abierta; los proveedores de modelos pueden cobrar por uso.", account: "optional" },
  "ext-ideavim": { platforms: ["JetBrains IDE"], cost: "none", account: "none" },
  "ext-key-promoter-x": { platforms: ["JetBrains IDE"], cost: "none", account: "none" },
  "ext-acejump": { platforms: ["JetBrains IDE"], cost: "none", account: "none" },
  "ext-sonarlint": { platforms: ["VS Code", "JetBrains IDE"], cost: "none", account: "optional" },
  "audio-incompetech": { cost: "none", account: "none" },
  "video-mazwai": { cost: "none", account: "none" },
  "video-blender-open-movies": { cost: "none", account: "none" },
  "stock-nasa-images": { cost: "none", account: "none" },
  "stock-stocksnap": { cost: "none", account: "none" },
  "stock-isorepublic": { cost: "none", account: "none" },
  "stock-openclipart": { cost: "none", account: "none" },
  "stock-open-peeps": { cost: "none", account: "none" },
  "stock-humaaans": { cost: "none", account: "none" },
  "tex-kenney": { cost: "none", account: "none" },
  "tex-quaternius": { cost: "none", account: "none" },
  "color-open-color": { cost: "none", account: "none" },
  "color-catppuccin": { cost: "none", account: "none" },
  "color-nord": { cost: "none", account: "none" },
  "font-league-moveable-type": { cost: "none", account: "none" },
  "font-velvetyne": { cost: "none", account: "none" },
  "design-openmoji": { cost: "none", account: "none" },
  "design-twemoji": { cost: "none", account: "none" },
  "design-bootstrap": { cost: "none", account: "none" },
  "design-bootstrap-icons": { cost: "none", account: "none" },
  "design-heroicons": { cost: "none", account: "none" },
  "design-simple-icons": { cost: "none", account: "none" },
  "design-remix-icon": { cost: "none", account: "none" },
  "design-feather-icons": { cost: "none", account: "none" },
  "design-pixelarticons": { cost: "none", account: "none" },
  "design-iconoir": { cost: "none", account: "none" },
  "design-tailwind-css": { cost: "none", account: "none" },
  "design-bulma": { cost: "none", account: "none" },
  "design-pico-css": { cost: "none", account: "none" },
  "design-htmx": { cost: "none", account: "none" },
  "design-alpinejs": { cost: "none", account: "none" },
  "design-swiper": { cost: "none", account: "none" },
  "design-threejs": { cost: "none", account: "none" },
  "code-prettier": { cost: "none", account: "none" },
  "code-eslint": { cost: "none", account: "none" },
  "code-vite": { cost: "none", account: "none" },
  "code-astro": { cost: "none", account: "none" },
  "code-excalidraw": { cost: "none", account: "none" },
  "code-mermaid": { cost: "none", account: "none" },
  "code-p5js": { cost: "none", account: "none" },
  "code-storybook": { cost: "none", account: "none" },
  "code-videojs": { cost: "none", account: "none" },
  "code-tonejs": { cost: "none", account: "none" },
  "code-playwright": { cost: "none", account: "none" },
  "code-radix-ui": { cost: "none", account: "none" },
  "code-material-ui": { cost: "none", account: "none" },
  "code-chakra-ui": { cost: "none", account: "none" },
  "code-daisyui": { cost: "none", account: "none" },
};

let count = 0;
for (const asset of catalog.assets) {
  if (asset.cost && asset.platforms) continue;
  const base = defaults[asset.category] || {};
  const override = overrides[asset.id] || {};
  const patch = {
    platforms: base.platforms,
    compatibility: base.compatibility,
    cost: "none",
    account: "none",
    ...override,
  };
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined && asset[key] === undefined) asset[key] = value;
  }
  if (!asset.verified) asset.verified = today;
  count += 1;
}

catalog.updated = today;
await writeFile(file, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log(`enriched ${count} assets; total ${catalog.assets.length}`);
