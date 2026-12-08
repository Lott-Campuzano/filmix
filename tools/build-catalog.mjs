#!/usr/bin/env node
/* Regenera assets/catalog.js desde assets/catalog.json. */

import { writeCatalogJs } from "./catalog.mjs";

try {
  const data = await writeCatalogJs();
  console.log(`assets/catalog.js actualizado · ${data.assets.length} assets · ${data.categories.length} categorías`);
} catch (error) {
  console.error("No se pudo generar el catálogo:", error.message);
  process.exit(1);
}
