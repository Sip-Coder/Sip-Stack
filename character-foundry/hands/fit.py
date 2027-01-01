"""Small, bounded pose adjustments around an artist-authored grasp."""
import argparse
import json
from pathlib import Path

from poses import ANGLES, LAYOUT, PROPS, chain, cupping, pose_frame
from validate import RULES, add, diff, distance_to, mul, validate


def fit(pose, prop, side="R"):
    """Joint-space coordinate descent, retaining the original phalanx lengths."""
    if pose not in PROPS or prop["shape"] != PROPS[pose]["shape"]:
        raise ValueError("match a grasp to its proxy type")
    sdf = distance_to(prop)
    controls = []
    for name, seed in zip(LAYOUT, ANGLES[pose], strict=True):
        thumb = name == "thumb"
        limits = [[-45, 55] if thumb else [-16, 16],
                  *RULES["flexion_degrees"]["thumb" if thumb else "finger"]]

        def objective(angles):
            bones, _ = chain(name, angles, cupping(pose))
            loss = sum(((a-b)/15)**2 for a, b in zip(angles, seed))
            for link in bones:
                a, b = link["start"], link["end"]
                r0, r1 = link["radii"]
                for j in range(13):
                    t = j/12
                    p = add(a, mul(diff(b, a), t))
                    if side == "L":
                        p = (-p[0], p[1], p[2])
                    gap = sdf(p) - r0 - (r1-r0)*t
                    loss += 3*min(0, gap+.25)**2
            if name in RULES["required_pads"][pose]:
                loss += 10*gap**2
            return loss

        angles = seed[:]
        for step in (4, 2, 1, .5, .25, .125):
            for _ in range(4):
                before = angles[:]
                for i in (3, 2, 1, 0):
                    candidates = [angles]
                    lo, hi = limits[i]
                    for delta in (-step, step):
                        trial = angles[:]
                        trial[i] += delta
                        if lo <= trial[i] <= hi and abs(trial[i]-seed[i]) <= 15:
                            candidates.append(trial)
                    angles = min(candidates, key=objective)
                if angles == before:
                    break
        controls.append(angles)
    frame = pose_frame(pose, side, controls)
    frame["object"] = prop
    result = validate(frame)
    if not result["pass"]:
        raise ValueError("unreachable or unsafe grasp", result)
    return frame


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pose", choices=PROPS)
    parser.add_argument("object", type=Path, help="proxy JSON, in the chosen hand's frame")
    parser.add_argument("--side", choices="LR", default="R")
    args = parser.parse_args()
    print(json.dumps(fit(args.pose, json.loads(args.object.read_text()), args.side), indent=2))
