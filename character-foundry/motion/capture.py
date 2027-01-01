"""Sample real Upgrade II performances using the repository's local studio."""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright
from analyze import analyze

PERFORMERS = {"host": ("Sip Equip", "Tasting host"), "visitor": ("ISG", "Visitor 03"),
              "porter": ("Village", "Porter"), "roma": ("Heroes", "Roma"),
              "sippy": ("Heroes", "Sippy")}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Local HTTP server rooted at docs/")
    parser.add_argument("output", type=Path)
    parser.add_argument("--actor", choices=PERFORMERS)
    parser.add_argument("--film", action="store_true", help="Render the host reference with FFmpeg")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
        for slug, performer in PERFORMERS.items():
            if args.actor and args.actor != slug:
                continue
            page = browser.new_page(reduced_motion="reduce")
            page.goto(args.url.rstrip("/")+"/people/")
            page.wait_for_selector("article")
            film = slug == "host" and args.film
            clip = page.evaluate(Path(__file__).with_suffix(".js").read_text(),
                                 dict(performer=performer, film=film))
            report = analyze(clip)
            for key, data in [(slug, clip), (slug+".review", report)]:
                (args.output/(key+".json")).write_text(json.dumps(data, allow_nan=False))
            print(slug, report["frames"], len(clip["points"]), len(report["events"]), flush=True)
            if film:
                with subprocess.Popen(["ffmpeg", "-v", "error", "-f", "image2pipe", "-framerate",
                                       str(clip["fps"]), "-i", "-", "-pix_fmt", "yuv420p",
                                       "-crf", "16", "-movflags", "+faststart", "-n",
                                       str(args.output/"host.mp4")], stdin=subprocess.PIPE) as proc:
                    for i in range(report["frames"]-1):
                        proc.stdin.write(base64.b64decode(page.evaluate("i=>renderHost(i)", i)))
                if proc.returncode:
                    raise RuntimeError("Host film encoding failed")
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
