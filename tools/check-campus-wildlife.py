#!/usr/bin/env python3
"""Check moving river discoveries and their field notes with a mouse and touch.

    CHROME=/usr/bin/chromium python3 tools/check-campus-wildlife.py

The Academy Map harness skips rendering. Restore a swimmer near each animal
and aim the normal camera, then let real pointer events select the subject.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)

# Each approach is relative to the moving animal. Keep the viewer on the
# open-water side so a bank, landing or companion doesn't cover the target.
CASES = [
    ("Canada goose", 2.4, 1.4, "chinstrap"),
    ("Koi", 1.3, 2, "carp"),
    ("Atlantic salmon", 2.5, 1, "salmon"),
    ("Manta ray", 2.4, 2, "plankton"),
    ("Harbor seal", -2.3, -1, "whiskers"),
]

valley.PROBE += """
  window.wildlifeTest = {
    tick(t, reduced=false){
      state.reduced=reduced;
      k.time=t;
      k.frame(t,.08);
      // Copy the values now. Some animals expose their position via getters.
      return explore.all().filter(s=>s.aquatic).map(({name,x,y,z,w,h,d})=>{
        if(![x,y,z,w,h,d].every(Number.isFinite)||Math.min(w,h,d)<=0)
          throw Error('Invalid animal bounds: '+name);
        return [name,x,y,z];
      });
    },
    aim([name,dx,dz]){
      const s=explore.all().find(entry=>entry.aquatic&&entry.name===name);
      state.swimming=true;
      Object.assign(p,{x:s.x+dx,z:s.z+dz});
      swim.restore();
      if(!swim.active)throw Error('Not swimming');
      p.yaw=Math.atan2(s.x-p.x,p.z-s.z);
      p.pitch=Math.atan2(s.y-swim.eye(),Math.hypot(s.x-p.x,s.z-p.z));
      refresh();
      position(1);
      return [p.x,p.y,p.z];
    }
  };
"""


def run(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", valley.serve)
    page.set_default_timeout(6000)
    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    find = page.locator
    find("#start").click(timeout=60000)
    find("#entry").wait_for(state="detached", timeout=60000)
    assert not errors, errors

    first = page.evaluate("wildlifeTest.tick(0)")
    for t in (.4, 1, 1.8):
        moved = page.evaluate("t=>wildlifeTest.tick(t)", t)
        for name, *_ in CASES:
            group = [pos for pos in moved if pos[0] == name]
            assert group and all(pos not in first for pos in group), (name, t)
    assert page.evaluate("wildlifeTest.tick(2.4, true)") == moved
    print("Moving wildlife and reduced motion passed", flush=True)

    for action, width, height, t in [("click", 1280, 800, 2.5), ("tap", 390, 844, 4.8)]:
        page.set_viewport_size({"width": width, "height": height})
        page.evaluate("t=>wildlifeTest.tick(t)", t)
        for name, dx, dz, keyword in CASES:
            origin = page.evaluate("args=>wildlifeTest.aim(args)", [name, dx, dz])
            getattr(find("#view"), action)()
            find("#discovery").wait_for(state="visible")
            actual = find("#specimen-name").inner_text()
            assert actual == name, (action, name, actual, origin)
            assert keyword in find("#specimen-detail").inner_text().lower(), name
            assert find("#specimen-kind").inner_text().startswith("River")
            getattr(find("#discovery button"), action)()
            find("#discovery").wait_for(state="hidden")
            assert not errors, errors
        print(f"All five river field notes opened by {action}", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas",
                  "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(has_touch=True, reduced_motion="no-preference"))
        finally:
            browser.close()
