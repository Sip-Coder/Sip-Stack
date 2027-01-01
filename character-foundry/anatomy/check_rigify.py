"""Disposable Blender smoke test. Run only with --background --factory-startup."""
import sys
from pathlib import Path

import bpy
from mathutils import Vector

if bpy.data.filepath or not bpy.app.background or "--factory-startup" not in sys.argv:
    raise RuntimeError("Use a fresh background factory scene")

sys.path.insert(0, str(Path(__file__).resolve().parent))
from audit import audit
from blender_capture import sample

bpy.ops.preferences.addon_enable(module="rigify")
bpy.ops.object.armature_basic_human_metarig_add()
bpy.ops.pose.rigify_generate()
rig = bpy.context.object
scene = bpy.context.scene
scene.render.fps = 30
scene.render.fps_base = 1.001
scene.unit_settings.scale_length = .5
rig.location = (2, 3, 1)
rig.scale = (2, 2, 2)
bpy.context.view_layer.update()
calibration = {"floor_m": .5}
for side, suffix in (("left", "L"), ("right", "R")):
    for marker, bone, y in (("heel", "foot", .046), ("toe", "toe", -.161)):
        b = rig.pose.bones[f"DEF-{bone}.{suffix}"]
        calibration[side+"_"+marker] = list(b.matrix.inverted() @ Vector((b.head.x, y, 0)))
for index, x in [(1, 2), (11, 2.2), (21, 2)]:
    rig.location.x = x
    rig.keyframe_insert(data_path="location", frame=index)
scene.frame_set(7, subframe=.25)
clip = sample(rig, calibration, 1, 21, "stand")
assert scene.frame_current == 7 and scene.frame_subframe == .25
p = clip["frames"][0]["pose"]
assert p["left_hip"][0] > p["right_hip"][0]
assert abs(p["left_toe"][2] + 1.339) < .001
assert abs(p["left_wrist"][0]-1.659) < .005
assert abs(clip["frames"][-1]["t"]-20*1.001/30) < 1e-6
report = audit(clip)
assert report["peaks"]["length_change_pct"] < .01
assert report["peaks"]["plant_height_mm"] < .01
assert abs(report["peaks"]["slide_mm"]-100) < .01
try:
    sample(rig, {}, 1, 21, "stand")
except KeyError:
    assert scene.frame_current == 7 and scene.frame_subframe == .25
else:
    raise AssertionError("Missing calibration accepted")
print("PASS Rigify", bpy.app.version_string, report["frames"], "frames, injected slide mm",
      report["peaks"]["slide_mm"])
