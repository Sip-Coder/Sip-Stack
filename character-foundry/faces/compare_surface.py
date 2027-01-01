"""Pair detector outliers with projected skin anchors. No automatic identity clearance."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

from landmarks import SUBJECTS


def compare(source, replay):
    info = json.loads((source/"stability.json").read_text())
    capture = json.loads((replay/"capture.json").read_text())
    if info["index"] != capture["index"] or info["subject"] != capture["name"].replace(" ", "-"):
        raise ValueError("Character mismatch")
    if len(capture["samples"]) != 481 or any(
            set(s["surfacePct"]) != set(info["anchors"]) or abs(s["t"]-i/60)>1e-8
            for i, s in enumerate(capture["samples"])):
        raise ValueError("Incomplete surface replay")
    # Require the same visible rest pose and check every shared rendered tick.
    checks = 0
    for i, p in enumerate(capture["samples"]):
        name = f"frame_{i:04d}.png"
        if "image" not in p or not (source/name).is_file():
            continue
        with Image.open(source/name) as a, Image.open(replay/name) as b:
            if not np.array_equal(np.asarray(a), np.asarray(b)):
                raise ValueError(f"Different held-camera render {source.name} tick {i}")
        checks += 1
    if checks < 3:
        raise ValueError("Insufficient matching frames")
    worst = info["worst"]
    pose = capture["samples"][worst["tick"]]
    values = [x for s in capture["samples"] for x in s["surfacePct"].values()]
    if not np.isfinite(values).all():
        raise ValueError("Invalid surface trace")
    return {"detector_peak": worst, "missing": info["missing"],
            "shared_renders": checks, "native_peak_pct": max(values),
            "same_anchor_at_peak_pct": pose["surfacePct"][str(worst["id"])],
            "aperture_at_peak": pose.get("aperture"), "lid_mm_at_peak": pose.get("lidMm"),
            "review": bool(worst["pct"] > 3 or info["missing"] or max(values)>3)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("replay", type=Path)
    args = parser.parse_args()
    data = {n: compare(args.source/n,args.replay/n) for n in SUBJECTS}
    text = json.dumps(data, indent=2, allow_nan=False)
    (args.replay/"comparison.json").write_text(text+"\n")
    print(text)
