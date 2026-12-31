import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    lib: {
      entry: resolve(__dirname, "src/content/content.ts"),
      name: "WebTableSnapContent",
      formats: ["iife"],
      fileName: () => "content.js",
    },
  },
});
