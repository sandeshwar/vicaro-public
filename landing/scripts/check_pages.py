"""Regression checks for the production documentation and help pages."""

import shutil
from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:4173"


def check_docs(page):
    # /docs/ used to show Overview, so old section links must still find it.
    for section in ["central-hub", "surfaces-table"]:
        page.goto(BASE + "/docs/#" + section)
        expect(page).to_have_url(BASE + "/docs/overview/#" + section)
        expect(page.locator("#" + section)).to_be_in_viewport()
    page.goto(BASE + "/docs/#backups")
    expect(page).to_have_url(BASE + "/docs/backups/")
    page.goto(BASE + "/docs/#first-sign-in")
    expect(page.locator("#first-sign-in")).to_be_in_viewport()

    page.goto(BASE + "/docs/")
    expect(page.locator("h1")).to_have_text("Documentation")
    expect(page.locator(".docs-sec h2").first).to_contain_text("Install Vicaro Hub")
    search = page.locator(".guide-search input")
    search.fill("Track a price drop")
    page.locator('.guide-list a[href="/docs/track-prices/"]').click()
    expect(page.locator("h1")).to_have_text("Track a price drop")

    # Paging with a filter used to change the address but leave the old article visible.
    search.fill("Track a price drop")
    page.locator(".docs-pager-btn.is-next").click()
    expect(page).to_have_url(BASE + "/docs/compare-vendors/")
    expect(page.locator("h1")).to_have_text("Compare vendors")
    expect(page).to_have_title("Compare vendors | Vicaro Docs")
    page.go_back()
    expect(page.locator("h1")).to_have_text("Track a price drop")
    page.go_forward()
    expect(page.locator("h1")).to_have_text("Compare vendors")
    if page.locator(".guide-picker").is_visible():
        page.locator(".guide-picker").select_option("quickstart")
        expect(page.locator("h1")).to_have_text("Quickstart")


def check_faq(page):
    page.goto(BASE + "/faq.html")
    page.get_by_role("button", name="Pricing", exact=True).click()
    expect(page.locator("#faq-cost")).to_be_visible()
    expect(page.locator("#faq-model")).to_have_count(0)
    page.locator('input[type="search"]').fill("unmatched-search-term")
    expect(page.locator(".faq-support")).to_have_attribute("href", "/support.html")
    page.locator(".faq-none button").click()
    page.locator('input[type="search"]').fill("Google account")
    page.locator("#faq-account button").click()
    expect(page.locator("#faq-account button")).to_have_attribute("aria-expanded", "true")
    expect(page.locator("#faq-account-panel")).to_contain_text("email link")


def check_contents(page, path, anchor):
    page.goto(BASE + path)
    picker = page.locator(".legal-picker")
    if picker.is_visible():
        picker.locator("summary").click()
    page.locator(f'.legal-toc a[href="#{anchor}"]:visible').click()
    expect(page).to_have_url(BASE + path + "#" + anchor)
    section = page.locator("#" + anchor)
    expect(section).to_be_in_viewport()
    assert section.bounding_box()["y"] >= page.locator(".hud-bar").bounding_box()["height"]
    assert not picker.evaluate("element => element.open")
    assert page.evaluate("document.body.scrollWidth <= innerWidth")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        for width, height in [(320, 640), (390, 844), (1440, 900)]:
            page = browser.new_page(
                viewport={"width": width, "height": height},
                is_mobile=width < 600,
                has_touch=width < 600,
                reduced_motion="reduce",
            )
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_default_timeout(8000)
            check_docs(page)
            check_faq(page)
            check_contents(page, "/support.html", "model")
            check_contents(page, "/privacy.html", "goes")
            check_contents(page, "/meta-data-deletion.html", "copies")
            assert not errors, errors
            print(f"Passed at {width} × {height}")
            page.close()
        browser.close()
