"""Check that the five studio adapters produced usable evidence."""
import json
import math
from pathlib import Path
import sys

from analyze import analyze


def verify(directory):
    for slug, required in {
        "host": ["handL", "handR", "elbowL", "elbowR", "hips", "head"],
        "visitor": ["HandL", "HandR", "heelL", "toeL", "heelR", "toeR"],
        "porter": ["handL", "handR", "ankleL", "ankleR"],
        "roma": ["handL", "handR", "footL", "footR"],
        "sippy": ["handL", "handR", "footL", "footR"],
    }.items():
        take = json.loads((directory/(slug+".json")).read_text())
        result = analyze(take)
        pts = take["points"]
        if result["frames"] < 200 or any(k not in pts for k in required):
            raise ValueError(f"Incomplete take for {slug}")
        for k in required:
            if max(math.dist(p, pts[k][0]) for p in pts[k]) < .003:
                raise ValueError(f"Unexpected static track {slug}/{k}")
        if slug == "visitor":
            for k in required[2:]:
                m = result["metrics"][k]
                if not m.get("contact_frames") or m["slide"] > .001:
                    raise ValueError(f"Invalid planted interval for {k}")
        if slug == "host":
            if not take["loop"] or take["source"] != "portraits/shots-1.webp":
                raise ValueError("Wrong host reference")
            for side in "LR":
                lengths = [math.dist(a, b) for a, b in
                           zip(pts["elbow"+side], pts["hand"+side])]
                if min(lengths) < .15 or max(lengths) > .5:
                    raise ValueError("Check grip mapping")
        print(slug, result["frames"], "frames verified")


if __name__ == "__main__":
    verify(Path(sys.argv[1]))
