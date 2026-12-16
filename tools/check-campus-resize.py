#!/usr/bin/env python3
"""Check mobile campus frames at resolution changes and film cuts.

CHROME=/usr/bin/chromium python3 tools/check-campus-resize.py
"""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

DOCS = Path(__file__).resolve().parents[1] / "docs"

# Run the real render loop one frame at a time. Only advance the timing samples
# between checkpoints, so the 12th sample and every resize use real WebGL.
PROBE = """
  const writes=[];
  for(const key of ['width','height']){
    const prop=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,key);
    Object.defineProperty(view,key,{...prop,set(value){
      writes.push(key);prop.set.call(this,value);
    }});
  }
  let tick=1000;
  window.settled=()=>!resizeTimer && width===innerWidth && height===innerHeight;
  window.stepFrame=({slow,cut})=>{
    const outside=writes.splice(0);
    if(slow)for(let i=0;i<11;i++)adapt(tick+=70,false);
    if(cut!=null){
      $('seek').value=cut;
      $('seek').dispatchEvent(new Event('input'));
    }
    render(tick+=slow?70:16);
    const gl=renderer.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
    const pixels=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    let lit=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]|pixels[i+1]|pixels[i+2])lit++;
    return {w,h,lit,scale,outside,writes:writes.splice(0),error:gl.getError(),
      lost:gl.isContextLost(),fade:+getComputedStyle($('fade')).opacity,
      shot:state.film?$('shot').textContent:null,playing:$('pause').ariaLabel==='Pause film'};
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
        pieces = path.read_text().split("requestAnimationFrame(render);")
        assert len(pieces) == 3, "Update frame hooks"
        js = pieces[0] + pieces[1] + PROBE + pieces[2]
        return route.fulfill(body=js, content_type="text/javascript")
    route.fulfill(path=path)


def check(browser):
    page = browser.new_page(viewport={"width": 320, "height": 560}, has_touch=True,
                            is_mobile=True, device_scale_factor=2.75, reduced_motion="no-preference")
    page.set_default_timeout(90000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.route("**/*", serve)
    page.goto("http://sip.test/campus/")
    page.locator("#start").click()
    page.locator("#entry").wait_for(state="detached")

    def frame(label, *, slow=False, cut=None, resized=False):
        f = page.evaluate("stepFrame", {"slow": slow, "cut": cut})
        print(label, f)
        assert not errors, errors
        assert not f["lost"] and not f["error"], f
        assert f["lit"] > .9 * f["w"] * f["h"], f"Blank frame at {label}"
        assert not f["outside"], f"Canvas cleared between frames at {label}"
        assert sorted(f["writes"]) == (["height", "width"] if resized else []), f
        size = page.viewport_size
        assert (f["w"], f["h"]) == tuple(int(size[k] * f["scale"]) for k in ("width", "height")), f
        if cut is not None:
            assert f["shot"] == "The dairy meadow" and f["playing"] and f["fade"] == 0, f
        return f["scale"]

    def resize(w, h):
        page.set_viewport_size({"width": w, "height": h})
        page.wait_for_function("settled()")
        return frame(f"Resize {w}×{h}", resized=True)

    scale = frame("Walk")
    for mode, height in [("Walk", 563), ("Film", 561)]:
        if mode == "Film":
            page.locator("#cinema").click()
        assert frame(mode + " one slow window", slow=True) == scale
        # The cut is exact and the film is playing. A dip to black here would
        # hide a full displayed frame on a phone even with a healthy canvas.
        lower = frame(mode + " downscale", slow=True, resized=True,
                      cut=24 if mode == "Film" else None)
        assert lower < scale, "Expected an adaptive downscale"
        assert resize(320, height) == lower, "Address bar reset the learned scale"
        scale = lower

    page.locator("#end-film").click()
    assert resize(561, 320) == scale
    page.evaluate("dispatchEvent(new Event('resize'))")
    assert frame("Duplicate resize") == scale

    page.locator("#options").click()
    page.locator("#quality").select_option("light")
    page.locator("#resume").click()
    assert frame("Light", resized=scale != 1.5) == 1.5
    assert resize(320, 561) == 1.5
    for _ in range(2):
        assert frame("Light under load", slow=True) == 1.5
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas"])
        check(browser)
        browser.close()
