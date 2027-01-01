"""Screen a recorded eight-second rehearsal against its fixed rest frame."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image

from performance import CAST


def metrics(folder):
    data = json.loads((folder/"capture.json").read_text())
    samples = data["samples"]
    expected = list(CAST).index(folder.name)
    if data["name"].replace(" ", "-") != folder.name or data["index"] != (0,1,27,74)[expected]:
        raise ValueError("Unexpected cast")
    if len(samples) != 481 or not all(abs(p["t"]-i/60)<1e-8 for i,p in enumerate(samples)):
        raise ValueError("Incomplete rehearsal")
    def channel(name):
        a = np.asarray([p[name] for p in samples], dtype=float)
        if not np.isfinite(a).all():
            raise ValueError(name)
        return a
    cheek, width, jaw, lip, depth = map(channel, ("cheekMm","mouthMm","jawMm","lipMm","forwardMm"))
    if min(cheek.min(),width.min(),jaw.min()) <= 0 or lip.min() < 0:
        raise ValueError("Invalid probe distance")
    start = np.asarray(Image.open(folder/"frame_0000.png").convert("RGB"),dtype=float)
    end = np.asarray(Image.open(folder/"frame_0480.png").convert("RGB"),dtype=float)
    if start.shape != end.shape or start.std() < 5:
        raise ValueError("Missing image contrast or changed size")
    report = {
        "cheek_widening_pct": float(100*(cheek.max()/cheek[0]-1)),
        "jaw_drift_pct": float(100*np.abs(jaw/jaw[0]-1).max()),
        "cheek_forward_mm": float(depth.max()),
        "lip_range_mm": float(np.ptp(lip)),
        "mouth_width_range_mm": float(np.ptp(width)),
        "peak_lip_step_mm": float(np.abs(np.diff(lip)).max()),
        "peak_lip_accel_mm_per_tick2": float(np.abs(np.diff(lip,2)).max()),
        "seam_mm": float(max(np.abs(a[-1]-a[0]).max() for a in [cheek,width,jaw,lip,depth])),
        "seam_rgb_rms": float(np.sqrt(((end-start)**2).mean()))
    }
    replay = data.get("replay", [])
    report["repeat_failures"] = sum(not x["identical"] for x in replay)
    report["repeated"] = len(replay)
    if expected != 1:
        lids = channel("lidMm")
        closed = lids.max(axis=1)<.5
        report["closures"] = int((closed[1:] & ~closed[:-1]).sum())
        report["lid_min_mm"] = float(lids.max(axis=1).min())
    else:
        aperture = channel("aperture").max(axis=1)
        closed = aperture < .065
        report["closures"] = int((closed[1:] & ~closed[:-1]).sum())
        report["aperture_min"] = float(aperture.min())
    return report


def flags(report):
    limits = {"cheek_widening_pct": 3.5, "jaw_drift_pct": 4.5, "cheek_forward_mm": 3,
              "peak_lip_step_mm": 1, "peak_lip_accel_mm_per_tick2": .22,
              "seam_mm": .01, "seam_rgb_rms": .5}
    holds = [k for k, v in limits.items() if report[k] > v]
    if report["lip_range_mm"] < 2:
        holds.append("rigid lips")
    if report["mouth_width_range_mm"] < 1:
        holds.append("rigid corners")
    if report["repeated"] < 3 or report["repeat_failures"]:
        holds.append("backward seek")
    if report["closures"] != 2:
        holds.append("blink count")
    return holds


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    audit = {}
    for subject in CAST:
        row = metrics(args.folder/subject)
        audit[subject] = {"metrics": row, "holds": flags(row)}
    text = json.dumps(audit, indent=2, allow_nan=False)
    (args.folder/"audit.json").write_text(text+"\n")
    print(text)
    raise SystemExit(int(any(row["holds"] for row in audit.values())))
