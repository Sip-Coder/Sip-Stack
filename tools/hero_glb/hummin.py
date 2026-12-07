"""Build Hummin's new articulated robot and display meshes in Blender."""

from math import cos, pi, sin

import bpy
from mathutils import Vector


def material(name, hex_color, roughness, metallic=0, emissive=0):
    srgb = [int(hex_color[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    linear = tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in srgb)
    value = (*linear, 1)
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    result.use_backface_culling = True
    result.diffuse_color = value
    surface = result.node_tree.nodes['Principled BSDF']
    surface.inputs['Base Color'].default_value = value
    surface.inputs['Metallic'].default_value = metallic
    surface.inputs['Roughness'].default_value = roughness
    if emissive:
        surface.inputs['Emission Color'].default_value = value
        surface.inputs['Emission Strength'].default_value = emissive
    return result


COATINGS = {
    'enamel': ('Warm ivory ceramic', 'E2D8C9', .29, .27),
    'seam': ('Recessed seam', '887C73', .47, .33),
    'gasket': ('Graphite rubber', '272D35', .68, .12),
    'gunmetal': ('Gunmetal drive', '495260', .32, .63),
    'silver': ('Brushed silver', 'B4B8BD', .33, .56),
    'glass': ('Black OLED glass', '08111D', .14, .15),
    'cyan': ('Cyan phosphor', '20BCEC', .31, .03, 1.85),
    'pink': ('Heart phosphor', 'F1648E', .31, .02, 1.25),
    'wool': ('Honey knitted wool', 'B6814E', .89, 0),
    'wool_edge': ('Raised scarf yarn', 'D0A068', .87, 0),
    'denim': ('Dark indigo denim', '303844', .88, 0),
    'denim_pocket': ('Indigo pocket', '36404D', .86, 0),
    'thread': ('Denim topstitch', '9F7348', .82, 0),
    'leather': ('Chestnut leather', '694528', .58, .03),
    'flap': ('Burnished leather', '895634', .58, .03),
    'brass': ('Antique brass', 'D7A252', .34, .61),
    'gold': ('Grape embroidery', 'E4AD60', .76, 0),
}


def signed_power(value, exponent):
    return abs(value) ** exponent * (-1 if value < 0 else 1)


def ring_faces(length, sides, closed=True):
    faces = []
    for i in range(length if closed else length - 1):
        lower = i * sides
        upper = ((i + 1) % length) * sides
        for j in range(sides):
            k = (j + 1) % sides
            faces.append((lower + j, lower + k, upper + k, upper + j))
    if not closed:
        faces.extend((tuple(reversed(range(sides))), tuple(range((length - 1) * sides, length * sides))))
    return faces


class Robot:
    def __init__(self, root, crown):
        self.root = root
        self.scale = crown / 1.473
        self.origins = {root: Vector((0, 0, 0))}
        self.batches = {}
        self.materials = {key: material(*value) for key, value in COATINGS.items()}

    def joint(self, name, parent, position):
        obj = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(obj)
        obj.parent = parent
        offset = Vector(position)
        obj.location = (offset - self.origins[parent]) * self.scale
        self.origins[obj] = offset
        return obj

    def add(self, parent, coating, vertices, faces, smooth=True):
        batch = self.batches.setdefault(parent, {}).setdefault(coating, ([], [], []))
        points, polygons, smoothing = batch
        start = len(points)
        origin = self.origins[parent]
        points.extend((Vector(v) - origin) * self.scale for v in vertices)
        polygons.extend(tuple(start + i for i in face) for face in faces)
        smoothing.extend([smooth] * len(faces))

    def build(self):
        for parent, batches in self.batches.items():
            points, faces, slots, smooth = [], [], [], []
            for index, (vertices, polygons, normals) in enumerate(batches.values()):
                start = len(points)
                points.extend(vertices)
                faces.extend(tuple(start + i for i in face) for face in polygons)
                slots.extend([index] * len(polygons))
                smooth.extend(normals)
            mesh = bpy.data.meshes.new(parent.name + ' mesh')
            mesh.from_pydata(points, [], faces)
            obj = bpy.data.objects.new(parent.name + '.Panels', mesh)
            bpy.context.collection.objects.link(obj)
            obj.parent = parent
            for key in batches:
                mesh.materials.append(self.materials[key])
            for face, slot, use_smooth in zip(mesh.polygons, slots, smooth):
                face.material_index = slot
                face.use_smooth = use_smooth
            mesh.update()

    def loft(self, parent, coating, a, b, profile, sides=16, exponent=1):
        first, final = Vector(a), Vector(b)
        axis = (final - first).normalized()
        guide = Vector((0, 1, 0)) if abs(axis.y) < .98 else Vector((0, 0, 1))
        side = guide.cross(axis).normalized()
        depth = axis.cross(side)
        points = []
        for t, radius_x, radius_y in profile:
            center = first.lerp(final, t)
            for i in range(sides):
                angle = 2 * pi * i / sides
                points.append(center + side * (signed_power(cos(angle), exponent) * radius_x)
                              + depth * (signed_power(sin(angle), exponent) * radius_y))
        self.add(parent, coating, points, ring_faces(len(profile), sides, closed=False))

    def shell(self, parent, coating, center, radii, sides=16, exponent=.9):
        x, y, z = center
        rx, ry, rz = radii
        profile = [(0, .07), (.06, .45), (.17, .82), (.32, .97), (.5, 1),
                   (.68, .97), (.83, .82), (.94, .45), (1, .07)]
        self.loft(parent, coating, (x, y, z - rz), (x, y, z + rz),
                  [(t, rx * f, ry * f) for t, f in profile], sides, exponent)

    def rounded_box(self, parent, coating, center, radii, sides=16):
        x, y, z = center
        rx, ry, rz = radii
        profile = [(0, .74), (.04, .9), (.15, 1), (.85, 1), (.96, .9), (1, .74)]
        self.loft(parent, coating, (x, y, z - rz), (x, y, z + rz),
                  [(t, rx * f, ry * f) for t, f in profile], sides, .42)

    def tube(self, parent, coating, path, radii, sides=6, closed=False, flatten=1):
        path = [Vector(point) for point in path]
        points = []
        for i, (point, radius) in enumerate(zip(path, radii)):
            previous = path[(i - 1) % len(path)] if closed else path[max(0, i - 1)]
            following = path[(i + 1) % len(path)] if closed else path[min(len(path) - 1, i + 1)]
            axis = (following - previous).normalized()
            guide = Vector((0, 1, 0)) if abs(axis.y) < .97 else Vector((1, 0, 0))
            transverse = guide.cross(axis).normalized()
            along_depth = axis.cross(transverse)
            for j in range(sides):
                angle = 2 * pi * j / sides
                points.append(point + transverse * (cos(angle) * radius)
                              + along_depth * (sin(angle) * radius * flatten))
        self.add(parent, coating, points, ring_faces(len(path), sides, closed))


HELMET = (
    (-.172, .037, .034), (-.166, .096, .067), (-.147, .159, .112),
    (-.115, .192, .148), (-.077, .219, .166), (-.028, .229, .174),
    (.025, .228, .171), (.080, .218, .160), (.120, .191, .135),
    (.153, .146, .101), (.173, .086, .065), (.179, .029, .032),
)
HELMET_EXPONENT = .79


def visor_depth(x, z):
    for low, high in zip(HELMET, HELMET[1:]):
        if z <= high[0]:
            factor = (z - low[0]) / (high[0] - low[0])
            rx = low[1] + factor * (high[1] - low[1])
            ry = low[2] + factor * (high[2] - low[2])
            break
    else:
        rx, ry = HELMET[-1][1:]
    p = HELMET_EXPONENT
    return -.023 - ry * max(0, 1 - abs(x / rx) ** (2 / p)) ** (p / 2)


def face_patch(bot, parent, coating, z_head, half_width, z_min, z_max, depth):
    rows = (-1, -.96, -.88, -.72, -.48, -.24, 0, .24, .48, .72, .88, .96, 1)
    samples = 24
    points, quads = [], []
    for v in rows:
        corner = max(0, (abs(v) - .73) / .27)
        width = half_width * (1 - .12 * corner ** 2)
        for step in range(samples + 1):
            u = 2 * step / samples - 1
            z = z_min + (z_max - z_min) * (v + 1) / 2 - .01 * v * u ** 4
            x = u * width
            points.append((x, visor_depth(x, z) - depth, z_head + z))
    stride = samples + 1
    for row in range(len(rows) - 1):
        for col in range(samples):
            index = row * stride + col
            quads.append((index, index + 1, index + stride + 1, index + stride))
    bot.add(parent, coating, points, quads)


def helmet(bot, chest):
    z_head = 1.294
    head = bot.joint('Head', chest, (0, -.023, 1.128))
    bot.loft(head, 'enamel', (0, -.023, z_head - .172), (0, -.023, z_head + .179),
             [((z + .172) / .351, rx, ry) for z, rx, ry in HELMET], 40, HELMET_EXPONENT)
    face_patch(bot, head, 'silver', z_head, .201, -.114, .103, .005)
    face_patch(bot, head, 'gasket', z_head, .195, -.110, .099, .008)
    face_patch(bot, head, 'glass', z_head, .19, -.105, .094, .0108)

    # Neck rings give the tilt a mechanical hinge with a fixed center.
    for offset in (0, .012, .024):
        bot.shell(chest, 'gunmetal', (0, -.015, 1.107 + offset), (.061, .053, .009), 14)
    for sign in (-1, 1):
        y, z = -.012, z_head - .015
        a, b = (sign * .203, y, z), (sign * .278, y, z)
        receiver = [(0, .065, .067), (.15, .076, .075), (.47, .075, .074),
                    (.84, .063, .065), (1, .054, .055)]
        bot.loft(head, 'gasket', a, b, receiver, 24)
        bot.loft(head, 'silver', (sign * .23, y, z), (sign * .269, y, z),
                 [(0, .072, .073), (.26, .074, .075), (.83, .066, .067), (1, .062, .063)], 24)
        light = [(sign * (.276 + .006 * cos(2 * pi * i / 24)),
                  y + .059 * cos(2 * pi * i / 24), z + .060 * sin(2 * pi * i / 24))
                 for i in range(24)]
        bot.tube(head, 'cyan', light, [.0064] * 24, 6, True)
        bot.loft(head, 'gunmetal', (sign * .272, y, z), (sign * .281, y, z),
                 [(0, .048, .049), (.62, .047, .048), (1, .04, .041)], 20)
        bot.shell(head, 'silver', (sign * .282, y, z), (.005, .023, .023), 10)
        for x, z0 in ((.145, -.125), (.139, .114)):
            if z0 > 0:
                continue
            x *= sign
            bot.shell(head, 'gunmetal', (x, visor_depth(x, z0) - .003, z_head + z0),
                      (.006, .003, .006), 8)

    # One expressive screen. The alternate glyphs are separate nodes so a
    # viewer can select an expression without needing a texture or shader.
    def path_for(points):
        return [(x, visor_depth(x, z) - .016, z_head + z) for x, z in points]

    def stroke(node, points, width, coating='cyan'):
        bot.tube(node, coating, path_for(points),
                 [width * (.49 + .51 * sin(pi * i / (len(points) - 1)) ** .32)
                  for i in range(len(points))], 6, flatten=.49)

    for name in ('Happy', 'Wink', 'Heart', 'Thinking'):
        variant = bot.joint('Visor' + name, head, (0, -.023, z_head))
        if name != 'Happy':
            # A tiny rest scale keeps alternate glyphs behind the visor and
            # preserves their child transforms through the glTF export.
            variant.scale = (.001, .001, .001)
        for sign in (-1, 1):
            eye = sign * .081
            if name == 'Heart':
                coords = []
                for i in range(25):
                    angle = -2 * pi * i / 24
                    x = eye + .00178 * 16 * sin(angle) ** 3
                    z = .010 + .00174 * (13 * cos(angle) - 5 * cos(2 * angle)
                                          - 2 * cos(3 * angle) - cos(4 * angle))
                    coords.append((x, z))
                bot.add(variant, 'pink', path_for(coords[:-1]), [tuple(range(24))], False)
                continue
            eye_shape = []
            for i in range(13):
                u = 2 * i / 12 - 1
                if name == 'Thinking' or (name == 'Wink' and sign == 1):
                    z = .009 + .010 * (1 - u * u) + .005 * u * sign
                else:
                    z = .004 + .024 * (1 - u * u)
                eye_shape.append((eye + .030 * u, z))
            stroke(variant, eye_shape, .0064)
        if name == 'Thinking':
            for x in (-.017, 0, .017):
                z = -.048
                bot.shell(variant, 'cyan', (x, visor_depth(x, z) - .014, z_head + z),
                          (.0038, .002, .0038), 8)
        else:
            width = .022 if name == 'Happy' else .027
            stroke(variant, [(width * u / 5, -.049 + .013 * (u / 5) ** 2)
                             for u in range(-5, 6)], .0035, 'pink' if name == 'Heart' else 'cyan')
    return head


CHEST = (
    (.694, .087, .080), (.711, .111, .095), (.747, .139, .112),
    (.816, .150, .124), (.897, .156, .127), (.962, .158, .113),
    (1.007, .133, .090), (1.033, .097, .073), (1.041, .062, .052),
)


def chest_front(x, z):
    for lower, upper in zip(CHEST, CHEST[1:]):
        if z <= upper[0]:
            t = max(0, (z - lower[0]) / (upper[0] - lower[0]))
            rx = lower[1] + (upper[1] - lower[1]) * t
            ry = lower[2] + (upper[2] - lower[2]) * t
            break
    else:
        rx, ry = CHEST[-1][1:]
    # The cloth wraps only part of the side of the chest.
    return .014 - ry * max(.24, 1 - (x / rx) ** 2.5 if x >= 0 else 1 - (-x / rx) ** 2.5) ** .39


def chassis(bot, parent):
    pelvis = bot.joint('Pelvis', parent, (0, 0, .659))
    chest = bot.joint('Chest', pelvis, (0, .014, .764))
    bot.shell(pelvis, 'gasket', (0, .013, .672), (.109, .086, .073), 16, .76)
    bot.loft(pelvis, 'enamel', (0, .008, .625), (0, .008, .733),
             [(0, .071, .068), (.23, .109, .085), (.59, .129, .096),
              (.86, .128, .094), (1, .09, .069)], 20, .61)
    bot.loft(chest, 'enamel', (0, .014, CHEST[0][0]), (0, .014, CHEST[-1][0]),
             [((z - CHEST[0][0]) / (CHEST[-1][0] - CHEST[0][0]), x, y) for z, x, y in CHEST],
             24, .8)
    bot.shell(chest, 'gasket', (0, -.015, 1.053), (.071, .058, .066), 18)
    bot.rounded_box(chest, 'gunmetal', (0, .131, .894), (.071, .028, .115))
    bot.rounded_box(chest, 'enamel', (0, .153, .896), (.060, .020, .101))
    bot.rounded_box(chest, 'gasket', (0, .173, .897), (.032, .007, .070), 12)
    bot.rounded_box(chest, 'cyan', (0, .180, .902), (.0065, .004, .048), 10)
    for sign in (-1, 1):
        bot.shell(chest, 'gunmetal', (sign * .051, .173, .956), (.005, .003, .005), 8)
        bot.shell(chest, 'gasket', (sign * .142, .016, 1.002), (.041, .049, .044), 12)
    return pelvis, chest


def sleeves_and_hands(bot, chest, sign, side):
    shoulder_pos = (sign * .168, .008, 1.002)
    elbow_pos = (sign * .229, -.003, .852)
    wrist_pos = (sign * .252, -.013, .692)
    shoulder = bot.joint('UpperArm.' + side, chest, shoulder_pos)
    elbow = bot.joint('LowerArm.' + side, shoulder, elbow_pos)
    wrist = bot.joint('Hand.' + side, elbow, wrist_pos)

    bot.shell(shoulder, 'gasket', shoulder_pos, (.047, .048, .053), 12)
    bot.shell(shoulder, 'enamel', (sign * .184, .002, .984), (.061, .058, .066), 17, .69)
    bot.loft(shoulder, 'gasket', (sign * .184, .005, .964), (sign * .226, -.002, .857),
             [(0, .03, .03), (.15, .042, .037), (1, .033, .032)], 12)
    bot.loft(shoulder, 'enamel', (sign * .194, .003, .962), (sign * .226, -.004, .877),
             [(0, .027, .029), (.15, .042, .046), (.51, .047, .046),
              (.85, .039, .039), (1, .028, .028)], 16, .76)
    bot.shell(elbow, 'gasket', elbow_pos, (.041, .041, .039), 14)
    bot.shell(elbow, 'silver', (sign * .261, -.008, .854), (.011, .024, .025), 12)
    bot.shell(elbow, 'gunmetal', (sign * .270, -.009, .854), (.006, .012, .013), 10)
    bot.loft(elbow, 'enamel', (sign * .237, -.006, .831), (sign * .253, -.018, .707),
             [(0, .028, .029), (.13, .042, .042), (.43, .045, .046),
              (.79, .034, .033), (1, .027, .026)], 16, .66)
    bot.shell(wrist, 'gasket', (sign * .252, -.014, .694), (.024, .026, .018), 12)
    bot.rounded_box(wrist, 'enamel', (sign * .254, -.020, .657), (.030, .020, .032), 12)
    for i in range(4):
        x = sign * (.234 + i * .0126)
        top = .641 - .003 * abs(1 - i)
        bottom = top - (.029 if i in (1, 2) else .024)
        bot.loft(wrist, 'gasket', (x, -.023, bottom), (x, -.019, top),
                 [(0, .0048, .0050), (.19, .0063, .0065), (.77, .0059, .0068),
                  (1, .0045, .0045)], 8)
        bot.shell(wrist, 'enamel', (x, -.025, top - .0098), (.0048, .0037, .0097), 8)
    bot.loft(wrist, 'gasket', (sign * .214, -.031, .636), (sign * .234, -.024, .666),
             [(0, .004, .004), (.2, .008, .007), (.72, .010, .009), (1, .006, .006)], 8)
    return shoulder, elbow, wrist


def boots_and_legs(bot, pelvis, sign, side):
    hip_pos = (sign * .084, .012, .662)
    knee_pos = (sign * .098, -.006, .408)
    ankle_pos = (sign * .106, .010, .133)
    hip = bot.joint('UpperLeg.' + side, pelvis, hip_pos)
    knee = bot.joint('LowerLeg.' + side, hip, knee_pos)
    ankle = bot.joint('Foot.' + side, knee, ankle_pos)
    x = sign * .101

    bot.shell(hip, 'gasket', hip_pos, (.063, .066, .058), 16)
    bot.loft(hip, 'enamel', (sign * .084, .010, .631), (x, .002, .448),
             [(0, .048, .054), (.11, .070, .064), (.36, .068, .068), (.74, .058, .057),
              (.91, .053, .048), (1, .044, .041)], 18, .78)
    bot.shell(knee, 'gasket', knee_pos, (.044, .055, .053), 16, .76)
    bot.rounded_box(knee, 'silver', (sign * .098, -.050, .408), (.026, .012, .026), 12)
    bot.loft(knee, 'enamel', (x, .004, .373), (sign * .106, .016, .158),
             [(0, .040, .042), (.13, .060, .058), (.32, .063, .062), (.58, .055, .050),
              (.91, .044, .042), (1, .036, .035)], 18, .75)
    x = sign * .106
    bot.shell(ankle, 'gasket', ankle_pos, (.040, .045, .031), 14)
    y = -.030
    bot.loft(ankle, 'gasket', (x, y, 0), (x, y, .034),
             [(0, .067, .104), (.23, .074, .110), (.77, .076, .108),
              (1, .070, .104)], 24, .58)
    bot.loft(ankle, 'enamel', (x, y, .026), (x, y + .031, .141),
             [(0, .072, .104), (.17, .074, .106), (.42, .072, .099), (.62, .065, .085),
              (.85, .048, .056), (1, .038, .045)], 24, .65)
    strip = []
    for i in range(15):
        angle = pi * (1 + i / 14)
        z = .039 + .008 * cos(angle)
        strip.append((x + .073 * signed_power(cos(angle), .59),
                      y - .002 + .106 * signed_power(sin(angle), .61), z))
    bot.tube(ankle, 'cyan', strip, [.0037] * len(strip), 5)
    return hip, knee, ankle


def apron(bot, chest):
    bib = ((.575, .113), (.584, .126), (.615, .128), (.648, .128), (.704, .124),
           (.745, .121), (.811, .105), (.875, .080), (.943, .071), (.957, .063))

    def position(u, z, width, edge=0):
        x = width * u
        drape = -.137 + .020 * u ** 2 - .010 * max(0, (.74 - z) / .165)
        t = max(0, min(1, (z - .745) / .130))
        y = drape * (1 - t) + (chest_front(x, z) - .018) * t
        wrinkle = .003 * sin(2.8 * u + 9 * z) * (1 - abs(u)) * sin(pi * (z - .575) / .382)
        return x, y + wrinkle - edge, z

    across = 16
    points = [position(2 * i / across - 1, z, width)
              for z, width in bib for i in range(across + 1)]
    faces = []
    for j in range(len(bib) - 1):
        for i in range(across):
            k = j * (across + 1) + i
            faces.append((k, k + 1, k + across + 2, k + across + 1))
    bot.add(chest, 'denim', points, faces)
    for sign in (-1, 1):
        seam = [position(.94 * sign, z, width, .0012) for z, width in bib]
        bot.tube(chest, 'thread', seam, [.0017] * len(seam), 5)
        # Strap ends are stitched to the bib and continue over the shoulders.
        sling = [(sign * .065, -.128, .944), (sign * .084, -.112, .980),
                 (sign * .093, -.074, 1.017), (sign * .100, -.030, 1.046),
                 (sign * .104, .026, 1.047),
                 (sign * .104, .065, 1.017), (sign * .103, .103, .971),
                 (sign * .094, .123, .875), (sign * .09, .116, .734)]
        bot.tube(chest, 'leather', sling, [.011] * len(sling), 6, flatten=.46)
        bot.rounded_box(chest, 'brass', (sign * .065, -.134, .947), (.008, .003, .009), 10)

    hem = [position(i / 6, .582, .121, .0012) for i in range(-6, 7)]
    bot.tube(chest, 'thread', hem, [.0016] * len(hem), 5)
    pocket_rows = ((.606, .049), (.614, .065), (.633, .068), (.689, .070))
    pocket_points = [position(u * width / .128, z, .128, .006)
                     for z, width in pocket_rows for u in (-1, -.50, 0, .50, 1)]
    pocket_faces = [(i, i + 1, i + 6, i + 5) for i in range(14) if i % 5 != 4]
    bot.add(chest, 'denim_pocket', pocket_points, pocket_faces)
    stitch = [pocket_points[i] for i in (15, 10, 5, 0, 1, 2, 3, 4, 9, 14, 19)]
    bot.tube(chest, 'thread', stitch, [.0016] * len(stitch), 5)
    bot.tube(chest, 'thread', pocket_points[15:], [.0014] * 5, 5)

    for row, count in enumerate((3, 3, 2, 1)):
        for col in range(count):
            x = (col - (count - 1) / 2) * .013
            z = .898 - row * .011
            bot.shell(chest, 'gold', (x, chest_front(x, z) - .023, z), (.006, .0038, .006), 8)
    bot.tube(chest, 'gold', [(0, -.131, .901), (.002, -.130, .916), (.014, -.126, .924)],
             [.002] * 3, 5)
    bot.add(chest, 'gold', [(0, -.132, .912), (-.015, -.131, .924), (-.026, -.128, .916),
                            (-.015, -.133, .909)], [(0, 1, 2, 3)], False)

    belt_z = .726
    belt = []
    for i in range(28):
        angle = 2 * pi * i / 28
        front = sin(angle)
        depth = -.151 * (-front) ** .40 if front < 0 else .112 * front
        belt.append((.146 * cos(angle), .001 + depth, belt_z))
    bot.tube(chest, 'leather', belt, [.0097] * len(belt), 8, True, .67)
    bot.rounded_box(chest, 'brass', (0, -.160, belt_z), (.018, .006, .011), 12)
    bot.rounded_box(chest, 'leather', (0, -.166, belt_z), (.012, .0025, .006), 12)
    bot.tube(chest, 'brass', [(-.010, -.170, belt_z), (.007, -.170, belt_z)], [.00165, .00165], 6)

    for sign in (-1, 1):
        x = sign * .125
        bot.rounded_box(chest, 'leather', (x, -.079, .683), (.034, .028, .052), 12)
        bot.rounded_box(chest, 'flap', (x, -.091, .716), (.035, .027, .020), 12)
        rim = [(x - .026, -.107, .686), (x - .026, -.111, .654),
               (x - .017, -.115, .642), (x + .016, -.115, .642),
               (x + .027, -.110, .656), (x + .027, -.106, .686)]
        bot.tube(chest, 'thread', rim, [.0014] * len(rim), 5)
        bot.rounded_box(chest, 'brass', (x, -.119, .708), (.008, .0035, .009), 8)
        bot.rounded_box(chest, 'leather', (x, -.123, .708), (.0047, .0023, .0048), 8)


def scarf(bot, chest):
    center = (0, -.012, 1.075)
    for level, radius, z_tip in ((0, .023, .001), (1, .021, .013), (2, .018, .026)):
        loops = 36
        centers = []
        for i in range(loops):
            angle = 2 * pi * i / loops
            centers.append((center[0] + (.091 + .004 * level) * cos(angle),
                            center[1] + (.062 + .003 * level) * sin(angle),
                            center[2] + z_tip + (.018 + .002 * level) * sin(angle + .19 * level)
                            + .005 * cos(2 * angle + .6 * level)))
        bot.tube(chest, 'wool', centers, [radius] * len(centers), 8, True)
        raised = [(x * 1.14, center[1] + (y - center[1]) * 1.21, z + .002)
                  for x, y, z in centers]
        bot.tube(chest, 'wool_edge', raised, [.0017] * len(centers), 5, True)

    pivot = bot.joint('Scarf', chest, (.104, -.041, 1.090))
    rows = ((.104, -.047, 1.09, .023), (.105, -.067, 1.063, .032),
            (.112, -.077, 1.038, .032), (.122, -.095, 1.011, .036),
            (.134, -.109, .982, .038), (.148, -.117, .950, .036),
            (.153, -.099, .912, .034), (.158, -.080, .878, .035),
            (.164, -.073, .841, .035))
    columns = 12

    def point(row, width):
        x, y, z, half_width = row
        relief = .009 * cos(width * pi * 1.3) + .005 * sin(width * pi * 3)
        return x + half_width * width, y - relief, z + .007 * width

    surface = [point(row, 2 * i / columns - 1) for row in rows for i in range(columns + 1)]
    quads = []
    for j in range(len(rows) - 1):
        for i in range(columns):
            k = j * (columns + 1) + i
            quads.append((k + columns + 1, k + columns + 2, k + 1, k))
    ones = len(surface)
    surface.extend((x, y + .008, z) for x, y, z in surface[:ones])
    quads.extend(tuple(ones + i for i in reversed(face)) for face in quads[:])
    for index in (0, columns):
        for j in range(len(rows) - 1):
            v = j * (columns + 1) + index
            w = v + columns + 1
            quads.append((v, w, w + ones, v + ones) if index else (w, v, v + ones, w + ones))
    for j in (0, len(rows) - 1):
        for i in range(columns):
            v = j * (columns + 1) + i
            quads.append((v, v + ones, v + 1 + ones, v + 1) if j else
                         (v + 1, v + 1 + ones, v + ones, v))
    bot.add(pivot, 'wool', surface, quads)
    for i in range(-4, 5):
        width = i / 4
        stripe = [(x, y - .001, z) for x, y, z in [point(row, width) for row in rows]]
        bot.tube(pivot, 'wool_edge', stripe, [.0011] * len(rows), 5)
        x, y, z = stripe[-1]
        length = .020 + .0037 * sin(i * 1.2)
        bot.tube(pivot, 'wool_edge', [(x, y, z), (x + .0038 * width, y - .002, z - length * .56),
                    (x + .0052 * width, y - .003, z - length)], [.0020, .0018, .0012], 5)
    return pivot


def create_hummin(parent, crown=1.473):
    """Create the body, articulated transform nodes and the four visor faces."""
    bot = Robot(parent, crown)
    pelvis, chest = chassis(bot, parent)
    head = helmet(bot, chest)
    apron(bot, chest)
    secondary = scarf(bot, chest)
    rig = dict(pelvis=pelvis, chest=chest, head=head, hair=secondary)
    for sign, side in ((1, 'l'), (-1, 'r')):
        shoulder, elbow, wrist = sleeves_and_hands(bot, chest, sign, side.upper())
        hip, knee, foot = boots_and_legs(bot, pelvis, sign, side.upper())
        for key, joint in (('upper_arm', shoulder), ('lower_arm', elbow), ('hand', wrist),
                           ('upper_leg', hip), ('lower_leg', knee), ('foot', foot)):
            rig[f'{key}_{side}'] = joint
    bot.build()
    return rig
