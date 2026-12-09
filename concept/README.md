# Vicaro concept site — a tiny local OS in the browser

An experimental second version of vicaro.tech, built from the mockup
references in `../mockups/`. Where the traditional site is a scrolling
page, this one is a **paper-and-ink desktop**: a Files sidebar, draggable
windows, a taskbar, and a live diagram of the Vicaro Helper machine.
Everything is interactive — windows open/focus/minimize/maximize/drag,
demos replay, the autonomy dial and model-flow actually work, FAQ has
working search + widgets — and all copy comes from `../lang/en.json`,
so the two designs cannot drift apart wording-wise.

## Run it

There is **no build step**. Serve the repo root and open `/concept/`:

```sh
python3 -m http.server 8088
# http://localhost:8088/concept/
```

(`fetch('../lang/en.json')` needs HTTP — opening the file directly will
hit the boot error state, which links back to the classic site.)

## Files

| File | Role |
|---|---|
| `index.html` | OS chrome skeleton: menu bar, sidebar, desktop, taskbar |
| `os.js` | Window manager (open/focus/minimize/close/maximize/drag/taskbar) — no copy, no content knowledge |
| `app.js` | Content renderers: one builder per window, all strings from `../lang/en.json` |
| `concept.css` | Paper/ink sketch styling over the site's existing fonts (`../assets/fonts/`) |

Navigation (single-stage OS): one focused app at a time, no overlapping
windows, no taskbar buttons. A slim **dock** holds 5: Home, Demo (scrolls
the home toy into view), Machine, Install, Ask (opens the launcher).
Everything else lives in the **Spotlight launcher** (menu-bar Ask or
`Ctrl/Cmd+K` — type to filter all 25 windows, up/down + Enter) and the full
grouped list in the **Vicaro menu**. Menu bar is brand menu, workspace
switcher, Ask, Classic site. The taskbar is a status line (open file +
version), not window management. Chapters are deep-linkable: `#/autonomy`,
`#/install`, `#/faq`. Cross-links that point at classic pages
(`support.html#install`, `/privacy.html`, `#safety`) open the matching
concept window instead of leaving the OS.

Home is a **working toy**, not marketing scroll: type a task, watch tool
chips, Allow/Deny the exact-argument approval card, get the receipt.
Runs reuse the replay scenario strings; the workspace chip + memory line
reuse the workspaces strings (Executive never recalls strict-isolation
facts). The machine diagram lights up per step as the live architecture
view. The replay demos sit below the toy as watch-only examples (no
autoplay).

## Theming: change the look from `:root` only

All visual decisions live as CSS custom properties at the top of
`concept.css`. A retheme is a `:root`-only edit — no file scanning:

| Group | Tokens | Example |
|---|---|---|
| Palette | `--paper`, `--paper-2`, `--paper-3`, `--ink`, `--ink-2`, `--muted`, `--line`, `--amber`, `--amber-deep`, `--blue`, `--ok` | point `--amber` at a new accent |
| Surfaces | `--surface-bright`, `--on-ink`, `--console-bg`, `--console-panel`, `--console-muted`, `--console-ink`, `--callout-bg`, `--compare-hi`, `--filled-bg`, `--term-dim` | dark mode = flip these |
| State | `--danger`, `--danger-deep`, `--ok-bg`, `--bad-bg`, `--info-bg`, `--warn-ink` | status colors in one place |
| Borders | `--bw-hair/thin`, `--bw`, `--bw-thick`, `--bw-focus`, `--bw-accent` | `--bw-thick: 3px` thickens every window frame |
| Radii | `--radius-sm/md/pill/circle`, `--sketch`, `--sketch-sm` | `--sketch: 8px` = straight corporate corners |
| Shadows | `--shadow`, `--shadow-sm`, `--shadow-lg`, `--shadow-drag` | `--shadow: none` flattens the OS |
| Spacing/layout | `--space-*`, `--win-pad(-mobile)`, `--card-pad`, `--stage-pad(-mobile)`, `--win-max`, `--dock-w(-mobile)` | density in one block |
| Layers | `--z-boot/dialog/menu/bar/rail` | fix overlap wars here |
| Type | `--fs-10` … `--fs-29`, `--fs-code`, `--fs-chapter` (exact ramp) | bump `--fs-14` once, all body copy follows |
| Art | `--art-wood/hi/lo`, `--art-fur/hi/lo`, `--art-platy/hi/lo`, `--art-tail`, `--art-leaf/mid/lo`, `--art-stem`, `--art-tank/hi/lo`, `--art-steel`, `--art-red/cream/beak/rust` | recolor the machine illustration from `:root` |

The machine SVG lives in `app.js` (artwork) but carries no look
authority: a commented mapping block in `concept.css` re-points its
`fill`/`stroke` attributes at the tokens above via attribute
selectors (presentation attributes always lose to CSS), so the JS
never needs touching. SVG `<text>` sizes/positions stay with the
artwork — composition, not theme — as do `font-weight`,
`letter-spacing` and `line-height`, which are next if a second
typeface lands.

Translucency is derived, not duplicated: hairlines, dashed rules,
hover washes and soft shadows use
`color-mix(in srgb, var(--ink) N%, transparent)` (and `white` /
`paper-2` / `amber` variants), so moving `--ink` re-tints every
hairline automatically. There are zero hex codes and zero `rgba()`
outside `:root`, enforced by inspection.

Out of scope on purpose: `font-weight`, `letter-spacing` and
`line-height` are not tokenized, and the machine SVG's `<text>`
sizes/positions stay with the artwork (composition, not theme).
Dark mode is one block (`html[data-theme="dark"]`, right before the
responsive section): it flips the paper/ink/surface/state tokens,
points `--shadow-ink` at black, and gives the launcher veil an
explicit dark value. Everything else — including all
`color-mix()` translucents, the machine art (mapped), and the
console (already dark) — follows automatically. The menu-bar sun/moon
button toggles it; the OS default follows
`prefers-color-scheme`, and the choice persists in
`localStorage` next to the workspace and open window
(`vicaro.concept.v1`: `{ws, win, theme}`).

Verified 2026-12-09: `node --check` clean, `lang/check_lang.py` green,
19/19 headless-Chrome interaction checks green, screenshot before/after
the tokenization is visually identical, and overriding 7 tokens live
(`--paper`, `--paper-2`, `--paper-3`, `--ink`, `--line`, `--amber`,
`--amber-deep`) rethemes the whole OS. Two deliberate micro-
normalizations along the way: `border-radius: 9px` → `8px` on
`vp-fold`/`vp-tool`/`monitor-log` (unifies the small-radius scale),
and `--shadow-sm` kept as the original soft shadow. To go bolder,
flip `--shadow-sm` to a hard offset or `--sketch` to straight corners.

## Why not Gatsby (yet)

The repo deploys to GitHub Pages from the root with no build step, and
the concept must live alongside the traditional site at `/concept/`.
Adopting Gatsby now would require a CI build pipeline plus
`pathPrefix` plumbing before the first window ever opens — build pain
with no user-visible payoff at this stage. This app is therefore plain
static HTML/CSS/JS, but deliberately component-shaped: `os.js` windows
have the same `register(def) → open(id)` shape as React components,
and each builder in `app.js` is a self-contained renderer keyed to
`en.json`. When the concept becomes the primary site (or a build
pipeline exists anyway), porting to Gatsby is mechanical:
`Window` ← `os.js`, one component per builder, `en.json` imported
directly. Revisit if/when: MDX/blog content, many routes needing code
splitting, or image pipelines become requirements.

## Command Center layer (today + roadmap)

A second Files group, **Command Center**, reflects the product's
direction from the private repo (`docs/VISION.md`,
`docs/COMMAND_CENTER_SPEC.md`, phases 1–7):

- **Menu-bar workspace switcher** — Executive (All) default, Personal,
  ExampleCo, Product Alpha, Client: Acme (strict/NDA). Switching
  updates the Files breadcrumb, status bar, machine-diagram caption,
  capture badges, and the memory inspector's scoping (Executive never
  recalls strict-isolation facts — demoed, not just described).
- **`capture.mdx`** (Next release) — type a brain-dump or tap a sample
  (voice note, screenshot, highlight, forwarded email); it triages
  into a workspace-badged draft (Task/Project/Memory/Calendar) you
  confirm into the captured list.
- **`workspaces.mdx`** (Next release) — workspace cards with privacy
  class + mounts, activation, and the hybrid-memory inspector.
- **`agents.mdx`, `monitors.mdx`, `costs.mdx`, `briefing.mdx`**
  (On the roadmap) — department org chart under a Chief of Staff with
  QA loop, monitors with a working Shadow Mode toggle, cost ledger
  with a daily-cap slider + circuit-breaker states, and the daily
  executive briefing. All stamped roadmap — the machine window also
  gained a dashed **Hub + Edge** box (Phase 7) linking to **`roadmap.mdx`**,
  the phase timeline + surfaces (desktop companion, mobile, plugins).
- `ecosystem.mdx`'s roadmap card now opens `roadmap.mdx`.

Copy lives in `lang/en.json` under `future` (incl. `future.note`
explaining the status key). Nothing roadmap is worded as shipped.

## Deliberate deviations from the mockups

- No invented claims: stars, Linux, "open-ish", "100% private" stay out;
  stamps use `home.hero.meta` wording instead.
- "Ollama & Claude" machine box is split into local vs hosted lanes
  (`home.models` endpoints) — Claude is not a local model.
- Machine diagram is live HTML, not the raster illustration, so boxes
  are clickable and captions (incl. the current autonomy mode and model
  endpoint line) update as you play with the dials. The hedgehog mascot
  is not yet drawn — pending a brand decision on mascots vs the blue-V logo.
- Auth window is a UI-state demo (Google button opens the real
  `../auth/` page); Privacy/Support/Uninstall render from the same
  `lang/*.sections` blocks as the classic pages.

State persists across reloads: workspace, open window and theme
(`localStorage`, `vicaro.concept.v1`). Precedence is deep link >
persisted window > home, and every window switch syncs `#/<id>` to
the URL (replaceState, no history spam), so reload and back-button
restore the same window.

## Verify

```sh
node --check concept/os.js
node --check concept/app.js
python3 lang/check_lang.py    # classic site still matches en.json
python3 lang/check_concept.py # concept adds no unshared wording
```

## Still open (deliberate)

- Auth window stays a stub (button opens the real `../auth/` page).
- Playground classifies into the 3 replay scenarios, falling back to
  the inbox flow for anything else.
- `font-weight` / `letter-spacing` / `line-height` untokenized;
  machine SVG text geometry stays with the artwork.
- Gatsby port still deferred — zero-build still holds.
- `lang/en.json` version strings (`1.5.4.1` in 3 places) update
  together with the HTML on the next release (checker covers HTML).
