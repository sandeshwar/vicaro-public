# Vicaro Public Website (React + Vite + SSG)

Kinetic architectural launch site, operator documentation portal, and legal/support pages for [vicaro.tech](https://vicaro.tech/), designed around Vicaro Helper (the self-hosted Rust Central Intelligence Hub at `127.0.0.1:8792`) with full build-time static site generation (SSG) for SEO, AEO, and GEO.

## Highlights

- **Minimal Architectural HUD + Full-Screen Swiss Index Overlay** with monochrome Web UI brand mark, live desktop scroll telemetry, and dot-in-circle pointer cursor.
- **100svh WebGL Aurora + Precision Drafting Reticle Hero** pairing a domain-warped GLSL aurora shader, 2D canvas coordinate overlay, monumental typography (`CHATBOTS TALK. VICARO EXECUTES.`), and a Hub-first bottom plinth bar with OS-detected 1-line install copy and documentation link.
- **Pinned 3-Stage Scroll Theater (`#shifts`)** on desktop (clean stacked flow on mobile/tablet) covering the Central Hub Conduit, 24-Hour Honest Coverage SVG Chronograph with hatched sleep-gap reporting, and the Sovereign Workspace Vault with SHA-256 audit seal.
- **Daylight Inversion Manifesto + Interactive Job Ledger (`#jobs`)** with six full-width expanding job rows always rendered in semantic HTML for non-JS search and AI crawlers.
- **Live Data-Sovereignty X-Ray (`#topology`)** letting visitors inspect the exact physical boundary across Local Model, Phone PWA (LAN/Tailscale), and Hosted API paths plus all six shipped surfaces.
- **Radical Honesty Scorecard + Roadmap Horizon (`#compare`, `#roadmap`)** stating where Vicaro wins decisively and where cloud agents win first, plus explicitly badged roadmap architecture (`R1` to `R4`).
- **Multi-Page Operator Portal:** Dedicated user documentation (`/docs/` + 10 canonical `/docs/<id>/` guide pages), Privacy (`/privacy.html`), and Support (`/support.html`).
- **Build-Time SSG + SEO / AEO / GEO Pipeline (`scripts/prerender.mjs`):**
  - Prerenders all 14 HTML routes with full semantic content and React `hydrateRoot` support so Googlebot, OAI-SearchBot, Claude-SearchBot, and PerplexityBot read every word without executing JavaScript.
  - Emits per-route canonicals, OpenGraph/Twitter cards (`og.png`), `max-image-preview:large, max-snippet:-1`, and `@graph` JSON-LD (`Organization`, `WebSite`, `SoftwareApplication`, `WebPage` + `SpeakableSpecification`, `HowTo`, auto-synced 17-item `FAQPage`, `CollectionPage`, `TechArticle`, `BreadcrumbList`).
  - Auto-generates and syncs `robots.txt`, `sitemap.xml`, `llms.txt`, and `llms-full.txt` into both `landing/dist/` and the repository root.

## Commands

```sh
cd landing
npm install
npm run dev        # http://localhost:5173
npm run build      # typechecks, builds client + SSR, prerenders 14 routes + SEO/GEO files
npm run preview    # serves dist/ on http://0.0.0.0:4173
npm run deploy:dry # builds and verifies the clean gh-pages artifact locally without pushing
npm run deploy     # builds locally and publishes the clean artifact to origin/gh-pages (no GitHub Actions)
```

## GitHub Pages Setup (Zero GitHub Actions)

1. Run `cd landing && npm run deploy` to publish the built static site (including `CNAME`, `.nojekyll`, `404.html`, all 14 SSG routes, bespoke `og/` cards, `install.sh`, `install.ps1`, `auth/`, and `uninstall.html`) to the `gh-pages` branch.
2. In repository **Settings -> Pages -> Build and deployment**, keep Source on **Deploy from a branch**, select branch **`gh-pages`** and folder **`/ (root)`**, and save.

Verify shared language sync from the repository root:

```sh
python3 lang/check_lang.py
python3 lang/check_concept.py
```
