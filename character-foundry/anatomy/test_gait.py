import unittest

from body import Build, add
from gait import correlation, gait, sagittal_knee
from test_audit import clip


def sequence(speed=1):
    poses = []
    for i in range(65):
        pose = {k: add(v, (0, 0, i*speed/30)) for k, v in Build().rest().items()}
        for side, offset in (("left", 1), ("right", 16)):
            if (i-offset) % 30 >= 18:
                for mark in ("heel", "toe", "ankle"):
                    key = side+"_"+mark
                    pose[key] = add(pose[key], (0, .03, 0))
        poses.append(pose)
    return clip(*poses)


class GaitTest(unittest.TestCase):
    def test_intervals(self):
        report = gait(sequence())
        self.assertEqual(len(report["cycles"]), 3)
        for side in ("left", "right"):
            m = report["medians"][side]
            self.assertAlmostEqual(m["cadence"], 120)
            self.assertAlmostEqual(m["stance_fraction"], .6)
            self.assertAlmostEqual(m["double_support_fraction"], .2)
            self.assertAlmostEqual(m["swing_clearance_mm"], 30)
        self.assertFalse(report["review"])

    def test_stop_and_backwards(self):
        stop = gait(sequence(0))
        self.assertEqual(len(stop["transitions"]), 3)
        self.assertIsNone(stop["medians"]["right"]["cadence"])
        self.assertEqual(len(gait(sequence(-1))["review"]), 3)
        with self.assertRaises(ValueError):
            gait(dict(sequence(), task="stand"))

    def test_bend_direction(self):
        take = sequence()
        for sign in (1, -1):
            p = Build().rest()
            p["left_knee"] = add(p["left_knee"], (0, 0, sign*.07))
            self.assertGreater(sign*sagittal_knee(p, "left"), 5)
        f = take["frames"][10]["pose"]
        f["left_knee"] = add(f["left_knee"], (0, 0, -.07))
        self.assertEqual(len(gait(take)["review"]), 1)

    def test_irregular(self):
        take = sequence()
        take["frames"][5]["t"] += .001
        with self.assertRaisesRegex(ValueError, "uniformly"):
            gait(take)

    def test_arm_phase(self):
        self.assertIsNone(correlation([0, 0], [1, 2]))
        self.assertAlmostEqual(correlation([1, 2, 3], [3, 2, 1]), -1)
