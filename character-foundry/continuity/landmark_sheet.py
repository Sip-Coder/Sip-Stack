"""Create a standalone five-view review of measured or illustrative markers."""
import argparse
import json
from pathlib import Path

import numpy as np

from cervical import check, demo, paths


def sheet(clip):
    if clip["units"] != "m":
        raise ValueError("expected metres")
    results = check(clip["rest"], clip["frames"], clip["limits"])
    frames = []
    radius = 0.
    for source, result in zip(clip["frames"], results, strict=True):
        m = source["markers"]
        origin = np.asarray(m["spine"][0])
        lines = {f"{side}_{key}": (np.asarray(pair)-origin).tolist()
                 for side, spans in paths(m).items() for key, pair in spans.items()}
        lines["spine"] = (np.asarray(m["spine"])-origin).tolist()
        if "nose" in m:
            nose = np.asarray(m["nose"], float)
            if nose.shape != (3,):
                raise ValueError("invalid nose landmark")
            lines["face"] = [lines["spine"][-1], (nose-origin).tolist()]
        radius = max(radius, max(np.linalg.norm(p) for points in lines.values() for p in points))
        frames.append(dict(lines=lines, label=str(source.get("label", "")), **result))
    template = Path(__file__).with_name("landmarks.html").read_text()
    payload = json.dumps(dict(radius=radius, frames=frames), allow_nan=False)
    return template.replace("/*POSE_DATA*/", payload.replace("<", r"\u003c"))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--clip", type=Path)
    args = parser.parse_args()
    args.out.write_text(sheet(json.loads(args.clip.read_text()) if args.clip else demo()))
