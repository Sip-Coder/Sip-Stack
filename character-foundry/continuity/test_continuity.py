import unittest

import numpy as np

from continuity import audit, measure
from reference import blend, example


class SkinningTests(unittest.TestCase):
    def test_twist_control(self):
        linear, dual = (audit(example(m)) for m in ("linear", "dual"))
        self.assertEqual(linear["failed"], ["width_mm"])
        self.assertEqual(dual["failed"], [])
        width = lambda r: r["worst"]["width_mm"]["value"]
        self.assertAlmostEqual(width(linear) / width(dual), np.cos(np.deg2rad(40)))

    def test_antipodes_and_translation(self):
        q = np.array([1, 0, 0, 1]) / np.sqrt(2)
        for method in ("linear", "dual"):
            actual = blend([[1, 0, 0]], [q, -q], [[0, 2, 0], [2, 0, 0]], [.5, .5], method)
            np.testing.assert_allclose(actual, [[1, 2, 0]], atol=1e-12)

    def test_nonrigid_rejected(self):
        with self.assertRaises(ValueError):
            blend([[0, 0, 0]], [[1, 2, 3, 4]], [[0, 0, 0]], [1], "dual")


class AuditTests(unittest.TestCase):
    def setUp(self):
        self.clip = example()
        self.frames = self.clip["frames"]

    def test_open_and_sharp(self):
        for f in self.frames:
            f["cover"] = [[.01] * 24, [.02] * 24]
            f["seam"] = [[[0, 1, 0], [0, 1, 0]]]
        self.clip["limits"].update(lower_mm=1, upper_mm=10, seam_deg=25)
        self.frames[3]["cover"][0][4] = -.001
        self.frames[4]["seam"][0][1] = [1, 0, 0]
        result = audit(self.clip)
        self.assertEqual(set(result["failed"]), {"lower_mm", "seam_deg"})
        self.assertEqual(result["worst"]["lower_mm"]["time"], .75)
        self.assertEqual(result["worst"]["seam_deg"]["value"], 90)

    def test_seek_drift(self):
        self.frames[-1]["rings"][0][2][2] += .01
        failures = audit(self.clip)["failed"]
        self.assertIn("replay_mm", failures)
        self.assertIn("anchor_mm", failures)
        self.assertNotIn("speed_m_s", failures)

    def test_pinch_and_fold(self):
        for p in self.frames[0]["rings"][4]:
            p[0] *= .5
        self.frames[0]["rings"][3][0][1] += .04
        failures = audit(self.clip)["failed"]
        for key in ("width_mm", "advance_mm", "bend_deg"):
            self.assertIn(key, failures)

    def test_missing_evidence(self):
        self.clip["frames"] = self.frames[:3]
        with self.assertRaisesRegex(ValueError, "replay"):
            audit(self.clip)
        self.clip["limits"]["upper_mm"] = 1
        with self.assertRaisesRegex(ValueError, "upper"):
            audit(self.clip)

    def test_invalid_input(self):
        self.frames[0]["rings"][1][0][0] = float("nan")
        with self.assertRaises(ValueError):
            measure(self.frames[0])
        self.frames[1]["seam"] = [[[0, 0, 0], [1, 0, 0]]]
        with self.assertRaises(ValueError):
            measure(self.frames[1])
