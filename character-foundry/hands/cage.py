"""Original human retopology study. One skin from forearm to all five caps."""
import math

from validate import RULES, add, cross, diff, mul, unit, validate

# Four 3 by 2 finger sockets, sharing their two-edge web boundaries.
WIDTHS = (-37, -17.5, 1.5, 19.5, 36)
ROWS = (-116, -96, -83, -73, -61, -48, -35, -25, -16, -9, -4, 0)
NAMES = ("index", "middle", "ring", "little")


def mix(a, b, t):
    return add(mul(a, 1-t), mul(b, t))


def rim(grid):
    return ([grid(i, 0) for i in range(4)] + [grid(3, 1)]
            + [grid(i, 2) for i in reversed(range(4))] + [grid(0, 1)])


def build(frame):
    verdict = validate(frame)
    if not verdict["pass"]:
        raise ValueError(verdict["errors"])
    # This topology is fitted to the study wrist and socket pattern.
    # An actor-specific retopology must be fitted to its own landmarks.
    from poses import LAYOUT, cupping
    if tuple(frame["wrist"]) != (0, -83, 0):
        raise ValueError("expected study wrist")
    mirror = 1 if frame["side"] == "L" else -1
    for name, (base, lengths, _) in LAYOUT.items():
        x, y, z = base
        z += cupping(frame["pose"]) * {"ring": 2, "little": 5}.get(name, 0)
        if math.dist(frame["palm"]["sockets"][name], (mirror*x, y, z)) > 1e-4:
            raise ValueError("expected study socket "+name)
        for bone, length in zip(frame["digits"][name], lengths, strict=True):
            if abs(math.dist(bone["start"], bone["end"])-length) > 1e-4:
                raise ValueError("expected study length "+name)
    vertices, faces, weights = [], [], []
    groups = {}
    sign = mirror
    palm = frame["palm"]
    sockets = palm["sockets"]

    def vertex(p, w):
        weights.append({key: value for key, value in w.items() if value > 0})
        vertices.append(p)
        return len(vertices)-1

    def bridge(a, b):
        for i in range(len(a)):
            faces.append((a[i-1], a[i], b[i], b[i-1]))

    def curl(digit):
        link = frame["digits"][digit][0]
        return max(0, unit(diff(link["end"], link["start"]))[2])

    grid = {}
    for row, y in enumerate(ROWS):
        palm_blend = min(1, max(0, (y+83)/65))
        for i in range(13):
            f = min(3, i//3)
            finger = NAMES[f]
            t = (i-3*f)/3
            x = WIDTHS[f]*(1-t)+WIDTHS[f+1]*t
            wrist = (max(0, -y-83)/33)
            spread = .79 + .21*palm_blend + .07*wrist
            # Interpolate across metacarpals so the ulnar side can cup.
            along = max(0, min(3, i/3-.5))
            j = min(2, int(along))
            target = mix(sockets[NAMES[j]], sockets[NAMES[j+1]], along-j)
            lift = palm_blend**2
            depth = (15+3*wrist-6*palm_blend)*math.sqrt(1-.85*(x/37)**2)
            # Thenar and hypothenar mass, a shallow central hollow and
            # four knuckle ridges. Avoid one uniform inflated palm.
            def mound(cx, cy, rx, ry):
                return math.exp(-((x-cx)/rx)**2-((y-cy)/ry)**2)
            thenar = 5*mound(-20, -48, 12, 23)
            heel = 3.1*mound(20, -51, 10, 25)
            hollow = 2.7*mound(0, -32, 18, 25)
            knuckle = (1.7 if i%3 else -.7)*mound(x, -6, 1, 10)
            tendon = (.7 if i%3 else -.6)*mound(x, -31, 1, 27)
            for k in range(3):
                if k == 1 and i not in (0, 12) and not (row == len(ROWS)-1 and i%3 == 0):
                    continue
                # Leave a real opening through the thenar eminence.
                if k == 2 and row == 5 and i in (1, 2):
                    continue
                z = target[2]*lift + (k-1)*depth
                if k == 0:
                    z -= knuckle + tendon
                elif k == 2:
                    z += thenar + heel - hollow
                fore = min(1, max(0, (-y-73)/22))
                cup = lift*.82
                w = {"forearm": fore, "palm": 1-fore-cup,
                     NAMES[j]+".metacarpal": cup*(1-along+j),
                     NAMES[j+1]+".metacarpal": cup*(along-j)}
                # Draw the palmar web back as the proximal links curl.
                # Shared socket edges must clear a deeply flexed pinky.
                flex = (1-along+j)*curl(NAMES[j]) + (along-j)*curl(NAMES[j+1])
                fold = -5*(k-1)*flex*lift
                grid[row, i, k] = vertex((sign*x*spread, y+target[1]*lift+fold, z), w)

    for row in range(len(ROWS)-1):
        for k in (0, 2):
            for i in range(12):
                if k == 2 and 4 <= row < 6 and i < 3:
                    continue
                faces.append((grid[row,i,k], grid[row,i+1,k],
                              grid[row+1,i+1,k], grid[row+1,i,k]))
        for i in (0, 12):
            for k in (0, 1):
                faces.append((grid[row,i,k], grid[row,i,k+1],
                              grid[row+1,i,k+1], grid[row+1,i,k]))

    for name, labels in RULES["digits"].items():
        thumb = name == "thumb"
        if thumb:
            last = rim(lambda i, k: grid[4+k, i, 2])
        else:
            offset = NAMES.index(name)*3
            last = rim(lambda i, k: grid[len(ROWS)-1, offset+i, k])
        first_vertex = len(vertices)
        bones = frame["digits"][name]
        dirs = [unit(diff(link["end"], link["start"])) for link in bones]
        axis = unit(cross(palm["tangents"][name],
                          palm["thumb_opposition"] if thumb else palm["normal"]))
        across = mul(axis, -sign if thumb else sign)
        for j, link in enumerate(bones):
            bone = name+"."+labels[j]
            # Space loops away from the compressed inside of a hinge.
            samples = ([(.32, .96), (.64, .87), (.86, .94), (1, 1.04)] if j == 0 else
                       [(.54, .88), (1, .99)] if j == 1 else
                       [(.39, .94), (.48, .96), (.76, .98), (1, .91), (1.15, .75), (1.22, .62), (1.29, .34)])
            for fraction, taper in samples:
                p = mix(link["start"], link["end"], min(1, fraction))
                if fraction > 1:
                    p = add(p, mul(dirs[j], (fraction-1)*3*link["radii"][1]))
                r0, r1 = link["radii"]
                r = (r0 + min(1, fraction)*(r1-r0))*taper
                direction = dirs[j]
                blend = {bone: 1}
                if fraction == 1 and j < 2:
                    direction = unit(add(direction, dirs[j+1]))
                    blend = {bone: .5, name+"."+labels[j+1]: .5}
                inward = mul(unit(cross(direction, across)), sign if thumb else -sign)
                loop = []
                for i in range(10):
                    a = math.tau*(i-4)/10
                    ca, sa = math.cos(a), math.sin(a)
                    # The nail side is flatter, the pulp side is rounded.
                    flatten = .82 if j == 2 and sa < 0 else .97
                    if j == 2 and .48 <= fraction <= 1.15 and sa < -.5:
                        flatten = .89
                    if j < 2 and fraction == 1 and sa > .5:
                        flatten = .84
                    q = add(add(p, mul(across, r*ca)), mul(inward, r*sa*flatten))
                    loop.append(vertex(q, blend))
                bridge(last, loop)
                last = loop
        tip = vertex(add(bones[-1]["end"], mul(dirs[-1], bones[-1]["radii"][1])),
                     {name+"."+labels[-1]: 1})
        for i in range(10):
            faces.append((last[i-1], last[i], tip))
        groups[name] = (first_vertex, len(vertices))
    return vertices, faces, weights, groups
