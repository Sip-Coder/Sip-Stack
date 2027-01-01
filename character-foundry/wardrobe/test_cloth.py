import unittest

import numpy as np

from clearance import inspect
from cloth import bake, batches, close_cycle, metrics


class Clipping(unittest.TestCase):
    def setUp(self):
        self.triangle = np.array([[-2, -1, 0], [2, -1, 0], [0, 2, 0]], dtype=float)

    def check_at(self, path, depth=6):
        return inspect([self.triangle]*len(path), [[0, 1, 2]], np.array(path)[:, None],
                       [.1], depth=depth)

    def test_interior_and_edge(self):
        self.assertTrue(self.check_at([[0, 0, .11]])["ok"])
        self.assertFalse(self.check_at([[0, 0, .1009]])["ok"])
        self.assertFalse(self.check_at([[0, -1.05, 0]])["ok"])
        self.assertFalse(self.check_at([[0, 2.05, 0]])["ok"])

    def test_crossing_between_frames(self):
        for sign in [-1, 1]:
            self.assertTrue(self.check_at([[0, 0, sign]])["ok"])
        report = self.check_at([[0, 0, -1], [0, 0, 1]])
        self.assertFalse(report["ok"])
        self.assertEqual(report["time_index"], .5)
        self.assertAlmostEqual(report["min_sample_m"], -.1)

    def test_unresolved_is_failure(self):
        motion = [[-.2, 0, .12], [.2, 0, .12]]
        report = self.check_at(motion, depth=0)
        self.assertFalse(report["ok"])
        self.assertEqual(report["unresolved"], 1)
        self.assertTrue(self.check_at(motion)["ok"])

    def test_second_proxy_and_invalid_inputs(self):
        report = inspect([self.triangle], [[0, 1, 2]], [[[0, 0, 1], [0, 0, 0]]], [.1, .1])
        self.assertFalse(report["ok"])
        self.assertEqual(report["proxy"], 1)
        for faces in ([[0, 1, 1]], [[0, 1, 3]], [[-1, 0, 1]], []):
            with self.assertRaises(ValueError):
                inspect([self.triangle], faces, [[[0, 0, 0]]], [.1])
        with self.assertRaises(ValueError):
            self.check_at([[0, np.nan, 0]])


class Dynamics(unittest.TestCase):
    def test_colors(self):
        for a, b, _ in batches(13, 15):
            self.assertEqual(len(set(np.r_[a, b])), len(a)+len(b))

    def test_replay(self):
        history = np.arange(11)[:, None, None]
        frames = close_cycle(history, 5)
        self.assertEqual(frames[0], 5)
        self.assertEqual(frames[-1], 5)
        with self.assertRaises(ValueError):
            close_cycle(history[:-1], 5)

    def test_default_apron(self):
        result = metrics(bake())
        self.assertTrue(result["ok"], result)
        self.assertLess(result["pin_m"], 1e-7)
        self.assertLess(result["extension"], .04)
        self.assertLess(result["step_m"], .015)
        self.assertLess(result["seam_delta_m"], .003)
        self.assertEqual(result["seam_m"], 0)


if __name__ == "__main__":
    unittest.main()
