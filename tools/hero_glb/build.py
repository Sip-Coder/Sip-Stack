"""Export the three original Blender models and their shared idle rig contract."""

import argparse
from math import radians
from pathlib import Path
import sys

import bpy

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from heads import create_head
from hummin import create_hummin
from people import build_people


HEIGHTS = {'sippy': 70 * .0254, 'roma': 65 * .0254, 'hummin': 58 * .0254}
LIMBS = (
    ('upperArm', 'upper_arm', 'upper_arm'), ('forearm', 'forearm', 'lower_arm'),
    ('hand', 'hand', 'hand'), ('thigh', 'thigh', 'upper_leg'),
    ('shin', 'shin', 'lower_leg'), ('foot', 'foot', 'foot'),
)


def attach_in_place(child, parent):
    bpy.context.view_layer.update()
    rest = child.matrix_world.copy()
    child.parent = parent
    child.matrix_world = rest


def make_rig(name, root):
    if name == 'hummin':
        robot = create_hummin(root, crown=HEIGHTS[name])
        rig = {**robot, 'hips': robot['pelvis']}
    else:
        rig = build_people(name, root)
        rig['head'], rig['hair'] = create_head(root, name, HEIGHTS[name])
        attach_in_place(rig['head'], rig['chest'])
    for side in 'LR':
        for key, human, robot in LIMBS:
            joint = f'{robot}_{side.lower()}' if name == 'hummin' else f'{human}.{side}'
            rig[key + side] = rig[joint]
            rig[joint].name = key + side
    for key in ('hips', 'chest', 'head', 'hair'):
        rig[key].name = key
    return rig


def idle(rig, name):
    strength = .72 if name == 'hummin' else 1
    poses = {
        'chest': ((0, 0, 0), (-1.2, -.8, .6), (.5, .7, -.55), (0, 0, 0)),
        'head': ((0, 0, 0), (.55, 2.1, -.65), (-.3, -1.1, .55), (0, 0, 0)),
        'hair': ((0, 0, 0), (.65, -.65, -.4), (-.45, .42, .3), (0, 0, 0)),
        'upperArmL': ((0, 0, 0), (1, 0, .35), (-.3, 0, -.2), (0, 0, 0)),
        'upperArmR': ((0, 0, 0), (-.45, 0, -.3), (.6, 0, .4), (0, 0, 0)),
    }
    for key, values in poses.items():
        joint = rig[key]
        joint.rotation_mode = 'XYZ'
        for frame, angles in zip((1, 42, 103, 145), values):
            joint.rotation_euler = [radians(value) * strength for value in angles]
            joint.keyframe_insert('rotation_euler', frame=frame)
        animation = joint.animation_data
        action = animation.action
        action.name = f'{name} {key} idle'
        track = animation.nla_tracks.new()
        track.name = 'Idle'
        strip = track.strips.new('Idle', 1, action)
        slot = getattr(animation, 'action_slot', None)
        if slot is not None:
            strip.action_slot = slot
        animation.action = None


def export(name, output):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 145
    root = bpy.data.objects.new(name.title(), None)
    bpy.context.collection.objects.link(root)
    idle(make_rig(name, root), name)
    scene.frame_set(1)
    bpy.ops.export_scene.gltf(filepath=str(output.resolve() / f'{name}.glb'), export_format='GLB',
                              export_animation_mode='NLA_TRACKS', export_cameras=False,
                              export_lights=False, export_morph_normal=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    parser.add_argument('heroes', nargs='*', choices=tuple(HEIGHTS))
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    args.output.mkdir(parents=True, exist_ok=True)
    for name in args.heroes:
        export(name, args.output)


if __name__ == '__main__':
    main()
