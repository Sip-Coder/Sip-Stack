"""Exercise the generated HTML offline in a Chromium browser with Playwright."""
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page = browser.new_page(viewport={"width": 1220, "height": 920})
    errors = []
    page.on("pageerror", lambda err: errors.append(err))
    page.set_content(Path(sys.argv[1]).read_text())
    for index in range(page.locator("#take option").count()):
        page.select_option("#take", index=index)
        page.click("#next")
        assert page.input_value("#timeline") == "1"
        page.click("#prev")
        assert page.input_value("#timeline") == "0"
        page.click("#reverse")
        page.wait_for_function("Number(document.getElementById('timeline').value)>2", timeout=3000)
        page.click("#play")
        page.locator("#yaw").press("ArrowRight")
        assert page.inner_text("#turn") == "1°"
        if page.locator("#notes button").count():
            page.locator("#notes button").first.click()
        page.locator("#chart").click()
        assert int(page.input_value("#timeline")) > 0
    if page.locator("#take option").count() > 1:
        page.select_option("#take", index=0)
        page.click("#next")
        page.locator("#yaw").press("ArrowRight")
        page.check("#match")
        page.select_option("#take", index=1)
        assert page.inner_text("#turn") == "1°"
        data = page.locator("#data").evaluate("e => JSON.parse(e.textContent).clips.map(c => c.frames.map(f => f.t))")
        elapsed = data[0][1]-data[0][0]
        expected = min(range(len(data[1])), key=lambda i: abs(data[1][i]-(data[1][0]+elapsed)))
        assert int(page.input_value("#timeline")) == expected
        page.uncheck("#match")
    page.select_option("#take", index=0)
    page.locator("#chart").click(position={"x": 139, "y": 30})
    page.screenshot(path=str(Path(sys.argv[1]).with_suffix(".png")))
    page.set_viewport_size({"width":375,"height":850})
    assert page.evaluate("document.documentElement.scrollWidth <= 375")
    assert not errors, errors
    print("Checked stepping, reverse, orbit, flags, time chart and mobile width")
    # A queued frame can predate a click within the same refresh interval.
    clock_page = browser.new_page()
    clock_page.set_content("<script>window.requestAnimationFrame=fn=>window.pending=fn</script>"
                           + Path(sys.argv[1]).read_text())
    for direction in (1, -1):
        before, after = clock_page.evaluate("""d => {
            const bar=document.getElementById('timeline');
            bar.value=d===1 ? 0 : bar.max;
            bar.dispatchEvent(new Event('input'));
            const before=bar.value;
            const queued=performance.now()-2;
            document.getElementById(d===1?'play':'reverse').click();
            window.pending(queued);
            return [before,bar.value];
        }""", direction)
        assert before == after, "Playback wrapped on a stale animation timestamp"
    browser.close()
