"""Sparse orthographic fit from measured side views with an independent frontal holdout."""
import argparse
import json
from pathlib import Path

import numpy as np

from landmarks import SUBJECTS

REGIONS = {
    "canthi": [33, 133, 362, 263], "nose": [1, 2, 4, 6, 98, 327],
    "mouth": [61, 291, 13, 14, 0, 17], "contour": [152, 172, 397, 234, 454],
}


def camera(view):
    world = np.array(view["world"], dtype=float).reshape(4, 4, order="F")
    projection = np.array(view["projection"], dtype=float).reshape(4, 4, order="F")
    p = projection @ np.linalg.inv(world)
    if not np.isfinite(p).all() or not np.allclose(p[3], [0, 0, 0, 1]):
        raise ValueError("Require calibrated orthographic camera")
    return p[:2]


def solve(views, points):
    matrix = np.vstack([view[:, :3] for view in views])
    target = np.vstack([uv.T-view[:, 3:4] for view, uv in zip(views, points, strict=True)])
    if not np.isfinite(target).all() or np.linalg.cond(matrix) > 50:
        raise ValueError("Invalid observations or insufficient angular separation")
    return np.linalg.lstsq(matrix, target, rcond=None)[0].T


def fit(folder):
    info = json.loads((folder/"capture.json").read_text())
    cameras, observations = [], []
    for angle in (-35, 35, 0):
        key = f"yaw_{angle}"
        data = json.loads((folder/(key+".json")).read_text())
        if data["status"] != "detected" or data["image_size"] != [640, 640]:
            raise ValueError(f"Review missing view or altered crop {folder}/{key}")
        xy = np.array(data["xyz"])[:, :2]
        if xy.shape != (478, 2) or not np.isfinite(xy).all():
            raise ValueError("Invalid observations")
        cameras.append(camera(info["cameras"][key]))
        observations.append(xy*[2, -2]+[-1, 1])
    predicted = solve(cameras[:2], observations[:2])
    held = observations[-1]
    residual = predicted@cameras[-1][:, :3].T + cameras[-1][:, 3] - held
    span = np.linalg.norm(held[468]-held[473])
    if span < .1:
        raise ValueError("Iris separation too small")
    error = 100*np.linalg.norm(residual, axis=1)/span
    # Retain camera-space evidence outside the repo. Never auto-fit the face.
    return {"id": info["index"], "name": info["name"], "fit_angles": [-35, 35], "holdout": 0,
            "error_unit": "percent of frontal iris separation",
            "regions": {key: {"median": float(np.median(error[ids])),
                               "worst": float(np.max(error[ids]))} for key, ids in REGIONS.items()},
            "world_xyz": predicted.tolist(), "errors": error.tolist()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    args = parser.parse_args()
    for subject in SUBJECTS:
        result = fit(args.root/subject)
        (args.root/subject/"fit.json").write_text(json.dumps(result, allow_nan=False)+"\n")
        print(subject, {k: round(v["worst"], 2) for k, v in result["regions"].items()})
