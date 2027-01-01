"""Separate apparent landmark motion from neutral-frame surface motion during a held-camera take."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

from landmarks import detect, detector, SUBJECTS

ALIGN = [33, 133, 362, 263, 6, 168]
EVALUATE = [1, 2, 4, 5, 98, 327, 195, 197, 122, 351, 209, 429, 245, 465]


def residual(reference, current):
    """Least-squares translation, isotropic scale and proper rotation, no reflection."""
    a, b = current[ALIGN], reference[ALIGN]
    u, singular, vt = np.linalg.svd((a-a.mean(0)).T @ (b-b.mean(0)))
    rotation = u @ vt
    if np.linalg.det(rotation) <= 0 or singular[-1] < 1e-8:
        raise ValueError("Reflected or degenerate face")
    scale = singular.sum()/np.sum((a-a.mean(0))**2)
    fitted = (current-a.mean(0)) @ rotation*scale+b.mean(0)
    return np.linalg.norm(fitted[EVALUATE]-reference[EVALUATE], axis=1)


def assess(sequence):
    if not sequence or sequence[0][0] != 0 or sequence[0][1] is None:
        raise ValueError("Missing held-camera starting reference")
    reference = sequence[0][1]
    span = np.linalg.norm(reference[468]-reference[473])
    if not .08 < span < .6:
        raise ValueError("Unusable reference eye spacing")
    worst = None
    rows = []
    for tick, points in sequence:
        if points is None:
            continue
        if points.shape != (478,2) or not np.isfinite(points).all():
            raise ValueError("Invalid coordinates")
        errors = 100*residual(reference, points)/span
        peak = int(np.argmax(errors))
        if worst is None or worst["pct"] < errors[peak]:
            worst = {"pct": float(errors[peak]), "tick": tick, "id": EVALUATE[peak]}
        rows.append([tick, float(errors.mean()), float(errors.max())])
    return {"samples": len(rows), "missing": len(sequence)-len(rows), "worst": worst,
            "iris_span": float(span), "max_mean_pct": max(row[1] for row in rows),
            "anchors": {str(i): reference[i].tolist() for i in EVALUATE},
            "trace_tick_mean_max": rows}


def process(folder, engine):
    data = json.loads((folder/"capture.json").read_text())
    frames = []
    for tick, row in enumerate(data["samples"]):
        if "image" not in row:
            continue
        path = folder/f"frame_{tick:04d}.png"
        with Image.open(path) as image:
            if image.size != (384,384):
                raise ValueError("Incorrect plate size")
            measurement = detect(engine, np.asarray(image.convert("RGB")))
        points = np.array(measurement["xyz"])[:,:2] if "xyz" in measurement else None
        frames.append((tick, points))
    if [tick for tick, _ in frames] != list(range(0,481,4)):
        raise ValueError("Use default stride on a complete rehearsal")
    report = assess(frames)
    report.update(subject=folder.name,index=data["index"])
    (folder/"stability.json").write_text(json.dumps(report,allow_nan=False)+"\n")
    print(folder.name,report["samples"],report["worst"],flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder",type=Path)
    parser.add_argument("model",type=Path)
    args = parser.parse_args()
    with detector(args.model) as engine:
        for name in SUBJECTS:
            process(args.folder/name,engine)
