"""Build a reviewable experiment from one owned take and a measured build."""
import argparse
import hashlib
import json
from pathlib import Path
import platform
import subprocess
from tempfile import TemporaryDirectory

from audit import audit
from body import Build
from conditioning import project, write_control
from gait import gait
from handoff import describe, handoff
from review import render
from transfer import transfer

HERE = Path(__file__).resolve().parent


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def make_rig(body, destination, strict_plants):
    common = ["blender", "-b", "--factory-startup", "--disable-autoexec"]
    script = ["--python-exit-code", "1", "-P"]
    subprocess.run([*common, *script, HERE/"blender_bake.py", "--", body, destination],
                   check=True)
    read = subprocess.run([*common, destination, *script, HERE/"check_bake.py", "--", body,
                           *(["--strict-plants"] if strict_plants else [])],
                          check=True, text=True, stdout=subprocess.PIPE)
    lines = read.stdout.splitlines()
    contacts = next(json.loads(s[10:]) for s in lines if s.startswith("Subframes "))
    return contacts, [line for line in lines
            if line.startswith(("Blender ", "PASS ", "Closed take "))]


def run(clip, build, output, character, version, source, license_text, frame=0,
        yaw=0., blender=False, strict_plants=False):
    import PIL
    if strict_plants and not blender:
        raise ValueError("Strict plants require Blender")
    if output.exists():
        raise FileExistsError(output)
    original = json.loads(clip.read_text())
    if not 0 <= frame < len(original["frames"]):
        raise ValueError("Frame outside take")
    target, stats = transfer(original, Build(**json.loads(build.read_text())))
    report = audit(target)
    if stats["max_ik_miss_mm"] > .1 or report["findings"]:
        raise ValueError(f"Resolve transfer findings first: {stats}, {report['findings']}")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as folder:
        root = Path(folder)
        stage = root/"take"
        handoff(target, stage, character, version, source, license_text)

        def artifact(kind, ext):
            return stage/f"{character}-anatomy-{kind}-{version}.{ext}"

        def emit(kind, ext, contents):
            path = artifact(kind, ext)
            if contents is not None:
                path.write_bytes(contents)
            describe(path, character, kind, version, source, license_text)

        body = artifact("body", "json")
        emit("review", "html", render([clip, body]).encode())
        if target["task"] in ("walk", "carry"):
            emit("gait", "json", json.dumps(gait(target), allow_nan=False).encode())
        points = project(target["frames"][frame]["pose"], target["floor_m"], yaw, 2.)
        write_control(points, root/"map")
        for kind, ext in (("conditioning", "png"), ("points", "json")):
            emit(kind, ext, (root/"map"/("body."+ext)).read_bytes())
        evidence = dict(source=source, input_sha256=digest(clip), build_sha256=digest(build),
                        transfer=stats, frame=frame, yaw_deg=yaw, python=platform.python_version(),
                        pillow=PIL.__version__, tools={p.name: digest(p) for p in sorted(
                            [*HERE.glob("*.py"), HERE/"review.html"]) if not p.name.startswith("test_")})
        if blender:
            contacts, evidence["blender"] = make_rig(body, artifact("fk", "blend"), strict_plants)
            evidence["subframes"] = contacts
            print("Between-key sole check", json.dumps(contacts))
            emit("fk", "blend", None)
        emit("run", "json", json.dumps(evidence, indent=2, allow_nan=False).encode())
        stage.rename(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("clip", "build", "output"):
        parser.add_argument(key, type=Path)
    for key in ("character", "version", "source", "license"):
        parser.add_argument("--"+key, dest="license_text" if key == "license" else key, required=True)
    parser.add_argument("--frame", type=int, default=0)
    parser.add_argument("--yaw", type=float, default=0)
    parser.add_argument("--blender", action="store_true")
    parser.add_argument("--strict-plants", action="store_true")
    run(**vars(parser.parse_args()))
