"""Regression gate for the four read-only benchmark captures at 30 Hz."""
import argparse
import json
import math
from pathlib import Path

from audit import audit
from body import SEGMENTS
from capture import ACTORS


def verify(clip):
    name = clip["name"]
    if name not in ACTORS:
        raise ValueError(f"Unknown study {name}")
    report = audit(clip)
    frames = clip["frames"]
    seconds = report["duration_s"]
    hz = (len(frames)-1)/seconds
    duration = {"Astra": 5.3, "Visitor03": 8.6, "Porter": 35.06, "Harvester": 16.89}
    if abs(seconds-duration[name]) > .08 or not 29.99 <= hz <= 30.25:
        raise ValueError(f"{name} needs the complete 30 Hz study")
    if any(abs(f["t"]-i/hz) > .00001 for i, f in enumerate(frames)):
        raise ValueError("Irregular frame clock")
    if not 0 <= clip["replay_mm"] < .01:
        raise ValueError("Directional replay drift")
    if name == "Astra" and not 0 <= clip["seam_mm"] < .01:
        raise ValueError("Picker seam")
    peaks = report["peaks"]
    for metric, limit in (("unsupported", 0), ("slide_mm", .1), ("plant_height_mm", .2),
                          ("penetration_mm", .2), ("knee_rate_deg_s", 480)):
        if peaks[metric] > limit:
            raise ValueError(f"{name} {metric} exceeds {limit}")
    if name != "Astra":
        if peaks["loaded_knee_deg"] > 48 or min(report["strikes"].get(k, 0)
                                                  for k in ("left", "right")) < 3:
            raise ValueError("Unexpected loaded knee or missing foot strikes")
    elif not (75 < peaks["knee_deg"] < 100 and peaks["hip_deg"] > 90):
        raise ValueError("Missing pick depth")

    # Keep noisy ISG sleeve estimates in the report but separate from
    # measured bone lengths. Never apply their tolerance to the legs.
    max_delta = 0.
    for a, b in SEGMENTS:
        if name == "Visitor03" and b.endswith(("elbow", "wrist")):
            continue
        lengths = [math.dist(f["pose"][a], f["pose"][b]) for f in frames]
        max_delta = max(max_delta, (max(lengths)-min(lengths))*1000)
    if max_delta > .1:
        raise ValueError(f"{name} measured limb length drift {max_delta} mm")
    return report, max_delta


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", nargs="?", type=Path, default=Path("out"))
    args = parser.parse_args()
    for name in ACTORS:
        clip = json.loads((args.directory / (name+".json")).read_text())
        if clip["name"] != name:
            raise ValueError("Mismatched benchmark")
        result, delta = verify(clip)
        print(name, result["frames"], "samples, length range mm", round(delta, 5),
              "slide mm", round(result["peaks"]["slide_mm"], 5),
              "review flags", sorted(result["findings"]))
