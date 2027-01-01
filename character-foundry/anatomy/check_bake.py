"""Reopen a baked armature with Blender and check the stored, evaluated motion."""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from subframes import evaluate
from blender_bake import check, closed, landmarks, topology

if not bpy.data.filepath or not bpy.app.background:
    raise RuntimeError("Use Blender background mode with a saved armature")
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("clip", type=Path)
parser.add_argument("--strict-plants", action="store_true")
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:])
clip = json.loads(args.clip.read_text())
frames = clip["frames"]
poses = [landmarks(f["pose"]) for f in frames]
obj = bpy.data.objects["Foundry body"]
scene = bpy.context.scene
if set(obj.pose.bones.keys()) != {b[0] for b in topology()}:
    raise ValueError("Wrong skeleton")
duration = (scene.frame_end-scene.frame_start)*scene.render.fps_base/scene.render.fps
if abs(duration-(frames[-1]["t"]-frames[0]["t"])) > .0001:
    raise ValueError("Frame clock changed on disk")
peak = check(obj, poses)
step, seam = 0., 0.
for i in range(len(poses)):
    scene.frame_set(i+1)
    current = {b.name: b.matrix.to_quaternion() for b in obj.pose.bones}
    if not i:
        first = current
    else:
        for key, orientation in current.items():
            angle = math.degrees(orientation.rotation_difference(previous[key]).angle)
            step = max(step, min(angle, 360-angle))
    previous = current
if closed(poses):
    for key, orientation in current.items():
        angle = math.degrees(orientation.rotation_difference(first[key]).angle)
        seam = max(seam, min(angle, 360-angle))
    if seam > .06:
        raise ValueError(f"Loop seam {seam:.4f} degrees")
contacts = evaluate(scene, obj, clip)
print("Subframes "+json.dumps(contacts, allow_nan=False), flush=True)
if not contacts["passed"] and args.strict_plants:
    raise ValueError("Between-key sole error. Recapture at a higher rate")
print(f"PASS {len(poses)} frames, peak {peak:.6f} mm, largest orientation step {step:.3f} degrees")
if closed(poses):
    print(f"Closed take residual {seam:.5f} degrees")
