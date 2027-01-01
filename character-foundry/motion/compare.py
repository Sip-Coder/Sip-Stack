"""Measure source reconstruction separately from rig playback accuracy."""
import argparse
import json
import math
from pathlib import Path
import statistics

from analyze import analyze, delta


def angle(a, b):
    divisor = math.hypot(*a)*math.hypot(*b)
    if divisor < 1e-8:
        raise ValueError("Degenerate bone")
    dot = sum(x*y for x, y in zip(a, b))/divisor
    return math.degrees(math.acos(max(-1., min(1., dot))))


def compare(source, tracked):
    analyze(source)
    analyze(tracked)
    result = {}
    for side in "LR":
        for start, end in [("arm", "elbow"), ("elbow", "hand")]:
            a, b = start+side, end+side
            def direction(clip, frame):
                return delta(clip["points"][b][frame], clip["points"][a][frame])
            errors = []
            for i in range(len(tracked["points"][a])):
                seconds = (i+tracked.get("start_frame", 0))/tracked["fps"]
                frame = round(seconds*source["fps"])
                if not 0 <= frame < len(source["points"][a]):
                    raise ValueError("Reference does not cover tracked interval")
                errors.append(angle(direction(source, frame), direction(tracked, i)))
            result[a] = dict(median_deg=statistics.median(errors),
                             p95_deg=sorted(errors)[math.ceil(.95*len(errors))-1],
                             max_deg=max(errors), worst_frame=errors.index(max(errors)))
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("tracked", type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(json.loads(args.source.read_text()),
                             json.loads(args.tracked.read_text())), indent=2))
