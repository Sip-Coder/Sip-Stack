from copy import deepcopy
from math import cos, pi, sin
import unittest

from wrist import check


class Wrist(unittest.TestCase):
    def setUp(self):
        angles = [i*pi/14 for i in range(28)]
        ring = [{"position": [25*cos(t), 0, 16*sin(t)], "normal": [cos(t), 0, sin(t)]}
                for t in angles]
        sample = {"hand": ring, "forearm": deepcopy(ring[::-1])}
        self.data = dict(kind="human", side="R", units="mm", samples=[sample, deepcopy(sample)])
        self.hand = self.data["samples"][1]["hand"]

    def test_gap_at_one_vertex_with_seated_centre(self):
        self.assertTrue(check(self.data)["pass"])
        self.hand[9]["position"][1] = .4
        self.hand[23]["position"][1] = -.4
        self.assertIn("wrist_surface_gap:1:9", check(self.data)["errors"])

    def test_normal_break(self):
        self.hand[7]["normal"] = [0, 0, -1]
        result = check(self.data)
        self.assertEqual(result["errors"], ["wrist_normal:1:7"])

    def test_slip_with_identical_silhouette(self):
        self.hand.append(self.hand.pop(0))
        self.assertFalse(check(self.data)["pass"])

    def test_incomplete_or_mechanical(self):
        self.hand.pop()
        with self.assertRaises(ValueError):
            check(self.data)
        self.data["kind"] = "hummin"
        with self.assertRaisesRegex(ValueError, "human wrist"):
            check(self.data)
