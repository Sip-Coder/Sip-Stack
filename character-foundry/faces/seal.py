"""Dedicated, offline bilateral lip contact test on the two Hero rigs."""
import argparse
import base64
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

from performance import make

HERE = Path(__file__).resolve().parent


def run(url, out, export=False):
    out.mkdir(parents=True, exist_ok=False)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(url.rstrip("/")+"/people/")
        page.wait_for_selector("article")
        page.set_default_timeout(180000)
        for js, name in (("preview", "facePreview"), ("seal", "sealStudy")):
            page.evaluate("() => {window."+name+" = "+(HERE/(js+".js")).read_text()+"\n}")
        if export:
            page.evaluate("() => {window.lipData = "+(HERE/"lip-data.js").read_text()+"\n}")
        for i, name in enumerate(("Sippy", "Roma")):
            folder = out/name
            folder.mkdir()
            data = page.evaluate((HERE/"capture.js").read_text(), [i, name, 8, make(name)])
            for key, buf in data.pop("images").items():
                (folder/(key+".png")).write_bytes(base64.b64decode(buf, validate=True))
            (folder/"seal.json").write_text(json.dumps(data, indent=2, allow_nan=False)+"\n")
            print(name, data["sourceGap"], data["studyGap"], flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    parser.add_argument("--exterior", action="store_true", help="Include local exterior morph data for Blender")
    args = parser.parse_args()
    run(args.url, args.out, args.exterior)
