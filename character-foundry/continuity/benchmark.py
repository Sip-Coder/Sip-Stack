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
    parser.add_argument("--normal-study", action="store_true",
                        help="compare three temporary normal treatments at the same visible seam")
    parser.add_argument("--contacts", action="store_true",
                        help="trace neck columns through the jaw and shirt on Uni and ISG")
    parser.add_argument("--sequence", action="store_true",
                        help="full 60 Hz Hero sequence with secondary motion")
    parser.add_argument("--detail-tick", type=int, help="extra frame within the Hero sequence")
    args = parser.parse_args()
    args.contacts |= args.normal_study
    if args.detail_tick is not None and (not args.sequence or not 0 <= args.detail_tick <= 810):
        parser.error("--detail-tick requires --sequence and a tick from 0 through 810")
    if args.contacts and (args.sequence or any(ACTORS[k][2] == "Heroes" for k in args.actor or [])):
        parser.error("contact probes require Uni or ISG geometry")
    if args.sequence and any(ACTORS[k][2] != "Heroes" for k in args.actor or []):
        parser.error("select Heroes only for --sequence")
    script = Path(__file__).with_name("sample.js").read_text()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        defaults = [k for k, row in ACTORS.items() if row[2] == "Heroes"] if args.sequence else ACTORS
        if args.contacts:
            defaults = [k for k, row in ACTORS.items() if row[2] != "Heroes"]
        for key in args.actor or defaults:
            index, name, tab = ACTORS[key]
            out = args.out / key
            out.mkdir(parents=True)
            page = browser.new_page(reduced_motion="no-preference" if args.sequence else "reduce")
            errors = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.goto(args.url.rstrip("/") + "/people/")
            page.wait_for_selector("article")
            data = page.evaluate(script, dict(index=index, name=name, tab=tab, size=args.size,
                                              sequence=args.sequence, detail=args.detail_tick,
                                              contacts=args.contacts, normalStudy=args.normal_study))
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
