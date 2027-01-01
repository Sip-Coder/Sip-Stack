"""Summarize optional projected sleeve sections in the Visitor03 capture."""
import argparse
import json
import math
from pathlib import Path
from statistics import median

from body import SIDES


def summarize(clip):
    if clip["name"] != "Visitor03" or not clip["frames"]:
        raise ValueError("Expected the Visitor03 capture with --sections")
    summary = {}
    for side in SIDES:
        for percent in (40, 60, 80):
            key = f"{side}_{percent}"
            samples = [(frame["arm_gap_mm"][key], frame["t"]) for frame in clip["frames"]]
            if not all(math.isfinite(x) for pair in samples for x in pair):
                raise ValueError("Invalid section measurement")
            lo, hi = min(samples), max(samples)
            summary[key] = dict(min_mm=lo[0], min_s=lo[1], max_mm=hi[0], max_s=hi[1],
                                median_mm=median(gap for gap, _ in samples))
    return summary


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    args = parser.parse_args()
    print(json.dumps(summarize(json.loads(args.clip.read_text())), indent=2))
