#!/usr/bin/env python3
"""Walk the campus and complete both spritz recipes in a fresh Chromium profile.

    CHROME=/usr/bin/chromium python tools/check-campus.py

Playwright serves the checkout locally. Only the test response for campus.js
is instrumented. It advances the real walking and collision code in fixed
steps without drawing WebGL frames. This checks gameplay, not GPU speed,
visual quality, human wayfinding or real-world completion time.
"""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


DOCS = Path(__file__).resolve().parents[1] / "docs"
URL = "http://sip.test/campus/"
ACADEMIES = (
    "water juice milk wine beer spirits coffee tea kombucha health protein "
    "energy carbonated fermented regional"
).split()

# Leave the application and all its object placement and storage logic intact.
# Only start a walk through the normal Follow path button. No teleportation.
PROBE = """
  window.campusTest = {
    go, state, target: story.target,
    arrive() {
      if (!auto) throw new Error('Follow path did not start');
      let n = 0;
      for (; auto && n < 5000; n++) {
        walk(.075);
        if (!nav.valid(p.x, p.z, p.y)) throw new Error('Left walkable ground');
      }
      if (auto) throw new Error('Stuck on path to ' + destination.id);
      refresh();
      return [active?.id, n * .075];
    }
  };
"""


def serve(route):
    url = urlsplit(route.request.url)
    path = (DOCS / url.path.lstrip("/")).resolve()
    if path.is_dir():
        path /= "index.html"
    if url.hostname != "sip.test" or not path.is_relative_to(DOCS) or not path.is_file():
        return route.fulfill(status=404)
    if path == DOCS / "campus/campus.js":
        code = path.read_text(encoding="utf-8")
        start, marker, end = code.rpartition("requestAnimationFrame(render);")
        assert marker and "renderer.render(scene,camera);" in start, "Update test probe"
        start = start.replace("renderer.render(scene,camera);", "")
        return route.fulfill(body=start + PROBE + end, content_type="text/javascript")
    route.fulfill(path=path)


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", serve)
    page.set_default_timeout(60000)
    find = page.locator
    dialog = find("#story")

    def ready(resume=False):
        find("#start:enabled").wait_for()
        assert find("#resume-walk").is_enabled() == resume
        assert not page.evaluate("!!window.campusTest")
        if not resume:
            page.evaluate("window.dispatchEvent(new Event('blur'))")
            assert page.evaluate("localStorage.getItem('sip-equip.uni.v1')") is None
        if resume:
            find("#start").click()
            find('#new-walk [value="cancel"]').click()
            assert find("#resume-walk").is_enabled()
        find("#resume-walk" if resume else "#start").click()
        find("#entry").wait_for(state="detached", timeout=60000)
        find("#loading").wait_for(state="hidden", timeout=60000)
        assert not errors, errors
        assert page.evaluate("!!window.campusTest")

    def quest():
        return page.evaluate("campusTest.state.quest")

    def reload_and_check():
        saved = page.evaluate("campusTest.state")
        page.reload(wait_until="domcontentloaded")
        ready(resume=True)
        assert page.evaluate("campusTest.state") == saved

    def actions(sequence):
        for key in sequence.split():
            dialog.locator(f'[data-action="{key}"]').press("Enter")

    def retry(key):
        before = quest()
        actions(key)
        assert dialog.get_by_role("alert").is_visible(), key
        assert quest() == before, key

    transit = 0

    def visit(place):
        nonlocal transit
        assert not dialog.is_visible()
        if place in ACADEMIES:
            find("#journal").click()
            actions(f"tab-fields note-{place} go-{place}")
        elif page.evaluate("campusTest.target()") == place:
            find("#directions").click()
        else:
            # Optional stops and out-of-order clues have no objective arrow.
            page.evaluate("id => campusTest.go(id)", place)
        find("#follow").click()
        arrived, seconds = page.evaluate("campusTest.arrive()")
        transit += seconds
        assert arrived == place, (place, arrived)
        find("#interact").click()
        assert dialog.is_visible(), place

    def finish_map():
        actions("draw")
        retry("link-orchard")
        actions("link-citrus continue")
        assert quest()["linked"]

    page.goto(URL, wait_until="domcontentloaded")
    ready()
    assert page.evaluate("campusTest.target()") == "stall"
    initial = quest()
    visit("service")
    assert not dialog.locator('[data-action="water"]').count()
    actions("continue")

    # Investigate before taking the order. Reload with an unfinished clue.
    visit("library")
    actions("overlay")
    reload_and_check()
    assert quest()["overlay"] and not quest().get("linked")
    find("#interact").click()
    finish_map()
    find("#options").click()
    find("#rescue").click()
    assert quest()["linked"] and page.evaluate("campusTest.target()") == "stall"
    assert "chef" in find("#interact").inner_text().lower()

    for finish in ("peel", "juice"):
        transit = 0
        if finish == "juice":
            # A reset places the student back at the university gate.
            page.evaluate("campusTest.go('stall')")
            find("#follow").click()
            assert page.evaluate("campusTest.arrive()")[0] == "stall"
        find("#interact").click()
        actions("accept continue")
        visit("bridge")
        retry("downstream")
        actions("upstream")
        retry("falls")
        actions("channel report continue")
        visit("cellar")
        retry("grain")
        actions("grapes")
        retry("read")
        actions("rotate rotate")
        retry("toward")
        actions("away continue")
        if finish == "juice":
            visit("library")
            actions("overlay")
            finish_map()
        assert page.evaluate("campusTest.target()") == "leak"
        visit("leak")
        retry("roots")
        actions("pipe send continue")
        visit("aroma")
        actions("tray-1")
        retry("coriander")
        actions("tray-2 tray-0 juniper close")
        assert quest()["matched"] == "Juniper"
        visit("citrus")
        actions("bloom fruit juice peel collect continue" if finish == "peel"
                else "bloom fruit peel juice collect continue")
        assert quest()["citrus"] == finish
        visit("lab")
        retry("tea")
        actions("rooibos continue")
        visit("service")
        actions("water blend fizz1 fizz3 fizz2 pour serve")
        assert ("fragrant" if finish == "peel" else "tart") in dialog.text_content()
        actions("continue")
        visit("leak")
        assert "Water test pending" in dialog.text_content()
        actions("continue")
        visit("stall")
        actions("claim recipe")
        q = quest()
        assert q["water"] and q["base"] == "rooibos" and q["fizz"] == 2
        assert q["served"] and q["reward"] and page.evaluate("campusTest.target()") is None
        assert "Lemon " + finish in dialog.text_content()
        actions("close")
        print(f"Served lemon {finish} and unlocked recipe in {transit:.1f} simulated walking seconds"
              " (excludes puzzles and reading)", flush=True)

        if finish == "peel":
            for academy in ACADEMIES:
                visit(academy)
                assert dialog.locator("figure svg").is_visible(), academy
                actions("fields close")
            assert sorted(quest()["academy"]) == sorted(ACADEMIES)
            reload_and_check()
            find("#journal").click()
            actions("tab-fields")
            assert dialog.locator(".entries svg").count() == 15
            page.keyboard.press("Escape")
            find("#options").click()
            find("#reset").click()
            assert quest()["reward"]
            find("#reset").click()
            assert quest() == initial, quest()
            print("Walked to all 15 academy exhibits, checked journal and reset", flush=True)
    page.reload(wait_until="domcontentloaded")
    find("#start").click()
    find("#start-over").click()
    find("#entry").wait_for(state="detached", timeout=60000)
    assert quest() == initial
    assert page.evaluate("campusTest.state.reduced")
    assert page.evaluate("JSON.parse(localStorage.getItem('sip-equip.uni.v1')).quest") == initial
    print("Confirmed restart returned to the gate and preserved motion settings", flush=True)
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(reduced_motion="reduce"))
        finally:
            browser.close()
