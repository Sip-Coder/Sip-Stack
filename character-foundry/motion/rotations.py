"""Inspect local quaternion tracks from Three.js, allowing equivalent signs."""
import argparse
import json
import math
from pathlib import Path


def rotation_vector(a, b):
    """Shortest parent-space rotation from a to b, in degrees."""
    x, y, z, w = a
    i, j, k, r = b
    # b * conjugate(a)
    axis = (w*i-r*x-j*z+k*y, w*j-r*y-k*x+i*z, w*k-r*z-i*y+j*x)
    dot = sum(u*v for u, v in zip(a, b))
    length = math.hypot(*axis)
    if length < 1e-12:
        return (0., 0., 0.)
    angle = 2*math.degrees(math.atan2(length, abs(dot)))
    return tuple(v*math.copysign(angle, dot)/length for v in axis)


def audit(clip, loop=False, seam=.1, speed=15.):
    if not all(math.isfinite(v) and v >= 0 for v in (seam, speed)):
        raise ValueError("Invalid seam limits")
    result, flags = {}, []
    for track in clip["tracks"]:
        if track["type"] != "quaternion":
            continue
        name, times, values = track["name"], track["times"], track["values"]
        if (name in result or len(times) < 3 or len(values) != 4*len(times)
                or not all(map(math.isfinite, times))
                or any(b <= a for a, b in zip(times, times[1:]))):
            raise ValueError(f"Invalid clock or channel {name}")
        keys = [values[i:i+4] for i in range(0, len(values), 4)]
        if not all(math.isclose(math.hypot(*q), 1., abs_tol=.00001) for q in keys):
            raise ValueError(f"Invalid quaternion on {name}")
        steps = [rotation_vector(a, b) for a, b in zip(keys, keys[1:])]
        rates = [tuple(v/(b-a) for v in step) for step, a, b in zip(steps, times, times[1:])]
        peak, frame = max((math.hypot(*v), i+1) for i, v in enumerate(rates))
        metrics = result[name] = dict(peak_dps=peak, peak_frame=frame,
                                      max_step_deg=max(math.hypot(*v) for v in steps))
        if loop:
            angle = math.hypot(*rotation_vector(keys[0], keys[-1]))
            velocity = math.dist(rates[-1], rates[0])
            metrics.update(seam_deg=angle, velocity_gap_dps=velocity)
            if angle > seam or velocity > speed:
                flags.append(name)
    if not result:
        raise ValueError("No quaternion tracks")
    return dict(tracks=result, flagged=flags)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("clip", type=Path)
    p.add_argument("--loop", action="store_true", help="Treat last key as repeated first pose")
    p.add_argument("--strict", action="store_true")
    p.add_argument("--seam", type=float, default=.1, help="Degrees")
    p.add_argument("--velocity", type=float, default=15., help="Degrees per second")
    args = p.parse_args()
    report = audit(json.loads(args.clip.read_text()), args.loop, args.seam, args.velocity)
    print(json.dumps(report, indent=2, allow_nan=False))
    if args.strict and report["flagged"]:
        raise SystemExit(1)
