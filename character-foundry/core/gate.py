"""Validate a delivery manifest against the adjacent file. Never publish."""
import hashlib
import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator

schema = Path(__file__).resolve().parents[1] / "contracts/asset.schema.json"
validator = Draft202012Validator(json.loads(schema.read_text()))


def validate(path):
    data = json.loads(path.read_text())
    validator.validate(data)
    stem = "-".join(data[k] for k in ("character", "department", "kind", "version"))
    asset = path.parent / data["file"]
    if asset.stem != stem or asset.is_symlink() or not asset.stat().st_size:
        raise ValueError("Invalid asset name, link or empty asset")
    with asset.open("rb") as stream:
        if hashlib.file_digest(stream, "sha256").hexdigest() != data["sha256"]:
            raise ValueError("Content changed")
    if data["stage"] != "candidate":
        raise ValueError("Experiment only")
    if data["license"].strip().lower() in {"unknown", "pending", "untested"}:
        raise ValueError("Unresolved rights")
    for name, check in data["checks"].items():
        if check["result"] != "pass":
            raise ValueError(f"Blocked by {name}")
    return stem


if __name__ == "__main__":
    if not sys.argv[1:]:
        sys.exit("Usage: python gate.py MANIFEST ...")
    for arg in sys.argv[1:]:
        print(validate(Path(arg)), "eligible for independent review")
