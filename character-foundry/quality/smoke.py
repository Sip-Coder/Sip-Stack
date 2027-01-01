"""Exercise the standalone dashboard without an external server."""
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    for width in (390, 1440):
        page = browser.new_page(viewport={"width": width, "height": 844})
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_content(Path(sys.argv[1]).read_text())
        assert page.locator("aside button").count() == 576, errors
        page.fill("#query", "575")
        assert page.locator("aside button").count() == 1
        page.select_option("#category", "mesh")
        assert "#575" in page.inner_text("#card")
        page.fill("#query", "not-an-appearance")
        assert page.locator("aside button").count() == 0
        assert not errors and page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.close()
    browser.close()
