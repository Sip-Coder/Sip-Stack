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
    async exterior(){
      const {alignment}=await import('./trolley.js');
      const line=alignment(),train=scene.getObjectByName('Hillside trolley');
      const crossing=z=>line.crossings.find(c=>Math.sign(c.z)===Math.sign(z));
      const edge=(c,x)=>x<0?c.edgeWest:c.edgeEast;
      const bank=(c,x)=>(c.z<0?'N':'S')+(x<0?'W':'E');
      const at=(c,x)=>line.at(c.mid+(c.z<0?x:-x));
      // Inspect the shader hook too. The old portal discarded most of
      // the car beyond x = ±13.78 even when the object itself was visible.
      train.traverse(o=>{
        if(!o.isMesh)return;
        const shader={...T.ShaderLib.lambert};
        o.material.onBeforeCompile(shader,renderer);
        if(shader.fragmentShader.includes('13.78'))throw Error('Old portal clips the carriage');
      });

      // Check both ends of every top face against the rail alignment.
      // Each span has two triangles on top, two below and four at the sides.
      const decks=new Set();
      scene.traverse(o=>{
        if(o.name!=='Campus Loop · inclined deck')return;
        const v=o.geometry.attributes.position;
        const point=i=>new T.Vector3().fromBufferAttribute(v,i);
        let last;
        for(let i=0;i<v.count;i+=24){
          const a=point(i).lerp(point(i+1),.5),b=point(i+2).lerp(point(i+5),.5);
          const c=crossing(a.z);
          if(last ? last.distanceTo(a)>.01 : Math.abs(Math.abs(a.x)-11.5)>.01)
            throw Error('Gap in the inclined deck at '+a.x);
          for(const q of [a,b]){
            const r=at(c,q.x);
            if(Math.hypot(q.x-r.x,q.y+.38-r.y,q.z-r.z)>.02)
              throw Error('Deck left the rails at '+JSON.stringify(q));
          }
          last=b;
        }
        const c=crossing(last.z);
        if(Math.abs(Math.abs(last.x)-edge(c,last.x))>.01)throw Error('Deck missed its portal');
        decks.add(bank(c,last.x));
      });
      if(decks.size!==4)throw Error('Missing exterior deck');

      // Put both bridges in the frustum before collecting the actual running
      // rails. The kit removes off-camera instances from the draw buffers.
      const fov=camera.fov;
      camera.position.set(0,45,-6);camera.lookAt(0,0,-6);
      camera.fov=90;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      k.frame(0,0);
      const rails=[],matrix=new T.Matrix4(),size=new T.Vector3();
      for(const group of scene.children.filter(o=>o.name==='Campus Loop · river bridge')){
        group.traverse(o=>{
          if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry')return;
          for(let i=0;i<o.count;i++){
            o.getMatrixAt(i,matrix);
            size.setFromMatrixScale(matrix);
            if(Math.abs(size.y-.027)>.0001||Math.abs(size.z-.151)>.0001)continue;
            const end=x=>new T.Vector3(x,0,0).applyMatrix4(matrix);
            rails.push(new T.Line3(end(-.5),end(.5)));
          }
        });
      }
      // Test both running surfaces at 5 cm intervals, including the seams
      // between level and sloped track, and the curves at offset portals.
      const nearest=new T.Vector3();
      for(const c of line.crossings){
        if(![c.edgeWest,c.edgeEast].every(u=>Number.isFinite(u)&&u>19))throw Error('Missing approach');
        for(let x=-c.edgeWest;x<=c.edgeEast+.001;x+=.05){
          const r=at(c,x);
          for(const offset of [-.73,.73]){
            const top=new T.Vector3(r.x-Math.sin(r.yaw)*offset,r.y-.012,r.z+Math.cos(r.yaw)*offset);
            if(!rails.some(s=>s.closestPointToPoint(top,true,nearest).distanceTo(top)<.035))
              throw Error('Gap in running rail at '+JSON.stringify(top));
          }
        }
      }

      // Follow a full unattended service cycle. Positive local X is the
      // forward axis of the carriage, including its pitch on an incline.
      const slopes=new Set(),hidden=new Set(),previous=train.position.clone();
      const direction=new T.Vector3(),velocity=new T.Vector3();
      for(let i=0;i<1600;i++){
        k.frame(i*.1,.1);
        const {x,y,z}=train.position,c=crossing(z),u=Math.abs(x);
        velocity.subVectors(train.position,previous);previous.copy(train.position);
        if(!c||u<11.5||u>55)continue;
        const id=bank(c,x),end=edge(c,x);
        if(train.visible!==(u<end+6))throw Error('Incorrect visibility at '+id+' x='+x);
        if(u>=end+6)hidden.add(id);
        if(u>end)continue;
        if(u<16)continue;
        const r=at(c,x);
        direction.set(1,0,0).applyQuaternion(train.quaternion);
        if(Math.hypot(z-r.z,y-r.y)>.5||velocity.normalize().dot(direction)<.95)
          throw Error('Car left its track or turned sideways at '+x);
        const hill=Math.sign(x*z);
        if(direction.y*hill<.035)throw Error('Incorrect pitch on '+id+' approach');
        slopes.add(id);
      }
      if(slopes.size!==4||hidden.size!==4)throw Error('Incomplete exterior service cycle');
      camera.fov=fov;camera.updateProjectionMatrix();position(1);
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
    page.evaluate("rideTest.exterior()")
    print("All four track approaches, exterior carriage visibility and pitch passed", flush=True)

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
