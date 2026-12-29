"""Run against the local docs server with Python Playwright and a WebGL browser."""
import argparse
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


parser = argparse.ArgumentParser()
parser.add_argument('url', help='Base URL of the Sip-Stack docs directory')
args = parser.parse_args()
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1440, 'height': 950}, reduced_motion='reduce')
    page.set_default_timeout(30000)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if 'WebGLProgram: Shader Error' in msg.text else None)
    page.goto(args.url.rstrip('/') + '/#upgrades')

    def studio():
        return page.locator('#upgrades iframe').element_handle().content_frame()

    def ready(view, name):
        view.wait_for_selector(f'[data-ready="{name}"]')

    def select(view, tab, query):
        view.click('#browse')
        view.select_option('#tab', tab)
        view.fill('#search', query)
        view.locator('.tile').first.click()

    view = studio()
    ready(view, 'Sip Equip/shots-25')
    tabs = page.locator('.seg [role=tab]')
    assert [t.strip() for t in tabs.all_text_contents()][-3:] == ['People', 'Upgrades', 'Islands']
    assert view.inner_text('#count') == '576 of 576'
    assert view.evaluate('new Set(cast.map(row => row.tab + row.image)).size') == 576
    assert view.locator('[data-do=toggle]').get_attribute('aria-label') == 'Play'
    for width in [320, 390, 650, 720, 1024, 1280, 1920, 1440]:
        page.set_viewport_size({'width': width, 'height': 950})
        for frame in (page, view):
            assert frame.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        assert tabs.evaluate_all('nodes => nodes.every(n => n.scrollWidth <= n.clientWidth + 1)'), width

    canvas = view.locator('#stage canvas')
    still = canvas.screenshot()
    page.wait_for_timeout(280)
    assert still == canvas.screenshot()
    view.click('[data-do=step]')
    assert still != canvas.screenshot()
    view.click('[data-do=toggle]')
    assert view.locator('[data-do=toggle]').get_attribute('aria-label') == 'Pause'
    canvas.press('Space')
    view.click('[data-do=reset]')
    assert view.inner_text('#zoom') == '1×'
    view.click('[data-do=portrait]')
    assert float(view.inner_text('#zoom')[:-1]) > 1
    view.click('[data-do=hands]')
    view.click('[data-do=pan]')
    assert view.locator('[data-do=pan]').get_attribute('aria-pressed') == 'true'
    view.click('#expand')
    assert view.locator('#viewer.expanded').count() == 1
    page.keyboard.press('Escape')
    assert view.locator('#viewer.expanded').count() == 0

    # Match the lighting and verify the second actor cannot affect the reference.
    view.click('[value=gallery]')
    view.click('[value=indigo]')
    view.locator('#detail').press('ArrowRight')
    view.locator('#sheen').press('ArrowLeft')
    view.click('[data-setting=mode] [value=original]')
    baseline = canvas.screenshot()
    view.click('[data-setting=mode] [value=upgrade]')
    assert baseline != canvas.screenshot()
    view.click('[value=dusk]')
    view.click('[data-setting=mode] [value=original]')
    assert baseline == canvas.screenshot()
    view.click('[data-setting=mode] [value=split]')
    view.click('#notes')
    view.fill('#memo', 'Watch the pitcher at the end of the pour.')
    view.click('#notebook [value=keep]')
    view.click('#notebook .primary')
    with page.expect_download() as export:
        view.click('#export')
    with TemporaryDirectory() as folder:
        path = Path(folder) / 'studies.json'
        export.value.save_as(path)
        studies = json.loads(path.read_text())['studies']
        assert len(studies) == 1 and studies[0]['palette'] == 'indigo'
        assert studies[0]['detail'] == 1.05 and studies[0]['sheen'] == .95
        assert studies[0]['review'] == 'keep' and 'pitcher' in studies[0]['memo']
    page.reload()
    view = studio()
    ready(view, 'Sip Equip/shots-25')
    assert view.locator('[value=dusk]').get_attribute('aria-pressed') == 'true'
    view.click('#reset')
    view.click('#notes')
    assert 'pitcher' in view.input_value('#memo')
    view.click('#notebook .primary')
    select(view, 'Heroes', 'Roma')
    ready(view, 'Heroes/cast-roma')
    view.select_option('#action', 'Roll')
    assert view.locator('[data-do=toggle]').get_attribute('aria-label') == 'Pause'
    select(view, 'Sip Academy', 'Dairy sheep')
    ready(view, 'Sip Academy/uni-w0')
    view.click('[value=daylight]')
    select(view, 'Uni', 'Dairy sheep')
    ready(view, 'Uni/uni-w0')
    assert view.locator('[value=studio]').get_attribute('aria-pressed') == 'true'
    select(view, 'Cathedral', 'Stone')
    ready(view, 'Cathedral/tours-stone')
    assert view.locator('#motion').is_hidden()
    page.click('#people-tab')
    page.frame_locator('#people iframe').locator('article').first.wait_for()
    assert not page.locator('#upgrades iframe').count()
    # A review link overrides the last selection, including when the
    # previous comparison lives in a different scene on the same page.
    for width in (390, 1440):
        page.set_viewport_size({'width': width, 'height': 900})
        page.goto(args.url.rstrip('/') + '/#upgrades/astra/tours-hummin')
        page.frame_locator('#upgrades iframe').locator('[data-ready="Astra/tours-hummin"]').wait_for()
        view = studio()
        view.click('[data-do=hands]')
        assert float(view.inner_text('#zoom')[:-1]) > 2
        assert view.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.goto(args.url.rstrip('/') + '/#upgrades/sip-equip/shots-1')
        page.frame_locator('#upgrades iframe').locator('[data-ready="Sip Equip/shots-1"]').wait_for()
        assert studio().inner_text('#name') == 'Tasting host'
    assert not errors, errors
    browser.close()
    print('Upgrades checks passed.')
