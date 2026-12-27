"""Smoke-test the built site with Playwright and a local Chromium browser."""

import shutil
from playwright.sync_api import expect, sync_playwright


BASE = "http://127.0.0.1:4173"


def check_home(browser, width, height):
    page = browser.new_page(
        viewport={"width": width, "height": height},
        is_mobile=width < 600,
        has_touch=width < 600,
        reduced_motion="reduce",
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(8000)
    # Keep the system clipboard and sharing applications untouched.
    page.add_init_script("""
        navigator.share = async payload => { window.shared = payload.url };
        Object.defineProperty(navigator, "clipboard", {value: {
            async writeText(text) {
                if (window.denyCopy) throw new Error("Permission denied");
                window.copied = text;
            }
        }});
    """)
    page.goto(BASE)
    find = page.locator
    expect(find(".examples-links a")).to_have_count(3)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    find(".hero-os-toggle button").last.click()
    command = find(".hero-cmd-row code")
    expect(command).to_contain_text("install.ps1")
    copy = find(".hero-cmd-row .plinth-copy")
    copy.click()
    expect(copy).to_have_class("plinth-copy is-copied")
    assert page.evaluate("window.copied") == command.text_content()
    page.evaluate("window.denyCopy = true")
    copy.click()
    expect(copy).to_have_class("plinth-copy is-failed")
    find(".hero-copy button.install-util-link").click()
    assert page.evaluate("window.shared") == "https://vicaro.tech/?platform=windows#install"

    find(".hero-primary-cta").click()
    expect(find(".os-pane code")).to_have_text(command.text_content())
    expect(find(".windows-downloads a")).to_have_count(2)
    find(".os-switch button").first.click()
    expect(command).to_contain_text("install.sh")

    find(".hero-secondary-cta").click()
    find('[aria-label="Next screen"]').click()
    find(".showcase-stage").click()
    expect(find(".tour-viewer")).to_be_visible()
    expect(find(".tour-viewer img")).to_have_attribute("src", "/showcase/work-dark.webp")
    page.wait_for_function('document.querySelector(".tour-viewer img").naturalWidth > 0')
    page.keyboard.press("Escape")
    find(".hud-bar .hud-index-btn").click()
    find('.index-row[href="/#jobs"]').click()
    expect(find("#jobs")).to_be_in_viewport()

    page.goto(BASE + "/?platform=windows#install")
    expect(find(".os-pane code")).to_contain_text("install.ps1")
    expect(find("#install")).to_be_in_viewport()
    assert not errors, errors
    page.close()
    print(f"Passed at {width} × {height}")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        chromium = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        for viewport in [(320, 640), (390, 844), (1440, 900)]:
            check_home(chromium, *viewport)
        chromium.close()
