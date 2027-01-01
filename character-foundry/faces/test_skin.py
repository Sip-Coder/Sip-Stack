import unittest

from skin import linear, measure, patches


class Lighting(unittest.TestCase):
    def test_srgb_rails(self):
        self.assertAlmostEqual(linear(128), .21586, places=5)
        stats = measure([(255, 0, 0), (0, 0, 0)])
        self.assertEqual(stats["railPct"], 50)
        self.assertAlmostEqual(stats["mean"], .1063)
        self.assertAlmostEqual(stats["p95"], .2126)

    def test_reject_bad_frame(self):
        points = [[.5, .5, 0]] * 478
        with self.assertRaises(ValueError):
            patches(points)
        points[468] = [.3, .5, 0]
        self.assertEqual(patches(points)["nose"], (320, 320, 11))
        points[205] = [0, .5, 0]
        with self.assertRaises(ValueError):
            patches(points)
