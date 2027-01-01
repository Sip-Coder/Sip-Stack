"""Submit one existing local ComfyUI input, save review JSON and the annotated image."""
import argparse
import json
import urllib.parse
import urllib.request
from pathlib import Path

from landmarks import SUBJECTS
from transport import submit

HERE = Path(__file__).resolve().parent


def queue(image, subject, output, port=8188):
    if Path(image).name != image or "\\" in image or subject not in SUBJECTS:
        raise ValueError("Use an input filename and a benchmark subject")
    graph = json.loads((HERE/"workflows/inspect.api.json").read_text())
    graph["1"]["inputs"]["image"] = image
    graph["2"]["inputs"]["subject"] = subject
    base, job, results = submit(graph, port)
    report = json.loads(results["4"]["text"][0])
    report["job"] = job
    preview = results["3"]["images"][0]
    with urllib.request.urlopen(base+"/view?"+urllib.parse.urlencode(preview), timeout=10) as response:
        pixels = response.read()
    output.mkdir(exist_ok=True, parents=True)
    (output/"overlay.png").write_bytes(pixels)
    (output/"review.json").write_text(json.dumps(report, indent=2)+"\n")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image")
    parser.add_argument("subject", choices=SUBJECTS)
    parser.add_argument("output", type=Path)
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    result = queue(args.image, args.subject, args.output, args.port)
    print(json.dumps(result, indent=2))
    raise SystemExit(int(result["status"] == "HOLD"))
