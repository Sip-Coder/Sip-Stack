"""Offline biomechanical screens. All thresholds are review settings."""
import argparse
import json
import math
from collections import Counter
from dataclasses import dataclass, fields
from pathlib import Path

from body import SIDES, SEGMENTS, add, dot, midpoint, mul, sub, unit, validate, vector


@dataclass(frozen=True)
class Limits:
    floor_mm: float = 4
    slide_mm: float = 12
    stretch_pct: float = 2
    loaded_knee_deg: float = 52
    knee_rate_deg_s: float = 550
    elbow_deg: float = 155
    knee_deg: float = 155
    hip_deg: float = 135
    ankle_deg: float = 55
    arm_flare_deg: float = 22
    shoulder_range_deg: float = 1
    support_radius_mm: float = 40
    balance_mm: float = 35

    def __post_init__(self):
        for f in fields(self):
            x = getattr(self, f.name)
            if type(x) not in (float, int) or not math.isfinite(x) or x < 0:
                raise ValueError(f"Invalid threshold {f.name}")


def angle(a, b):
    # atan2 stays well conditioned at straight knees and deep flexion.
    x, y, z = u = unit(a)
    i, j, k = v = unit(b)
    sine = math.hypot(y*k-z*j, z*i-x*k, x*j-y*i)
    return math.degrees(math.atan2(sine, dot(u, v)))


def axes(p):
    hip, top = (midpoint(p["left_"+k], p["right_"+k]) for k in ("hip", "shoulder"))
    up = unit(sub(top, hip))
    lateral = unit(sub(p["left_shoulder"], p["right_shoulder"]))
    return hip, top, up, lateral


def angles(p, side):
    _, _, up, lateral = axes(p)
    k = side + "_"
    arm, fore, thigh, shin, foot = (
        sub(p[k+b], p[k+a]) for a, b in (("shoulder", "elbow"), ("elbow", "wrist"),
                                         ("hip", "knee"), ("knee", "ankle"), ("heel", "toe")))
    outward = lateral if side == "left" else mul(lateral, -1)
    return {"knee": angle(thigh, shin), "elbow": angle(arm, fore),
            "hip": angle(mul(up, -1), thigh),
            "ankle": 90-angle(mul(shin, -1), foot),
            "arm_flare": 90-angle(outward, arm),
            "arm_elevation": angle(mul(up, -1), arm)}


def centre(p, load=None):
    """Coarse lumped mass model. Load mass is a fraction of total body mass."""
    hip, top, _, _ = axes(p)
    # 60% axial lump, 20% per side. No production mesh or skin weights needed.
    result = mul(add(hip, mul(sub(top, hip), .62)), .60)
    for side in SIDES:
        k = side + "_"
        for a, b, mass in (("hip", "knee", .10), ("knee", "ankle", .05),
                           ("heel", "toe", .01), ("shoulder", "elbow", .025),
                           ("elbow", "wrist", .015)):
            result = add(result, mul(midpoint(p[k+a], p[k+b]), mass))
    if load is not None:
        m = load["mass_ratio"]
        if type(m) not in (float, int) or not math.isfinite(m) or m < 0:
            raise ValueError("Invalid load mass ratio")
        result = mul(add(result, mul(vector(load["point"]), m)), 1/(1+m))
    return result


def support_distance(com, points):
    """Horizontal distance in metres to the convex hull, before shoe padding."""
    points = sorted(set((x, z) for x, _, z in points))
    target = (com[0], com[2])
    if not points:
        return None
    if len(points) == 1:
        return math.dist(points[0], target)

    def cross(a, b, c):
        return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])

    def half(seq):
        hull = []
        for point in seq:
            while len(hull) >= 2 and cross(hull[-2], hull[-1], point) <= 0:
                hull.pop()
            hull.append(point)
        return hull[:-1]

    hull = half(points) + half(reversed(points))
    edges = list(zip(hull, hull[1:] + hull[:1]))
    if len(hull) > 2 and all(cross(a, b, target) >= 0 for a, b in edges):
        return 0.
    nearest = math.inf
    for a, b in edges:
        v = sub(b, a)
        f = min(1., max(0., dot(sub(target, a), v)/dot(v, v)))
        nearest = min(nearest, math.dist(target, add(a, mul(v, f))))
    return nearest


def contacts(frame, pose, floor, tolerance):
    keys = {side+"_"+k for side in SIDES for k in ("toe", "heel")}
    if "contacts" in frame:
        raw = frame["contacts"]
        if not isinstance(raw, list) or set(raw)-keys or len(raw) != len(set(raw)):
            raise ValueError("Expected distinct heel and toe keys")
        return set(raw)
    return {k for k in keys if pose[k][1] - floor <= tolerance}


def audit(clip, limits=Limits()):
    """Summarize extrema and retain the worst timestamp per issue and landmark."""
    frames = clip["frames"]
    task = clip["task"]
    floor = clip.get("floor_m", 0)
    if clip.get("schema") != "sip-body/1" or task not in ("walk", "carry", "work", "stand"):
        raise ValueError("Expected sip-body/1 and a supported task")
    if type(floor) not in (float, int) or not math.isfinite(floor) or len(frames) < 2:
        raise ValueError("Need a finite floor and at least two frames")
    reference = validate(clip.get("reference", frames[0]["pose"]))
    baseline = {(a, b): math.dist(reference[a], reference[b]) for a, b in SEGMENTS}
    walking = task in ("walk", "carry")
    previous, last, anchors, peaks, flags, ranges = {}, None, {}, {}, {}, {}
    touchdowns, steps = [], Counter()
    support_frames = Counter()
    samples = []
    first_hip = None
    excursion = 0.

    def record(metric, value, limit=None, key="body"):
        peaks[metric] = max(peaks.get(metric, value), value)
        if limit is not None and value > limit:
            tag = metric + "/" + key
            if tag not in flags or value > flags[tag]["value"]:
                flags[tag] = dict(t=t, value=value, limit=limit)

    def span(metric, value):
        r = ranges.setdefault(metric, [value, value])
        r[:] = min(value, r[0]), max(value, r[1])

    for frame in frames:
        t = frame["t"]
        if type(t) not in (float, int) or not math.isfinite(t) or (last is not None and t <= last):
            raise ValueError("Frames require strictly increasing finite seconds")
        p = validate(frame["pose"])
        active = contacts(frame, p, floor, limits.floor_mm/1000)
        com = centre(p, frame.get("load"))
        outside = support_distance(com, (p[k] for k in active))
        grounded = {k.split("_")[0] for k in active}
        support_frames[len(grounded)] += 1
        record("unsupported", int(not active), 0)
        if outside is not None:
            margin = max(0, outside*1000-limits.support_radius_mm)
            record("com_outside_mm", margin, limits.balance_mm if task == "stand" else None)
        for (a, b), base in baseline.items():
            record("length_change_pct", abs(math.dist(p[a], p[b])/base-1)*100,
                   limits.stretch_pct, b)
        for side in SIDES:
            for marker in ("heel", "toe"):
                key = side+"_"+marker
                height = (p[key][1]-floor)*1000
                record("penetration_mm", max(0., -height), limits.floor_mm, key)
                if key not in active:
                    anchors.pop(key, None)
                    continue
                xz = p[key][::2]
                start = anchors.setdefault(key, xz)
                record("slide_mm", math.dist(xz, start)*1000, limits.slide_mm, key)
                record("plant_height_mm", abs(height), limits.floor_mm, key)
            a = angles(p, side)
            for joint, degrees in a.items():
                span(side+"_"+joint+"_deg", degrees)
            for joint in ("hip", "elbow", "ankle", "knee"):
                record(joint+"_deg", abs(a[joint]), getattr(limits, joint+"_deg"), side)
            if task in ("walk", "stand") and a["arm_elevation"] < 65:
                record("flare_deg", a["arm_flare"], limits.arm_flare_deg, side)
            if last is not None:
                old = previous[side]
                rate = abs(a["knee"]-old["knee"])/(t-last)
                record("knee_rate_deg_s", rate, limits.knee_rate_deg_s, side)
                if side in grounded and not old["grounded"]:
                    steps[side] += 1
                    touchdowns.append((t, side))
            if walking and side in grounded:
                record("loaded_knee_deg", a["knee"], limits.loaded_knee_deg, side)
            previous[side] = dict(knee=a["knee"], grounded=side in grounded)
        hip, _, _, lateral = axes(p)
        if first_hip is None:
            first_hip = hip
        excursion = max(excursion, math.dist(first_hip[::2], hip[::2]))
        hips = sub(p["left_hip"], p["right_hip"])
        # Relative horizontal shoulder turn, independent of world heading.
        turn = math.degrees(math.atan2(lateral[2], lateral[0])-math.atan2(hips[2], hips[0]))
        if last is not None:
            turn = previous_turn + (turn-previous_turn+180) % 360-180
        previous_turn = turn
        span("counter_turn_deg", turn)
        span("pelvis_y_m", hip[1])
        samples.append(dict(t=t, com=com, support=sorted(active)))
        last = t
    lo, hi = ranges["counter_turn_deg"]
    if walking and len(touchdowns) >= 4 and hi-lo < limits.shoulder_range_deg:
        flags["rigid_shoulders"] = dict(value=hi-lo, minimum=limits.shoulder_range_deg)
    if walking and excursion > 1.5 and any(steps[s] == 0 for s in SIDES):
        flags["missing_transfer"] = dict(travel_m=excursion)
    cadence = None
    if len(touchdowns) > 1 and touchdowns[-1][0] > touchdowns[0][0]:
        cadence = 60*(len(touchdowns)-1)/(touchdowns[-1][0]-touchdowns[0][0])
    return dict(frames=len(frames), duration_s=last-frames[0]["t"], peaks=peaks,
                ranges=ranges, findings=flags, support_frames=dict(support_frames),
                strikes=dict(steps), cadence_including_stops=cadence, samples=samples)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("--limits", type=Path)
    parser.add_argument("--samples", action="store_true")
    parser.add_argument("--strict", action="store_true", help="Exit 1 for any finding")
    args = parser.parse_args()
    limits = Limits(**json.loads(args.limits.read_text())) if args.limits else Limits()
    report = audit(json.loads(args.clip.read_text()), limits)
    if not args.samples:
        report.pop("samples")
    print(json.dumps(report, indent=2, allow_nan=False))
    raise SystemExit(int(args.strict and bool(report["findings"])))
