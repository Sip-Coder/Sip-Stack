"""Serve docs/ over HTTP, then run with the root URL (and optional --all)."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
parser.add_argument('--all', action='store_true', help='Load and check the bounds of every mesh')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    errors, requests = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: requests.append(request.url))
    page.goto(args.url.rstrip('/') + '/#people')
    page.wait_for_selector('#people iframe')
    view = page.locator('#people iframe').element_handle().content_frame()
    view.wait_for_selector('article')
    assert not any(url.endswith('.drc') for url in requests)
    assert view.locator('article').count() == 576
    for width in [320, 390, 768, 1440, 1920]:
        page.set_viewport_size({'width': width, 'height': 900})
        for context in [page, view]:
            assert context.evaluate('document.documentElement.scrollWidth <= innerWidth'), width

    view.select_option('#tab', 'Sip Equip')
    view.fill('#search', 'espresso barista')
    view.locator('.portrait').first.click()
    view.wait_for_selector('[data-ready]')
    canvas = view.locator('canvas')
    assert view.locator('.action').inner_text() == 'Steam milk and pour latte art'
    view.click('.playback')
    assert view.locator('.playback').inner_text() == 'Play'
    initial = canvas.screenshot()
    page.wait_for_timeout(350)
    assert initial == canvas.screenshot(), 'Paused frame changed'
    canvas.press('Space')
    assert view.locator('.playback').inner_text() == 'Pause'
    page.wait_for_timeout(600)
    canvas.press('Space')
    assert view.locator('.playback').inner_text() == 'Play'
    assert initial != canvas.screenshot(), 'Resume did not move the barista'
    initial = canvas.screenshot()

    def drag():
        canvas.hover()
        page.mouse.down()
        page.mouse.move(1030, 346, steps=4)
        page.mouse.up()
        page.wait_for_timeout(250)

    drag()
    assert initial != canvas.screenshot()
    view.click('[data-action="in"]')
    view.wait_for_function("document.querySelector('.factor').textContent !== '1×'")
    assert float(view.inner_text('.factor').rstrip('×')) > 1
    view.click('[data-action="pan"]')
    before_pan = canvas.screenshot()
    drag()
    assert before_pan != canvas.screenshot()
    view.click('[data-action="out"]')
    view.click('[data-action="fit"]')
    view.wait_for_function("document.querySelector('.factor').textContent === '1×'")
    page.keyboard.press('Escape')
    view.fill('#search', '')
    view.select_option('#tab', 'Sip Academy')
    view.fill('#search', 'chef leo')
    view.locator('.portrait').first.click()
    view.click('[data-pair]')
    view.wait_for_function("document.querySelectorAll('[data-ready]').length === 2")
    assert view.locator('.tag').all_text_contents() == ['Sip Academy · Chef Leo', 'Uni · Chef Leo']
    view.locator('.playback').first.click()
    assert view.locator('.playback').all_text_contents() == ['Play', 'Pause']
    view.locator('[data-action="in"]').first.click()
    view.wait_for_function("document.querySelector('.factor').textContent !== '1×'")
    assert view.locator('.factor').last.inner_text() == '1×'
    page.set_viewport_size({'width': 320, 'height': 780})
    assert view.evaluate("document.querySelector('dialog').scrollWidth <= innerWidth")
    view.click('#close')

    page.emulate_media(reduced_motion='reduce')
    view.click('#example')
    view.wait_for_function("document.querySelectorAll('[data-ready]').length === 2")
    assert view.locator('.playback').all_text_contents() == ['Play', 'Play']
    view.select_option('.action select', 'Walk')
    assert view.locator('.playback').all_text_contents() == ['Pause', 'Play']
    view.click('#close')
    view.locator('button[type=reset]').click()
    view.select_option('#kind', 'Sculpture')
    view.locator('.portrait').first.click()
    view.wait_for_selector('[data-ready]')
    assert view.locator('.playback').is_hidden()
    view.click('#close')

    if args.all:
        results = view.evaluate("""async () => {
          const {model,dispose} = await import('./models.js');
          const {Box3} = await import('three');
          for (const row of cast) {
            const root = await model(row);
            const move = root.userData.animate;
            if (Boolean(move) !== (row.kind !== 'Sculpture'))
              throw Error(row.image + ' has the wrong playback type');
            for (let frame = 0; frame < (move ? 3 : 1); frame++) {
              move?.(frame * .05, .05);
              root.updateMatrixWorld(true);
              const box = new Box3().setFromObject(root);
              if (box.isEmpty() || ![...box.min, ...box.max].every(Number.isFinite))
                throw Error(row.image + ' has invalid bounds');
            }
            dispose(root);
          }
          return cast.length;
        }""")
        print('Models checked:', results)
    assert not errors, errors
    browser.close()
    print('People gallery checks passed.')
