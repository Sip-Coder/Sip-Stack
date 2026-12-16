#!/usr/bin/env python3
"""Render the campus footbridges and check their walkable surfaces.

    CHROME=/usr/bin/chromium python3 tools/check-campus-bridges.py
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("campus", Path(__file__).with_name("check-campus.py"))
campus = module_from_spec(spec)
spec.loader.exec_module(campus)

# Check the actual scene meshes, including the instanced vault. Checking
# navigation alone misses a bank poking up through an otherwise valid path.
campus.PROBE += """
  campusTest.crossing = (z, walker) => {
    const ray = new THREE.Raycaster();
    const surfaces = scene.children.filter(o =>
      ['Riverbank','Footbridge vault','Footbridge paving'].includes(o.geometry?.name));
    const fail = (message,x,v) => {throw Error(message + ' at ' + [x,v])};
    function top(x,v) {
      ray.ray.origin.set(x,8,v);
      ray.ray.direction.set(0,-1,0);
      const hit = ray.intersectObjects(surfaces,false)[0];
      if (!hit) fail('Unpaved gap',x,v);
      if (Math.abs(x)<11 && hit.object.geometry.name!=='Footbridge paving')
        fail('Deck obstructed by '+hit.object.geometry.name,x,v);
      return hit.point.y;
    }
    camera.position.set(-14,nav.height(-14,z)+1.72,z);
    camera.lookAt(0,2.1,z);
    camera.updateMatrixWorld();
    k.frame(0,0);
    renderer.render(scene,camera);
    for (const offset of [-1.2,0,1.2]) {
      const v=z+offset;
      let previous;
      for (let i=-96;i<=96;i++) {
        const x=i/8, y=nav.height(x,v);
        // The water student stands to one side on Flower bridge.
        if (!(z===16 && offset<0 && Math.abs(x-1)<=.5) && !nav.valid(x,v,previous))
          fail('Walking lane blocked',x,v);
        if (Math.abs(top(x,v)-y)>.04) fail('Paving and feet disagree',x,v);
        if (Math.abs(y-previous)>.05) fail('Abrupt change in walking height',x,v);
        previous=y;
      }
    }
    for (const x of [-10.8,-9.6,0,9.6,10.8]) for (const v of [z-2.18,z+2.18])
      if (nav.valid(x,v)) fail('Walkable parapet',x,v);
    const actor=scene.getObjectByName(walker);
    for (let t=0;t<=45;t+=3) {
      k.frame(t,0);
      const {x,y,z:v}=actor.position;
      if (Math.abs(top(x,v)-y)>.02) fail(walker+' off deck',x,v);
    }
  };
"""


def run(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    page.route("**/*", campus.serve)
    page.goto(campus.URL, wait_until="domcontentloaded")
    page.locator("#start").click()
    page.wait_for_function("!!window.campusTest", timeout=60000)
    for z, name in [(43, "Dining crossing"), (16, "Bridge walk"), (-29, "Orchard crossing")]:
        page.evaluate("args => campusTest.crossing(...args)", [z, name])
        assert not errors, errors
        print(f"{name} passed deck, landing, parapet and pedestrian checks", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(viewport={"width": 640, "height": 360}, reduced_motion="no-preference"))
        finally:
            browser.close()
