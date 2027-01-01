"""Bilateral aperture timing on 60 Hz facial rehearsal samples."""
import argparse
import json
import math
from pathlib import Path

from performance import CAST, FPS


def event(gaps):
    # Normalize to a local open pose on each eye. Roma uses a scale driver
    # while the other rigs supply inter-lid distances in millimetres.
    if len(gaps) < 8 or any(len(x) != 2 or not all(math.isfinite(v) and v >= 0 for v in x)
                            for x in gaps) or min(gaps[0]) <= 0:
        raise ValueError("Invalid paired aperture")
    widths = [[v/base for v, base in zip(pair, gaps[0])] for pair in gaps]
    result = []
    for eye in zip(*widths):
        covered = [i for i, h in enumerate(eye) if h < .08]
        if not covered or covered != list(range(min(covered), max(covered)+1)):
            raise ValueError("Incomplete or bouncing eyelid")
        start, end = min(covered), max(covered)
        closing = [i for i, h in enumerate(eye[:start]) if h >= .9]
        opening = [i for i, h in enumerate(eye) if i > end and h >= .9]
        if not closing or not opening or eye[-1] < .85:
            raise ValueError("Insufficient recovery")
        down, up = start-max(closing), min(opening)-end
        step = max(abs(a-b) for a, b in zip(eye, eye[1:]))
        if not 2 <= down <= 8 or not down <= up <= 14 or not 2 <= len(covered) <= 9 or step > .42:
            raise ValueError("Recheck closing speed, hold and recovery")
        result.append(dict(contact=start, down=down, hold=len(covered), up=up, step=step))
    if abs(result[0]["contact"]-result[1]["contact"]) > 1:
        raise ValueError("Unintended wink")
    return result


def review(poses, detail):
    output = {}
    for n in CAST:
        data = json.loads((poses/n/"capture.json").read_text())
        study = json.loads((detail/n/"capture.json").read_text())
        windows = study["windows"]
        if data["index"] != study["index"] or study["name"].replace(" ", "-") != n:
            raise ValueError("Unexpected performer")
        if len(windows) != 2 or not (0 <= windows[0][0] < windows[0][1] < windows[1][0] < windows[1][1] <= 480):
            raise ValueError("Expected two complete windows")
        output[n] = []
        for start, end in windows:
            trace = data["samples"][start:end+1]
            if len(trace) != end-start+1 or any(abs(s["t"]-i/FPS) > 1e-7 or
                    not (detail/n/f"eyes_{i}.png").is_file() for i, s in enumerate(trace, start)):
                raise ValueError("Missing blink evidence")
            eyes = event([s["aperture" if n == "Roma" else "lidMm"] for s in trace])
            output[n].append({"start": start, "end": end, "eyes": eyes})
    return output


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("poses", type=Path)
    parser.add_argument("detail", type=Path)
    args = parser.parse_args()
    print(json.dumps(review(args.poses, args.detail), indent=2))
