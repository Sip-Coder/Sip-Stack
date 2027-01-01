"""Create offline before/after wipes from verified human study receipts."""
import argparse
from html import escape
import json
from pathlib import Path

from comfy import check_output
from receipt import verify
from review import LABELS, picture


def comparison(path):
    record = verify(path)
    folder = path.parent
    stem = path.name.removesuffix(".receipt.json")
    prefix = record["view"]
    subject, view = prefix.rsplit("-", 1)
    graph = json.loads((folder/(stem+".api.json")).read_text())
    if graph.get("13", {}).get("class_type") != "KSampler":
        raise ValueError("expected a study, not a mask proof")
    rendered = folder/(stem+".png")
    metrics = check_output(folder, prefix, rendered)
    if any(record[k] != value for k, value in metrics.items()):
        raise ValueError("receipt metrics differ from render")
    title = LABELS[subject]+" · "+view.title()
    source = picture(folder/(prefix+"-rgb.png"), title+" source")
    study = picture(rendered, title+" ComfyUI")
    mask = picture(folder/(prefix+"-mask.png"), title+" mask")
    depth = picture(folder/(prefix+"-depth.png"), title+" depth")
    params = graph["13"]["inputs"]
    seed = escape(str(params["seed"]))
    strength = escape(str(params["denoise"]))
    return f"""
    <section>
      <h2>{escape(title)}</h2>
      <p>Seed {seed} · Denoise {strength} · {metrics["changedPixels"]:,} pixels changed by more than one level ·
      Maximum change outside mask {metrics["outsideMax"]}/255</p>
      <div class="wipe">{source}<div class="study">{study}</div><i></i></div>
      <label>Original on left · Study on right
      <input type="range" min="0" max="100" value="50" aria-label="{escape(title)} source share"></label>
      <div class="controls">
        <button data-percent="100">Original</button><button data-percent="50">Split</button>
        <button data-percent="0">Study</button>
      </div>
      <details><summary>Hand mask and depth</summary><div class="layers">{mask}{depth}</div></details>
    </section>"""


def build(paths):
    template = Path(__file__).with_name("compare.html").read_text()
    return template.replace("<!--ROWS-->", "".join(map(comparison, paths)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("receipts", nargs="+", type=Path)
    args = parser.parse_args()
    content = build(args.receipts)
    with args.out.open("x") as out:
        out.write(content)
