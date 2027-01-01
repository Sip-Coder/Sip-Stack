"""Queue deterministic calibration takes. Refuse unrecognized results or overwritten evidence."""
import argparse
import hashlib
import json
from pathlib import Path

from performance import CAST, make, validate
from transport import submit


def run(out, port):
    graph = json.loads((Path(__file__).parent/"workflows/rehearsal.api.json").read_text())
    out.mkdir(parents=True, exist_ok=False)
    receipt = {}
    for name in CAST:
        graph["1"]["inputs"]["subject"] = name
        _, job, outputs = submit(graph, port)
        clip = json.loads(outputs["2"]["text"][0])
        validate(clip)
        if clip != json.loads(json.dumps(make(name))):
            raise ValueError("Worker and client rehearsal versions differ")
        payload = (json.dumps(clip,allow_nan=False)+"\n").encode()
        (out/(name+".json")).write_bytes(payload)
        receipt[name] = {"job": job, "sha256": hashlib.sha256(payload).hexdigest(),
                         "graph": hashlib.sha256(json.dumps(graph,sort_keys=True).encode()).hexdigest()}
        print(name, job)
    (out/"receipt.json").write_text(json.dumps(receipt, indent=2)+"\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path)
    parser.add_argument("--port", type=int, default=8188)
    args = parser.parse_args()
    run(args.out, args.port)
