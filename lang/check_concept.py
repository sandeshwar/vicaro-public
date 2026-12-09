#!/usr/bin/env python3
"""Verify the concept design adds no unshared wording.

Every user-visible string in concept/ must either appear verbatim in
lang/en.json (the shared language file) or be listed in ALLOWLIST below
with a reason (window chrome, file identifiers, artwork labels, error
states). Run after any concept change:

    python3 lang/check_concept.py

Exit code 0 = concept introduces no unshared copy. 1 = gaps found:
either move the wording into en.json or justify it in ALLOWLIST.
"""
import html as html_lib
import re
import sys
from pathlib import Path

from check_lang import (
    META_TEXT_KEYS,
    covered,
    de_tag,
    norm,
    placeholders_removed,
)

ROOT = Path(__file__).resolve().parent.parent
LANG = ROOT / "lang" / "en.json"
CONCEPT = ROOT / "concept"
JS_FILES = ["os.js", "app.js"]
HTML_FILES = ["index.html"]

# Deliberate concept-only strings. Each needs a reason; user-facing copy
# belongs in en.json instead. Format: string -> why it lives here.
ALLOWLIST = {
    # --- window chrome (OS furniture, not website copy) ---
    "Close window": "window traffic-light aria-label",
    "Toggle theme": "menubar theme toggle aria-label",
    "Active workspace": "workspace switcher title tooltip",
    "Open a window": "launcher dialog aria-label",
    "Reset windows": "Vicaro menu maintenance action",
    "Classic site": "cross-design switch label (both directions)",
    # --- boot / error states (concept shell, not site content) ---
    "Couldn’t load the language file": "boot failure notice (shown only when en.json itself is unreachable)",
    "The concept design reads all of its copy from lang/en.json. Serve the repo root over HTTP (e.g. python3 -m http.server) and reload.": "boot failure instructions",
    "Open the classic site": "boot failure fallback action",
    "Starting the local workspace…": "boot loading line",
    # --- concept navigation chrome (concept IA, never on the classic site) ---
    "Demo": "dock destination label",
    "Machine": "dock destination label",
    "Trash": "menu group heading (mirrors the classic sidebar file)",
    "Desktop": "desktop region aria-label",
    "Ask Vicaro (Ctrl+K)": "global shortcut hint on the menu/launcher buttons",
    # --- file identifiers (structure, not prose; mirror the repo) ---
    "home.mdx": "window file id",
    "local-machine.mdx": "window file id",
    "ecosystem.mdx": "window file id",
    "autonomy.mdx": "window file id",
    "models.mdx": "window file id",
    "where.mdx": "window file id",
    "beyond.mdx": "window file id",
    "jobs.mdx": "window file id",
    "activity.jsonl": "window file id",
    "console.mdx": "window file id",
    "compare.mdx": "window file id",
    "install.sh": "window file id",
    "safety.mdx": "window file id",
    "faq.mdx": "window file id",
    "capture.mdx": "window file id",
    "workspaces.mdx": "window file id",
    "agents.mdx": "window file id",
    "monitors.mdx": "window file id",
    "costs.mdx": "window file id",
    "briefing.mdx": "window file id",
    "roadmap.mdx": "window file id",
    "privacy.md": "window file id",
    "support.md": "window file id",
    "uninstall.md": "window file id",
    "sign-in.md": "window file id",
    "MDX": "file-type badge",
    "MD": "file-type badge",
    "SH": "file-type badge",
    "JSONL": "file-type badge",
    # --- machine illustration labels (artwork, like its palette) ---
    "BROWSER": "machine art label",
    "AUTOMATION": "machine art label",
    "LOCAL MACHINE": "machine art label",
    "(macOS / Windows)": "machine art sublabel",
    "RUN LOCAL": "machine art lever sign",
    "MCP BRIDGE": "machine art label",
    "SHELL EXEC": "machine art label",
    "PERSISTENT DB": "machine art label",
    "Your computer": "machine art caption",
    "Chrome side panel": "machine art caption (short form of the ecosystem card heading)",
    "Your files and your browser, in the same turn.": "machine art caption (beyond heading)",
    "Files, shell & two-way MCP": "machine art caption (short form of the ecosystem card heading)",
    "You decide where it stops.": "machine art caption (autonomy heading)",
    "Pick the model. See where your data goes.": "machine art caption (models heading)",
    "Receipts, not vibes.": "machine art caption (receipts heading)",
    "OLLAMA · HOSTED": "machine art caption (corrected form of the mockup garden label)",
}

STR_RE = re.compile(r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`""", re.S)

# KeyboardEvent.key values and directives: code, never copy.
KEY_NAMES = {
    "Alt", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "Backspace",
    "Control", "Delete", "End", "Enter", "Escape", "Home", "Meta",
    "PageDown", "PageUp", "Shift", "Tab",
}
CODE_STRINGS = {"use strict"}


def js_texts(src):
    """User-facing prose from JS string literals, one text node at a time.

    Template literals are split on newlines first so multi-line SVG/HTML
    yields per-node candidates (e.g. one machine-art label each) instead
    of one unmatchable blob.
    """
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)  # comments are not UI copy
    texts = []
    for m in STR_RE.finditer(src):
        body = m.group(0)[1:-1]
        for frag in re.split(r"\$\{[^}]*\}", body):
            for line in frag.replace("\\n", " ").split("\n"):
                clean = de_tag(line).strip()
                if clean in KEY_NAMES or clean in CODE_STRINGS:
                    continue  # event keys / directives are code
                # lowercase-only token runs are class lists, not prose
                if re.fullmatch(r"[a-z0-9-]+( [a-z0-9-]+){0,3}", clean or ""):
                    continue
                if len(clean) < 4 or " " not in clean:
                    # single tokens: keep only plausible labels (UPPER / Titlecase words)
                    if not re.fullmatch(r"[A-Z][A-Za-z .·/()&-]*", clean or ""):
                        continue
                    if len(clean or "") < 2 or "://" in clean:
                        continue
                    texts.append(clean)
                    continue
                low = clean.lower()
                if any(x in body for x in ("class=", "<div", "<span", "<svg", "aria-", "://")):
                    if not re.search(r"[.!?]$", clean) and len(clean) > 60:
                        continue
                if any(x in clean for x in ("{", "}", "=>", "::", "querySelector", "addEventListener")):
                    continue
                if re.fullmatch(r"[a-z0-9\- ]+", clean) and "-" in clean:
                    continue
                if clean.startswith((".", "#", "/", "(")):
                    continue
                if "<" in clean or re.search(r'[a-z-]+="', clean):
                    continue
                if re.fullmatch(r"[\d.]+[a-z% ]*", clean):
                    continue
                toks = clean.split()
                if toks and re.fullmatch(r"[MLHVCS][\d\-].*", toks[0]) \
                        and all(any(c.isdigit() for c in t) for t in toks):
                    continue
                texts.append(clean)
    return texts


def html_texts(rel):
    from bs4 import BeautifulSoup

    src = (CONCEPT / rel).read_text(errors="replace")
    soup = BeautifulSoup(src, "html.parser")
    texts = []
    if soup.title and norm(soup.title.get_text()):
        texts.append(norm(soup.title.get_text()))
    for tag in soup(["script", "style", "svg"]):
        tag.decompose()
    from bs4 import Doctype
    for node in soup.find_all(string=True):
        if isinstance(node, Doctype):
            continue  # <!doctype html> is markup, not copy
        t = norm(str(node))
        if len(t) >= 2:
            texts.append(t)
    for tag in soup.find_all(True):
        for attr in ("aria-label", "placeholder", "alt", "title"):
            if tag.get(attr):
                texts.append(norm(tag[attr]))
    return texts


def main():
    import json

    data = json.loads(LANG.read_text())
    strings = []

    def walk(o):
        if isinstance(o, dict):
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
        elif isinstance(o, str):
            strings.append(o)

    walk(data)
    corpus_parts = []
    for val in strings:
        corpus_parts.append(de_tag(val))
        corpus_parts.append(placeholders_removed(de_tag(val)))
    corpus = "\n".join(corpus_parts)
    corpus_space = " ".join(de_tag(v) for v in strings)
    corpus_nd = " ".join(placeholders_removed(de_tag(v)) for v in strings)
    standalone = {de_tag(v) for v in strings if re.fullmatch(r"[A-Za-z]+", de_tag(v))}
    allowed = {norm(k) for k in ALLOWLIST}
    exact_lines = {de_tag(v) for v in strings}

    audit = []
    for rel in HTML_FILES:
        audit += [(rel, t) for t in html_texts(rel)]
    for rel in JS_FILES:
        src = (CONCEPT / rel).read_text(errors="replace")
        audit += [(rel, t) for t in js_texts(src)]

    problems = []
    seen = set()
    for src, text in audit:
        if text in seen:
            continue
        seen.add(text)
        if text in allowed:
            continue
        if " " not in text:
            # Single words must match a whole language line exactly —
            # substring coincidence ("Demo" inside another word) proves nothing.
            if text not in exact_lines and text.strip(" -—·/!") not in exact_lines \
                    and text not in standalone:
                problems.append((src, text))
            continue
        if not covered(text, corpus, corpus_space, corpus_nd, standalone) and not covered(
            text.strip(" -—·/!"), corpus, corpus_space, corpus_nd, standalone
        ):
            problems.append((src, text))

    print(f"concept strings checked: {len(seen)} unique")
    print(f"allowlisted chrome/art/file ids: {len(allowed)}")
    if problems:
        print(f"\n{len(problems)} unshared string(s) — move to en.json or justify in ALLOWLIST:")
        for src, text in sorted(problems):
            print(f"  - [{src}] {text!r}")
        return 1
    print("OK: concept introduces no unshared wording.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
