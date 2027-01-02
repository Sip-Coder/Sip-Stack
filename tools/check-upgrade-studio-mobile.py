"""Check actual phone startup, persistence and tier selection in a fresh profile."""
import argparse
import json
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('url')
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=390, height=844), device_scale_factor=2,
                            has_touch=True, is_mobile=True, reduced_motion='reduce')
    page.set_default_timeout(180000)
    page.goto(args.url.rstrip('/') + '/upgrades/?study=heroes/cast-roma')
    for expected in ('upgrade', 'split', 'original'):
        if expected != 'upgrade':
            page.locator(f'[data-setting=mode] [value={expected}]').click()
            page.reload()
        page.wait_for_selector('#viewer[data-ready]')
        result = page.evaluate("""() => {
            const c=document.querySelector('#stage canvas')
            return {width:innerWidth, mode:document.querySelector('.viewport').dataset.mode,
                    stored:localStorage.getItem('sip.upgrades.v1.view'),
                    tier:c.dataset.tier, size:[c.width,c.height]}
        }""")
        print(json.dumps(result), flush=True)
        assert result['mode'] == expected and result['tier'] == 'low'
        assert result['stored'] == (None if expected == 'upgrade' else expected)
        assert result['size'][0]*result['size'][1] <= 522000
    choices = page.evaluate("""async () => {
        const {pickTier}=await import('../upgrades/studio-light.js')
        const fast={cores:8,memory:8}
        return [pickTier({...fast,coarse:true,shortSide:390}),
                pickTier({...fast,coarse:true,shortSide:768}),pickTier(fast)]
    }""")
    print(json.dumps(dict(phone_tablet_desktop=choices)))
    assert choices == ['low', 'mid', 'high']
    browser.close()
