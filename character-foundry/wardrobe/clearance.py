"""Triangle interior + time-aware clearance against animated sphere proxies."""
import argparse
import json

import numpy as np


def distance(tri, center):
    """Closest distance to a closed triangle, including faces and edges."""
    a, b, c = (tri[:, i] - center for i in range(3))
    n = np.cross(b-a, c-a)
    nn = (n*n).sum(1)
    if (nn < 1e-20).any():
        raise ValueError("collapsed triangle")
    best = np.full(len(tri), np.inf)
    inside = np.ones(len(tri), dtype=bool)
    for p, q in ((a, b), (b, c), (c, a)):
        edge = q-p
        t = np.clip(-(p*edge).sum(1)/(edge*edge).sum(1), 0, 1)
        near = p + t[:, None]*edge
        best = np.minimum(best, (near*near).sum(1))
        inside &= (np.cross(edge, -p)*n).sum(1) >= 0
    return np.sqrt(np.where(inside, (a*n).sum(1)**2/nn, best))


def inspect(frames, faces, centers, radii, margin=.001, depth=6):
    """Certify linear spans or fail closed when the travel bound is inconclusive."""
    frames, centers, radii = [np.asarray(x, dtype=float) for x in (frames, centers, radii)]
    faces = np.asarray(faces)
    if (frames.ndim != 3 or frames.shape[-1] != 3 or min(frames.shape) < 1 or
            faces.ndim != 2 or faces.shape[1] != 3 or not len(faces)
            or not np.issubdtype(faces.dtype, np.integer)
            or faces.min() < 0 or faces.max() >= frames.shape[1]
            or radii.ndim != 1 or not len(radii) or np.min(radii) <= 0
            or centers.shape != (len(frames), len(radii), 3)
            or not all(np.isfinite(x).all() for x in (frames, centers, radii, margin))
            or margin < 0 or depth < 0):
        raise ValueError("invalid geometry or proxy data")
    result = dict(ok=True, min_sample_m=float("inf"), margin_m=margin, unresolved=0)

    def sample(tri, time, ids, proxy):
        gap = distance(tri, np.zeros(3)) - radii[proxy]
        i = int(gap.argmin())
        if gap[i] < result["min_sample_m"]:
            result.update(min_sample_m=float(gap[i]), time_index=time,
                          face=int(ids[i]), proxy=proxy)
        if gap[i] < margin:
            result["ok"] = False
        return gap

    def span(a, b, da, db, t, dt, ids, proxy, budget):
        # A barycentric point travels at most the largest vertex displacement
        # relative to the sphere. Each time is <= half a span from an endpoint.
        bound = np.linalg.norm(b-a, axis=2).max(1)*.5
        mask = (np.minimum(da, db)-bound < margin) & (np.minimum(da, db) >= margin)
        if not mask.any():
            return
        if not budget:
            result["ok"] = False
            result["unresolved"] += int(mask.sum())
            return
        a, b, ids = a[mask], b[mask], ids[mask]
        mid = (a+b)*.5
        dm = sample(mid, t+dt/2, ids, proxy)
        span(a, mid, da[mask], dm, t, dt/2, ids, proxy, budget-1)
        span(mid, b, dm, db[mask], t+dt/2, dt/2, ids, proxy, budget-1)

    ids = np.arange(len(faces))
    for j in range(len(radii)):
        for i, frame in enumerate(frames):
            tri = frame[faces]-centers[i, j]
            gaps = sample(tri, i, ids, j)
            if i:
                span(prev, tri, prev_gap, gaps, i-1, 1, ids, j, depth)
            prev, prev_gap = tri, gaps
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("cache")
    cli.add_argument("--margin-mm", type=float, default=1)
    args = cli.parse_args()
    with np.load(args.cache, allow_pickle=False) as cache:
        report = inspect(*(cache[k] for k in ("frames", "faces", "centers", "radii")),
                         margin=args.margin_mm/1000)
    print(json.dumps(report, indent=2))
    raise SystemExit(0 if report["ok"] else 1)
