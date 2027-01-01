"""Regression fixtures for live Blender pose evaluation, in disposable studies."""
import json
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
from posed import inspect


def check(frames, studies):
    def load(name):
        bpy.ops.wm.open_mainfile(filepath=str((studies/(name+".blend")).resolve()),
                                 load_ui=False, use_scripts=False)
        return json.loads((frames/(name+".json")).read_text())

    for path in sorted(frames.glob("*.json")):
        frame = load(path.stem)
        result = inspect(frame)
        if not result["pass"]:
            raise ValueError((path.stem, result["errors"]))

    frame = load("fruit-R")
    proxy = bpy.data.objects["Contact proxy"]
    reference = inspect(frame)
    # Moving everything together should not change the contact verdict.
    shift = Matrix.Translation((.13, -.2, .25)) @ Matrix.Rotation(.5, 4, 'Z')
    for name in ("Contact proxy", "Hand skin", "Human hand"):
        obj = bpy.data.objects[name]
        obj.matrix_world = shift @ obj.matrix_world
    moved = inspect(frame)
    if not moved["pass"] or abs(moved["surface_min_mm"]-reference["surface_min_mm"]) > .001:
        raise ValueError("world placement changed the grip")
    proxy.location += Vector((0, 0, .15))
    if "floating_skin:thumb" not in inspect(frame)["errors"]:
        raise ValueError("stale contact after moving the prop")
    frame = load("relaxed-L")
    tip = bpy.data.objects["Human hand"].pose.bones["index.DIP.L"]
    tip.rotation_euler.x = -1.8
    if "bend:index.DIP" not in inspect(frame)["errors"]:
        raise ValueError("missed hyperextension")
    frame = load("relaxed-R")
    rig = bpy.data.objects["Human hand"]
    rig.pose.bones["little.metacarpal.R"].location.x += .005
    try:
        inspect(frame)
    except ValueError as exc:
        if "detached metacarpal" not in str(exc):
            raise
    else:
        raise ValueError("missed detached little finger")
    print("PASS posed studies, rigid placement, displaced fruit, DIP bend and detached pinky")


if __name__ == "__main__":
    if not bpy.app.background or bpy.data.filepath:
        raise RuntimeError("use --background --factory-startup")
    check(*map(Path, sys.argv[sys.argv.index("--")+1:]))
