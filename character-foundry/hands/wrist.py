"""Check a human wrist graft using independent paired surface loops in mm."""
import argparse
import json
import math
from pathlib import Path

from validate import RULES, dot, unit, vector


def loop(points):
    positions = [vector(p["position"]) for p in points]
    normals = [unit(vector(p["normal"])) for p in points]
    if len(points) < 3 or len(set(positions)) != len(points):
        raise ValueError("collapsed wrist loop")
    return list(zip(positions, normals))


def measure(hand, arm, pairing):
    gaps, angles = [], []
    for (point, normal), index in zip(hand, pairing, strict=True):
        other, axis = arm[index]
        gaps.append(math.dist(point, other))
        angles.append(math.degrees(math.acos(min(1, max(-1, dot(normal, axis))))))
    return max(gaps), max(angles), gaps.index(max(gaps)), angles.index(max(angles))


def check(record):
    if record["kind"] != "human" or record["units"] != "mm" or record["side"] not in ("L", "R"):
        raise ValueError("expected human wrist in mm")
    if not record["samples"]:
        raise ValueError("missing wrist samples")
    samples = []
    errors = []
    for frame, sample in enumerate(record["samples"]):
        hand, arm = loop(sample["hand"]), loop(sample["forearm"])
        count = len(hand)
        if count != len(arm):
            raise ValueError("wrist loop counts differ")
        if not frame:
            # Match just once. Rematching on every frame can hide a slipped seam.
            permutations = [tuple((start+step*i) % count for i in range(count))
                            for start in range(count) for step in (1, -1)]
            pairing = min(permutations, key=lambda p: measure(hand, arm, p)[:2])
        if len(pairing) != count:
            raise ValueError("wrist topology changed")
        gap, angle, gi, ai = measure(hand, arm, pairing)
        if gap > RULES["wrist_surface_gap"]:
            errors.append(f"wrist_surface_gap:{frame}:{gi}")
        if angle > RULES["wrist_normal_degrees"]:
            errors.append(f"wrist_normal:{frame}:{ai}")
        samples.append({"gapMM": gap, "angleDegrees": angle, "gapVertex": gi, "normalVertex": ai})
    return {"pass": not errors, "errors": errors, "pairing": pairing, "samples": samples}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path)
    verdict = check(json.loads(parser.parse_args().path.read_text()))
    print(json.dumps(verdict, allow_nan=False))
    if not verdict["pass"]:
        raise SystemExit(1)
