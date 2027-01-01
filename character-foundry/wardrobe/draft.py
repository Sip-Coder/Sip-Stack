"""Draft symmetric blocks in millimetres. Run from any directory."""
import argparse
import json
import math
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EDGES = ("top", "right", "bottom", "left")


def block(spec, allowance=0):
    """Clockwise in SVG. Miter by intersecting parallel offset seam lines."""
    a, b, height, _ = spec
    slope = (b-a)/(2*height)
    side = allowance * math.hypot(1, slope)
    top = a/2 + side - allowance*slope
    bottom = b/2 + side + allowance*slope
    return [(-top, -allowance), (top, -allowance),
            (bottom, height+allowance), (-bottom, height+allowance)]


def validate(data):
    if data["version"] != 1:
        raise ValueError("unknown pattern format")
    for fabric in data["fabrics"].values():
        if not (0 < fabric["roughness"] <= 1 and fabric["gsm"] > 0 and fabric["thickness"] > 0):
            raise ValueError("invalid fabric")
    for name, item in data["garments"].items():
        if item["fabric"] not in data["fabrics"] or item["layer"] < 0:
            raise ValueError(name)
        edges = {}
        for panel, spec in item["panels"].items():
            if len(spec) != 4 or type(spec[3]) is not int or not all(
                    math.isfinite(x) and x > 0 for x in spec):
                raise ValueError(panel)
            pts = block(spec)
            for i in range(spec[3]):
                for k, label in enumerate(EDGES):
                    edges[f"{panel}.{i}.{label}"] = math.dist(pts[k], pts[(k+1) % 4])
        for a, b in item["joins"]:
            if a == b or a not in edges or b not in edges or abs(edges[a]-edges[b]) > .25:
                raise ValueError(f"invalid or reused seam {name} {a} {b}")
            del edges[a], edges[b]
        for panel, u, v, title in item["features"]:
            if panel not in item["panels"] or not (0 <= u <= 1 and 0 <= v <= 1 and title):
                raise ValueError(f"invalid feature {title}")


def catalog(path=ROOT / "patterns.json"):
    data = json.loads(Path(path).read_text())
    validate(data)
    return data


def svg(name, garment, allowance=8):
    if not 0 <= allowance <= 30:
        raise ValueError("allowance outside 0–30 mm")
    x = 20
    rows = []
    height = max(p[2] for p in garment["panels"].values()) + 180
    for part, spec in garment["panels"].items():
        a, b, h, count = spec
        width = max(a, b, 120) + 2*allowance + 48
        x += width/2
        rows.append(f'<g transform="translate({x} 96)"><text y="-46">{escape(part)} × {count}</text>')
        for margin, fill, dash in [(allowance, "#f7eedc", "none"), (0, "none", "4 2")]:
            points = " ".join(f"{u},{v}" for u, v in block(spec, margin))
            rows.append(f'<polygon points="{points}" stroke="#60322d" fill="{fill}" stroke-dasharray="{dash}"/>')
        rows.append(f'<path d="M0 {h*.8} V{h*.2} l-3 4 m3 -4 l3 4" stroke="#977c54" fill="none"/>')
        for panel, u, v, label in garment["features"]:
            if panel == part:
                cx, cy = (u-.5)*(a+(b-a)*v), v*h
                rows.append(f'<circle cx="{cx}" cy="{cy}" r="3" fill="#aa3845"><title>{escape(label)}</title></circle>')
        rows.append('</g>')
        x += width/2
    width = max(x+20, 470)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}mm" height="{height}mm" '
            f'viewBox="0 0 {width} {height}" font-family="sans-serif" font-size="10" text-anchor="middle">'
            f'<text x="{width/2}" y="20">{escape(name)} / {allowance} mm cut margin / dashed seam / warp ↑</text>'
            + "".join(rows) + '</svg>')


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    parser.add_argument("--allowance", type=float, default=8)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for name, garment in catalog()["garments"].items():
        (args.output / (name+".svg")).write_text(svg(name, garment, args.allowance))
