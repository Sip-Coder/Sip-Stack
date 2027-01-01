from collections import Counter
import unittest

from cage import build
from poses import ANGLES, pose_frame
from validate import connected, validate


class Retopology(unittest.TestCase):
    def test_right_palm_has_radial_thumb_on_positive_x(self):
        palm = pose_frame("relaxed", "R")["palm"]
        self.assertGreater(palm["sockets"]["thumb"][0], palm["sockets"]["little"][0])
        self.assertEqual(palm["normal"], (0, 0, 1))

    def test_identical_bilateral_topology(self):
        pattern = None
        for name in ANGLES:
            right = None
            for side in "RL":
                frame = pose_frame(name, side)
                points, faces, weights, selections = build(frame)
                self.assertEqual(len(weights), len(points))
                self.assertTrue(connected(len(points), faces))
                if right is None:
                    right = points
                else:
                    self.assertEqual(points, [(-x, y, z) for x, y, z in right])
                if pattern is None:
                    pattern = faces
                self.assertEqual(faces, pattern)
                self.assertEqual(set(selections), set(frame["digits"]))
                for binding in weights:
                    self.assertAlmostEqual(sum(binding.values()), 1)
                edges = Counter(tuple(sorted((a, b))) for poly in faces
                                for a, b in zip(poly, poly[1:]+poly[:1]))
                self.assertEqual(set(edges.values()), {1, 2})
                boundary = [edge for edge, n in edges.items() if n == 1]
                self.assertEqual(len(boundary), 28)
                self.assertTrue(all(points[i][1] == -116 for edge in boundary for i in edge))
                self.assertEqual(len(points)-len(edges)+len(faces), 1)

    def test_block_servo_and_detached_root(self):
        frame = pose_frame("point")
        frame["kind"] = "hummin"
        with self.assertRaises(ValueError):
            build(frame)
        frame["kind"] = "human"
        frame["palm"]["sockets"]["little"] = (200, 0, 0)
        self.assertFalse(validate(frame)["pass"])
        with self.assertRaises(ValueError):
            build(frame)
