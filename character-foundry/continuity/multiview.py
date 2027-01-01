"""Triangulate matching landmarks from the orthographic benchmark cameras."""
import argparse
import json
from pathlib import Path

import numpy as np


def projection(camera, size):
    """Three.js column-major matrices to pixels, measured from upper left edge."""
    world, clip = [np.asarray(camera[k], float).reshape(4, 4, order="F")
                   for k in ("world", "projection")]
    if not np.isfinite(world).all() or not np.isfinite(clip).all() or size <= 0:
        raise ValueError("invalid calibration")
    transform = clip @ np.linalg.inv(world)
    if not np.allclose(transform[3], [0, 0, 0, 1]):
        raise ValueError("requires orthographic projection")
    uv = transform[:2] * np.array([[1], [-1]])
    uv[:, 3] += 1
    return uv * (size / 2)


def triangulate(cameras, pixels, size, tolerance=1.5):
    """Reject nearly collinear rays and inconsistent or out-of-frame matches."""
    if len(pixels) < 2 or not np.isfinite(tolerance) or tolerance < 0:
        raise ValueError("need two views and a nonnegative pixel tolerance")
    rows, observations = [], []
    for view, pair in pixels.items():
        uv = np.asarray(pair, float)
        if uv.shape != (2,) or not np.isfinite(uv).all() or (uv < 0).any() or (uv >= size).any():
            raise ValueError(f"invalid pixel in {view}")
        matrix = projection(cameras[view], size)
        rows.extend(matrix[:, :3])
        observations.extend(uv - matrix[:, 3])
    a = np.asarray(rows)
    xyz, _, rank, s = np.linalg.lstsq(a, observations, rcond=None)
    if rank != 3 or s[-1] / s[0] < 0.05:
        raise ValueError("need a wider baseline, try adding profile")
    residual = (a @ xyz - observations).reshape(-1, 2)
    error = float(np.linalg.norm(residual, axis=1).max())
    if error > tolerance:
        raise ValueError(f"reprojection error {error:.3f} px exceeds tolerance")
    return dict(xyz=xyz.tolist(), max_error_px=error)


def reconstruct(data, pose, matches, size, tolerance=1.5):
    cameras = {k.removeprefix(pose + "-"): v for k, v in data["cameras"].items()
               if k.startswith(pose + "-")}
    if not matches:
        raise ValueError("supply labelled matches")
    return {name: triangulate(cameras, coords, size, tolerance)
            for name, coords in matches.items()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("pose", choices=("start", "peak"))
    parser.add_argument("matches", type=Path)
    parser.add_argument("--tolerance", type=float, default=1.5)
    args = parser.parse_args()
    data = json.loads((args.folder / "motion.json").read_text())
    from PIL import Image
    with Image.open(args.folder / (args.pose + "-front.png")) as image:
        if image.width != image.height:
            parser.error("expected square capture")
        result = reconstruct(data, args.pose, json.loads(args.matches.read_text()),
                             image.width, args.tolerance)
    print(json.dumps(result, indent=2, allow_nan=False))
