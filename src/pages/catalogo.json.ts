import type { APIRoute } from "astro";
import { assets, categoryFor, authorName, licenseOf, sourceName } from "../lib/catalog";

export const GET: APIRoute = () => {
  const payload = {
    updated: new Date().toISOString().slice(0, 10),
    assets: assets.map((asset) => {
      const license = licenseOf(asset);
      return {
        id: asset.id,
        title: asset.title,
        category: asset.category,
        categoryName: categoryFor(asset.category).name,
        origin: asset.origin ?? "local",
        author: authorName(asset),
        sourceName: sourceName(asset),
        source: asset.source ?? null,
        license: asset.license,
        licenseName: license.name,
        licenseShort: license.short,
        files: asset.files ?? [],
      };
    }),
  };

  return new Response(JSON.stringify(payload), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
