import copy
import unittest

from body import Build, add
from sensitivity import compare


class ProbeTest(unittest.TestCase):
    def setUp(self):
        self.guide = dict(schema="sip-body/1", name="Visitor03", task="walk", replay_mm=0,
                          frames=[dict(t=i/30, pose=Build().rest(), contacts=["left_heel"])
                                  for i in range(3)])
        self.pivot = copy.deepcopy(self.guide)
        p = self.pivot["frames"][1]["pose"]
        p["left_elbow"] = add(p["left_elbow"], (0, .025, 0))

    def test_changed_estimate(self):
        data = compare(self.guide, self.pivot)
        self.assertAlmostEqual(data["elbow_separation_mm"], 25)
        self.assertEqual(data["guide"]["arm_change_pct"]["left_wrist"], 0)
        self.assertGreater(data["pivot"]["arm_change_pct"]["left_wrist"], 2)

    def test_matched_only(self):
        with self.assertRaises(ValueError):
            compare(self.guide, self.guide)
        self.pivot["frames"][1]["pose"]["left_wrist"] = (0, 0, 0)
        with self.assertRaisesRegex(ValueError, "non-elbow"):
            compare(self.guide, self.pivot)
        self.pivot["frames"][0]["t"] += .001
        with self.assertRaisesRegex(ValueError, "clock"):
            compare(self.guide, self.pivot)
