"""Roma-only desktop comparison. Measure edge reversals, not pupil size."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def rows(path):
    with Image.open(path) as image:
        if image.size != (768, 288):
            raise ValueError("Expected the matched detail crop")
        red = np.asarray(image.convert("RGB"))[65:200, :, 0]
    # This fixed cast, exposure and pose put the margin over lighter skin.
    # Limit to the central 88 columns per eye to avoid hair and outer lashes.
    result = []
    for x in (224, 544):
        patch = red[:, x-44:x+44] < 125
        valid = patch.any(axis=0)
        if valid.mean() < .90 or patch[0].mean() > .2:
            raise ValueError("Inspect lash mask and framing")
        result.append(float(np.median(np.argmax(patch[:, valid], axis=0)))+65)
    return result


def backtrack(track):
    # For each possible contact frame, measure upwards steps before contact
    # and downwards steps afterwards. Retain the smallest worst reversal.
    steps = np.diff(track)
    return float(min(max([0, *(-steps[:i]), *steps[i:]]) for i in range(len(track))))


def report(folder):
    data = json.loads((folder/"capture.json").read_text())
    if data["index"] != 1 or data["windows"] != [[58, 80], [282, 304]]:
        raise ValueError("Expected Roma rehearsal v1")
    events = []
    for start, end in data["windows"]:
        event = {"start": start, "end": end}
        for prefix in ("", "study_"):
            trace = [rows(folder/f"{prefix}eyes_{i}.png") for i in range(start, end+1)]
            if min(np.ptp(trace, axis=0)) < 55:
                raise ValueError("Missing blink excursion")
            event["study" if prefix else "source"] = {"row": trace, "reverse_px": [backtrack(y) for y in zip(*trace)]}
        for i in (start, end):
            if (folder/f"eyes_{i}.png").read_bytes() != (folder/f"study_eyes_{i}.png").read_bytes():
                raise ValueError("Open-eye image changed")
        events.append(event)
    return events


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    events = report(args.folder/"Roma")
    print(json.dumps(events, indent=2))
    if any(max(e["study"]["reverse_px"]) > 2 for e in events):
        raise SystemExit("Review reverse travel in lid experiment")
