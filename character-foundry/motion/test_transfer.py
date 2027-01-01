import unittest

from compare import angle, compare
from track import clean


class TransferTests(unittest.TestCase):
    def test_bridge(self):
        p = [[i, 0, 0] for i in range(7)]
        p[2] = p[3] = None
        out, gaps = clean(p, [1, 1, 0, 0, 1, 1, 1], .7, 2)
        self.assertEqual(gaps, [[2, 3]])
        self.assertEqual(out[3], [3, 0, 0])

    def test_gaps(self):
        for mask in [[1, 0, 0, 0, 1], [0, 1, 1, 1, 1], [1, 1, 1, 1, 0]]:
            with self.assertRaises(ValueError):
                clean([[0]*3]*5, mask, .7, 2)

    def test_rotation(self):
        self.assertAlmostEqual(angle([0, 1, 0], [0, 0, -1]), 90)
        with self.assertRaises(ValueError):
            angle([0]*3, [0, 1, 0])

    def test_cropped_comparison(self):
        points = {name+side: [[j, i*j, 0] for i in range(8)]
                  for j, name in enumerate(["arm", "elbow", "hand"]) for side in "LR"}
        source = dict(fps=30, points=points)
        excerpt = dict(fps=30, points={k: v[3:] for k, v in points.items()}, start_frame=3)
        self.assertLess(compare(source, excerpt)["armL"]["max_deg"], .00001)
        with self.assertRaises(ValueError):
            compare(source, excerpt | {"start_frame": 4})
