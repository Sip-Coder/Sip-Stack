"""Body-only Foundry landmarks, lengths and analytic IK. Metres, Y up, +Z forward."""
from dataclasses import dataclass, fields
from math import cos, dist, isfinite, radians, sqrt

SIDES = ("left", "right")  # anatomical left is +X for a subject facing +Z
CHAINS = (("shoulder", "elbow", "wrist"), ("hip", "knee", "ankle"))
LANDMARKS = ("shoulder", "elbow", "wrist", "hip", "knee", "ankle", "heel", "toe")
KEYS = tuple(f"{side}_{joint}" for side in SIDES for joint in LANDMARKS)
SEGMENTS = tuple((f"{side}_{a}", f"{side}_{b}") for side in SIDES
                 for chain in CHAINS for a, b in zip(chain, chain[1:]))
EPS = 1e-9


def add(a, b):
    return tuple(x + y for x, y in zip(a, b, strict=True))


def mul(a, k):
    return tuple(x * k for x in a)


def sub(a, b):
    return add(a, mul(b, -1))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def length(a):
    return sqrt(dot(a, a))


def unit(a):
    n = length(a)
    if n < EPS:
        raise ValueError("Direction undefined for coincident points")
    return mul(a, 1 / n)


def midpoint(a, b):
    return mul(add(a, b), .5)


def vector(v):
    if not isinstance(v, (list, tuple)) or len(v) != 3 or not all(
            type(x) in (float, int) and isfinite(x) for x in v):
        raise ValueError(f"Expected three finite coordinates, got {v!r}")
    return tuple(v)


def validate(pose):
    if not isinstance(pose, dict) or set(pose) != set(KEYS):
        raise ValueError(f"Expected exactly {KEYS}")
    result = {k: vector(pose[k]) for k in KEYS}
    pairs = SEGMENTS + tuple((f"left_{k}", f"right_{k}") for k in ("hip", "shoulder"))
    for a, b in pairs:
        if dist(result[a], result[b]) < EPS:
            raise ValueError(f"Collapsed segment {a} to {b}")
    return result


@dataclass(frozen=True)
class Build:
    """Joint centres. Widths are bilateral, lengths are unilateral."""
    shoulder_width: float = .39
    hip_width: float = .19
    torso: float = .54
    upper_arm: float = .30
    forearm: float = .25
    thigh: float = .42
    shin: float = .41
    ankle_height: float = .075
    heel: float = .065
    toe: float = .175

    def __post_init__(self):
        for f in fields(self):
            x = getattr(self, f.name)
            if type(x) not in (float, int) or not isfinite(x) or x <= EPS:
                raise ValueError(f"Invalid {f.name}")

    def rest(self):
        out = {}
        for side, sign in zip(SIDES, (1, -1)):
            x, y = self.hip_width * sign / 2, self.ankle_height
            hip = y + self.shin + self.thigh
            sx, sy = self.shoulder_width * sign / 2, hip + self.torso
            out.update({side + "_" + k: v for k, v in {
                "shoulder": (sx, sy, 0), "elbow": (sx, sy-self.upper_arm, 0),
                "wrist": (sx, sy-self.upper_arm-self.forearm, 0),
                "hip": (x, hip, 0), "knee": (x, y+self.shin, 0),
                "ankle": (x, y, 0), "heel": (x, 0, -self.heel),
                "toe": (x, 0, self.toe)}.items()})
        return out


def solve(root, goal, pole, upper, lower, flex=(0, 155)):
    """Two-bone IK with a world-space pole. Returns hinge, end, residual metres."""
    root, goal, pole = map(vector, (root, goal, pole))
    if not (all(isfinite(x) and x > EPS for x in (upper, lower))
            and 0 <= flex[0] <= flex[1] < 180):
        raise ValueError("Invalid lengths or flexion interval")
    delta = sub(goal, root)
    axis = unit(delta) if length(delta) > EPS else (0, -1, 0)

    def reach(degrees):
        return sqrt(upper**2 + lower**2 + 2*upper*lower*cos(radians(degrees)))

    d = min(reach(flex[0]), max(reach(flex[1]), length(delta)))
    along = (upper**2 - lower**2 + d*d) / (2*d)
    off = sqrt(max(0., upper**2 - along**2))
    v = sub(pole, root)
    normal = sub(v, mul(axis, dot(v, axis)))
    if length(normal) < EPS:
        # Stable for cold seeks. Supply a continuous pole to preserve bend side.
        v = (0, 0, 1) if abs(axis[2]) < .9 else (1, 0, 0)
        normal = sub(v, mul(axis, dot(v, axis)))
    hinge = add(add(root, mul(axis, along)), mul(unit(normal), off))
    end = add(root, mul(axis, d))
    return hinge, end, dist(goal, end)


def retarget(source, target, locks=None):
    """Transfer directions to target lengths, optionally pinning world ankles.

    The caller supplies source root travel in destination metres and manages
    contact intervals. Residuals expose unreachable locks without lengthening.
    """
    p = validate(source)
    locks = {} if locks is None else locks
    if set(locks) - set(SIDES):
        raise ValueError("Ankle locks use anatomical side keys")
    pelvis = midpoint(p["left_hip"], p["right_hip"])
    shoulder = midpoint(p["left_shoulder"], p["right_shoulder"])
    chest = add(pelvis, mul(unit(sub(shoulder, pelvis)), target.torso))
    out, errors = {}, {}
    for side in SIDES:
        k = side + "_"
        for joint, origin, dest, width in (
                ("hip", pelvis, pelvis, target.hip_width),
                ("shoulder", shoulder, chest, target.shoulder_width)):
            out[k+joint] = add(dest, mul(unit(sub(p[k+joint], origin)), width/2))
        for chain, sizes in zip(CHAINS, ((target.upper_arm, target.forearm),
                                         (target.thigh, target.shin))):
            for a, b, size in zip(chain, chain[1:], sizes):
                out[k+b] = add(out[k+a], mul(unit(sub(p[k+b], p[k+a])), size))
        if side in locks:
            out[k+"knee"], out[k+"ankle"], errors[side] = solve(
                out[k+"hip"], locks[side], out[k+"knee"], target.thigh, target.shin)
        # Keep the foot rigid by reconstructing its sagittal basis.
        forward = unit(sub(p[k+"toe"], p[k+"heel"]))
        v = sub(p[k+"heel"], p[k+"ankle"])
        down = unit(sub(v, mul(forward, dot(v, forward))))
        sole = add(out[k+"ankle"], mul(down, target.ankle_height))
        out[k+"heel"] = add(sole, mul(forward, -target.heel))
        out[k+"toe"] = add(sole, mul(forward, target.toe))
    return out, errors
