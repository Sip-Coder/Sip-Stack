"""Small rigid-skinning control experiment. No production rig imports."""
import argparse
import json
from pathlib import Path

import numpy as np


def product(a, b):
    w, v = a[0], a[1:]
    return np.r_[w * b[0] - v @ b[1:], w * b[1:] + b[0] * v + np.cross(v, b[1:])]


def blend(points, rotations, offsets, weights, method):
    """Apply bind-to-pose transforms. Quaternions are scalar first."""
    q = np.asarray(rotations, float)
    w = np.asarray(weights, float)
    t = np.asarray(offsets, float)
    p = np.asarray(points, float)
    if (w.ndim != 1 or q.shape != (w.size, 4) or t.shape != (w.size, 3)
            or p.ndim != 2 or p.shape[1] != 3 or np.any(w < 0) or not np.isclose(w.sum(), 1)
            or not all(np.isfinite(a).all() for a in (q, w, t, p))
            or not np.allclose(np.linalg.norm(q, axis=1), 1)):
        raise ValueError("invalid rigid transforms or weights")

    def rotate(r):
        return p + 2 * np.cross(r[1:], np.cross(r[1:], p) + r[0] * p)

    if method == "linear":
        return sum(weight * (rotate(r) + offset) for r, offset, weight in zip(q, t, w))
    if method != "dual":
        raise ValueError("method must be linear or dual")
    # Negate both parts for antipodal representations of the same transform.
    signed = w * np.where(q @ q[w.argmax()] < 0, -1, 1)
    real = signed @ q
    dual = signed @ np.array([product(np.r_[0, d], r) / 2 for d, r in zip(t, q)])
    length = np.linalg.norm(real)
    real /= length
    dual /= length
    dual -= real * (dual @ real)
    return rotate(real) + 2 * product(dual, real * [1, -1, -1, -1])[1:]


def twist_scale(weight, degrees):
    """Pre-skin radial scale for a two-bone, coaxial linear twist only."""
    w = np.asarray(weight, float)
    if (not np.isfinite(w).all() or (w < 0).any() or (w > 1).any()
            or not np.isfinite(degrees) or abs(degrees) >= 180):
        raise ValueError("expected normalized weights and twist below 180 degrees")
    squared = 1 - 2*w*(1-w)*(1-np.cos(np.deg2rad(degrees)))
    if np.any(squared < 1e-8):
        raise ValueError("near-singular blend")
    return 1 / np.sqrt(squared)


def example(method="dual", turn=80):
    """A pure twist isolates radial collapse from anatomical motion."""
    angle = np.arange(24) * (2 * np.pi / 24)
    levels = np.linspace(0, 1, 9)
    rings = [np.array([.05 * np.sin(angle), np.full_like(angle, h * .16),
                       .05 * np.cos(angle)]).T for h in levels]
    frames = []
    for t in (0, .25, .5, .75, 1, 1, .5, 0):
        a = np.deg2rad(turn * t) / 2
        q = [[1, 0, 0, 0], [np.cos(a), 0, np.sin(a), 0]]
        posed = []
        for ring, h in zip(rings, levels):
            u = h * h * (3 - 2 * h)
            posed.append(blend(ring, q, np.zeros((2, 3)), [1-u, u], method).tolist())
        frames.append(dict(t=t, step=bool(frames and t > frames[-1]["t"]),
                           rings=posed, cover=[[.016]*24 for _ in range(2)], anchors=[[0, 0, 0], [0, .16, 0]]))
    return dict(actor=f"Twist fixture / {method}", units="m", frames=frames,
                limits=dict(anchor_mm=.001, width_mm=95, advance_mm=18, bend_deg=25,
                            replay_mm=.001, speed_m_s=.15))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--method", choices=["linear", "dual"], default="dual")
    args = parser.parse_args()
    args.out.write_text(json.dumps(example(args.method), allow_nan=False))
