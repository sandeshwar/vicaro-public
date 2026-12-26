import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const fromHere = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname);

// Multi-page Vite build for vicaro.tech (Home, Docs Portal, Privacy, Support).
// Imports shared copy from ../lang/en.json.
export default defineConfig({
  plugins: [react()],
  base: "/",
  build: {
    assetsDir: "landing-assets",
    rollupOptions: {
      input: {
        main: fromHere("./index.html"),
        docs: fromHere("./docs/index.html"),
        faq: fromHere("./faq.html"),
        privacy: fromHere("./privacy.html"),
        metaDeletion: fromHere("./meta-data-deletion.html"),
        support: fromHere("./support.html"),
      },
    },
  },
  server: {
    host: "0.0.0.0",
    fs: { allow: [".."] },
  },
  preview: {
    host: "0.0.0.0",
    port: 4173,
  },
});
