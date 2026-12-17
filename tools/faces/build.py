"""Build the original Sip Studies clay portrait in Blender 4.3.

blender -b -t 4 -P tools/faces/build.py -- /tmp/faces
Requires Blender's Python to provide numpy and scipy. Run pack/pack.mjs
from the repository root after this script. Coordinates in the sculpt are inches, Y up, +Z facing the viewer.
The left side of the sitter (L) is +X.
"""

import sys
from math import sin, cos, pi, sqrt, exp, atan2
from pathlib import Path

import bpy
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.sparse import csr_matrix

sys.path.insert(0, str(Path(__file__).parent))
from wire import uv_quads

OUT = Path(sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/tmp/faces")
INCH = 0.0254
SIDES = ((1, "L"), (-1, "R"))
KEYS = """browInnerUp browDownL browDownR browOuterUpL browOuterUpR
eyeBlinkL eyeBlinkR eyeWideL eyeWideR eyeSquintL eyeSquintR cheekSquintL
cheekSquintR jawOpen mouthSmileL mouthSmileR mouthFrownL mouthFrownR
mouthPucker mouthFunnel mouthStretchL mouthStretchR mouthUpperUp
mouthLowerDown tongueOut noseSneer""".split()
bpy.ops.wm.read_factory_settings(use_empty=True)


def xyz(point):
    x, y, z = point
    return x * INCH, -z * INCH, y * INCH


def smooth(t):
    t = min(max(t, 0), 1)
    return t * t * (3 - 2 * t)


def bell(x, y, w, h):
    return exp(-((x / w) ** 2 + (y / h) ** 2))


def oval(t, power):
    return np.sign(t) * abs(t) ** power


def material(name, value, rough=0.75):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (value * 0.975, value, value * 1.02, 1)
    bsdf.inputs["Roughness"].default_value = rough
    mat.diffuse_color = bsdf.inputs["Base Color"].default_value
    return mat


clay = material("Porcelain", 0.53)
shadow = material("Oral cavity", 0.018)
enamel = material("Enamel", 0.61, 0.45)
tongue = material("Lingual clay", 0.185)
white = material("Sclera", 0.65, 0.32)
iris = material("Iris", 0.12, 0.38)
pupil = material("Pupil", 0.029, 0.3)
brow = material("Brow clay", 0.158)


def skeleton():
    data = bpy.data.armatures.new("Portrait")
    rig = bpy.data.objects.new("Portrait", data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    for name, point, parent in [
        ("Spine", (0, -8, 0), None),
        ("Head", (0, -1.6, 0), "Spine"),
        ("EyeL", (1.22, 0, 2.68), "Head"),
        ("EyeR", (-1.22, 0, 2.68), "Head"),
    ]:
        b = data.edit_bones.new(name)
        if parent:
            b.parent = data.edit_bones[parent]
        b.head = xyz(point)
        b.tail = xyz((point[0], point[1] + 0.6, point[2]))
    bpy.ops.object.mode_set(mode="OBJECT")
    return rig


rig = skeleton()


class Model:
    """Joined rings of quads, with per-vertex sculpt offsets in expression space."""

    def __init__(self):
        self.verts, self.faces, self.tweaks, self.mats = [], [], [], []

    def point(self, xyz, tweaks=None):
        i = len(self.verts)
        self.verts.append(xyz)
        self.tweaks.append(tweaks or {})
        return i

    def join(self, a, b, mat=0, close=True, flip=False):
        for i in range(0 if close else 1, len(a)):
            q = [a[i - 1], a[i], b[i], b[i - 1]]
            self.faces.append(q[::-1] if flip else q)
            self.mats.append(mat)

    def cap(self, row, flip=False, mat=0):
        # Quad fan around the end of an even-sized ring.
        idx = self.point(np.mean([self.verts[i] for i in row], axis=0), self.tweaks[row[0]])
        for i in range(0, len(row), 2):
            q = [row[i - 2], row[i - 1], row[i], idx]
            self.faces.append(q[::-1] if flip else q)
            self.mats.append(mat)

    def build(self, name, materials, keys=(), joint="Head"):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(list(map(xyz, self.verts)), [], self.faces)
        mesh.update()
        for mat in materials:
            mesh.materials.append(mat)
        mesh.polygons.foreach_set("material_index", self.mats)
        mesh.polygons.foreach_set("use_smooth", [True] * len(self.mats))
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = rig
        group = obj.vertex_groups.new(name=joint)
        if name == "Bust":
            spine = obj.vertex_groups.new(name="Spine")
            for i, (x, y, z) in enumerate(self.verts):
                factor = smooth((y + 6.7) / 3.5 + 0.18 * max(0, z))
                if factor:
                    group.add([i], factor, "REPLACE")
                if factor < 1:
                    spine.add([i], 1 - factor, "REPLACE")
        else:
            group.add(list(range(len(self.verts))), 1, "REPLACE")
        obj.modifiers.new("Portrait", "ARMATURE").object = rig
        if keys:
            obj.shape_key_add(name="Basis", from_mix=False)
            for key in keys:
                target = obj.shape_key_add(name=key, from_mix=False)
                points = np.array(self.verts) + np.array([t.get(key, (0, 0, 0)) for t in self.tweaks])
                values = points[:, [0, 2, 1]] * [INCH, -INCH, INCH]
                target.data.foreach_set("co", values.astype(np.float32).ravel())
        return obj


# Section, half-width, mid-depth, front, back, height at temple, nape.
# The angle rows sweep underneath the chin, turning into the throat.
profile = np.array(
    [
        (4.48, 0.32, -0.27, 0.16, -0.70, 4.48, 4.48),
        (4.38, 0.90, -0.27, 0.84, -1.38, 4.38, 4.38),
        (4.12, 1.61, -0.28, 1.7, -2.24, 4.12, 4.12),
        (3.70, 2.14, -0.3, 2.37, -2.99, 3.70, 3.70),
        (3.10, 2.55, -0.3, 2.95, -3.60, 3.10, 3.10),
        (2.35, 2.81, -0.29, 3.29, -4.01, 2.35, 2.35),
        (1.55, 2.87, -0.27, 3.44, -4.15, 1.55, 1.55),
        (0.75, 2.82, -0.23, 3.49, -4.12, 0.75, 0.75),
        (0, 2.78, -0.21, 3.32, -4.02, 0, 0),
        (-0.85, 2.79, -0.22, 3.31, -3.76, -0.85, -0.85),
        (-1.55, 2.66, -0.22, 3.31, -3.30, -1.53, -1.55),
        (-2.25, 2.51, -0.20, 3.33, -2.79, -2.15, -2.00),
        (-2.95, 2.27, -0.14, 3.21, -2.47, -2.76, -2.38),
        (-3.36, 2.02, -0.10, 3.08, -2.36, -3.06, -2.69),
        (-3.69, 1.85, -0.04, 3.09, -2.29, -3.30, -2.95),
        (-4.00, 1.69, -0.02, 2.95, -2.22, -3.53, -3.26),
        (-4.18, 1.62, -0.02, 2.68, -2.18, -3.72, -3.54),
        (-4.28, 1.59, -0.06, 2.21, -2.16, -3.94, -3.79),
        (-4.38, 1.58, -0.13, 1.67, -2.15, -4.15, -4.06),
        (-4.68, 1.6, -0.22, 1.42, -2.15, -4.60, -4.49),
        (-5.36, 1.72, -0.29, 1.31, -2.20, -5.36, -5.29),
        (-5.92, 2.04, -0.31, 1.37, -2.31, -5.92, -5.92),
        (-6.41, 2.95, -0.32, 1.63, -2.55, -6.41, -6.41),
        (-6.91, 4.62, -0.37, 1.98, -2.93, -6.91, -6.91),
        (-7.44, 6.29, -0.38, 2.31, -3.21, -7.44, -7.44),
        (-7.74, 6.75, -0.38, 2.42, -3.28, -7.74, -7.74),
        (-8.12, 6.81, -0.38, 2.48, -3.30, -8.12, -8.12),
        (-8.2, 6.76, -0.38, 2.45, -3.26, -8.2, -8.2),
    ]
)
profile[:, 1] *= (
    1
    + 0.04 * np.exp(-(((profile[:, 0] + 0.96) / 1.09) ** 2))
    - 0.063 * np.exp(-(((profile[:, 0] + 0.2) / 4.5) ** 2))
)
profile[:, 1] *= 1 - 0.064 * np.exp(-(((profile[:, 0] + 4.7) / 1.19) ** 2))
sections = CubicSpline(-profile[:, 0], profile[:, 1:])


def relief(x, y):
    """Model the changing planes of the face along the frontal sections."""
    a = abs(x)
    g = lambda u, v, w, h: bell(a - u, y - v, w, h)
    # Zygoma, brow arch, orbit, glabella, and the planes of the muzzle.
    z = 0.27 * g(1.57, -0.87, 0.84, 0.72) - 0.086 * g(1.95, -1.95, 0.58, 0.58)
    z += 0.105 * g(1.18, 0.62, 0.85, 0.32) - 0.28 * g(1.16, 0.01, 0.74, 0.38)
    z -= 0.09 * g(2.3, 0.65, 0.48, 0.77)
    z += 0.06 * g(0.2, 0.52, 0.30, 0.35) + 0.12 * g(0.79, -1.94, 0.9, 0.56)
    z += (
        0.065 * g(0.0, -2.65, 0.95, 0.7)
        - 0.049 * g(0, -3.236, 0.68, 0.264)
        + 0.085 * g(0, -3.62, 0.72, 0.38)
    )
    # Bridge broadens into a rounded nasal tip, alae and recessed nares.
    z += 0.18 * g(0, -0.32, 0.35, 0.87) + 0.415 * g(0, -1.16, 0.342, 0.72)
    z += 0.393 * g(0, -1.452, 0.329, 0.272) + 0.164 * g(0, -1.718, 0.143, 0.207)
    z += 0.298 * g(0.427, -1.59, 0.19, 0.195) - 0.197 * g(0.315, -1.681, 0.129, 0.083)
    z -= 0.077 * g(0.613, -1.58, 0.082, 0.186)
    z += 0.071 * g(0.129, -2.036, 0.087, 0.239) - 0.028 * g(0, -2.014, 0.087, 0.24)
    return z


def point_on_bust(section, angle):
    width, mid, front, back, side, nape = sections(-section)
    c = cos(angle)
    x = width * sin(angle)
    y = side + ((section if c > 0 else nape) - side) * abs(c) ** 1.53
    z = mid + ((front - mid) if c > 0 else (mid - back)) * c
    if c > 0:
        z += (
            (front - mid)
            * c
            * (1 - c * c)
            * (0.292 - 0.36 * smooth((-section - 1.37) / 2.8))
            * smooth((section + 4.8) / 1.8)
            * smooth((4 - section) / 2)
        )
        z += relief(x, y) * smooth(c * 2.5)
        # Sternomastoids, collarbones and the suprasternal dip.
        z += 0.12 * bell(abs(x) - 0.52 - 0.369 * (y + 6.78), y + 5.6, 0.218, 1.33)
        z += 0.13 * bell(abs(x) - 2.3, y + 7.62 - 0.158 * abs(x), 2.07, 0.15)
        z -= 0.16 * bell(x, y + 7.32, 0.45, 0.37)
    return x, y - 0.227 * smooth((y - 1.6) / 2.82), z


bust = Model()
# More edge density along the face centre for the alae and philtrum.
angles = np.r_[
    np.arange(0, 8) * 0.029,
    np.linspace(0.232, 1.36, 17, endpoint=False),
    np.linspace(1.36, pi, 12, endpoint=False),
]
angles = np.r_[-angles[:0:-1], angles, pi]
levels = np.r_[
    np.linspace(4.48, 4.12, 3, endpoint=False),
    np.linspace(4.12, 0.72, 12, endpoint=False),
    np.linspace(0.72, -0.72, 8, endpoint=False),
    np.linspace(-0.72, -1.92, 15, endpoint=False),
    np.linspace(-1.92, -3.42, 10, endpoint=False),
    np.linspace(-3.42, -4.0, 5, endpoint=False),
    [-4.09, -4.18, -4.24, -4.28, -4.33, -4.38, -4.48],
    np.linspace(-4.63, -6.4, 6, endpoint=False),
    np.linspace(-6.4, -7.74, 6, endpoint=False),
    -7.74,
    -7.90,
    -8.12,
    -8.20,
]
origin = int(np.argmin(abs(angles)))
patches = [(4, 18, 15, 23, "EyeL"), (-18, -4, 15, 23, "EyeR"), (-16, 16, 38, 48, "Mouth")]
grid = {}
for j, level in enumerate(levels):
    for i, angle in enumerate(angles):
        k = i - origin
        if not any(l < k < r and t < j < b for l, r, t, b, _ in patches):
            grid[k, j] = bust.point(point_on_bust(level, angle))
for j in range(1, len(levels)):
    for k in range(-origin, len(angles) - origin):
        prev = k - 1 if k > -origin else len(angles) - 1 - origin
        quad = [(prev, j), (k, j), (k, j - 1), (prev, j - 1)]
        if all(p in grid for p in quad) and not any(l < k <= r and t < j <= b for l, r, t, b, _ in patches):
            bust.faces.append([grid[p] for p in quad])
            bust.mats.append(0)
for j in (0, len(levels) - 1):
    bust.cap([grid[i - origin, j] for i in range(len(angles))], flip=j != 0)


def eyelid(angle, t, side):
    sign = 1 if side == "L" else -1
    u, v = cos(angle) * sign, sin(angle)
    arc = abs(v) ** 1.32
    x = 0.571 * u * (1 + 0.145 * t)
    y = 0.032 * u + arc * (0.224 if v >= 0 else -0.169)
    y += v * t * (0.174 if v >= 0 else 0.163)
    # Sphere-conforming margins with a shallow crease above the upper lid.
    z = max(2.68 + sqrt(max(0, 0.64**2 - x * x - y * y)), 3.006 - 0.245 * x) + 0.058
    z += (0.031 * bell(t - 0.25, 0, 0.32, 1) - 0.035 * bell(t - 0.888, 0, 0.2, 1)) * max(v, 0)
    z -= 0.039 * max(-v, 0) * smooth(t)
    z -= max(0, -t) * 0.37
    blink = arc * (-0.238 if v >= 0 else 0.155)
    f = 1 - max(t, 0) * 0.345
    wide = (0.125 if v >= 0 else -0.071) * arc * f
    squeeze = (-0.093 if v >= 0 else 0.114) * arc * f
    delta = {
        "eyeBlink" + side: (0, blink * f, 0.086 * arc * (1 + 0.427 * t)),
        "eyeWide" + side: (0, wide, -0.022 * arc),
        "eyeSquint" + side: (0, squeeze, 0.059 * arc),
    }
    return np.array([1.22 + x * sign, y, z]), delta


def lips(angle, t):
    u, v = cos(angle), sin(angle)
    arc = abs(v)
    upper = v >= 0
    d = abs(u)
    # Upper vermilion peaks are slightly wider than the philtrum.
    wave = 0.053 * bell(d - 0.26, 0, 0.17, 1) - 0.026 * bell(d - 0.61, 0, 0.2, 1)
    y0 = -2.67 + 0.044 * d * d + wave * 0.52
    height = (0.246 + 0.89 * wave if upper else -0.321 - 0.27 * wave) * arc**1.35
    x = 1.02 * u * (1 + 0.061 * t)
    y = y0 + (0.006 if upper else -0.006) * arc + height * max(0, t)
    z = 3.411 - 0.18 * x * x + 0.132 * arc * bell(t - 0.45, 0, 0.674, 1)
    z += 0.009 * arc * (1 if upper else 0) + 0.39 * min(0, t)
    z -= 0.058 * smooth((t - 0.86) / 0.44)
    aux = {}
    for sign, side in SIDES:
        active = smooth(0.5 + u * sign)
        aux["mouthSmile" + side] = (
            0.317 * sign * active,
            0.446 * active * (0.17 + 0.83 * d * d),
            -0.169 * active * d,
        )
        aux["mouthFrown" + side] = (
            -0.02 * sign * active,
            -0.36 * active * (0.27 + 0.73 * d * d),
            0.026 * active * d,
        )
        aux["mouthStretch" + side] = (0.226 * sign * active, 0.025 * active, -0.14 * active * d)
    aux["jawOpen"] = (0, -0.379 + (0.379 if upper else -0.735) * arc, -0.162 + 0.162 * v)
    aux["mouthPucker"] = (-0.44 * u, 0.055 * v, 0.173 - 0.08 * d)
    rolloff = 1 - 0.41 * smooth(t / 1.26)
    aux["mouthFunnel"] = (-0.32 * u, 0.36 * v * rolloff, 0.152)
    aux["mouthUpperUp"] = (0, 0.296 * arc * rolloff if upper else 0, -0.043 * arc if upper else 0)
    aux["mouthLowerDown"] = (
        0,
        -0.379 * arc * rolloff if not upper else 0,
        -0.044 * arc if not upper else 0,
    )
    aux["tongueOut"] = (0, -0.149 * arc * rolloff if not upper else 0.055 * arc, 0)
    # Widen and thin the vermilion as it stretches during the smile.
    for _, side in SIDES:
        dx, dy, dz = aux["mouthSmile" + side]
        aux["mouthSmile" + side] = dx, dy - height * 0.19 * max(t, 0), dz
    return np.array((x, y, z)), aux


# A narrow charcoal line at the upper lid and a muted lip border are
# embedded in the clay color, so they follow the actual deforming edge.
pigment = {}


def patch(left, right, top, bottom, name):
    # Half-edges follow the surface counterclockwise around an open window.
    rim = (
        [(i, top) for i in range(right, left, -1)]
        + [(left, j) for j in range(top, bottom)]
        + [(i, bottom) for i in range(left, right)]
        + [(right, j) for j in range(bottom, top, -1)]
    )
    mouth = name == "Mouth"
    last = [grid[p] for p in rim]
    steps = [(1.25, t) for t in (0.79, 0.555, 0.35, 0.166, 0)]
    steps += [(t, 0) for t in (1.01, 0.666, 0.294, 0, -0.143, -0.48)]
    for t, blend in steps:
        row = []
        for i, j in rim:
            # Rectilinear panel softly transitions into the concentric rings.
            a = (2 * i - left - right) / (right - left)
            b = (top + bottom - 2 * j) / (bottom - top)
            angle = atan2(b * sqrt(1 - a * a / 2), a * sqrt(1 - b * b / 2))
            if mouth:
                p, delta = lips(angle, t)
            else:
                p, delta = eyelid(angle, t, name[-1])
                if name == "EyeR":
                    p[0] -= 2.44
            target = np.array(bust.verts[grid[i, j]])
            q = p * (1 - blend) + target * blend
            if blend:
                sec = q[1]
                w = sections(-sec)[0]
                face = point_on_bust(sec, np.arcsin(np.clip(q[0] / w, -1, 1)))
                q[2] += (face[2] - q[2]) * sin(pi * blend) ** 1.2 * 0.87
            fade = 1 - smooth(blend)
            if mouth:
                # The jaw hinge carries the lower face down even off the lip.
                dy = -0.894 * smooth((-q[1] - 2.359) / 1.11)
                delta["jawOpen"] = np.array(delta["jawOpen"]) * fade + np.array((0, dy, dy * 0.27)) * (
                    1 - fade
                )
            row.append(
                bust.point(q, {n: np.array(d) * (1 if n == "jawOpen" else fade) for n, d in delta.items()})
            )
            if not blend:
                if mouth:
                    pigment[row[-1]] = 0.25 if t <= 0 else (0.568 if t <= 1.02 else 0.95)
                elif t <= 0:
                    pigment[row[-1]] = 0.113 if b >= 0 else 0.47
        bust.join(last, row)
        last = row
    if mouth:
        return row


for spec in patches:
    edge = patch(*spec)


def express(p, edits):
    x, y, z = p
    if z < 1.05:
        return
    a = abs(x)
    front = smooth((z - 1.05) / 0.9)
    side = "L" if x >= 0 else "R"
    g = lambda u, v, w, h: front * bell(a - u, y - v, w, h)
    inner = 0.27 * g(0.455, 0.656, 0.63, 0.308)
    outer = 0.29 * g(1.734, 0.73, 0.738, 0.341)
    down = 0.246 * g(0.76, 0.613, 0.794, 0.331)
    cheek = g(1.488, -0.862, 0.776, 0.65)
    if inner > 0.0005:
        edits["browInnerUp"] = (0, inner, 0.13 * inner)
    if outer > 0.0005:
        edits["browOuterUp" + side] = (0, outer, 0.13 * outer)
    if down > 0.0005:
        edits["browDown" + side] = (-0.23 * down * x, -down, 0.16 * down)
    if cheek > 0.001:
        edits["cheekSquint" + side] = (0.02 * x * cheek, 0.153 * cheek, 0.105 * cheek)
    if "jawOpen" not in edits and y < -2.26:
        hinge = smooth((-y - 2.359) / 1.11) * smooth((y + 5.84) / 1.435) * front
        edits["jawOpen"] = (0, -0.894 * hinge, -0.223 * hinge)
    sneer = g(0.492, -1.49, 0.413, 0.49)
    if sneer > 0.001:
        edits["noseSneer"] = (0.04 * x * sneer, 0.21 * sneer, 0.07 * sneer)


for v, e in zip(bust.verts, bust.tweaks):
    express(v, e)


# Relax the panel-to-loop transition across region boundaries. The
# aperture, nose, rolled rims and the under-jaw break keep their volume.
def relax(model):
    faces = np.array(model.faces)
    a, b = faces.ravel(), np.roll(faces, 1, axis=1).ravel()
    matrix = csr_matrix((np.ones(len(a)), (a, b)), shape=(len(model.verts),) * 2)
    matrix = matrix + matrix.T
    valence = np.asarray(matrix.sum(axis=1)).ravel()
    matrix = matrix.multiply((1 / valence)[:, None]).tocsr()
    points = np.array(model.verts)
    x, y, z = np.abs(points[:, 0]), points[:, 1], points[:, 2]
    eye = np.hypot((x - 1.22) / 0.688, y / 0.365)
    mouth = np.hypot(x / 1.125, (y + 2.664) / 0.405)
    mask = np.clip((np.minimum(eye, mouth) - 0.91) * 2.53, 0, 1)
    mask *= np.clip((z - 1.23) * 1.5, 0, 1)
    mask *= np.clip((1 - np.abs(y + 1.32) / 2.84) * 4, 0, 1)
    mask *= np.clip((x - 0.485) * 4, 0, 1)
    mask[np.array(edge)] = 0
    weight = 0.58 * mask[:, None]
    for _ in range(8):
        points += weight * (matrix @ points - points)
    model.verts = list(points)
    for name in KEYS[13:]:
        values = np.array([t.get(name, (0.0, 0.0, 0.0)) for t in model.tweaks])
        for _ in range(7):
            values += weight * (matrix @ values - values)
        for i in np.flatnonzero(np.max(abs(values), axis=1) > 0.00055):
            model.tweaks[i][name] = values[i]


relax(bust)
head = bust.build("Bust", [clay], KEYS)
anchors = {}
for sign, side in SIDES:
    for name, pos in dict(
        browInner=(0.546, 0.59, 3.56),
        browMid=(1.21, 0.756, 3.39),
        browOuter=(1.88, 0.66, 2.98),
        eyeUpper=(1.22, 0.255, 3.32),
        eyeLower=(1.22, -0.192, 3.32),
        cheek=(1.52, -0.93, 3.23),
        corner=(1.04, -2.63, 3.23),
        lipUpper=(0.52, -2.524, 3.536),
        lipLower=(0.52, -2.826, 3.53),
    ).items():
        anchors[name + side] = np.array(pos) * [sign, 1, 1]
anchors.update(
    nose=(0, -1.45, 4.175), chin=(0, -3.65, 3.17), lipUpper=(0, -2.55, 3.6), lipLower=(0, -2.826, 3.59)
)
coords = np.array(bust.verts)
head["anchors"] = {
    k: (coords[np.argmin(np.linalg.norm(coords - v, axis=1))] * INCH).tolist() for k, v in anchors.items()
}


# Broad cavity shading is painted into the clay in linear light. Bounds
# use smooth Gaussian falloffs so the shading remains seated on deformation.
def ambient(i, point):
    x, y, z = point
    if z < 1:
        return 1
    a = abs(x)
    g = lambda u, v, w, h: bell(a - u, y - v, w, h)
    shade = 1 - 0.38 * g(1.28, 0.18, 0.76, 0.326) - 0.067 * g(1.22, -0.284, 0.683, 0.278)
    shade -= 0.10 * g(1.38, 0.646, 0.726, 0.23)
    shade -= 0.14 * g(0.458, -0.825, 0.247, 0.719)
    shade -= 0.108 * g(0.314, -1.708, 0.291, 0.111) + 0.761 * g(0.337, -1.704, 0.147, 0.057)
    shade -= 0.227 * g(0.296, -2.695, 0.841, 0.321)
    shade -= 0.079 * g(0.955, -2.641, 0.168, 0.157)
    shade -= 0.175 * g(0.0, -3.12, 0.751, 0.219)
    shade -= 0.134 * g(0.0, -4.36, 1.94, 0.873)
    shade *= pigment.get(i, 1)
    return int(max(0.10, shade) * 48) / 48


colors = head.data.color_attributes.new(name="Cavity", type="BYTE_COLOR", domain="POINT")
for i, p in enumerate(bust.verts):
    tone = ambient(i, p)
    colors.data[i].color = (tone, tone, tone, 1)
uv_quads(head.data)


def eyeball(side, label):
    eye = Model()
    last = None
    for t in [
        0.13,
        0.211,
        0.29,
        0.42,
        0.441,
        0.52,
        0.67,
        0.84,
        1.02,
        1.24,
        1.47,
        1.75,
        2.02,
        2.29,
        2.56,
        2.85,
    ]:
        row = []
        for a in np.arange(24) * pi / 12:
            x = 0.64 * sin(t) * cos(a)
            y = 0.64 * sin(t) * sin(a)
            z = 2.68 + 0.64 * cos(t)
            row.append(eye.point((x + 1.22 * side, y, z)))
        if last:
            eye.join(last, row, mat=2 if t <= 0.211 else 1 if t <= 0.441 else 0, flip=True)
        else:
            eye.cap(row, mat=2)
        last = row
    eye.cap(last, flip=True)
    eye.build("Globe" + label, [white, iris, pupil], joint="Eye" + label)


def eyebrows(side, label):
    strip = Model()
    last = None
    for t in np.linspace(0, 1, 20):
        row = []
        for a in np.arange(6) * pi / 3:
            x = side * (0.435 + 1.671 * t)
            y = 0.573 + 0.169 * sin(t * pi * 0.86) - 0.053 * t * t
            y += 0.098 * (1 - 0.92 * t**3) * smooth(0.62 + t * 6) * sin(a)
            w = sections(-y)[0]
            z = point_on_bust(y, np.arcsin(x / w))[2] + 0.041 * cos(a)
            edits = {}
            express((x, y, z), edits)
            row.append(strip.point((x, y, z), edits))
        if last:
            strip.join(last, row, flip=side > 0)
        else:
            strip.cap(row, flip=side < 0)
        last = row
    strip.cap(row, flip=side > 0)
    strip.build("Arch" + label, [brow], ["browInnerUp", "browOuterUp" + label, "browDown" + label])


def outer_ear(side, label):
    auricle = Model()
    last = None
    for r, offset in [
        (0.12, -0.1),
        (0.52, -0.112),
        (0.86, -0.104),
        (1.0, -0.04),
        (1.0, 0.08),
        (0.93, 0.17),
        (0.84, 0.16),
        (0.76, 0.047),
        (0.65, 0.048),
        (0.531, 0.145),
        (0.36, 0.069),
        (0.3, 0.011),
        (0.13, -0.05),
    ]:
        row = []
        for angle in np.arange(24) * pi / 12:
            c, s = cos(angle), sin(angle)
            u = r * c * (0.499 + 0.09 * s)
            v = r * s * 1.012
            x = 2.642 + 0.39 * u + 0.131 * v + 0.82 * offset + 0.09 * smooth(0.3 - v)
            y = v - 0.702
            z = -0.19 - 0.218 * v - 0.84 * u + 0.475 * offset
            row.append(auricle.point((side * x, y, z)))
        if last:
            auricle.join(last, row, flip=side < 0)
        else:
            auricle.cap(row, flip=side > 0)
        last = row
    auricle.cap(row, flip=side < 0)
    auricle.build("Pinna" + label, [clay])


for sign, label in SIDES:
    eyeball(sign, label)
    eyebrows(sign, label)
    outer_ear(sign, label)


def crowns(upper):
    model = Model()
    for sign, _ in SIDES:
        for i, x in enumerate(
            [0.157, 0.448, 0.701, 0.937, 1.127] if upper else [0.157, 0.448, 0.701, 0.905]
        ):
            base = -2.756 if upper else -2.794
            width = [0.158, 0.131, 0.127, 0.122, 0.115, 0.115][i]
            last = None
            for h, scale in [
                (0, 0.64),
                (0.031, 0.905),
                (0.077, 0.995),
                (0.354 if upper else 0.171, 1),
                (0.469 if upper else 0.253, 0.68),
            ]:
                row = []
                for a in np.arange(12) * pi / 6:
                    u = x + 0.997 * width * oval(sin(a), 0.69) * sign
                    z = 2.949 - 0.443 * u * u + 0.155 * scale * oval(cos(a), 0.75)
                    if not upper:
                        z -= 0.086 + 0.185 * abs(u) ** 2 + 0.21 * h
                    y = base + (h + 0.055 * x * x) * (1 if upper else -1)
                    edits = {} if upper else {"jawOpen": (0, -1.042, -0.298)}
                    row.append(model.point((sign * u, y, z), edits))
                if last:
                    model.join(last, row, flip=not upper)
                else:
                    model.cap(row, flip=upper)
                last = row
            model.cap(last, flip=not upper)
    model.build("UpperTeeth" if upper else "LowerTeeth", [enamel], () if upper else ["jawOpen"])


crowns(True)
crowns(False)
# The mouth well shares the last lip loop. It rolls inward behind the
# upper teeth, narrowing toward the throat rather than passing the cheeks.
inside = Model()
last = None
for t in [0, 1]:
    row = []
    for i in edge:
        x, y, z = bust.verts[i]
        dx = x * (1 - 0.427 * t * t)
        dy = y + (y + 2.665) * t
        dz = z * (1 - t) + (1.857 - 0.245 * x * x) * t
        edits = {k: np.array(d) * [1 - 0.507 * t, 1, 1 - t] for k, d in bust.tweaks[i].items()}
        row.append(inside.point((dx, dy, dz), edits))
    if last:
        inside.join(last, row)
    last = row
inside.cap(last)
inside.build("MouthWell", [shadow], KEYS[13:])

lingual = Model()
last = None
for t in np.linspace(0, 1, 14):
    row = []
    for a in np.arange(18) * pi / 9:
        width = (0.606 + 0.015 * cos(t * pi)) * sqrt(1 - t**11 * 0.956)
        x = width * cos(a)
        h = 0.234 * sin(a) * (1 - 0.22 * t) * sqrt(1 - 0.925 * t**10) - 0.046 * bell(x, 0, 0.14, 1)
        y, z = -2.921 + h, 2.249 + 0.526 * t
        row.append(
            lingual.point(
                (x, y, z),
                {"jawOpen": (0, -1.117, -0.17), "tongueOut": (0, (0.806 - 1.138 * t**3) * t, 1.339 * t)},
            )
        )
    if last:
        lingual.join(last, row)
    else:
        lingual.cap(row, flip=True)
    last = row
lingual.cap(last)
lingual.build("Tongue", [tongue], ["jawOpen", "tongueOut"])

# The source file remains in the sitter's neutral pose with the editable
# shape-key mesh active. All meshes, including poles and end caps, are quads.
for obj in bpy.data.objects:
    if obj.type == "MESH":
        assert all(len(f.vertices) == 4 for f in obj.data.polygons)
        assert not obj.data.validate(verbose=True)
bpy.context.scene.unit_settings.system = "IMPERIAL"
bpy.context.view_layer.objects.active = head
head.select_set(True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT.with_suffix(".blend")))
bpy.ops.export_scene.gltf(
    filepath=str(OUT.with_suffix(".glb")),
    export_animations=False,
    export_vertex_color="ACTIVE",
    export_extras=True,
    export_texcoords=True,
    export_tangents=False,
    export_try_sparse_sk=False,
    export_try_omit_sparse_sk=False,
    export_morph=True,
    export_morph_normal=True,
    export_morph_tangent=False,
)
