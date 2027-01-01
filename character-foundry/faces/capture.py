"""Read-only, eye-aligned contact views from the local Upgrade II gallery."""
import argparse
import base64
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
CAST = {0: "Sippy", 1: "Roma", 27: "Chef Leo", 74: "Aline"}


def capture(url, out):
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(url.rstrip("/") + "/people/")
        page.wait_for_selector("article")
        for index, name in CAST.items():
            record = page.evaluate((HERE / "capture.js").read_text(), [index, name])
            folder = out / name.replace(" ", "-")
            folder.mkdir(exist_ok=True)
            for key, data in record.pop("images").items():
                (folder / (key + ".png")).write_bytes(base64.b64decode(data, validate=True))
            (folder / "capture.json").write_text(json.dumps(record, indent=2) + "\n")
            print(name, record["eyeSpan"], flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    capture(args.url, args.out)
