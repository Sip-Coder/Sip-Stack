import unittest

import numpy as np

from clearance import distance
from folds import build, export, pieces
from overlap import overlaps


class Folds(unittest.TestCase):
    def test_nominal_lengths(self):
        for name, (points, faces, _) in pieces():
            if name.startswith("loop"):
                grid = points.reshape(33, 19, 3)
                for axis, length in [(0, .166), (1, .054)]:
                    measured = np.linalg.norm(np.diff(grid, axis=axis), axis=2).sum(axis)
                    np.testing.assert_allclose(measured, length, atol=.00005)
                # Two long selvedges and the two raw ends stay uncapped.
                edges = np.sort(np.vstack((faces[:, :2], faces[:, 1:], faces[:, [2, 0]])))
                counts = np.unique(edges, axis=0, return_counts=True)[1]
                self.assertEqual(np.count_nonzero(counts == 1), 2*(32+18))
                self.assertEqual(counts.max(), 2)
                self.assertGreater(np.ptp(grid[16, :, 1]), 2*np.ptp(grid[0, :, 1]))

    def test_roots_and_budget(self):
        parts = dict(pieces())
        parts.update(dict(pieces(True)))
        p, f, _ = parts.pop("knot")
        for name, (pos, _, _) in parts.items():
            roots = pos[np.linalg.norm(pos, axis=1) < .022]
            gap = min(distance(p[f], v).min() for v in roots)
            self.assertLess(gap, .0008, name)
        for tie in (False, True):
            self.assertLess(len(build(tie)[1]), 3500)
            self.assertLess(len(export(tie)), 85000)

    def test_crossing_coplanar_and_adjacent(self):
        points = np.array([[0, 0, 0], [1, 0, 0], [0, 1, 0],
                           [.2, .2, -1], [.2, .2, 1], [.4, .2, 0],
                           [.3, .6, 0], [.1, .5, 0], [.95, .95, 0]])
        f = [0, 1, 2]
        self.assertTrue(overlaps(points, [f, [3, 4, 5]]))
        self.assertTrue(overlaps(points, [f, [5, 6, 7]]))
        self.assertFalse(overlaps(points, [f, [1, 2, 8]]))
        points[6:8, :2] += [.5, .25]
        self.assertFalse(overlaps(points, [f, [6, 7, 8]]))


if __name__ == "__main__":
    unittest.main()
