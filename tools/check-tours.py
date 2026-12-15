#!/usr/bin/env python3
"""Run the museum, winery and campus through the production tabs with Chromium and Playwright >= 1.45.

    CHROME=/usr/bin/chromium python tools/check-tours.py

Serve the checkout through Playwright. Advance the browser clock one frame
at a time so the three-second checks also work under software WebGL.
"""
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


DOCS = Path(__file__).resolve().parents[1] / "docs"
ORIGIN = "http://sip.test"
MUSEUM = "https://www.gardnermuseum.org/experience/collection/"


def serve(route):
    url = urlsplit(route.request.url)
    if url.hostname == "fonts.googleapis.com":
        return route.fulfill(body="", content_type="text/css")
    path = (DOCS / url.path.lstrip("/")).resolve()
    if path.is_dir():
        path /= "index.html"
    if url.hostname != "sip.test" or not path.is_relative_to(DOCS) or not path.is_file():
        return route.fulfill(status=404)
    route.fulfill(path=path)


def museum(page):
    frame = page.frame_locator("#isg iframe")
    find = frame.locator
    advance = page.clock.fast_forward
    find("#auto").wait_for()
    find("#loading").wait_for(state="hidden")
    assert find("#view").is_visible()
    # Keep the interaction check usable without hardware-accelerated shadows.
    find("#help").press("Enter")
    find("#quality").get_by_text("Light", exact=True).press("Enter")
    # Inspecting a visitor must leave the room and visitor pause state intact.
    entry = find("#name").text_content()
    motion = find("#motion").text_content()
    find("#meet").press("Enter")
    advance(100)
    assert find("#portraits").is_visible()
    visitors = find("#visitor-list")
    assert visitors.locator("option").count() == 36
    assert visitors.input_value() == "0"
    find("#previous-visitor").press("Enter")
    assert visitors.input_value() == "35"
    find("#next-visitor").press("Enter")
    assert visitors.input_value() == "0"
    visitors.select_option("15")
    assert "Macknight" in find("#visitor-room").text_content()
    for view in find("#visitor-tools button").all():
        view.press("Enter")
        advance(100)
        assert view.get_attribute("aria-pressed") == "true"
    page.keyboard.press("Escape")
    advance(100)
    assert find("#portraits").is_hidden() and find("#drawer").is_visible()
    assert (find("#name").text_content(), find("#motion").text_content()) == (entry, motion)
    find("#dismiss").press("Enter")
    find("#sound").press("Enter")
    assert find("#sound").get_attribute("aria-pressed") == "true"
    name, cue = find("#name"), find("#music-title")
    outside = name.text_content()
    assert cue.text_content().startswith("On Evans Way")
    find("#auto").press("p")
    advance(2950)
    assert name.text_content() == outside
    advance(50)
    assert name.text_content() == "New Wing · Lobby"
    assert cue.text_content().startswith("Light over Fenway Court")
    page.keyboard.press("p")
    advance(5000)
    assert find("#play-label").text_content() == "Resume"
    assert name.text_content() == "New Wing · Lobby"
    page.keyboard.press("p")
    advance(3000)
    assert name.text_content() == "Museum Store"
    assert cue.text_content().startswith("Light over Fenway Court")
    page.keyboard.press("b")
    assert cue.text_content().startswith("New Light")

    # Walk out through the lobby doorway and back in with no room jump.
    page.keyboard.down("Shift")
    for key, destination in [("s", outside), ("w", "New Wing · Lobby")]:
        page.keyboard.down(key)
        for _ in range(5):
            advance(90)
        page.keyboard.up(key)
        assert name.text_content() == destination
    page.keyboard.up("Shift")

    def outlook(visit, back):
        actions = find("#actions")
        note = find("#note").text_content()
        room, music = name.text_content(), cue.text_content()
        actions.get_by_text(visit, exact=True).press("Enter")
        advance(90)
        assert find("#note").text_content() != note
        assert (name.text_content(), cue.text_content()) == (room, music)
        actions.get_by_text(back, exact=True).press("Enter")
        advance(90)
        assert find("#note").text_content() == note
        assert actions.get_by_text(visit, exact=True).is_visible()

    find("#home").press("Enter")
    outlook("Park path", "Museum entrance")
    find("#actions").get_by_text("Courtyard", exact=True).press("Enter")
    advance(90)
    assert name.text_content() == "Courtyard"
    find("#actions").get_by_text("Macknight Room", exact=True).press("Enter")
    assert name.text_content() == "Macknight Room"
    outlook("Floral doorway", "West wall")
    find("#bronze").press("Enter")
    assert name.text_content() == "Diana"
    assert find(f'#actions a[href="{MUSEUM}11491"]').is_visible()
    assert cue.text_content().startswith("The Leap")
    detail = find("#actions select")
    for view in ["face", "cloth", "dog", "plinth", "whole"]:
        detail.select_option(view)
        advance(90)
    find("#actions button.accent").press("Enter")
    advance(90)
    assert "Macknight Room" in find("#place").text_content()
    assert cue.text_content().startswith("Watercolour")

    find("#explore").press("Enter")
    numbers = []
    for floor in ["First", "Second", "Third", "New Wing"]:
        find("#levels").get_by_text(floor, exact=True).press("Enter")
        numbers.extend(find("#roomList button span:first-child").all_text_contents())
    assert sorted(numbers) == [f"{n:02}" for n in range(1, 46)]
    find("#artTab").press("Enter")
    assert find("#count").text_content().startswith("1167 entries")
    find("#query").fill("Stylobate Lion")
    find("#hits button").press("Enter")
    assert find(f'#actions a[href="{MUSEUM}11436"]').is_visible()
    detail.select_option("face")
    advance(90)

    for title, number, view in [
        ("Commode", "South Wall · 15", "gifts"),
        ("Tip-Top Table", "South Wall · 22", "flowers"),
        ("Mirror", "West Wall · 16", "crest"),
        ("Pair of Candlesticks", "West Wall · 15", "right"),
        ("Console Table", "West Wall · 17", "apron"),
    ]:
        find("#explore").press("Enter")
        find("#artTab").press("Enter")
        find("#roomFilter").select_option("10")
        find("#query").fill(title)
        find("#hits button").filter(has_text=number).press("Enter")
        assert name.text_content() == title
        detail.select_option(view)
        advance(90)


def astra(page):
    page.locator("#astra-tab").press("Enter")
    find = page.frame_locator("#astra iframe").locator
    find("#a-auto").wait_for()
    assert page.locator("#isg iframe").count() == 0
    find("#a-auto").press("p")
    for title in ["The vineyard", "The basket press", "Fermentation hall",
                  "The barrel cellar", "The terrace", "Villa Solara"]:
        page.clock.fast_forward(3000)
        assert find("#a-title").text_content() == title
    assert find("#a-play-label").text_content() == "Autoplay"
    find("#a-map").press("Enter")
    assert find("#a-crew-link").count() == 0
    find("#a-cast-link").press("Enter")
    guides = find("#a-names button")
    assert guides.all_text_contents() == ["Sippy", "Roma", "Hummin"]
    for guide in guides.all():
        guide.press("Enter")
        page.clock.fast_forward(90)
        assert guide.get_attribute("aria-pressed") == "true"
        assert guide.text_content() == find("#a-hero-name").text_content()
    page.keyboard.press("Escape")
    assert find("#a-studio").is_hidden()

    # Replay the fermentation action, including its reduced-motion timing.
    find("#a-auto").press("3")
    page.clock.fast_forward(100)
    assert find("#a-title").text_content() == "Fermentation hall"
    assert "cap of grape skins" in find("#a-copy").text_content()
    find("#a-auto").press("e")
    page.clock.fast_forward(260)
    assert find("#a-act").is_disabled()
    page.clock.fast_forward(260)
    assert find("#a-act").is_enabled()
    assert find("#a-act").text_content() == "Replay action"
    find("#a-auto").press("n")
    page.clock.fast_forward(100)
    assert find("#a-title").text_content() == "The barrel cellar"


def campus(page):
    page.locator("#uni-tab").press("Enter")
    find = page.frame_locator("#uni iframe").locator
    find("#start:enabled").press("Enter")
    page.clock.run_for(60)
    find("#academies").wait_for()
    find("#loading").wait_for(state="hidden")
    assert page.locator("#uni-tab").get_attribute("aria-selected") == "true"
    assert page.locator(".scene-view iframe").count() == 1
    assert page.locator("#uni iframe").bounding_box()["height"] > 480
    find("#academies").press("Enter")
    find('[data-academy="wine"]').press("Enter")
    assert find('[data-run="wine"]').is_visible()
    assert find('[data-stop]').count() == 12
    page.locator("#isg-tab").press("Enter")
    page.locator("#isg iframe").wait_for()
    assert page.locator("#uni iframe").count() == 0


def run(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(error.stack or str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", serve)
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    page.clock.install(time=start)
    page.clock.pause_at(start + timedelta(minutes=1))
    page.goto(ORIGIN + "/#isg", wait_until="domcontentloaded")
    tabs = page.locator(".seg button[role=tab]:visible")
    assert [title.strip() for title in tabs.all_text_contents()] == [
        "World", "Cathedral", "Outline", "Village", "Heroes", "Astra", "ISG", "Uni"]
    assert page.locator(".brand .sub").text_content().upper() == "FROM AI RND OF SIP STUDIES"
    museum(page)
    astra(page)
    campus(page)
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            page = browser.new_page(viewport={"width": 390, "height": 760}, reduced_motion="reduce")
            page.set_default_timeout(90000)
            run(page)
        finally:
            browser.close()
    print("Tour tabs, timing, museum visitors, navigation, music cues, collection, object views, Astra guides, fermentation and Uni navigation passed.")
