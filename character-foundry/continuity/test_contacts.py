import unittest

from contacts import report


class CrossingTests(unittest.TestCase):
    def setUp(self):
        self.clip = {"frames": [
            {"t": t, "contact": [
                dict(jaw=dict(mm=35-k, angle=40+k+t, views=["front"] if k < 2 else []),
                     shirt=None, rim=dict(front=12, rear=13, profile=14, elevated=15, underside=16))
                for k in range(6)]}
            for t in (0, 1, 2)]}

    def test_hidden_extreme(self):
        r = report(self.clip)
        self.assertEqual(r["angle_deg"]["value"], 47)
        self.assertEqual(r["visible_angle_deg"]["value"], 43)
        self.assertEqual(r["visible_angle_deg"]["views"], ["front"])
        self.assertEqual(r["angle_step_deg"]["value"], 1)
        self.assertEqual(r["shirt_missing"], 18)
        self.assertEqual(r["rim_open_rays"], 0)
        self.assertIsNone(r["shirt_mm"])

    def test_no_sentinel_for_absent_hit(self):
        for p in self.clip["frames"][1]["contact"]:
            p["jaw"] = None
        self.clip["frames"][1]["contact"][3]["rim"]["rear"] = 0
        r = report(self.clip)
        self.assertEqual(r["jaw_missing"], 6)
        self.assertEqual(r["first_open_ray"], dict(t=1, column=3, view="rear"))
        self.assertIsNone(r["angle_step_deg"])

    def test_bad_rays(self):
        del self.clip["frames"][0]["contact"][0]["rim"]["front"]
        with self.assertRaises(ValueError):
            report(self.clip)


class LightingTests(unittest.TestCase):
    def test_pixel_centres(self):
        import numpy as np
        from jaw_light import sample
        pixels = np.array([[2, 4], [7, 9]])
        np.testing.assert_allclose(sample(pixels, [[.5, .5], [1., 1.]]), [2, 5.5])
        with self.assertRaises(ValueError):
            sample(pixels, [[-.5, 1.]])

    def test_step_and_depth_rejection(self):
        import numpy as np
        from jaw_light import profile
        image = np.zeros((32, 32, 3))
        image[16:] = 20
        depth = np.full((32, 32), 130)
        measured = profile(image, depth, [16., 16.], [2, 0], 2.)
        self.assertAlmostEqual(measured["delta"], 20)
        depth[16:] = 0
        self.assertIsNone(profile(image, depth, [16., 16.], [2, 0], 2.)["delta"])
