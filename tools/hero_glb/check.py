"""Check the Heroes gallery and compare its phone cost with Village.

Use Python Playwright, Chromium and the unpacked official three@0.170.0 npm package.
THREE_ROOT=/path/to/three python tools/hero_glb/check.py --output /tmp/heroes.json
"""

import argparse
import json
import os
from pathlib import Path
import runpy
from statistics import median, quantiles
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

REPO = Path(__file__).resolve().parents[2]
MOBILE = dict(viewport={"width": 412, "height": 915}, device_scale_factor=2.6,
              is_mobile=True, has_touch=True)
TABLET = dict(viewport={"width": 768, "height": 1024}, device_scale_factor=2,
              is_mobile=True, has_touch=True)
DESKTOP = dict(viewport={"width": 1440, "height": 960}, device_scale_factor=1)
GALLERY = "/hero-gallery/"
MODELS = {GALLERY + f"models/{name}.glb" for name in ("sippy", "roma", "hummin")}
SELECTORS = {"gallery": ".hg-stage", "village": "#village .vl-stage", "play": "#heros .ct-stage"}
ROUTES = {"gallery": GALLERY, "embedded": "/#heros", "village": "/#village"}
TURNAROUND = '[data-gallery-action="turnaround"]'

PROBE = r"""
(() => {
  const gls = new Map(), owners = new WeakMap();
  const surfaces = Object.entries(__SELECTORS__);
  const result = window.heroAudit = {
    first: {}, visible: {}, frames: [], capture: null, sample: false, counts: {}
  };
  const raf = requestAnimationFrame.bind(window);
  const get = HTMLCanvasElement.prototype.getContext;
  const originalClear = WebGL2RenderingContext.prototype.clear;
  const thumb = document.createElement('canvas');
  thumb.width = thumb.height = 24;
  const pixels = get.call(thumb, '2d', {willReadFrequently: true});

  HTMLCanvasElement.prototype.getContext = function(kind, ...options) {
    const gl = get.call(this, kind, ...options);
    if (gl && kind === 'webgl2' && !owners.has(gl)) {
      owners.set(gl, {canvas: this, route: undefined, draws: 0});
    }
    return gl;
  };
  function owner(gl) {
    const entry = owners.get(gl);
    if (!entry || entry.route) return entry;
    entry.route = surfaces.find(([, sel]) => entry.canvas.closest(sel))?.[0];
    if (entry.route) {
      if (!gls.has(entry.route)) gls.set(entry.route, new Set());
      gls.get(entry.route).add(gl);
    }
    return entry;
  }
  function display(c) {
    const box = c.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && box.top < innerHeight &&
      box.bottom > 0 && c.checkVisibility({visibilityProperty: true});
  }
  function painted(c) {
    pixels.clearRect(0, 0, 24, 24);
    pixels.drawImage(c, 0, 0, 24, 24);
    const p = pixels.getImageData(0, 0, 24, 24).data;
    let lit = 0;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] > 20 && p[i] + p[i + 1] + p[i + 2] > 30) lit++;
    }
    return lit > 12;
  }
  let current;
  for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
    const native = WebGL2RenderingContext.prototype[key];
    WebGL2RenderingContext.prototype[key] = function(...args) {
      const entry = owner(this);
      if (entry?.route) {
        entry.draws++;
        if (current && result.capture === entry.route) current.draws++;
      }
      return native.apply(this, args);
    };
  }
  WebGL2RenderingContext.prototype.clear = function(mask) {
    if (result.sample && mask & this.COLOR_BUFFER_BIT) {
      const entry = owner(this);
      if (entry?.route && !this.getParameter(this.DRAW_FRAMEBUFFER_BINDING) && display(entry.canvas)) {
        const draws = entry.draws;
        // Clearing and painting in the same JS turn is safe. Catch exposed
        // clears with no following draw, such as a clear-only animation tick.
        queueMicrotask(() => {
          if (draws === entry.draws && display(entry.canvas)) {
            const row = result.visible[entry.route] ??= {frames: 0, black: 0, clearOnly: 0};
            row.clearOnly++;
          }
        });
      }
    }
    return originalClear.call(this, mask);
  };
  window.requestAnimationFrame = callback => raf(now => {
    if (!result.capture) return callback(now);
    const frame = {draws: 0, now};
    current = frame;
    const start = performance.now();
    try {
      callback(now);
    } finally {
      if (frame.draws) result.frames.push({...frame, callbackMs: performance.now() - start});
      current = undefined;
    }
  });
  function tick() {
    const gallery = location.pathname.endsWith('/hero-gallery/') || location.hash === '#heros';
    const route = gallery ? 'gallery' : (location.hash === '#heros/play' ? 'play' : document.body?.dataset.mode);
    for (const gl of gls.get(route) ?? []) {
      const entry = owner(gl);
      if (!entry.draws || gl.isContextLost() || !display(entry.canvas)) continue;
      if (!result.first[route] && painted(entry.canvas)) {
        result.first[route] = {ms: performance.now(),
          graphics: [entry.canvas.width, entry.canvas.height],
          css: [entry.canvas.clientWidth, entry.canvas.clientHeight],
          preserve: gl.getContextAttributes().preserveDrawingBuffer};
      }
      if (result.sample) {
        const row = result.visible[route] ??= {frames: 0, black: 0, clearOnly: 0};
        row.frames++;
        if (!painted(entry.canvas)) row.black++;
      }
    }
    raf(tick);
  }
  result.stats = route => {
    const scenes = gls.get(route) ?? [];
    const draws = Array.from(scenes, gl => owner(gl).draws).reduce((a, b) => a + b, 0);
    return {contexts: scenes.size || 0, draws, ...(result.visible[route] ?? {})};
  };
  raf(tick);
})();
""".replace("__SELECTORS__", json.dumps(SELECTORS))


def navigate(page, url, route):
    response = page.goto(url + ROUTES[route], wait_until="commit", timeout=90000)
    assert response is None or response.ok, response


def stage_ready(page, route):
    if route == "village":
        page.wait_for_function("document.body.dataset.mode === 'village'")
    stage = page.locator(SELECTORS[route])
    canvas = stage.locator("canvas").first
    stage.evaluate("e => e.scrollIntoView({block:'center',behavior:'instant'})", timeout=75000)
    if route == "gallery":
        page.locator(SELECTORS[route] + '[data-gallery-ready="true"]').wait_for(timeout=90000)
    canvas.wait_for(state="visible", timeout=90000)
    page.wait_for_function("route => heroAudit.first[route]", arg=route, timeout=90000)
    return stage, canvas


def errors_on(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text)
            if msg.type == "error" or "INVALID_OPERATION" in msg.text else None)
    return errors


def warm_frames(page, stage, route, sample_count):
    if route == "gallery":
        turnaround = page.locator(TURNAROUND)
        turnaround.click()
        assert turnaround.get_attribute("aria-pressed") == "true"
        stage.evaluate("e => e.scrollIntoView({block:'center',behavior:'instant'})")
    else:
        stage.evaluate("e => e.focus({preventScroll:true})")
        page.keyboard.down("ArrowRight")
    try:
        for count in (4, sample_count):
            page.evaluate("route => { heroAudit.frames.length = 0; heroAudit.capture = route; }", route)
            page.wait_for_function("count => heroAudit.frames.length >= count", arg=count,
                                   polling=200, timeout=90000)
        frames = page.evaluate("() => heroAudit.frames.slice()")[:sample_count]
    finally:
        page.evaluate("heroAudit.capture = null")
        if route == "gallery":
            turnaround.click()
        else:
            page.keyboard.up("ArrowRight")
    intervals = [b["now"] - a["now"] for a, b in zip(frames, frames[1:])]
    callback = [frame["callbackMs"] for frame in frames]
    assert all(interval > 0 for interval in intervals), intervals
    return {
        "frameIntervalP50Ms": median(intervals),
        "frameIntervalP95Ms": quantiles(intervals, n=20, method="inclusive")[18],
        "cpuCallbackP50Ms": median(callback),
        "cpuCallbackP95Ms": quantiles(callback, n=20, method="inclusive")[18],
        "drawCallsP50": median(frame["draws"] for frame in frames),
        "frames": frames,
    }


def phone_run(browser, url, route, frame_count, benchmark, wire_type):
    context = browser.new_context(**MOBILE, service_workers="block")
    try:
        context.add_init_script(PROBE)
        page = context.new_page()
        errors = errors_on(page)
        cdp = context.new_cdp_session(page)
        ledger = wire_type(cdp)
        cdp.send("Network.enable")
        cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
        cdp.send("Network.emulateNetworkConditions", benchmark["NETWORK"])
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        navigate(page, url, route)
        surface = "gallery" if route == "embedded" else route
        stage, canvas = stage_ready(page, surface)
        proof = page.evaluate("route => heroAudit.first[route]", surface)
        assert proof["preserve"], proof
        # Charge through first presentation plus a full second for the same
        # post-paint window on each tab. Finish network accounting before orbit.
        cutoff = page.evaluate("ms => performance.timeOrigin + ms + 1000", proof["ms"])
        page.wait_for_function("ms => performance.timeOrigin + performance.now() >= ms", arg=cutoff)
        wire = ledger.until(cutoff)
        if surface == "gallery":
            # Some Chromium runs omit Network.loadingFinished for GLBs. The
            # first gallery draw follows all three successful loader parses.
            # Use the benchmark's Content-Length fallback for those assets.
            for item in wire["resources"]:
                if item["path"] not in MODELS or item["complete"]:
                    continue
                alternate = ledger.until(cutoff, complete_groom=item["path"])
                completed = next(asset for asset in alternate["resources"] if asset["path"] == item["path"])
                wire["transferBytes"] += completed["wire"] - item["wire"]
                item.update(completed)
        paths = [item["path"] for item in wire["resources"]]
        assert wire["transferBytes"] and (GALLERY if route == "gallery" else "/") in paths
        assert not [item for item in wire["resources"] if (item["status"] or 0) >= 400], wire
        assert not ledger.redirects and {item["origin"] for item in ledger.requests.values()} == {url}
        if surface == "gallery":
            served = {item["path"] for item in wire["resources"] if item["complete"]}
            assert MODELS <= served, (MODELS - served, paths)
            assert not any(name.startswith("/characters/") and name != "/characters/route.js"
                           for name in paths), paths
        else:
            assert not any(name.startswith(GALLERY) for name in paths), paths
            tier = page.locator(".vl-quality").locator("option").first.inner_text()
            assert "Mobile" in tier, tier

        cdp.send("Network.emulateNetworkConditions", dict(
            offline=False, latency=0, downloadThroughput=-1, uploadThroughput=-1,
        ))
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1})
        metrics = warm_frames(page, stage, surface, frame_count)
        gl = canvas.evaluate("""c => {
          const gl = c.getContext('webgl2'), ext = gl.getExtension('WEBGL_debug_renderer_info');
          return {hardware: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
            antialias: gl.getContextAttributes().antialias, dpr: devicePixelRatio,
            width: c.width, height: c.height};
        }""")
        assert not errors, errors
        return {"route": route, "firstVisible": proof, "graphics": gl, **wire, **metrics}
    finally:
        context.close()


def lifecycle(browser, url, device, screenshot=None):
    context = browser.new_context(**device, service_workers="block")
    try:
        context.add_init_script(PROBE)
        page = context.new_page()
        paths = []
        page.on("request", lambda request: paths.append(urlsplit(request.url).path))
        errors = errors_on(page)
        navigate(page, url, "gallery")
        stage, canvas = stage_ready(page, "gallery")
        proof = page.evaluate("heroAudit.first.gallery")
        assert proof["preserve"], proof
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert all(paths.count(model) == 1 for model in MODELS), paths
        assert not any(path.startswith("/characters/") for path in paths), paths
        if screenshot:
            page.evaluate("scrollTo(0, 0)")
            page.screenshot(path=screenshot, full_page=True)

        page.evaluate("heroAudit.sample = true")
        turnaround = page.locator(TURNAROUND)
        turnaround.click()
        assert turnaround.get_attribute("aria-pressed") == "true"
        page.wait_for_function("heroAudit.stats('gallery').frames >= 12", timeout=45000)
        turnaround.click()

        # Lose a real WebGL context. The hidden loading surface must replace
        # the empty canvas until a newly warmed model frame has been painted.
        canvas.evaluate("""c => {
            window.galleryLoss = c.getContext('webgl2').getExtension('WEBGL_lose_context');
            if (!galleryLoss) throw Error('Cannot force context loss');
            galleryLoss.loseContext();
        }""")
        page.wait_for_function("e => e.dataset.galleryReady === 'false'", arg=stage.element_handle())
        assert not canvas.is_visible()
        page.wait_for_timeout(350)
        page.evaluate("galleryLoss.restoreContext()")
        page.wait_for_function("e => e.dataset.galleryReady === 'true'", arg=stage.element_handle())
        canvas.wait_for(state="visible")
        assert canvas.evaluate("""c => {
            const gl = c.getContext('webgl2');
            return !gl.isContextLost() && gl.getError() === gl.NO_ERROR;
        }""")
        page.wait_for_timeout(250)
        stats = page.evaluate("heroAudit.stats('gallery')")
        assert stats["contexts"] == 1 and stats["frames"] >= 12
        assert stats["black"] == stats["clearOnly"] == 0, stats
        assert not errors, errors
        assert all(paths.count(model) == 1 for model in MODELS), paths
        return {"firstVisible": proof, "restored": True, "glErrors": 0, **stats}
    finally:
        context.close()


def delayed_model(browser, url):
    context = browser.new_context(**MOBILE, service_workers="block", reduced_motion="reduce")
    try:
        context.add_init_script(PROBE)
        withheld = []
        context.route(url + GALLERY + "models/sippy.glb", lambda route: withheld.append(route))
        page = context.new_page()
        navigate(page, url, "gallery")
        stage = page.locator(SELECTORS["gallery"])
        stage.wait_for()
        # Other models may have finished while this HTTP request is pending.
        for _ in range(20):
            if withheld:
                break
            page.wait_for_timeout(100)
        assert withheld, "The intended model request was never sent"
        assert not stage.locator("canvas").first.is_visible()
        assert stage.get_attribute("data-gallery-ready") != "true"
        withheld[0].continue_()
        stage, canvas = stage_ready(page, "gallery")

        draws = page.evaluate("heroAudit.stats('gallery').draws")
        page.wait_for_timeout(350)
        assert page.evaluate("heroAudit.stats('gallery').draws") == draws

        def redraw(selector):
            before = int(stage.get_attribute("data-gallery-render"))
            control = page.locator(selector)
            control.click()
            page.wait_for_function("before => Number(document.querySelector('.hg-stage').dataset.galleryRender) > before",
                                   arg=before)
            return control

        assert redraw(TURNAROUND).get_attribute("aria-pressed") == "false"
        assert redraw('[data-gallery-focus="hummin"]').get_attribute("aria-pressed") == "true"
        visuals = set()
        for expression in ("happy", "wink", "heart", "thinking"):
            assert redraw(f'[data-gallery-expression="{expression}"]').get_attribute("aria-pressed") == "true"
            visuals.add(canvas.evaluate("""c => {
                const thumb = document.createElement('canvas');
                thumb.width = thumb.height = 128;
                thumb.getContext('2d').drawImage(c, 0, 0, 128, 128);
                return thumb.toDataURL();
            }"""))
        assert len(visuals) == 4, f"Expected four different visor frames, found {len(visuals)}"
        return {"gateHidden": True, "reducedMotionSuspendsAnimation": True, "stepStillRenders": True,
                "distinctVisorFrames": len(visuals)}
    finally:
        context.close()


def stale_model(browser, url):
    context = browser.new_context(**MOBILE, service_workers="block", reduced_motion="reduce")
    try:
        context.add_init_script(PROBE)
        page = context.new_page()
        documents, attempts = [], []
        page.on("request", lambda request: documents.append(request.url) if request.is_navigation_request() else None)

        def fail_once(route):
            attempts.append(route.request.resource_type)
            if len(attempts) == 1:
                route.fulfill(status=404, body="")
            else:
                route.continue_()

        context.route(url + GALLERY + "models/roma.glb", fail_once)
        navigate(page, url, "gallery")
        stage_ready(page, "gallery")
        assert len(documents) == 2 and len(attempts) >= 2, (documents, attempts)
        assert page.evaluate("!!sessionStorage.getItem('sip-recovered-at')")
        return {"injectedStatus": 404, "documentLoads": len(documents),
                "modelRequests": len(attempts), "repainted": True}
    finally:
        context.close()


def play_smoke(browser, url, screenshots=None):
    return {
        "phone": play_emotes(browser, url, MOBILE, ("tap",), screenshots),
        "desktop": play_emotes(browser, url, DESKTOP, ("key", "click"), screenshots),
    }


def play_emotes(browser, url, device, inputs, screenshots):
    context = browser.new_context(**device, service_workers="block", reduced_motion="reduce")
    try:
        context.add_init_script(PROBE)
        page = context.new_page()
        paths = set()
        controls = []
        page.on("request", lambda request: paths.add(urlsplit(request.url).path))
        errors = errors_on(page)
        page.goto(url + "/?review=heros#heros/play", wait_until="commit")
        stage, canvas = stage_ready(page, "play")
        assert canvas.evaluate("c => c.getContext('webgl2').getContextAttributes().preserveDrawingBuffer")
        page.evaluate("heroAudit.sample = true")

        def await_actor(name):
            page.wait_for_function("""name => {
                const shot = document.querySelector('#character-test')?.characterTest?.snapshot();
                return shot?.firstHeroPainted && shot.visible && shot.name === name && shot.built.includes(name);
            }""", arg=name, timeout=90000)

        button = page.locator('#character-test [data-action="emote"]')
        for name in ("sippy", "roma", "hummin"):
            pick = page.locator(f'[data-pick="{name}"]')
            if pick.get_attribute("aria-pressed") != "true":
                if device.get("has_touch"):
                    pick.tap()
                else:
                    pick.click()
            stage.evaluate("stage => stage.scrollIntoView({block:'center',behavior:'instant'})")
            await_actor(name)
            page.evaluate("document.querySelector('#character-test').characterTest.view('front')")
            for action in inputs:
                screenshot = screenshots / f"play-{name}-{action}.png" if screenshots else None
                controls.append(assert_emote(page, canvas, button, name, action, screenshot))
                assert not errors, (name, action, errors)
                print(f"Play emote {name} via {action} passed", flush=True)
        stats = page.evaluate("heroAudit.stats('play')")
        assert stats["frames"] and stats["black"] == 0 and stats["clearOnly"] == 0, stats
        assert MODELS <= paths, (MODELS - paths, paths)
        assert not errors, errors
        return {"viewport": device["viewport"], "touch": device.get("has_touch", False),
                "emotes": controls, "newGlbs": sorted(MODELS), "contextPreserved": True,
                "samples": stats, "consoleErrors": errors, "webglErrors": []}
    finally:
        context.close()


def assert_emote(page, canvas, button, name, action, screenshot):
    before = page.evaluate("heroAudit.stats('play').draws")
    page.wait_for_function("before => heroAudit.stats('play').draws > before", arg=before)
    # Compare the actual front-view pixels within the raised arm or visor area.
    # Restricting the crop keeps idle breathing and floor shadows out of the check.
    visor = name == "hummin"
    crop = [0.41, 0.13, 0.18, 0.22] if visor else [0.56, 0.12, 0.30, 0.34]
    canvas.evaluate("""(canvas, {crop: [left, top, width, height], visor}) => {
        const thumb = document.createElement('canvas');
        thumb.width = Math.round(224 * width);
        thumb.height = Math.round(224 * height * canvas.height / canvas.width);
        const ctx = thumb.getContext('2d', {willReadFrequently: true});
        function capture() {
            ctx.drawImage(canvas, left * canvas.width, top * canvas.height,
                width * canvas.width, height * canvas.height, 0, 0, thumb.width, thumb.height);
            return ctx.getImageData(0, 0, thumb.width, thumb.height).data;
        }
        const idle = capture();
        heroAudit.emotePixelDelta = () => {
            const current = capture();
            let count = 0;
            for (let i = 0; i < current.length; i += 4) {
                const r = current[i], g = current[i + 1], b = current[i + 2];
                if (visor) {
                    // Count pink hearts directly, independent of gloss moving across the visor.
                    if (r >= 180 && r - g >= 50 && b - g >= 12) count++;
                } else if (Math.abs(r - idle[i]) + Math.abs(g - idle[i + 1]) +
                    Math.abs(b - idle[i + 2]) > 70) count++;
            }
            return count;
        };
    }""", {"crop": crop, "visor": visor})
    if action == "key":
        canvas.focus()
        page.keyboard.press("e")
    elif action == "tap":
        button.tap()
    else:
        button.click()
    state = page.locator('#character-test [data-state]')
    expect(state).to_have_text("Emote", timeout=30000)
    peak = page.wait_for_function("""() => {
        const phase = document.querySelector('#character-test').characterTest.snapshot().emote;
        return phase >= 0.35 && phase <= 0.7 && {pixels: heroAudit.emotePixelDelta()};
    }""", timeout=30000).json_value()["pixels"]
    if screenshot:
        canvas.screenshot(path=screenshot)
    expect(state).to_have_text("idle", timeout=30000)
    settled = page.evaluate("heroAudit.emotePixelDelta()")
    if visor:
        assert peak >= 4 and settled == 0, (name, action, peak, settled)
        pixels = {"pinkHeartPixels": peak, "settledHeartPixels": settled}
    else:
        assert peak >= settled + 10, (name, action, peak, settled)
        pixels = {"changedPixels": peak, "settledPixels": settled}
    assert canvas.evaluate("""canvas => {
        const gl = canvas.getContext('webgl2');
        return !gl.isContextLost() && gl.getError() === gl.NO_ERROR;
    }"""), (name, action)
    return {"hero": name, "input": action, **pixels}


def navigation_smoke(browser, url):
    context = browser.new_context(**MOBILE, service_workers="block")
    try:
        context.add_init_script(PROBE)
        page = context.new_page()
        paths = []
        page.on("request", lambda request: paths.append(urlsplit(request.url).path))
        errors = errors_on(page)
        page.goto(url + "/#world", wait_until="commit")
        page.locator("#world .card svg.scene").first.wait_for()
        assert not any(path.startswith(GALLERY) for path in paths), paths
        page.locator('#heros-tab').click()
        stage_ready(page, "gallery")
        assert page.url.endswith("/#heros")
        page.locator('.seg [data-mode="world"]').click()
        page.wait_for_function("document.body.dataset.mode === 'world'")
        draws = page.evaluate("heroAudit.stats('gallery').draws")
        page.wait_for_timeout(350)
        assert page.evaluate("heroAudit.stats('gallery').draws") == draws
        page.go_back(wait_until="commit")
        stage_ready(page, "gallery")
        assert page.url.endswith("/#heros")
        assert page.evaluate("heroAudit.stats('gallery').contexts") == 1
        assert all(paths.count(model) == 1 for model in MODELS), paths
        assert not errors, errors
        return {"lazy": True, "stoppedWhileHidden": True, "backRestores": True, "redownloads": 0}
    finally:
        context.close()


def start_server(benchmark, three):
    server = benchmark["server"](REPO, three)

    class PagesHandler(server.RequestHandlerClass):
        def do_GET(self):
            if self.path == GALLERY:
                self.path += "index.html"
            return super().do_GET()

    server.RequestHandlerClass = PagesHandler
    return server


def summarize(visits):
    fields = ("requests", "transferBytes", "frameIntervalP50Ms", "frameIntervalP95Ms",
              "cpuCallbackP50Ms", "cpuCallbackP95Ms", "drawCallsP50")
    summary = {}
    for route in ROUTES:
        rows = [visit for visit in visits if visit["route"] == route]
        if not rows:
            continue
        summary[route] = {
            **{field: median(row[field] for row in rows) for field in fields},
            "firstVisibleMs": median(row["firstVisible"]["ms"] for row in rows),
        }
    return summary


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--three", type=Path, default=os.environ.get("THREE_ROOT"),
                        required=not os.environ.get("THREE_ROOT"))
    parser.add_argument("--chrome", default=os.environ.get("CHROME", "/usr/bin/chromium"))
    parser.add_argument("--output", type=Path, default=Path("/tmp/heroes.json"))
    parser.add_argument("--screenshots", type=Path, help="Optional directory for native screenshots")
    parser.add_argument("--rounds", type=int, default=3)
    parser.add_argument("--frames", type=int, default=16)
    parser.add_argument("--only", choices=("all", "gallery", "embedded", "village", "perf", "guards", "play"),
                        default="all")
    args = parser.parse_args()
    if args.rounds < 1 or args.frames < 4:
        parser.error("Use at least one round and four native frames")

    benchmark = runpy.run_path(str(REPO / "tools/benchmark-heros.py"))
    wire = runpy.run_path(str(REPO / "tools/benchmark-route-load.py"))["Wire"]
    server = start_server(benchmark, args.three.resolve())
    url = f"http://127.0.0.1:{server.server_port}"
    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)

    report = {
        "phone": MOBILE, "visits": [], "guards": {}, "summary": {},
        "notes": ("Chromium SwiftShader, emulated phone. Cold HTTP transfer through one second "
                  "after first paint at Fast 4G and 4× CPU slowdown. Unthrottled warm orbit."),
    }

    def save():
        args.output.write_text(json.dumps(report, indent=2) + "\n")

    flags = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
             "--enable-unsafe-swiftshader", "--disable-gpu-shader-disk-cache"]
    try:
        with sync_playwright() as playwright:
            def launch():
                browser = playwright.chromium.launch(executable_path=args.chrome, args=flags)
                report["chromium"] = browser.version
                return browser

            if args.only not in ("guards", "play"):
                for index in range(args.rounds):
                    routes = tuple(ROUTES) if index % 2 == 0 else tuple(reversed(ROUTES))
                    if args.only in routes:
                        routes = (args.only,)
                    for route in routes:
                        print(f"Phone visit {index + 1} for {route}", flush=True)
                        browser = launch()
                        try:
                            row = phone_run(browser, url, route, args.frames, benchmark, wire)
                        finally:
                            browser.close()
                        report["visits"].append(row)
                        report["summary"] = summarize(report["visits"])
                        save()
                        print(report["summary"][route], flush=True)
                report["lighterThanVillage"] = {
                    route: {field: report["summary"][route][field] < report["summary"]["village"][field]
                            for field in ("requests", "transferBytes", "frameIntervalP50Ms")}
                    for route in ("gallery", "embedded") if {route, "village"} <= report["summary"].keys()
                }
                assert all(all(checks.values()) for checks in report["lighterThanVillage"].values()), report["summary"]

            if args.only in ("all", "guards"):
                for profile, device in (("phone", MOBILE), ("tablet", TABLET), ("desktop", DESKTOP)):
                    browser = launch()
                    try:
                        screenshot = args.screenshots / f"heroes-{profile}.png" if args.screenshots else None
                        report["guards"][profile] = lifecycle(browser, url, device, screenshot)
                        save()
                        print(f"{profile} guard checks passed", flush=True)
                    finally:
                        browser.close()
                for name, check in (("delayedModel", delayed_model), ("staleModel", stale_model),
                                    ("embeddedNavigation", navigation_smoke)):
                    browser = launch()
                    try:
                        print(f"Running {name} guard", flush=True)
                        report["guards"][name] = check(browser, url)
                        save()
                    finally:
                        browser.close()
            if args.only in ("all", "play"):
                browser = launch()
                try:
                    report["guards"]["play"] = play_smoke(browser, url, args.screenshots)
                finally:
                    browser.close()
    finally:
        server.shutdown()
        server.server_close()
        save()


if __name__ == "__main__":
    main()
