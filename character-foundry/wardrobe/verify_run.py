"""Check a local experimental build against its receipt and Foundry v1 gate."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import sys


def verify(root, gate):
    receipt = json.loads((root/"receipt.json").read_text())
    if receipt["stage"] != "experiment" or not receipt["manifests"]:
        raise ValueError("expected a completed experimental build")
    actual = {}
    for path in root.rglob("*"):
        if path.is_symlink():
            raise ValueError("links are not allowed")
        if path.is_file() and path != root/"receipt.json":
            actual[str(path.relative_to(root))] = sha256(path.read_bytes()).hexdigest()
    if actual != receipt["files"]:
        raise ValueError("file list or hash mismatch")
    manifests = set(receipt["manifests"])
    expected = {str(Path(name).with_suffix(".json")) for name in actual if name.endswith(".glb")}
    if manifests != expected or not manifests <= actual.keys():
        raise ValueError("unpaired GLB or manifest")
    for name in sorted(manifests):
        path = root/name
        info = json.loads(path.read_text())
        gate.validator.validate(info)
        run = path.parent/"run.json"
        if info["source"] != "run.json sha256="+actual[str(run.relative_to(root))]:
            raise ValueError("run record changed")
        evidence = json.loads(run.read_text())
        if evidence["revision"] != receipt["revision"] or evidence["sha256"] != info["sha256"]:
            raise ValueError("run revision or asset identity mismatch")
        try:
            gate.validate(path)
        except ValueError as exc:
            if str(exc) != "Experiment only":
                raise
        else:
            raise ValueError("unexpected eligibility for release")
    return len(manifests)


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"core"))
    import gate

    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    print(verify(args.output, gate), "experimental assets verified and blocked from release")
