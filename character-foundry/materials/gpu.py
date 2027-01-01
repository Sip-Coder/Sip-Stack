"""Optional device-specific Three.js KTX2 readback. No external requests."""
import argparse
import base64
import io
import json
import os
from urllib.parse import urlsplit

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from compress import measure
from spec import ROOT, require
from tiles import digest


def check(page, folder, kind, metric):
    path = f".lab/codecs/{folder.name}/{kind}.ktx2"
    result = page.evaluate("([path, base]) => readMap(path, base)", [path, kind == "base"])
    with Image.open(io.BytesIO(base64.b64decode(result.pop("png")))) as img:
        decoded = np.array(img.convert("RGB"), dtype=np.float32)
    with Image.open(ROOT / ".lab" / "tiles" / folder.name / (kind + ".png")) as img:
        source = np.array(img.convert("RGB"), dtype=np.float32)
    try:
        quality = measure(kind, source, decoded)
    except ValueError as error:
        if str(error) != "damaged normals":
            raise
        quality = {"pass": False, "failure": str(error)}
    result.update(quality)
    result["sourceSHA"] = digest(ROOT / ".lab" / "tiles" / folder.name / (kind + ".png"))
    result["ktxSHA"] = digest(folder / (kind + ".ktx2"))
    result["selected"] = "ktx2" if metric["selected"] == "ktx2" and quality["pass"] else "png"
    return result


def audit(url, pattern, target):
    require(urlsplit(url).hostname in {"localhost", "127.0.0.1", "::1"}, "local server only")
    folders = sorted((ROOT / ".lab" / "codecs").glob(pattern))
    require(folders, "no codec studies")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(url.rstrip("/") + "/character-foundry/materials/gpu.html?target=" + target)
        require(not errors, str(errors))
        page.wait_for_function("typeof window.readMap === 'function'")
        for folder in folders:
            report = json.loads((folder / "metrics.json").read_text())
            for kind, metric in report.items():
                result = check(page, folder, kind, metric)
                require(not errors, str(errors))
                print(json.dumps(dict(recipe=folder.name, kind=kind, target=target, **result)), flush=True)
        page.evaluate("finish()")
        browser.close()


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("url", help="local repository root")
    p.add_argument("--pattern", default="*-6")
    p.add_argument("--target", choices=["auto", "dxt", "etc2", "astc", "bptc"], default="auto")
    args = p.parse_args()
    audit(args.url, args.pattern, args.target)
