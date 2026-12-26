#!/usr/bin/env python3
"""Walk the campus, visit buildings and examine plants and livestock.

    CHROME=/usr/bin/chromium python -B tools/check-campus-explore.py

The Academy Map harness skips WebGL draws and the animation loop. Use actual
walking, collision, input, camera projection, dialogs and local storage.
"""
from importlib.util import module_from_spec, spec_from_file_location
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("valley", Path(__file__).with_name("check-valley.py"))
valley = module_from_spec(spec)
spec.loader.exec_module(valley)
valley.PROBE = """
  // Steer the real walker along a route. Never teleport through obstacles.
  function followPath(points) {
    keys.add('w');
    try {
      for (const {x,z} of points) {
        for (let i=0; Math.hypot(x-p.x,z-p.z)>.01; i++) {
          if(i>=100)throw Error('Blocked at '+JSON.stringify(p)+' aiming at '+x+', '+z);
          p.yaw=Math.atan2(x-p.x,p.z-z);
          walk(Math.min(.08,Math.hypot(x-p.x,z-p.z)/3.45));
        }
      }
    } finally {keys.delete('w')}
    refresh();position(1);
    return p.y;
  }
  window.tour = {
    followPath,
    crossCultureAisle(dt) {
      // Switching walks at Carbonation takes the guide along the exact
      // edge of the tank. Different frame times round the last stride
      // differently, even on the same route.
      for (const id of ['trade-spark','trade-apple']) {
        go(id);
        setAuto(true);
        for(let i=0;auto && i<600;i++)walk(dt);
        if(auto || !inRange(lookup[id]))
          throw Error('Failed to reach '+id+' at '+dt+' s/frame from '+JSON.stringify(p));
      }
    },
    cast:()=>explore.all().filter(s=>s.person).map(s=>[s.name,s.kind,s.detail,s.spot]),
    carpet() {
      p.yaw=0;p.pitch=-.8;
      position(1);
      explore.home.scene.updateMatrixWorld(true);
    },
    magnification(){position(1);return camera.zoom},
    view(){position(.03);return [camera.rotation.x,camera.rotation.y]},
    status() {
      const current=explore.nav||nav, saved=JSON.parse(localStorage.getItem(key));
      if(!current.valid(p.x,p.z,p.y) || Math.abs(current.height(p.x,p.z,p.y)-p.y)>.01)
        throw Error('Invalid walking surface at '+JSON.stringify(p));
      return {id:explore.inside, player:p, room:state.room, stored:saved.room, saved:saved.player};
    },
    approach(id) {
      const entry=explore.all().find(e=>e.enter===id);
      if(!entry?.outside)throw Error('Missing outdoor approach for '+id);
      const to=entry.outside;
      if(!nav.valid(to.x,to.z))throw Error('Invalid approach for '+id);
      followPath([...nav.route(p,{view:to}),to]);
      return to;
    },
    stairs(side,back) {
      const x=side*8.3;
      const path=[{x:0,z:6.65},{x,z:6.65},{x,z:-5.9},{x:0,z:-5.9}];
      return followPath(back ? path.reverse() : path);
    },
    upperWalk(back=false) {
      const foot={x:34,z:-13.5};
      const path=[foot,{x:46.5,z:-13.5},{x:46.5,z:-10.5},{x:47.8,z:-10.5}];
      if(back)return followPath(path.reverse());
      return followPath([...nav.route(p,{view:foot}),...path]);
    },
    upperDoor() {
      // Walk around the central display and face south toward the door.
      return followPath([{x:3.9,z:-5.9},{x:3.9,z:-1.35},{x:0,z:-1.35},{x:0,z:6.65}]);
    },
    seek(name) {
      const target=explore.all().find(e=>e.name===name);
      if(!target)throw Error('Missing specimen: '+name);
      followPath(nav.route(p,target));
      if(Math.hypot(p.x-target.x,p.z-target.z)>3)throw Error('Cannot approach '+name);
    },
    exhibit() {
      const items=explore.all().filter(e=>!e.exit && Math.abs(e.y-p.y-1.6)<2);
      if(items.length<3)throw Error('Missing displays at '+explore.level());
      // Close-ups should show the same side as the doorway or stair landing.
      const approach=p.y===0?1:-1;
      for(const item of items){
        // Market stalls face the central promenade, perpendicular to the stairs.
        if(explore.inside==='culture' && item.x>10 && item.viewFrom){
          if(Math.abs(item.viewFrom[0]-18)>=Math.abs(item.x-18))throw Error('Rear view of '+item.name);
        }else if(item.viewFrom && (item.viewFrom[2]-item.z)*approach<=0)
          throw Error('Rear view of '+item.name+' at '+explore.level());
      }
      return items.find(e=>e.x===0 && e.z<0).name;
    },
    flora:()=>JSON.parse(localStorage.getItem(key)).flora,
    aim(id) {
      // The tasting bench and peel specimens stand in front of the trunk.
      const e=explore.all().find(e=>id==='exit'?e.exit:e.enter===id ||
        (e.name===id && (!explore.inside || Math.abs(e.y-p.y)<3) && (id!=='Lemon tree' || e.y>2.5)));
      if(!e)throw Error('Target missing: '+id);
      p.yaw=Math.atan2(e.x-p.x,p.z-e.z)+.16;
      const focus = id==='Bottle library' ? e.y+1.14 : e.y;
      p.pitch=Math.atan2(focus-p.y-1.72,Math.hypot(e.x-p.x,e.z-p.z));
      refresh();position(1);
      const v=new T.Vector3(e.x,focus,e.z).project(camera);
      const x=Math.round((v.x+1)*innerWidth/2), y=Math.round((1-v.y)*innerHeight/2);
      if(document.elementFromPoint(x,y)!==view)throw Error('Tap obstructed: '+e.name);
      return {x,y,name:e.name,detail:e.detail,kind:e.kind,yaw:p.yaw,action:$('interact').innerText};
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

    def launch(button):
        page.goto(valley.URL, wait_until="domcontentloaded", timeout=60000)
        find(button).click(timeout=60000)
        find("#entry").wait_for(state="detached", timeout=60000)
        assert not errors, errors

    def check(room=None, at=None):
        s = page.evaluate("tour.status()")
        assert not errors, errors
        assert (s["id"] or None) == room and s.get("room") == s.get("stored"), s
        assert (s.get("room") or {}).get("id") == room, s
        for axis in "xyz":
            assert abs(s["player"][axis] - s["saved"][axis]) < .01, s
            if at and axis in at:
                assert abs(s["player"][axis] - at[axis]) < .01, (at, s)
        return s["player"]

    def act(target, mode="tap"):
        aim = page.evaluate("id => tour.aim(id)", target)
        x, y = aim["x"], aim["y"]
        if mode == "drag":
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + 50, y, steps=6)
            page.mouse.up()
            assert page.evaluate("tour.status().player.yaw") != aim["yaw"]
            assert not find("dialog[open]").count()
        elif mode == "key":
            page.keyboard.press("e")
        elif mode == "button":
            find("#interact").click()
        else:
            page.touchscreen.tap(x, y)
        assert not errors, errors
        return aim

    def examine(name, mode="tap", photo=None):
        aim = act(name, mode)
        assert find("#discovery").is_visible(), (name, aim)
        assert find("#specimen-name").text_content() == name, (name, find("#specimen-name").text_content())
        detail = find("#specimen-detail").text_content()
        assert detail == aim["detail"] and len(detail) > 30, (name, detail)
        reference = find("#specimen-reference")
        if name == "Mash tun and brew kettle":
            assert reference.is_visible()
            assert reference.get_attribute("href").startswith("https://www.premierstainless.com/")
        elif name == "Hop cones":
            assert reference.is_hidden(), "A plant inherited the previous machine's source"
        if photo or find("#species").is_visible():
            plate = find("#specimen-photo .plant-photo")
            assert plate.is_visible() and plate.get_attribute("data-photo") == (photo or name)
            plate.tap()
            assert find("#botanical-view h2").inner_text() == (photo or name)
            find("#botanical-view button").tap()
            assert find("#discovery").is_visible()
            if name == "Malt samples":
                viewer = find("#botanical-view")
                for key in ("Enter", "Escape"):
                    plate.press("Enter")
                    viewer.locator("figure").click()
                    assert viewer.is_visible()
                    page.keyboard.down(key)
                    page.keyboard.down(key)  # Holding the key should dismiss only the image.
                    page.keyboard.up(key)
                    assert viewer.is_hidden() and find("#discovery").is_visible()
                    assert plate.evaluate("button => document.activeElement === button")
        back = find("#discovery button[autofocus]")
        if name == "Bottle library":
            player = page.evaluate("tour.status().player")
            back.focus()
            def angles():
                return page.evaluate("tour.view()")
            base = angles()
            page.keyboard.down("ArrowRight")
            first = angles()
            assert angles()[1] < first[1] < base[1]
            page.keyboard.up("ArrowRight")
            right = angles()
            page.keyboard.press("ArrowLeft")
            assert angles()[1] > right[1]
            page.keyboard.press("ArrowUp")
            up = angles()
            assert up[0] > base[0]
            page.keyboard.press("ArrowDown")
            assert angles()[0] < up[0]
            page.keyboard.press("Home")
            assert angles() == base
            page.mouse.move(245, 320)
            page.mouse.down()
            page.mouse.move(310, 365, steps=4)
            page.mouse.up()
            assert angles() != base
            assert page.evaluate("tour.status().player") == player
            page.keyboard.press("Enter")
            assert page.evaluate("tour.status().player") == player
            assert page.evaluate("tour.magnification()") == 1
        else:
            back.click()
        assert find("#discovery").is_hidden()
        return aim["kind"]

    launch("#start")
    assert find("#wordmark div").inner_text().splitlines() == ["Sip", "ACADEMY"]
    sip = find("#wordmark span").bounding_box()
    academy = find("#wordmark small text").bounding_box()
    assert sip and academy and abs(sip["width"] - academy["width"]) < 3, (sip, academy)
    # The desktop toolbar uses the same icons as mobile and keeps its names.
    tools = find('header nav button:visible').evaluate_all("""buttons => buttons.map(b => ({
        id: b.id, name: b.getAttribute('aria-label'), tip: b.title,
        compact: !b.innerText.trim() && !!b.querySelector("svg") && b.offsetWidth === b.offsetHeight
    }))""")
    assert [t["id"] for t in tools[:6]] == ["academies", "journal", "cinema", "vista", "sound", "options"]
    assert all(t["name"] and t["tip"] and t["compact"] for t in tools), tools
    cast = page.evaluate("tour.cast()")
    assert len(cast) == 70 and all(name and kind and len(detail) > 30 for name, kind, detail, _ in cast)
    assert {spot: name for name, _, _, spot in cast if spot in ("welcome", "mentor", "guide", "trade-retail")} == {
        "welcome": "Mira", "mentor": "Theo", "guide": "Inés", "trade-retail": "Viktor"}
    print("Checked the Sip Academy wordmark and 70 campus encounters")
    for i, room in enumerate(("cask", "source", "clocktower", "mill", "library", "energy", "culture")):
        outside = page.evaluate("id => tour.approach(id)", room)
        if not i:
            act(room, "drag")
            check(at=outside)
        act(room, ("tap", "key", "button")[i % 3])
        floor = check(room)
        if not i:
            # A tap on scenery must leave the view and controls alone.
            page.set_viewport_size({"width": 390, "height": 844})
            page.evaluate("tour.carpet()")
            page.touchscreen.tap(112, 494)
            assert find("dialog[open]").count() == 0, errors
            assert page.evaluate("tour.magnification()") == 1
            assert find("#interact").is_visible()
            check(room, floor)
            page.set_viewport_size({"width": 1280, "height": 720})
            print("Scenery tap preserved normal view and controls")
        page.evaluate("tour.followPath([{x:0,z:-1}])")
        examine(page.evaluate("tour.exhibit()"), "key")
        if room in ("cask", "energy"):
            # Looking at a harvested sample should not unlock a live plant.
            before = page.evaluate("tour.flora()")
            if room == "cask":
                examine("Hop cones", photo="Hops")
                examine("Malt samples", photo="Malt samples")
            else:
                examine("Citrus and ginger", photo="Citrus and ginger")
                examine("Pea protein", photo="Yellow peas and protein powder")
            assert page.evaluate("tour.flora()") == before
        # Both stairs lead to real floors accessible from the entrance.
        for side in (-1, 1):
            assert page.evaluate("side => tour.stairs(side,false)", side) == side * 4.5
            if not i and side == -1:
                find("#vista").click()
                cellar = check(room)
                find("#interact").click()
                check(room, cellar)
                launch("#resume-walk")
                check(room, cellar)
                # From the foot of the stairs, walk around the barrels blocking
                # the two sight lines across the cellar.
                page.evaluate("tour.followPath([{x:-3.9,z:-5.9},{x:-3.9,z:-1.48}])")
                examine("Wine glasses", photo="Wine tasting")
                page.evaluate("tour.followPath([{x:3.9,z:-1.48}])")
                examine("Bottle library", photo="Cellar bottles")
                page.evaluate("tour.followPath([{x:3.9,z:-5.9},{x:0,z:-5.9}])")
            examine(page.evaluate("tour.exhibit()"))
            assert page.evaluate("side => tour.stairs(side,true)", side) == 0
        if room == "culture":
            # Walk through the kitchen into receiving, cross the service
            # corridor to the keg room and return through the dining hall.
            assert page.evaluate('''tour.followPath([
                {x:0,z:-11.55},{x:-5.7,z:-11.55},{x:8.05,z:-11.55},
                {x:8.05,z:-18.55},{x:-5.7,z:-18.55},{x:0,z:-18.55},
                {x:0,z:6.65}])''') == 0
        if i == 1:
            page.keyboard.press("Escape")
        elif i == 2:
            find("#outdoors").click()
        else:
            act("exit")
        check(at=outside)
        print("Walked to, entered and returned from", room)

    # The glasshouse opens directly onto the laboratory's upper floor.
    studio = {"x": 0, "y": 4.5, "z": 6.65}
    gallery = {"x": 48, "y": 4.05, "z": -10.5}
    assert page.evaluate("tour.upperWalk()") == gallery["y"]
    page.keyboard.press("e")
    check("energy", studio)
    launch("#resume-walk")
    check("energy", studio)
    find("#outdoors").click()
    check(at=gallery)
    assert page.evaluate("tour.upperWalk(true)") < .1

    # The upper door must also work after entering at street level.
    page.evaluate("tour.approach('energy')")
    act("energy", "key")
    check("energy", {"y": 0})
    assert page.evaluate("tour.stairs(1,false)") == studio["y"]
    assert page.evaluate("tour.upperDoor()") == studio["y"]
    page.keyboard.press("e")
    check(at=gallery)
    assert page.evaluate("tour.upperWalk(true)") < .1
    print("Walked both ways between the glasshouse and upstairs laboratory, including a reload")

    for name, mode in (("Holstein cow", "tap"), ("Highland cow", "tap"), ("Highland calf", "tap"), ("Dairy sheep", "key"), ("Dairy goat", "button")):
        page.evaluate("name => tour.seek(name)", name)
        examine(name, mode)
    print("Examined cows, sheep and goats on foot")

    studied = set()
    for name in ("Hops", "Wine grapes", "Lemon tree", "Juniper berries", "Spearmint", "Tea bush"):
        page.evaluate("name => tour.seek(name)", name)
        studied.add(examine(name))
        assert studied == set(page.evaluate("tour.flora()"))
    first = page.evaluate("tour.flora()")
    examine("Tea bush")
    launch("#resume-walk")
    assert page.evaluate("tour.flora()") == first and len(first) == 6
    find("#journal").click()
    find('[data-action="tab-flora"]').click()
    journal = find(".herbarium summary i").all_text_contents()
    assert len(journal) == len(studied) and set(journal) == studied, (studied, journal)
    find(".herbarium summary").first.click()
    assert len(find(".herbarium details[open] p").inner_text()) > 30
    page.keyboard.press("Escape")
    print("Herbarium retained six species across reload without duplicating a repeat visit")

    # Leaving a room from another UI must never restore a stale interior.
    for escape in ("map", "rescue", "reset"):
        page.evaluate("tour.approach('culture')")
        act("culture")
        check("culture")
        if escape == "map":
            find("#vista").click()
            find("#travel").select_option(value="Bridge")
        else:
            find("#options").click()
            find("#" + escape).click()
            if escape == "reset":
                find("#reset").click()
        check()
    print("Map travel, rescue and reset cleared the stored room")
    for dt in (.075, .08, 1 / 60):
        find("#vista").click()
        find("#travel").select_option(value="Culture")
        page.evaluate("dt => tour.crossCultureAisle(dt)", dt)
    print("Followed Carbonation to Apple grading at three frame rates")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(has_touch=True, reduced_motion="reduce"))
        finally:
            browser.close()
