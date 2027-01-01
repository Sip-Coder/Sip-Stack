import copy
import unittest
from math import dist

from audit import audit
from body import Build, add, solve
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

    def test_reserve_flexion_near_heel_strike(self):
        # Synthetic long terminal step. This stance used to be almost
        # straight on a longer-thigh rig despite matching ankle anchors.
        p = {k: add(v, (0, -.052, 0)) for k, v in Build().rest().items()}
        for k, z in (("left_", 0.), ("right_", .265)):
            goal = (p[k+"hip"][0], .075, z)
            knee, ankle, miss = solve(p[k+"hip"], goal, add(goal, (0, 0, .3)), .42, .41)
            self.assertLess(miss, 1e-7)
            p[k+"knee"], p[k+"ankle"] = knee, ankle
            p[k+"heel"] = add(ankle, (0, -.075, -.065))
            p[k+"toe"] = add(ankle, (0, -.075, .175))
        for f in self.source["frames"]:
            f["pose"] = p
        target, stats = transfer(self.source, Build(thigh=.47, shin=.37))
        self.assertLess(stats["max_pelvis_lowering_mm"], 4)
        self.assertGreater(audit(target)["ranges"]["right_knee_deg"][0], 14.5)
        self.assertLess(audit(target)["peaks"]["slide_mm"], .001)

    def test_matching_times(self):
        from stress import compare_rates
        clip = self.source
        dense = copy.deepcopy(clip)
        for f in dense["frames"]:
            f["pose"]["right_knee"] = add(f["pose"]["right_knee"], (.002, 0, 0))
        dense["frames"].insert(1, dict(t=1/60, pose=Build().rest()))
        delta = compare_rates(clip, dense)
        self.assertEqual(delta["aligned"], 10)
        self.assertAlmostEqual(delta["right_knee_mm"], 2.)
        self.assertEqual(delta["left_knee_mm"], 0.)
        with self.assertRaises(ValueError):
            compare_rates(clip, dict(frames=dense["frames"][:3]))
