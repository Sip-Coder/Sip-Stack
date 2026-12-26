"""Exercise the real #uni iframe with native fullscreen and the mobile fallback.

CHROME=/usr/bin/chromium python3 tools/check-campus-fullscreen.py
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)


def serve(route):
    url = urlsplit(route.request.url)
    if url.hostname != "sip.test" or url.path == "/characters/route.js":
        return route.fulfill(body="", content_type="text/css" if url.hostname != "sip.test" else "text/javascript")
    # Exercise the production controls and player state without WebGL draws.
    valley.serve(route)


def check(browser, native):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    page.route("**/*", serve)
    if not native:
        page.add_init_script("Object.defineProperty(document,'fullscreenEnabled',{value:false})")
    page.goto("https://sip.test/#uni")
    menu = page.locator(".topbar")
    campus = page.frame_locator("#uni iframe")
    screen = campus.locator("#fullscreen")

    def expanded():
        expect(screen).to_have_accessible_name("Exit full screen")
        expect(menu).to_be_hidden()
        assert screen.evaluate("() => !!document.fullscreenElement") == native
        assert screen.evaluate("() => [innerWidth,innerHeight]") == list(page.viewport_size.values())

    expect(screen).to_have_accessible_name("Full screen")
    screen.tap()
    expanded()
    page.set_viewport_size({"width": 844, "height": 390})
    expanded()
    campus.locator("#start").tap()
    campus.locator("#entry").wait_for(state="detached", timeout=60000)
    player = screen.evaluate("() => valleyTest.read().player")
    screen.tap()
    expect(menu).to_be_visible()
    assert screen.evaluate("() => valleyTest.read().player") == player

    page.set_viewport_size({"width": 320, "height": 568})
    campus.locator("#cinema").tap()
    screen.tap()
    expanded()
    if native:
        screen.evaluate("() => document.exitFullscreen()")
    else:
        page.keyboard.press("Escape")
    expect(menu).to_be_visible()
    expect(campus.locator("#film")).to_be_visible()
    screen.tap()
    expanded()
    page.evaluate("location.hash='astra'")
    expect(menu).to_be_visible()
    expect(page.locator("#uni iframe")).to_have_count(0)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
        check(browser, native=True)
        check(browser, native=False)
        browser.close()
