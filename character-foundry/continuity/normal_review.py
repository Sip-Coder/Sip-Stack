"""Compare the unmodified jaw capture and three fixed normal tilt budgets."""
import argparse
from base64 import b64encode
from html import escape
import json
from pathlib import Path

import numpy as np
from PIL import Image

from jaw_light import inspect
from review import VIEWS


def comparison(folder):
    scores = {cap: inspect(folder, f"-tilt{cap}" if cap else "") for cap in (0, 10, 20, 30)}
    result = {}
    for view in VIEWS:
        key = "seam-" + view
        with Image.open(folder / (key+".png")) as image:
            original = np.asarray(image.convert("RGBA"))
        with Image.open(folder / (key+"-hair.png")) as image:
            hair = np.asarray(image.convert("L")) == 255
        values = {}
        for cap, report in scores.items():
            data = report["views"].get(view)
            name = key+(f"-tilt{cap}" if cap else "")+".png"
            with Image.open(folder / name) as image:
                trial = np.asarray(image.convert("RGBA"))
            if original.shape != trial.shape or not np.array_equal(original[..., 3], trial[..., 3]):
                raise ValueError("dimensions or alpha changed")
            diff = np.abs(original[..., :3].astype(int) - trial[..., :3])
            if diff[hair].any():
                raise ValueError(f"fully selected hair changed at {view}")
            values[cap] = dict(changed=int(np.any(diff, axis=-1).sum()),
                               max_channel=int(diff.max()), delta=data["delta"] if data else None)
        result[view] = values
    return scores[0], result


def panel(folder, baseline, result):
    output = [f'<h2>{escape(baseline["actor"])} · {baseline["t"]:.3f} s</h2>']
    for view in baseline["views"]:
        output.append(f'<p>{escape(view)}</p><section>')
        for cap, reading in result[view].items():
            name = f"seam-{view}"+(f"-tilt{cap}" if cap else "")+".png"
            source = b64encode((folder / name).read_bytes()).decode()
            score = reading["delta"]
            description = "Depth edge" if score is None else f"ΔY′ {score:.2f}"
            output.append(f'<figure><img alt="{cap} degrees" src="data:image/png;base64,{source}">'
                          f'<figcaption>{cap}° · {description}</figcaption></figure>')
        output.append("</section>")
    return "".join(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    root = parser.parse_args().root
    results = {}
    page = """<!doctype html><meta charset=utf-8><title>Normal study</title>
    <style>body{margin:2vw;background:#14252f;color:#eff5f9;font:16px system-ui}
    section{display:grid;grid-template-columns:repeat(4,minmax(220px,1fr));gap:8px;overflow:auto}
    figure{margin:0}img{width:100%}p,figcaption{color:#9de6df}</style>
    <h1>Under-jaw lighting study</h1>
    <p>Maximum tilt at the upper front ring. Compare with the unchanged 0° view.
    A smaller step can also flatten the natural crease. Check the entire throat.</p>"""
    for file in sorted(root.glob("*/seam-front-tilt10.png")):
        baseline, result = comparison(file.parent)
        page += panel(file.parent, baseline, result)
        results[file.parent.name] = result
    if not results:
        parser.error("no normal study captures")
    (root / "normals.html").write_text(page)
    print(json.dumps(results, allow_nan=False, indent=2))
