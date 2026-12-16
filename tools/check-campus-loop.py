#!/usr/bin/env python3
"""Check the Campus Loop in Chromium with the Academy Map test harness.

    CHROME=/usr/bin/chromium python tools/check-campus-loop.py

Click the passenger controls and advance the real ride in fixed time steps.
Check the train, diagram, route and pedestrian save without drawing WebGL.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
valley.PROBE += """
  window.rideTest = {
    names:k.trolley.stations.map(s=>s.name),
    street:explore.all().filter(s=>s.station).map(s=>s.station),
    room:()=>[explore.inside,JSON.parse(localStorage.getItem(key)).room?.id],
    cellar(id){
      explore.visit(explore.doors().find(e=>e.enter===id));
      if(explore.inside!==id || explore.station())throw Error('Wrong entrance for '+id);
      // Cross the lobby to the left staircase and walk down to the cellar.
      keys.add('w');
      try {
        for(const [x,z] of [[-8.3,6.65],[-8.3,-5.9],[0,-5.9]]){
          for(let i=0;Math.hypot(x-p.x,z-p.z)>.01;i++){
            if(i>=100)throw Error('Blocked basement stairs in '+id);
            p.yaw=Math.atan2(x-p.x,p.z-z);
            walk(Math.min(.08,Math.hypot(x-p.x,z-p.z)/3.45));
          }
        }
      } finally {keys.delete('w')}
      refresh();position(1);
      if(Math.abs(p.y+4.5)>.01)throw Error('Missed basement in '+id);
    },
    board(origin){
      const stop=explore.all().find(s=>s.station===origin);
      if(!stop || explore.station()!==stop || $('trolley').hidden)
        throw Error('Cannot board at '+origin+' from '+JSON.stringify(p));
      explore.visit(stop);
    },
    riding:loop.riding,
    advance(limit=2000){
      const train=k.scene.getObjectByName('Hillside trolley');
      const visited=[],bridges=[];
      function record(){
        const {x,y,z}=train.position;
        if(![x,y,z].every(Number.isFinite))throw Error('Invalid train position');
        if(Math.abs(x)<5){
          const crossing=z<0?-35:23;
          if(Math.abs(z-crossing)>.05 || Math.abs(y-4.8)>.05)
            throw Error('Train left the bridge at '+JSON.stringify({x,y,z}));
          if(bridges.at(-1)!==crossing)bridges.push(crossing);
        }
        const name=train.userData.station;
        if(!name||name===visited.at(-1))return;
        const s=k.trolley.stations.find(station=>station.name===name);
        if(!s||Math.hypot(x-s.x,y+6.5,z-s.z)>.05)
          throw Error('Train missed the platform at '+name);
        visited.push(name);
      }
      if(!loop.riding())throw Error('The ride did not start');
      record();
      let progress=0;
      for(let i=0;i<limit&&loop.riding();i++){
        loop.frame(.08);
        record();
        const at=$('ride-distance').value;
        if(at+.0001<progress)throw Error('Ride progress moved backwards');
        progress=at;
        const eye=camera.position;
        if(!eye.toArray().every(Number.isFinite))throw Error('Invalid camera');
        if(loop.riding() && (Math.hypot(eye.x-train.position.x,eye.z-train.position.z)>3 ||
            eye.y-train.position.y<1 || eye.y-train.position.y>3.5))
          throw Error('Passenger camera left the carriage');
      }
      return {visited,bridges,progress,riding:loop.riding()};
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
    page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
    find("#start").click(timeout=60000)
    find("#entry").wait_for(state="detached", timeout=60000)
    assert not errors, errors
    names = page.evaluate("rideTest.names")
    buttons = find("#line-map button")
    assert sorted(names) == sorted(valley.REGIONS) and buttons.all_text_contents() == names
    assert sorted(page.evaluate("rideTest.street")) == sorted(names)

    def read():
        return page.evaluate("valleyTest.read()")

    def board(origin, via="map"):
        if via == "sign":
            assert find("#trolley").is_visible(), origin
            page.evaluate("name=>rideTest.board(name)", origin)
        else:
            if via == "map" and not read()["overhead"]:
                find("#vista").click()
            find("#trolley").click()
        assert find("#line").is_visible()
        assert find("#boarding").text_content() == origin
        assert find("#line-map button.current").text_content() == origin

    def travel(name):
        buttons.filter(has_text=name).click()
        assert find("#line").is_hidden()

    def complete(origin, end, report=True):
        assert find("#ride").is_visible()
        i = names.index(origin)
        ordered = names[i:] + names[:i + 1]
        assert ordered[1] in find("#next-stop").inner_text()
        result = page.evaluate("rideTest.advance()")
        expected = ordered[:ordered.index(end, 1) + 1]
        assert not result["riding"] and result["progress"] > .95, result
        assert result["visited"] == expected, result
        bridges = {"Compass Court": -35, "Culture": 23}
        assert result["bridges"] == [bridges[s] for s in expected[:-1] if s in bridges], result
        if report:
            print(" → ".join(expected), flush=True)

    def landed(name):
        state = read()
        x1, x2, z1, z2 = valley.REGIONS[name]
        p = state["player"]
        assert x1 <= p["x"] <= x2 and z1 <= p["z"] <= z2, (name, p)
        assert state["valid"] and state["free"] and state["saved"] == p
        assert page.evaluate("rideTest.room()") == [None, None]
        assert not page.evaluate("rideTest.riding()") and find("#ride").is_hidden()
        assert not any(state.get(key) for key in
                       ("overhead", "auto", "destination", "steps", "count", "visible")), state
        assert state["progress"] == state["stored"] == before["progress"]
        assert not errors, errors

    # Start a genuine route, then board from the nearest landmark to the gate.
    find("#academies").click()
    find("#walks [data-mystery]").click()
    board("Stall")
    before = read()
    assert before["visible"] and before["steps"] > 0
    travel("Library")
    partial = page.evaluate("rideTest.advance(30)")
    assert partial["riding"] and 0 < partial["progress"] < 1
    find("#exit-ride").click()
    assert not page.evaluate("rideTest.riding()") and find("#ride").is_hidden()
    assert read() == before, "Cancelling changed the saved walk or route"
    board("Stall")
    travel("Library")
    page.evaluate("rideTest.advance(30)")
    find("#skip-ride").click()
    landed("Library")
    print("Cancel preserved the route and skipping saved the destination", flush=True)

    find("#directions").click()
    assert read()["visible"]
    board("Library")
    travel("Steep")
    complete("Library", "Steep")
    landed("Steep")

    page.set_viewport_size({"width": 390, "height": 844})
    board("Steep")
    find("#full-lap").click()
    complete("Steep", "Steep")
    landed("Steep")

    def trip(origin, destination):
        board(origin, via="sign")
        travel(destination)
        complete(origin, destination, report=False)
        landed(destination)

    # Each stop has one full lap and a round trip with every later stop.
    # This exercises each ordered pair once, boarding from actual arrivals.
    for i, origin in enumerate(names):
        find("#vista").click()
        find("#travel").select_option(value=origin)
        landed(origin)
        trip(origin, origin)
        for destination in names[i+1:]:
            trip(origin, destination)
            trip(destination, origin)
    print("All 81 street journeys reached underground platforms via the expected bridges", flush=True)

    basements = {"cask": "Cask", "source": "Source", "energy": "Energy", "culture": "Culture",
                 "clocktower": "Library", "mill": "Source", "library": "Library"}
    for room, origin in basements.items():
        page.evaluate("id=>rideTest.cellar(id)", room)
        board(origin, via="sign")
        travel("Steep")
        assert page.evaluate("rideTest.room()") == [room, room]
        if room == "cask":
            cellar = read()["player"]
            assert page.evaluate("rideTest.advance(30).riding")
            find("#exit-ride").click()
            find("#interact").click()
            assert page.evaluate("rideTest.room()") == [room, room]
            assert read()["player"] == read()["saved"] == cellar
            board(origin, via="button")
            travel("Steep")
        complete(origin, "Steep", report=False)
        landed("Steep")
    print("All seven cellar doors boarded the correct train and restored street walking", flush=True)

    find("#options").click()
    find("#motion").check()
    find("#resume").click()
    origin = "Steep"
    for destination in names:
        board(origin, via="button")
        travel(destination)
        landed(destination)
        origin = destination
    print("All nine phone choices arrived immediately with reduced motion", flush=True)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(reduced_motion="no-preference"))
        finally:
            browser.close()
