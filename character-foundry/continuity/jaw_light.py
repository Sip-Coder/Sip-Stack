"""Sample local display luma across the projected jaw junction."""
import argparse
import base64
import html
import json
from pathlib import Path

import numpy as np
from PIL import Image

from multiview import projection


def sample(image, uv):
    """Bilinear sampler. Pixel centres lie half a pixel from the image edge."""
    h, w = image.shape[:2]
    xy = np.asarray(uv) - .5
    if not np.isfinite(xy).all() or (xy < 0).any() or (xy >= [w-1, h-1]).any():
        raise ValueError("measurement outside frame")
    x, y = np.floor(xy).astype(int).T
    f, g = (xy - np.floor(xy)).T
    return ((1-g)*((1-f)*image[y, x]+f*image[y, x+1])
            + g*((1-f)*image[y+1, x]+f*image[y+1, x+1]))


def profile(rgb, depth, point, tangent, px_per_mm):
    """Median of five parallel transects with background and depth rejection."""
    luma = np.asarray(rgb, float) @ [.2126, .7152, .0722]
    if depth.shape != luma.shape or px_per_mm <= 0:
        raise ValueError("invalid calibration")
    length = np.linalg.norm(tangent)
    if length < 1e-6:
        raise ValueError("degenerate projected seam")
    along = np.asarray(tangent)/length
    across = np.array([-along[1], along[0]])
    strips = []
    for offset in np.linspace(-1, 1, 5):
        mm = np.arange(-3., 4.)[:, None]*across + offset*along
        uv = np.asarray(point) + mm*px_per_mm
        z = sample(depth, uv)
        # Orthographic depth spans 1.2 m. Approx. 4.7 mm per 8-bit code.
        if z.min() > 0 and np.ptp(z) * 1200/255 <= 25:
            strips.append(sample(luma, uv))
    if len(strips) < 3:
        return dict(valid=len(strips), delta=None)
    y = np.median(strips, axis=0)
    return dict(valid=len(strips), delta=float(abs(y[2]-y[4])), luma=y.tolist())


def inspect(folder, suffix=""):
    data = json.loads((folder / "motion.json").read_text())
    f = data["frames"][data["captures"]["seam"]]
    points = [c["jaw"] for c in f["contact"]]
    angle, k = max((p["angle"], i) for i, p in enumerate(points) if p and p["views"])
    views = {}
    for view in points[k]["views"]:
        key = "seam-"+view
        camera = data["cameras"][key]
        with Image.open(folder / (key+suffix+".png")) as image:
            rgb = np.asarray(image.convert("RGB"))
        with Image.open(folder / (key+"-depth.png")) as image:
            depth = np.asarray(image.convert("L"))
        matrix = projection(camera, rgb.shape[1])
        scale = np.linalg.norm(matrix[0, :3])/1000
        def pixel(index):
            return matrix @ [*points[index % len(points)]["point"], 1.]
        xy = pixel(k)
        if not points[k-1] or not points[(k+1) % len(points)]:
            raise ValueError("missing neighbouring jaw sample")
        tangent = pixel(k+1)-pixel(k-1)
        result = profile(rgb, depth, xy, tangent, scale)
        views[view] = dict(pixel=xy.tolist(), **result)
    return dict(actor=data["name"], t=f["t"], angle=angle, column=k, views=views)


def panel(folder, report):
    cards = []
    for view, sample_data in report["views"].items():
        path = folder / f"seam-{view}.png"
        with Image.open(path) as image:
            size = image.width
        x, y = sample_data["pixel"]
        marker = f'left:{100*x/size}%;top:{100*y/size}%'
        delta = sample_data["delta"]
        value = f"{delta:.2f} codes" if delta is not None else "Depth edge · inspect manually"
        src = base64.b64encode(path.read_bytes()).decode()
        cards.append(f"""<article><strong>{html.escape(report['actor'])} · {html.escape(view)}</strong>
          <p>{report['t']:.3f} s &nbsp; {report['angle']:.2f}° &nbsp; {value}</p>
          <div><img alt="Jaw inspection" src="data:image/png;base64,{src}">
          <i style="{marker}"></i></div></article>""")
    return "".join(cards)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path)
    args = parser.parse_args()
    rows = {}
    page = """<!doctype html><meta charset=utf-8><title>Jaw lighting</title>
    <style>body{background:#12212a;color:#edf5fb;margin:3vw;font:16px system-ui}
    main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(410px,100%),1fr));gap:2vw}
    div{position:relative}img{width:100%;display:block}i{position:absolute;transform:translate(-50%,-50%);
    width:6%;aspect-ratio:1;border-radius:50%;border:2px solid #50ffd6}
    input:checked~main i{display:none}p{color:#bad2e2}</style>
    <h1>Jaw crossing under fixed lighting</h1>
    <p>Largest visible normal angle per actor. Display luma difference across ±1 mm.
    A depth edge can mix adjacent surfaces. Inspect the original image in that case.</p>
    <input type=checkbox id=m><label for=m>Hide markers</label><hr><main>"""
    for file in sorted(args.root.glob("*/seam-front.png")):
        rows[file.parent.name] = inspect(file.parent)
        page += panel(file.parent, rows[file.parent.name])
    if not rows:
        parser.error("no seam captures")
    (args.root / "jaw.html").write_text(page+"</main>")
    print(json.dumps(rows, allow_nan=False, indent=2))
