"""Original explorer outfits and articulated bodies, built in Blender space."""

from math import asin, cos, pi, sin

import bpy
from mathutils import Vector


def material(name, color, roughness, metal=0):
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    rgb = [int(color[i:i+2], 16) / 255 for i in (0, 2, 4)]
    rgb = tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb)
    surface = bpy.data.materials.new(name)
    surface.use_nodes = True
    surface.use_backface_culling = True
    shader = surface.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Roughness'].default_value = roughness
    shader.inputs['Metallic'].default_value = metal
    surface.diffuse_color = (*rgb, 1)
    return surface


class Forms:
    """Accumulate surface pieces under one rigid joint and material palette."""

    def __init__(self, joint, point, scale):
        self.joint = joint
        self.origin = point
        self.scale = scale
        self.vertices = []
        self.faces = []
        self.materials = []
        self.slots = []

    def add(self, vertices, faces, surface):
        start = len(self.vertices)
        self.vertices.extend(tuple(Vector(v) * self.scale - self.origin) for v in vertices)
        self.faces.extend(tuple(start + i for i in f) for f in faces)
        if surface not in self.materials:
            self.materials.append(surface)
        self.slots.extend([self.materials.index(surface)] * len(faces))

    def mesh(self):
        data = bpy.data.meshes.new(self.joint.name + ' mesh')
        data.from_pydata(self.vertices, [], self.faces)
        for surface in self.materials:
            data.materials.append(surface)
        for poly, slot in zip(data.polygons, self.slots):
            poly.material_index = slot
            poly.use_smooth = True
        obj = bpy.data.objects.new(self.joint.name + ' surfaces', data)
        bpy.context.collection.objects.link(obj)
        obj.parent = self.joint

    def loft(self, rings, surface, sides=18, folds=0):
        """Sweep horizontal elliptical sections from ankle or cuff towards hip."""
        points = []
        for row, (x, y, z, rx, ry) in enumerate(rings):
            for index in range(sides):
                a = 2 * pi * index / sides
                crease = folds * (.55 * sin(a * 3 + row * 1.38) + .45 * cos(a * 5 - row))
                points.append((x + (rx + crease) * cos(a), y + (ry + crease) * sin(a), z))
        faces = [tuple(reversed(range(sides)))]
        for row in range(len(rings) - 1):
            start = row * sides
            for i in range(sides):
                j = (i+1) % sides
                faces.append((start+i, start+j, start+j+sides, start+i+sides))
        faces.append(tuple(range(len(points) - sides, len(points))))
        self.add(points, faces, surface)

    def ball(self, at, radius, surface, sides=10, rows=5):
        x, y, z = at
        rx, ry, rz = radius
        rings = []
        for i in range(rows+1):
            a = pi * i / rows - pi / 2
            rings.append((x, y, z+rz*sin(a), max(.0003, rx*cos(a)), max(.0003, ry*cos(a))))
        self.loft(rings, surface, sides)

    def line(self, path, radius, surface, sides=5, end=None):
        path = [Vector(p) for p in path]
        verts = []
        for i, point in enumerate(path):
            before, after = path[max(i-1, 0)], path[min(i+1, len(path)-1)]
            tangent = (after - before).normalized()
            reference = Vector((0, 1, 0) if abs(tangent.y) < .95 else (1, 0, 0))
            u = reference.cross(tangent).normalized()
            v = tangent.cross(u)
            r = radius if end is None else radius + (end - radius) * i / (len(path)-1)
            verts.extend(point + r * (cos(2*pi*j/sides)*u + sin(2*pi*j/sides)*v)
                         for j in range(sides))
        faces = [tuple(reversed(range(sides)))]
        for row in range(len(path)-1):
            offset = row*sides
            for j in range(sides):
                k = (j+1) % sides
                faces.append((offset+j, offset+k, offset+k+sides, offset+j+sides))
        faces.append(tuple(range(len(verts)-sides, len(verts))))
        self.add(verts, faces, surface)

    def patch(self, x, y, bottom, width, height, depth, surface):
        # Leather pockets and cargo flaps use beveled silhouettes without
        # extruding ornamental depth into the character's outer contour.
        rings = []
        for t, cut in ((0, .70), (.07, .94), (.20, 1), (.80, 1), (.95, .92), (1, .7)):
            rings.append((x, y, bottom+height*t, width*cut/2, depth*cut/2))
        points = []
        outline = ((1,.72),(.79,1),(-.79,1),(-1,.72),(-1,-.72),(-.79,-1),(.79,-1),(1,-.72))
        for cx, cy, z, rx, ry in rings:
            points.extend((cx+dx*rx, cy+dy*ry, z) for dx,dy in outline)
        faces = [tuple(reversed(range(8)))]
        for start in range(0, len(points)-8, 8):
            for i in range(8):
                k = (i+1)%8
                faces.append((start+i,start+k,start+8+k,start+8+i))
        faces.append(tuple(range(len(points)-8,len(points))))
        self.add(points, faces, surface)

    def torus(self, at, major, minor, surface, align='y', sides=20):
        x, y, z = at
        path = []
        for step in range(sides + 1):
            a = 2*pi*step/sides
            if align == 'y':
                path.append((x+major*cos(a), y, z+major*sin(a)))
            else:
                path.append((x, y+major*cos(a), z+major*sin(a)))
        self.line(path, minor, surface)

    def strap(self, path, width, thickness, surface):
        """Lay a flat leather strip on the curved shoulder or chest."""
        points = [Vector(p) for p in path]
        shape = ((1,.50),(.82,1),(-.82,1),(-1,.50),(-1,-.50),(-.82,-1),(.82,-1),(1,-.50))
        vertices = []
        for i, point in enumerate(points):
            before, after = points[max(0, i-1)], points[min(i+1, len(points)-1)]
            tangent = (after-before).normalized()
            across = Vector((0, 1, 0)).cross(tangent).normalized()
            depth = tangent.cross(across)
            for u, v in shape:
                vertices.append(point+across*(width*u/2)+depth*(thickness*v/2))
        faces = [tuple(reversed(range(8)))]
        for offset in range(0, len(vertices)-8, 8):
            for i in range(8):
                following = (i+1) % 8
                faces.append((offset+i, offset+following, offset+following+8, offset+i+8))
        faces.append(tuple(range(len(vertices)-8, len(vertices))))
        self.add(vertices, faces, surface)


def palette(roma):
    profile = 'Roma' if roma else 'Sippy'
    return {
        'skin': material(profile + ' skin', 'C77F57' if roma else 'D18A5E', .49),
        'hood': material(profile + ' jacket fabric', 'C78727' if roma else '74283B', .78),
        'shell': material(profile + ' jacket panels', 'DB9F37' if roma else '353239', .81),
        'trim': material(profile + ' rib knit', '5D3037' if roma else '292934', .86),
        'shirt': material('Cream canvas', 'E9D6B4', .84),
        'pants': material(profile + ' cargo twill', '245C4D' if roma else 'D8BA88', .88),
        'pocket': material(profile + ' cargo pockets', '316955' if roma else 'C6A373', .86),
        'sole': material('Cream rubber', 'E5D2AB', .79),
        'shoe': material(profile + ' sneaker suede', '2D5144' if roma else '6F2838', .72),
        'rubber': material('Warm graphite rubber', '28272B', .79),
        'leather': material(profile + ' bag leather', '794528' if roma else '704029', .58),
        'burnish': material('Polished leather edges', '9B602D', .52),
        'gold': material('Antique brass', 'BD8750', .40, .54),
        'navy': material('Watch glass', '263D51', .26, .36),
        'berry': material('Plum grape embroidery', '64324D', .83),
        'vine': material('Sage grape embroidery', '73844D', .89),
        'coral': material('Coral beads', 'AB4837', .40),
        'teal': material('Turquoise beads', '2C8B91', .45),
    }


def chest(f, colors, roma):
    rib = .140 if roma else .154
    shoulders = .166 if roma else .180
    fitted = .126 if roma else .129
    # Rounded abdomen, sculpted shoulders and matching closed inner shirt.
    torso = ((0, .014, .905, .119, .077), (0, .009, .934, rib*.96, .097),
             (0, .003, .980, fitted, .095), (0, .004, 1.038, fitted, .090),
             (0, .006, 1.102, rib, .111), (0, .004, 1.174, rib*1.01, .121),
             (0, .010, 1.245, rib*1.04, .119), (0, .019, 1.305, shoulders, .104),
             (0, .021, 1.345, shoulders*.97, .087), (0, .028, 1.378, .132, .062),
             (0, .028, 1.401, .064, .054))
    f.loft(torso, colors['shirt'] if roma else colors['hood'], folds=.0018)
    # Split outer jacket panels, swept farther around the side than the hems.
    opening = (.069, .061, .056, .052, .047, .045, .048, .053, .057)
    rows = [(z, cy, rx, ry, gap)
            for (_, cy, z, rx, ry), gap in zip(torso[1:-1], opening)]
    rows.append((1.390, .028, .090, .060, .058))
    for sign in (-1, 1):
        pts = []
        edge = []
        segments = 13
        for z, center_y, rx, ry, front_x in rows:
            # A larger asymmetric opening shows Roma's cream top and pendant.
            front_x *= 1.28 if roma else .81
            if roma and z <= 1.02:
                front_x *= 1.2
            left = min(.85, front_x/rx)
            angle_start = asin(left)
            for i in range(segments + 1):
                a = angle_start + (pi-angle_start)*i/segments
                x = (rx+.010) * sin(a)
                y = center_y-(ry+.011)*cos(a)
                pts.append((sign*x,y,z))
                if i == 0:
                    edge.append(pts[-1])
        # Winding changes across the mirror. A thin return seam keeps the
        # inside edge visible on close-up orbits without double-sided materials.
        faces = []
        for row in range(len(rows)-1):
            stride = segments+1
            for i in range(segments):
                k = row*stride+i
                faces.append((k,k+1,k+1+stride,k+stride) if sign > 0
                             else (k,k+stride,k+1+stride,k+1))
        f.add(pts, faces, colors['shell'])
        f.line([(x,y-.004,z) for x,y,z in edge], .0044,
               colors['trim'] if roma else colors['burnish'])
        hem = pts[:segments//2+1]
        f.line([(x,y-.002,z) for x,y,z in hem], .0025, colors['trim'])
    # Hood is folded back around a neck opening to show the headphone band.
    fleece = colors['shirt'] if roma else colors['hood']
    for sign in (-1, 1):
        path = [(sign*.047,-.041,1.376),(sign*.070,-.047,1.395),
                (sign*.093,-.020,1.418),(sign*.088,.037,1.423),
                (sign*.067,.080,1.419),(0,.101,1.401)]
        f.line(path, .021, fleece, 8, .015)
    f.loft(((0,.009,1.356,.048,.047),(0,.010,1.392,.049,.046),
            (0,.013,1.470,.046,.042),(0,.012,1.515 if not roma else 1.499,.044,.043)),colors['skin'])
    # A slight forward collar bend ties the neck opening to the shirt.
    f.line([(-.059,-.068,1.360),(-.038,-.081,1.339),
            (0,-.087,1.332),(.037,-.081,1.341),(.060,-.066,1.361)],
           .0032, colors['shirt'] if not roma else colors['trim'])
    if roma:
        f.line([(-.052,-.068,1.365),(-.044,-.104,1.312),
                (0,-.127,1.240),(.041,-.107,1.301),(.055,-.070,1.365)],
               .0026, colors['leather'])
        f.torus((0,-.131,1.219),.023,.0038,colors['gold'])
        f.ball((0,-.130,1.219),(.019,.004,.019),colors['trim'])
        f.line([(-.011,-.136,1.211),(.012,-.136,1.231)],.0018,colors['gold'])
    else:
        # Black headband hugs the back of the neck, gold cup rims face forward.
        f.line([(-.103,-.066,1.311),(-.076,.015,1.355),(0,.069,1.376),
                (.075,.021,1.354),(.104,-.067,1.313)],.014,colors['rubber'],8)
        for s in (-1,1):
            c = (s*.097,-.084,1.307)
            f.ball(c, (.033,.025,.038),colors['rubber'],12)
            f.torus((c[0],-.103,c[2]),.028,.0045,colors['gold'])
            f.ball((c[0],-.108,c[2]),(.023,.009,.027),colors['shoe'],12)
            f.ball((c[0],-.118,c[2]),(.007,.003,.008),colors['gold'],8)
    gear(f, colors, roma)


def gear(f, c, roma):
    if roma:
        # The cross-body strap travels over both sides of the jacket.
        front = ((.113,-.035,1.371),(.102,-.095,1.312),(.075,-.122,1.259),
                 (.040,-.131,1.206),(0,-.131,1.154),(-.058,-.121,1.095),
                 (-.106,-.107,1.033),(-.153,-.099,.977))
        rear = ((.113,.011,1.371),(.100,.078,1.318),(.075,.123,1.247),
                (.046,.139,1.187),(-.008,.144,1.113),(-.075,.121,1.043),(-.156,.057,.972))
        for path in (front,rear):
            f.strap(path,.027,.009,c['leather'])
        f.patch(-.149,-.095,.846,.108,.173,.066,c['leather'])
        f.patch(-.151,-.127,.934,.106,.083,.016,c['burnish'])
        f.line([(-.151,-.142,1.006),(-.151,-.142,.943)],.007,c['leather'],6)
        f.ball((-.151,-.147,.955),(.009,.003,.010),c['gold'])
        f.torus((.057,-.140,1.233),.010,.0019,c['gold'])
    else:
        # Curved back seats the bag, which projects behind the shoulders.
        f.patch(0,.135,.923,.242,.315,.118,c['leather'])
        f.patch(0,.201,1.108,.240,.132,.033,c['burnish'])
        f.patch(0,.209,.951,.161,.110,.038,c['leather'])
        for s in (-1,1):
            f.strap([(s*.075,.161,1.199),(s*.075,.220,1.168),(s*.075,.223,1.077)],
                    .028,.009,c['leather'])
            f.ball((s*.075,.233,1.109),(.014,.005,.011),c['gold'])
            f.strap([(s*.096,.075,1.285),(s*.132,.026,1.359),
                     (s*.127,-.065,1.313),(s*.134,-.112,1.217),(s*.143,-.095,1.114)],
                    .029,.011,c['burnish'])
        f.line([(-.036,.177,1.230),(-.027,.162,1.267),(.027,.162,1.267),(.036,.177,1.230)],
               .006,c['leather'],6)


def grape_patch(f, c, side, roma):
    # Make the sprig follow the visible front quadrant of the upper sleeve.
    x, y, top = side*.194, -.058, 1.329
    f.line([(x+side*.010,y,top),(x,y-.011,top-.020),
            (x+side*.008,y-.019,top-.043)],.0025,c['vine'] if roma else c['gold'])
    for sign in (-1,1):
        f.ball((x+sign*.012,y-.009,top-.019),(.013,.003,.006),
               c['vine'] if roma else c['gold'],7,3)
    for row,count in enumerate((3,2,1)):
        for i in range(count):
            f.ball((x+(i-(count-1)/2)*.010,y-.023,top-.045-row*.011),
                   (.0056,.0035,.006),c['berry'] if roma else c['gold'],7,3)


def arms(upper, lower, glove, c, side, roma):
    x = side
    upper.loft(((x*.230,.006,1.164,.045,.045),(x*.223,.010,1.190,.052,.050),
                (x*.219,.015,1.222,.055,.056),(x*.208,.017,1.277,.062,.063),
                (x*.191,.016,1.329,.063,.061),(x*.180,.018,1.363,.045,.049),
                (x*.169,.018,1.381,.024,.032)),
               c['hood'],sides=16,folds=.003)
    if side < 0:
        grape_patch(upper,c,side,roma)
    wrist_z = .960 if not roma else .978
    lower.loft(((x*.251,-.022,wrist_z+.011,.034,.033),
                (x*.249,-.010,wrist_z+.048,.041,.038),
                (x*.246,.001,1.046,.045,.040),(x*.245,.004,1.085,.050,.048),
                (x*.239,.004,1.126,.052,.049),(x*.230,.008,1.165,.049,.048),
                (x*.228,.008,1.186,.044,.046)),c['hood'],sides=16,folds=.003)
    lower.loft(((x*.251,-.022,wrist_z,.032,.032),(x*.251,-.019,wrist_z+.012,.037,.035),
                (x*.250,-.016,wrist_z+.029,.040,.037)),c['trim'],16)
    hand(glove,c,x,wrist_z,roma)


def hand(f,c,side,z,roma):
    x = side*.252
    f.loft(((x,-.022,z-.066,.024,.013),(x,-.025,z-.051,.028,.018),
            (x,-.024,z-.026,.026,.019),(x,-.022,z+.011,.023,.019)),c['skin'],12)
    for i,length in enumerate((.032,.038,.040,.033)):
        spread = (i-1.5)*.013
        f.line([(x+spread,-.025,z-.047),(x+spread*1.14,-.031,z-.061-length*.34),
                (x+spread*1.12,-.040,z-.052-length)],.0063,c['skin'],7,.0044)
        f.ball((x+spread*1.12,-.040,z-.052-length),(.0044,.0044,.0058),c['skin'],7,3)
    f.line([(x-side*.019,-.026,z-.028),(x-side*.032,-.036,z-.048),
            (x-side*.026,-.044,z-.064)],.009,c['skin'],7,.005)
    if side > 0 and not roma:
        f.loft(((x,-.022,z+.005,.034,.035),(x,-.022,z+.014,.034,.035),
                (x,-.022,z+.020,.035,.036)),c['leather'],14)
        f.torus((x,-.061,z+.013),.016,.004,c['gold'])
        f.ball((x,-.065,z+.013),(.013,.004,.013),c['navy'])
        f.line([(x,-.070,z+.007),(x,-.070,z+.015),(x+.007,-.070,z+.017)],
               .0011,c['gold'])
    if side > 0 and roma:
        for row in range(3):
            for j in range(9):
                a=2*pi*j/9+.21*row
                pos=(x+.036*cos(a),-.024+.035*sin(a),z-.003+row*.009)
                f.ball(pos,(.005,.005,.005),c[('coral','teal','gold')[(j+row)%3]],6,3)


def trousers(thigh,shin,c,side,roma):
    crop = .012 if roma else 0
    s = side
    thigh.loft(((s*.108,.018,.495,.061,.052),(s*.107,.012,.524,.071,.067),
                (s*.102,.011,.561,.074,.073),(s*.098,.014,.602,.070,.075),
                (s*.098,.011,.665,.080,.081),(s*.088,.012,.724,.085,.083),
                (s*.081,.014,.788,.086,.093),(s*.077,.018,.844,.089+crop*.15,.100),
                (s*.074,.018,.895,.078,.091),(s*.071,.016,.927,.072,.078)),
              c['pants'],sides=18,folds=.0036)
    # Deep woven cargo pocket with an overlapping thigh flap and a seam.
    x = s*(.131+crop)
    thigh.patch(x,-.062,.625,.088,.147,.050,c['pocket'])
    thigh.patch(x,-.091,.729,.085,.044,.016,c['pants'])
    thigh.line([(x-.035,-.102,.765),(x-.030,-.101,.738),
                (x+.029,-.101,.738),(x+.036,-.100,.765)],.0015,c['pocket'])
    thigh.ball((x,-.104,.740),(.0041,.0026,.0041),c['gold'],7,4)
    outer = [[s*.147,-.047,.574],[s*.169,-.046,.653],
             [s*.179,-.048,.739],[s*.168,-.052,.830]]
    thigh.line(outer,.00145,c['pocket'])
    shin.loft(((s*.118,.010,.105,.043,.049),(s*.116,.011,.127,.051,.054),
               (s*.115,.009,.159,.059,.057),(s*.114,.012,.190,.056,.056),
               (s*.114,.015,.220,.061,.060),(s*.113,.020,.266,.065,.067),
               (s*.112,.019,.326,.068,.073),(s*.109,.019,.401,.071,.066),
               (s*.110,.015,.446,.067,.063),(s*.110,.014,.480,.062,.061),
               (s*.108,.015,.515,.070,.067),(s*.107,.012,.550,.068,.066)),
              c['pants'],sides=18,folds=.0048)
    shin.loft(((s*.118,.010,.099,.045,.047),(s*.118,.010,.112,.046,.048),
               (s*.117,.012,.129,.049,.050)),c['pocket'],16)


def belt(f,c,roma):
    f.loft(((0,.015,.832,.105,.073),(0,.016,.855,.152,.087),
            (0,.008,.904,.151,.103),(0,.006,.946,.137,.093)),c['pants'],20)
    color = c['leather'] if roma else c['trim']
    f.loft(((0,.003,.915,.141,.100),(0,.003,.922,.145,.101),
            (0,.002,.944,.140,.096),(0,.005,.950,.137,.092)),color,20)
    if roma:
        f.torus((0,-.103,.936),.016,.004,c['gold'])
        f.line([(-.014,-.107,.936),(.013,-.107,.936)],.002,c['gold'])


def sneaker(f,c,side,roma):
    x = side*.119
    # Ring centres move forward near the toe, giving the upper and the sole
    # their more elongated toe-box profile even in the strict side camera.
    edge = ((x,-.042,.002,.047,.108),(x,-.046,.008,.055,.116),
            (x,-.047,.018,.057,.116),(x,-.045,.030,.055,.115),
            (x,-.042,.041,.052,.109))
    f.loft(edge, c['sole'],sides=18)
    f.loft(((x,-.043,0,.046,.106),(x,-.043,.008,.053,.115)),c['rubber'],18)
    f.loft(((x,-.045,.037,.051,.109),(x,-.049,.056,.052,.104),
            (x,-.042,.071,.051,.088),(x,-.021,.087,.049,.069),
            (x,.006,.109,.047,.054),(x,.011,.132,.047,.049),
            (x,.012,.147 if roma else .140,.044,.047)), c['shoe'],18,folds=.0017)
    f.ball((x,-.104,.056),(.047,.053,.021),c['sole'],12,5)
    f.loft(((x,.011,.122,.048,.050),(x,.012,.145 if roma else .140,.049,.050),
            (x,.012,.150 if roma else .144,.045,.046)),c['sole'],18)
    f.line([(x-.021,-.038,.125),(x-.026,-.077,.084),(x+.024,-.106,.070),
            (x+.025,-.076,.088),(x+.021,-.038,.125),(x-.021,-.038,.125)],.0024,c['sole'])
    for index in range(4):
        y = -.091 + index*.015
        z = .081 + index*.012
        f.line([(x-.023,y,z),(x,y+.006,z+.006),(x+.023,y,z)],.0025,c['sole'])
    f.line([(x-.017,-.055,.118),(x,-.050,.131),(x+.016,-.048,.117)],.0026,c['sole'])


def build_people(hero, root):
    """Return articulation pivots and mesh the explorer body beneath its head."""
    roma = hero.lower() == 'roma'
    scale = 1.660/1.778 if roma else 1.0
    colors = palette(roma)
    forms = {}
    joints = {}

    def add(name, parent, point):
        point = Vector(point) * scale
        joint = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(joint)
        joint.parent = parent
        parent_rest = next((form.origin for form in forms.values() if form.joint == parent), Vector())
        joint.location = point - parent_rest
        joint['rig_pivot'] = True
        joints[name] = joint
        form = Forms(joint, point, scale)
        forms[name] = form
        return form

    hips = add('hips', root, (0, 0, .885))
    torso = add('chest', joints['hips'], (0, 0, .956))
    belt(hips, colors, roma)
    chest(torso, colors, roma)
    for side, suffix in ((-1,'R'),(1,'L')):
        upper = add('upper_arm.'+suffix,joints['chest'],(side*.178,.018,1.345))
        lower = add('forearm.'+suffix,upper.joint,(side*.230,.008,1.175))
        hand_pivot = add('hand.'+suffix,lower.joint,(side*.252,-.022,.978 if roma else .960))
        arms(upper, lower, hand_pivot, colors, side, roma)
        thigh = add('thigh.'+suffix,joints['hips'],(side*.080,.013,.866))
        shin = add('shin.'+suffix,thigh.joint,(side*.107,.012,.530))
        foot = add('foot.'+suffix,shin.joint,(side*.119,.012,.112))
        trousers(thigh, shin, colors, side, roma)
        sneaker(foot, colors, side, roma)
    for form in forms.values():
        form.mesh()
    return joints
