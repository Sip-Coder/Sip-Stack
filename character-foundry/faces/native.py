"""Track hero morph geometry directly at controller tick rate, independent of image inference."""
import argparse
import json
import os
from pathlib import Path

from capture import HERE, CAST, sync_playwright


def measure(url, out):
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(url.rstrip("/")+"/people/")
        page.wait_for_selector("article")
        for index in (0, 1):
            data = page.evaluate((HERE/"native.js").read_text(), [index, CAST[index]])
            samples = data["samples"]
            if len(samples) != 601:
                raise ValueError("Incomplete native capture")
            for key in ("lipMm", "mouthMm", "cheekMm", "jawMm", "chinBridgeMm"):
                values = [p[key] for p in samples]
                if min(values) < 0 or max(values) > 300:
                    raise ValueError("Unexpected scale")
                print(CAST[index], key, round(min(values), 3), round(max(values), 3))
            (out/(CAST[index]+".json")).write_text(json.dumps(data, allow_nan=False)+"\n")
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    measure(args.url, args.out)
