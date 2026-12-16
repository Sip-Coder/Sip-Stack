#!/usr/bin/env python3
"""Walk every bottle shop aisle, read each section and return to the quay.

    CHROME=/usr/bin/chromium python3 -B tools/check-bottle-shop.py

Use the exploration harness to advance the real walker without rendering
WebGL frames. Check both the action prompt and the ray behind a screen tap.
"""
from importlib.util import module_from_spec, spec_from_file_location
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
      if(side==='endcap')return Math.abs(dx)<.25 && dz>1 && dz<2.5;
      if(side==='checkout')return s.name==='Checkout' && dx>0 && dx<2.5;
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
    return {name:item.name,detail:item.detail,id:item.shelf?.id,styles:item.shelf?.styles,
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
            assert abs(target["width"] - 5 / 6) < .001, section
            assert abs(target["x"] - section["x"]) < .01, section
            assert find("#interact span").inner_text() == "Study door"
        if reserve:
            assert section.get("reserve") == reserve and not section.get("id"), section
            assert find("#interact span").inner_text() == "Study " + side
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
            assert len(set(meanings)) == 3 and all(len(t) > 25 for t in meanings)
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
        if reserve or door:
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

    launch("#start")
    quay = page.evaluate("tour.approach('shop')")
    page.evaluate("tour.aim('shop')")
    page.keyboard.press("e")
    spawn = check(True)
    assert page.evaluate("tour.inventory()") == {"sections": 30, "fixtures": 60, "doors": 36}
    find("#shop-plan").click()
    assert find("#shop-guide").is_visible()
    assert find("#shop-guide [data-aisle]").count() == 6
    for aisle in range(1, 7):
        find(f'#shop-guide [data-aisle="{aisle:02d}"]').click()
        span = find("#shop-guide .shop-bays div:last-child small").text_content()
        assert span == f"Doors {6 * aisle - 5}–{6 * aisle}", (aisle, span)
    find("#shop-guide [data-hunt]").click()
    assert find("#shop-guide").is_hidden()
    check(True, spawn)
    print("Entered on foot from Merchant Row and checked the store plan")

    # The player can circle endcaps, but cannot cross case stacks, the
    # middle of a gondola, a checkout, a cooler or an exterior wall.
    for point in [(0, 8), (5, 4.7), (-5, -4.7), (7, 12.2), (2.5, -14.6), (16.1, 0)]:
        assert page.evaluate("point => tour.blocked(...point)", point), point

    lanes = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]
    front = 9.7
    walk((spawn["x"], front))
    for i, x in enumerate(lanes):
        if i == 3:
            page.set_viewport_size({"width": 390, "height": 844})
        walk((x, front), (x, 4.7))
        if not i:
            assert "Keep looking" in read(1)
            assert page.evaluate("tour.score()") == 0
            reserves("counter", [(-12.5, "bourbon"), (-11, "scotch"), (-9.5, "brandy"),
                                 (-8, "rum"), (-6.5, "agave")])
            walk((x, 12), (x, 4.7))
        read(-1)
        read(1)
        walk((x, -4.7))
        read(-1)
        read(1)
        assert page.evaluate("tour.score()") == i + 1
        if i == 3:
            saved = check(True)
            launch("#resume-walk")
            check(True, saved)
            assert page.evaluate("tour.score()") == 4
            read(1)  # Revisiting the same shelf must not count twice.
            print("Resumed at the same shelf on a phone")
        walk((x, -12.5))
        # Every door opens independently, but a cooler bank only earns
        # one entry in the student's shelf record.
        before = len(studied)
        for number in range(i * 6 + 1, i * 6 + 7):
            for mode in ("key", "tap"):
                cooler(number, mode)
                assert len(studied) == before + 1, number
        walk((x, -12.5), (x, front))
    assert len(studied) == 30
    print("Walked all six aisles both ways and studied 30 sections including all 36 cooler doors")

    # Traverse all three cross aisles without ever setting player position.
    walk((12.5, 0), (-12.5, 0))
    reserves("case", [(-10, "scotch"), (-5, "agave")])
    walk((-12.5, 0), (-12.5, -11), (-7.5, -11), (-7.5, -12.5))
    # Pale ale and stout are in the same cooler as IPA. Neither should
    # finish the hunt just because the parent section is correct.
    for number in (7, 12):
        assert "Keep looking" in cooler(number, "key")
        assert page.evaluate("tour.score()") == 6
    assert "All seven shelves found" in cooler(9, "tap")
    assert page.evaluate("tour.score()") == 7
    print("Found all seven shelf hunt targets, including the final chilled IPA")
    walk((-7.5, -11), (12.5, -11), (12.5, front), (-12.5, front))
    for x in (-10, -5, 0, 5, 10):
        walk((x, front))
        read("endcap")
    walk((9, front), (9, 12.2))
    read("checkout")
    assert sorted(page.evaluate("tour.records()")) == sorted(studied)
    print("Checked five endcap displays and the checkout")
    walk((9, front), (0, front), (0, 13.5))
    target = page.evaluate("tour.aim('exit')")
    page.touchscreen.tap(target["x"], target["y"])
    check(False, quay)

    find("#vista").tap()
    find("#travel").select_option(value="Bottle shop")
    check(False, quay)
    find("#interact").tap()
    check(True, spawn)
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
