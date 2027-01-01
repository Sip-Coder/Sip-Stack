"""Verify the returned composite, optionally checking live core node signatures."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

import numpy as np
from PIL import Image

from condition import graph, verify


def check_outputs(inputs, workflow, run):
    raw = workflow.read_bytes()
    nodes = json.loads(raw)
    receipt = json.loads((run/"receipt.json").read_text())
    if sha256(raw).hexdigest() != receipt["workflow_sha256"] or len(receipt["assets"]) != 1:
        raise ValueError("wrong graph or output count")
    item = receipt["assets"][0]
    if item["file"] != "asset-000.png":
        raise ValueError("expected a single PNG")
    result = run/item["file"]
    if sha256(result.read_bytes()).hexdigest() != item["sha256"]:
        raise ValueError("output hash mismatch")

    def load(key):
        name = nodes[key]["inputs"]["image"]
        if Path(name).name != name:
            raise ValueError("expected a staged input filename")
        path = inputs/name
        if name != "wardrobe-"+sha256(path.read_bytes()).hexdigest()+".png":
            raise ValueError("input hash mismatch")
        return np.asarray(Image.open(path).convert("RGB"))

    original, mask = load("1"), load("2")[:, :, 0]
    output = np.asarray(Image.open(result).convert("RGB"))
    changed = verify(original, output, mask)
    if nodes["3"]["class_type"] == "LoadImage":
        expected = np.where(mask[:, :, None] > 0, load("3"), original)
        if not np.array_equal(output, expected):
            raise ValueError("reference composite mismatch")
    return dict(changed=changed, protected=int(np.sum(mask == 0)), outside_changes=0)


def signatures(url):
    # Check wiring only. This does not authorize a checkpoint or execute the graph.
    spec = graph("source.png", "mask.png", checkpoint="review-only.safetensors")
    info = {}
    for node in spec.values():
        kind = node["class_type"]
        if kind not in info:
            with urlopen(url.rstrip("/")+"/object_info/"+kind, timeout=10) as response:
                info[kind] = json.load(response)[kind]
        params = info[kind]["input"]
        required = params["required"]
        allowed = {**required, **params.get("optional", {})}
        if required.keys()-node["inputs"].keys() or node["inputs"].keys()-allowed.keys():
            raise ValueError(f"signature drift at {kind}")
        for key, val in node["inputs"].items():
            port = allowed[key][0]
            if isinstance(val, list):
                dep, socket = val
                source = spec[dep]["class_type"]
                if info[source]["output"][socket] != port:
                    raise ValueError(f"incompatible input {kind}.{key}")
            elif isinstance(port, list) and key not in {"image", "ckpt_name"} and val not in port:
                raise ValueError(f"unknown option {kind}.{key}")
    return len(spec)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("inputs", type=Path)
    parser.add_argument("workflow", type=Path)
    parser.add_argument("run", type=Path)
    parser.add_argument("--url")
    args = parser.parse_args()
    print(check_outputs(args.inputs, args.workflow, args.run))
    if args.url:
        print("Inpainting node instances checked", signatures(args.url))
