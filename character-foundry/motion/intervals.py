"""Locate held and repeated motion inside a longer take, including moving parents."""
import argparse
import json
import math
from pathlib import Path

from analyze import analyze, delta


def holds(track, length, radius):
    # Require a complete quiet window. Measure from its start rather than
    # just checking frame steps, which would misclassify slow continuous travel.
    end = -1
    for start in range(len(track)-length+1):
        if start < end:
            continue
        stop = start+1
        while stop < len(track) and math.dist(track[start], track[stop]) <= radius:
            stop += 1
        if stop-start >= length:
            yield start, stop
            end = stop


def repeats(track, fps, tolerance):
    # Compare two periods against their one-period shift across the take.
    # Prefix sums keep work linear in frame count per candidate period.
    n = len(track)
    cumulative = [[0., 0., 0., 0.]]
    for p in track:
        cumulative.append([x+y for x, y in zip(cumulative[-1], [*p, sum(x*x for x in p)])])
    matches = []
    for lag in range(max(3, math.ceil(.25*fps)), min(n//3, int(3*fps))+1):
        errors = [0.]
        for i in range(n-lag):
            errors.append(errors[-1]+math.dist(track[i], track[i+lag])**2)
        width = 3*lag
        for i in range(n-width+1):
            x, y, z, total = delta(cumulative[i+width], cumulative[i])
            power = total-(x*x+y*y+z*z)/width
            if power < width*.01**2:
                continue
            error = errors[i+2*lag]-errors[i]
            ratio = math.sqrt(1.5*max(0., error)/power)
            if ratio <= tolerance:
                matches.append((i, i+width, lag, ratio))
    # Prefer shorter periods over harmonics, and combine overlapping windows
    # of the same period so one repeated gesture produces one review range.
    ranges = []
    for start, stop, period, ratio in matches:
        if ranges and ranges[-1][2] == period and start < ranges[-1][1]:
            ranges[-1][1] = stop
            ranges[-1][3] = min(ranges[-1][3], ratio)
        elif not any(a <= start and stop <= b and period % k == 0 for a, b, k, _ in ranges):
            ranges.append([start, stop, period, ratio])
    return ranges


def inspect(take, hold_seconds=.5, limits=None):
    if not math.isfinite(hold_seconds) or hold_seconds <= 0:
        raise ValueError("Hold duration must be positive")
    summary = analyze(take, limits)
    fps = summary["fps"]
    duration = max(2, math.ceil(hold_seconds*fps)+1)
    events = []
    for joint, track in take["points"].items():
        parent = take.get("parents", {}).get(joint)
        if parent:
            track = [delta(p, q) for p, q in zip(track, take["points"][parent])]
        for start, stop in holds(track, duration, summary["limits"]["freeze"]):
            mask = take.get("contacts", {}).get(joint)
            planted = bool(mask and all(mask[start:stop]))
            events.append(dict(joint=joint, kind="hold", start=start, stop=stop,
                               fully_planted=planted))
        for start, stop, period, ratio in repeats(track, fps, summary["limits"]["repeat"]):
            events.append(dict(joint=joint, kind="repeat", start=start, stop=stop,
                               period=period, best_ratio=ratio))
    return dict(fps=fps, intervals=sorted(events, key=lambda e: e["start"]))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("take", type=Path)
    p.add_argument("--hold", type=float, default=.5)
    p.add_argument("--limits", type=Path)
    args = p.parse_args()
    print(json.dumps(inspect(json.loads(args.take.read_text()), args.hold,
                             json.loads(args.limits.read_text()) if args.limits else None),
                     indent=2, allow_nan=False))
