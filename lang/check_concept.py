#!/usr/bin/env python3
"""Verify the landing design adds no unshared wording.

Every user-visible string in landing/ (the React app) must either appear
verbatim in lang/en.json (the shared language file) or be listed in
ALLOWLIST below with a reason (aria labels, platform names, fallback
labels). Run after any landing change:

    python3 lang/check_concept.py

Exit code 0 = landing introduces no unshared copy. 1 = gaps found:
either move the wording into en.json or justify it in ALLOWLIST.
"""
import re
import sys
from pathlib import Path

from check_lang import covered, de_tag, norm, placeholders_removed

ROOT = Path(__file__).resolve().parent.parent
LANG = ROOT / "lang" / "en.json"
LANDING = ROOT / "landing"

# Deliberate landing-only strings. Each needs a reason; user-facing copy
# belongs in en.json instead. Format: string -> why it lives here.
ALLOWLIST = {
    # --- aria labels (screen-reader chrome, not visible copy) ---
    "Primary": "primary nav aria-label",
    "Footer": "footer nav aria-label",
    "Mobile": "mobile drawer nav aria-label",
    "Menu": "mobile menu button aria-label",
    "FAQ topics": "faq topic filter group aria-label",
    "Demo scenarios": "demo tablist aria-label",
    "Platform": "install platform toggle aria-label",
    "Audience": "use-case audience group aria-label",
    "Where the model runs": "privacy choices group aria-label",
    "Supported models": "model marquee aria-label",
    "I am here for": "hero audience group aria-label",
    # --- platform tab labels (names also used throughout en.json copy) ---
    "Windows": "platform toggle label",
    # --- fallback labels in content.ts (mirror global.* values in en.json) ---
    "Copy": "clipboard fallback label mirrors global.copyButton",
    "Copied": "clipboard fallback label mirrors global.copiedButton",
    "Skip to content": "skip-link fallback label mirrors global.skipToContent",
    # --- <noscript> fallback in landing/index.html (static shell, cannot
    # import en.json; wording mirrors landing.hero copy) ---
    "Vicaro is a personal AI assistant that runs on your computer, works across your browser and files, and follows through on recurring work. You decide what it can do on its own. Available on macOS and Windows. The optional browser extension requires Chrome 116 or newer. See": "noscript fallback paragraph (static shell)",
    "install steps": "noscript fallback link label (static shell)",
    "documentation": "noscript fallback docs link label (static shell)",
    # --- landing-only interactive showcase & FAQ bridge chrome ---
    "Frequently asked questions": "FAQ bridge section aria-label",
    "Questions about local models, privacy, safety modes, or setup?": "landing FAQ bridge prompt linking to /faq.html",
    "Read the FAQ": "landing FAQ bridge CTA button label",
    "Console preview theme": "ConsoleShowcase theme toggle aria-label",
    "What happens next": "install flow strip aria-label",
    "Verifies SHA-256 checksum": "install flow strip step 01 label",
    "Adds menu bar / tray icon": "install flow strip step 02 label",
    "Opens": "install flow strip step 03 prefix before 127.0.0.1:8792",
    "Send to desktop": "install share/mailto utility button label",
    "Install Vicaro on my computer": "mailto subject fallback for Send to desktop",
}

STR_RE = re.compile(r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`""", re.S)

KEY_NAMES = {
    "Alt", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "Backspace",
    "Control", "Delete", "End", "Enter", "Escape", "Home", "Meta",
    "PageDown", "PageUp", "Shift", "Tab", "INPUT", "TEXTAREA",
}


def plausible(clean):
    if len(clean) < 3 or clean in KEY_NAMES:
        return False
    if any(x in clean for x in ("{", "}", "=>", "::", "://")):
        return False
    if clean.startswith((".", "#", "/", "(", ",")):
        return False
    if re.fullmatch(r"[a-z0-9-]+( [a-z0-9-]+){0,3}", clean):
        return False  # class lists, ids, paths, icon names
    if re.fullmatch(r"[\d.]+[a-z% ]*", clean):
        return False  # numbers
    if "px" in clean and re.fullmatch(r"[-\d.%a-z ]+", clean):
        return False  # CSS lengths / observer root margins
    if "var(--" in clean or any(t.startswith(".") for t in clean.split()):
        return False  # inline style values
    if re.fullmatch(r"[\d.% ()-]+", clean):
        return False  # pure geometry / coordinates
    toks = clean.split()
    if toks and re.fullmatch(r"[MLHVCS][\d\-].*", toks[0]) and sum(any(c.isdigit() for c in t) for t in toks) >= max(1, len(toks) - 1):
        return False  # svg path data (allows trailing z)
    if " " not in clean:
        # Single tokens: keep only Titlecase labels (macOS, hex colours,
        # lowercase ids and $prices are filtered out here).
        return bool(re.fullmatch(r"[A-Z][A-Za-z .·/()&-]*", clean))
    if re.fullmatch(r"[a-z0-9\- ]+", clean):
        return False  # lowercase code fragments
    return True


def ts_texts(src):
    """User-facing strings from TS/TSX: string literals plus JSX text."""
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)
    texts = []
    for m in STR_RE.finditer(src):
        body = m.group(0)[1:-1]
        for frag in re.split(r"\$\{[^}]*\}", body):
            for line in frag.replace("\\n", " ").split("\n"):
                clean = de_tag(line).strip()
                if plausible(clean):
                    texts.append(clean)
    for frag in re.findall(r">([^<>{}]+)<", src):
        clean = norm(frag)
        # JSX text only: fragments spanning JS expressions (ternaries,
        # arrow functions) start with code punctuation and are dropped.
        if not clean or not (clean[0].isupper() or clean[0] == "“"):
            continue
        if any(ch in clean for ch in "()=;<>|"):
            continue
        if plausible(clean):
            texts.append(clean)
    return texts


def html_texts(rel):
    from bs4 import BeautifulSoup, Doctype

    src = (LANDING / rel).read_text(errors="replace")
    soup = BeautifulSoup(src, "html.parser")
    texts = []
    if soup.title and norm(soup.title.get_text()):
        texts.append(norm(soup.title.get_text()))
    for tag in soup(["script", "style", "svg"]):
        tag.decompose()
    for node in soup.find_all(string=True):
        if isinstance(node, Doctype):
            continue
        t = norm(str(node))
        if len(t) >= 3:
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
    corpus = "\n".join(de_tag(v) for v in strings)
    corpus_space = " ".join(de_tag(v) for v in strings)
    corpus_nd = " ".join(placeholders_removed(de_tag(v)) for v in strings)
    standalone = {de_tag(v) for v in strings if re.fullmatch(r"[A-Za-z]+", de_tag(v))}
    exact_lines = {de_tag(v) for v in strings}
    allowed = {norm(k) for k in ALLOWLIST}

    audit = [("index.html", t) for t in html_texts("index.html")]
    for path in sorted((LANDING / "src").rglob("*.ts*")):
        rel = str(path.relative_to(LANDING))
        audit += [(rel, t) for t in ts_texts(path.read_text(errors="replace"))]

    problems = []
    seen = set()
    for src_name, text in audit:
        if text in seen:
            continue
        seen.add(text)
        if text in allowed:
            continue
        if " " not in text:
            if text not in exact_lines and text.strip(" -—·/!") not in exact_lines \
                    and text not in standalone:
                problems.append((src_name, text))
            continue
        if not covered(text, corpus, corpus_space, corpus_nd, standalone) and not covered(
            text.strip(" -—·/!"), corpus, corpus_space, corpus_nd, standalone
        ):
            problems.append((src_name, text))

    print(f"landing strings checked: {len(seen)} unique")
    print(f"allowlisted chrome/aria labels: {len(allowed)}")
    if problems:
        print(f"\n{len(problems)} unshared string(s) — move to en.json or justify in ALLOWLIST:")
        for src_name, text in sorted(problems):
            print(f"  - [{src_name}] {text!r}")
        return 1
    print("OK: landing introduces no unshared wording.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
