"""Run against the local docs server with Python Playwright and a WebGL 2 browser.

python3 -m http.server 8000 --directory docs &
CHROME=/usr/bin/chromium python3 tools/check-islands.py http://127.0.0.1:8000
"""
import argparse
import os
import re

from playwright.sync_api import sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument('url', help='Base URL of the Sip-Stack docs directory')
parser.add_argument('only', nargs='*', help='Parts to run: shell, pictures, hands, fingers (all of them take some minutes)')
args = parser.parse_args()
base = args.url.rstrip('/')
# Software renderers draw a small picture without soft edges many times faster.
FAST = 'pixels=60000&samples=0&shadow=512&coarse=2'
RESTING = '!islands.studio.busy && !islands.studio.motion && !islands.world.camera.flight'
METRIC = re.compile(r'\d\s*(?:mm|cm|m|km|met(?:er|re)s?)\b', re.I)
errors = []


def watch(page):
    page.set_default_timeout(120000)
    page.on('pageerror', lambda error: errors.append(error.stack or str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' and base in msg.location.get('url', '') else None)
    page.on('response', lambda r: errors.append(f'{r.status} {r.url}') if r.status >= 400 and r.url.startswith(base) else None)
    return page


def ready(view):
    view.wait_for_function("document.body.dataset.state !== 'loading'")
    assert view.evaluate('document.body.dataset.state') == 'ready', view.inner_text('#veil')


def rest(page):
    page.wait_for_function(RESTING)


def visit(page, query=''):
    page.goto(f'{base}/islands/?{FAST}&{query}')
    ready(page)
    rest(page)


def pose(page):
    return page.evaluate('({ ...islands.world.camera.goal })')


def land(page):
    """Sums that change with any edit of the ground, its cover or the things on it, and the steps to undo."""
    return page.evaluate('''() => {
      const { land, history } = islands.studio, sum = map => map.reduce((s, v, i) => (s * 31 + Math.round(v * 64) + i % 7) % 1000003, 7);
      return { height: sum(land.height), cover: sum(land.cover), volume: land.height.reduce((s, v) => s + v, 0), placed: land.placed.length, steps: history.done.length };
    }''')


def spot(page, wet=False):
    """Where on the page the camera sees open, level, dry ground, or shallow water."""
    at = page.evaluate('''wet => {
      const { world, studio } = islands, { camera, ground } = world, m = camera.matrix, W = innerWidth, H = innerHeight, half = studio.params.size * .5;
      for (let r = 0; r < half; r += 9) for (let a = 0; a < 6.28; a += Math.min(1, 9 / (r + 1))) {
        const x = Math.cos(a) * r, z = Math.sin(a) * r, h = ground.heightAt(x, z) - ground.sea;
        if (wet ? h > -4 || h < -20 : h < 5 || ground.levelAt(x, z) < .93) continue;
        if (!wet && world.plants.items.some(o => Math.hypot(o.x - x, o.z - z) < 13)) continue;
        const y = Math.max(ground.heightAt(x, z), ground.sea), q = m[3] * x + m[7] * y + m[11] * z + m[15];
        const sx = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / q * .5 + .5) * W, sy = (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / q * .5) * H;
        const seen = camera.pick(ground, sx / W * 2 - 1, 1 - sy / H * 2);
        if (document.elementFromPoint(sx, sy)?.id === 'view' && seen && Math.hypot(seen[0] - x, seen[2] - z) < 4) return [sx, sy];
      }
      return null;
    }''', wet)
    assert at, 'no open ground in sight'
    return at


def picture(page, **shot):
    """Draws one moment. Returns a fingerprint and the share of blue, green and sandy pixels."""
    return page.evaluate('''shot => {
      const { error } = islands.shot(shot), gl = islands.world.gl, { width: w, height: h } = gl.canvas, px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let print = 7, blue = 0, green = 0, sand = 0, light = 0;
      for (let i = 0; i < px.length; i += 4) {
        const [r, g, b] = px.subarray(i, i + 3);
        print = (print * 31 + r + g * 3 + b * 7) % 1000003;
        light += (r + g + b) / 765;
        if (b > r + 30) blue++; else if (g > r + 6 && g > b + 25) green++; else if (r > 170 && r > b + 25) sand++;
      }
      const n = w * h;
      return { error, print, blue: blue / n, green: green / n, sand: sand / n, light: light / n };
    }''', shot)


def shell(browser):
    """The tab loads the page only when it is opened and lets go of it afterwards."""
    page = watch(browser.new_page(viewport={'width': 760, 'height': 520}, reduced_motion='reduce'))
    asked = []
    page.on('request', lambda request: asked.append(request.url))
    page.goto(base + '/#people')
    page.locator('#people iframe').wait_for()
    page.wait_for_timeout(1500)
    assert not [url for url in asked if '/islands/' in url], 'other tabs load Islands'
    tabs = page.locator('.seg [role=tab]')
    assert [t.strip() for t in tabs.all_text_contents()][-3:] == ['People', 'Upgrades', 'Islands']
    page.click('#islands-tab')
    page.locator('#islands iframe').wait_for()
    assert page.evaluate('location.hash') == '#islands' and page.title() == 'Islands · Painted island sandbox · Sip-Stack'
    assert page.get_attribute('#islands-tab', 'aria-selected') == 'true'
    ready(page.locator('#islands iframe').element_handle().content_frame())
    box = page.locator('#islands iframe').bounding_box()
    assert box['width'] == 760 and box['y'] + box['height'] == 520, box
    page.click('.seg [data-mode=outline]')
    page.locator('#islands iframe').wait_for(state='detached')
    page.go_back()
    page.locator('#islands iframe').wait_for()
    page.evaluate("document.querySelector('#islands').replaceChildren()")
    for width in [320, 360, 390, 430, 520, 521, 650, 719, 720, 891, 1024, 1101, 1201, 1280, 1440, 1920]:
        page.set_viewport_size({'width': width, 'height': 520})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert tabs.evaluate_all('nodes => nodes.every(n => n.scrollWidth <= n.clientWidth + 1)'), width
        assert tabs.evaluate_all('nodes => new Set(nodes.map(n => Math.round(n.getBoundingClientRect().top))).size') <= (1 if width >= 720 else 2), width
    page.close()


def pictures(browser):
    """The same recipe always paints the same picture; every slider that should change it does."""
    page = watch(browser.new_page(viewport={'width': 640, 'height': 400}))
    visit(page, 'still&seed=33')
    first = picture(page, view='island')
    assert first['error'] == 0 and first['blue'] > .3 and first['green'] > .05 and first['sand'] > .015, first
    assert picture(page, view='island')['print'] == first['print']
    for view in ['beach', 'shore', 'cliffs', 'top']:
        assert picture(page, view=view)['print'] != first['print'], view
    assert picture(page, view='island', look={'hour': 24})['light'] < first['light'] * .7
    for look in [{'hour': 8.5, 'palette': 'blossom'}, {'palette': 'lagoon', 'foam': 0}, {'foam': 1, 'ink': 0}, {'ink': .8, 'brush': 0}]:
        assert picture(page, view='island', look=look)['print'] != first['print'], look
    page.evaluate('islands.studio.set({ sea: 30 })')
    rest(page)
    assert picture(page, view='island', look={'brush': 1})['blue'] > first['blue'] + .04
    # Twenty seeds: all dry land lies well inside the world, and plants stand on it.
    for seed, island in enumerate(page.evaluate('''async () => {
      const [{ growIsland }, { DEFAULTS, GRID }, { SPECIES }] = await Promise.all(['grower', 'island', 'scatter'].map(m => import(`./src/${m}.js`)));
      return Array.from({ length: 20 }, (_, seed) => {
        const { height, items } = growIsland({ ...DEFAULTS, seed });
        let dry = 0, rim = -99;
        height.forEach((h, i) => { const x = i % GRID, y = i / GRID | 0; if (h > 0) dry++; if (!x || !y || x === GRID - 1 || y === GRID - 1) rim = Math.max(rim, h); });
        return { dry: dry / height.length, rim, items: items.length, drowned: items.filter(o => SPECIES[o.kind].dry && o.y < 0).length };
      });
    }''')):
        assert .03 < island['dry'] < .5 and island['rim'] < -20 and island['items'] > 60 and not island['drowned'], (seed, island)
    page.close()


def hands(browser):
    """Every control, tool and way to move, with a mouse and keys."""
    context = browser.new_context(viewport={'width': 1100, 'height': 640}, permissions=['clipboard-read', 'clipboard-write'])
    page = watch(context.new_page())
    visit(page, 'seed=33')
    button = lambda name: page.get_by_role('button', name=name, exact=True)
    button('Close this note').click()

    for holder in ['studio.params', 'world.look']:
        for name in page.evaluate(f"[...document.querySelectorAll('#island input[type=range]')].map(n => n.name).filter(n => n in islands.{holder})"):
            slider = page.locator(f'#island input[name={name}]')
            slider.evaluate('n => { n.closest("details").open = true; }')
            was = page.evaluate(f'islands.{holder}["{name}"]')
            slider.press('End')
            rest(page)
            assert page.evaluate(f'islands.{holder}["{name}"]') == slider.evaluate('n => +n.max'), name
            slider.press('Backspace')
            rest(page)
            assert page.evaluate(f'islands.{holder}["{name}"]') == was, name
            assert slider.locator('+ output').inner_text().strip(), name
    page.get_by_text('Ember', exact=True).click()
    page.keyboard.press('ArrowRight')
    assert page.evaluate('islands.world.look.palette') == 'lagoon'
    page.locator('#island input[name=seed]').fill('41')
    page.keyboard.press('Enter')
    rest(page)
    assert page.evaluate('islands.studio.params.seed') == 41
    before = land(page)
    button('New island').click()
    rest(page)
    assert land(page)['height'] != before['height'] and page.evaluate('islands.studio.params.seed') != 41
    button('Undo').click()
    rest(page)
    assert land(page)['height'] == before['height'] and page.evaluate('islands.studio.params.seed') == 41
    button('Copy link').click()
    page.wait_for_function("document.querySelector('[data-do=share]').textContent.includes('copied')")
    assert page.evaluate('navigator.clipboard.readText()').endswith('/islands/?seed=41')

    # The camera: turn, move, zoom, visit a spot and come back, keys.
    x, y = spot(page)
    was = pose(page)
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 90, y + 40, steps=5)
    page.mouse.up()
    now = pose(page)
    assert abs(now['yaw'] - was['yaw']) > .1 and now['pitch'] > was['pitch'] and now['dist'] == was['dist'], (was, now)
    page.keyboard.down('Shift')
    page.mouse.down()
    page.mouse.move(x, y, steps=5)
    page.mouse.up()
    page.keyboard.up('Shift')
    moved = pose(page)
    assert moved['yaw'] == now['yaw'] and abs(moved['x'] - now['x']) + abs(moved['z'] - now['z']) > 10
    page.mouse.wheel(0, -300)
    page.wait_for_function('was => islands.world.camera.goal.dist < was * .8', arg=moved['dist'])
    far = pose(page)['dist']
    page.mouse.dblclick(x, y)
    rest(page)
    assert pose(page)['dist'] < far * .5
    page.mouse.dblclick(x, y)
    rest(page)
    assert abs(pose(page)['dist'] - far) < 1
    page.keyboard.press('q', delay=300)
    assert pose(page)['yaw'] != moved['yaw']
    page.keyboard.press('-', delay=300)
    assert pose(page)['dist'] > far
    for view in ['Beach', 'Shore', 'Cliffs', 'Top', 'Island']:
        was = pose(page)
        button(view).click()
        rest(page)
        assert pose(page) != was, view

    # Tools: each one leaves its mark, and one step back removes all of it.
    signs = {'Raise': 1, 'Lower': -1, 'Push': 0, 'Flatten': 0, 'Cliff': 1, 'Roughen': 0, 'Smooth': 0, 'Sand': 0, 'Bare rock': 0, 'Grass': 0, 'Natural': 0}
    for name, sign in signs.items():
        if name in ('Smooth', 'Natural'):  # these need something to take back
            button('Roughen' if name == 'Smooth' else 'Sand').click()
            page.mouse.move(*spot(page))
            page.mouse.down()
            page.wait_for_timeout(700)
            page.mouse.up()
        button(name).click()
        x, y = spot(page) if name not in ('Smooth', 'Natural') else (x, y)
        before = land(page)
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 24, y + 12, steps=4)
        page.wait_for_timeout(700)
        page.mouse.up()
        after = land(page)
        kind = 'cover' if name in ('Sand', 'Bare rock', 'Grass', 'Natural') else 'height'
        assert after[kind] != before[kind] and after['steps'] == before['steps'] + 1, name
        assert (after['volume'] - before['volume']) * sign >= 0, name
        assert not METRIC.search(page.inner_text('#note')) and re.search(r'\d (ft|in)', page.inner_text('#note')), page.inner_text('#note')
        page.keyboard.press('Control+z')
        again = land(page)
        assert again['height'] == before['height'] and again['cover'] == before['cover'], name
        page.keyboard.press('Control+Shift+z')
        assert land(page)[kind] == after[kind], name
    button('Raise').click()
    x, y = spot(page, wet=True)
    before = land(page)['volume']
    page.mouse.move(x, y)
    page.mouse.down()
    page.wait_for_function('was => islands.studio.land.height.reduce((s, v) => s + v, 0) > was + 4000', arg=before)
    page.mouse.up()
    for name in ['Rock', 'Sea stack', 'Palm', 'Tree', 'Bush', 'Plant', 'Shell']:
        button(name).click()
        before = land(page)
        page.mouse.click(*spot(page))
        after = land(page)
        assert after['placed'] == before['placed'] + 1 and after['steps'] == before['steps'] + 1, (name, page.inner_text('#note'))
    count = land(page)['placed']
    button('Erase').click()
    last = page.evaluate('islands.studio.land.placed.length')
    page.evaluate('islands.editor.options.size = 1')
    page.mouse.move(*spot(page))
    page.mouse.down()
    page.mouse.move(300, 330, steps=12)
    page.mouse.move(640, 330, steps=24)
    page.wait_for_timeout(500)
    page.mouse.up()
    assert land(page)['placed'] < last == count
    page.keyboard.press('Escape')
    assert page.evaluate('islands.editor.tool') == 'look'
    text = page.inner_text('#ui') + ' '.join(page.locator('#ui output').all_text_contents())
    assert ' ft' in text and not METRIC.search(text), METRIC.search(text)

    page.keyboard.press('h')
    page.locator('#tools').wait_for(state='hidden')
    button('Show the controls').click()
    page.locator('#tools').wait_for(state='visible')

    # The island is still there on the next visit.
    kept = land(page)
    page.wait_for_timeout(1500)
    visit(page)
    now = land(page)
    assert [now[k] for k in ('height', 'cover', 'placed')] == [kept[k] for k in ('height', 'cover', 'placed')]
    assert not page.locator('#hello').is_visible()
    button('Start over').click()
    rest(page)
    assert land(page)['placed'] == 0 and page.evaluate('islands.studio.params.seed') == 12
    context.close()


def fingers(browser):
    """A phone: one finger turns or paints, two zoom, and nothing hangs over the edge."""
    context = browser.new_context(viewport={'width': 390, 'height': 700}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = watch(context.new_page())
    visit(page, 'seed=33')
    touch = context.new_cdp_session(page)

    def fingers_at(*points, kind='touchMove'):
        touch.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': px, 'y': py, 'id': i} for i, (px, py) in enumerate(points)]})

    def drag(*lines, steps=6):
        """Each line is (from, to) of one finger."""
        fingers_at(*[a for a, _ in lines], kind='touchStart')
        for i in range(1, steps + 1):
            fingers_at(*[tuple(p + (q - p) * i / steps for p, q in zip(a, b)) for a, b in lines])
            page.wait_for_timeout(30)
        fingers_at(kind='touchEnd')

    # A new island and the way back take one tap each, without unfolding the settings.
    for name, grown in [('New island', True), ('Undo', False)]:
        page.get_by_role('button', name=name, exact=True).tap()
        rest(page)
        assert (page.evaluate('islands.studio.params.seed') != 33) == grown, name

    was = pose(page)
    drag(((200, 330), (110, 360)))
    turned = pose(page)
    assert abs(turned['yaw'] - was['yaw']) > .1 and turned['dist'] == was['dist']
    drag(((170, 330), (90, 300)), ((220, 370), (300, 400)))
    near = pose(page)
    assert near['dist'] < turned['dist'] * .6, (turned, near)
    page.get_by_role('button', name='Raise', exact=True).tap()
    before = land(page)
    drag(((170, 330), (150, 320)), ((220, 370), (240, 380)))
    assert land(page) == before and pose(page)['dist'] < near['dist'], 'two fingers must not sculpt'
    page.get_by_role('button', name='Close this note').tap()
    x, y = spot(page)
    fingers_at((x, y), kind='touchStart')
    page.wait_for_timeout(900)
    fingers_at(kind='touchEnd')
    after = land(page)
    assert after['volume'] > before['volume'] and after['steps'] == before['steps'] + 1

    for width, height in [(320, 480), (390, 700), (740, 360), (844, 390), (820, 1100)]:
        page.set_viewport_size({'width': width, 'height': height})
        for tool in ['Cliff', 'Tree', 'Look']:
            page.get_by_role('button', name=tool, exact=True).tap()
            for opened in [False, True]:
                if (page.locator('[data-do=unfold]').get_attribute('aria-expanded') == 'true') != opened:
                    page.locator('[data-do=unfold]').tap()
                for sheet in page.locator('.sheet:visible').all():
                    box = sheet.bounding_box()
                    assert box['x'] >= -1 and box['y'] >= -1 and box['x'] + box['width'] <= width + 1 and box['y'] + box['height'] <= height + 1, (width, height, tool, box)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('#tools [value=erase]').scroll_into_view_if_needed()
    page.locator('#tools [value=erase]').tap()
    assert page.evaluate('islands.editor.tool') == 'erase'
    context.close()


with sync_playwright() as pw:
    chrome = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    try:
        for part in (shell, pictures, hands, fingers):
            if args.only and part.__name__ not in args.only:
                continue
            part(chrome)
            assert not errors, errors
            print(part.__name__, 'passed', flush=True)
    finally:
        chrome.close()
if not args.only:
    print('Islands tab, pictures, sliders, tools, undo, camera, touch, phone layouts, units and saving passed.')
