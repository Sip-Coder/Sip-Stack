"""Observe the existing cast. These measurements do not edit or drive a rig."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

from landmarks import SUBJECTS, detect, detector, proportions


def runs(values):
    # Connected threshold crossings. Boundary events may be truncated.
    mask = np.asarray(values, dtype=bool)
    edges = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return [int(stop-start) for start, stop in edges.reshape(-1, 2)]


def summarize(poses):
    valid = [p for p in poses if "scores" in p]
    summary = {"images": sum("image" in p for p in poses), "detections": len(valid)}
    if len(valid) < 2:
        return dict(summary, status="insufficient observations")
    for name in ("jawOpen", "mouthClose", "cheekPuff", "eyeBlinkLeft", "eyeBlinkRight"):
        scores = [p["scores"][name] for p in valid]
        summary[name] = [min(scores), max(scores)]
    for key in ("cheek_width", "jaw_width", "lip_gap", "mouth_width"):
        series = np.array([p["projected"][key] for p in valid])
        summary[key] = np.percentile(series, [5, 50, 95]).tolist()
    if "lidMm" in poses[0]:
        if not all("lidMm" in p and "lipMm" in p and "mouthMm" in p for p in poses):
            raise ValueError("Missing native observations")
        lids = np.array([p["lidMm"] for p in poses])
        if not np.isfinite(lids).all():
            raise ValueError("Invalid eyelid distance")
        summary["native_closure_frames_60hz"] = runs(lids.max(axis=1) < .5)
        summary["native_lid_range_mm"] = [float(lids.min()), float(lids.max())]
        for name in ("lipMm", "mouthMm"):
            values = np.array([p[name] for p in poses])
            summary[name] = [float(values.min()), float(values.max())]
            summary[name+"_max_step"] = float(np.abs(np.diff(values)).max())
    return summary


def inspect(folder, engine):
    record = json.loads((folder/"capture.json").read_text())
    for p in record["samples"]:
        if "image" not in p:
            continue
        path = folder / p["image"]
        if path.resolve().parent != folder.resolve():
            raise ValueError("Image outside capture folder")
        with Image.open(path) as im:
            measurement = detect(engine, np.asarray(im.convert("RGB")))
        if measurement["status"] == "detected":
            p["scores"] = measurement["scores"]
            p["projected"] = proportions(measurement)
    record["summary"] = summarize(record["samples"])
    (folder/"observations.json").write_text(json.dumps(record, allow_nan=False)+"\n")
    return record["summary"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("model", type=Path)
    parser.add_argument("--subject", choices=SUBJECTS)
    args = parser.parse_args()
    with detector(args.model) as engine:
        for subject in ([args.subject] if args.subject else SUBJECTS):
            print(subject, inspect(args.root/subject, engine), flush=True)
