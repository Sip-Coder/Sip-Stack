#!/usr/bin/env python3
"""Exercise the actual atlas dialogs, animations and WebGL lifecycle in Chromium.

CHROME=/usr/bin/chromium python tools/check-equipment-viewer.py
The test mounts the walk and atlas on their own, without loading the valley.
"""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


DOCS = Path(__file__).resolve().parents[1] / "docs"
HEAD = (DOCS / "campus/index.html").read_text().split('<script type="module"')[0]
PAGE = HEAD + """</head><body>
<dialog id="equipment" aria-label="Equipment atlas"></dialog>
<dialog id="walks" aria-labelledby="walk-heading"></dialog>
<dialog id="botanical-view"><figure></figure><h2></h2><button autofocus>Close</button></dialog>
</body>"""


def serve(route):
    url = urlsplit(route.request.url)
    path = (DOCS / url.path.lstrip("/")).resolve()
    if url.hostname != "sip.test" or not path.is_relative_to(DOCS):
        return route.fulfill(status=404)
    if url.path == "/campus/test.html":
        return route.fulfill(body=PAGE, content_type="text/html")
    if not path.is_file():
        return route.fulfill(status=404)
    route.fulfill(path=path)


SETUP = """async () => {
    const {equipmentAtlas}=await import('./equipment.js');
    const {academyWalks}=await import('./walks.js');
    const {lookup}=await import('./world.js');
    const state={reduced:true},visits=[];
    const shared={state,save(){},pause(){},resume(){}};
    const equip=equipmentAtlas({...shared,advance:()=>training.advance(),walk:(a,s)=>training.visit(a,s)});
    const training=academyWalks({...shared,equip,travel:(id,guided)=>visits.push([id,guided])});
    const counts={mounted:0,disposed:0};
    let fail=true;
    THREE.WebGLRenderer=class extends THREE.WebGLRenderer {
      constructor(...args){
        if(fail){fail=false;throw Error('Simulated GPU unavailable')}
        super(...args);
        counts.mounted++;
        const release=this.dispose;
        this.dispose=()=>{counts.disposed++;release()};
        window.loss=this.getContext().getExtension('WEBGL_lose_context');
      }
    };
    Object.assign(window,{training,state,visits,counts,lookup,equip});
    training.detail('water');
}"""


def run(page):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if
            (m.type == "error" and "Simulated GPU unavailable" not in m.text)
            or "INVALID_OPERATION" in m.text else None)
    page.route("**/*", serve)
    page.set_default_timeout(60_000)
    page.goto("http://sip.test/campus/test.html")
    page.evaluate(SETUP)
    viewer = page.locator("#equipment")
    walks = page.locator("#walks")
    ready = viewer.locator("[data-play]:enabled")

    walks.locator("[data-run]").tap()
    page.evaluate("training.interact(lookup['source-spring'])")
    walks.locator("[data-machine]").first.tap()
    retry = viewer.locator("[data-retry]")
    retry.wait_for()
    assert page.evaluate("!state.inspected?.length")
    assert viewer.locator("[data-step]:enabled").count() == 0
    retry.tap()
    ready.wait_for()
    assert page.evaluate("state.inspected") == ["water/intake-strainer"]
    assert "1 / 2" in viewer.locator(".browse-controls small").inner_text()
    assert ready.get_attribute("aria-pressed") == "false"

    # A canvas arrow or a focused control's Enter must stay on the same model.
    viewer.locator("canvas").press("ArrowRight")
    viewer.locator("[data-step]").first.press("Enter")
    assert viewer.locator('[data-step][aria-pressed="true"]').count() == 1
    viewer.locator(".machine-pins button").first.tap()
    assert viewer.locator(".part-note").evaluate("""el=>{
      const box=el.getBoundingClientRect(),notes=el.parentElement.getBoundingClientRect();
      return box.top>=notes.top&&box.bottom<=notes.bottom;
    }""")

    # Force a context interruption on a paused view, then restore it.
    page.evaluate("loss.loseContext()")
    retry.wait_for()
    assert viewer.locator(".machine-pins").is_hidden()
    assert not ready.count()
    page.evaluate("loss.restoreContext()")
    ready.wait_for()
    assert viewer.locator(".machine-pins button").first.is_visible()
    assert len(page.evaluate("state.inspected")) == 1

    viewer.locator("h2").press("ArrowRight")
    ready.wait_for()
    assert "2 / 2" in viewer.locator(".browse-controls small").inner_text()
    page.keyboard.press("Escape")
    assert page.evaluate("counts") == {"mounted": 2, "disposed": 2}
    assert walks.is_visible()

    # A comparison belongs to this station. Returning must not reissue travel.
    # Opening and scrolling a long station must not move or cover the controls.
    footer = walks.locator("footer")
    bounds = footer.bounding_box()
    walks.locator(".background summary").tap()
    assert walks.locator(".station-notes").evaluate("""el=>{
      el.scrollTop=el.scrollHeight;
      return el.scrollTop>0 && el.getBoundingClientRect().bottom<=el.nextElementSibling.getBoundingClientRect().top+1;
    }""")
    assert bounds == footer.bounding_box()
    assert footer.evaluate("""el=>[...el.querySelectorAll('button')].every(button=>{
      const r=button.getBoundingClientRect();
      return r.bottom<=innerHeight && button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    })""")
    walks.locator("[data-bench]:not([data-machine])").tap()
    viewer.locator("[data-look]").first.tap()
    viewer.locator("[data-visit]").tap()
    assert page.evaluate("visits") == [["source-spring", True]]
    assert walks.is_visible()
    walks.locator("[data-machine]").last.tap()
    viewer.locator("h2").press("Enter")
    assert page.evaluate("visits.at(-1)") == ["source-filter", True]

    # The independent atlas should expose every destination for shared tools.
    page.evaluate("equip('water')")
    viewer.locator("input").fill("finished water case racks")
    viewer.locator("[data-look]").first.tap()
    viewer.locator("[data-stop-choice]").select_option("trade-receiving")
    viewer.locator("[data-visit]").tap()
    assert page.evaluate("visits.at(-1)[0]") == "trade-receiving"
    assert page.evaluate("counts.mounted===counts.disposed")
    assert not errors, errors
    print("Passed equipment viewer controls, recovery, cleanup and walk integration.")


if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROME"),
            args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
        )
        run(browser.new_page(viewport={"width": 360, "height": 527}, is_mobile=True, has_touch=True))
        browser.close()
