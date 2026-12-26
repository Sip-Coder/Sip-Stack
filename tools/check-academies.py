#!/usr/bin/env python3
"""Walk all production routes in Chromium, or pass academy IDs to isolate a failure.

    python tools/check-academies.py
    CHROME=/usr/bin/chromium python tools/check-academies.py wine coffee
    python tools/check-academies.py --guided

Serve the checkout through Playwright in a fresh profile. Suppress WebGL drawing
in the test response only, leaving campus geometry, collisions, interactions,
progress and pathfinding intact. Simulated times exclude reading and questions.
"""
import argparse
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


DOCS = Path(__file__).resolve().parents[1] / "docs"
URL = "http://sip.test/campus/"
ACADEMIES = (
    "water juice milk wine beer spirits coffee tea kombucha health protein "
    "energy carbonated fermented regional"
).split()
# The product copy is indexed by role, independently of the visit order.
ROLES = ["trade-dispatch", "trade-receiving", "trade-sommelier", "trade-retail"]
TRADE = [*ROLES[:2], "trade-retail", "trade-sommelier"]
BOTTLE_SHOP = {"wine", "beer", "spirits", "fermented"}  # The fermented lot is dry cider.

# Advance only the walk started by the UI. Never set a destination or position.
PROBE = """
  window.academyTest = {
    state, routes,
    checkView() {
      position(1);
      const panel=document.querySelector('#walks.live').getBoundingClientRect();
      const side=innerWidth>760||innerWidth>innerHeight;
      const right=side?panel.left:innerWidth, bottom=side?innerHeight:panel.top;
      const actor=operators.get(active);
      const visible=(place,height)=>{
        const point=new THREE.Vector3(place.x,ground(place.x,place.z)+height,place.z).project(camera);
        const x=(1+point.x)*innerWidth/2, y=(1-point.y)*innerHeight/2;
        if(!(x>8 && x<right-8 && y>8 && y<bottom-8 && Math.abs(point.z)<1))
          throw Error(place.name+' cropped at '+active.id+' '+[x,y,right,bottom]);
      };
      if(explore.inside){
        const market=explore.inside==='culture';
        const prefix=market?'Market order · ':'Shop order · ';
        const shelf=explore.home.scene.getObjectByName(prefix+state.study.current);
        if(!shelf)throw Error('Missing featured package '+prefix+state.study.current);
        const point=shelf.position.clone();
        if(!market)point.y+=.11;
        point.project(camera);
        const px=(1+point.x)*innerWidth/2,py=(1-point.y)*innerHeight/2;
        if(!(px>8&&px<right-8&&py>8&&py<bottom-8&&Math.abs(point.z)<1))
          throw Error('Order hidden by the lesson '+[px,py,right,bottom]);
        return;
      }
      visible(active,1.1);
      if(actor)visible(actor,1.6);
    },
    savedStudy() { return JSON.parse(localStorage.getItem(key)).study; },
    snapshot() {
      const {current, seen, complete} = state.study;
      return {x: p.x, y: p.y, z: p.z, active: active?.id, auto,
              destination: destination?.id, current, seen: seen[current], complete};
    },
    arrive(id) {
      if (!auto || destination?.id !== id) throw Error('Expected guided walk to ' + id);
      let steps = 0;
      while (auto && steps < 5000) {
        walk(.075);
        if (!explore.nav.valid(p.x, p.z, p.y)) throw Error('Left walkable ground en route to ' + id);
        steps++;
      }
      if (auto) throw Error('Stuck en route to ' + id);
      refresh();
      if(id==='trade-retail'&&explore.inside){
        if(!state.reduced&&!shopTrip)throw Error('No shopping tour');
        if(shopTrip&&document.querySelector('#walks').open)throw Error('Opened lesson before shelf');
        let frames=0;
        while(shopTrip&&frames<500){
          walk(.025);
          if(!explore.nav.valid(p.x,p.z,p.y))throw Error('Blocked store route '+[p.x,p.z]);
          frames++;
        }
        if(shopTrip||state.reduced&&frames)throw Error('Shop tour timing');
        return steps*.075+frames*.025;
      }
      if (active?.id !== id) throw Error('Expected ' + id + ', arrived at ' + active?.id);
      return steps * .075;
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
        assert marker and draw in start, "Update the campus test probe"
        return route.fulfill(body=start.replace(draw, "") + PROBE + end,
                             content_type="text/javascript")
    route.fulfill(path=path)


def run(page, selected, guided=False):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.route("**/*", serve)
    page.set_default_timeout(6000)
    dialog = page.locator("#walks")

    def ready(resume=False):
        page.locator("#resume-walk" if resume else "#start").click(timeout=60000)
        page.locator("#entry").wait_for(state="detached", timeout=60000)
        assert not errors, errors
        assert page.evaluate("!!window.academyTest"), "Campus did not initialize"
        assert page.locator("#loading").is_hidden()

    def click(selector):
        dialog.locator(selector).click()

    def visit(stop, opens=False):
        seconds = page.evaluate("id => academyTest.arrive(id)", stop)
        if not opens and stop != "trade-retail":
            page.locator("#interact").click()
        assert dialog.is_visible(), stop
        assert not errors, errors
        return seconds

    def chooser():
        ids = dialog.locator("[data-academy]").evaluate_all(
            "items => items.map(item => item.dataset.academy)")
        assert dialog.is_visible() and sorted(ids) == sorted(ACADEMIES), ids

    def continue_walk(academy, *, reload=False):
        click('.head [data-dismiss]')
        if reload:
            page.reload(wait_until="domcontentloaded", timeout=60000)
            ready(resume=True)
        page.locator("#academies").click()
        if reload:
            click("[data-mystery]")
            page.locator("#cancel").click()
            page.locator("#journal").click()
            page.locator('[data-action="tab-fields"]').click()
            page.locator('[data-action="itinerary"]').click()
            assert dialog.locator(f'[data-run="{academy}"]').is_visible()
            click("[data-all]")
        assert dialog.locator("[data-intro]").count() == 0
        click(f'[data-continue="{academy}"]')

    def completed():
        return page.evaluate("academyTest.state.study.complete")

    phase = "loading"
    try:
        page.goto(URL, wait_until="domcontentloaded", timeout=60000)
        ready()
        routes = page.evaluate("academyTest.routes")
        products = page.evaluate("async () => (await import('/campus/products.js')).products")
        assert sorted(routes) == sorted(ACADEMIES), routes.keys()
        for academy, stops in routes.items():
            assert len(stops) > len(TRADE) and stops[-len(TRADE):] == TRADE, (academy, stops)
            assert len(stops) == len(set(stops)), (academy, stops)

        phase = "welcome"
        page.locator("#interact").click()
        for lead in ("mentor", "guide"):
            phase = f"welcome → {lead}"
            click(f'[data-lead="{lead}"]')
            visit(lead)
        chooser()
        assert completed() == []
        click('[data-intro="juice"]')
        assert dialog.locator('[data-run="juice"]').is_visible()
        click('[data-all]')
        chooser()
        print("Reached Compass Court from the university gate", flush=True)

        done = []
        visits = 0
        for academy in selected:
            phase = f"{academy} / start"
            click(f'[data-academy="{academy}"]')
            stops = routes[academy]
            product = products[academy]
            itinerary = dialog.locator("[data-stop]").evaluate_all(
                "items => items.map(item => item.dataset.stop)")
            assert itinerary == stops, (academy, itinerary, stops)
            assert product["start"] in dialog.text_content()
            if guided and not done:
                click('[data-stop="trade-receiving"]')
                visit("trade-receiving")
                assert dialog.locator(".head small").inner_text().lower().startswith("preview")
                assert dialog.locator("[data-branch]").count() == 0
                assert page.evaluate("id => academyTest.savedStudy().seen[id]", academy) == []
                click(f'[data-academy="{academy}"]')
            button = "run" if guided else "start"
            click(f'[data-{button}="{academy}"]')
            if guided and not done:
                page.locator("#follow").click()
                page.locator("#follow").click()
            seconds = 0
            for n, stop in enumerate(stops, 1):
                phase = f"{academy} / {n} of {len(stops)} / {stop}"
                seconds += visit(stop, guided)
                stage = dialog.locator(f'[data-stage="{stop}"]')
                assert stage.is_visible(), stop
                page.evaluate("academyTest.checkView()")
                if stop not in TRADE[-2:] and page.evaluate("academyTest.state.reduced"):
                    assert stage.locator(".look").inner_text().endswith("?"), stop
                stage.locator("[data-machine]").first.wait_for(state="attached")
                assert stage.locator(".passage > div").count() == 2
                assert "preview" not in dialog.locator(".head small").inner_text().lower()
                for part in (".role", ".look", ".equipment"):
                    assert stage.locator(part).inner_text().strip(), (stop, part)
                if stop == "leaf-guarana":
                    assert "aril" in stage.inner_text() and "eye" in stage.inner_text()
                    photo = stage.locator('[data-photo="Guaraná fruit"]')
                    photo.press("Enter")
                    assert page.locator("#botanical-view h2").inner_text() == "Guaraná fruit"
                    page.keyboard.press("Enter")
                    assert stage.is_visible() and not page.locator("#botanical-view").is_visible()
                if stop in TRADE:
                    name = "Brewed Arabica coffee" if academy == "coffee" else product["product"]
                    assert stage.locator(".plant-photo").get_attribute("data-photo") == name
                    assert product["finish"][ROLES.index(stop)] in stage.text_content(), stop
                seen = page.evaluate("id => academyTest.savedStudy().seen[id]", academy)
                assert seen == stops[:n], (academy, seen)
                if stop == "trade-receiving":
                    assert dialog.locator("[data-branch]").count() == 0
                    assert stage.locator("[data-next]").get_attribute("data-next") == "trade-retail"
                    assert stage.locator("[data-next]").inner_text() == "Let's Shop!"
                if stop == "trade-retail":
                    bottled = academy in BOTTLE_SHOP
                    assert page.evaluate("academyTest.state.room.id") == ("shop" if bottled else "culture")
                    heading = dialog.locator("h2").inner_text()
                    assert heading.startswith(("Aisle ", "Cooler door ") if bottled else "Market · "), heading
                    assert "restaurant" in stage.locator("[data-next]").inner_text().lower()
                if stop in TRADE[-2:]:
                    if academy in ("beer", "milk", "coffee", "tea"):
                        assert "bottle" not in stage.locator(".look").inner_text().lower()
                    remaining = stops[n] if n < len(stops) else ""
                    assert stage.locator("[data-next]").get_attribute("data-next") == remaining
                if guided and stop == "trade-receiving":
                    page.keyboard.press("Enter")
                elif guided and not done and stop == "trade-retail":
                    before = page.evaluate("academyTest.snapshot()")
                    click("[data-shop]")
                    assert not dialog.is_visible() and page.evaluate("academyTest.snapshot()") == before
                    assert page.locator("#directions").get_attribute("aria-label") == "Visit restaurant"
                    page.locator("#directions").click()
                elif n == 3 and not done:
                    # Continue must restore guided/manual mode, including on reload.
                    continue_walk(academy, reload=guided)
                elif n == 1:
                    # Enter on a focused control keeps its usual behavior.
                    stage.locator("summary").press("Enter")
                    assert stage.locator("details").evaluate("d => d.open")
                    stage.locator("summary").press("Enter")
                    dialog.locator("h2").focus()
                    page.keyboard.press("Control+ArrowRight")
                    assert stage.is_visible()
                    page.keyboard.press("Enter")
                elif n == 2 or n == len(stops):
                    page.keyboard.press("ArrowRight")
                else:
                    click("[data-next]")
                visits += 1

            phase = f"{academy} / retail question"
            assert product["question"] in dialog.text_content()
            assert academy not in completed()
            click('[data-answer="wrong"]')
            assert product["why"] in dialog.get_by_role("alert").inner_text()
            assert academy not in completed(), "Wrong answer granted completion"
            if not done:
                # Closing a pending field check must never restart the walk.
                continue_walk(academy)
                assert product["question"] in dialog.text_content()
            click('[data-answer="correct"]')
            done.append(academy)
            assert sorted(completed()) == sorted(done), completed()
            click("[data-all]")
            chooser()
            print(f"{academy}: {len(stops)} stops, {seconds:.1f}s walking, retry passed", flush=True)

        if guided:
            academy = selected[0]
            phase = f"{academy} / replay"
            saved = page.evaluate("id => academyTest.savedStudy().seen[id]", academy)
            click(f'[data-academy="{academy}"]')
            click(f'[data-run="{academy}"]')
            for stop in routes[academy]:
                visit(stop, True)
                if stop == "trade-receiving":
                    assert dialog.locator("[data-next]").inner_text() == "Let's Shop!"
                if stop == routes[academy][0]:
                    continue_walk(academy)
                else:
                    click("[data-next]")
            click('[data-answer="correct"]')
            assert page.evaluate("id => academyTest.savedStudy().seen[id]", academy) == saved
            assert sorted(completed()) == sorted(done)
            print(f"{academy}: replayed shop and restaurant and retained previous credit", flush=True)

        phase = "saved progress"
        page.reload(wait_until="domcontentloaded", timeout=60000)
        ready(resume=True)
        assert sorted(completed()) == sorted(done), completed()
        page.locator("#academies").click()
        chooser()
        assert not errors, errors
        print(f"Passed {len(done)} academies and {visits} visits, including reload", flush=True)
    except Exception:
        print(f"Failed at {phase}", flush=True)
        if errors:
            print("Browser errors", errors, flush=True)
        if not page.is_closed():
            print(page.evaluate("window.academyTest?.snapshot()"), flush=True)
            print(page.locator("body").inner_text()[-700:], flush=True)
        raise


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("academy", nargs="*", help="Academy IDs, default all 15")
    parser.add_argument("--guided", action="store_true",
                        help="Auto-open each station, test a detour and return to the tour after browsing")
    parser.add_argument("--motion", action="store_true", help="Trace every segment of the animated shop visit")
    parser.add_argument("--phone", action="store_true", help="Check lesson framing in a portrait touch viewport")
    args = parser.parse_args()
    selected = args.academy or ACADEMIES
    if len(selected) != len(set(selected)) or set(selected) - set(ACADEMIES):
        parser.error("Choose distinct academy IDs from " + ", ".join(ACADEMIES))
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas", "--disable-dev-shm-usage"])
        try:
            mobile = dict(viewport={"width":390, "height":715}, has_touch=True, is_mobile=True) if args.phone else {}
            run(browser.new_page(reduced_motion="no-preference" if args.motion else "reduce", **mobile), selected, args.guided)
        finally:
            browser.close()
