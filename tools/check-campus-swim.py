#!/usr/bin/env python3
"""Check river entry, floating, swimming, bank stairs and recovery in Chromium.

    CHROME=/usr/bin/chromium python -B tools/check-campus-swim.py

The Academy Map harness suppresses drawing. Start each swim on dry ground,
then advance the actual walker and camera with browser input at 20 Hz.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
valley.PROBE = """
  function tickSwim(){
    walk(.05);position(.05);
    if(![p.x,p.y,p.z,...camera.position.toArray()].every(Number.isFinite))
      throw Error('Invalid river position');
  }
  window.river = {
    landings,
    bank({side,z}){
      // Avoid signposts and the edge of a stair while choosing a launch point.
      const upstream=[3,4,5,6,2.5].find(d=>[9.8,9.6,9.4].every(x=>nav.valid(side*x,z-d)));
      if(!upstream)throw Error('No clear approach to the landing at '+z);
      return z-upstream;
    },
    dry(x,z,yaw){
      if(swim.active||!nav.valid(x,z))throw Error('Invalid starting bank '+x+', '+z);
      Object.assign(p,{x,z,yaw,pitch:0,y:nav.height(x,z)});
      stableY=p.y;refresh();position(1);view.focus();
    },
    read(){
      refresh();position(1);
      const saved=JSON.parse(localStorage.getItem(key));
      return {p:{...p},active:swim.active,eye:camera.position.y,
        dry:!swim.active&&nav.valid(p.x,p.z,p.y)&&Math.abs(nav.height(p.x,p.z,p.y)-p.y)<.01,
        swimming:!!state.swimming,savedWater:!!saved.swimming,saved:saved.player};
    },
    step(n){
      for(let i=0;i<n;i++)tickSwim();
      return this.read();
    },
    drift(side){
      let passed=false;
      for(let i=0;i<4000&&swim.active&&p.z<22;i++){
        tickSwim();
        if(Math.abs(p.z-court.z)<.5){
          if(side*p.x<court.island||side*p.x>court.basin)
            throw Error('Floated outside the channel: '+JSON.stringify(p));
          passed=true;
        }
      }
      if(!passed||!swim.active||p.z<22)throw Error('Current stalled: '+JSON.stringify(p));
      p.yaw=0;
      return this.read();
    },
    approach({side,z},assist){
      for(let i=0;i<260&&swim.active;i++){
        // Swim to the foot of the stairs, then push away from the river.
        const target=side*(Math.abs(z-p.z)>.65 ? 4.7 : 10);
        // Stop before the automatic climb at |x|=5 so the button must act.
        if(assist&&side*p.x>3.95&&Math.abs(z-p.z)<.7)break;
        p.yaw=Math.atan2(target-p.x,p.z-z);
        tickSwim();
      }
      return this.read();
    }
  };
"""


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", valley.serve)
    page.set_default_timeout(6000)
    find = page.locator
    keyboard = page.keyboard

    def launch(button):
        page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
        find(button).click(timeout=60000)
        find("#entry").wait_for(state="detached", timeout=60000)
        if find("#sound").get_attribute("aria-pressed") == "true":
            find("#sound").click()
        assert not errors, errors

    def step(n=0):
        return page.evaluate("n=>river.step(n)", n)

    def wet(s):
        assert s["active"] and s["swimming"] and abs(s["p"]["y"] + 1.55) < .05, s
        assert s["p"]["y"] < s["eye"] < s["p"]["y"] + 1.5, s
        assert not errors, errors
        return s["p"]

    def dry(check_save=False):
        s = step()
        assert s["dry"] and not s["active"] and not s["swimming"], s
        if check_save:
            assert not s["savedWater"] and s["saved"] == s["p"], s
        assert not errors, errors
        return s["p"]

    def jump(x, z, yaw, touch=False):
        page.evaluate("a=>river.dry(...a)", [x, z, yaw])
        keyboard.down("w")
        if touch:
            find("#jump").tap()
        else:
            keyboard.press("Space")
        step(30)
        keyboard.up("w")
        return wet(step(5))

    def travel():
        find("#vista").click()
        find("#travel").select_option(value="Library")
        p = dry(check_save=True)
        assert abs(p["x"] - 23) < 1 and p["z"] < -30, p

    launch("#start")
    page.evaluate("river.dry(-9.8,33,Math.PI/2)")
    keyboard.down("w")
    step(15)
    keyboard.up("w")
    assert dry()["x"] <= -9.3, "Ordinary walking left the bank"
    p = jump(-9.8, 33, 1.5708)
    launch("#resume-walk")
    restored = step()
    assert restored["savedWater"], restored
    resumed = wet(restored)
    assert all(abs(p[a] - resumed[a]) < .02 for a in "xyz"), (p, resumed)
    travel()
    print("Bank jump, in-river resume and map travel passed", flush=True)

    for side in (-1, 1):
        jump(side * 3, -27.8, 3.14159, touch=side == 1)
        downstream = wet(page.evaluate("s=>river.drift(s)", side))
        keyboard.down("a")
        left = wet(step(16))
        keyboard.up("a")
        keyboard.down("d")
        right = wet(step(16))
        keyboard.up("d")
        assert left["x"] < downstream["x"] - .5 and right["x"] > left["x"] + .5
        find("#options").click()
        find("#rescue").click()
        p = dry(check_save=True)
        assert p["x"] < -10 and 30 < p["z"] < 36, p
    print("Bridge jumps, both currents, steering and rescue passed", flush=True)

    stairs = page.evaluate("river.landings")
    assert {stop["side"] for stop in stairs} == {-1, 1}
    assert len(stairs) >= 5
    jump(-3, -27.8, 3.14159)
    keyboard.press("e")
    assert find("#interact span").text_content() == "Stop assist"
    assert find("#place").text_content() == "Riverside Stall"
    step(1600)
    p = dry()
    assert p["x"] < -9 and abs(p["z"] - 29) < 1, p
    print("North bridge assist carried the swimmer to Riverside Stall", flush=True)

    choices = find('#travel optgroup[label="River stairs"] option').all_text_contents()
    assert choices == [s["name"] for s in stairs], choices
    for stop in stairs:
        side, z = stop["side"], stop["z"]
        find("#vista").click()
        find("#travel").select_option(value=stop["name"])
        p = dry(check_save=True)
        assert p["x"] * side > 9 and abs(z - p["z"]) < .05, (stop, p)
        jump(side * 9.8, page.evaluate("s=>river.bank(s)", stop), -side * 1.5708)
        keyboard.down("w")
        page.evaluate("s=>river.approach(s,false)", stop)
        keyboard.up("w")
        p = dry()
        assert p["x"] * side > 9 and abs(z - p["z"]) < 2, (stop, p)
        print("Map travel and outward stair climb passed at", stop["name"], flush=True)

    # Use the stairs in reverse, without ever requesting a jump.
    for i, stop in enumerate(stairs[:2]):
        side, z = stop["side"], stop["z"]
        page.evaluate("a=>river.dry(...a)", [side * 9.8, z, -side * 1.5708])
        keyboard.down("w")
        step(45)
        keyboard.up("w")
        wet(step())
        keyboard.down("w")
        nearby = page.evaluate("s=>river.approach(s,true)", stop)
        keyboard.up("w")
        assert nearby["active"] and abs(nearby["p"]["z"] - z) < 1, nearby
        assert find("#interact").is_enabled() and find("#interact span").text_content() == "Walk out", nearby
        if i:
            find("#interact").tap()
        else:
            keyboard.press("e")
        step(60)
        p = dry()
        assert p["x"] * side > 9 and abs(z - p["z"]) < 2, (stop, p)
    print("Walk-in stairs, E and touch exits passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(has_touch=True, reduced_motion="no-preference"))
        finally:
            browser.close()
