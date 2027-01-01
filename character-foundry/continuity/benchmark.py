"""Sample the unmodified Upgrade II gallery in fresh, independent pages."""
import argparse
import base64
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ACTORS = {
    "chef-leo-027": (27, "Chef Leo", "Uni"),
    "aline-074": (74, "Aline", "Uni"),
    "visitor-03-134": (134, "Visitor 03", "ISG"),
    "roma-001": (1, "Roma", "Heroes"),
    "sippy-000": (0, "Sippy", "Heroes"),
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    parser.add_argument("--actor", choices=ACTORS, action="append")
    parser.add_argument("--size", type=int, default=448)
    args = parser.parse_args()
    script = Path(__file__).with_name("sample.js").read_text()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        for key in args.actor or ACTORS:
            index, name, tab = ACTORS[key]
            out = args.out / key
            out.mkdir(parents=True)
            page = browser.new_page(reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(args.url.rstrip("/") + "/people/")
            page.wait_for_selector("article")
            data = page.evaluate(script, dict(index=index, name=name, tab=tab, size=args.size))
            page.close()
            if errors:
                raise RuntimeError(errors)
            for shot, content in data.pop("images").items():
                (out / (shot + ".png")).write_bytes(base64.b64decode(content, validate=True))
            (out / "motion.json").write_text(json.dumps(data, allow_nan=False))
            print(key, len(data["frames"]), data["frames"][data["peak"]]["t"],
                  data["excursion"], data["replay"], flush=True)
        browser.close()


if __name__ == "__main__":
    main()
