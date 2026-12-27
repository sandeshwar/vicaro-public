import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const fromHere = (rel: string) => decodeURIComponent(new URL(rel, import.meta.url).pathname);

// Multi-page Vite build for vicaro.tech (Home, Docs Portal, Privacy, Support).
// Imports shared copy from ../lang/en.json.
export default defineConfig({
  plugins: [
    react(),
    {
      name: "docs-guide-routes",
      // Production has a prerendered entry for each guide. In dev they share one shell.
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if ("url" in req && typeof req.url === "string") {
            req.url = req.url.replace(/^\/docs\/[a-z0-9-]+\/?(?=\?|$)/, "/docs/index.html");
          }
          next();
        });
      },
    },
  ],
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
