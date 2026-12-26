#!/usr/bin/env python3
"""Check the walking view's Encyclopedia shortcut with Chromium, offline.

    CHROME=/usr/bin/chromium python -B tools/check-campus-encyclopedia.py

Use the Academy Map harness for local files and camera state. Intercept the
new tab's first request at context level so Sipopedia never receives traffic.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
# Keep the real WebGL depth buffer for this test. Only reduce resolution
# and advance frames on demand so that GPU visibility results can arrive.
valley.PROBE += """
  renderer.shadowMap.enabled=false;
  renderer.setPixelRatio(.25);
  const blocker=new T.Mesh(new T.BoxGeometry(4,4,4),new T.MeshBasicMaterial());
  scene.add(blocker);
  blocker.visible=false;
  window.aimSun=(offset=0,dusk=false,obstructed=false)=>{
    lighting(dusk);
    const sun=k.sunDirection();
    Object.assign(p,{x:dusk?-22:0,z:16,yaw:Math.atan2(sun.x,-sun.z)+offset,pitch:Math.asin(sun.y)});
    p.y=stableY=nav.height(p.x,p.z);
    position(1);
    blocker.position.copy(camera.position).addScaledVector(sun,6);
    blocker.visible=obstructed;
  };
  window.sunFrame=()=>{
    position(1);
    k.frame(0,0);
    trackSun(!overhead&&!state.film&&!modal());
    renderer.render(scene,camera);
    return !encyclopedia.hidden;
  };
"""
TARGET = "https://sipopedia.com/#app/sipopedia"


def serve(route):
    if route.request.url.split("#")[0] == TARGET.split("#")[0]:
        return route.fulfill(content_type="text/html", body="<title>Local encyclopedia stub</title>")
    valley.serve(route)


def run(context):
    context.route("**/*", serve)
    context.set_default_timeout(6000)
    page = context.new_page()
    tabs, errors = [], []
    context.on("page", lambda tab: tabs.append(tab))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    find = page.locator
    link = find("a#encyclopedia")
    assert link.count() == 1 and link.is_hidden()
    find("#start").click(timeout=60000)
    find("#entry").wait_for(state="detached", timeout=60000)
    assert link.get_attribute("href") == TARGET and link.get_attribute("target") == "_blank"
    assert "Encyclopedia" in link.get_attribute("aria-label")
    assert "Encyclopedia" in link.locator("span").text_content()

    def center():
        size = page.viewport_size
        x, y = size["width"]/2, size["height"]/2
        box = link.bounding_box()
        assert box and abs(box["x"] + box["width"]/2 - x) <= 1, box
        assert abs(box["y"] + box["height"]/2 - y) <= 1, box
        assert link.evaluate("el => el.contains(document.elementFromPoint(innerWidth/2,innerHeight/2))")
        return x, y

    def open_tab(action):
        with context.expect_page() as opened:
            action()
        popup = opened.value
        popup.wait_for_load_state("domcontentloaded")
        assert popup.url == TARGET and popup.title() == "Local encyclopedia stub", popup.url
        assert popup.evaluate("window.opener === null")
        popup.close()
        assert page.url == valley.URL and context.pages == [page]

    assert link.is_hidden(), "No permanent center link"
    def aim(offset=0, dusk=False):
        page.evaluate("args => aimSun(...args)", [offset, dusk])
        page.wait_for_function("sunFrame()", timeout=45000)

    aim()
    x, y = center()
    yaw = page.evaluate("valleyTest.read().player.yaw")
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 100, y, steps=8)
    page.mouse.up()
    assert abs(page.evaluate("valleyTest.read().player.yaw") - yaw) > .05
    assert not tabs, "A look drag opened the encyclopedia"
    page.evaluate("aimSun(.75)")
    assert not page.evaluate("sunFrame()"), "Looking away must hide the link"
    page.evaluate("aimSun(0,false,true)")
    for _ in range(5):
        assert not page.evaluate("sunFrame()"), "The sun is behind a roof"
        page.wait_for_timeout(40)
    aim(.12)
    box = link.bounding_box()
    assert abs(box["x"] + box["width"]/2 - x) > 30
    assert not link.evaluate("el => el.contains(document.elementFromPoint(innerWidth/2,innerHeight/2))")
    open_tab(lambda: link.click())
    aim(0, True)
    center()
    open_tab(lambda: link.press("Enter"))
    print("Day, sunset, occlusion, aiming off center, dragging and keyboard activation passed.", flush=True)

    find("#vista").click()
    assert link.is_hidden()
    find("#interact").click()
    find("#cinema").click()
    assert link.is_hidden()
    find("#end-film").click()
    find("#options").click()
    assert find("#settings").is_visible()
    assert not link.evaluate("el => el.contains(document.elementFromPoint(innerWidth/2,innerHeight/2))")
    find("#resume").click()

    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_function("innerWidth === 390")
    aim()
    x, y = center()
    open_tab(lambda: page.touchscreen.tap(x, y))
    assert len(tabs) == 3 and not errors, (len(tabs), errors)
    print("Gate, Academy Map, film, settings and phone tap on the sun passed.")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_context(has_touch=True, service_workers="block"))
        finally:
            browser.close()
