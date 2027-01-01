"""Find contact-compatible cuts within an aligned, forward (+Z) locomotion take."""
import argparse
import json
import math
from pathlib import Path

from analyze import analyze, delta

HORIZONS = (.2, .4, .6)


def search(take, frame, desired=None, root="Portrait"):
    count = analyze(take)["frames"]
    fps = take["fps"]
    points = take["points"]
    masks = take.get("contacts", {})
    if not masks or root not in points or root in masks:
        raise ValueError("Specify a non-contact reference joint and contact masks")
    steps = [round(t*fps) for t in HORIZONS]
    if steps[0] < 1 or not 1 <= frame < count-steps[-1]:
        raise ValueError("Query needs a preceding sample and a complete trajectory")
    ref = points[root]

    def trajectory(i):
        return [delta(ref[i+j], ref[i])[::2] for j in steps]

    goal = trajectory(frame) if desired is None else desired
    if len(goal) != len(steps) or any(len(v) != 2 or not all(map(math.isfinite, v)) for v in goal):
        raise ValueError("Provide XZ displacements in metres at .2, .4 and .6 seconds")

    def signature(i):
        # A landing must not match the last frame of a hold.
        return [track[i-1:i+2] for track in masks.values()]

    def features(i):
        pose = [delta(p[i], ref[i]) for name, p in points.items() if name != root]
        velocity = [delta(p[i], p[i-1], fps) for p in points.values()]
        return pose, velocity

    def rms(a, b):
        return math.sqrt(sum(math.dist(x, y)**2 for x, y in zip(a, b))/len(a))

    query = signature(frame)
    pose, velocity = features(frame)
    results = []
    for i in range(1, count-steps[-1]):
        if abs(i-frame) <= steps[-1] or signature(i) != query:
            continue
        candidate, speed = features(i)
        dp, dv = rms(candidate, pose), rms(speed, velocity)
        path = rms(trajectory(i), goal)
        # Normalize by explicit artistic tolerances, keeping raw units for review.
        cost = (dp/.05)**2 + (dv/.3)**2 + (path/.10)**2
        results.append(dict(frame=i, seconds=i/fps, score=cost, pose_m=dp,
                            velocity_mps=dv, trajectory_m=path))
    return sorted(results, key=lambda item: item["score"])


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("take", type=Path)
    p.add_argument("frame", type=int)
    p.add_argument("--root", default="Portrait")
    p.add_argument("--goal", nargs=6, type=float, help="XZ pairs at 200, 400, 600 ms")
    args = p.parse_args()
    goal = args.goal and list(zip(args.goal[::2], args.goal[1::2]))
    print(json.dumps(search(json.loads(args.take.read_text()), args.frame, goal, args.root)[:5],
                     indent=2, allow_nan=False))
