"""Check a benchmark folder and write a self-contained inspection sheet."""
import argparse
from base64 import b64encode
from html import escape
import json
from pathlib import Path

import numpy as np
from PIL import Image

from continuity import degrees, section_metrics
from multiview import reconstruct

VIEWS = ("front", "rear", "profile", "elevated", "underside")


def rotation(a, b):
    """Shortest angular distance, including antipodal quaternions."""
    for q in (a, b):
        if not np.allclose(np.linalg.norm(q, axis=-1), 1, atol=1e-6):
            raise ValueError("expected unit quaternion")
    return np.degrees(2 * np.arccos(np.clip(np.abs((a * b).sum(-1)), 0, 1)))


def summarize(data):
    frames = data["frames"]
    t = np.array([f["t"] for f in frames])
    if len(t) < 2 or not np.isfinite(t).all() or t[0] != 0 or (np.diff(t) <= 0).any():
        raise ValueError("expected increasing finite times from zero")
    if not 0 <= data["replay"] <= 1e-6:
        raise ValueError(f'replay drift {data["replay"]}')
    q = np.array([f["relative"] for f in frames])
    if q.shape != (len(t), 4):
        raise ValueError("missing head rotation")
    excursion = rotation(q, q[0])
    i = data["peak"]
    if not np.isclose(excursion[i], excursion.max()) or excursion.max() < 0.01:
        raise ValueError("missing motion or wrong capture time")
    arms = np.asarray([f["shoulders"] for f in frames])
    head = np.asarray([f["head"] for f in frames])
    if arms.shape != (len(t), 2, 3) or head.shape != (len(t), 3):
        raise ValueError("missing landmarks")
    distance = np.linalg.norm(head[:, None] - arms, axis=-1)
    if not np.isfinite(distance).all() or np.any(distance == 0):
        raise ValueError("invalid head to shoulder measurement")
    steps = rotation(q[1:], q[:-1])
    result = dict(samples=len(t), peak_s=float(t[i]), excursion_deg=float(excursion.max()),
                  step_deg=float(steps.max()), step_s=float(t[steps.argmax()+1]),
                  head_shoulder_range_mm=float(1000 * np.ptp(distance, axis=0).max()))
    if data["tab"] != "Heroes":
        rings = np.array([f["rings"] for f in frames])
        normals = np.array([f["normals"] for f in frames])
        if rings.shape[1] != 4 or normals.shape != rings[:, 1:].shape or not np.isfinite(normals).all():
            raise ValueError("expected four rings with normals on the upper three")
        metrics = [section_metrics(r[1:]) for r in rings]
        result["normal_step_deg"] = float(degrees(normals[1:], normals[:-1]).max())
        for key, op in (("advance_mm", min), ("width_mm", min), ("bend_deg", max)):
            value, at = op((m[key], ts) for m, ts in zip(metrics, t))
            result[key] = float(value)
            result[key + "_s"] = float(at)
    return result


def inspect(folder):
    data = json.loads((folder / "motion.json").read_text())
    metrics = summarize(data)
    title = escape(f'{data["tab"]} · {data["name"]}')
    html = [f'<section><h2>{title}</h2>', ' · '.join(
        f'{k} {v:.2f}' for k, v in metrics.items() if not k.endswith(("_mm_s", "_deg_s")))]
    size = None
    captures = data.get("captures", {"start": 0, "peak": data["peak"]})
    if captures.get("start") != 0 or captures.get("peak") != data["peak"]:
        raise ValueError("missing benchmark poses")
    for pose, sample in captures.items():
        if pose not in ("start", "peak", "detail", "seam") or not 0 <= sample < len(data["frames"]):
            raise ValueError("unknown pose")
        when = data["frames"][sample]["t"]
        for kind in ("", "-depth"):
            html.append(f'<div class="{"depth" if kind else "rgb"}">')
            for view in VIEWS:
                key = pose + "-" + view
                for field in ("world", "projection"):
                    matrix = np.asarray(data["cameras"][key][field])
                    if matrix.shape != (16,) or not np.isfinite(matrix).all() or np.linalg.matrix_rank(
                            matrix.reshape(4, 4)) < 4:
                        raise ValueError("invalid camera")
                path = folder / (key + kind + ".png")
                with Image.open(path) as image:
                    size = size or image.size
                    pixels = np.asarray(image.convert("RGB"))
                    if size != image.size or image.width != image.height or not np.ptp(pixels[:, :, 0]):
                        raise ValueError(f"inconsistent or blank image {path}")
                    if kind and np.ptp(pixels, axis=-1).max() != 0:
                        raise ValueError(f"expected grayscale {path}")
                src = b64encode(path.read_bytes()).decode()
                html.append(f'<figure><img src="data:image/png;base64,{src}" alt="{key}{kind}">'
                            f'<figcaption>{pose} {when:.3f}s · {view}</figcaption></figure>')
            html.append("</div>")
        pixels = {v: data["cameras"][pose + "-" + v]["headPixel"] for v in VIEWS}
        measured = reconstruct(data, pose, {"head": pixels}, size[0])["head"]
        expected = data["frames"][sample]["head"]
        if np.linalg.norm(np.subtract(expected, measured["xyz"])) > 1e-6:
            raise ValueError("camera mismatch on head landmark")
    return metrics, "".join(html) + "</section>"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    root = parser.parse_args().root
    rows = {}
    html = """<!doctype html><meta charset=utf-8><title>Continuity study</title>
    <style>body{background:#162130;color:#eef4fb;font:14px system-ui;margin:2%}
    div{display:flex;gap:4px;margin-top:10px}figure{margin:0;flex:1}img{width:100%}
    h2{margin-bottom:4px}figcaption{color:#aecbd8}.depth,input:checked~section .rgb{display:none}
    input:checked~section .depth{display:flex}</style>
    <input type=checkbox id=d><label for=d>Show depth · white is nearer</label>"""
    for path in sorted(root.glob("*/motion.json")):
        rows[path.parent.name], part = inspect(path.parent)
        html += part
    if not rows:
        parser.error("no benchmark captures")
    report = json.dumps(rows, allow_nan=False, indent=2)
    (root / "summary.json").write_text(report)
    (root / "review.html").write_text(html)
    print(report)


if __name__ == "__main__":
    main()
