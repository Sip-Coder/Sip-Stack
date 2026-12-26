#!/usr/bin/env python3
"""Exercise Uni jumps using Chromium, keyboard events and touch taps.

    CHROME=/usr/bin/chromium python -B tools/check-campus-jump.py

Reuse the Academy Map harness to skip WebGL draws. Advance the real walk
and camera together, leaving input handlers, terrain and saving intact.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
valley.PROBE += """
  window.filmStep = ms => {
    if(film.playing)k.time+=ms/1000;
    film.frame(performance.now()+ms);
    return [camera.position.toArray(),camera.quaternion.toArray()];
  };
  window.underBridge = z => {
    for(let x=9;x<16;x+=.125){
      if(!nav.valid(x,z))continue;
      const y=nav.height(x,z),limit=k.trolley.ceiling(x,z)-y-1.72;
      if(!(limit>.3&&limit<2.1))continue;
      Object.assign(p,{x,z,y,yaw:0,pitch:0});
      stableY=y;
      position(0);
      return limit;
    }
    throw Error('No walkable approach below trolley bridge '+z);
  };
  window.quaysideStart = x => {
    const side=Math.sign(x),z=side<0?24:23;
    for(const u of [16.65,21.65,25]){
      if(nav.valid(side*u,z))throw Error('Walkable pier or low rail deck at '+[side*u,z]);
    }
    Object.assign(p,{x,z:19.35,yaw:0,pitch:0});
    p.y=stableY=nav.height(x,p.z);
    position(0);
  };
  window.bridgeLimit = () => k.trolley.ceiling(p.x,p.z)-p.y-1.72;
  window.stairStart = x => {
    Object.assign(p,{x,z:-13.5,yaw:Math.PI/2,pitch:0});
    loadInterior();
    p.y=stableY=nav.height(p.x,p.z);
    position(0);
    return p.y;
  };
  window.jumpTest = (frames, stopOnDescent) => {
    const dt=1/60, heights=[];
    for(let i=0; i<frames; i++){
      walk(dt);
      position(dt);
      if(!nav.valid(p.x,p.z,p.y) || Math.abs(nav.height(p.x,p.z,p.y)-p.y)>.001)
        throw Error('Jump changed the pedestrian ground height or bypassed collision');
      const above=camera.position.y-p.y-1.72;
      if(!Number.isFinite(above))throw Error('Invalid camera height');
      heights.push(above);
      if(stopOnDescent && i>0 && above<heights[i-1])break;
    }
    return heights;
  };
"""


def run(page, touch):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", valley.serve)
    page.set_default_timeout(6000)
    find = page.locator
    keyboard = page.keyboard
    jump = find("#jump")

    def launch(button):
        find(button).click(timeout=60000)
        find("#entry").wait_for(state="detached", timeout=60000)
        assert not errors, errors
        assert jump.is_visible() == touch and jump.get_attribute("data-jumps") == "0"

    def step(frames=120, descent=False):
        return page.evaluate("args => jumpTest(...args)", [frames, descent])

    def count(expected):
        assert jump.get_attribute("data-jumps") == str(expected), jump.get_attribute("data-jumps")
        assert (jump.get_attribute("aria-disabled") == "true") == (expected == 2)

    def landed():
        # Allow for the 1.8 cm walking bob after moving on uneven terrain.
        assert abs(step()[-1]) < .025
        count(0)

    def double_jump(press):
        press()
        first = step(descent=True)
        count(1)
        assert jump.get_attribute("aria-label") == "Double jump"
        assert first[-1] > .1 and first[-1] < first[-2], first
        press()
        second = step(descent=True)
        count(2)
        assert second[-1] > first[-1] + .1 and second[-1] < second[-2], second
        press()
        count(2)
        falling = step(3)
        assert max(falling) <= second[-1], "Third press added lift"
        landed()
        return max(second)

    def hit_button(press):
        # Aim at the actual screen location even on the disabled third press.
        box = jump.bounding_box()
        press(box["x"] + box["width"]/2, box["y"] + box["height"]/2)

    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    launch("#start")
    # Consecutive keydowns without a keyup are genuine autorepeat in Chromium.
    keyboard.down("Space")
    assert step(6)[-1] > .1
    keyboard.down("Space")
    count(1)
    landed()
    keyboard.down("Space")
    step(3)
    count(0)
    keyboard.up("Space")
    ordinary = double_jump(lambda: keyboard.press("Space"))
    print("Held Space, double jump, third press rejection and landing passed", flush=True)

    find("#vista").click()
    keyboard.press("Space")
    assert page.evaluate("valleyTest.read().overhead")
    count(0)
    find("#interact").click()
    find("#cinema").click()
    assert find("#pause").get_attribute("aria-label") == "Pause film"
    keyboard.press("Space")
    assert find("#pause").get_attribute("aria-label") == "Play film"
    count(0)
    keyboard.press("ArrowRight")
    keyboard.press("ArrowRight")
    river = page.evaluate("filmStep(0)")
    assert find("#seek").input_value() == "12"
    assert page.evaluate("filmStep(4000)") == river
    find("#forward").press("Space")
    assert find("#seek").input_value() == "18"
    assert find("#pause").get_attribute("aria-label") == "Play film"
    find("#end-film").press("Space")
    assert abs(step(1)[0]) < .025
    print("Academy Map and film keyboard isolation passed", flush=True)

    if not touch:
        def check_clearance(limit):
            keyboard.press("Space")
            keyboard.press("Space")
            peak = max(step())
            assert 0 < peak < limit, (peak, limit)
            landed()

        for z in (-35, 23):
            check_clearance(page.evaluate("underBridge", z))
        print("Both trolley bridges kept the double jump below the ironwork")

        # Walk through both open bays on each bank, stopping under the deck.
        # At 3.45 m/s each 60-frame leg clears a half-span. Stop short of the stall.
        for x in (-23, -19.5, 19.5, 23):
            page.evaluate("quaysideStart", x)
            for key, frames, target in (("s", 60, 22.8), ("s", 60, 26.25), ("w", 120, 19.35)):
                keyboard.down(key)
                step(frames)
                keyboard.up(key)
                player = page.evaluate("valleyTest.read().player")
                assert abs(player["z"] - target) < .01, (x, target, player)
                if target == 22.8:
                    limit = page.evaluate("bridgeLimit()")
                    # The rail deck descends toward the tunnel mouth.
                    assert 0 < limit < (.7 if abs(x) == 23 else 1.8), (x, limit)
                    check_clearance(limit)
        print("Walked both ways under all four Quayside bays and stayed below the deck on double jumps")
        assert jump.is_hidden()
        print("Keyboard controls without a desktop jump button passed", flush=True)
        assert not errors, errors
        return
    page.set_viewport_size({"width": 390, "height": 844})

    def tap():
        hit_button(page.touchscreen.tap)

    double_jump(tap)
    find("#options").click()
    find("#motion").check()
    find("#resume").click()
    reduced = double_jump(tap)
    assert 0 < reduced < ordinary, (reduced, ordinary)
    print("Phone taps and reduced-motion arc passed", flush=True)

    # Cross the crest of the bridge and reverse before reaching the railing.
    find("#vista").click()
    find("#travel").select_option(value="Bridge")
    crest = page.evaluate("valleyTest.read().level")
    for direction in ("wd", "sa"):
        for key in direction:
            keyboard.down(key)
        tap()
        heights = step(56)
        for key in direction:
            keyboard.up(key)
        assert max(heights) > .1
        count(0)
        landed()
        level = page.evaluate("valleyTest.read().level")
        if direction == "wd":
            assert level < crest - .05, (crest, level)
        else:
            assert abs(level - crest) < .01, (crest, level)
    print("Downhill and uphill bridge landings passed", flush=True)

    # Save by leaving the page mid-jump, then resume on the same patch of ground.
    find("#options").click()
    find("#motion").uncheck()
    find("#resume").click()
    find("#view").focus()
    before = page.evaluate("valleyTest.read().player")
    keyboard.down("w")
    keyboard.press("Space")
    assert step(10)[-1] > .1
    count(1)
    keyboard.up("w")
    moved = page.evaluate("valleyTest.read().player")
    assert moved["z"] < before["z"] - .2
    page.reload(wait_until="domcontentloaded", timeout=60000)
    launch("#resume-walk")
    resumed = page.evaluate("valleyTest.read()")
    assert resumed["player"] == moved == resumed["saved"]
    assert abs(resumed["eye"] - resumed["level"] - 1.72) < .025
    assert max(map(abs, step(12))) < .025
    count(0)
    assert not errors, errors
    print("Movement, ground height and resume after a mid-jump save passed")

    # The glasshouse stairs have their own floor above the valley terrain.
    # Check both directions, including a rapid second jump without a frame
    # in between (two taps can land in one frame on slower phones).
    for x, key, sign in [(37, "w", 1), (43, "s", -1)]:
        start = page.evaluate("stairStart", x)
        keyboard.down(key)
        keyboard.press("Space")
        keyboard.press("Space")
        count(2)
        assert max(step(82)) > .8
        keyboard.up(key)
        landed()
        end = page.evaluate("valleyTest.read().level")
        assert (end - start) * sign > 1, (start, end)
    assert not errors, errors
    print("Rapid double jumps up and down the glasshouse stairs passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            for touch in (False, True):
                page = browser.new_page(has_touch=touch, reduced_motion="no-preference")
                run(page, touch)
                page.close()
        finally:
            browser.close()
