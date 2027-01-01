import math
import unittest

from analyze import analyze


class MotionTests(unittest.TestCase):
    def setUp(self):
        self.line = [[i/30, 1., 0.] for i in range(91)]
        self.clip = dict(fps=30, points={"root": self.line})

    def flags(self):
        return {e["kind"] for e in analyze(self.clip)["events"]}

    def test_constant_velocity_and_impulse(self):
        self.assertFalse(self.flags())
        self.line[48][1] += .1
        self.assertEqual(self.flags(), {"acceleration", "jerk"})
        self.assertAlmostEqual(analyze(self.clip)["metrics"]["root"]["acceleration"], 180)

    def test_relative_freeze(self):
        self.clip["points"]["hand"] = [[x, y+1, z] for x, y, z in self.line]
        self.clip["parents"] = {"hand": "root"}
        self.assertEqual(self.flags(), {"freeze"})

    def test_contact_resets_and_accumulates(self):
        self.clip["contacts"] = {"root": [i%2 == 0 for i in range(91)]}
        self.assertFalse(self.flags())
        self.clip["contacts"]["root"] = [True]*91
        self.assertEqual(self.flags(), {"slide"})
        self.assertAlmostEqual(analyze(self.clip)["metrics"]["root"]["slide"], 3)

    def test_repetition_and_loop(self):
        self.clip["loop"] = True
        self.assertEqual(self.flags(), {"seam"})
        for i, p in enumerate(self.line):
            p[0] = .1*math.sin(2*math.pi*i/30)
        self.assertEqual(self.flags(), {"repeat"})
        self.line[-2][0] = .01
        self.assertIn("velocity", self.flags())

    def test_invalid_input(self):
        for change in (dict(fps=0), dict(points={"p": [[1, 2, math.nan]]*4}),
                       dict(contacts={"root": [True]}), dict(parents={"root": "missing"})):
            with self.assertRaises(ValueError):
                analyze(self.clip | change)
