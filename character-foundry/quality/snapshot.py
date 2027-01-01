"""Write compact, diffable evidence for an already built report. No raw images."""
import argparse
import csv
import json
from pathlib import Path

from summary import markdown


def field(value):
    if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


def freeze(report, out):
    rows = report["cards"]
    if len(rows) != 576 or {row["id"] for row in rows} != set(range(576)):
        raise ValueError("Incomplete snapshot")
    out.mkdir(parents=True)
    with (out/"scorecards.csv").open("w", newline="") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["rank", "id", "collection", "name", "kind", "decision", "verified",
                         *report["categories"], "triangles", "geometry_bytes", "texture_estimate_bytes",
                         "ssim_loss", "silhouette_loss", "findings"])
        for rank, row in enumerate(rows, 1):
            evidence = row["evidence"]
            screen = evidence.get("screen", {}).get("metrics", {})
            views = evidence.get("views", {}).get("metrics", {})
            notes = " | ".join(" ".join(map(str, item)) for item in row["findings"])
            values = [rank, row["id"], row["tab"], row["name"], row["kind"], row["decision"],
                      row["verified"], *(row["status"][k] for k in report["categories"]),
                      screen.get("triangles"), screen.get("geometryBytes"), screen.get("textureBytes"),
                      views.get("ssim_loss"), views.get("silhouette_loss"), notes]
            writer.writerow(map(field, values))
    (out/"summary.md").write_text(markdown(report))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("report", type=Path)
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    freeze(json.loads(args.report.read_text()), args.out)
