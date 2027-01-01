import copy
import unittest
from math import dist

from audit import audit
from body import Build, add
from transfer import faded_offsets, transfer


class TransferTests(unittest.TestCase):
    def setUp(self):
        model = Build()
        self.source = {"schema": "sip-body/1", "task": "stand", "frames": [
            {"pose": model.rest(), "t": i/30} for i in range(10)]}

    def test_stance_drift_and_pelvis_compensation(self):
        for i, frame in enumerate(self.source["frames"]):
            frame["pose"] = {k: add(p, (0, 0, .008*i)) for k, p in frame["pose"].items()}
        original = copy.deepcopy(self.source)
        self.assertGreater(audit(original)["peaks"]["slide_mm"], 70)
        result, stats = transfer(self.source, Build(hip_width=.23, thigh=.38, shin=.37))
        self.assertEqual(self.source, original)
        self.assertGreater(stats["max_pelvis_lowering_mm"], 0)
        self.assertLess(stats["max_ik_miss_mm"], .0001)
        report = audit(result)
        self.assertLess(report["peaks"]["slide_mm"], .0001)
        self.assertLess(report["peaks"]["length_change_pct"], .0001)
        again, _ = transfer(original, Build(hip_width=.23, thigh=.38, shin=.37))
        self.assertEqual(result, again)

    def test_flat_yaw_noise(self):
        p = self.source["frames"][2]["pose"]
        p["left_toe"] = add(p["left_toe"], (.05, 0, 0))
        result, _ = transfer(self.source, Build())
        self.assertLess(audit(result)["peaks"]["slide_mm"], .001)

    def test_rolling_contact(self):
        for i, frame in enumerate(self.source["frames"]):
            if i < 5:
                frame["pose"]["left_toe"] = (.095, .01*(5-i), .175)
            elif i > 5:
                frame["pose"]["left_heel"] = (.095, .01*(i-5), -.065)
        result, _ = transfer(self.source, Build())
        for frame in result["frames"]:
            p = frame["pose"]
            self.assertAlmostEqual(dist(p["left_toe"], p["left_heel"]), .24)
        self.assertLess(audit(result)["peaks"]["slide_mm"], .001)

    def test_unreachable(self):
        last = self.source["frames"][-1]
        last["pose"] = {k: add(p, (0, 0, 2)) for k, p in last["pose"].items()}
        result, stats = transfer(self.source, Build())
        self.assertGreater(stats["max_ik_miss_mm"], 500)
        self.assertLess(audit(result)["peaks"]["length_change_pct"], .0001)
        self.assertGreater(audit(result)["peaks"]["slide_mm"], 100)

    def test_offset_fades(self):
        offsets = faded_offsets([0, .1, .2, .3], [(0, 0, 1), None, None, None], .2)
        self.assertEqual(offsets[1], (0, 0, .5))
        self.assertEqual(offsets[-1], (0, 0, 0))
