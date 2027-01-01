"""Compare whole contact rows. Distinguish signed vertical gap from 3D separation."""
import argparse
import json
from pathlib import Path

import numpy as np


def audit(samples, cols):
    if [s["i"] for s in samples] != list(range(61)):
        raise ValueError("Expected 61 samples")
    result = {}
    shell = np.asarray([s["shellMm"] for s in samples])
    if not np.isfinite(shell).all() or shell.max() > .001:
        raise ValueError("Shell changed between variants")
    result["max_shell_mm"] = float(shell.max())
    for key in ("source", "study"):
        pairs = np.asarray([s[key] for s in samples])
        if pairs.shape != (61, cols, 2) or not np.isfinite(pairs).all():
            raise ValueError("Missing contact row")
        gap, distance = pairs[:, :, 0], pairs[:, :, 1]
        if gap.min() < -.001 or (distance < np.abs(gap)-1e-5).any():
            raise ValueError("Inverted margins or invalid distance")
        if not np.allclose(pairs, pairs[::-1], atol=.0001):
            raise ValueError("Contact cycle is not reversible")
        largest = float(distance[24:37].max())
        step = float(np.abs(np.diff(gap, axis=0)).max())
        if gap[0, cols//2] < 1 or step > .55:
            raise ValueError("Check motion range or sudden transition")
        if key == "study" and largest > .01:
            raise ValueError("Incomplete bilateral seal")
        result[key] = {"center_gap_mm": float(gap[30, cols//2]), "max_distance_mm": largest,
                       "max_step_mm": step}
    return result


def read(folder, index, cols):
    data = json.loads((folder/"seal.json").read_text())
    if (data["index"], data["cols"]) != (index, cols):
        raise ValueError("Invalid subject")
    start = (folder/"source_0.png").read_bytes()
    if not start or any((folder/f"{k}_{t}.png").read_bytes() != start
                        for k in ("source", "study") for t in (0, 60)):
        raise ValueError("Changed neutral pose")
    return audit(data["samples"], cols)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    args = parser.parse_args()
    print(json.dumps({"Sippy": read(args.folder/"Sippy", 0, 33),
                      "Roma": read(args.folder/"Roma", 1, 35)}, indent=2))
