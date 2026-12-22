#!/usr/bin/env python3
"""Check Academy Map travel in a fresh Chromium profile.

    CHROME=/usr/bin/chromium python tools/check-valley.py

Only the local campus.js response is instrumented. Skip WebGL draws and the
animation loop, then exercise the actual controls, navigation and saved walk.
DOM clicks cover even pins hidden at the current orbit. This doesn't check
visual placement or touch hit targets.
"""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


DOCS = Path(__file__).resolve().parents[1] / "docs"
URL = "http://sip.test/campus/"
GUILDS = {
    "Source": ("water", "juice", "milk"),
    "Cask": ("wine", "beer", "spirits"),
    "Steep": ("coffee", "tea", "kombucha"),
    "Energy": ("health", "protein", "energy"),
    "Culture": ("carbonated", "fermented", "regional"),
}

# Broad bounds allow moving an arrival spot around an obstacle within its area.
# Each rectangle is (min x, max x, min z, max z) in campus metres.
REGIONS = {
    "Source": (-55, -12, -62, -34),
    "Cask": (-50, -18, -17, 12),
    "Steep": (18, 49, -16, 16),
    "Energy": (49, 76, -17, 16),
    "Culture": (17, 49, 17, 44),
    "Library": (12, 34, -55, -33),
    "Compass Court": (-10, 10, -18, 3),
    "Stall": (-23, -10, 24, 35),
    "Bridge": (-9, 9, 14, 18),
    "Starting point": (-12.06, -12.04, 54.34, 54.36),
}

PROBE = """
  window.valleyTest = {
    mapView:()=>[zoom,orbit,pitch,centreX,centreZ],
    checkSkyline() {
      // A missing press bolt dimension once turned a color into a height.
      scene.traverse(mesh=>{
        if (!mesh.isInstancedMesh || !mesh.count) return;
        mesh.computeBoundingBox();
        const {min,max}=mesh.boundingBox;
        if (!(max.y-min.y < camera.far))
          throw Error(mesh.geometry.type + ' extends from y=' + min.y + ' to ' + max.y);
      });
    },
    arrive() {
      if (!auto) throw Error('Expected a guided walk');
      for (let i=0; auto && i<5000; i++) walk(.075);
      if (auto) throw Error('Blocked on route to ' + destination.id);
      refresh();
      return active?.id;
    },
    read() {
      position(0);
      const bubbles = scene.getObjectByName('Bubble trail');
      const saved = JSON.parse(localStorage.getItem(key));
      const free = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz]) =>
        [.1,.2,.3,.4,.5].every(d => nav.valid(p.x+d*dx, p.z+d*dz, p.y)));
      return {
        player:p, saved:saved.player, valid:nav.valid(p.x,p.z,p.y), free,
        active:active?.id, nearest:nearest()?.id,
        facing:active && Math.cos(p.yaw-Math.atan2(active.x-p.x,p.z-active.z))>.99,
        level:nav.height(p.x,p.z,p.y), eye:camera.position.y,
        progress:[state.quest,state.study], stored:[saved.quest,saved.study],
        overhead, auto, destination:destination?.id, watching:watching?.id,
        observe:observe?.id, steps:route.length,
        // Older builds use an instanced ring mesh instead of bubbles.
        count:bubbles ? bubbles.geometry.instanceCount : marks.count,
        visible:bubbles ? bubbles.visible : marks.count>0
      };
    }
  };
"""


def serve(route):
    url = urlsplit(route.request.url)
    path = (DOCS / url.path.lstrip("/")).resolve()
    if path.is_dir():
        path /= "index.html"
    if url.hostname != "sip.test" or not path.is_relative_to(DOCS) or not path.is_file():
        return route.fulfill(status=404)
    if path == DOCS / "campus/campus.js":
        code = path.read_text(encoding="utf-8")
        start, marker, end = code.rpartition("requestAnimationFrame(render);")
        draw = "renderer.render(scene,camera);"
        assert marker and draw in start, "Update the Academy Map test probe"
        return route.fulfill(body=start.replace(draw, "{}").replace("renderer.render(home.scene,camera);", "").replace("k.trolley.render(renderer);", "{}") + PROBE + end,
                             content_type="text/javascript")
    route.fulfill(path=path)


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", serve)
    page.set_default_timeout(6000)
    find = page.locator

    def start(button):
        page.goto(URL, wait_until="domcontentloaded", timeout=60000)
        find(button).click(timeout=60000)
        find("#entry").wait_for(state="detached", timeout=60000)
        assert not errors, errors

    def read():
        return page.evaluate("valleyTest.read()")

    def follow_tea():
        find("#academies").click()
        find('#walks [data-academy="tea"]').click()
        find('#walks [data-run="tea"]').click()

    # Bank a real story decision and a guided academy visit. Leaving the
    # observation panel should retain the bench until a map jump clears it.
    start("#start")
    page.evaluate("valleyTest.checkSkyline()")
    find("#gate-start").click()
    assert find("#gate-tour").is_visible()
    for _ in range(16):
        if find("#gate-next").inner_text() == "Finish tutorial":
            break
        page.keyboard.press("ArrowRight")
    assert "0 / 15" in find("#gate-copy").inner_text()
    find("#gate-next").click()
    find("#options").click()
    find("#gate-replay").click()
    assert find("#gate-title").inner_text() == "Welcome to Sip Academy"
    page.keyboard.press("Escape")
    zoom = find("#map-zoom")
    assert zoom.is_hidden()
    find("#vista").click()
    assert zoom.is_visible()
    def distance():
        return page.evaluate("valleyTest.mapView()[0]")
    initial = distance()
    find("#zoom-in").click()
    assert distance() < initial
    page.keyboard.press("-")
    assert abs(distance() - initial) < .001
    page.keyboard.press("=")
    assert distance() < initial
    find("#zoom-out").click()
    assert abs(distance() - initial) < .001
    start_view = page.evaluate("valleyTest.mapView()")
    find("#zoom-in").click()
    assert find("#map-pan").get_attribute("aria-pressed") == "true"
    page.mouse.move(320, 280)
    page.mouse.down()
    page.mouse.move(450, 370, steps=4)
    page.mouse.up()
    shifted = page.evaluate("valleyTest.mapView()")
    assert shifted[1:3] == start_view[1:3] and shifted[3:] != start_view[3:]
    find("#map-home").click()
    assert page.evaluate("valleyTest.mapView()") == start_view
    find("#vista").click()
    assert zoom.is_hidden()
    pins = find("#pins button")
    drawer = find("#guild-drawer")
    guilds = find("#guilds")
    assert drawer.is_hidden() and guilds.is_hidden()
    assert sorted(pins.all_text_contents()) == sorted(REGIONS)
    travel = find("#travel")
    assert travel.is_hidden()
    options = travel.locator(":scope > option").evaluate_all(
        "items => items.map(o => [o.value, o.textContent, o.disabled])")
    assert options[0][0] == "" and options[0][2]
    assert sorted(options[1:]) == sorted([name, name, False] for name in REGIONS)
    find("#academies").click()
    find("#walks [data-mystery]").click()
    assert page.evaluate("valleyTest.arrive()") == "stall"
    find("#interact").click()
    for action in ("accept", "continue"):
        find(f'#story [data-action="{action}"]').press("Enter")
    follow_tea()
    assert page.evaluate("valleyTest.arrive()") == "leaf-tips"
    find("#walks .head [data-dismiss]").click()
    first = read()
    progress = first["progress"]
    assert progress[0]["accepted"] and progress[1]["seen"]["tea"] == ["leaf-tips"]
    assert first.get("watching") == "leaf-tips"

    def check_drawer(name, before):
        assert drawer.is_visible() and guilds.get_attribute("aria-expanded") == "true", name
        assert find("#guild-title").text_content() == name + " Guild", name
        stops = find("#academy-stops button[data-stop]").evaluate_all(
            "items => items.map(item => item.dataset.stop)")
        assert sorted(stops) == sorted(GUILDS[name]), (name, stops)
        cards = find("#academy-stops button").evaluate_all("""items => items.map(button => {
          const art = getComputedStyle(button, '::before');
          return [art.backgroundImage, art.backgroundPosition, button.textContent,
                  button.getAttribute('aria-label'), button.clientWidth, button.scrollWidth];
        })""")
        assert len({card[1] for card in cards}) == len(stops), (name, cards)
        for image, _, label, action, width, scroll in cards:
            assert 'academy-drinks.webp' in image and action == f'Travel to {label} Academy'
            assert width >= 44 and width >= scroll, (label, width, scroll)
        assert read() == before, f"Opening {name} changed the walk"

    def check_landing(name):
        landing = read()
        p = landing["player"]
        assert landing["valid"] and landing["free"] and p["y"] == landing["level"], (name, p)
        assert abs(landing["eye"] - p["y"] - 1.72) < .001, (name, landing["eye"], p)
        assert not any(landing.get(field) for field in (
            "auto", "overhead", "steps", "destination", "watching", "observe", "count", "visible"
        )), (name, landing)
        assert find("#pins").is_hidden() and find("#course").is_hidden(), name
        assert drawer.is_hidden() and guilds.is_hidden(), name
        assert find("#vista").get_attribute("aria-pressed") == "false", name
        assert p == landing["saved"], (name, p, landing["saved"])
        assert landing["progress"] == landing["stored"] == progress, name
        assert not errors, errors
        return landing

    arrivals = {}
    hovered = 0
    for name, (left, right, top, bottom) in REGIONS.items():
        if arrivals:
            follow_tea()
            walking = read()
            assert walking["auto"] and walking["steps"] > 0, name
            assert walking["destination"] == walking["observe"] == "leaf-roll", name
            assert walking["count"] and walking["visible"], name
        find("#vista").click()
        browsing = read()
        assert browsing["overhead"] and find("#vista").get_attribute("aria-pressed") == "true"
        pin = pins.filter(has_text=name)
        if name in GUILDS and pin.is_visible():
            pin.hover()
            assert drawer.is_hidden() and read() == browsing, name
            pin.focus()
            assert drawer.is_hidden() and read() == browsing, name
            hovered += 1
        if name == "Starting point":
            pin.click()
        else:
            pin.evaluate("button => button.click()")
        if name in GUILDS:
            check_drawer(name, browsing)
            find("#close-guilds").click()
            assert drawer.is_hidden() and guilds.get_attribute("aria-expanded") == "false"
            assert read() == browsing, name
            pin.evaluate("button => button.click()")
            find("#guild-entrance").click()
        p = check_landing(name)["player"]
        assert left <= p["x"] <= right and top <= p["z"] <= bottom, (name, p)
        arrivals[name] = p
        print(f"{name} landed at ({p['x']}, {p['z']})", flush=True)
    assert hovered, "No guild pin was available for hover and focus"
    print(f"Hover and focus left {hovered} visible guild pins closed", flush=True)

    # A narrow phone may project several landmarks off screen. All destinations
    # must remain reachable through the list, with the same position and view.
    page.set_viewport_size({"width": 390, "height": 844})
    for name, player in arrivals.items():
        find("#vista").click()
        assert travel.is_visible() and travel.input_value() == "", name
        travel.select_option(value=name)
        jump = read()
        if name == "Starting point":
            # Portrait arrivals face slightly left to frame the gate.
            player = dict(player, yaw=-.078)
        assert not jump["overhead"] and jump["player"] == jump["saved"] == player, name
        assert travel.is_hidden() and travel.input_value() == "", name
        assert jump["progress"] == jump["stored"] == progress, name
    print("All ten phone menu choices match the pins and reset", flush=True)

    # The Field Journal can be opened on foot or over the Academy Map.
    def campus_plan():
        find("#journal").click()
        find('#story [data-action="map"]').click()
        assert find("#story-heading").inner_text() == "Campus plan"

    find("#vista").click()
    campus_plan()
    find("#story").get_by_role("button", name="Go to Compass Court").click()
    assert find("#story").is_hidden()
    assert check_landing("journal button")["player"] == arrivals["Compass Court"]
    assert find("#place").inner_text() == "Compass Court"
    start("#resume-walk")
    assert check_landing("resumed court")["player"] == arrivals["Compass Court"]

    # Directions should reveal the trail without changing position.
    find("#vista").click()
    campus_plan()
    find("#story").get_by_role("button", name="Show directions").click()
    preview = read()
    assert preview["player"] == arrivals["Compass Court"]
    assert not preview["overhead"] and not preview["auto"] and preview["visible"]
    assert preview["destination"] == "bridge" and find("#follow").is_visible()

    find("#follow").click()
    assert page.evaluate("valleyTest.arrive()") == "bridge"
    campus_plan()
    find('#story [data-action="compass-rose"]').click()
    assert check_landing("journal compass rose")["player"] == arrivals["Compass Court"]
    print("Journal court travel, saved arrival, directions and compass rose passed", flush=True)

    outdoor = travel.locator('optgroup option').all_text_contents()
    assert outdoor == ["Vineyard", "Hop yard", "Dairy pasture", "Botanical garden",
                       "Mill Reach", "Orchard", "Riverside Stall", "Terrace", "South Gate", "Brewhouse",
                       "Source Hall", "Garden Laboratory", "Sunset Terrace", "Terrace Market", "Clocktower Hall",
                       "Globe Archives", "Watermill", "Bottle shop"], outdoor
    for name in outdoor:
        find("#vista").click()
        travel.select_option(value=name)
        assert check_landing(name)["player"], name
    print("All garden, farm, river and building approaches are walkable on mobile", flush=True)

    for guild, academies in GUILDS.items():
        for academy in academies:
            find("#vista").click()
            browsing = read()
            guilds.click()
            find(f'#guild-list button[data-guild="{guild}"]').click()
            check_drawer(guild, browsing)
            find(f'#academy-stops button[data-stop="{academy}"]').click()
            landing = check_landing(academy)
            assert landing["active"] == landing["nearest"] == academy, academy
            assert landing["facing"] and find("#interact").is_enabled(), academy
            assert find("#interact span").text_content() == "Inspect " + academy.title(), academy
        print(f"{guild} phone drawer landed facing each of its three exhibits", flush=True)

    # Back out without choosing a pin. The route should still be available
    # for manual walking or for resuming the paused Follow path control.
    follow_tea()
    before = read()
    find("#vista").click()
    assert "Return to walk" in find("#interact").inner_text()
    find("#interact").click()
    after = read()
    assert not after["overhead"] and not after["auto"]
    for field in ("player", "destination", "steps", "count", "visible", "progress"):
        assert before[field] == after[field], (field, before[field], after[field])
    assert after["steps"] > 0 and after["visible"]
    start("#resume-walk")
    resumed = read()
    assert resumed["player"] == after["player"] and resumed["progress"] == progress
    assert not errors, errors
    print("All ten pins, Return to walk, journal, academy progress and resume passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            run(browser.new_page(reduced_motion="reduce"))
        finally:
            browser.close()
