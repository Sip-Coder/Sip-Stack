"""Compare projected and velocity-adjusted body centres on a level floor."""
import argparse
from bisect import bisect_left
import json
import math
from pathlib import Path
from statistics import median

from audit import audit, support_distance
from body import add, dot, midpoint, mul, sub
from gait import heading


def velocity(times, points, t, window=.1):
    """World metres per second over a fixed duration, shortened at endpoints."""
    def at(u):
        i = max(1, bisect_left(times, u))
        fraction = (u-times[i-1])/(times[i]-times[i-1])
        return add(points[i-1], mul(sub(points[i], points[i-1]), fraction))

    a, b = max(times[0], t-window/2), min(times[-1], t+window/2)
    return mul(sub(at(b), at(a)), 1/(b-a))


def projected_margin(point, contacts, axis, radius):
    """Signed distance to nearest limit on one horizontal axis, positive inside."""
    distances = [dot(sub(q, point), axis) for q in contacts]
    return radius+min(max(distances), -min(distances))


def balance(clip, case_ratio=None, radius=.04):
    if not math.isfinite(radius) or radius < 0:
        raise ValueError("Expected a nonnegative support radius in metres")
    frames = clip["frames"]
    if case_ratio is not None:
        if (clip.get("name") != "Porter" or clip["task"] != "carry"
                or any("load" in f for f in frames)):
            raise ValueError("Use the case scenario only on an unloaded Porter capture")
        frames = [dict(f, load=dict(mass_ratio=case_ratio, point=midpoint(
            f["pose"]["left_wrist"], f["pose"]["right_wrist"]))) for f in frames]
    samples = audit(dict(clip, frames=frames))["samples"]
    times = [f["t"] for f in frames]
    if max(b-a for a, b in zip(times, times[1:])) > .05+1e-8:
        raise ValueError("Capture at least 20 Hz for the velocity window")
    centres = [s["com"] for s in samples]
    height = median(c[1] for c in centres)-clip.get("floor_m", 0.)
    if height <= 0:
        raise ValueError("Expected centre above floor")
    tau = math.sqrt(height/9.80665)
    rows = []
    for f, s, c, t in zip(frames, samples, centres, times):
        v = velocity(times, centres, t)
        xcom = add(c, mul((v[0], 0., v[2]), tau))
        p = f["pose"]
        contacts = [p[k] for k in s["support"]]
        row = dict(t=t, com=c, xcom=xcom, speed_m_s=math.hypot(v[0], v[2]),
                   support=s["support"])
        if contacts:
            forward = heading(p)
            lateral = (forward[2], 0., -forward[0])
            for key, point in (("static", c), ("dynamic", xcom)):
                row[key] = dict(
                    outside_mm=1000*max(0., support_distance(point, contacts)-radius),
                    fore_aft_mm=1000*projected_margin(point, contacts, forward, radius),
                    lateral_mm=1000*projected_margin(point, contacts, lateral, radius))
        rows.append(row)
    supported = [r for r in rows if r["support"]]
    result = dict(pendulum_height_m=height, time_constant_s=tau, support_radius_m=radius,
                  case_ratio_at_wrist_midpoint=case_ratio, unsupported=len(rows)-len(supported))
    if supported:
        for key in ("static", "dynamic"):
            peak = max(supported, key=lambda r: r[key]["outside_mm"])
            spans = [(b["t"]-a["t"], (a[key]["outside_mm"]+b[key]["outside_mm"])/2)
                     for a, b in zip(rows, rows[1:]) if key in a and key in b]
            duration = sum(dt for dt, _ in spans)
            result[key] = dict(peak_outside_mm=peak[key]["outside_mm"], t=peak["t"],
                               mean_outside_mm=sum(dt*x for dt, x in spans)/duration if duration else None,
                               median_outside_mm=median(r[key]["outside_mm"] for r in supported))
    return dict(summary=result, samples=rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("--case-ratio", type=float)
    parser.add_argument("--radius", type=float, default=.04)
    parser.add_argument("--samples", action="store_true")
    args = parser.parse_args()
    result = balance(json.loads(args.clip.read_text()), args.case_ratio, args.radius)
    print(json.dumps(result if args.samples else result["summary"], indent=2, allow_nan=False))
