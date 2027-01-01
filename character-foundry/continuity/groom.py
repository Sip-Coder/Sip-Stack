"""Triangle-bound guide and hair card primitives. Coordinates in metres."""
from dataclasses import dataclass

import numpy as np

from continuity import unit, vectors


@dataclass(frozen=True)
class Preset:
    length: float
    lift: float
    curl: float
    spread: float
    radius: float


# Starting values for the lab patches only. Supply custom proportions per groom.
PRESETS = {
    "scalp": Preset(.071, .019, .005, .20, .00060),
    "brow": Preset(.008, .0014, .0004, .19, .00020),
    "lash": Preset(.007, .006, .001, .16, .00014),
    "moustache": Preset(.012, .003, .001, .23, .00030),
    "beard": Preset(.024, .006, .0018, .26, .00040),
}


def triangles(vertices, faces):
    p = vectors(vertices, 2)
    f = np.asarray(faces)
    if (f.ndim != 2 or f.shape[1] != 3 or f.dtype.kind not in "iu"
            or not f.size or f.min() < 0 or f.max() >= len(p)):
        raise ValueError("expected valid triangle indices")
    return p[f]


def frames(tris):
    """Columns are first edge, transverse tangent and outward normal."""
    edge = tris[:, 1] - tris[:, 0]
    other = tris[:, 2] - tris[:, 0]
    normal = np.cross(edge, other)
    if np.any(np.linalg.norm(normal, axis=1) < 1e-10):
        raise ValueError("degenerate attachment triangle")
    x, z = unit(edge), unit(normal)
    return np.stack((x, np.cross(z, x), z), axis=-1)


@dataclass(frozen=True)
class Binding:
    faces: np.ndarray
    ids: np.ndarray
    weights: np.ndarray
    local: np.ndarray
    radii: np.ndarray

    def targets(self, vertices, faces):
        if not np.array_equal(faces, self.faces):
            raise ValueError("topology changed, rebind from approved rest mesh")
        tris = triangles(vertices, faces)[self.ids]
        return (np.einsum("ni,nij->nj", self.weights, tris), frames(tris))

    def pose(self, vertices, faces):
        roots, basis = self.targets(vertices, faces)
        return roots[:, None] + np.einsum("nij,nkj->nki", basis, self.local)

    def inspect(self, vertices, faces, curves):
        """Measure an independently evaluated groom, in the same posed space."""
        roots, basis = self.targets(vertices, faces)
        p = vectors(curves, 3)
        if p.shape != self.local.shape:
            raise ValueError("guide layout changed")
        error = p[:, 0] - roots
        normal = basis[:, :, 2]
        lift = (error * normal).sum(-1)
        slide = np.linalg.norm(error - normal * lift[:, None], axis=-1)
        drift = np.linalg.norm(error, axis=-1)
        reference = np.linalg.norm(np.diff(self.local, axis=1), axis=-1).sum(axis=1)
        length = np.linalg.norm(np.diff(p, axis=1), axis=-1).sum(axis=1)
        return dict(root_mm=float(1000 * drift.max()), worst_root=int(drift.argmax()),
                    slide_mm=float(1000 * slide.max()), lift_mm=float(1000 * max(0., lift.max())),
                    sink_mm=float(1000 * max(0., -lift.min())),
                    length_error_pct=float(100 * np.abs(length / reference - 1).max()))


def grow(vertices, faces, flow, count, preset, seed, density=None, steps=9):
    """Sample once on rest triangles. Reuse the same Binding throughout a shot.

    Flow supplies a comb direction at each vertex. Density is per triangle.
    """
    tris = triangles(vertices, faces)
    comb = vectors(flow, 2)
    if comb.shape != np.shape(vertices) or count < 1 or steps < 3:
        raise ValueError("invalid comb field or sampling count")
    if not (preset.length > 0 and preset.radius > 0 and preset.lift >= 0):
        raise ValueError("invalid strand dimensions")
    area = np.linalg.norm(np.cross(tris[:, 1]-tris[:, 0], tris[:, 2]-tris[:, 0]), axis=1)
    if density is not None:
        mask = np.asarray(density, float)
        if mask.shape != area.shape or (mask < 0).any():
            raise ValueError("invalid face density")
        area *= mask
    if not np.isfinite(area).all() or area.sum() <= 0:
        raise ValueError("empty or invalid growing area")
    rng = np.random.default_rng(seed)
    ids = rng.choice(len(area), size=count, p=area/area.sum())
    weights = rng.dirichlet(np.ones(3), count)
    basis = frames(tris[ids])
    direction = np.einsum("ni,nij->nj", weights, comb[np.asarray(faces)[ids]])
    local = np.einsum("nji,nj->ni", basis, direction)
    local[:, 2] = 0
    forward = unit(local)
    normal = np.array([0., 0., 1.])
    across = np.cross(normal, forward)
    t = np.linspace(0, 1, steps)[None, :, None]
    variation = rng.uniform(.77, 1.19, (count, 1, 1))
    splay = rng.uniform(-preset.spread, preset.spread, (count, 1, 1))
    phase = rng.uniform(-np.pi, np.pi, (count, 1, 1))
    travel = preset.length * variation * t
    wave = preset.curl * t * np.sin(phase + 2*np.pi*t)
    # Lift from the skin, then exit in the comb direction. Preserve t=0 exactly.
    path = (travel * forward[:, None] + across[:, None] * (splay * travel * t + wave)
            + normal * preset.lift * variation * t * (2.8 - 2*t))
    radii = preset.radius * variation[:, 0] * (1 - .95 * t[0, :, 0] ** 1.45)
    return Binding(np.array(faces, copy=True), ids, weights, path, radii)


def ribbon(guide, across, width):
    """Parallel-transport a tapered strip, returning interleaved rails and UVs."""
    points = vectors(guide, 2)
    if len(points) < 3 or not np.isfinite(width) or width <= 0:
        raise ValueError("invalid ribbon")
    segments = np.diff(points, axis=0)
    edge = unit(segments)
    tangent = np.vstack([edge[0], unit(edge[:-1]+edge[1:]), edge[-1]])
    distance = np.r_[0., np.cumsum(np.linalg.norm(segments, axis=-1))]
    v = distance / distance[-1]
    x = vectors(across, 1)
    x = unit(x - tangent[0] * (x @ tangent[0]))
    rails = []
    for i, axis in enumerate(tangent):
        if i:
            # Minimal rotation between adjacent tangents via Rodrigues' formula.
            last = tangent[i-1]
            denom = 1 + last @ axis
            if denom < 1e-6:
                raise ValueError("guide reverses direction")
            cross = np.cross(last, axis)
            delta = np.cross(cross, x)
            x = unit(x + delta + np.cross(cross, delta) / denom)
        offset = x * width * .5 * (1 - .94 * v[i] ** 1.6)
        rails.extend((points[i]-offset, points[i]+offset))
    uv = np.column_stack((np.tile([0., 1.], len(v)), np.repeat(v, 2)))
    quads = np.arange(0, 2*(len(v)-1), 2)[:, None] + [0, 1, 3, 2]
    return np.array(rails), quads, uv
