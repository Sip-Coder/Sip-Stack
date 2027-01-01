"""Sample existing Upgrade II studies via a loopback-only read-only server."""
import argparse
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from audit import audit

HERE = Path(__file__).resolve().parent
ACTORS = ("Visitor03", "Porter", "Harvester", "Astra")


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(names, hz, folder, sections=False):
    from playwright.sync_api import sync_playwright

    handler = partial(QuietHandler, directory=str(HERE.parents[1] / "docs"))
    folder.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                         args=["--enable-unsafe-swiftshader"])
            for name in names:
                page = browser.new_page(reduced_motion="reduce")
                page.goto(f"http://127.0.0.1:{server.server_port}/people/")
                page.wait_for_selector("article")
                clip = page.evaluate((HERE / "sample.js").read_text(), dict(name=name, hz=hz, sections=sections))
                page.close()
                report = audit(clip)
                report.pop("samples")
                for key in ("provenance", "replay_mm", "seam_mm"):
                    report[key] = clip[key]
                for suffix, data in ((".json", clip), (".audit.json", report)):
                    (folder / (name+suffix)).write_text(json.dumps(data, allow_nan=False))
                print(name, report["frames"], "samples, reverse mm", round(clip["replay_mm"], 4),
                      "findings", list(report["findings"]), flush=True)
            browser.close()
        finally:
            server.shutdown()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--actor", choices=ACTORS, action="append")
    parser.add_argument("--hz", type=int, default=30)
    parser.add_argument("--out", type=Path, default=HERE/"out")
    parser.add_argument("--sections", action="store_true", help="Sample Visitor03 sleeve-to-torso gaps")
    args = parser.parse_args()
    if not 1 <= args.hz <= 120:
        parser.error("Choose 1 to 120 samples per second")
    capture(args.actor or ACTORS, args.hz, args.out, args.sections)
