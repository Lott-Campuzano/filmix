import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://flmx.vercel.app",
  output: "static",
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
  },
});
