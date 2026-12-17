"""Test #faces in Chromium with the repository's cold-load server.

THREE_ROOT=/path/to/three-0.170.0 python tools/faces/check.py --output /tmp/faces-review
Requires Playwright for Python, Chromium and the three@0.170.0 npm package.
"""
import argparse
import importlib.util
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('benchmark', ROOT / 'tools/benchmark-heros.py')
benchmark = importlib.util.module_from_spec(spec)
spec.loader.exec_module(benchmark)
TABS = 'world cathedral outline village heros faces astra isg uni'.split()
PRESETS = 'neutral smirk grin grimace shock tongue laugh angry pout content'.split()

# Sample the actual drawing buffer every presented frame. An exposed uniform
# clear (including a grey one) is a failure even if the widgets remain visible.
MONITOR = """() => {
  const canvas = document.querySelector('#rig canvas'), gl = canvas.getContext('webgl2');
  const probe = document.createElement('canvas');
  probe.width = probe.height = 32;
  const ctx = probe.getContext('2d', {willReadFrequently: true});
  window.audit = {frames: 0, blank: 0, clears: 0, errors: [], seen: []};
  const clear = gl.clear.bind(gl);
  gl.clear = mask => {
    if ((mask & gl.COLOR_BUFFER_BIT) && !gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)) audit.clears++;
    clear(mask);
  };
  if (!gl.getContextAttributes().preserveDrawingBuffer) throw Error('Drawing buffer discarded');
  function inspect() {
    const pose = document.querySelector('#portrait').dataset.pose;
    if (pose && !audit.seen.includes(pose)) audit.seen.push(pose);
    if (!gl.isContextLost() && canvas.checkVisibility({visibilityProperty:true,opacityProperty:true})) {
      ctx.clearRect(0, 0, 32, 32);
      ctx.drawImage(canvas, 0, 0, 32, 32);
      const rgba = ctx.getImageData(0, 0, 32, 32).data;
      let lo = 765, hi = 0;
      for (let i = 0; i < rgba.length; i += 4) {
        const rgb = rgba[i] + rgba[i+1] + rgba[i+2];
        lo = Math.min(lo, rgb);
        hi = Math.max(hi, rgb);
      }
      audit.frames++;
      const painted = Array.from(document.querySelectorAll('#portrait img')).some(img =>
        img.complete && img.naturalWidth > 0 && Number(getComputedStyle(img).opacity) > .45);
      if (hi - lo < 80 || !painted) audit.blank++;
      const error = gl.getError();
      if (error) audit.errors.push(error);
    }
    requestAnimationFrame(inspect);
  }
  inspect();
}"""


def ledger(page, origin):
    """Count transferred HTTP bytes including headers, host document and iframe."""
    rows, errors = {}, []
    cdp = page.context.new_cdp_session(page)
    cdp.send('Network.enable')

    def response(e):
        r = e['response']
        if r['url'].startswith(('https:', 'http:')):
            assert r['url'].startswith(origin + '/'), r['url']
            rows[e['requestId']] = dict(path=urlsplit(r['url']).path, status=r['status'])

    def finished(e):
        if e['requestId'] in rows:
            rows[e['requestId']]['size'] = e['encodedDataLength']

    def totals():
        page.wait_for_load_state('networkidle')
        assert not errors, errors
        entries = list(rows.values())
        assert all(r['status'] == 200 and r.get('size') for r in entries), entries
        return dict(bytes=sum(r['size'] for r in entries), requests=len(entries), resources=entries)

    cdp.on('Network.responseReceived', response)
    cdp.on('Network.loadingFinished', finished)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    return cdp, totals


def drag(page, cdp, target, touch, dx, dy, ring=False):
    rect = target.bounding_box()
    x, y = rect['x'] + rect['width']/2, rect['y'] + rect['height']/2
    if ring:
        # Use a point on the painted curve, excluding transparent stroke bounds.
        origin = page.locator('#faces iframe').bounding_box()
        x0, y0 = target.evaluate("""group => {
          const path = group.querySelector('path');
          const p = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
          return [p.x, p.y];
        }""")
        x, y = origin['x'] + x0, origin['y'] + y0
    if touch:
        for i in range(7):
            points = [dict(x=x + i*dx/5, y=y + i*dy/5)] if i < 6 else []
            event = 'touchStart' if i == 0 else ('touchMove' if points else 'touchEnd')
            cdp.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))
    else:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=5)
        page.mouse.up()


def exercise(page, cdp, frame, touch, output):
    find = frame.locator

    def press(selector):
        button = find(selector)
        if touch:
            button.tap()
        else:
            button.click()

    def pose(name):
        find(f'#portrait[data-pose="{name}"]').wait_for()
        page.wait_for_timeout(440)  # Allow the portrait crossfade to finish.

    def widget(name):
        return find(f'[data-control="{name}"]')

    frame.evaluate(MONITOR)
    rig, photo = (find(k).bounding_box() for k in ('#rig', '#portrait'))
    assert (photo['y'] >= rig['y'] + rig['height'] - 1 if touch else
            photo['x'] >= rig['x'] + rig['width'] - 1), (rig, photo)
    assert frame.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert find('[data-control]').count() >= 24
    assert find('[data-control] circle:first-child').evaluate_all(
        'els => els.length === 22 && els.every(el => el.r.baseVal.value >= 22)')
    for name in PRESETS:
        press(f'[data-preset="{name}"]')
        pose(name)
        if name in ('grin', 'shock', 'tongue', 'angry', 'content'):
            page.mouse.move(0, 0)
            file = ('phone' if touch else 'desktop') + '-' + name + '.png'
            page.screenshot(path=output / file, scale='css')

    for control, dx, dy, axis, direction in (
        ('cornerL', 0, -42, 'y', -1), ('jawOpen', 0, 55, 'y', 1), ('yaw', 56, 0, 'x', 1),
    ):
        press('#reset')
        pose('neutral')
        point = widget('chin' if control == 'jawOpen' else 'nose' if control == 'yaw' else control)
        start = point.bounding_box()[axis]
        drag(page, cdp, widget(control), touch, dx, dy, control != 'cornerL')
        page.wait_for_timeout(300)
        movement = (point.bounding_box()[axis] - start) * direction
        assert movement > 1, (control, movement)

    press('#reset')
    pose('neutral')
    press('#overlay')
    widget('cornerL').wait_for(state='hidden')
    press('#overlay')
    widget('cornerL').wait_for()
    press('#sliders')
    assert find('input[type="range"][name]').count() == 31
    find('input[name="mouthPucker"]').press('End')
    pose('pucker')
    press('#close')
    press('#reset')
    pose('neutral')

    # Check the actual WEBGL_lose_context path with the original WebGL canvas.
    frame.evaluate("""() => {
      const c = document.querySelector('#rig canvas');
      const ext = c.getContext('webgl2').getExtension('WEBGL_lose_context');
      c.addEventListener('webglcontextlost', () => setTimeout(() => ext.restoreContext(), 100), {once:true});
      c.addEventListener('webglcontextrestored', () => window.restored = true, {once:true});
      ext.loseContext();
    }""")
    frame.wait_for_function('window.restored')
    find('#rig canvas:visible').wait_for()
    frame.evaluate('audit.replayStart = audit.frames; audit.seen = []')
    press('#replay')
    find('#replay[aria-pressed="true"]').wait_for()
    find('#replay[aria-pressed="false"]').wait_for(timeout=60000)
    assert float(find('#time').input_value()) == 21.8
    result = frame.evaluate('audit')
    assert result['frames'] - result['replayStart'] >= 30 and len(result['seen']) >= 8, result
    assert not result['blank'] and not result['clears'] and not result['errors'], result
    return result


def run(browser, origin, touch, output):
    profile = dict(viewport=dict(width=412, height=915) if touch else dict(width=1440, height=960),
                   is_mobile=touch, has_touch=touch, device_scale_factor=2.6 if touch else 1)
    page = browser.new_page(**profile)
    _, transfer = ledger(page, origin)
    page.goto(origin + '/#village', wait_until='commit')
    page.wait_for_selector('.vl-stage canvas:visible', timeout=90000)
    page.wait_for_selector('.vl-stage .vl-loading', state='hidden', timeout=90000)
    village = transfer()
    assert not any('/faces/' in r['path'] for r in village['resources'])
    page.context.close()

    page = browser.new_page(**profile)
    cdp, transfer = ledger(page, origin)
    page.goto(origin + '/#faces', wait_until='commit')
    frame = page.wait_for_selector('#faces iframe').content_frame()
    frame.wait_for_selector('body[data-ready]', timeout=60000)
    for group in ('.seg', '.modes'):
        assert page.locator(group + ' [data-mode]').evaluate_all('els => els.map(el => el.dataset.mode)') == TABS
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    cold = transfer()
    print('Faces vs Village', cold['bytes'], village['bytes'], flush=True)
    audit = exercise(page, cdp, frame, touch, output)
    full = transfer()
    page.locator('.seg [data-mode="world"]').click()
    page.locator('#faces iframe').wait_for(state='detached')
    page.emulate_media(reduced_motion='reduce')
    page.locator('#faces-tab').click()
    studio = page.frame_locator('#faces iframe')
    studio.locator('body[data-ready]').wait_for()
    assert not studio.locator('#ghost').is_checked()
    studio.locator('[data-preset=grin]').click()
    studio.locator('#portrait[data-pose=grin]').wait_for()
    transfer()
    page.context.close()
    assert sum(r['path'].endswith('.webp') for r in cold['resources']) == 1
    assert sum(r['path'].endswith('.webp') for r in full['resources']) == 12
    for measure in ('requests', 'bytes'):
        assert cold[measure] < full[measure] < village[measure], measure
    return dict(village=village, cold=cold, exercised=full, audit=audit)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--three', type=Path, default=os.getenv('THREE_ROOT'))
    parser.add_argument('--profile', choices=('phone', 'desktop'))
    args = parser.parse_args()
    if not args.three:
        parser.error('Set THREE_ROOT to the unpacked three@0.170.0 npm package')
    args.output.mkdir(parents=True, exist_ok=True)
    server = benchmark.server(ROOT, args.three.resolve())
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/chromium'),
                                         args=['--enable-unsafe-swiftshader'])
            for profile in [args.profile] if args.profile else ['phone', 'desktop']:
                result = run(browser, f'http://127.0.0.1:{server.server_port}', profile == 'phone', args.output)
                (args.output / (profile + '.json')).write_text(json.dumps(result, indent=2))
                print(profile, result['audit'])
            browser.close()
    finally:
        server.shutdown()


if __name__ == '__main__':
    main()
