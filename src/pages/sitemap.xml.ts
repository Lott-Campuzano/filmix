import type { APIRoute } from "astro";
import { assets, catalog } from "../lib/catalog";

const base = "https://flmx.vercel.app";
const pages = ["/", "/catalogo", "/fuentes", "/gracias", "/como-funciona", "/legal", "/pedir"];
const updated = catalog.updated || new Date().toISOString().slice(0, 10);

const urls = [
  ...pages.map((path) => ({ loc: base + path, priority: path === "/" ? "1.0" : "0.8" })),
  ...assets.map((asset) => ({ loc: `${base}/recurso/${asset.id}`, priority: "0.6" })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${updated}</lastmod>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

export const GET: APIRoute = () =>
  new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
