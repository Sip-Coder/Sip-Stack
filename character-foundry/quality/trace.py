"""Capture real two-hand contact samples. Keep raw traces for independent review."""
import argparse
import functools
import json
import os
from pathlib import Path
import threading
from http.server import ThreadingHTTPServer

from playwright.sync_api import sync_playwright

from audit import HERE, digest
from capture import Silent
from source import ROOT, revision


def summarize(trace, artifact):
    samples = trace["samples"]
    output = {key: trace[key] for key in ("id", "name", "tab", "revision")}
    output["observations"] = observations = {}
    for key, rows, names in (
        ("contact", samples, ["slip_mm", "gap_mm", "penetration_mm"]),
        ("joints", samples, ["length_change_pct"]),
        ("motion", trace["seeks"], ["seek_error_mm"]),
    ):
        metrics = {k: max(r[k] for r in rows) for k in names}
        observations[key] = dict(samples=len(rows), metrics=metrics, artifact=artifact.name,
                                 sha256=digest(artifact))
    return output


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("out", type=Path)
    parser.add_argument("--revision")
    args = parser.parse_args()
    sha = revision(args.revision)
    args.out.mkdir(parents=True)
    handler = functools.partial(Silent, directory=str(ROOT/"docs"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                    args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(f"http://127.0.0.1:{server.server_port}/people/")
        page.wait_for_selector("article")
        for i in (63, 69, 73, 93, 204, 210, 214, 234):
            trace = page.evaluate((HERE/"contact.js").read_text(), i)
            trace.update(revision=sha, chromium=browser.version)
            path = args.out / f"{i}-trace.json"
            path.write_text(json.dumps(trace, allow_nan=False))
            bundle = summarize(trace, path)
            (args.out/f"{i}.json").write_text(json.dumps(bundle, indent=2))
            print(i, bundle["observations"]["contact"]["metrics"], flush=True)
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
