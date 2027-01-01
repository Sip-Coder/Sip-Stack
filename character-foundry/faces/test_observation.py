import unittest

try:
    import numpy as np
    from multiview import camera, solve
    from observe import runs
except ModuleNotFoundError as exc:
    if exc.name not in {"numpy", "PIL"}:
        raise
    np = None


@unittest.skipIf(np is None, "numpy and Pillow needed for projection tests")
class Projection(unittest.TestCase):
    def test_roundtrip(self):
        points = np.array([[.2, .15, -.03], [-.2, -.03, .1], [.01, .3, .04]])
        cameras, pixels = [], []
        for angle in (-.6, .6):
            c, s = np.cos(angle), np.sin(angle)
            world = np.array([[c,0,s,.2], [0,1,0,.5], [-s,0,c,1.4], [0,0,0,1]])
            projection = np.diag([3., 3., -1., 1.])
            cameras.append(camera(dict(world=world.T.ravel(), projection=projection.T.ravel())))
            pixels.append(np.array([(projection @ np.linalg.solve(world, np.r_[p, 1]))[:2]
                                    for p in points]))
        np.testing.assert_allclose(solve(cameras, pixels), points, atol=1e-10)
        with self.assertRaises(ValueError):
            solve(cameras[:1]*2, pixels)
        pixels[0][0, 0] = np.nan
        with self.assertRaises(ValueError):
            solve(cameras, pixels)

    def test_closure_count(self):
        self.assertEqual(runs([1, 1, 0, 0, 1, 0, 1, 1, 1]), [2, 1, 3])
        self.assertEqual(runs([0, 0]), [])

    def test_clock_and_signal(self):
        from calibrate import calibration
        from copy import deepcopy
        samples = [{"lipMm": k, "scores": {"jawOpen": 0},
                    "projected": {"lip_gap": k*.01}, "t": k/60} for k in range(32)]
        track = dict(index=0, name="probe", samples=samples)
        result = calibration(track, track)
        self.assertAlmostEqual(result["lip_correlation"], 1)
        self.assertIsNone(result["jaw_correlation"])
        shifted = deepcopy(track)
        shifted["samples"][10]["t"] += .02
        with self.assertRaises(ValueError):
            calibration(shifted, track)
