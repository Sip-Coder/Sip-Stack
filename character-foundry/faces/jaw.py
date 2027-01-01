"""Signed opening, chin path and timing during the directed surprise."""
import argparse
import json
from pathlib import Path

import numpy as np

from check_take import metrics
from performance import CAST


def assess(samples):
    gap = np.asarray([p["signedGapMm"] for p in samples])
    upper, lower, chin = (np.asarray([s[k+"Delta"] for s in samples])
                          for k in ("upper", "lower", "chin"))
    if any(a.shape != (481, 3) for a in (upper, lower, chin)) or not all(
            np.isfinite(v).all() for v in (gap, upper, lower, chin)):
        raise ValueError("Incomplete jaw trajectory")
    if not np.allclose(gap-gap[0], upper[:, 1]-lower[:, 1], atol=1e-5):
        raise ValueError("Inconsistent lip tracking")
    if gap.min() < -.1:
        raise ValueError("Check inverted lip edges")
    # 5.0 to 6.9 s isolates the directed jaw drop from the smile.
    interval = slice(300, 415)
    apex = 300+int(np.argmax(gap[interval]))
    drop = chin[300, 1]-chin[interval, 1]
    opening = gap[interval]-gap[300]
    if opening.max() < 2 or drop.max() < .4:
        raise ValueError("Check rigid jaw or blocked mouth")
    return {"tick": apex, "min_gap_mm": float(gap.min()), "opening_mm": float(opening.max()),
            "lower_drop_mm": float(lower[300, 1]-lower[apex, 1]),
            "chin_drop_mm": float(chin[300, 1]-chin[apex, 1]),
            "chin_retreat_mm": float(chin[300, 2]-chin[apex, 2]),
            "chin_lateral_mm": float(np.abs(chin[:, 0]).max()),
            "chin_step_mm": float(np.linalg.norm(np.diff(chin, axis=0), axis=1).max()),
            "opening_correlation": float(np.corrcoef(drop, opening)[0, 1])}


def run(folder):
    metrics(folder)
    samples = json.loads((folder/"capture.json").read_text())["samples"]
    return {"bind": samples[0]["bind"], "path": assess(samples)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    print(json.dumps({n: run(args.folder/n) for n in CAST}, indent=2, allow_nan=False))
