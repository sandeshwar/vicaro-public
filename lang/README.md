# Shared website language file

`en.json` is the single source of truth for every user-visible word on the
Vicaro website. Designs consume it:

1. **Traditional** — the current live site (`index.html`, `privacy.html`,
   `support.html`, `uninstall.html`, `auth/index.html`).
2. **Landing** — the React + Motion app in the landing/ directory (built with Vite; it
   imports this file at build time, see landing/src/content.ts). Its new
   copy lives in the landing namespace; install steps, FAQ items, model
   endpoints and footer are reused from the home/global keys.

The designs may differ completely in layout, colour, type and imagery.
They must never differ in wording. If a sentence changes, it changes
here first, then every design is re-rendered from it.

## Files

| File | Purpose |
|---|---|
| `en.json` | All copy: meta/OG tags, nav, footer, homepage sections, replay/autonomy/model demo data, FAQ (+ panel widgets), Privacy, Support, Uninstall, Auth, and the unique wording from `llms.txt`. |
| `check_lang.py` | Verifies `en.json` still covers every visible string in the HTML/JS sources. Run it after any copy or site change. |
| `check_concept.py` | Verifies the landing app adds no unshared wording beyond `en.json` (allowlisted chrome/aria labels only). Run after any landing change. |
| `README.md` | This file. |

## Usage

Fetch the JSON and read by path. The classic site is hand-written HTML; the
landing app imports the JSON at build time (landing/src/content.ts). This
snippet is the runtime pattern for any fetch-based consumer:

```js
const lang = await fetch('/lang/en.json').then(r => r.json());
const t = (path) => path.split('.').reduce((o, k) => o?.[k], lang);

// Plain label:
btn.textContent = t('global.headerCta');

// Rich text (minimal <strong>/<em>/<code>/<a> markup): render as HTML.
el.innerHTML = t('home.hero.honestNoteHtml');

// Template with placeholders:
el.textContent = t('global.approval.autoAllowIn').replace('{seconds}', 4);
```

Top-level keys: `_meta`, `brand`, `meta` (per-page `<title>`/description/
OG/Twitter), `links` (canonical URLs), `global` (nav, footer, status and
approval labels), `home`, `privacy`, `support`, `uninstall`, `auth`,
`llms`.

`home` keys follow the page top-to-bottom: `hero`, `replay` (all three
scenarios incl. page mocks, tool chips, approval cards, stats), `worksWith`,
`ecosystem`, `autonomy` (5 modes + tasks), `models` (6 endpoints + flow
labels), `where` (site-aware tabs/panels), `beyond`, `jobs` (8 cards),
`receipts` (audit table), `console` (app replica + tiles), `compare`
(table + "where they're stronger"), `install` (3 steps + commands),
`safety`, `faq` (17 items + panel chrome + compat/model-picker widgets).

Legal/support pages are stored as ordered `sections[]` of
`blocks[]` (`p`, `ul`, `ol`, `code`, `callout`, `cta`, `summary`,
`contactBand`) so either design can restyle them without touching copy.

## Conventions

- **Verbatim.** Values are the live site's exact words at extraction
  time — including British/American mix, straight apostrophes, and the
  `Mac`-only wording on the auth page (see `auth.knownWordingNote`).
  Fix wording here, once; both designs inherit the fix.
- **`Html` suffix = rich text.** Only `<strong>`, `<em>`, `<code>` and
  `<a href>` appear. `<code>` replaces the traditional site's
  presentational `<span class="mono">` so the concept design can style
  code its own way. Render these fields with `innerHTML`; everything
  else with `textContent`.
- **`{placeholders}`** (in `{seconds}`, `{email}`, `{version}`,
  `{page}`, `{words}`, `{actions}`, `{duration}`) are substituted by
  the rendering design at runtime.
- **URLs are canonical, without tracking parameters.** `links.*` holds
  bare URLs. Append `utm_*` per placement at render time (the current
  site uses e.g. `utm_source=website&utm_medium=hero`); analytics
  placement is design, not language.
- **Structural fields ride along with labels** (`id`, `anchor`, `topic`,
  `scope`, hrefs in nav/FAQ sources) so both designs wire identical
  interactions and anchors.
- Empty `home.autonomy.modes[].note` is intentional: it mirrors the
  source data (`note: ""` for modes without a footnote).

## What is deliberately not in `en.json`

- **Design tokens** — classes, colours, icons/SVG, screenshot paths.
- **FAQ search synonyms** (`GROUPS` in `faq.js`) — functional keywords
  for the client-side matcher, not displayed text. Each design keeps
  its own matcher; the answers it searches are `home.faq.items`.
- **JSON-LD in `index.html` `<head>`** — it duplicates `meta.*` and the
  FAQ answers. Keep it that way for SEO, but generate/regenerate it
  from this file whenever copy changes so it cannot drift silently.
- **Non-website docs** — `README.md`, `SECURITY.md`, `growth/` are repo
  documents, not website copy. (`llms.txt` is included because it is
  served from the website; only its unique summary/facts are duplicated
  — see `llms.note`.)
- **Firebase config** in `auth/index.html` — credentials, not language.

## Keeping designs in sync

The live traditional site is still hand-written static HTML (no build
step, works without JavaScript, SEO-friendly). It does **not** yet read
`en.json` at runtime — wiring it that way would hide copy from crawlers
and no-JS visitors. Until/unless a build step is adopted, sync is:

1. Edit copy in `en.json` first.
2. Apply the same edit to the traditional HTML/JS.
3. Build the landing design from `en.json` keys (never hard-code strings
   that exist here — reference the key).
4. Run the checker; it must pass before merging:

   ```sh
   python3 lang/check_lang.py
   python3 lang/check_concept.py
   ```

   The checker re-extracts every visible text node, meta description,
   ARIA/placeholder/alt attribute and JS prose literal from the five
   pages and fails if any string is missing from `en.json`.

## Known quirks preserved verbatim

- Auth page copy says "Mac" in its mobile/returning states although
  Vicaro also supports Windows.
- Version `1.5.4.1` is hard-coded in `brand.version`, the footer fine
  print, and `llms.keyFacts`. On the next release, change it in
  `en.json` and in the HTML together (checker covers the HTML side).
- `meta.home` keeps separate `og*`/`twitter*` strings because the live
  `<head>` ships them separately; they may be deduplicated later in
  both the file and the `<head>` at once.
