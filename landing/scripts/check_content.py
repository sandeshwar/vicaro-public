"""Verify the public sections and data warnings in the assembled Pages site."""

import sys
from pathlib import Path

from bs4 import BeautifulSoup


# Keep the published anchors independent of en.json so deleting source content
# and rebuilding cannot silently invalidate a bookmark or drop an entire guide.
SECTIONS = {
    "privacy.html": "short what see permissions google connect goes stored site controls children changes contact",
    "support.html": "install connect model long-tasks access google uninstall safety contact",
    "meta-data-deletion.html": "disconnect copies server help",
    "uninstall.html": "cleanup data feedback reinstall",
    "docs/overview/": "central-hub surfaces-table",
    "docs/quickstart/": "install-helper first-sign-in connect-surfaces",
    "docs/models/": "supported-endpoints qos-classes",
    "docs/workspaces/": "isolation hybrid-memory charters",
    "docs/automation/": "choosing-automation honest-coverage shadow-mode briefings",
    "docs/governance/": "five-modes needs-you reversals prompt-injection-truth",
    "docs/phone-access/": "enabling-phone peer-gate device-approvals",
    "docs/mcp-skills/": "mcp-hosts external-mcp skills",
    "docs/plugins/": "adding-plugins marketplaces connected-services",
    "docs/backups/": "start-backups restore-backups backup-privacy",
    "docs/observability/": "hash-chain traces-health",
    "docs/chrome-surface/": "chrome-permissions chrome-capabilities",
    "docs/track-prices/": "price-source price-prompt price-test",
    "docs/compare-vendors/": "vendor-tabs vendor-prompt vendor-review",
    "docs/meeting-tasks/": "notes-workspace notes-prompt notes-review",
}
FAQ = """ecosystem compat safe mistake inject servers signin account model cursor logins
         console plugins services backup terminal asleep uninstall cost open"""

# These details can disappear even if the surrounding section still exists.
DISCLOSURES = {
    "privacy.html": {
        "google": ("account name and email", "model endpoint"),
        "connect": ("oauth.vicaro.tech", "tokens"),
    },
    "faq.html": {
        "faq-backup-panel": ("recovery code", "nobody can replace"),
        "faq-inject-panel": ("prompt injection", "Ask first"),
        "faq-servers-panel": ("Connect with Vicaro", "token exchange"),
    },
    "meta-data-deletion.html": {"copies": ("permanently", "backups", "model provider")},
    "uninstall.html": {"data": ("permanent", "backups", "recovery code")},
}


def read_page(site, route):
    path = site / route
    if path.is_dir():
        path /= "index.html"
    return BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")


def check_content(site):
    errors = []
    pages = {route: read_page(site, route) for route in [*SECTIONS, "faq.html"]}
    for route, anchors in SECTIONS.items():
        page = pages[route]
        for anchor in anchors.split():
            block = page.find(id=anchor)
            content = block.select("p, li, td, a, pre code, .docs-callout") if block else []
            if not any(el.get_text(strip=True) for el in content):
                errors.append(f"{route}#{anchor} is missing or empty")

    faq = pages["faq.html"]
    for name in FAQ.split():
        answer = faq.select_one(f"#faq-{name}-panel .faq-panel-inner")
        if answer:
            for sources in answer.select(".faq-src-links"):
                sources.decompose()
        if not answer or not answer.get_text(strip=True):
            errors.append(f"Missing FAQ answer for {name}")

    for route, sections in DISCLOSURES.items():
        for anchor, terms in sections.items():
            block = pages[route].find(id=anchor)
            if not block:
                continue  # Already reported as a missing section or answer.
            text = " ".join(block.stripped_strings).casefold()
            for term in terms:
                if term.casefold() not in text:
                    errors.append(f"Review {route}#{anchor} for missing disclosure: {term}")

    if not pages["privacy.html"].select_one('#controls a[href$="/meta-data-deletion.html"]'):
        errors.append("Privacy controls must link to the Facebook and Instagram deletion guide")

    # Deletion instructions must point at the Hub data folders, never their parents.
    for route, anchor in [("support.html", "uninstall"), ("uninstall.html", "data")]:
        paths = {el.get_text(strip=True) for el in pages[route].select(f"#{anchor} code")}
        for folder in ["~/Library/Application Support/Vicaro", r"%LOCALAPPDATA%\Vicaro"]:
            suffix = "/helper" if folder.startswith("~") else r"\helper"
            if folder in paths or folder + suffix not in paths:
                errors.append(f"{route}#{anchor} must identify the Hub data folder {folder + suffix}")

    if errors:
        raise SystemExit("\n".join(errors))
    print("Verified published sections, FAQ answers and Hub data folders.")


if __name__ == "__main__":
    check_content(Path(sys.argv[1]))
