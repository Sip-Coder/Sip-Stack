#!/usr/bin/env python3
"""Exercise Follow path controls, arrival bubbles and sound cues in Chromium.

    CHROME=/usr/bin/chromium python tools/check-arrival.py

Reuse the Academy Map test server and fixed-step walk. Chromium runs the HUD,
timers and CSS animations in real time. We mute the speaker, so this checks
the call to the soundscape, not the audible mix or the rendered WebGL scene.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
valley.PROBE += """
  const overlay = document.getElementById('arrival');
  const cues = window.arrivalTest = {
    pops:0, bursts:[], muted:() => !audio.enabled(),
    pace(expected) {
      const dt=.04;
      // The first waypoint can coincide with the start. Measure a full
      // step on a clear stretch of the real route, in metres per second.
      for(let i=0;i<4;i++){
        const {x,z}=p;
        const clear=!auto || Math.hypot(route[0].x-x,route[0].z-z)>.3;
        walk(dt);
        if(!clear)continue;
        const speed=Math.hypot(p.x-x,p.z-z)/dt;
        if(Math.abs(speed-expected)>.0001)
          throw Error('Expected '+expected+' m/s, got '+speed);
        return;
      }
      throw Error('No clear route segment');
    },
    look(axis,sign,id='bridge') {
      const before=p[axis], path=route;
      this.pace(6.9);
      this.pace(6.9);
      if(!auto || route!==path || destination?.id!==id)
        throw Error('Looking interrupted Follow path');
      if((p[axis]-before)*sign<.07)
        throw Error('Arrow did not change '+axis+' in the requested direction');
      this.trail();
    },
    release() {
      const {yaw,pitch}=p;
      walk(.04);
      if(!auto || Math.abs(yaw-p.yaw)+Math.abs(pitch-p.pitch)>.01)
        throw Error('Camera snapped back on arrow release');
    },
    facingStudent() {
      const {x,z}=scene.getObjectByName('Water student').position;
      return !auto && !destination && Math.cos(p.yaw-Math.atan2(x-p.x,p.z-z))>.99;
    },
    trail() {
      const mesh=scene.getObjectByName('Bubble trail'), g=mesh.geometry;
      const {anchor,span}=g.attributes;
      if(!mesh.visible || !g.instanceCount || g.instanceCount!==route.length)
        throw Error('Missing route markers');
      if(g.index.count!==8*6)throw Error('Expected eight bubbles per step');
      for(let i=0;i<route.length;i++){
        const here=route[i],next=route[i+1]||here;
        const error=Math.hypot(here.x+span.getX(i)-next.x,
          here.y+span.getY(i)-next.y,here.z+span.getZ(i)-next.z);
        if(error>.0001 || anchor.getW(i)!==route.length-i)
          throw Error('Bubble gap or misplaced finish at '+i);
      }
    },
    manual() {
      if (!keys.has('w') || auto || destination?.id !== 'stall')
        throw Error('Expected a manual walk to the stall');
      for (let i=0; destination && i<150; i++) walk(.075);
      refresh();
      return active?.id;
    }
  };
  const playPop = audio.pop.bind(audio);
  audio.pop = () => { cues.pops++; playPop(); };
  new MutationObserver(() => {
    if (overlay.hidden || !overlay.classList.contains('burst')) return;
    const panel = document.querySelector('#walks.live[open]')?.getBoundingClientRect();
    const box = overlay.getBoundingClientRect();
    cues.bursts.push({
      particles:overlay.querySelectorAll('.drop,.spark').length,
      visible:box.width>0 && box.height>0 && box.left>=0 && box.right<=innerWidth &&
        box.top>=0 && box.bottom<=innerHeight &&
        (!panel || box.right<=panel.left || box.bottom<=panel.top)
    });
  }).observe(overlay, {attributes:true, attributeFilter:['class']});
"""


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", valley.serve)
    page.set_default_timeout(6000)
    find = page.locator
    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    find("#start").click(timeout=60000)
    find("#entry").wait_for(state="detached", timeout=60000)
    assert not errors, errors
    speaker = find("#sound")
    if speaker.get_attribute("aria-pressed") == "true":
        speaker.click()
    assert page.evaluate("arrivalTest.muted()")
    overlay = find("#arrival")
    assert overlay.count() == 1 and overlay.is_hidden()

    def check(expected, label, reduced=False):
        if expected:
            page.wait_for_function("n => arrivalTest.bursts.length >= n", arg=expected)
            overlay.wait_for(state="hidden")
            assert not page.evaluate("valleyTest.read().visible"), label
        bursts, pops = page.evaluate("[arrivalTest.bursts, arrivalTest.pops]")
        assert len(bursts) == pops == expected, (label, bursts, pops)
        if bursts:
            assert bursts[-1]["visible"], (label, bursts[-1])
            assert (bursts[-1]["particles"] == 0) == reduced, (label, bursts[-1])
        assert overlay.evaluate("el => el.hidden && !el.classList.contains('burst')"
                                " && !el.querySelector('.spark,.drop')"), label
        assert page.evaluate("arrivalTest.muted()"), label
        assert not errors, errors
        print(label, "passed", flush=True)

    # No celebratory cue for cancelling directions or backing out of the map.
    find("#academies").click()
    find("#walks [data-mystery]").click()
    assert page.evaluate("valleyTest.read().visible")
    page.evaluate("arrivalTest.trail()")
    find("#cancel").click()
    find("#vista").click()
    find("#interact").click()
    check(0, "Stop directions and Return to walk")

    # The unguided route from the gate to the stall follows the river road.
    find("#directions").click()
    page.keyboard.down("w")
    page.evaluate("arrivalTest.pace(3.45)")
    assert page.evaluate("arrivalTest.manual()") == "stall"
    page.keyboard.up("w")
    check(1, "Manual arrival")

    find("#interact").click()
    for action in ("accept", "continue"):
        find(f'#story [data-action="{action}"]').press("Enter")
    find("#directions").click()
    find("#follow").click()
    page.evaluate("arrivalTest.pace(6.9)")
    find("#follow").click()
    page.evaluate("arrivalTest.pace(0)")
    find("#follow").click()
    page.evaluate("arrivalTest.pace(6.9)")
    for key in "wasd":
        page.keyboard.press(key)
        info = page.evaluate("valleyTest.read()")
        assert not info["auto"] and info["destination"] == "bridge", key
        find("#follow").click()
    for key, axis, sign in (("ArrowLeft", "yaw", -1), ("ArrowRight", "yaw", 1),
                            ("ArrowDown", "pitch", -1), ("ArrowUp", "pitch", 1)):
        page.keyboard.down(key)
        page.evaluate("args => arrivalTest.look(...args)", [axis, sign])
        page.keyboard.up(key)
        page.evaluate("arrivalTest.release()")
    # A sustained look through the last waypoint must still face the guide.
    page.keyboard.down("ArrowRight")
    assert page.evaluate("valleyTest.arrive()") == "bridge"
    page.keyboard.up("ArrowRight")
    assert page.evaluate("arrivalTest.facingStudent()")
    check(2, "Follow path at 2x, arrow look, WASD interruption and arrival")

    find("#vista").click()
    find("#pins button").filter(has_text="Library").evaluate("pin => pin.click()")
    check(3, "Academy Map pin")

    find("#academies").click()
    find('#walks [data-academy="tea"]').click()
    find('#walks [data-run="tea"]').click()
    find("#options").click()
    pending = page.evaluate("valleyTest.read()")
    assert not pending["auto"] and pending["observe"] == "leaf-tips"
    find("#resume").click()
    find("#follow").click()
    # Looking by drag is also independent of the automatic movement.
    yaw = page.evaluate("valleyTest.read().player.yaw")
    page.mouse.move(500, 320)
    page.mouse.down()
    page.mouse.move(625, 320, steps=3)
    page.evaluate("arrivalTest.pace(6.9)")
    page.mouse.up()
    assert page.evaluate("valleyTest.read().player.yaw") < yaw - .1
    for key, axis, sign in (("ArrowLeft", "yaw", -1), ("ArrowRight", "yaw", 1),
                            ("ArrowDown", "pitch", -1), ("ArrowUp", "pitch", 1)):
        page.keyboard.down(key)
        page.evaluate("args => arrivalTest.look(...args)", [axis, sign, "leaf-tips"])
        page.keyboard.up(key)
    assert page.evaluate("valleyTest.arrive()") == "leaf-tips"
    assert find("#walks.live").is_visible()
    check(4, "Guided arrival beside an open tea lesson")
    page.keyboard.press("Enter")
    page.keyboard.down("ArrowRight")
    page.evaluate("arrivalTest.look('yaw',1,'leaf-roll')")
    assert page.evaluate("valleyTest.arrive()") == "leaf-roll"
    # A held look key must not immediately skip the next lesson.
    page.keyboard.down("ArrowRight")
    page.keyboard.up("ArrowRight")
    assert find('#walks [data-stage="leaf-roll"]').is_visible()
    check(5, "Lesson-to-lesson 2x pace and uninterrupted arrow look")
    find("#walks .head [data-dismiss]").click()

    find("#options").click()
    find("#motion").check()
    find("#resume").click()
    find("#vista").click()
    find("#travel").select_option(value="Source")
    check(6, "Reduced-motion menu arrival", reduced=True)


def check_touch_look(page):
    """Swipe the actual canvas on foot and while following a route."""
    page.route("**/*", valley.serve)
    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    page.locator("#start").tap(timeout=60000)
    page.locator("#entry").wait_for(state="detached", timeout=60000)
    page.set_default_timeout(6000)
    session = page.context.new_cdp_session(page)

    def swipe(dx, dy):
        size = page.viewport_size
        x, y = size["width"] // 2, size["height"] // 2
        before = page.evaluate("valleyTest.read()")
        for event, points in (("touchStart", [{"x": x, "y": y}]),
                              ("touchMove", [{"x": x + dx, "y": y + dy}]),
                              ("touchEnd", [])):
            session.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
        after = page.evaluate("valleyTest.read()")
        a, b = before["player"], after["player"]
        assert (b["yaw"] - a["yaw"]) * dx > 0, (dx, a, b)
        assert (b["pitch"] - a["pitch"]) * dy < 0, (dy, a, b)
        assert (a["x"], a["z"]) == (b["x"], b["z"])
        assert after["auto"] == before["auto"]

    swipe(64, -48)
    swipe(-64, 48)
    page.set_viewport_size({"width": 844, "height": 390})
    # Already at Mira. Start a real leg to Theo, cancel, then get directions.
    assert page.locator("#directions").is_hidden()
    page.locator("#interact").tap()
    page.locator('[data-lead="mentor"]').tap()
    page.locator("#cancel").tap()
    page.locator("#directions").tap()
    page.locator("#follow").tap()
    assert page.evaluate("valleyTest.read().auto")
    swipe(64, -48)
    swipe(-64, 48)
    page.evaluate("arrivalTest.pace(6.9)")
    page.close()
    print("Portrait and landscape touch look and continued 2x walking passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            check_touch_look(browser.new_page(has_touch=True, is_mobile=True, viewport={"width": 390, "height": 844}))
            run(browser.new_page(reduced_motion="no-preference"))
        finally:
            browser.close()
