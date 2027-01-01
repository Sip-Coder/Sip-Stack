"""Read-only, eye-aligned contact views from the local Upgrade II gallery."""
import argparse
import base64
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
CAST = {0: "Sippy", 1: "Roma", 27: "Chef Leo", 74: "Aline"}


def capture(url, out, duration=0, takes=None, stride=4, markers=None, skin=False, detail=False, lid_pair=False):
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(reduced_motion="reduce")
        page.goto(url.rstrip("/") + "/people/")
        page.wait_for_selector("article")
        page.set_default_timeout(180000)
        if lid_pair:
            if not detail:
                raise ValueError("The Roma comparison requires --detail")
        if detail:
            if not takes or markers or skin:
                raise ValueError("Detail requires just a rehearsal")
            page.evaluate("() => {window.detailStudy = " + (HERE/"detail.js").read_text() + "\n}")
        if skin:
            if takes or markers or duration:
                raise ValueError("Run lighting separately from motion")
            page.evaluate("() => {window.skinStudy = " + (HERE/"skin.js").read_text() + "\n}")
        if takes:
            from performance import validate
            page.evaluate("() => {window.facePreview = " + (HERE/"preview.js").read_text() + "\n}")
        if markers:
            if not takes:
                raise ValueError("Surface anchors require a rehearsal")
            page.evaluate("() => {window.surfaceProbe = " + (HERE/"anchors.js").read_text() + "\n}")
        if lid_pair:
            page.evaluate("() => {window.lidStudy = " + (HERE/"roma-lid.js").read_text() + "\n}")
        for index, name in CAST.items():
            if lid_pair and index != 1:
                continue
            anchors = None
            clip = None
            if takes:
                key = name.replace(" ", "-")
                clip = json.loads((takes/(key+".json")).read_text())
                if clip["subject"] != key:
                    raise ValueError("Mismatched character")
                validate(clip)
                duration = clip["duration"]
                if markers:
                    anchors = json.loads((markers/key/"stability.json").read_text())
                    if anchors["subject"] != key or anchors["index"] != index:
                        raise ValueError("Wrong surface anchors")
            source = (HERE / "capture.js").read_text()
            args = [index, name, duration, clip, stride, anchors]
            record = page.evaluate(source, args)
            if lid_pair:
                study = page.evaluate(source, args+[True])
                if record["windows"] != study["windows"]:
                    raise ValueError("Blink windows changed")
                record["images"].update({"study_"+k: v for k, v in study["images"].items()})
            folder = out / name.replace(" ", "-")
            folder.mkdir(exist_ok=True)
            for key, data in record.pop("images").items():
                (folder / (key + ".png")).write_bytes(base64.b64decode(data, validate=True))
            (folder / "capture.json").write_text(json.dumps(record, indent=2) + "\n")
            print(name, record["eyeSpan"], flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("out", type=Path)
    parser.add_argument("--motion", type=int, choices=range(1, 13), default=0, help="Seconds of animation")
    parser.add_argument("--takes", type=Path, help="Preview independently authored rehearsal controls")
    parser.add_argument("--stride", type=int, choices=(1, 2, 3, 4, 6, 12, 30), default=4)
    parser.add_argument("--markers", type=Path, help="Prior held-camera stability run")
    parser.add_argument("--skin", action="store_true", help="Locked face lighting comparison")
    parser.add_argument("--detail", action="store_true", help="Native blink and three jaw views")
    parser.add_argument("--lid-pair", action="store_true", help="Only Roma, with and without the lash study")
    args = parser.parse_args()
    capture(args.url, args.out, args.motion, args.takes, args.stride, args.markers, args.skin, args.detail, args.lid_pair)
