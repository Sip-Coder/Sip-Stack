"""Render actual Upgrade II rigs in an isolated, local Playwright page."""
import argparse
import base64
import json
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

from mechanical import check_servo


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="local docs root, e.g. http://127.0.0.1:8383")
    parser.add_argument("out", type=Path)
    parser.add_argument("--size", type=int, default=512)
    parser.add_argument("--sweep", type=int, choices=(24, 30, 60), help="sample held grips at this fps")
    for name, t in dict(pia=2.24, leo=4.4, host=2, hummin=.55).items():
        parser.add_argument("--"+name, type=float, default=t)
    args = parser.parse_args()
    url = urlsplit(args.url)
    if url.scheme != "http" or url.hostname not in {"localhost", "127.0.0.1", "::1"}:
        parser.error("serve docs from loopback")
    times = {k: getattr(args, k) for k in ("pia", "leo", "host", "hummin")}
    if any(not 0 <= t <= 60 for t in times.values()) or not 128 <= args.size <= 2048:
        parser.error("use 0–60 seconds and 128–2048 pixels")
    if args.out.exists() and any(args.out.iterdir()):
        parser.error("capture needs an empty output directory to avoid mixing takes")
    args.out.mkdir(parents=True, exist_ok=True)

    def write(name, view, layer, data):
        if name not in ("pia", "leo", "host-bottle", "host-glass", "hummin"):
            raise ValueError(name)
        if view not in ("dorsal", "palm", "lateral", "underside", "perspective"):
            raise ValueError(view)
        if layer not in ("rgb", "depth", "mask"):
            raise ValueError(layer)
        (args.out / f"{name}-{view}-{layer}.png").write_bytes(base64.b64decode(data, validate=True))

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.route("**/portraits/**", lambda route: route.abort())
        page.goto(args.url.rstrip("/")+"/people/")
        page.wait_for_selector("article")
        page.expose_function("writeHand", write)
        result = page.evaluate(Path(__file__).with_suffix(".js").read_text(),
                               dict(size=args.size, times=times, fps=args.sweep))
        browser.close()
    record = result["hummin"].pop("record")
    (args.out/"plates.json").write_text(json.dumps(record))
    result["hummin"]["qa"] = check_servo(record)
    report = json.dumps(result, indent=2)
    (args.out/"measurements.json").write_text(report)
    if args.sweep:
        from check_capture import check
        print(json.dumps(check(args.out), indent=2))
    else:
        print(report)
    if not result["hummin"]["qa"]["pass"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
