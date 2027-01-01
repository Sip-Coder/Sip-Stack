"""Screen uniformly sampled 3D landmark tracks for motion review."""
import argparse
import json
import math
from pathlib import Path

DEFAULTS = dict(acceleration=30., jerk=800., slide=.015, freeze=.002,
                repeat=.025, seam=.005, velocity=.15)


def delta(a, b, scale=1):
    return tuple((x-y)*scale for x, y in zip(a, b))


def derivative(track, fps):
    return [delta(b, a, fps) for a, b in zip(track, track[1:])]


def periodic(track, fps):
    """Find a sustained three-cycle near-copy, excluding static channels."""
    for lag in range(max(3, math.ceil(.25*fps)), min(len(track)//3, int(3*fps))+1):
        block = track[-3*lag:]
        power = sum(math.dist(p, block[0])**2 for p in block)
        if power < .0001*len(block):
            continue
        residual = sum(math.dist(a, b)**2 for a, b in zip(block, block[lag:]))
        yield math.sqrt(1.5*residual/power), lag


def analyze(clip, limits=None):
    fps, points = clip["fps"], clip["points"]
    if not points or not math.isfinite(fps) or fps <= 0:
        raise ValueError("Expected tracks at positive fps")
    n = len(next(iter(points.values())))
    for key, track in points.items():
        if len(track) != n or n < 4 or any(
                len(p) != 3 or not all(map(math.isfinite, p)) for p in track):
            raise ValueError(f"Invalid positions or sample count for {key}")
    parents = clip.get("parents", {})
    contacts = clip.get("contacts", {})
    if not (set(parents) | set(parents.values()) | set(contacts)) <= points.keys():
        raise ValueError("Unknown track")
    thresholds = DEFAULTS | (limits or {})
    if thresholds.keys() != DEFAULTS.keys() or not all(
            math.isfinite(v) and v >= 0 for v in thresholds.values()):
        raise ValueError("Invalid thresholds")
    events, metrics = [], {}

    def check(kind, frame, value, low=False):
        measures[kind] = value
        if (value <= thresholds[kind] if low else value > thresholds[kind]):
            events.append(dict(joint=key, kind=kind, frame=frame,
                               seconds=frame/fps, value=value))

    for key, track in points.items():
        measures = metrics[key] = {}
        velocity = derivative(track, fps)
        acceleration = derivative(velocity, fps)
        for name, series in (("acceleration", acceleration),
                             ("jerk", derivative(acceleration, fps))):
            peak, frame = max((math.hypot(*v), i) for i, v in enumerate(series, 1))
            check(name, frame, peak)
        if clip.get("loop"):
            check("seam", n-1, math.dist(track[0], track[-1]))
            # Second-order one-sided slopes at the duplicated endpoint.
            start = delta(velocity[0], velocity[1], .5)
            end = delta(velocity[-1], velocity[-2], .5)
            check("velocity", n-1, math.hypot(*[
                a+b-c-d for a, b, c, d in zip(velocity[0], start, velocity[-1], end)]))
        if key in contacts:
            mask = contacts[key]
            if len(mask) != n or any(type(v) is not bool for v in mask):
                raise ValueError(f"Invalid contact mask for {key}")
            anchor = None
            worst = (0., 0)
            for i, (p, planted) in enumerate(zip(track, mask)):
                if not planted:
                    anchor = None
                    continue
                xz = p[0], p[2]
                if anchor is None:
                    anchor = xz
                worst = max(worst, (math.dist(anchor, xz), i))
            measures["contact_frames"] = sum(mask)
            if any(mask):
                check("slide", worst[1], worst[0])
        relative = track
        if key in parents:
            relative = [delta(p, q) for p, q in zip(track, points[parents[key]])]
        excursion = max(math.dist(relative[0], p) for p in relative)
        check("freeze", 0, excursion, low=True)
        score, lag = min(periodic(relative, fps), default=(None, None))
        if lag:
            measures["period_frames"] = lag
            check("repeat", n-3*lag, score, low=True)
    return dict(frames=n, fps=fps, limits=thresholds, metrics=metrics, events=events)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("--limits", type=Path, help="JSON threshold overrides")
    parser.add_argument("--strict", action="store_true", help="Exit 1 on any review flag")
    args = parser.parse_args()
    report = analyze(json.loads(args.clip.read_text()),
                     json.loads(args.limits.read_text()) if args.limits else None)
    print(json.dumps(report, indent=2, allow_nan=False))
    if args.strict and report["events"]:
        raise SystemExit(1)
