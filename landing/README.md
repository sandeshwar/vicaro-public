# Vicaro Public Website (React + Vite + SSG)

Kinetic architectural launch site, operator documentation portal, and legal/support pages for [vicaro.tech](https://vicaro.tech/), designed around Vicaro Hub (the self-hosted Rust Central Intelligence Hub at `127.0.0.1:8792`) with full build-time static site generation (SSG) for SEO, AEO, and GEO.

## Highlights

- **Installation** shares one platform selection across the homepage. Visitors can inspect scripts, download Windows installers or send a platform-specific setup link to another device.
- **Product tour** at `#console` uses screenshots with sample data, theme controls and an enlarged view.
- **Privacy** at `#topology` explains where data goes with a local model, a phone connection or a hosted API.
- **Technical details** at `#shifts`, `#jobs` and `#compare` expand on mobile. The menu links directly to each section.
- **Documentation** lives at `/docs/` with a dedicated page at `/docs/<id>/` for each guide in `lang/en.json`. Guides marked with `"example": true` also appear in the homepage examples section (`#examples`).
- **Build-Time SSG + SEO / AEO / GEO Pipeline (`scripts/prerender.mjs`):**
  - Prerenders all HTML routes with full semantic content and React `hydrateRoot` support so Googlebot, OAI-SearchBot, Claude-SearchBot, and PerplexityBot read every word without executing JavaScript.
  - Emits per-route canonicals, OpenGraph/Twitter cards (`og.png`), `max-image-preview:large, max-snippet:-1`, and `@graph` JSON-LD (`Organization`, `WebSite`, `SoftwareApplication`, `WebPage` + `SpeakableSpecification`, `HowTo`, auto-synced `FAQPage`, `CollectionPage`, `TechArticle`, `BreadcrumbList`).
  - Auto-generates and syncs `robots.txt`, `sitemap.xml`, `llms.txt`, and `llms-full.txt` into both `landing/dist/` and the repository root.

## Commands

```sh
cd landing
npm install
npm run dev        # http://localhost:5173
npm run build      # typechecks, builds client + SSR, prerenders all routes + SEO/GEO files
npm run preview    # serves dist/ on http://0.0.0.0:4173
npm run deploy:dry # builds and verifies the clean gh-pages artifact locally without pushing
npm run deploy     # builds locally and publishes the clean artifact to origin/gh-pages (no GitHub Actions)
```

## GitHub Pages Setup (Zero GitHub Actions)

1. Run `cd landing && npm run deploy` to publish the built static site (including `CNAME`, `.nojekyll`, `404.html`, all SSG routes, bespoke `og/` cards, `install.sh`, `install.ps1`, `auth/`, and `uninstall.html`) to the `gh-pages` branch.
2. In repository **Settings -> Pages -> Build and deployment**, keep Source on **Deploy from a branch**, select branch **`gh-pages`** and folder **`/ (root)`**, and save.

Verify shared language sync from the repository root:

```sh
python3 lang/check_lang.py
python3 lang/check_concept.py
```

## Homepage smoke test

With Python Playwright and Chromium installed, run `npm run build` and start
`npm run preview -- --host 127.0.0.1 --strictPort` from `landing/`. In a second
terminal in that directory run `python3 scripts/check_home.py`. The test checks
desktop and mobile layouts, platform selection, copy feedback, sharing, the
product tour and section navigation. It simulates clipboard and share calls
and never runs an installer.

With the same preview server running, use `python3 scripts/check_pages.py` to
verify documentation search, guide navigation and history, FAQ filtering and
the section links on Support, Privacy and the data deletion page.

Both deployment commands run `scripts/check_content.py` on the assembled site.
It verifies that published guide and help sections have content, FAQ answers
are present and data removal instructions point to the Hub folders. When
renaming a section, preserve existing bookmarks and update the checks.
