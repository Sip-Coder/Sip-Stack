"""Recheck a local ComfyUI hand result against its exact inputs."""
import argparse
import hashlib
import json
from pathlib import Path

from check_capture import HUMANS, VIEWS


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def sources(folder, prefix, stem):
    if prefix not in {f"{name}-{view}" for name in HUMANS for view in VIEWS}:
        raise ValueError("human view required")
    files = [f"{prefix}-{layer}.png" for layer in ("rgb", "mask", "depth")]
    files.extend(["measurements.json", stem+".api.json"])
    return {name: digest(folder/name) for name in files}


def verify(path):
    record = json.loads(path.read_text())
    stem = path.name.removesuffix(".receipt.json")
    folder = path.parent
    if sources(folder, record["view"], stem) != record["inputs"]:
        raise ValueError("stale hand inputs or graph")
    if digest(folder/(stem+".png")) != record["output"]:
        raise ValueError("modified render")
    return record


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("receipts", type=Path, nargs="+")
    for item in parser.parse_args().receipts:
        print(item, verify(item)["job"])
