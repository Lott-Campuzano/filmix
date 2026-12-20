// Astro expone `site` de astro.config.mjs (SITE_URL) como import.meta.env.SITE.
export const SITE_ORIGIN = (import.meta.env.SITE || "https://lott-campuzano.github.io").replace(/\/+$/, "");
export const BASE = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");
export const SITE_URL = SITE_ORIGIN + BASE;

/**
 * Devuelve una ruta interna teniendo en cuenta la base de GitHub Pages.
 * Las páginas reciben barra final; los archivos con extensión no.
 */
export function href(target = "/") {
  if (!target) return `${BASE}/`;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return target;

  const match = target.match(/^([^?#]*)(.*)$/);
  const rawPath = match?.[1] || "/";
  const suffix = match?.[2] || "";
  const pathname = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const lastSegment = pathname.split("/").pop() || "";
  const isFile = lastSegment.includes(".");
  const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "") + (isFile ? "" : "/");

  return `${BASE}${clean}${suffix}`;
}

/** Ruta de un archivo público, sin barra final añadida. */
export function asset(target = "/") {
  const clean = String(target || "/").replace(/^\/+/, "");
  return `${BASE}/${clean}`;
}

/** Quita la base de un pathname para comparar rutas lógicas. */
export function stripBase(pathname = "/") {
  let value = pathname || "/";
  if (BASE && (value === BASE || value.startsWith(`${BASE}/`))) {
    value = value.slice(BASE.length) || "/";
  }
  if (!value.startsWith("/")) value = `/${value}`;
  return value;
}
