"""Summarize measured crossings along neck columns in a local capture."""
import argparse
import json
import math
from pathlib import Path


def report(data):
    jaw, shirt, angle, steps = [], [], [], []
    exposed, blocked, visible = [], [], []
    views = {"front", "rear", "profile", "elevated", "underside"}
    frames = data["frames"]
    columns = len(frames[0]["contact"])
    if columns < 6:
        raise ValueError("need at least six neck columns")
    last = [None]*columns
    misses = {"jaw": [], "shirt": []}
    previous = -1
    for f in frames:
        t = f["t"]
        if not math.isfinite(t) or t <= previous or len(f["contact"]) != columns:
            raise ValueError("expected ordered captures with constant topology")
        previous = t
        for k, pair in enumerate(f["contact"]):
            rim = pair["rim"]
            if set(rim) != views or any(not math.isfinite(v) or v < 0 for v in rim.values()):
                raise ValueError("missing or invalid sight line")
            for name, depth in rim.items():
                if depth == 0:
                    exposed.append(dict(t=t, column=k, view=name))
                else:
                    blocked.append((depth, t, k))
            for key, readings in (("jaw", jaw), ("shirt", shirt)):
                hit = pair[key]
                if hit is None:
                    misses[key].append((t, k))
                    if key == "jaw":
                        last[k] = None
                    continue
                if not math.isfinite(hit["mm"]) or hit["mm"] < 0:
                    raise ValueError("invalid crossing length")
                readings.append((hit["mm"], t, k))
                if key == "jaw":
                    a = hit["angle"]
                    if not 0 <= a <= 180:
                        raise ValueError("invalid angle")
                    angle.append((a, t, k))
                    if set(hit["views"]) - views:
                        raise ValueError("unknown sight line")
                    if hit["views"]:
                        visible.append((a, t, k, hit["views"]))
                    if last[k] is not None:
                        steps.append((abs(a-last[k]), t, k))
                    last[k] = a

    def worst(samples, extreme):
        if not samples:
            return None
        value, t, column, *extra = extreme(samples)
        record = dict(value=value, t=t, column=column)
        if extra:
            record["views"] = extra[0]
        return record

    result = dict(samples=len(frames), columns=columns, expected=len(frames)*columns,
                  jaw_mm=worst(jaw, min), shirt_mm=worst(shirt, min),
                  angle_deg=worst(angle, max), angle_step_deg=worst(steps, max),
                  visible_angle_deg=worst(visible, max), visible_samples=len(visible),
                  blocked_mm=worst(blocked, min), rim_open_rays=len(exposed))
    if exposed:
        result["first_open_ray"] = exposed[0]
    for key, rows in misses.items():
        result[key+"_missing"] = len(rows)
        if rows:
            result[key+"_first_missing"] = dict(t=rows[0][0], column=rows[0][1])
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("capture", type=Path)
    parser.add_argument("--max-angle", type=float)
    args = parser.parse_args()
    if args.max_angle is not None and not 0 <= args.max_angle <= 180:
        parser.error("expected an angle from 0 to 180")
    metrics = report(json.loads((args.capture / "motion.json").read_text()))
    print(json.dumps(metrics, indent=2, allow_nan=False))
    failed = bool(metrics["jaw_missing"] or metrics["rim_open_rays"])
    if args.max_angle is not None and metrics["angle_deg"]:
        failed |= metrics["angle_deg"]["value"] > args.max_angle
    raise SystemExit(int(failed))
