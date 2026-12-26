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
      window.readEye = () => ({...eye, room:current});
      window.startAt = go;
      window.checkDoors = () => {
        const doors=new Set(places.flatMap(r=>r.doors.flat()));
        const failures=[];
        for(const p of doors)for(const id of [p.a,p.b]){
          const j=at(id).doors.findIndex(row=>row.includes(p));
          const x=[1,0,-1,0][j],z=[0,1,0,-1][j];
          locate(id);
          eye.x=p.x-.48*x;eye.z=p.z-.48*z;
          walk(x,z);
          if(current!==(id===p.a?p.b:p.a))failures.push([id,p.x,p.z])
        }
        return failures
      };
      window.checkRoutes = () => {
        const check=(ok,msg)=>{if(!ok)throw Error(msg)};
        // From the store, cross under the flight and through the Living Room.
        locate(42); eye.x=-56;eye.z=10;
        walk(19,0);
        check(current===47&&eye.y===1.599,'Store to Glass Walkway');
        walk(-19,0);
        check(current===42,'Return to store');
        locate(48);
        walk(0,-(eye.z-10));
        check(current===47,'Jordan Garden to Glass Walkway');
        walk(0,4);
        check(current===48,'Return to garden');
        // A rail cannot be crossed or entered halfway up. Reversing mid-slope
        // should descend continuously, without switching floors.
        for(const f of stairs){
          locate(f.lower);
          const dx=+f.alongX,dz=dx-1,base=eye.y;
          walk(5*dx,5*dz);
          check(flight===f&&eye.y>base,'Flight entry');
          walk(-dz*3,dx*3);
          check(flight===f&&eye.x<f.x2&&eye.z<f.z2,'Railing');
          walk(-5*dx,-5*dz);
          check(current===f.lower&&!flight&&eye.y===base,'Mid-flight reversal')
        }
        // Both sides of the garden overlook, including the outer column line.
        const b=overlookStairs;
        for(const dir of [-1,1])for(const offset of [-.62,0,.62]){
          locate(3);eye.x=b.x+offset;eye.z=-7.5*dir;
          walk(0,dir*7.5);
          check(Math.abs(eye.y-b.height-1.599)<.001,'Overlook');
          walk(0,dir*7.5);
          check(current===3&&eye.y===1.599&&eye.z*dir>7.4,'Return stairs')
        }
      };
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
    def move_until(forward, condition):
        key = "w" if forward else "s"
        if touch:
            contact("touchStart", sx, sy)
            contact("touchMove", sx, sy + (-30 if forward else 30))
        else:
            page.keyboard.down(key)
        try:
            frame.wait_for_function(condition, timeout=12000)
        finally:
            if touch:
                contact("touchEnd")
            else:
                page.keyboard.up(key)

    # From each stair stop, walk up and back down without the floor shortcuts.
    for lower, upper in [(44, 56), (51, 14), (14, 20)]:
        frame.evaluate("startAt", lower)
        base = eye()["y"]
        move_until(True, f"readEye().y > {base + 1}")
        assert eye()["room"] == lower
        move_until(True, f"readEye().room === {upper}")
        assert eye()["y"] > base + 4
        move_until(False, f"readEye().room === {lower}")
        assert abs(eye()["y"] - base) < .001
    frame.evaluate("startAt", 14)
    first = find("#actions").get_by_text("First floor", exact=True)
    first.tap() if touch else first.click()
    expect(find("#name")).to_have_text("West Cloister")
    assert frame.evaluate("checkDoors()") == []
    frame.evaluate("checkRoutes()")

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
