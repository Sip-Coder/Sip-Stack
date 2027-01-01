"""Run the desktop face bench in a fresh external directory. No promotion."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time

HERE = Path(__file__).resolve().parent


def bench(out, url, model, port, detector_python, live):
    if out.is_relative_to(HERE.parents[1]):
        raise ValueError("Keep renders outside the checkout")
    out.mkdir(parents=True, exist_ok=False)
    records = []
    paths = {p.name: hashlib.sha256(p.read_bytes()).hexdigest()
             for p in HERE.iterdir() if p.suffix in (".js", ".mjs", ".py", ".json")}

    def step(label, *argv, detector=False):
        exe = detector_python if detector else sys.executable
        cmd = [str(exe), "-B", *map(str, argv)]
        print(label, flush=True)
        start = time.monotonic()
        with (out/(label+".log")).open("xb") as log:
            result = subprocess.run(cmd, cwd=HERE, stdout=log, stderr=subprocess.STDOUT)
        record = {"label": label, "argv": cmd, "seconds": round(time.monotonic()-start, 2),
                  "exit": result.returncode}
        records.append(record)
        with (out/"steps.jsonl").open("a") as stream:
            stream.write(json.dumps(record)+"\n")
        if result.returncode:
            raise SystemExit(f"Stopped at {label}. See {out}/{label}.log")

    step("unit", "-m", "unittest", "discover")
    step("queue", "check_queue.py", out/"queue", "--port", port)
    step("rehearsal", "queue_rehearsal.py", out/"takes", "--port", port)
    plates = out/"plates"
    step("reference", "capture.py", url, plates)
    step("landmarks", "landmarks.py", plates, model, detector=True)
    step("screen", "screen.py", plates/"landmarks.json")
    step("multiview", "multiview.py", plates)
    step("lighting", "capture.py", url, out/"light", "--skin")
    step("patches", "skin.py", out/"light", plates)
    if live:
        step("actions", "capture.py", url, out/"live", "--motion", 10)
        step("measure", "native.py", url, out/"native")
        step("observe", "observe.py", out/"live", model, detector=True)
        step("calibration", "calibrate.py", out/"live", out/"native")
    poses, tracked = out/"poses", out/"tracked"
    take = ["--takes", out/"takes"]
    step("faces", "capture.py", url, poses, *take)
    step("take", "check_take.py", poses)
    step("jaw", "jaw.py", poses)
    step("stability", "stability.py", poses, model, detector=True)
    step("anchors", "capture.py", url, tracked, *take, "--markers", poses, "--stride", 30)
    step("surface", "compare_surface.py", poses, tracked)
    step("detail", "capture.py", url, out/"detail", *take, "--detail")
    step("blink", "blink.py", poses, out/"detail")
    step("pair", "capture.py", url, out/"pair", *take, "--detail", "--lid-pair")
    step("lash", "lash.py", out/"pair")
    step("contact", "seal.py", url, out/"contact")
    step("seal", "check_seal.py", out/"contact")
    if any(hashlib.sha256((HERE/k).read_bytes()).hexdigest() != v for k, v in paths.items()):
        raise SystemExit("Bench source changed while running. Reproduce in a fixed checkout")
    summary = {"stage": "experiment", "review_required": True, "source": paths, "steps": records}
    (out/"completed.json").write_text(json.dumps(summary, indent=2)+"\n")
    print("Ready for manual inspection", out)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("model", type=Path)
    parser.add_argument("--url", default="http://127.0.0.1:8291")
    parser.add_argument("--port", type=int, default=8188)
    parser.add_argument("--detector-python", default=sys.executable)
    parser.add_argument("--live", action="store_true", help="Also measure ten-second authored actions")
    args = parser.parse_args()
    bench(args.out.resolve(), args.url, args.model.resolve(), args.port,
          args.detector_python, args.live)
