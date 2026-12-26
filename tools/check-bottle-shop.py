#!/usr/bin/env python3
"""Walk every bottle shop aisle, visit receiving and return to the quay.

    CHROME=/usr/bin/chromium python3 -B tools/check-bottle-shop.py

Use the exploration harness to advance the real walker without rendering
WebGL frames. Check both the action prompt and the ray behind a screen tap.
"""
from importlib.util import module_from_spec, spec_from_file_location
from math import cos, hypot, sin
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


spec = spec_from_file_location("explore", Path(__file__).with_name("check-campus-explore.py"))
explore = module_from_spec(spec)
spec.loader.exec_module(explore)
valley = explore.valley
valley.PROBE += """
  tour.inventory = () => {
    const items=explore.all().filter(s=>s.shelf);
    return {sections:new Set(items.map(s=>s.shelf.id)).size,
            fixtures:items.length,
            doors:items.filter(s=>s.door && s.shelf.cold).length};
  };
  tour.shopFloor = () => explore.all()
    .filter(s=>s.exit || s.role || s.name==='Checkout')
    .map(({x,z,role,exit})=>{
      if(!role)return {x,z,role:exit?'Exit':'Checkout'};
      const actor=explore.home.scene.children.find(obj=>obj.isGroup &&
        Math.hypot(x-obj.position.x,z-obj.position.z)<.1);
      if(!actor)throw Error('Missing '+role+' model at '+[x,z]);
      return {x:actor.position.x,z:actor.position.z,yaw:actor.rotation.y,role};
    });
  // The harness normally skips the animation loop. Sample the actual
  // shop frame so the load, driver and interaction targets must agree.
  tour.storeStep = () => {walk(.1);return {...p}};
  tour.autoShop = () => {
    const reduced=state.reduced;
    const stops=new Set(),errors=[];
    try {
      state.reduced=false;
      for(let i=0;i<10000&&storeTour.active;i++){
        const before={...p};
        walk(.1);
        if(!explore.nav.valid(p.x,p.z,p.y))throw Error('Blocked at '+[p.x,p.z,$('tour-name').textContent]);
        if(Math.hypot(p.x-before.x,p.z-before.z)>.37)throw Error('Skipped a section');
        if($('tour-next').textContent!=='Skip walk')stops.add($('tour-name').textContent);
        if(i%20===0){
          const box=$('tour-next').getBoundingClientRect();
          if(box.bottom>innerHeight||box.right>innerWidth)errors.push($('tour-name').textContent);
        }
      }
      return [stops.size,storeTour.active,errors];
    } finally {state.reduced=reduced}
  };
  tour.staging = () => {
    const reduced=state.reduced,scene=explore.home.scene;
    state.reduced=false;
    try {
      return ['02','04'].map(aisle=>{
        const cart=scene.getObjectByName('Dolly '+aisle);
        const runner=scene.getObjectByName(aisle==='02'?'Jo':'Kai');
        const target=explore.all().find(s=>s.name===runner.name);
        return [1,7,12,16,20,24,28,35].map(t=>{
          explore.home.frame((t+(aisle==='02'?0:28))%44,0);
          const full=[1,2,3,4].filter(i=>cart.getObjectByName('Case '+i).scale.y>.95);
          if(target.x!==runner.position.x||target.z!==runner.position.z)throw Error('Stale runner target');
          return [cart.position.x,cart.position.z,full.length];
        });
      });
    } finally {
      state.reduced=reduced;
      explore.home.frame(0,0);
    }
  };
  tour.delivery = time => {
    explore.home.frame(time,0);
    const target=name=>explore.all().find(s=>s.name===name).z;
    return [target('Receiving dock'),explore.home.scene.getObjectByName('Eli').position.z,target('Eli')];
  };
  tour.refilled = () => explore.home.scene.getObjectByName("Door 13 · October stock").visible;
  tour.records = () => JSON.parse(localStorage.getItem(key)).shelves;
  tour.study = () => JSON.parse(localStorage.getItem(key)).study;
  tour.score = () => JSON.parse(localStorage.getItem(key)).shopScore || 0;
  tour.face = side => {
    // Starting on the aisle centre line, turn toward one face. An
    // interaction must never select the reverse side of the same rack.
    const item = explore.all().find(s => {
      const dx=s.x-p.x,dz=p.z-s.z;
      if(side==='case'||side==='counter')
        return s.reserve && Math.abs(dx)<.1 && (side==='case'?dz:-dz)>0 && Math.abs(dz)<3;
      if(side==='stack')return s.action==='Study display' && Math.abs(dx)<.25 && dz<-1 && dz>-3;
      if(side==='endcap')return Math.abs(dx)<.25 && dz>1 && dz<2.5;
      if(side==='checkout')return s.name==='Checkout' && Math.abs(dx)<.1 && dz<0 && dz>-3;
      if(typeof side==='string' && side!=='door')
        return (s.role===side || s.name===side) && Math.hypot(dx,dz)<3 &&
               (Math.abs(dz)<.4 || Math.abs(dx)<.4);
      if(!s.shelf)return false;
      if(side==='door')return s.door && Math.abs(dx)<.1 && dz>0 && dz<2.5;
      return Math.abs(dz)<.25 && dx*side>1 && dx*side<3;
    });
    if (!item) throw Error('Missing fixture at '+[p.x,p.z,side]);
    p.yaw=Math.atan2(item.x-p.x,p.z-item.z);
    p.pitch=Math.atan2(item.y-1.72,Math.hypot(p.x-item.x,p.z-item.z));
    refresh();
    position(1);
    tapRay.setFromCamera({x:0,y:0},camera);
    const near=explore.nearby(), picked=explore.pick(tapRay.ray);
    if (near!==item || picked!==item)
      throw Error('Expected '+item.name+' at '+[p.x,p.z]+', got '+[near?.name,picked?.name]);
    if(document.elementFromPoint(innerWidth/2,innerHeight/2)!==view)
      throw Error('Controls cover '+item.name);
    return {name:item.name,detail:item.detail,role:item.role,id:item.shelf?.id,styles:item.shelf?.styles,
            reserve:item.reserve,door:item.door,x:item.x,y:item.focusY??item.y,z:item.z};
  };
  tour.inView = item => {
    position(1);
    const point=new T.Vector3(item.x,item.y,item.z).project(camera);
    const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2;
    const panel=$('discovery').getBoundingClientRect();
    return Math.abs(point.z)<1 && x>0 && x<innerWidth && y>0 && y<innerHeight &&
           (x<panel.left || y<panel.top);
  };
  tour.blocked = (x,z) => !explore.nav.valid(x,z,p.y);
  tour.arrive = () => {
    for(let i=0;auto && i<100;i++)walk(.075);
    refresh();
    return active?.id;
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

    def check(inside, at=None):
        status = page.evaluate("tour.status()")
        assert not errors, errors
        assert status["id"] == ("shop" if inside else None), status
        assert status.get("room") == status.get("stored"), status
        assert find("#outdoors").is_visible() == inside
        assert find("#shop-plan").is_visible() == inside
        assert find("#trolley").is_hidden()
        assert "stairs" not in find("#goal").inner_text().lower()
        for axis in "xyz":
            assert abs(status["player"][axis] - status["saved"][axis]) < .01, status
            if at and axis in at:
                assert abs(status["player"][axis] - at[axis]) < .01, (status, at)
        return status["player"]

    def walk(*points):
        path = [{"x": x, "z": z} for x, z in points]
        assert page.evaluate("path => tour.followPath(path)", path) == 0

    studied = set()

    def read(side, *, reserve=None, door=None, mode=None):
        section = page.evaluate("side => tour.face(side)", side)
        assert find("#interact").is_enabled(), section
        if door:
            slot = (door - 1) % 6 // 2
            target = section["door"]
            assert target["number"] == door and target["slot"] == slot, section
            assert target["style"] == section["styles"][slot] == section["name"], section
            if door <= 6:
                assert section["name"] == ("Pilsner", "Helles", "Dark lager")[slot], section
            if 7 <= door <= 12:
                assert section["name"] == ("Pale ale", "IPA", "Stout")[slot], section
            if door > 12:
                ordered = ("Beer variety packs", "Kombucha", "White wine", "Rosé", "Sparkling wine",
                           "Juice", "Milk", "Hard seltzer", "Canned cocktail", "Dry cider", "Pear perry", "Rosé cider")
                assert section["name"] == ordered[(door - 13) // 2], section
            assert abs(target["width"] - 5 / 6) < .001, section
            assert abs(target["x"] - section["x"]) < .01, section
            assert find("#interact span").inner_text() == "Study door"
        if reserve:
            assert section.get("reserve") == reserve and not section.get("id"), section
            assert find("#interact span").inner_text() == "Study " + side
        if section.get("role"):
            assert section["role"] == side
            assert section["name"] in find("#interact span").inner_text()
        mode = mode or ("tap", "key", "button")[len(studied) % 3]
        if mode == "tap":
            page.touchscreen.tap(page.viewport_size["width"] / 2, page.viewport_size["height"] / 2)
        elif mode == "key":
            page.keyboard.press("e")
        else:
            find("#interact").tap()
        assert find("#discovery").is_visible(), section
        assert find("#specimen-name").text_content() == section["name"]
        if door:
            heading = find("#specimen-kind").text_content()
            assert heading.startswith(f"Door {door} · "), (door, heading)
        note = find("#specimen-detail").text_content()
        assert note == section["detail"] and len(note) > 40, section
        if side == "counter":
            find(".wine-guide summary").first.click()
            assert find(".wine-guide[open] dd").count() >= 3
            if reserve == "formats":
                assert "30 L" in find(".wine-guide[open]").inner_text()
            find(".wine-guide summary").first.click()
        if section.get("id"):
            first = section["id"] not in studied
            studied.add(section["id"])
            assert sorted(page.evaluate("tour.records()")) == sorted(studied)
            compare = find("#shop-labels")
            assert compare.is_visible() and not compare.evaluate("el => el.open")
            labels = section["styles"]
            if door:
                start = (door - 1) // 6 * 6 + 1
                labels = [f"{name} · Doors {n}–{n + 1}"
                          for name, n in zip(labels, range(start, start + 6, 2))]
            assert compare.locator("dt").all_text_contents() == labels
            meanings = compare.locator("dd").all_text_contents()
            assert len(set(meanings)) == len(labels) and all(len(t) > 25 for t in meanings)
            if door:
                assert all(text not in note for text in meanings)
                if door <= 12:
                    neighbor = door + 1 if door % 2 else door - 1
                    assert f"door {neighbor}." in note, note
            if first and section["id"] in ("american", "fortified", "cold-wine"):
                compare.locator("summary").tap()
                assert compare.locator("dd").last.is_visible()
        else:
            assert find("#shop-labels").is_hidden()
            assert find("#shop-result").is_hidden()
        if reserve or door or section.get("role"):
            assert page.evaluate("section => tour.inView(section)", section), section
        feedback = find("#shop-result").inner_text()
        find("#discovery button[autofocus]").tap()
        assert find("#discovery").is_hidden()
        assert not errors, errors
        return feedback

    def reserves(fixture, positions):
        # A second placement of a style must not count as its main shelf,
        # award a hunt clue or reveal a hint from the previous discovery.
        z, approach = (-1.64, .6) if fixture == "case" else (14.25, 12)
        score = page.evaluate("tour.score()")
        clue = find("#goal").inner_text()
        for x, style in positions:
            walk((x, approach))
            assert page.evaluate("point => tour.blocked(...point)", [x, z]), (fixture, style)
            for mode in ("key", "tap"):
                read(fixture, reserve=style, mode=mode)
                assert find("#goal").inner_text() == clue
                assert page.evaluate("tour.score()") == score
                assert sorted(page.evaluate("tour.records()")) == sorted(studied)
        print(f"Checked {len(positions)} reserve {fixture} displays by keyboard and touch")

    def cooler(number, mode):
        # Compute the approach independently of the target coordinates. Door
        # numbers increase from left to right when facing the cooler wall.
        x = -15 + (number - .5) * 5 / 6
        walk((x, -12.5))
        return read("door", door=number, mode=mode)

    def check_staff():
        floor = page.evaluate("tour.shopFloor()")

        def by_role(role):
            return [s for s in floor if s["role"] == role]

        assert len(by_role("Customer")) >= 2 and len(by_role("Stocker")) == 2, floor
        assert all(s["x"] < 16 for s in by_role("Customer") + by_role("Stocker")), floor
        assert len(by_role("Vendor")) == 2 and len(by_role("Receiver")) == 1, floor
        assert all(s["z"] < -21 for s in by_role("Vendor") + by_role("Receiver")), floor
        (entrance,) = by_role("Exit")
        assert len(by_role("Checkout")) == len(by_role("Cashier")) == 2, floor
        for till in by_role("Checkout"):
            (cashier,) = [s for s in by_role("Cashier")
                          if hypot(s["x"] - till["x"], s["z"] - till["z"]) < 1.5]
            # TourPeople faces +Z at yaw zero. Look toward the actual doorway
            # from across the register, even if a counter is moved later.
            dx, dz = entrance["x"] - cashier["x"], entrance["z"] - cashier["z"]
            facing = dx * sin(cashier["yaw"]) + dz * cos(cashier["yaw"])
            assert facing > .8 * hypot(dx, dz), (cashier, entrance)
            assert entrance["x"] < till["x"] < cashier["x"], (till, cashier)
        print("Checked the store cast and both cashiers facing the entrance")

    def check_delivery(time, expected):
        pallet, driver, target = page.evaluate("tour.delivery", time)
        assert abs(pallet - expected) < .01, (time, pallet)
        assert abs(driver - pallet - 2.35) < .01 and target == driver, (pallet, driver, target)

    def receiving():
        # Aisle seven leads to a real back room. Walk through the opening
        # and around the receiving desk without leaving the retail lesson.
        clue = find("#goal").inner_text()
        walk((18, -12.5), (18, -18), (12, -18))
        assert find("#place").inner_text() == "Walk-in cooler"
        for x, name in [(12, "Intake check"), (7, "Chilled bottles"), (2, "24-packs"),
                        (-3, "12-packs"), (-8, "6-packs"), (-13, "Kegs")]:
            walk((x, -18))
            read(name, mode="key")
        for number in range(1, 37):
            x = -15 + (number - .5) * 5 / 6
            walk((x, -17))
            if number == 13:
                page.evaluate("tour.face('Load door 13')")
                page.keyboard.press("e")
                quiz = find("#shop-activity")
                quiz.get_by_text("October", exact=True).tap()
                assert "Try again" in quiz.inner_text()
                quiz.get_by_text("September", exact=True).tap()
                assert "FIFO" in quiz.inner_text()
                assert page.evaluate("tour.refilled()")
                find("#discovery button[autofocus]").tap()
            else:
                read(f"Load door {number}", mode="key" if number % 2 else "tap")
        print("Walked the cooler, studied all six storage racks, loaded door 13 and checked all 36 backs")
        walk((14.6, -18), (18, -18), (18, -24), (9.9, -24), (9.9, -29.35))
        assert find("#place").inner_text() == "Receiving warehouse"
        check_delivery(0, -33.54)
        check_delivery(2.9, -32.025)
        check_delivery(6, -30.51)
        for point in [(16, -16), (16, -20.1), (11.9, -29.35), (15.5, -33.2)]:
            assert page.evaluate("point => tour.blocked(...point)", point), point
        read("Delivery check", mode="tap")
        saved = check(True)
        launch("#resume-walk")
        check(True, saved)
        check_delivery(0, -30.51)
        assert find("#place").inner_text() == "Receiving warehouse"
        find("#shop-plan").tap()
        guide = find("#shop-guide")
        assert "receiving" in guide.inner_text().lower()
        assert guide.locator('svg [aria-label="You"]').evaluate("""arrow => {
            const bounds = arrow.ownerSVGElement.getBoundingClientRect();
            const mark = arrow.getBoundingClientRect();
            return mark.width > 0 && mark.height > 0 && mark.left >= bounds.left &&
                   mark.top >= bounds.top && mark.right <= bounds.right && mark.bottom <= bounds.bottom;
        }""")
        guide.locator("[data-close]").first.tap()
        walk((9.6, -30.04))
        read("Vendor", mode="key")
        walk((9.6, -28.66))
        read("Receiver", mode="tap")
        walk((9.6, -27), (13.65, -27), (13.65, -28.16))
        read("Vendor", mode="tap")
        walk((13.65, -30.51))
        read("Receiving dock", mode="key")
        walk((13.65, -26), (16.8, -26), (16.8, -27.9))
        read("Wine backstock", mode="button")
        assert sorted(page.evaluate("tour.records()")) == sorted(studied)
        assert page.evaluate("tour.score()") == 7
        walk((16.8, -26), (18, -26), (18, -11.5))
        assert find("#place").inner_text() == "Receiving entrance"
        assert find("#goal").inner_text() == clue
        print("Visited receiving, reloaded at the desk, met both vendors and returned to the hunt")

    launch("#start")
    quay = page.evaluate("tour.approach('shop')")
    page.evaluate("tour.aim('shop')")
    page.keyboard.press("e")
    spawn = check(True)
    check_staff()
    for run, x in zip(page.evaluate("tour.staging()"), [-8.77, 1.23]):
        assert run[0][1] < run[1][1] < run[2][1] and run[7][1] < run[6][1]
        assert [step[2] for step in run] == [4, 4, 4, 3, 2, 1, 0, 0]
        assert abs(run[2][0] - x) < .01 and abs(run[2][1] - 5.42) < .01
    print("Both dollies delivered four cases to the correct stocker and returned empty")
    assert page.evaluate("tour.inventory()") == {"sections": 34, "fixtures": 64, "doors": 36}
    find("#shop-tour").click()
    assert find("#tour-panel").is_visible()
    find("#tour-notes summary").click()
    page.wait_for_function("document.getElementById('tour-play').textContent==='Resume'")
    assert find("#tour-notes li").count() == 8
    current = page.evaluate("tour.storeStep()")
    assert page.evaluate("tour.storeStep()") == current
    find("#tour-stop").select_option("8")
    assert "Staging" in find("#tour-name").inner_text()
    find("#tour-prev").click()
    assert "reserve" in find("#tour-name").inner_text()
    page.keyboard.press("Escape")
    assert find("#tour-panel").is_hidden()
    find("#shop-tour").click()
    page.set_viewport_size({"width": 390, "height": 730})
    stop_count = find("#tour-stop option").count()
    assert stop_count >= 25
    assert page.evaluate("tour.autoShop()") == [stop_count, False, []]
    page.set_viewport_size({"width": 1240, "height": 800})
    assert page.evaluate("tour.score()") == 0
    assert find("#shop-tour").is_visible()
    print(f"Followed {stop_count} store tour stops with no blocked steps")
    find("#shop-tour").click()
    page.evaluate("() => { for(let i=0;i<175;i++)tour.storeStep() }")
    assert "region" in find("#tour-name").inner_text() and find("#tour-next").inner_text() == "Next"
    find("#tour-end").click()
    walk((0, 9.86), (spawn["x"], spawn["z"]))
    find("#shop-plan").click()
    assert find("#shop-guide").is_visible()
    assert find("#shop-guide [data-aisle]").count() == 7
    for aisle in range(1, 8):
        find(f'#shop-guide [data-aisle="{aisle:02d}"]').click()
        span = find("#shop-guide .shop-bays div:last-child small").text_content()
        assert span == (f"Doors {6 * aisle - 5}–{6 * aisle}" if aisle < 7 else "Rear passage"), (aisle, span)
    find(".shop-search summary").click()
    for drink, place in [("ouzo", "03 · Back right"), ("curacao", "03 · Front left"),
                         ("schnapps", "03 · Back left"), ("tonic", "07 · Front left"), ("moscato d'asti", "05 · Back left")]:
        find(".shop-search input").fill(drink)
        assert place in find(".shop-search ul").inner_text()
    find(".shop-search summary").click()
    find("#shop-guide [data-hunt]").click()
    assert find("#shop-guide").is_hidden()
    check(True, spawn)
    print("Entered on foot from Merchant Row and checked the store plan")

    # The player can circle endcaps, but cannot cross case stacks, the
    # middle of a gondola, a checkout, a cooler or an exterior wall.
    for point in [(0, 8), (5, 4.7), (-5, -4.7), (7, 12.2), (2.5, -14.6), (21.1, 0)]:
        assert page.evaluate("point => tour.blocked(...point)", point), point

    lanes = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5]
    front = 9.7
    walk((spawn["x"], front))
    for i, x in enumerate(lanes):
        if i == 3:
            page.set_viewport_size({"width": 390, "height": 844})
        walk((x, front))
        if x in (-7.5, 2.5):
            walk((x, 6.12))
            read("Stocker", mode="tap" if x < 0 else "key")
        walk((x, 4.7))
        if not i:
            assert "Keep looking" in read(1)
            assert page.evaluate("tour.score()") == 0
            reserves("counter", [(-12.5, "formats"), (-11, "dessert"), (-9.5, "champagne"),
                                 (-8, "burgundy"), (-6.5, "bordeaux")])
            walk((x, 12), (x, 4.7))
        read(-1)
        read(1)
        walk((x, -4.7))
        read(-1)
        read(1)
        assert page.evaluate("tour.score()") == i + 1
        if i == 3:
            saved = check(True)
            page.emulate_media(reduced_motion="no-preference")
            launch("#resume-walk")
            check(True, saved)
            assert page.evaluate("tour.score()") == 4
            read(1)  # Revisiting the same shelf must not count twice.
            print("Resumed at the same shelf on a phone")
        walk((x, -12.5))
        # Every door opens independently, but a cooler bank only earns
        # one entry in the student's shelf record.
        before = len(studied)
        for number in range(i * 6 + 1, min(37, i * 6 + 7)):
            for mode in ("key", "tap"):
                cooler(number, mode)
                assert len(studied) == before + 1, number
        if i == len(lanes) - 1:
            receiving()
        walk((x, -12.5), (x, front))
    assert len(studied) == 34
    print("Walked all seven aisles both ways and studied 34 sections including all 36 cooler doors")

    page.emulate_media(reduced_motion="reduce")
    # Traverse all three cross aisles without ever setting player position.
    walk((17.5, 0), (0, 0), (-12.5, 0))
    reserves("case", [(-10, "scotch"), (-5, "agave"), (0, "brandy"), (5, "rum"), (10, "bourbon"), (15, "gin")])
    walk((17.5, 0), (0, 0), (-12.5, 0), (-12.5, -11), (-7.5, -11), (-7.5, -12.5))
    # Pale ale and stout are in the same cooler as IPA. Neither should
    # finish the hunt just because the parent section is correct.
    for number in (7, 12):
        assert "Keep looking" in cooler(number, "key")
        assert page.evaluate("tour.score()") == 7
    assert "All eight shelves found" in cooler(9, "tap")
    assert page.evaluate("tour.score()") == 8
    print("Found all eight shelf hunt targets, including the final chilled IPA")
    walk((-7.5, -11), (-12.5, -11), (-12.5, -9.65))
    for z, positions in [(-9.65, [-10, -5, 0, 5, 10, 15]), (0, [15, 10, 5, 0, -5, -10])]:
        for x in positions:
            walk((x, z))
            assert page.evaluate("pt => tour.blocked(...pt)", [x, -7.63 if z else 1.76])
            read("stack", mode="tap" if z else "key")
        if z:
            walk((17.5, z), (17.5, 0))
    walk((-12.5, 0), (-12.5, front))
    for x in (-10, -5, 0, 5, 10, 15):
        walk((x, front))
        read("endcap")
    # From the belt end, aim at each person and the intervening scanner.
    for x, mode in [(7, "tap"), (11, "key")]:
        walk((x - .87, front))
        read("Customer", mode=mode)
        walk((x, front))
        read("checkout", mode=mode)
        walk((x + .82, front))
        read("Cashier", mode=mode)
    assert sorted(page.evaluate("tour.records()")) == sorted(studied)
    print("Checked eighteen endcap displays and both checkouts")
    walk((0, front), (0, 13.5))
    target = page.evaluate("tour.aim('exit')")
    page.touchscreen.tap(target["x"], target["y"])
    check(False, quay)

    find("#vista").tap()
    find("#travel").select_option(value="Bottle shop")
    check(False, quay)
    find("#interact").tap()
    check(True, spawn)
    check_delivery(0, -30.51)
    find("#outdoors").tap()
    check(False, quay)
    print("Cross aisles, physical exit, mobile map entry and Exit control passed")

    # A preview from a production walk can open the store without advancing
    # past the distributor or forgetting the player's selected course.
    find("#academies").tap()
    find('#walks [data-academy="wine"]').tap()
    find('#walks [data-stop="trade-retail"]').tap()
    assert page.evaluate("tour.arrive()") == "trade-retail"
    find("#interact").tap()
    find("#walks [data-shop]").tap()
    check(True, spawn)
    page.keyboard.press("Escape")
    check(False, quay)
    assert sorted(page.evaluate("tour.records()")) == sorted(studied)
    find("#academies").tap()
    assert find('#walks [data-continue="wine"]').is_visible()
    assert page.evaluate("tour.study().seen.wine") == []
    assert not errors, errors
    print("Opened the store from a retail preview and retained the course")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(has_touch=True, reduced_motion="reduce"))
        finally:
            browser.close()
