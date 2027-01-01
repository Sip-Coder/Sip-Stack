"""Separate level forward walking from work stops and measure full gait cycles."""
import argparse
import json
import math
from pathlib import Path
from statistics import median

from audit import audit, axes
from body import SIDES, dot, sub, unit


def heading(p):
    x, _, z = sub(p["left_hip"], p["right_hip"])
    return unit((-z, 0., x))


def sagittal_knee(p, side):
    """Signed projected bend. A backwards bend and a normal bend have opposite signs."""
    front = heading(p)
    k = side+"_"
    thigh = sub(p[k+"knee"], p[k+"hip"])
    shin = sub(p[k+"ankle"], p[k+"knee"])
    angles = [math.atan2(dot(v, front), -v[1]) for v in (thigh, shin)]
    return (math.degrees(angles[0]-angles[1])+180) % 360-180


def correlation(a, b):
    def residuals(seq):
        avg = sum(seq)/len(seq)
        return [x-avg for x in seq]
    x, y = residuals(a), residuals(b)
    if min(max(x)-min(x), max(y)-min(y)) < .01:
        return None
    return dot(x, y)/math.sqrt(dot(x, x)*dot(y, y))


def gait(clip):
    if clip["task"] not in ("walk", "carry"):
        raise ValueError("Expected level walk or carry")
    samples = audit(clip)["samples"]
    frames = clip["frames"]
    poses = [f["pose"] for f in frames]
    times = [f["t"] for f in frames]
    dt = times[1]-times[0]
    if dt > 1/24+1e-8 or any(abs(b-a-dt) > 1e-7 for a, b in zip(times, times[1:])):
        raise ValueError("Resample uniformly at 24 Hz or higher")
    floor = clip.get("floor_m", 0.)
    hip = [axes(p)[0] for p in poses]
    support = [{mark.split("_")[0] for mark in s["support"]} for s in samples]
    strikes = {s: [i for i in range(1, len(times)) if s in support[i] and s not in support[i-1]]
               for s in SIDES}
    cycles, excluded, issues = [], [], []
    for side, opposite in (SIDES, SIDES[::-1]):
        k = side+"_"
        for a, b in zip(strikes[side], strikes[side][1:]):
            interval = times[b]-times[a]
            step = [i for i in strikes[opposite] if a < i < b]
            # A complete ordinary stride contains one opposite strike, a
            # stance and a swing. Never average the cane or landing hold in.
            stationary = peak = 0.
            for j in range(a, b):
                dt = times[j+1]-times[j]
                speed = math.dist(hip[j][::2], hip[j+1][::2])/dt
                stationary = stationary+dt if speed < .08 else 0.
                peak = max(stationary, peak)
            if len(step) != 1 or peak >= .12:
                excluded.append({"side": side, "start": times[a], "end": times[b]})
                continue
            ids = range(a, b)
            swing = [j for j in ids if side not in support[j]]
            if len(swing) < 3:
                raise ValueError("Resample to resolve swing")
            first = swing[0]
            mid = [j for j in swing if .25 <= (times[j]-times[first])/(times[b]-times[first]) <= .75]
            ankle = [dot(sub(poses[j][k+"ankle"], poses[j][k+"hip"]), heading(poses[j])) for j in ids]
            wrist = [dot(sub(poses[j][k+"wrist"], poses[j][k+"shoulder"]), heading(poses[j])) for j in ids]
            bend = [sagittal_knee(poses[j], side) for j in ids]
            # Check world progress during swing only. The foot may rotate
            # backwards around a loaded heel without the shoe sliding.
            regress = max(0., max(dot(sub(poses[j][k+"ankle"], poses[j+1][k+"ankle"]),
                                        heading(poses[j])) for j in swing))
            double = sum(times[j+1]-times[j] for j in ids if len(support[j]) == 2)
            clearance = min(poses[j][k+m][1]-floor for j in mid for m in ("heel", "toe"))
            travel = dot(sub(hip[b], hip[a]), heading(poses[a]))
            record = dict(side=side, start=times[a], end=times[b], cadence=120/interval,
                          forward_m=travel, stance_fraction=(times[first]-times[a])/interval,
                          double_support_fraction=double/interval,
                          swing_clearance_mm=1000*clearance, ankle_reverse_mm=1000*regress,
                          knee_min_deg=min(bend), knee_max_deg=max(bend),
                          arm_leg_correlation=correlation(wrist, ankle))
            cycles.append(record)
            if min(bend) < -5 or regress > .015 or clearance <= 0 or travel <= 0:
                issues.append(record)
    keys = ("cadence", "forward_m", "stance_fraction", "double_support_fraction",
            "swing_clearance_mm", "ankle_reverse_mm", "knee_min_deg", "arm_leg_correlation")
    summary = {}
    for side in SIDES:
        rows = [row for row in cycles if row["side"] == side]
        summary[side] = {}
        for key in keys:
            values = [row[key] for row in rows if row[key] is not None]
            summary[side][key] = median(values) if values else None
    return dict(medians=summary, cycles=cycles, transitions=excluded, review=issues)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    args = parser.parse_args()
    print(json.dumps(gait(json.loads(args.clip.read_text())), allow_nan=False, indent=2))
