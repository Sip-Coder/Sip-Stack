"""Independent Upgrade II observations. Run on an isolated, clean docs tree."""
import argparse
import base64
import functools
import hashlib
import json
import os
from pathlib import Path
from source import revision as source_revision
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


class Silent(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("ids", type=int, nargs="*")
    parser.add_argument("--views", action="store_true")
    parser.add_argument("--profile", type=int, default=0)
    parser.add_argument("--revision")
    args = parser.parse_args()
    if args.profile < 0:
        parser.error("Negative frame count")
    out = args.output
    out.mkdir(parents=True)
    sha = source_revision(args.revision)
    script = (HERE / "probe.js").read_text()
    probe = hashlib.sha256(script.encode()).hexdigest()
    handler = functools.partial(Silent, directory=str(ROOT / "docs"))
    failed = []
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                    args=["--enable-unsafe-swiftshader"])
        ids = args.ids or range(576)
        for start in range(0, len(ids), 24):
            mobile = dict(viewport={"width": 390, "height": 844}, is_mobile=True,
                          has_touch=True, device_scale_factor=1) if args.profile else {}
            page = browser.new_page(reduced_motion="reduce", **mobile)
            page.goto(f"http://127.0.0.1:{server.server_port}/people/")
            page.wait_for_selector("article")
            three = page.evaluate(script)
            for i in ids[start:start+24]:
                record = dict(id=i, revision=sha, three=three, chromium=browser.version, probe=probe)
                try:
                    result = page.evaluate("o=>inspectCharacter(o)", dict(id=i, views=args.views, profile=args.profile))
                    for angle, data in result.pop("images").items():
                        (out / f"{i}-{angle}.png").write_bytes(base64.b64decode(data))
                    record.update(result)
                except Exception as exc:
                    failed.append(i)
                    record["error"] = str(exc)[:500]
                (out / f"{i}.json").write_text(json.dumps(record, allow_nan=False))
                print(i, record.get("error", record.get("name")), flush=True)
            page.close()
        browser.close()
        server.shutdown()
    source_revision(sha)
    if failed:
        raise SystemExit(f"Capture incomplete for {failed}")


if __name__ == "__main__":
    main()
