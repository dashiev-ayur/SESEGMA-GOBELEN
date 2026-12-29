import { defineConfig } from "astro/config";

const isProd = process.env.NODE_ENV === "production";

export default defineConfig({
  site: isProd ? "https://dashiev-ayur.github.io" : "http://localhost:4321",
  base: isProd ? "/SESEGMA-GOBELEN" : "/",
  // остальные ваши настройки (integrations и т.д.)
});
