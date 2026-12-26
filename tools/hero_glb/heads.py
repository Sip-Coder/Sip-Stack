"""Original stylized heads and swept hair, built from editable Blender mesh sections."""

from math import cos, exp, pi, sin, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import bpy


def rgb(swatch):
    """Convert an sRGB swatch to a Blender linear color."""
    channels = [int(swatch[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in channels)


def surface(name, swatch, roughness=.55, metallic=0, vertex_color=False):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    material.use_backface_culling = True
    color = (*rgb(swatch), 1)
    material.diffuse_color = color
    shader = material.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metallic
    if vertex_color:
        attribute = material.node_tree.nodes.new('ShaderNodeVertexColor')
        attribute.layer_name = 'Complexion'
        material.node_tree.links.new(attribute.outputs['Color'], shader.inputs['Base Color'])
    return material


def pivot(name, parent, position):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.parent = parent
    obj.location = position
    return obj


class Sections:
    """Batch disconnected shells so each shade exports as one primitive."""

    def __init__(self):
        self.points = []
        self.faces = []
        self.slots = []

    def add(self, points, faces, slot=0):
        start = len(self.points)
        self.points.extend(points)
        self.faces.extend(tuple(start + index for index in face) for face in faces)
        self.slots.extend([slot] * len(faces))

    def mesh(self, name, parent, materials, colors=None, offset=(0, 0, 0)):
        origin = Vector(offset)
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata([Vector(p) - origin for p in self.points], [], self.faces)
        mesh.update()
        for material in materials:
            mesh.materials.append(material)
        for polygon, slot in zip(mesh.polygons, self.slots):
            polygon.material_index = slot
            polygon.use_smooth = True
        if colors:
            channel = mesh.color_attributes.new(name='Complexion', type='BYTE_COLOR', domain='POINT')
            for datum, point in zip(channel.data, self.points):
                datum.color = (*colors(*point), 1)
            mesh.color_attributes.active_color = channel
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.parent = parent
        return obj


def row_faces(rows, columns):
    return [(start + col, start + (col + 1) % columns,
             start + columns + (col + 1) % columns, start + columns + col)
            for start in range(0, (rows - 1) * columns, columns) for col in range(columns)]


def ellipse(batch, center, scales, slot=0, rows=10, columns=16):
    cx, cy, cz = center
    a, b, c = scales
    points = []
    for row in range(rows + 1):
        angle = pi * (.001 + .998 * row / rows)
        for col in range(columns):
            yaw = 2 * pi * col / columns
            points.append((cx + a * sin(angle) * sin(yaw),
                           cy - b * sin(angle) * cos(yaw),
                           cz - c * cos(angle)))
    faces = row_faces(rows + 1, columns)
    faces += [tuple(reversed(range(columns))), tuple(range(rows * columns, (rows + 1) * columns))]
    batch.add(points, faces, slot)


def curve_points(points, step_count):
    """Sample a cubic path through the control points in object space."""
    values = [Vector(p) for p in points]
    result = []
    for index in range(step_count + 1):
        coord = (len(values) - 1) * index / step_count
        i = min(int(coord), len(values) - 2)
        t = coord - i
        a, b = values[max(0, i - 1)], values[i]
        c, d = values[i + 1], values[min(len(values) - 1, i + 2)]
        point = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t
                      + (-a + 3 * b - 3 * c + d) * t * t * t)
        result.append(point)
    return result


def sweep(batch, path, width, depth, slot, rows=13, columns=8, hair=False, taper=None):
    """Flatten the lock toward the scalp and give it a broad, softly ridged crest."""
    samples = curve_points(path, rows)
    points = []
    for index, position in enumerate(samples):
        tangent = (samples[min(index + 1, rows)] - samples[max(0, index - 1)]).normalized()
        near = Vector((position.x * .78, position.y * .88, (position.z - .160) * 1.27)) if hair else Vector((0, -1, 0))
        near -= tangent * near.dot(tangent)
        if near.length < .01:
            near = Vector((0, 0, 1)) - tangent * tangent.z
        near.normalize()
        across = tangent.cross(near).normalized()
        t = index / rows
        silhouette = (taper(t) if taper else .12 + .88 * sin(pi * t ** .88) ** .51)
        for col in range(columns):
            theta = col * 2 * pi / columns
            ridge = (1 + .062 * cos(5 * theta + .7 * sin(pi * t))
                     + .035 * cos(7 * theta - t)) if hair else 1
            points.append(position + silhouette * ridge * (across * (width * cos(theta)) + near * (depth * sin(theta))))
    faces = [tuple(reversed(face)) for face in row_faces(rows + 1, columns)]
    faces += [tuple(range(columns)), tuple(reversed(range(rows * columns, (rows + 1) * columns)))]
    batch.add(points, faces, slot)


def hill(value, center, radius):
    return exp(-((value - center) / radius) ** 2)


# Height above chin, transverse radius, depth radius, depth center.
# The widest bands carry the zygoma and brow and narrow into the tapered jaw.
MASCULINE = (
    (-.010, .015, .027, -.041), (0, .041, .048, -.036),
    (.018, .064, .066, -.019), (.045, .083, .083, -.003),
    (.078, .098, .093, .004), (.106, .111, .099, .006),
    (.137, .1115, .101, .008), (.163, .110, .103, .009),
    (.196, .108, .106, .009), (.219, .100, .098, .011),
    (.244, .078, .080, .012), (.264, .046, .062, .013), (.278, .002, .005, .013),
)
FEMININE = (
    (-.008, .016, .021, -.041), (.000, .034, .044, -.038),
    (.018, .059, .062, -.024), (.044, .077, .079, -.005),
    (.077, .094, .094, .004), (.104, .107, .099, .008),
    (.133, .110, .102, .011), (.163, .111, .103, .012),
    (.193, .108, .104, .010), (.216, .099, .098, .010),
    (.239, .079, .082, .010), (.259, .048, .061, .010), (.273, .002, .005, .012),
)


def interpolate(stations, z):
    """Smooth cubic interpolation that keeps the cross-sections on axis."""
    for index, (lower, upper) in enumerate(zip(stations, stations[1:])):
        if z <= upper[0]:
            weight = min(1, max(0, (z - lower[0]) / (upper[0] - lower[0])))
            before = stations[max(0, index - 1)]
            after = stations[min(len(stations) - 1, index + 2)]
            span = upper[0] - lower[0]
            return tuple(
                (2 * weight ** 3 - 3 * weight ** 2 + 1) * p
                + (weight ** 3 - 2 * weight ** 2 + weight) * (q - a) * span / (upper[0] - before[0])
                + (-2 * weight ** 3 + 3 * weight ** 2) * q
                + (weight ** 3 - weight ** 2) * (d - p) * span / (after[0] - lower[0])
                for a, p, q, d in zip(before[1:], lower[1:], upper[1:], after[1:])
            )
    return stations[-1][1:]


class Face:
    def __init__(self, roma):
        self.roma = roma
        self.stations = FEMININE if roma else MASCULINE
        self.skin = rgb('C77F57' if roma else 'D18A5E')
        self.blush = rgb('BC5645')

    def depth(self, x, z, facing):
        w = max(0, facing) ** .72
        ax = abs(x)
        nose = .024 * hill(x, 0, .023) * hill(z, .101, .014)
        nose += .010 * hill(x, 0, .014) * hill(z, .128, .030)
        nose += .010 * hill(ax, .019, .011) * hill(z, .094, .009)
        nose -= .0039 * hill(ax, .019, .006) * hill(z, .088, .004)
        cheek = .011 * hill(ax, .065, .029) * hill(z, .113, .023)
        brow = .008 * hill(ax, .048, .029) * hill(z, .174, .018)
        socket = .0085 * hill(ax, .047, .030) * hill(z, .149, .016)
        lower = .009 * hill(x, 0, .049) * hill(z, .026, .020)
        lips = .009 * hill(x, 0, .044) * hill(z, .060, .015)
        smile = .003 * hill(ax, .041, .006) * hill(z, .066, .018)
        return w * (nose + cheek + brow - socket + lower + lips - smile)

    def front(self, x, z):
        rx, ry, cy = interpolate(self.stations, z)
        facing = sqrt(max(0, 1 - (x / rx) ** 2))
        return cy - ry * facing - self.depth(x, z, facing)

    def complexion(self, x, y, z):
        facing = min(1, max(0, (-y + .013) / .094))
        cheek = hill(abs(x), .065, .040) * hill(z, .108, .034)
        warmth = .27 * cheek + .16 * hill(x, 0, .026) * hill(z, .101, .018)
        warmth *= facing
        return [base * (1 - warmth) + warm * warmth for base, warm in zip(self.skin, self.blush)]

    def shape(self, batch):
        points = []
        rows = 42
        cols = 54
        for row in range(rows + 1):
            z = self.stations[0][0] + row / rows * (self.stations[-1][0] - self.stations[0][0])
            rx, ry, cy = interpolate(self.stations, z)
            for col in range(cols):
                t = col * 2 * pi / cols
                x = rx * sin(t)
                y = cy - ry * cos(t) - self.depth(x, z, cos(t))
                points.append((x, y, z))
        faces = row_faces(rows + 1, cols)
        faces += [tuple(reversed(range(cols))), tuple(range(rows * cols, (rows + 1) * cols))]
        batch.add(points, faces)
        for side in (-1, 1):
            ellipse(batch, (side * .106, -.002, .124), (.023, .021, .034), rows=8, columns=12)


def oval(batch, contour, center, slot, rows=4, cols=26):
    """Build a faced oval. The caller positions it on the skin or eyeball."""
    points = [contour(center, 0, 0)]
    for row in range(1, rows + 1):
        points.extend(contour(center, col * 2 * pi / cols, row / rows) for col in range(cols))
    faces = [(0, 1 + col, 1 + (col + 1) % cols) for col in range(cols)]
    faces += [tuple(1 + index for index in reversed(face)) for face in row_faces(rows, cols)]
    batch.add(points, faces, slot)


def add_eye(detail, face, side):
    roma = face.roma
    cx, cz = side * .048, .147 if roma else .151
    rx, rz = (.032, .022) if roma else (.030, .0198)
    tilt = .16 if roma else .12

    def arch(theta, rho):
        x = cx + rho * rx * cos(theta)
        d = sin(theta)
        z = cz + tilt * side * (x - cx) + rho * rz * d * (.66 + .34 * abs(d))
        y = face.front(x, z) - .0018 - .0085 * (1 - rho ** 2)
        return x, y, z

    def globe(x, z):
        u = (x - cx) / rx
        v = (z - cz - tilt * side * (x - cx)) / rz
        return face.front(x, z) - .0018 - .0085 * max(0, 1 - u * u - v * v)

    def white(_, theta, rho):
        return arch(theta, rho)

    oval(detail, white, None, 0, rows=5)

    def iris_patch(center, theta, rho):
        x0, z0, sx, sz, depth = center
        x = x0 + sx * cos(theta) * rho
        z = z0 + sz * sin(theta) * rho
        return x, globe(x, z) - depth, z

    xi = cx - side * .0034
    zi = cz + .0015
    oval(detail, iris_patch, (xi, zi, .0150, .0168, .0017), 3, rows=4, cols=23)
    oval(detail, iris_patch, (xi, zi, .0135, .0152, .0024), 2, rows=4, cols=20)
    oval(detail, iris_patch, (xi, zi + .001, .0099, .0116, .0031), 3, rows=3, cols=18)
    oval(detail, iris_patch, (xi - .0043, zi + .0069, .0034, .0042, .0038), 0, rows=2, cols=12)
    oval(detail, iris_patch, (xi + .0049, zi - .0044, .0017, .0020, .0038), 0, rows=2, cols=10)

    upper = [arch(pi * i / 10, 1) for i in range(11)]
    if roma:
        outer = 0 if side == 1 else -1
        x, y, z = upper[outer]
        upper[outer] = (x + side * .008, y + .0011, z + .0056)
    sweep(detail, upper, .0027 if roma else .0022, .0020, 1, rows=14, columns=7,
          taper=lambda t: .33 + .67 * sin(pi * t) ** .64)
    lower = [arch(pi + pi * i / 8, 1) for i in range(9)]
    sweep(detail, lower, .0027, .0020, 7, rows=11, columns=7)

    def brow(u):
        x = side * (.017 + .066 * u)
        z = (.186 if roma else .190) + (.013 if roma else .0096) * sin(pi * (.10 + .91 * u))
        return x, face.front(x, z) - .0020, z
    sweep(detail, [brow(i / 6) for i in range(7)], .0068 if roma else .0088, .0031, 1,
          rows=14, columns=8, taper=lambda t: .06 + .94 * sin(pi * t ** .71) ** .52)


def add_lips(detail, face):
    roma = face.roma
    extent = .039 if roma else .041
    points = []
    for i in range(27):
        u = (i / 26 * 2 - 1)
        x = extent * u
        corners = .0105 * u * u + .0009 * u
        z = (.0565 if roma else .057) + corners
        taper = (1 - u * u) ** .67
        top = (.0044 + .0040 * hill(abs(u), .28, .18)) if roma else .0034
        lower = .0074 if roma else .0042
        for height, depth in ((top * taper, .0008), (.0014 * taper, .0042), (0, .0045),
                              (-.0018 * taper, .0044), (-lower * taper, .0009)):
            pz = z + height
            points.append((x, face.front(x, pz) - depth * taper - .0005, pz))
    for row, slot in enumerate((5, 6, 6, 5)):
        detail.add(points, [(i * 5 + row + 1, (i + 1) * 5 + row + 1,
                            (i + 1) * 5 + row, i * 5 + row) for i in range(26)], slot)
    # Tiny recessed openings hug the lower nasal wing.
    for side in (-1, 1):
        def nostril(_, t, rho):
            x = side * .0186 + rho * .0049 * cos(t)
            z = .0890 + rho * .0018 * sin(t) + side * (x - side * .0186) * .21
            return x, face.front(x, z) - .0008, z
        oval(detail, nostril, None, 4, rows=2, cols=12)


def add_ears(detail, face):
    for side in (-1, 1):
        # The helix stays cream; the inner bowl is warm and shaded by its curve.
        ellipse(detail, (side * .111, -.020, .124), (.010, .0041, .022), 4, 9, 13)
        ellipse(detail, (side * .112, -.021, .104), (.008, .0049, .008), 7, 6, 13)
        if face.roma:
            path = [(side * .108 + .0144 * sin(2 * pi * i / 16),
                     -.039 + .019 * cos(2 * pi * i / 16) - .0046 * sin(2 * pi * i / 16) * side,
                     .085 + .025 * cos(2 * pi * i / 16)) for i in range(17)]
            sweep(detail, path, .00265, .00265, 8, rows=24, columns=7,
                  taper=lambda _: 1)


def cap(batch, face):
    points = []
    cols = 48
    rows = 16
    for row in range(rows + 1):
        for col in range(cols):
            turn = col * 2 * pi / cols
            c = cos(turn)
            front = max(0, c)
            back = min(0, c)
            base = .148 + .082 * front ** 1.10 + .049 * back
            if face.roma:
                base -= .014 * (1 - front ** 2)
            else:
                base += .008 * sin(turn + .45) * front ** 2
            base += (.004 * sin(turn * 9) + .003 * sin(turn * 17 + .65)) * (1 - front ** 3)
            top = face.stations[-1][0] - .0005
            z = base + (top - base) * row / rows
            rx, ry, cy = interpolate(face.stations, z)
            outer = .009 + .004 * sin(pi * row / rows)
            x = (rx + outer) * sin(turn)
            y = cy - (ry + outer) * c
            points.append((x, y, z + .0028))
    batch.add(points, row_faces(rows + 1, cols) +
              [tuple(range(rows * cols, (rows + 1) * cols))])


def sippy_locks(batch):
    sweep(batch, ((.056,-.079,.221),(.030,-.088,.245),(-.008,-.081,.270),
                  (-.060,-.076,.265),(-.094,-.055,.232)), .027, .018, 1,
          rows=14, columns=8, hair=True)
    routes = (
        ((.053,-.091,.213),(.046,-.109,.254),(.009,-.105,.287),(-.044,-.097,.292),(-.086,-.086,.267),(-.107,-.055,.238),(-.104,-.026,.217)),
        ((.071,-.073,.215),(.050,-.081,.260),(.017,-.071,.290),(-.040,-.066,.304),(-.087,-.044,.281),(-.118,-.017,.241),(-.113,.010,.219)),
        ((.079,-.052,.219),(.064,-.050,.251),(.049,-.040,.277),(.011,-.029,.295),(-.046,-.023,.298),(-.094,.006,.265),(-.115,.036,.232)),
        ((.081,-.031,.212),(.067,-.019,.256),(.051,.008,.282),(-.006,.029,.298),(-.058,.037,.282),(-.101,.047,.249),(-.106,.065,.215)),
        ((.068,-.024,.204),(.091,-.051,.224),(.105,-.034,.224),(.113,-.013,.202),(.103,.010,.177),(.098,.030,.166)),
        ((.086,-.023,.219),(.112,.002,.217),(.122,.018,.202),(.119,.034,.182),(.111,.050,.158)),
        ((.071,.016,.254),(.097,.029,.239),(.119,.042,.214),(.117,.064,.188),(.092,.089,.167),(.072,.100,.148)),
        ((.041,.045,.272),(.063,.062,.264),(.084,.077,.241),(.082,.099,.207),(.059,.117,.167),(.025,.111,.127)),
        ((-.023,.053,.286),(-.020,.080,.267),(-.001,.100,.235),(.012,.120,.191),(-.001,.124,.149),(-.020,.109,.124)),
        ((-.057,.034,.276),(-.076,.061,.255),(-.072,.092,.222),(-.055,.111,.180),(-.035,.111,.145)),
        ((-.090,-.005,.224),(-.122,.015,.213),(-.123,.037,.185),(-.109,.069,.159),(-.091,.087,.137)),
        ((-.107,-.027,.207),(-.117,-.012,.188),(-.116,.008,.169),(-.107,.032,.147)),
        ((.106,-.014,.210),(.111,-.034,.194),(.109,-.034,.174),(.109,-.024,.153)),
        ((-.035,-.106,.259),(-.053,-.110,.247),(-.068,-.104,.234),(-.074,-.098,.212),(-.067,-.100,.203)),
    )
    for index, route in enumerate(routes):
        broad = index < 10
        sweep(batch, route, .029 if broad else .017, .013 if broad else .009,
              1 + (index + index // 3) % 3, rows=17 if broad else 13, columns=8, hair=True,
              taper=lambda t: (.11 + .89 * sin(pi * t ** .83) ** .43) * (1 - .36 * t))


def roma_locks(batch):
    # Two sides of the part feed distinct corkscrew paths. Their alternating
    # depth opens shadow gaps while retaining a full shoulder-length outline.
    for side in (-1, 1):
        route = [(side * .014, -.046, .270), (side * .044, -.065, .285),
                 (side * .077, -.080, .274), (side * .098, -.082, .239),
                 (side * .132, -.069, .210), (side * .149, -.033, .179)]
        sweep(batch, route, .029, .017, 2 if side < 0 else 1, rows=17, columns=9, hair=True)
        for index in range(6):
            angle = -.72 + .50 * index
            drift = .003 * (-1 if side < 0 else 1) * (index - 2)
            base_x = .109 - .009 * max(0, index - 2)
            base_y = .080 * sin(angle)
            plane = []
            for i in range(10):
                t = i / 9
                envelope = .70 + .30 * sin(pi * t)
                phase = 2 * pi * t * (1.42 + .07 * index) + index * .48 + side * .16
                x = base_x + .031 * sin(pi * min(t * 1.3, 1.0)) + envelope * .027 * sin(phase) + drift
                y = base_y + envelope * .025 * cos(phase) + .013 * t
                z = .233 + .008 * (index % 3) - t * (.236 - .006 * (index % 3))
                plane.append((side * x, y, z))
            sweep(batch, plane, .030 + (.003 if index in (1, 2, 3) else 0),
                  .0175 + .002 * sin(index + .5), 1 + (index + (side < 0)) % 3,
                  rows=21, columns=9, hair=True,
                  taper=lambda t: (.10 + .90 * sin(pi * t ** .76) ** .44) * (1 - .16 * t))

    for index in range(5):
        x0 = -.083 + index * .0415
        path = [(x0, .033, .261), (x0 + .010, .081, .236), (x0 + .016, .106, .186),
                (x0 - .019, .117, .146), (x0 - .022, .106, .102),
                (x0 + .016, .126, .068), (x0 + .021, .112, .036),
                (x0 + .006, .091, .019)]
        sweep(batch, path, .034, .0175, 1 + index % 3, rows=19, columns=9, hair=True)

    fringe = ((.017,-.073,.275),(-.027,-.090,.283),(-.060,-.111,.262),
              (-.072,-.112,.221),(-.095,-.104,.185),(-.125,-.084,.169),
              (-.146,-.071,.148),(-.140,-.071,.124),(-.125,-.080,.118))
    sweep(batch, fringe, .031, .0165, 3, rows=23, columns=9, hair=True,
          taper=lambda t: (.06 + .94 * sin(pi * t ** .77) ** .44) * (1 - .16 * t))
    wave = ((.014,-.082,.271),(.054,-.088,.270),(.082,-.096,.242),
            (.105,-.097,.199),(.135,-.083,.173),(.153,-.070,.130),
            (.145,-.065,.104),(.126,-.066,.089),(.123,-.078,.066))
    sweep(batch, wave, .025, .0155, 2, rows=23, columns=9, hair=True)


def band(batch):
    groom = BVHTree.FromPolygons(batch.points, batch.faces)

    def location(t, v, offset=0):
        origin = Vector((0, -.050 + .019 * sin(t) + v * .020, .160 + v * .003))
        outward = Vector((sin(t), 0, cos(t)))
        hit, _, _, _ = groom.ray_cast(origin + outward * .245, -outward, .245)
        return (hit if hit is not None else origin + outward * .105) + outward * (.0021 + offset)
    rows, cols = 34, 5
    start, span = -1.54, 3.08
    points = [location(start + (row / rows) * span, (2 * col / (cols - 1) - 1))
              for row in range(rows + 1) for col in range(cols)]
    faces = [(row * cols + col, (row + 1) * cols + col,
              (row + 1) * cols + col + 1, row * cols + col + 1)
             for row in range(rows) for col in range(cols - 1)]
    batch.add(points, faces, 4)
    for index in range(19):
        t = start + .115 + index * (span - .23) / 18
        for v in (-.62, .62):
            points = [location(t + dt, v + dv, .0008)
                      for dt, dv in ((-.023, 0), (0, -.11), (.023, 0), (0, .11))]
            batch.add(points, [(0, 1, 2, 3), (3, 2, 1, 0)], 5)
        if index % 2 == 0:
            points = [location(t + dt, dv, .001)
                      for dt, dv in ((-.038, 0), (0, -.28), (.038, 0), (0, .28))]
            batch.add(points, [(0, 1, 2, 3), (3, 2, 1, 0)], 5)


def create_head(parent, character, crown):
    """Return a rig pivot at the neck and a shallow secondary hair pivot."""
    roma = character.lower() == 'roma'
    first = bpy.data.objects.new(f'{character} head', None)
    bpy.context.collection.objects.link(first)
    first.parent = parent
    first.location = (0, .008, crown - .263)
    chin = (0, -.008, -.043 if roma else -.046)
    face = Face(roma)
    base_color = 'C77F57' if roma else 'D18A5E'
    skin = surface(f'{character} complexion', base_color, .48, vertex_color=True)
    shell = Sections()
    face.shape(shell)
    shell.mesh(f'{character} face and ears', first, [skin], face.complexion,
               offset=(0, .008, -chin[2]))

    detail = Sections()
    face_materials = [
        surface('Warm sclera', 'F3E4D7', .36),
        surface('Umber lashes and brows', '302016', .51),
        surface('Amber iris', '774821', .41),
        surface('Espresso iris edge and pupil', '22150F', .37),
        surface('Warm recessed features', '84472E', .56),
        surface('Soft rose lipstick' if roma else 'Natural lip', 'AA4A3C' if roma else 'AB6449', .46),
        surface('Mouth seam', '642A23', .54),
        surface('Ear cartilage', base_color, .51),
        surface('Gold hoops', 'D7A449', .28, .67),
    ]
    for side in (-1, 1):
        add_eye(detail, face, side)
    add_lips(detail, face)
    add_ears(detail, face)
    detail.mesh(f'{character} facial detail', first, face_materials, offset=(0, .008, -chin[2]))

    hair_center = (0, .014, .225)
    second = pivot(f'{character} hair secondary', first,
                   (hair_center[0], hair_center[1] + chin[1], hair_center[2] + chin[2]))
    hair = Sections()
    cap(hair, face)
    (roma_locks if roma else sippy_locks)(hair)
    hair_materials = [
        surface('Chocolate root shadow', '291811', .61),
        surface('Chocolate midtones', '362219', .51),
        surface('Chocolate warm waves', '44291D', .50),
        surface('Chestnut outer ridges', '4B2D20', .48),
    ]
    if roma:
        band(hair)
        hair_materials += [
            surface('Carmine headband', '842124', .68),
            surface('Ivory printed dots', 'C9885D', .58),
        ]
    hair.mesh(f'{character} groom', second, hair_materials, offset=hair_center)
    return first, second
