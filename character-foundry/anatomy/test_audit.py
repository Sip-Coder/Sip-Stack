import unittest
from math import dist

from audit import audit, angles, centre, support_distance, Limits
from body import Build, add


def clip(*poses, task="walk"):
    return dict(schema="sip-body/1", task=task,
                frames=[dict(t=i/30, pose=p) for i, p in enumerate(poses)])


class Screens(unittest.TestCase):
    def setUp(self):
        self.p = Build().rest()

    def test_neutral_and_com(self):
        p = self.p
        a = audit(clip(p, p, task="stand"))
        self.assertEqual(a["findings"], {})
        self.assertEqual(a["peaks"]["slide_mm"], 0)
        self.assertEqual(a["support_frames"], {2: 2})
        self.assertAlmostEqual(angles(p, "left")["ankle"], 0)
        self.assertAlmostEqual(centre(p)[0], 0)
        com = centre(p, {"mass_ratio": .25, "point": (1, .5, 0)})
        self.assertAlmostEqual(com[0], .2)
        moved = {k: add(v, (1, 3, -5)) for k, v in p.items()}
        self.assertLess(dist(centre(moved), add(centre(p), (1, 3, -5))), 1e-8)

    def test_hull(self):
        square = [(x, 0, z) for x in (-1, 1) for z in (-1, 1)]
        self.assertEqual(support_distance((0, 8, 0), square), 0)
        self.assertEqual(support_distance((2, 0, 1), square), 1)
        self.assertEqual(support_distance((0, 4, 0), square[:2]), 1)
        self.assertEqual(support_distance((2, 0, 3), square[-1:]), 5**.5)
        self.assertIsNone(support_distance((0, 0, 0), []))

    def test_floor_and_anchor_accumulation(self):
        poses = [{k: add(v, (0, 0, i*.003)) for k, v in self.p.items()} for i in range(10)]
        result = audit(clip(*poses))
        self.assertAlmostEqual(result["peaks"]["slide_mm"], 27)
        self.assertIn("slide_mm/right_toe", result["findings"])
        self.assertEqual(result["findings"]["slide_mm/right_toe"]["t"], .3)
        airborne = {k: add(v, (0, .01, 0)) for k, v in self.p.items()}
        result = audit(clip(self.p, airborne, poses[-1]))
        self.assertEqual(result["peaks"]["slide_mm"], 0)
        self.assertIn("unsupported/body", result["findings"])

    def test_roll_and_known_plant(self):
        roll = dict(self.p, left_heel=(.095, .03, 0))
        c = clip(self.p, roll)
        self.assertNotIn("slide_mm/left_heel", audit(c)["findings"])
        c["frames"][1]["contacts"] = ["left_heel"]
        self.assertIn("plant_height_mm/left_heel", audit(c)["findings"])

    def test_shoulder_and_knee(self):
        bad = dict(self.p, left_knee=(.095, .45, .35), right_elbow=(-.4, 1.21, 0))
        a = audit(clip(self.p, bad))
        for issue in ("length_change_pct/left_knee", "loaded_knee_deg/left",
                      "knee_rate_deg_s/left", "flare_deg/right"):
            self.assertIn(issue, a["findings"])
        self.assertNotIn("loaded_knee_deg/left", audit(clip(self.p, bad, task="work"))["findings"])

    def test_stiff_stride(self):
        c = clip(*([self.p]*10))
        for i, f in enumerate(c["frames"]):
            f["contacts"] = ["right_heel" if i%2 else "left_heel"]
        a = audit(c)
        self.assertIn("rigid_shoulders", a["findings"])
        self.assertAlmostEqual(a["cadence_including_stops"], 1800)

    def test_input_contract(self):
        c = clip(self.p, self.p)
        c["frames"][1]["t"] = 0
        with self.assertRaises(ValueError):
            audit(c)
        with self.assertRaises(ValueError):
            Limits(slide_mm=-1)
        with self.assertRaises(ValueError):
            centre(self.p, {"point": (0, 1, 0), "mass_ratio": -1})
