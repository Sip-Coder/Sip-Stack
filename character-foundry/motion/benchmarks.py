"""Summarize a five-actor review without treating alerts as performance scores."""
import argparse
import csv
import json
from pathlib import Path

from analyze import analyze


def summary(directory):
    for slug in ("host", "visitor", "porter", "roma", "sippy"):
        take = json.loads((directory / (slug + ".json")).read_text())
        report = analyze(take)
        fps, metrics = report["fps"], report["metrics"]
        for key, series in take["points"].items():
            values = metrics[key]
            peak = max(range(len(series)), key=lambda i: series[i][1])
            yield dict(actor=slug, landmark=key, frames=len(series), fps=fps,
                       peak_height_s=peak/fps,
                       vertical_span_m=series[peak][1]-min(p[1] for p in series),
                       **{k: values.get(k, "") for k in
                          ("acceleration", "jerk", "contact_frames", "slide", "seam", "velocity")},
                       flags=" ".join(e["kind"] for e in report["events"] if e["joint"] == key))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    path = parser.parse_args().directory
    rows = list(summary(path))
    with (path/"benchmarks.csv").open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
