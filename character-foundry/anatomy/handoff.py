"""Write a versioned experimental clip, Motion take and audit for review."""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path

from audit import audit
from body import KEYS, SEGMENTS, midpoint


def motion_take(clip, samples, loop=False):
    frames = clip["frames"]
    if len(frames) < 4 or len(samples) != len(frames):
        raise ValueError("Motion needs four or more aligned samples")
    dt = (frames[-1]["t"]-frames[0]["t"])/(len(frames)-1)
    if dt <= 0 or any(not math.isclose(f["t"]-frames[0]["t"], i*dt,
                                      abs_tol=1e-7, rel_tol=1e-8)
                      for i, f in enumerate(frames)):
        raise ValueError("Motion needs a constant sample rate")
    points = {k: [f["pose"][k] for f in frames] for k in KEYS}
    for joint, key in (("hip", "pelvis"), ("shoulder", "upper_trunk")):
        points[key] = [midpoint(a, b) for a, b in
                       zip(points["left_"+joint], points["right_"+joint])]
    parents = {b: a for a, b in SEGMENTS}
    masks = {k: [k in sample["support"] for sample in samples]
             for k in KEYS if k.endswith(("_heel", "_toe"))}
    return dict(fps=1/dt, loop=loop, points=points, parents=parents, contacts=masks)


def handoff(clip, output, character, version, source, license_text, loop=False):
    if not re.fullmatch("[a-z0-9]+(-[a-z0-9]+)*", character):
        raise ValueError("Use a stable character and rig slug")
    if not re.fullmatch("v[0-9]{3}", version) or not source.strip() or not license_text.strip():
        raise ValueError("Provide a vNNN version, source and license record")
    report = audit(clip)
    take = motion_take(clip, report["samples"], loop)
    output.mkdir(parents=True, exist_ok=False)
    for kind, data in (("body", clip), ("tracks", take), ("analysis", report)):
        stem = f"{character}-anatomy-{kind}-{version}"
        path = output / (stem+".json")
        contents = (json.dumps(data, sort_keys=True, allow_nan=False)+"\n").encode()
        path.write_bytes(contents)
        describe(path, character, kind, version, source, license_text)


def describe(path, character, kind, version, source, license_text):
    """Attach an experiment record to a finished local artifact."""
    stem = f"{character}-anatomy-{kind}-{version}"
    if path.stem != stem:
        raise ValueError("Artifact name and metadata disagree")
    contents = path.read_bytes()
    checks = {key: dict(result="untested", evidence="Independent review required")
              for key in ("identity", "geometry", "motion", "materials", "mobile", "rights", "human")}
    manifest = dict(schema=1, character=character, department="anatomy", kind=kind,
                    version=version, file=path.name, sha256=hashlib.sha256(contents).hexdigest(),
                    source=source, license=license_text, checks=checks, stage="experiment")
    path.with_suffix(".manifest.json").write_text(json.dumps(manifest, indent=2)+"\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("clip", type=Path)
    parser.add_argument("output", type=Path)
    for name in ("character", "version", "source", "license"):
        parser.add_argument("--"+name, required=True)
    parser.add_argument("--loop", action="store_true", help="Closed take includes duplicate endpoint")
    args = parser.parse_args()
    handoff(json.loads(args.clip.read_text()), args.output, args.character,
            args.version, args.source, args.license, args.loop)
