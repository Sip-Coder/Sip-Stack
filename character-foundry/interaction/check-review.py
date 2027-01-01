"""Smoke test the generated review offline with an installed Chromium."""
import os
from playwright.sync_api import sync_playwright
from capture import HERE

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME'))
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda r: errors.append(r.url))
    page.set_content((HERE / '.bench/review.html').read_text())
    assert not errors, errors
    tabs = page.locator('nav button')
    assert tabs.count() == 8
    for width in (1200, 360):
        page.set_viewport_size(dict(width=width, height=840))
        for tab in tabs.all():
            tab.click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            for issue in page.locator('#issues button:enabled').all():
                issue.click()
                assert issue.inner_text().split(' · ')[-1] in page.inner_text('#time')
            for shot in page.locator('#gallery button').all():
                assert shot.locator('img').evaluate('img=>img.naturalWidth===720')
                shot.click()
                assert shot.inner_text() in page.inner_text('#time')
            options = page.locator('option')
            page.select_option('select', index=options.count()-1)
            slider = page.locator('input')
            slider.press('End')
            assert slider.input_value() == slider.get_attribute('max')
            slider.press('Home')
            assert slider.input_value() == '0'
            assert 'NaN' not in page.inner_text('output')
        tabs.first.click()
        page.evaluate('scrollTo(0,0)')
        page.screenshot(path=str(HERE / f'.bench/review-{width}.png'))
    browser.close()
    assert not errors, errors
    print('Verified eight traces on desktop and mobile')
