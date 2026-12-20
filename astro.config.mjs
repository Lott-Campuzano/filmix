import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// El sitio vive en GitHub Pages como proyecto: https://lott-campuzano.github.io/filmix/
// Si algún día se usa un dominio propio, basta con definir BASE_PATH="/" y SITE_URL.
export default defineConfig({
  site: process.env.SITE_URL || "https://lott-campuzano.github.io",
  base: process.env.BASE_PATH || "/filmix",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  output: "static",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
});
