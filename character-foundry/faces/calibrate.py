"""Compare projected and estimated jaw signals to same-tick authored mouth geometry."""
import argparse
import json
from pathlib import Path

import numpy as np

from landmarks import SUBJECTS


def calibration(track, native):
    if track["index"] != native["index"] or track["name"] != native["name"]:
        raise ValueError("Mismatched appearances")
    rows = []
    for p, q in zip(native["samples"], track["samples"], strict=True):
        if abs(p["t"]-q["t"]) > 1e-7:
            raise ValueError("Mismatched clocks")
        if "scores" in q:
            rows.append([p["lipMm"], q["scores"]["jawOpen"], q["projected"]["lip_gap"]])
    if len(rows) < 30 or not np.isfinite(rows).all():
        raise ValueError("Insufficient valid observations")
    a = np.asarray(rows)
    if np.ptp(a[:,0]) < .5:
        return {"samples": len(rows), "status": "insufficient mouth motion"}
    out = {"samples": len(rows), "lip_range_mm": np.ptp(a[:,0]).item(),
           "jaw_score_peak": float(a[:,1].max())}
    for column, key in ((1,"jaw_correlation"),(2,"lip_correlation")):
        value = None
        if np.ptp(a[:, column]) > 1e-8:
            value = float(np.corrcoef(a[:,0], a[:,column])[0,1])
        out[key] = value
    return out


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    parser.add_argument("heroes", type=Path)
    args = parser.parse_args()
    summary = {}
    for name in SUBJECTS:
        record = json.loads((args.root/name/"observations.json").read_text())
        direct = json.loads((args.heroes/(name+".json")).read_text()) if name in ("Sippy","Roma") else record
        summary[name] = calibration(record, direct)
    text = json.dumps(summary, indent=2, allow_nan=False)
    (args.root/"calibration.json").write_text(text+"\n")
    print(text)
