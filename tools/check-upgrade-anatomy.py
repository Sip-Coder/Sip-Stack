"""Inspect one paused pose in several projections, preserving zoom and comparison mode."""
import argparse
import os
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('url')
args = parser.parse_args()
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1240, 'height': 940}, reduced_motion='reduce')
    page.set_default_timeout(90000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda e: errors.append(e.text) if 'WebGLProgram: Shader Error' in e.text else None)
    page.goto(args.url.rstrip('/')+'/upgrades/?study=uni/uni-0')
    page.wait_for_selector('[data-ready="Uni/uni-0"]')
    page.click('[data-do=hands]')
    page.click('#anatomy summary')
    page.click('[data-do=toggle]')
    page.click('[data-do="angle:front"]')
    assert page.get_attribute('[data-do=toggle]', 'aria-label') == 'Play'
    stamp = page.inner_text('#pose-time')
    zoom = page.inner_text('#zoom')
    assert stamp.startswith('Paused at')
    for view in ('quarter','left','right','back','above','below','front'):
        page.click(f'[data-do="angle:{view}"]')
        assert page.get_attribute(f'[data-do="angle:{view}"]','aria-pressed') == 'true'
        assert page.inner_text('#pose-time') == stamp and page.inner_text('#zoom') == zoom
    page.click('[data-do=advance]')
    assert abs(float(page.inner_text('#pose-time').split()[2])-float(stamp.split()[2])-1/60)<.0011
    for side in ('L','R'):
        page.click(f'[data-do="wrist:{side}"]')
        assert page.get_attribute('.viewport','data-mode') == 'upgrade'
        assert float(page.inner_text('#zoom')[:-1]) > float(zoom[:-1])
        page.click('[data-do=advance]')
        assert page.get_attribute(f'[data-do="wrist:{side}"]','aria-pressed') == 'true'
    page.click('[data-setting=mode] [value=split]')
    assert not page.locator('#wrists [aria-pressed=true]').count()
    page.click('[data-do=portrait]')
    assert not page.locator('.angles [aria-pressed=true]').count()
    for width in (320,390,810,1240):
        page.set_viewport_size({'width':width,'height':820})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#anatomy').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert not errors,errors
    print('7 angles, 1/60 second step, 4 viewport widths')
    browser.close()
