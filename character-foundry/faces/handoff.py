"""Package studio control JSON and supporting evidence as v1 experiments only."""
import argparse
import hashlib
import json
import re
from pathlib import Path

from check_take import flags, metrics
from compare_surface import compare
from landmarks import MODEL_SHA
from performance import make, validate

HERE = Path(__file__).resolve().parent
CAST = {"Sippy": 0, "Roma": 1, "Chef-Leo": 27, "Aline": 74}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def encode(data):
    return (json.dumps(data, allow_nan=False, indent=2, sort_keys=True)+"\n").encode()


def verified_clip(name, takes, receipt):
    payload = (takes/(name+".json")).read_bytes()
    clip = json.loads(payload)
    validate(clip)
    graph = json.loads((HERE/"workflows/rehearsal.api.json").read_text())
    graph["1"]["inputs"]["subject"] = name
    if not (receipt["job"] and receipt["sha256"] == digest(payload)
            and receipt["graph"] == digest(json.dumps(graph, sort_keys=True).encode())
            and clip == json.loads(json.dumps(make(name)))):
        raise ValueError("Reproduce both the take and its worker receipt for "+name)
    return payload, graph


def package(run, out, version, provenance):
    if not re.fullmatch("v[0-9]{3}", version):
        raise ValueError("Use a new three-digit version")
    for key in ("repository", "comfyui"):
        if not re.fullmatch("[0-9a-f]{40}", provenance[key]):
            raise ValueError("Supply the actual revision for "+key)
    for key in ("chromium", "three", "python", "mediapipe", "torch", "input_permissions"):
        if not isinstance(provenance[key], str) or not provenance[key].strip():
            raise ValueError("Missing "+key)
    takes = run/"takes"
    jobs = json.loads((takes/"receipt.json").read_text())
    files = {}
    for name, index in CAST.items():
        payload, graph = verified_clip(name, takes, jobs[name])
        pose, tracked = run/"poses"/name, run/"tracked"/name
        movement = metrics(pose)
        surface = compare(pose, tracked)
        if json.loads((pose/"capture.json").read_text())["index"] != index:
            raise ValueError("Wrong appearance")
        inputs = [pose/"capture.json", pose/"stability.json", tracked/"capture.json"]
        inputs += [pose/f"frame_{i:04d}.png" for i in range(0, 481, 4)]
        inputs += sorted(tracked.glob("frame_*.png"))
        history = {"provenance": provenance, "subject": name, "index": index,
                   "seed": None, "graph": graph, "receipt": jobs[name],
                   "models": {"rehearsal": [], "offline_face_landmarker": MODEL_SHA},
                   "inputs": {str(f.relative_to(run)): digest(f.read_bytes()) for f in inputs},
                   "software": {s: digest((HERE/s).read_bytes()) for s in (
                       "nodes.py", "performance.py", "preview.js", "capture.js", "capture.py",
                       "anchors.js", "stability.py", "landmarks.py", "check_take.py", "compare_surface.py")},
                   "movement": movement, "holds": flags(movement), "surface": surface}
        evidence = encode(history)
        ref = "run-"+digest(evidence)+".json"
        files[ref] = evidence
        character = f"{name.lower()}-{index:03d}"
        stem = f"{character}-faces-rehearsal-{version}"
        checks = {
            "identity": "See surface in "+ref+". Review all profiles and detector discrepancies.",
            "geometry": "See movement in "+ref+". Jaw width and cheek probes only.",
            "motion": "See holds in "+ref+". Inspect eyeballs and mouth interior manually.",
            "materials": "Control JSON contains no materials.",
            "mobile": "Physical phone validation outstanding.",
            "rights": "See input_permissions in "+ref+". Independent rights review pending.",
            "human": "Independent art direction review pending."
        }
        manifest = {"schema": 1, "character": character, "department": "faces",
                    "kind": "rehearsal", "version": version, "file": stem+".json",
                    "sha256": digest(payload), "source": ref, "license": "pending",
                    "stage": "experiment", "checks": {
                        k: {"result": "untested", "evidence": v} for k, v in checks.items()}}
        if history["holds"]:
            manifest["checks"]["motion"]["result"] = "fail"
        files[stem+".json"] = payload
        files[stem+".manifest.json"] = encode(manifest)
    out.mkdir(parents=True, exist_ok=False)
    for filename, data in files.items():
        with (out/filename).open("xb") as stream:
            stream.write(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("run", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("version")
    parser.add_argument("provenance", type=Path)
    args = parser.parse_args()
    package(args.run, args.out, args.version, json.loads(args.provenance.read_text()))
