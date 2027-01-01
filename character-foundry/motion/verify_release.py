"""Compare the original and released wrist proxy goals for the full host pour."""
import argparse
import json
import math
from pathlib import Path


def check(before, after, actor):
    def read(folder, suffix):
        return json.loads((folder/f"{actor}.{suffix}.json").read_text())

    fps = 1/read(before, "clip")["tracks"][0]["times"][1]
    first, second = read(before, "goals"), read(after, "goals")
    original, revised = read(before, "metrics"), read(after, "metrics")
    if original["fit"]["scale"] != revised["fit"]["scale"] or revised["frames"] != 411:
        raise ValueError("Compare like staging on the full pour")
    if max(hand["max_m"] for hand in revised["fit"]["hands"]) >= .0001:
        raise ValueError("Playback missed the revised goals")
    for s, start, end in (("L", 5.52, 10.47), ("R", 7.72, 10.78)):
        changes, gaps = [], []
        for i, (a, b) in enumerate(zip(first[s], second[s], strict=True)):
            t = i/fps
            if not start < t < end:
                changes.append(math.dist(a, b))
            if 8.9 <= t <= 9.4:
                gaps.append(abs(b[0])-abs(a[0]))
        if len(first[s]) != 411 or max(changes) > 1e-6 or min(gaps) <= 0:
            raise ValueError("Expected unchanged held goals and more wrist room during rest")
        print(actor, s, "minimum outward wrist change during rest (mm)", 1000*min(gaps))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    args = parser.parse_args()
    for actor in ("Roma", "Sippy"):
        check(args.before, args.after, actor)
