import math
import unittest

from rotations import audit, rotation_vector


def key(degrees):
    angle = math.radians(degrees)/2
    return [0, math.sin(angle), 0, math.cos(angle)]


def clip(*angles):
    return dict(tracks=[dict(type="quaternion", name="elbow", times=list(range(len(angles))),
                             values=sum(map(key, angles), []))])


class RotationTest(unittest.TestCase):
    def test_sign_and_wrap(self):
        self.assertAlmostEqual(rotation_vector(key(179), key(-179))[1], 2)
        self.assertAlmostEqual(rotation_vector(key(-179), key(179))[1], -2)
        self.assertFalse(audit(clip(0, 0, 360), True)["flagged"])

    def test_velocity_and_position(self):
        self.assertEqual(audit(clip(0, 30, 0), True)["flagged"], ["elbow"])
        self.assertEqual(audit(clip(0, 1, 2), True)["flagged"], ["elbow"])
        self.assertFalse(audit(clip(0, 1, 2))["flagged"])

    def test_bad_keys(self):
        bad = clip(0, 30, 0)
        bad["tracks"][0]["values"][2] = 1
        with self.assertRaises(ValueError):
            audit(bad)
        bad = clip(0, 30, 0)
        bad["tracks"][0]["times"][1] = 0
        with self.assertRaises(ValueError):
            audit(bad)
