"""Exercise a local hand review in Chromium with all network requests blocked."""
import os
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


def check(path):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/*", lambda route: route.abort())
        page.set_content(path.read_text())
        count = page.locator("section").count()
        if count not in (5, 12):
            raise ValueError("incomplete review")
        for i, section in enumerate(page.locator("section").all()):
            labels = section.locator("nav button").all_text_contents()
            required = ["RGB", "DEPTH", "MASK"] if i < 4 else ["RGB", "DEPTH"] if i == 4 else ["CLAY"]
            if labels != required and not (i < 4 and labels == required+["PROOF"]):
                raise ValueError(labels)
            for button in section.locator("nav button").all():
                button.click()
                strip = section.locator(".strip:visible")
                if strip.count() != 1 or strip.locator("img").count() != 5:
                    raise ValueError("bad layer")
                frame = strip.locator("button").last
                frame.click()
                if not page.locator("dialog:visible").count():
                    raise ValueError("missing enlargement")
                if page.locator("dialog span").text_content() != frame.locator("img").get_attribute("alt"):
                    raise ValueError("wrong enlarged view")
                page.keyboard.press("Escape")
        page.evaluate("Promise.all(Array.from(document.images, img => img.decode()))")
        for width in (375, 1440):
            page.set_viewport_size(dict(width=width, height=820))
            if page.evaluate("document.documentElement.scrollWidth > innerWidth"):
                raise ValueError("horizontal overflow")
        if errors:
            raise ValueError(errors)
        print(count, "sections,", page.locator("section img").count(), "frames")
        browser.close()


if __name__ == "__main__":
    check(Path(sys.argv[1]))
