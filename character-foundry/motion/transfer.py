"""Bake and replay a retargeting study on a copy of a Heroes actor."""
import argparse
import base64
import json
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright

from analyze import analyze
from acting import direct


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("take", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--target", choices=["Sippy", "Roma"], default="Sippy")
    parser.add_argument("--film", action="store_true")
    parser.add_argument("--close-loop", action="store_true",
                        help="Distribute axial roll on a closed arm take")
    parser.add_argument("--balance", action="store_true",
                        help="Transfer pelvis motion with planted ankle transforms")
    parser.add_argument("--release", action="store_true",
                        help="Ease off prop constraints when the host puts the objects down")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--sockets", choices=["measure", "solve"],
                      help="Compare fixed-shoulder wrist positions to the studio grips")
    mode.add_argument("--acting", choices=["welcome", "weary"],
                        help="Optional direction for the seven-second pour")
    args = parser.parse_args()
    take = json.loads(args.take.read_text())
    analyze(take)
    if args.release and (args.sockets != "solve" or not take.get("loop")
                         or abs((len(take["points"]["hips"])-1)/take["fps"]-13.6794) > .001):
        parser.error("Release requires the complete host pour and --sockets solve")
    if args.balance and args.sockets != "solve":
        parser.error("Balance requires --sockets solve")
    if args.close_loop and (not take.get("loop") or args.acting):
        parser.error("Loop correction requires a closed take without acting cues")
    if args.sockets and take.get("source") != "portraits/shots-1.webp":
        parser.error("Socket study expects the direct host capture")
    args.out.mkdir(parents=True, exist_ok=True)
    stem = args.out / args.target
    cues = direct(take, args.acting) if args.acting else None
    if cues:
        stem.with_suffix(".cues.json").write_text(json.dumps(cues, allow_nan=False))
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(args.url.rstrip("/")+"/people/")
        page.wait_for_selector("article")
        if args.balance:
            page.add_script_tag(path=str(Path(__file__).with_name("balance.js")))
        if args.sockets:
            page.add_script_tag(path=str(Path(__file__).with_name("sockets.js")))
        result = page.evaluate(Path(__file__).with_suffix(".js").read_text(),
                               dict(take=take, target=args.target, cues=cues,
                                    sockets=args.sockets, closeLoop=args.close_loop,
                                    balance=args.balance, release=args.release))
        stem.with_suffix(".clip.json").write_text(json.dumps(result.pop("clip"), allow_nan=False))
        if result.get("fit"):
            goals = {hand["side"]: hand.pop("goals") for hand in result["fit"]["hands"]}
            stem.with_suffix(".goals.json").write_text(json.dumps(goals, allow_nan=False))
        stem.with_suffix(".metrics.json").write_text(json.dumps(result, allow_nan=False))
        print(result, flush=True)
        if args.film:
            with subprocess.Popen(["ffmpeg", "-v", "error", "-f", "image2pipe", "-framerate",
                                   str(take["fps"]), "-i", "-", "-pix_fmt", "yuv420p",
                                   "-crf", "16", "-movflags", "+faststart", "-n",
                                   str(stem.with_suffix(".mp4"))], stdin=subprocess.PIPE) as proc:
                for i in range(result["frames"]):
                    proc.stdin.write(base64.b64decode(page.evaluate("i=>reviewFrame(i)", i)))
            if proc.returncode:
                raise RuntimeError("Render encoding failed")
        else:
            i = result["frames"]//4
            stem.with_suffix(".jpg").write_bytes(base64.b64decode(page.evaluate("i=>reviewFrame(i)", i)))
        browser.close()


if __name__ == "__main__":
    main()
