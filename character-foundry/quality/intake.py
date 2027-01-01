"""Read Cloud 01 delivery manifests and ComfyUI client receipts without executing graphs."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

from audit import digest

CORE = Path(__file__).resolve().parents[1] / "core"
BLOCK = re.compile(r"\b(unknown|pending|untested|unlicensed|tbd|non[- ]?commercial|nc|"
                   r"research only|personal use only|all rights reserved|noassertion|none)\b", re.I)


def require(value, message):
    if not value:
        raise ValueError(message)


def local(folder, filename):
    require(isinstance(filename, str) and filename and not Path(filename).is_absolute(),
            "Expected relative evidence path")
    file = folder / filename
    require(not file.is_symlink() and file.resolve().is_relative_to(folder.resolve())
            and file.is_file() and file.stat().st_size, "Missing or external artifact")
    return file


def verify(folder, item):
    file = local(folder, item["file"])
    require(digest(file) == item["sha256"], "Changed artifact " + file.name)
    return file


def rights(terms):
    require(isinstance(terms, str) and terms.strip() and not BLOCK.search(terms),
            "Unresolved or restricted license")


def handoff(manifest, ledger):
    # Keep the v1 contract authoritative. A declaration pass only unlocks this review.
    subprocess.run([sys.executable, "-B", str(CORE / "gate.py"), str(manifest.resolve())],
                   check=True, stdout=subprocess.PIPE)
    data = json.loads(manifest.read_text())
    proof = json.loads(ledger.read_text())
    require(proof["manifest_sha256"] == digest(manifest), "Wrong delivery manifest")
    rights(data["license"])
    require(proof["source"] == data["source"] and proof["character"] == data["character"],
            "Unbound source or character")
    require(re.fullmatch("[a-f0-9]{40}", proof["revision"]), "Missing source commit")
    require(proof["inputs"], "Empty provenance chain")
    for item in proof["inputs"]:
        rights(item["license"])
        require(item["commercial"] is True and item["origin"].strip()
                and item["credit"].strip(), "Missing commercial grant, origin or credit")
        verify(ledger.parent, item)
        verify(ledger.parent, item["terms"])
    require(set(proof["checks"]) == set(data["checks"]), "Incomplete evidence ledger")
    for name, check in data["checks"].items():
        ref = proof["checks"][name]
        require(check["evidence"] == ref["file"], "Mismatched check evidence")
        verify(ledger.parent, ref)
    return dict(status="human-review", asset=data["sha256"], inputs=len(proof["inputs"]),
                checks=sorted(proof["checks"]), ledger=digest(ledger))


def pixels(path):
    from PIL import Image
    with Image.open(path) as image:
        require(image.format in {"PNG", "JPEG", "WEBP"} and image.width*image.height <= 16777216
                and not getattr(image, "is_animated", False), "Unsupported image")
        raw = image.convert("RGBA").tobytes()
        return [image.width, image.height, hashlib.sha256(raw).hexdigest()]


def replay(graph, runs):
    require(len(runs) >= 2, "A second independent job is required")
    nodes = json.loads(graph.read_text())
    require(isinstance(nodes, dict) and nodes, "Expected API graph")
    classes, seeds = set(), {}
    for key, node in nodes.items():
        require(isinstance(node, dict) and isinstance(node.get("inputs"), dict)
                and isinstance(node.get("class_type"), str) and node["class_type"].strip(),
                "Export API format before comparison")
        classes.add(node["class_type"])
        for name, value in node["inputs"].items():
            if "seed" in name.lower():
                require(type(value) is int and value >= 0, "Unpinned seed")
                seeds[key + "." + name] = value
    workflow = digest(graph)
    jobs, outputs, paths = {}, None, set()
    for run in runs:
        receipt = json.loads(local(run, "receipt.json").read_text())
        require(receipt["workflow_sha256"] == workflow, "Graph hash mismatch")
        job = receipt["job"]
        require(isinstance(job, str) and job.strip() and job not in jobs, "Repeated or empty job")
        require(receipt["assets"], "Empty receipt")
        decoded = []
        for asset in receipt["assets"]:
            file = verify(run, asset)
            stat = file.stat()
            inode = (stat.st_dev, stat.st_ino)
            require(inode not in paths, "Reused output")
            paths.add(inode)
            decoded.append(pixels(file))
        require(outputs is None or outputs == decoded, "Decoded output mismatch")
        outputs = decoded
        jobs[job] = digest(run / "receipt.json")
    return dict(status="human-review", workflow=workflow, jobs=jobs, outputs=outputs,
                classes=sorted(classes), seeds=seeds)


def reference_batches(first, second):
    """Recompute every hash and pixel comparison in the v1 core reference suite."""
    import io
    import math
    from PIL import Image, ImageChops, ImageStat

    expected = {f"{n}-{angle}.jpg" for n in (1, 5, 7, 9, 17, 27, 33, 134, 274)
                for angle in ("front", "quarter", "left")}
    template = json.loads((CORE / "reference.api.json").read_text())
    original = CORE.parents[1] / "characters-review/realism-review"
    seen_jobs, results, versions = set(), [], set()
    largest = 0.
    for run in (first, second):
        batch = json.loads(local(run, "batch.json").read_text())
        versions.add(batch["comfy"])
        require(batch["stage"] == "experiment", "Unexpected batch stage")
        rows = batch["runs"]
        require(len(rows) == len(expected) and {r["source"] for r in rows} == expected,
                "Incomplete reference set")
        current = {}
        for row in rows:
            src = local(original, row["source"])
            require(digest(src) == row["source_sha256"], "Changed source")
            folder = run / src.stem
            workflow = local(folder, "workflow.json")
            require(digest(workflow) == row["workflow_sha256"], "Modified graph")
            graph = json.loads(workflow.read_text())
            image = graph["1"]["inputs"]["image"]
            require(re.fullmatch(r"sip-[0-9a-f]{64}[.]png", image), "Missing input pin")
            template["1"]["inputs"]["image"] = image
            require(template == graph, "Unknown graph")
            require(row["job"] and row["job"] not in seen_jobs, "Missing or repeated job")
            seen_jobs.add(row["job"])
            output = verify(folder, row["output"])
            decoded = pixels(output)
            require(decoded[:2] == [340, 260], "Wrong dimensions")
            with Image.open(src) as raw, Image.open(output) as rendered:
                content = io.BytesIO()
                raw.convert("RGB").save(content, "PNG")
                pin = hashlib.sha256(content.getvalue()).hexdigest()
                require(image == f"sip-{pin}.png", "Decoded input pin mismatch")
                target = raw.convert("RGB").crop((0, 0, 680, 520)).resize(
                    (340, 260), Image.Resampling.BOX)
                delta = ImageChops.difference(target, rendered.convert("RGB"))
                worst = max(ImageStat.Stat(delta).mean)
                require(worst <= 1 and math.isclose(worst, row["max_channel_mae"]),
                        "Invalid channel error")
                largest = max(largest, worst)
            current[src.name] = (row["workflow_sha256"], decoded)
        results.append(current)
    require(len(versions) == 1 and results[0] == results[1], "Batch mismatch")
    return dict(status="human-review", version=versions.pop(), matched=len(expected),
                jobs=len(seen_jobs), worst_channel_mae=largest, frames=results[0])


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    incoming = commands.add_parser("handoff")
    incoming.add_argument("manifest", type=Path)
    incoming.add_argument("ledger", type=Path)
    compare = commands.add_parser("replay")
    compare.add_argument("graph", type=Path)
    compare.add_argument("runs", nargs="+", type=Path)
    batches = commands.add_parser("references")
    batches.add_argument("first", type=Path)
    batches.add_argument("second", type=Path)
    args = parser.parse_args()
    if args.command == "references":
        result = reference_batches(args.first, args.second)
    elif args.command == "handoff":
        result = handoff(args.manifest, args.ledger)
    else:
        result = replay(args.graph, args.runs)
    print(json.dumps(result, indent=2))
