import raw from "../data/catalog.json";
import { licenseMeta, licenses, type LicenseMeta } from "./licenses";
import { SITE_URL } from "./paths";

export type MediaSample = {
  type: "video" | "audio";
  url: string;
};

export type Media = {
  poster?: string;
  sample?: MediaSample;
};

export type Preview = {
  kind: string;
  label?: string;
  family?: string;
  palette?: string[];
};

export type AssetSource = {
  site: string;
  url: string;
  editor?: string;
  thanks?: string;
};

export type AssetFile = {
  label: string;
  path: string;
};

export type Asset = {
  id: string;
  title: string;
  category: string;
  origin?: string;
  summary: string;
  description: string;
  tags?: string[];
  formats?: string[];
  license: string;
  licenseNote?: string;
  version?: string;
  updated?: string;
  verified?: string;
  author?: string;
  source?: AssetSource;
  preview?: Preview;
  media?: Media;
  files?: AssetFile[];
  links?: { label: string; url: string }[];
  platforms?: string[];
  compatibility?: string[];
  repo?: string;
  cost?: "none" | "optional" | "paid" | "unknown";
  costNote?: string;
  account?: "none" | "optional" | "required";
  accountNote?: string;
  legacy?: boolean;
};

export type Category = {
  id: string;
  name: string;
  dir: string;
  prefix: string;
  glyph: string;
  tagline: string;
};

export type Catalog = {
  version: string;
  updated: string;
  categories: Category[];
  assets: Asset[];
};

export const catalog = raw as Catalog;
export const categories = catalog.categories;
export const assets = catalog.assets;

const categoryMap = new Map(categories.map((category) => [category.id, category]));
const assetMap = new Map(assets.map((asset) => [asset.id, asset]));

export function categoryFor(id: string): Category {
  return (
    categoryMap.get(id) ?? {
      id: "unknown",
      name: "Otros",
      dir: "assets",
      prefix: "asset",
      glyph: "?",
      tagline: "Recursos sin categoría.",
    }
  );
}

export function assetFor(id: string): Asset | undefined {
  return assetMap.get(id);
}

export function isLocal(asset: Asset): boolean {
  return asset.origin !== "external";
}

export function licenseOf(asset: Asset): LicenseMeta {
  return licenseMeta(asset.license);
}

export const costLabel: Record<NonNullable<Asset["cost"]>, string> = {
  none: "Sin coste adicional",
  optional: "Opcional / funciones de pago",
  paid: "Requiere compra o licencia",
  unknown: "Consultar en la fuente",
};

export const costShort: Record<NonNullable<Asset["cost"]>, string> = {
  none: "Sin coste extra",
  optional: "Coste opcional",
  paid: "Requiere compra",
  unknown: "Coste a consultar",
};

export const accountLabel: Record<NonNullable<Asset["account"]>, string> = {
  none: "No hace falta cuenta",
  optional: "Cuenta opcional",
  required: "Requiere cuenta en la web del autor",
};

export const accountShort: Record<NonNullable<Asset["account"]>, string> = {
  none: "Sin cuenta",
  optional: "Cuenta opcional",
  required: "Cuenta requerida",
};

export function platformLabel(asset: Asset): string {
  return (asset.platforms ?? []).join(" · ") || "No indicado";
}

export function compatibilityLabel(asset: Asset): string {
  return (asset.compatibility ?? []).join(" · ") || "No indicado";
}

export function isLegacy(asset: Asset): boolean {
  return Boolean(asset.legacy);
}

export function sourceName(asset: Asset): string {
  if (isLocal(asset)) {
    return asset.source?.site || (asset.category === "tools" ? "OpenMAX" : "FLMX");
  }
  return asset.source?.site || "Fuente externa";
}

export function authorName(asset: Asset): string {
  return asset.author || asset.source?.editor || sourceName(asset);
}

export function creditText(asset: Asset, absolute = false): string {
  const license = licenseOf(asset);
  const url = isLocal(asset)
    ? absolute
      ? `${SITE_URL}/${(asset.files?.[0]?.path || "").replace(/^\//, "")}`
      : asset.files?.[0]?.path || ""
    : asset.source?.url || "";
  const parts = [`«${asset.title}»`, `— ${authorName(asset)}.`];
  parts.push(isLocal(asset) ? "FLMX." : `${sourceName(asset)}.`);
  parts.push(`Licencia: ${license.name}.`);
  if (url) parts.push(url);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function paletteOf(asset: Asset): [string, string, string] {
  const palette = asset.preview?.palette ?? [];
  return [palette[0] || "#181715", palette[1] || "#ece8dd", palette[2] || "#e06a4b"];
}

export function previewLabel(asset: Asset): string {
  if (asset.preview?.label) return asset.preview.label;
  const parts = asset.title.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0).toUpperCase()).join("") || "FL";
}

export function hashFor(value: string): number {
  let seed = 0;
  for (let index = 0; index < value.length; index += 1) {
    seed = (seed * 31 + value.charCodeAt(index)) % 100003;
  }
  return seed || 7;
}

export function waveBars(asset: Asset, count = 18): number[] {
  const seed = hashFor(asset.id);
  return Array.from({ length: count }, (_, index) => 18 + ((seed * (index + 3) * 13) % 78));
}

export function categoryCount(id: string): number {
  return assets.filter((asset) => asset.category === id).length;
}

export function categoryPoster(id: string): Asset | undefined {
  return (
    assets.find((asset) => asset.category === id && asset.media?.poster) ??
    assets.find((asset) => asset.category === id)
  );
}

export function categoryPreviewAssets(id: string, count = 3): Asset[] {
  const withPoster = assets.filter((asset) => asset.category === id && asset.media?.poster);
  if (withPoster.length >= count) return withPoster.slice(0, count);
  const rest = assets.filter((asset) => asset.category === id && !asset.media?.poster);
  return [...withPoster, ...rest].slice(0, count);
}

export function sourceCount(): number {
  const sites = new Set<string>();
  let local = false;
  for (const asset of assets) {
    if (isLocal(asset)) local = true;
    else if (asset.source?.site) sites.add(asset.source.site);
  }
  return sites.size + (local ? 1 : 0);
}

export function sourceList(): string[] {
  const names: string[] = [];
  for (const asset of assets) {
    const name = asset.source?.site;
    if (name && !names.includes(name)) names.push(name);
  }
  if (assets.some(isLocal)) names.unshift("FLMX original");
  return names;
}

const SPOTLIGHT_IDS = [
  "design-threejs",
  "font-fraunces",
  "video-blender-open-movies",
  "tex-polyhaven-hdris",
];

export function spotlight(): Asset[] {
  const picked: Asset[] = [];
  for (const id of SPOTLIGHT_IDS) {
    const asset = assetFor(id);
    if (asset) picked.push(asset);
  }
  for (const asset of assets) {
    if (picked.length >= 4) break;
    if (!picked.includes(asset) && asset.media?.poster) picked.push(asset);
  }
  return picked.slice(0, 4);
}

export function featured(limit = 8): Asset[] {
  const picked: Asset[] = [];
  for (const asset of assets) {
    if (picked.length >= limit) break;
    if (asset.media?.poster && asset.category !== "tools") picked.push(asset);
  }
  return picked;
}

export const licenseIds = Object.keys(licenses).sort((a, b) =>
  licenseMeta(a).name.localeCompare(licenseMeta(b).name, "es"),
);

export function searchedAssets(query: string): Asset[] {
  const normalized = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (!normalized) return assets;
  return assets.filter((asset) => {
    const haystack = [
      asset.title,
      asset.summary,
      asset.description,
      authorName(asset),
      sourceName(asset),
      categoryFor(asset.category).name,
      ...(asset.tags ?? []),
      ...(asset.formats ?? []),
      ...(asset.platforms ?? []),
      ...(asset.compatibility ?? []),
      asset.legacy ? "legacy antiguo abandonado" : "",
      asset.cost === "paid" ? "compra pago" : "",
      asset.cost === "none" ? "sin coste" : "",
      asset.account === "required" ? "cuenta requerida" : "",
    ]
      .join(" ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return normalized.split(/\s+/).every((token) => haystack.includes(token));
  });
}
