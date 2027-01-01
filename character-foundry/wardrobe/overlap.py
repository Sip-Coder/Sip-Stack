"""Static triangle intersection screen for small garment meshes in metres."""
import numpy as np


def overlaps(vertices, faces, epsilon=1e-9):
    """Inclusive SAT, including coplanar separation axes. Exclude shared indices."""
    vertices, faces = np.asarray(vertices), np.asarray(faces)
    if (vertices.ndim != 2 or vertices.shape[1] != 3 or not np.isfinite(vertices).all()
            or faces.ndim != 2 or faces.shape[1] != 3 or not len(faces)
            or not np.issubdtype(faces.dtype, np.integer)
            or faces.min() < 0 or faces.max() >= len(vertices)):
        raise ValueError("invalid mesh")
    tri = vertices[faces]
    low, high = tri.min(1), tri.max(1)
    edges = np.roll(tri, -1, axis=1)-tri
    normal = np.cross(edges[:, 0], edges[:, 1])
    if np.any(np.linalg.norm(normal, axis=1) < 1e-12):
        raise ValueError("collapsed face")
    # Sweep the longest dimension. Bound memory even for a dense fold.
    axis = np.ptp(vertices, axis=0).argmax()
    order = np.argsort(low[:, axis])
    ends = np.searchsorted(low[order, axis], high[:, axis]+epsilon, side="right")
    candidates = []
    for k, i in enumerate(order):
        other = order[k+1:ends[i]]
        mask = ((low[other] <= high[i]+epsilon) &
                (low[i] <= high[other]+epsilon)).all(1)
        ids = other[mask]
        ids = ids[~(faces[ids, :, None] == faces[i]).any((1, 2))]
        candidates.extend((i, j) for j in ids)
    hits = []
    for start in range(0, len(candidates), 2048):
        pairs = np.asarray(candidates[start:start+2048])
        i, j = pairs.T
        axes = np.concatenate([normal[i, None], normal[j, None],
                               np.cross(edges[i, :, None], edges[j, None]).reshape(-1, 9, 3),
                               np.cross(normal[i, None], edges[i]),
                               np.cross(normal[j, None], edges[j])], axis=1)
        length = np.linalg.norm(axes, axis=2)
        a = tri[i] @ axes.transpose(0, 2, 1)
        b = tri[j] @ axes.transpose(0, 2, 1)
        separate = ((a.max(1)+epsilon*length < b.min(1)) |
                    (b.max(1)+epsilon*length < a.min(1)))
        hits.extend(pairs[~separate.any(1)].tolist())
    return hits
