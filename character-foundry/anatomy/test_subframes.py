import unittest

from subframes import MARKS, measure


class InterpolationTest(unittest.TestCase):
    def setUp(self):
        self.flat = dict.fromkeys(MARKS, (0, .3, 0))
        self.frames = [dict(pose=self.flat.copy(), contacts=list(MARKS)) for i in range(3)]

    def test_keyed_feet_hide_a_dip(self):
        def sag(i, fraction):
            dy = -.0004 if i == 1 and fraction == .5 else 0
            return dict(self.flat, right_toe=(0, .3+dy, 0))

        report = measure(self.frames, .3, sag)
        self.assertFalse(report["passed"])
        self.assertAlmostEqual(report["peaks"]["penetration"]["mm"], .4)
        self.assertEqual(report["peaks"]["penetration"]["frame"], 2.5)
        self.assertEqual(report["tested"], 24)

    def test_continuous_plant_uses_first_anchor(self):
        self.frames[1]["pose"]["right_toe"] = (.00008, .3, 0)
        def creeping(i, fraction):
            return dict(self.flat, right_toe=((i+fraction)*.00008, .3, 0))
        report = measure(self.frames, .3, creeping)
        self.assertAlmostEqual(report["peaks"]["slide"]["mm"], .14)
        self.assertFalse(report["passed"])
        self.frames[2]["contacts"].remove("right_toe")
        self.assertTrue(measure(self.frames, .3, creeping)["passed"])

    def test_missing_evidence(self):
        with self.assertRaises(ValueError):
            measure(self.frames, .3, lambda i, f: dict(self.flat, left_toe=(0, float("nan"), 0)))
        for frame in self.frames:
            frame["contacts"] = []
        with self.assertRaises(ValueError):
            measure(self.frames, .3, lambda i, f: self.flat)
