"""Check studio lighting tiers, the untouched reference pane and screen sizes."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url', help='Server rooted at docs/')
args = parser.parse_args()

SIZES = [(390, 844), (820, 1180), (1440, 950)]

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    errors = []

    def open_study(width, height, tier=None, study='heroes/cast-sippy'):
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page.set_default_timeout(90000)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        query = f'?study={study}' + (f'&tier={tier}' if tier else '')
        page.goto(args.url.rstrip('/') + '/upgrades/' + query)
        page.wait_for_selector('#viewer[data-ready]')
        return page

    # Software GL stays on the low tier unless a review asks for another.
    page = open_study(1440, 950)
    assert page.evaluate("document.querySelector('#stage canvas').dataset.tier") == 'low'
    page.close()

    for tier, depth in (('low', False), ('mid', True), ('high', True)):
        page = open_study(1440, 950, tier)
        loaded = page.evaluate("""async () => {
          const hit = performance.getEntriesByType('resource').some(e => e.name.includes('studio-depth.js'));
          return hit;
        }""")
        assert loaded is depth, (tier, loaded)
        sample = page.evaluate("""() => {
          const canvas = document.querySelector('#stage canvas');
          const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
          return {tier: canvas.dataset.tier, pixels: canvas.width * canvas.height, antialias: gl.getContextAttributes().antialias};
        }""")
        assert sample['tier'] == tier, sample
        assert sample['antialias'] is (tier != 'low'), sample
        budget = {'low': 6e5, 'mid': 1.2e6, 'high': 2.4e6}[tier]
        assert sample['pixels'] <= budget * 1.05, sample
        page.click('[data-setting=mode] [value=upgrade]')
        page.click('[data-do=portrait]')
        page.wait_for_timeout(250)
        shot = page.locator('#stage canvas').screenshot()
        assert len(shot) > 8000, tier
        # People lighting on the upgrade pane must still differ from the reference.
        page.click('[data-setting=mode] [value=original]')
        page.click('[value=gallery]')
        original = page.locator('#stage canvas').screenshot()
        page.click('[data-setting=mode] [value=upgrade]')
        page.click('[value=studio]')
        assert original != page.locator('#stage canvas').screenshot(), tier
        page.close()

    for width, height in SIZES:
        page = open_study(width, height, 'low', 'heroes/cast-roma')
        page.click('[data-setting=mode] [value=split]')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        canvas = page.locator('#stage canvas')
        box = canvas.bounding_box()
        assert box['width'] <= width + 1, width
        page.close()

    # The reference half keeps the People output. Compare Original with the
    # left half of Split on the same camera.
    page = open_study(1440, 950, 'high', 'sip-equip/shots-25')
    page.click('[data-do=portrait]')
    page.click('[data-setting=mode] [value=original]')
    page.wait_for_timeout(200)
    original = page.locator('#stage canvas').screenshot()
    page.click('[data-setting=mode] [value=split]')
    page.wait_for_timeout(200)
    split = page.locator('#stage canvas').screenshot()
    assert original != split
    page.close()

    assert not errors, errors
    browser.close()
    print('Studio lighting checks passed.')
