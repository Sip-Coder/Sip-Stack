"""Render matched swatches with the repository's Three.js in Chromium."""
import argparse
import base64
import io
import os
from urllib.parse import urlencode

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from spec import CATALOG, ROOT, SURFACES, TIERS, require


def render(browser, url, out, tier, light, actor, mode):
    page = browser.new_page(viewport={"width": 1380, "height": 920})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    args = dict(tier=tier, light=light, actor=actor, mode=mode)
    page.goto(url.rstrip("/") + "/character-foundry/materials/gallery.html?" + urlencode(args))
    page.wait_for_function("document.body.dataset.ready || document.querySelector('#status')"
                           ".textContent.startsWith('Could not')", timeout=180000)
    require(not errors, str(errors))
    images = page.locator("figure").evaluate_all("""cards=>cards.map(card=>
      [card.dataset.name,...Array.from(card.querySelectorAll('img'),img=>img.src.split(',')[1])])""")
    names = set(CATALOG["benchmarks"][actor].values()) if actor else set(SURFACES)
    require({row[0] for row in images} == names, "study roster")
    differences = {}
    for name, *variants in images:
        samples = []
        for data in variants:
            with Image.open(io.BytesIO(base64.b64decode(data))) as image:
                sample = np.asarray(image.convert("RGB"), dtype=float)
            require(sample.shape == (390, 560, 3), name + " frame size")
            require(sample.std(axis=(0, 1)).max() > 2, name + " blank")
            samples.append(sample)
        if mode == "pair":
            require(len(samples) == 2, name + " pair")
            delta = float(np.abs(samples[1] - samples[0]).mean())
            require(delta > 0, name + " no map response")
            differences[name] = round(delta, 4)
    label = "-".join([actor.lower().replace(" ", "-") or "all", tier, light, mode])
    path = out / (label + ".png")
    require(not path.exists(), "refusing overwrite")
    page.screenshot(path=path, full_page=True)
    print(label, len(names), differences, flush=True)
    page.close()


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("url", help="localhost server rooted at repository")
    p.add_argument("--tier", choices=TIERS, default="desktop")
    p.add_argument("--actor", choices=CATALOG["benchmarks"], default="")
    p.add_argument("--light", choices=("studio", "grazing", "rim"), default="studio")
    p.add_argument("--mode", choices=("flat", "mapped", "pair"), default="mapped")
    args = p.parse_args()
    folder = ROOT / ".lab" / "renders"
    require(folder.resolve() == folder, "linked output")
    folder.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        app = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
        render(app, args.url, folder, args.tier, args.light, args.actor, args.mode)
        app.close()
