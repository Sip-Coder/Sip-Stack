"""Audit ordered, posed neck sections. All lengths in input files are metres."""
import argparse
import json
import sys
from pathlib import Path

import numpy as np


def vectors(value, ndim):
    a = np.asarray(value, dtype=float)
    if a.ndim != ndim or a.shape[-1] != 3 or not a.size or not np.isfinite(a).all():
        raise ValueError("expected finite, nonempty XYZ data")
    return a


def unit(a):
    length = np.linalg.norm(a, axis=-1, keepdims=True)
    if np.any(length < 1e-10):
        raise ValueError("collapsed edge or zero normal")
    return a / length


def degrees(a, b):
    return np.degrees(np.arccos(np.clip((unit(a) * unit(b)).sum(-1), -1, 1)))


def section_metrics(rings):
    rings = vectors(rings, 3)
    if len(rings) < 3 or rings.shape[1] < 6:
        raise ValueError("need three rings and at least six columns")
    centres = rings.mean(axis=1)
    axis = unit(np.gradient(centres, axis=0))
    edges = np.diff(rings, axis=0)
    # Convex caliper width in each local cross-section, independent of roll.
    # For convex loops the minimum is perpendicular to a polygon edge.
    tangent = np.roll(rings, -1, axis=1) - rings
    directions = unit(np.cross(tangent, axis[:, None]))
    projections = np.einsum("rij,rkj->rik", rings, directions)
    widths = np.ptp(projections, axis=1).min(axis=1)
    if np.any(widths < 1e-9):
        raise ValueError("collapsed section")
    # Transport each radial vector through the minimal bend before
    # measuring twist. This avoids counting a lean as axial rotation.
    radial = rings - centres[:, None]
    normal = axis[:, None]
    radial = unit(radial - (radial*normal).sum(-1, keepdims=True)*normal)
    cross = np.cross(normal[:-1], normal[1:])
    denom = 1 + (normal[:-1]*normal[1:]).sum(-1, keepdims=True)
    if np.any(denom < 1e-8):
        raise ValueError("reversed section axis")
    step = np.cross(cross, radial[:-1])
    carried = radial[:-1] + step + np.cross(cross, step)/denom
    return {
        "twist_deg": degrees(carried, radial[1:]).max(),
        "width_mm": 1000 * widths.min(),
        "bend_deg": degrees(edges[:-1], edges[1:]).max(),
        "advance_mm": 1000 * (edges * unit(np.diff(centres, axis=0))[:, None]).sum(-1).min(),
    }


def measure(frame):
    rings = vectors(frame["rings"], 3)
    metrics = section_metrics(rings)
    end = vectors(frame["anchors"], 2)
    if end.shape != (2, 3):
        raise ValueError("need two independent anchor targets")
    metrics["anchor_mm"] = 1000 * np.linalg.norm(rings[[0, -1]].mean(axis=1) - end, axis=1).max()
    if "seam" in frame:
        pairs = vectors(frame["seam"], 3)
        if pairs.shape[1] != 2:
            raise ValueError("each seam sample needs two normals")
        metrics["seam_deg"] = degrees(pairs[:, 0], pairs[:, 1]).max()
    if "cover" in frame:
        cover = np.asarray(frame["cover"], float)
        if cover.shape != (2, rings.shape[1]) or not np.isfinite(cover).all():
            raise ValueError("need a signed cover sample at both ends of every column")
        metrics.update(lower_mm=1000 * cover[0].min(), upper_mm=1000 * cover[1].min())
    return metrics


MINIMUM = {"width_mm", "advance_mm", "lower_mm", "upper_mm"}


def audit(clip):
    if clip["units"] != "m" or not clip["frames"]:
        raise ValueError("expected a nonempty clip in metres")
    limits = dict(lower_mm=15, upper_mm=15, twist_deg=20) | clip["limits"]
    if not {"width_mm", "advance_mm", "anchor_mm", "bend_deg"} <= limits.keys():
        raise ValueError("missing core limits")
    if not all(type(v) in (int, float) and np.isfinite(v) and v >= 0 for v in limits.values()):
        raise ValueError("limits must be nonnegative finite numbers")
    worst = {}
    samples = {}
    last = None
    for index, frame in enumerate(clip["frames"]):
        t = frame["t"]
        if type(t) not in (int, float) or not np.isfinite(t):
            raise ValueError("invalid time")
        metrics = measure(frame)
        points = vectors(frame["rings"], 3)
        if last is not None:
            if last.shape != points.shape:
                raise ValueError("neck topology changed")
            # Never treat an intentional seek as an animation step.
            if frame.get("step", False):
                if t <= prev_t:
                    raise ValueError("step requires forward time")
                metrics["speed_m_s"] = np.linalg.norm(points - last, axis=-1).max() / (t - prev_t)
        if t in samples:
            metrics["replay_mm"] = 1000 * np.linalg.norm(points - samples[t], axis=-1).max()
        else:
            samples[t] = points
        for key in limits.keys() - {"speed_m_s", "replay_mm"}:
            if key not in metrics:
                raise ValueError(f"missing measurement {key} at {t}")
        for key, value in metrics.items():
            if key not in worst or (value < worst[key]["value"] if key in MINIMUM else value > worst[key]["value"]):
                worst[key] = dict(value=float(value), time=t, sample=index)
        last, prev_t = points, t
    if limits.keys() - worst.keys():
        raise ValueError(f"no observations for {sorted(limits.keys() - worst.keys())}")
    failures = []
    for key, limit in limits.items():
        value = worst[key]["value"]
        if (value < limit if key in MINIMUM else value > limit):
            failures.append(key)
    return {"actor": clip["actor"], "samples": len(clip["frames"]), "worst": worst, "failed": failures}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    try:
        result = audit(json.loads(parser.parse_args().clip.read_text()))
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2, allow_nan=False))
    sys.exit(int(bool(result["failed"])))
