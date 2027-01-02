"""Local-only Foundry round trip for the 27 existing comparison frames."""
import argparse
import hashlib
import json
import io
import time
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

from comfy import Client

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[1] / "characters-review/realism-review"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(worker_input, dest, port):
    if not worker_input.is_dir():
        raise ValueError("Supply the local ComfyUI input folder")
    client = Client(f"http://127.0.0.1:{port}")
    graph = json.loads((HERE / "reference.api.json").read_text())
    stats = client._get("/system_stats")["system"]
    for node in graph.values():
        name = node["class_type"]
        if name not in client._get(f"/object_info/{name}"):
            raise ValueError(f"Missing {name}")
    dest.mkdir(parents=True, exist_ok=False)
    rows = []
    for idx in (1, 5, 7, 9, 17, 27, 33, 134, 274):
        for angle in ("front", "quarter", "left"):
            src = SOURCE / f"{idx}-{angle}.jpg"
            key = digest(src)
            buffer = io.BytesIO()
            with Image.open(src) as image:
                image.convert("RGB").save(buffer, "PNG")
            payload = buffer.getvalue()
            input_key = hashlib.sha256(payload).hexdigest()
            local = worker_input / f"sip-{input_key}.png"
            if not local.exists():
                with local.open("xb") as target:
                    target.write(payload)
            if digest(local) != input_key:
                raise ValueError("Worker input mismatch")
            graph["1"]["inputs"]["image"] = local.name
            folder = dest / src.stem
            start = time.monotonic()
            job = client.submit(graph)
            outputs = client.wait(job, interval=.1)
            files = client.retrieve(outputs, folder, expect_image=True)
            if len(files) != 1:
                raise ValueError("Expected one output")
            with Image.open(src) as a, Image.open(folder / files[0]["file"]) as b:
                if a.size != (680, 521) or b.size != (340, 260):
                    raise ValueError(f"Unexpected dimensions {a.size} {b.size}")
                ref = a.convert("RGB").crop((0,0,680,520)).resize(b.size, Image.Resampling.BOX)
                delta = ImageChops.difference(ref, b.convert("RGB"))
                mae = max(ImageStat.Stat(delta).mean)
                if mae > 1:
                    raise ValueError(f"Pixel mismatch {mae}")
            workflow = folder / "workflow.json"
            workflow.write_text(json.dumps(graph, indent=2))
            rows.append(dict(source=src.name, source_sha256=key, workflow_sha256=digest(workflow),
                             job=job, seconds=time.monotonic()-start, max_channel_mae=mae,
                             output=files[0]))
    report = dict(comfy=stats["comfyui_version"], runs=rows, stage="experiment")
    (dest / "batch.json").write_text(json.dumps(report, indent=2))
    print(len(rows), "frames, worst channel MAE", max(r["max_channel_mae"] for r in rows))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("worker_input", type=Path)
    p.add_argument("destination", type=Path)
    p.add_argument("--port", type=int, default=8188)
    args = p.parse_args()
    run(args.worker_input, args.destination, args.port)
