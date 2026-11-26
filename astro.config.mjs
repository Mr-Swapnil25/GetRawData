import { defineConfig } from "astro/config";
export default defineConfig({
  site: "https://getrawdata.xyz",
  outDir: "./build",
  build: { inlineStylesheets: "never" },
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
