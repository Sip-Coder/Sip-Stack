"""Independent read-only screen for a Cloud 08 constant-rate take (metres, seconds)."""
import argparse
import json
import math
from pathlib import Path

from landmarks import require, scalar, vector


def movement(take):
    fps = scalar(take["fps"])
    require(fps > 0 and take["points"], "Missing tracks or rate")
    lengths = {len(track) for track in take["points"].values()}
    require(len(lengths) == 1 and min(lengths) >= 4, "Truncated or unequal tracks")
    require(type(take["loop"]) is bool, "Missing loop intent")
    masks = take.get("contacts", {})
    require(masks.keys() <= take["points"].keys(), "Orphan mask")
    results = {}
    for name, samples in take["points"].items():
        p = list(map(vector, samples))
        mask = masks.get(name)
        if mask is not None:
            require(len(mask) == len(p) and all(type(x) is bool for x in mask), "Bad contact mask")
        derivatives = p
        stats = {}
        for key in ("speed_m_s", "acceleration_m_s2", "jerk_m_s3"):
            derivatives = [tuple((x-y)*fps for x, y in zip(b, a))
                           for a, b in zip(derivatives, derivatives[1:])]
            peak, frame = max((math.hypot(*vec), i) for i, vec in enumerate(derivatives))
            stats[key] = {"peak": peak, "start_frame": frame}
        drift, anchor = None, None
        if mask:
            for point, planted in zip(p, mask):
                if planted:
                    if anchor is None:
                        anchor = point
                    drift = max(drift or 0., 1000*math.dist(point, anchor))
                else:
                    anchor = None
        if drift is not None:
            stats["support_drift_mm"] = drift
        if take["loop"]:
            # Loop samples omit the repeated endpoint. Report the wrap and the neighboring steps.
            stats["wrap_mm"] = 1000*math.dist(p[0], p[-1])
            stats["adjacent_mm"] = [1000*math.dist(a, b) for a, b in ((p[0],p[1]), (p[-2],p[-1]))]
        results[name] = stats
    return {"status": "review", "frames": min(lengths), "fps": fps, "tracks": results}


def receiving(trace):
    frames = trace["samples"]
    require(len(frames) > 3, "Short capture")
    period = frames[-1]["time"]
    fps = (len(frames)-1)/period
    require(all(abs(row["time"]*fps-i) < 1e-6 for i, row in enumerate(frames)), "Uneven sampling")
    return movement(dict(fps=fps, loop=False, points={"case": [r["center"] for r in frames]},
                         contacts={"case": [.389 <= r["time"]/period <= .603 for r in frames]}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("file", type=Path)
    parser.add_argument("--receiving", action="store_true")
    args = parser.parse_args()
    take = json.loads(args.file.read_text())
    print(json.dumps((receiving if args.receiving else movement)(take), allow_nan=False, indent=2))
