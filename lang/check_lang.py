#!/usr/bin/env python3
"""Verify lang/en.json against the live site copy.

1. en.json must be valid JSON with no empty / TODO strings.
2. Coverage: every user-visible text node, meta description,
   aria-label / placeholder / alt / title attribute, and JS prose
   literal in the HTML/JS sources must appear (verbatim, modulo
   whitespace, tag stripping and {placeholder} substitution) in
   en.json. Anything missing is reported so the language file
   can be completed before a design consumes it.

Run:  python3 lang/check_lang.py
Exit code 0 = language file covers the site. 1 = gaps found.
"""
import html as html_lib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANG = ROOT / "lang" / "en.json"
HTML_FILES = ["index.html", "privacy.html", "support.html", "uninstall.html", "auth/index.html", "auth/return.html"]
JS_FILES = ["home.js", "faq.js", "site.js"]

# JS literals that are identifiers/selectors, not displayed text.
JS_WHITELIST = {
    "Google Chrome",   # brand name tested for, never displayed (faq.js)
    "browser app",     # FAQ search synonym group - functional, per-design (faq.js GROUPS)
    "svg path",        # querySelector argument, never displayed (home.js)
    "use strict",      # directive prologue (home.js / faq.js)
}

META_TEXT_KEYS = {
    "description",
    "og:title", "og:description", "og:image:alt",
    "twitter:title", "twitter:description", "twitter:image:alt",
}

# lang/en.json commentary fields that are not site copy.
COMMENTARY_KEYS = {"_meta", "knownWordingNote", "versionLineNote"}


def norm(s):
    s = html_lib.unescape(s or "")
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    s = re.sub(r"\s+", " ", s).strip()
    return s.strip(" -—·/!").strip()


def de_tag(s):
    return norm(re.sub(r"<[^>]+>", " ", s or ""))


def placeholders_removed(s):
    return norm(re.sub(r"\{[^}]*\}", " ", s))


def collect_lang_strings(obj, path="", skip=False):
    out = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            out += collect_lang_strings(v, f"{path}.{k}", skip or k in COMMENTARY_KEYS)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            out += collect_lang_strings(v, f"{path}[{i}]", skip)
    elif isinstance(obj, str) and not skip:
        out.append((path, obj))
    return out


def soup_audit_texts(rel):
    from bs4 import BeautifulSoup

    src = (ROOT / rel).read_text(errors="replace")
    soup = BeautifulSoup(src, "html.parser")
    texts = []

    def add(t):
        t = norm(t)
        if len(t) >= 3:
            texts.append(t)

    if soup.title:
        add(soup.title.get_text())
    for tag in soup(["script", "style", "svg"]):
        tag.decompose()
    for node in soup.find_all(string=True):
        add(str(node))
    for tag in soup.find_all(True):
        for attr in ("aria-label", "placeholder", "alt", "title"):
            if tag.get(attr):
                add(tag[attr])
        if tag.name == "meta" and tag.get("content"):
            key = tag.get("property") or tag.get("name") or ""
            if key in META_TEXT_KEYS:
                add(tag["content"])
    return texts


STR_RE = re.compile(r"""'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`""", re.S)


def js_audit_texts(rel, src):
    src = re.sub(r"/\*.*?\*/", "", src, flags=re.S)  # quoted words in comments are not UI copy
    texts = []
    for m in STR_RE.finditer(src):
        body = m.group(0)[1:-1]
        for frag in re.split(r"\$\{[^}]*\}", body):
            clean = de_tag(frag.replace("\\n", " "))
            if len(clean) < 4 or " " not in clean:
                continue
            if clean in JS_WHITELIST:
                continue
            low = clean.lower()
            if any(x in body for x in ("class=", "<div", "<span", "<svg", "aria-", "://")):
                # prose inside a template: de_tag already stripped tags;
                # still keep short clean sentences (e.g. button labels).
                if not re.search(r"[.!?]$", clean) and len(clean) > 60:
                    continue
            if any(x in clean for x in ("{", "}", "=>", "::", "querySelector", "addEventListener")):
                continue
            if re.fullmatch(r"[a-z0-9\- ]+", clean) and "-" in clean:  # class-name-like
                continue
            if clean.startswith((".", "#", "/", "(")):
                continue
            if "<" in clean or re.search(r'[a-z-]+="', clean):  # incomplete tag / attribute fragment
                continue
            if re.fullmatch(r"[\d.]+[a-z%]+\s+[\d.]+[a-z%]+(\s+[\d.]+[a-z%]+)*", clean):  # CSS lengths
                continue
            toks = clean.split()
            if toks and re.fullmatch(r"[MLHVCS][\d\-].*", toks[0]) \
                    and all(any(c.isdigit() for c in t) for t in toks):  # SVG path data
                continue
            texts.append(clean)
    return texts


def drop_number_tokens(s):
    return norm(" ".join(t for t in s.split() if not re.fullmatch(r"[\d.]+[A-Za-z%]?", t)))


def covered(cand, corpus, corpus_space, corpus_nd, standalone):
    if cand in corpus or cand in corpus_space:
        return True
    # Template numbers substituted at runtime (THOUGHTS · 21 WORDS, Page 3 of 4).
    cand_nd = drop_number_tokens(cand)
    if cand_nd and (cand_nd in corpus_nd or cand_nd in corpus_space):
        return True
    # Templates that concatenate several finished strings
    # (e.g. faq.js no-match answer) - every sentence must be covered.
    pieces = [p.strip() for p in re.split(r"(?<=[.!?])\s+", cand) if len(p.strip()) >= 4]
    if len(pieces) > 1 and all(
        p in corpus_space or p.strip(" -—·/!") in corpus_space for p in pieces
    ):
        return True
    # Adjacent one-word labels concatenated by a template (Yes/No buttons).
    words = [w for w in re.split(r"\s+", cand) if len(w) >= 2]
    return len(words) > 1 and all(w in standalone for w in words)


def main():
    problems = []

    try:
        data = json.loads(LANG.read_text())
    except Exception as e:  # noqa: BLE001
        print(f"FAIL: {LANG} is not valid JSON: {e}")
        return 1

    strings = collect_lang_strings(data)
    for path, val in strings:
        # "" is meaningful for mode notes (source data has note: "" for most modes).
        if not val.strip() and not path.endswith(".note"):
            problems.append(f"empty string at {path}")
        if re.search(r"\b(TODO|FIXME|XXX|Lorem)\b", val):
            problems.append(f"placeholder text at {path}: {val[:60]!r}")

    corpus_parts = []
    for _path, val in strings:
        corpus_parts.append(de_tag(val))
        corpus_parts.append(placeholders_removed(de_tag(val)))
    corpus = "\n".join(corpus_parts)
    # Walk-order joins let templates that render neighbouring fields
    # back-to-back (heading + subtitle, button + sub-label) match.
    corpus_space = " ".join(de_tag(v) for _p, v in strings)
    corpus_nd = " ".join(placeholders_removed(de_tag(v)) for _p, v in strings)
    standalone = {de_tag(v) for _p, v in strings if re.fullmatch(r"[A-Za-z]+", de_tag(v))}

    audit = []
    for rel in HTML_FILES:
        audit += [(rel, t) for t in soup_audit_texts(rel)]
    for rel in JS_FILES:
        audit += [(rel, t) for t in js_audit_texts(rel, (ROOT / rel).read_text(errors="replace"))]
    # auth/index.html carries its copy in an inline <script>.
    auth_src = (ROOT / "auth/index.html").read_text(errors="replace")
    script_only = re.search(r'<script type="module">(.*?)</script>', auth_src, re.S)
    if script_only:
        audit += [("auth/index.html", t) for t in js_audit_texts("auth/index.html", script_only.group(1))]

    missing = []
    seen = set()
    for src, text in audit:
        if text in seen:
            continue
        seen.add(text)
        if not covered(text, corpus, corpus_space, corpus_nd, standalone) and not covered(
            text.strip(" -—·/!"), corpus, corpus_space, corpus_nd, standalone
        ):
            missing.append((src, text))
    for src, text in sorted(missing):
        problems.append(f"missing from en.json [{src}]: {text!r}")

    print(f"language strings checked: {len(strings)}")
    print(f"source texts checked:     {len(seen)} unique")
    if problems:
        print(f"\n{len(problems)} problem(s):")
        for p in problems:
            print(f"  - {p}")
        return 1
    print("OK: en.json covers every visible string on the site.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
