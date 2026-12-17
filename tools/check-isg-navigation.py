#!/usr/bin/env python3
"""Exercise the ISG controls through the production shell in Chromium.

    CHROME=/usr/bin/chromium python3 tools/check-isg-navigation.py
"""
import os
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect, sync_playwright


tours = run_path(str(Path(__file__).with_name("check-tours.py")))


def serve_tour(route):
    # Only the local response skips software WebGL draws. Keep the camera,
    # hit testing, real input handlers and animation loop running.
    code = (tours["DOCS"] / "isg/tour.js").read_text(encoding="utf-8")
    before, start, after = code.rpartition("start();")
    assert start, "Update the ISG camera probe"
    probe = """
      window.readEye = () => ({...eye});
      renderMuseum = () => placeCamera(cam);
    """
    route.fulfill(body=before + probe + start + after, content_type="text/javascript")


def check(browser, touch):
    size = {"width": 412, "height": 915} if touch else {"width": 1440, "height": 900}
    page = browser.new_page(viewport=size, has_touch=touch, is_mobile=touch, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.route("**/*", tours["serve"])
    page.route("**/isg/tour.js*", serve_tour)
    if touch:
        page.add_init_script("Object.defineProperty(document,'fullscreenEnabled',{value:false})")
    page.goto(tours["ORIGIN"] + "/#isg", wait_until="domcontentloaded")
    frame = page.locator("#isg iframe").element_handle().content_frame()
    find = frame.locator
    find("#view").wait_for()
    find("#loading").wait_for(state="hidden", timeout=60000)

    def eye():
        return frame.evaluate("readEye()")

    def center(locator):
        box = locator.bounding_box()
        return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

    x, y = center(find("#view"))
    topbar = page.locator(".topbar")
    if touch:
        session = page.context.new_cdp_session(page)

        def contact(event, x=None, y=None):
            points = [] if x is None else [{"x": x, "y": y}]
            session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})

        stick = find("#stick")
        action = find("#actions .accent").first
        sx, sy = center(stick)
        assert sx < x < center(action)[0]
        action.tap()

        # Expanding the iframe and leaving it must preserve the same walk.
        before = eye()
        find("#full").tap()
        expect(topbar).to_be_hidden()
        page.keyboard.press("Escape")
        expect(topbar).to_be_visible()
        assert eye() == before

        for dx, dy in [(56, -40), (-56, 40)]:
            before = eye()
            contact("touchStart", x, y)
            contact("touchMove", x + dx, y + dy)
            contact("touchEnd")
            after = eye()
            assert (after["yaw"] - before["yaw"]) * dx > 0, (before, after)
            assert (after["pitch"] - before["pitch"]) * dy < 0, (before, after)

        contact("touchStart", sx, sy)
        for distance in (8, 16, 24, 32):
            contact("touchMove", sx, sy - distance)
        frame.wait_for_function("z => readEye().z < z - .45", arg=after["z"])
        contact("touchEnd")
    else:
        before = eye()
        find("#full").click()
        expect(topbar).to_be_hidden()
        assert frame.evaluate("document.fullscreenElement === document.documentElement")
        find("#full").click()
        expect(topbar).to_be_visible()
        assert eye() == before

        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 56, y - 40)
        page.mouse.up()
        after = eye()
        assert after["yaw"] < before["yaw"] and after["pitch"] < before["pitch"], (before, after)
        page.keyboard.down("w")
        page.keyboard.down("ArrowRight")
        frame.wait_for_function("p => readEye().z < p.z && readEye().yaw > p.yaw", arg=after)
        page.keyboard.up("ArrowRight")
        page.keyboard.up("w")
        page.keyboard.press("e")

    expect(find("#name")).to_have_text("New Wing · Lobby")
    if touch:
        # Check the busiest stop, including when all five actions fit in one row.
        find("#home").tap()
        expect(find("#name")).to_have_text("Isabella Stewart Gardner Museum")
        find("#actions").get_by_text("Courtyard", exact=True).tap()
        for width, height in [(320, 568), (915, 412), (768, 1024)]:
            page.set_viewport_size({"width": width, "height": height})
            frame.wait_for_function("w => innerWidth === w", arg=width)
            assert frame.evaluate("""() => {
                const box = id => document.getElementById(id).getBoundingClientRect();
                const pad = box('stick'), title = box('location'), actions = box('actions');
                return box('full').right <= innerWidth && box('home').right <= box('bronze').left
                    && (title.bottom <= pad.top || pad.right <= title.left)
                    && pad.right <= actions.left && actions.top > box('top').bottom;
            }"""), (width, height)
        find("#bronze").tap()
        expect(find("#stick")).to_be_hidden()
        find("#hide").tap()
        expect(find("#caption")).to_be_hidden()
        find("#hide").tap()
        expect(find("#name")).to_have_text("Diana")
        expect(find("#caption")).to_be_visible()

    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
                                     args=["--enable-unsafe-swiftshader", "--disable-dev-shm-usage"])
        check(browser, touch=False)
        check(browser, touch=True)
        browser.close()
    print("ISG desktop and touch navigation, native fullscreen and mobile fallback passed.")
