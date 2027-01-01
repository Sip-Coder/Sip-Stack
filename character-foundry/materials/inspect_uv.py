"""Read-only Upgrade II audit. Run with a local docs server and Playwright."""
import argparse
import json
import os

from playwright.sync_api import sync_playwright

from spec import CATALOG, ROOT, require


def inspect(url):
    report = {}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        for actor in CATALOG["benchmarks"]:
            page = browser.new_page(reduced_motion="reduce")
            page.goto(url.rstrip("/") + "/people/")
            page.wait_for_selector("article")
            data = page.evaluate((ROOT / "uv.js").read_text(), actor)
            require(data["bindings"] > 0, actor + " empty")
            require(data["bindings"] == sum(data["coverage"].values()), actor + " counts")
            report[actor] = data
            page.close()
        browser.close()
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("docs", help="e.g. http://127.0.0.1:8924")
    arguments = parser.parse_args()
    print(json.dumps(inspect(arguments.docs), indent=2))
