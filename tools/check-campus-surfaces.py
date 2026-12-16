#!/usr/bin/env python3
"""Render the three reported film shots on both touch and desktop Chromium.

CHROME=/usr/bin/chromium python3 tools/check-campus-surfaces.py

The test route replaces the automatic animation loop with a single-frame step.
Use real WebGL, film cameras, quality controls, materials and shader programs.
"""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

DOCS = Path(__file__).resolve().parents[1] / "docs"
SHOTS = {27: "The dairy meadow", 39: "At the sorting table", 45: "Copper & oak"}

# A failed accelerated canvas copy can return black without a network error.
# In a second pass also blank square RGBA byte uploads to exercise the material
# fallbacks separately, leaving e.g. the sky and the cow coats untouched.
FAULT = """
  const proto=WebGL2RenderingContext.prototype;
  window.blanks=0;
  for(const name of ['texImage2D','texSubImage2D']){
    const send=proto[name];
    proto[name]=function(...args){
      const src=args.at(-1), i=name==='texImage2D'?3:4;
      if(src instanceof HTMLCanvasElement && src.width>=512){
        const empty=document.createElement('canvas');
        empty.width=src.width;empty.height=src.height;
        args[args.length-1]=empty;blanks++;
      }else if(window.failBytes && src instanceof Uint8Array && args[i]>=512 &&
          args[i]===args[i+1] && src.length===4*args[i]*args[i+1]){
        args[args.length-1]=new Uint8Array(src.length);blanks++;
      }
      return send.apply(this,args);
    };
  }
"""
STEP = """
  window.stepShot=time=>{
    if(time!=null){
      if(!state.film)film.open();
      $('seek').value=time;$('seek').dispatchEvent(new Event('input'));
      film.frame(0);
    }else{
      if(state.film)film.close();
      position(1);
    }
    sun.target.position.set(camera.position.x,0,camera.position.z);
    sun.target.updateMatrixWorld();
    sun.position.copy(sun.target.position).add(new T.Vector3(-68,85,35));
    renderer.shadowMap.needsUpdate=true;
    drawWorld(time||0,0);
    const sample=document.createElement('canvas');
    sample.width=160;sample.height=100;
    const ctx=sample.getContext('2d');
    ctx.drawImage(view,0,0,160,100);
    const p=ctx.getImageData(0,0,160,100).data;
    let black=0,green=0,masonry=0;
    for(let i=0;i<p.length;i+=4){
      const r=p[i],g=p[i+1],b=p[i+2];
      if(r+g+b<18)black++;
      if(g>=70&&g>r*.92&&g>b*1.35)green++;
      if(r>=105&&r>g*1.21&&g>b*1.11)masonry++;
    }
    const gl=renderer.getContext();
    return {title:time==null?'Walk':$('shot').textContent,width:view.width,
      black,green,masonry,blanks,error:gl.getError(),lost:gl.isContextLost()};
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
        start, marker, end = path.read_text().rpartition("requestAnimationFrame(render);")
        assert marker, "Update frame hook"
        return route.fulfill(body=start + STEP + end, content_type="text/javascript")
    route.fulfill(path=path)


def check(browser, touch, fallback=False):
    page = browser.new_page(viewport={"width": 360, "height": 526} if touch else
                            {"width": 800, "height": 460}, device_scale_factor=2 if touch else 1,
                            has_touch=touch, is_mobile=touch, reduced_motion="reduce")
    page.set_default_timeout(100000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script("window.failBytes=" + ("true;" if fallback else "false;") + FAULT)
    page.route("**/*", serve)
    page.goto("http://sip.test/campus/")
    page.locator("#start").click()
    page.locator("#entry").wait_for(state="detached")
    for quality in (["light"] if fallback else ["light", "auto", "high"]):
        page.locator("#options").click()
        page.locator("#quality").select_option(quality)
        page.locator("#resume").click()
        for time, title in [*SHOTS.items(), (None, "Walk")]:
            frame = page.evaluate("time=>stepShot(time)", time)
            print("phone" if touch else "desktop", quality, frame)
            assert not errors, errors
            assert frame["title"] == title and not frame["error"] and not frame["lost"]
            assert frame["width"] >= (540 if touch else 800)
            assert frame["black"] < 320, "More than 2% of the daylight view is black"
            if time == 27:
                assert frame["green"] > 900, "Meadow lost its turf"
            if time == 45:
                assert frame["masonry"] > 1200, "Missing brick and stone"
            if fallback:
                assert frame["blanks"] > 0
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader", "--disable-accelerated-2d-canvas"])
        check(browser, True)
        check(browser, False)
        check(browser, True, fallback=True)
        browser.close()
