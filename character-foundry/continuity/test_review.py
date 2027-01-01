import unittest

import numpy as np

from multiview import projection, reconstruct, triangulate
from review import summarize


def camera(yaw):
    c, s = np.cos(yaw), np.sin(yaw)
    world = np.array([[c, 0, s, 0], [0, 1, 0, 1.5], [-s, 0, c, 0], [0, 0, 0, 1]])
    return dict(world=world.T.flatten().tolist(), projection=np.eye(4).flatten().tolist())


class CalibrationTests(unittest.TestCase):
    def setUp(self):
        self.cameras = dict(front=camera(0), rear=camera(np.pi), profile=camera(np.pi / 2))
        self.uv = dict(front=[55, 40], profile=[35, 40])

    def test_known_point_and_scale(self):
        actual = triangulate(self.cameras, self.uv, 100)
        np.testing.assert_allclose(actual["xyz"], [.1, 1.7, .3])
        self.assertLess(actual["max_error_px"], 1e-9)
        point = projection(self.cameras["rear"], 200) @ [.1, 1.7, .3, 1]
        np.testing.assert_allclose(point, [90, 80])

    def test_bad_matches(self):
        for pixels in (dict(front=[5, 3]), dict(front=[5, 3], rear=[95, 3]),
                       dict(self.uv, profile=[3, 20]), dict(self.uv, profile=[-1, 40]),
                       dict(self.uv, profile=[np.nan, 40])):
            with self.subTest(pixels=pixels), self.assertRaises(ValueError):
                triangulate(self.cameras, pixels, 100)

    def test_no_mixed_poses(self):
        data = {"cameras": {"peak-front": camera(0), "start-profile": camera(np.pi/2)}}
        with self.assertRaises(KeyError):
            reconstruct(data, "peak", {"part": self.uv}, 100)


class MotionTests(unittest.TestCase):
    def setUp(self):
        frame = dict(shoulders=[[-.1, 1, 0], [.1, 1, 0]], head=[0, 1.1, 0])
        self.data = dict(tab="Heroes", replay=0, peak=1, frames=[
            dict(frame, t=0, relative=[0, 0, 0, 1]),
            dict(frame, t=1/30, relative=[0, 0, -.5, -np.sqrt(.75)])])

    def test_antipodal_step(self):
        result = summarize(self.data)
        self.assertAlmostEqual(result["step_deg"], 60)
        self.assertNotIn("width_mm", result)

    def test_invalid_capture(self):
        for change in (dict(peak=0), dict(replay=1), dict(replay=np.nan)):
            with self.subTest(change=change), self.assertRaises(ValueError):
                summarize(dict(self.data, **change))
