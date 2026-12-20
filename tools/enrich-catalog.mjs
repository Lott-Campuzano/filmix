import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../src/data/catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(file, "utf8"));
const today = "2026-12-09";

const updates = {
  "tools-penpot": {
    license: "MPL-2.0",
    platforms: ["Web", "Windows", "macOS", "Linux"],
    compatibility: ["Navegador", "Autoalojado", "Docker"],
    cost: "optional",
    costNote: "La versión comunitaria se puede autoalojar sin coste; el servicio en la nube tiene planes.",
    account: "optional",
    repo: "https://github.com/penpot/penpot",
    verified: today,
    updated: today,
  },
  "tools-vscodium": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Extensiones VSIX", "Git", "Terminal"],
    cost: "none",
    account: "none",
    repo: "https://github.com/VSCodium/vscodium",
    verified: today,
    updated: today,
  },
  "tools-krita": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Tableta gráfica", "PSD", "Animación 2D"],
    cost: "none",
    account: "none",
    repo: "https://github.com/KDE/krita",
    verified: today,
    updated: today,
  },
  "tools-blender": {
    license: "GPL-2.0",
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["3D", "Vídeo", "Python", "Grease Pencil"],
    cost: "none",
    account: "none",
    repo: "https://projects.blender.org/blender/blender",
    verified: today,
    updated: today,
  },
  "tools-inkscape": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["SVG", "PDF", "Tableta gráfica"],
    cost: "none",
    account: "none",
    repo: "https://gitlab.com/inkscape/inkscape",
    verified: today,
    updated: today,
  },
  "tools-gimp": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Tableta gráfica", "PSD", "Plugins"],
    cost: "none",
    account: "none",
    repo: "https://gitlab.gnome.org/GNOME/gimp",
    verified: today,
    updated: today,
  },
  "tools-kdenlive": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["MLT", "Vídeo", "Audio"],
    cost: "none",
    account: "none",
    repo: "https://invent.kde.org/multimedia/kdenlive",
    verified: today,
    updated: today,
  },
  "tools-obs-studio": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Captura", "Streaming", "Plugins"],
    cost: "none",
    account: "none",
    repo: "https://github.com/obsproject/obs-studio",
    verified: today,
    updated: today,
  },
  "tools-audacity": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Audio", "VST3", "LV2"],
    cost: "none",
    account: "none",
    repo: "https://github.com/audacity/audacity",
    verified: today,
    updated: today,
  },
  "tools-fontforge": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Tipografía", "Python", "Scripting"],
    cost: "none",
    account: "none",
    repo: "https://github.com/fontforge/fontforge",
    verified: today,
    updated: today,
  },
  "tools-neovim": {
    platforms: ["Windows", "macOS", "Linux"],
    compatibility: ["Terminal", "Lua", "Plugins"],
    cost: "none",
    account: "none",
    repo: "https://github.com/neovim/neovim",
    verified: today,
    updated: today,
  },
  "tools-procreate-handbook": {
    platforms: ["Web", "iPadOS"],
    compatibility: ["Procreate"],
    cost: "none",
    account: "none",
    verified: today,
    updated: today,
  },
};

let count = 0;
for (const [id, patch] of Object.entries(updates)) {
  const asset = catalog.assets.find((item) => item.id === id);
  if (!asset) {
    console.log("missing", id);
    continue;
  }
  Object.assign(asset, patch);
  count += 1;
}

catalog.updated = today;
await writeFile(file, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log(`updated ${count} assets`);
