import unittest

from performance import CAST, FPS, make, pose, validate


class Rehearsal(unittest.TestCase):
    def test_clock(self):
        times = set()
        for name in CAST:
            clip = make(name)
            validate(clip)
            frames = clip["frames"]
            self.assertEqual(frames[0], frames[-1])
            times.add(next(i for i, f in enumerate(frames) if f["eyeBlinkLeft"] > .9))
            for i in reversed(range(len(frames))):
                self.assertEqual(frames[i], pose(name, i/FPS))
        self.assertEqual(len(times), 4)

    def test_reject_damage(self):
        for key, value in (
            ("eyeBlinkRight", 0), ("mouthSmileLeft", 0),
            ("jawOpen", 0), ("cheekPuff", .4), ("mouthClose", .6),
            ("cheekSquintLeft", .8), ("mouthFunnel", float("nan")),
            ("eyeWideRight", .8),
        ):
            with self.subTest(key=key):
                clip = make("Roma")
                for frame in clip["frames"]:
                    frame[key] = value
                with self.assertRaises(ValueError):
                    validate(clip)

    def test_snap_and_seam(self):
        for index in (0, 175, -1):
            clip = make("Sippy")
            clip["frames"][index]["mouthFrownLeft"] = .3
            with self.assertRaises(ValueError):
                validate(clip)
