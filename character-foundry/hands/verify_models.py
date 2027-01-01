"""Check local files against the documented research pair without loading tensors."""
import argparse
import hashlib
import json
from pathlib import Path

PAIR = json.loads((Path(__file__).parent/"workflows"/"research-pair.json").read_text())


def match(path, reference):
    if path.suffix != ".safetensors" or path.stat().st_size != reference["bytes"]:
        raise ValueError(f"{path} does not match expected format or length")
    hasher = hashlib.sha256()
    with path.open("rb") as src:
        for block in iter(lambda: src.read(4*1024*1024), b""):
            hasher.update(block)
    if hasher.hexdigest() != reference["sha256"]:
        raise ValueError(f"{path} differs from pinned revision")
    return hasher.hexdigest()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkpoint", type=Path)
    parser.add_argument("depth", type=Path)
    args = parser.parse_args()
    for role, spec in PAIR.items():
        print(role, spec["repository"], match(getattr(args, role), spec), flush=True)
