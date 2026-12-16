#!/usr/bin/env python3
"""Test Quiet mode, resume and small touch layouts inside #uni.

CHROME=/usr/bin/chromium python3 -B tools/check-campus-quiet.py
The full-screen fixture runs the actual menus and simulated walking, without GPU draws.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


spec = spec_from_file_location("full", Path(__file__).with_name("check-campus-fullscreen.py"))
full = module_from_spec(spec)
spec.loader.exec_module(full)


def check(browser):
    errors = []
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True,
                            is_mobile=True, reduced_motion="no-preference")
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", full.serve)
    page.set_default_timeout(30000)
    page.goto("https://sip.test/#uni", wait_until="domcontentloaded")
    find = page.frame_locator("#uni iframe").locator

    def load(button):
        find(button + ":enabled").tap()
        find("#entry").wait_for(state="detached", timeout=60000)

    def hit(selector):
        assert find(selector).evaluate("""el=>{
          const b=el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
        }"""), (page.viewport_size, selector)

    expect(find("#entry-quiet")).not_to_be_checked()
    find("#entry-quiet").check()
    load("#start")
    expect(find("#tools-toggle")).to_be_visible()
    expect(find("#academies")).to_be_hidden()
    find("#tools-toggle").tap()
    page.keyboard.press("Escape")
    expect(find("#tools-toggle")).to_be_focused()
    expect(find("#academies")).to_be_hidden()
    for width, height in [(320,568), (360,640), (390,844), (568,320), (740,360)]:
        page.set_viewport_size({"width": width, "height": height})
        for selector in ("#interact","#tools-toggle","#fullscreen"):
            hit(selector)
        find("#tools-toggle").tap()
        for tool in ("#vista","#cinema","#academies","#journal"):
            hit(tool)
        find("#vista").tap()
        for selector in ("#travel","#guilds","#trolley","#interact"):
            hit(selector)
        find("#interact").tap()
    print("Quiet tools, focus, map hit targets and five small screens passed", flush=True)
    page.set_viewport_size({"width":390,"height":844})
    page.keyboard.press("f")
    expect(find("#pause")).to_have_accessible_name("Play film")
    find("#end-film").tap()
    page.keyboard.press("g")
    find("[data-intro]").tap()
    find("[data-run=juice]").tap()
    expect(find("#course")).to_be_visible()
    assert find("#view").evaluate("()=>valleyTest.arrive()") == "source-sort"
    expect(find("#arrival")).to_be_hidden()
    expect(find(".equipment summary")).to_be_visible()
    expect(find("[data-machine]").first).to_be_hidden()
    find(".show-tools").tap()
    expect(find("[data-machine]").first).to_be_in_viewport()
    find(".equipment summary").press("Enter")  # Collapse without skipping the lesson.
    expect(find("[data-machine]").first).to_be_hidden()
    expect(find('[data-stage="source-sort"]')).to_be_visible()
    page.keyboard.press("ArrowRight")
    assert find("#view").evaluate("()=>valleyTest.arrive()") == "source-press"
    page.keyboard.press("Escape")
    page.reload(wait_until="domcontentloaded")
    expect(find("#entry-quiet")).to_be_checked(timeout=30000)
    load("#resume-walk")
    find("#options").tap()
    expect(find("#motion")).to_be_checked()
    expect(find("#music")).to_be_disabled()
    find("#quiet").uncheck()
    expect(find("#music")).to_have_value("highland")
    expect(find("#motion")).not_to_be_checked()
    page.emulate_media(reduced_motion="reduce")
    expect(find("#motion")).to_be_checked()
    page.emulate_media(reduced_motion="no-preference")
    expect(find("#motion")).not_to_be_checked()
    find("#motion").check()
    find("#quiet").check()
    find("#quiet").uncheck()
    expect(find("#motion")).to_be_checked()
    find("#resume").tap()
    expect(find("#tools-toggle")).to_be_hidden()
    find("#academies").tap()
    expect(find("[data-continue=juice]")).to_be_visible()
    assert not errors, errors
    print("Film, guided study, restored settings, system preference and manual override passed")
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader","--disable-accelerated-2d-canvas","--disable-dev-shm-usage"])
        check(browser)
        browser.close()
