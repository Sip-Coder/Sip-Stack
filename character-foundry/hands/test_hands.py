import unittest

from mechanical import check_servo
from poses import ANGLES, pose_frame
from validate import RULES, add, diff, mul, validate


class Acceptance(unittest.TestCase):
    def setUp(self):
        self.hand = pose_frame("fruit")

    def rejects(self, code):
        verdict = validate(self.hand)
        self.assertFalse(verdict["pass"])
        self.assertTrue(any(e.startswith(code) for e in verdict["errors"]), verdict)

    def test_all_studies_both_sides(self):
        self.assertEqual(set(ANGLES), set(RULES["required_pads"]))
        for name in ANGLES:
            for side in "LR":
                with self.subTest(name=name, side=side):
                    result = validate(pose_frame(name, side))
                    self.assertTrue(result["pass"], result)

    def test_disconnected_pinky(self):
        root = self.hand["digits"]["little"][0]
        root["start"] = add(root["start"], (2, 0, 0))
        self.rejects("disconnected:little.MCP")

    def test_extra_thumb(self):
        thumb = self.hand["digits"]["thumb"]
        thumb.append(thumb[-1])
        self.rejects("joint_count_or_order:thumb")

    def test_four_digits(self):
        del self.hand["digits"]["ring"]
        self.rejects("digit_count")

    def test_six_digits(self):
        self.hand["digits"]["extra"] = []
        self.rejects("digit_count")

    def test_wrist(self):
        self.hand["forearm_end"] = (0, -88, 0)
        self.rejects("wrist_seam")

    def test_reversed_hinge(self):
        a, b, c = self.hand["digits"]["middle"]
        b["end"] = add(b["start"], mul(diff(a["start"], a["end"]), .6))
        self.rejects("bend:middle.PIP")

    def test_side_bend(self):
        b = self.hand["digits"]["index"][1]
        b["end"] = add(b["start"], (21, 0, 3))
        self.rejects("side_bend")

    def test_air_grip(self):
        self.hand["object"]["center"] = (0, 0, 300)
        self.rejects("floating")

    def test_missing_object(self):
        del self.hand["object"]
        self.rejects("missing_object")

    def test_deep_intersection(self):
        self.hand["object"]["radius"] += 6
        self.rejects("penetration")

    def test_shaft_through_middle_of_segment(self):
        self.hand = pose_frame("relaxed")
        link = self.hand["digits"]["middle"][0]
        center = mul(add(link["start"], link["end"]), .5)
        self.hand["object"] = dict(shape="cylinder", axis=(1, 0, 0),
                                   radius=2, length=5, center=center)
        self.rejects("penetration")

    def test_disconnected_skin(self):
        self.hand["skin"] = {"vertices": [(0, 0, 0)]*6, "faces": [[0, 1, 2], [3, 4, 5]]}
        self.rejects("skin_island")

    def test_nonfinite(self):
        self.hand["wrist"] = (0, 0, float("nan"))
        self.rejects("invalid")

    def test_mechanical_exclusion(self):
        self.hand["kind"] = "hummin"
        self.rejects("invalid")
        self.assertFalse(check_servo(pose_frame("relaxed"))["pass"])

    def test_hummin(self):
        hand = dict(kind="hummin", units="mm")
        for side in ("handL", "handR"):
            hand[side] = [dict(finger=f, joint=j, rest_span=10,
                               samples=[[(0, 0, 0), (10, 0, 0)], [(1, 1, 1), (1, 11, 1)]])
                          for f in range(5) for j in range(2)]
        self.assertTrue(check_servo(hand)["pass"])
        hand["handR"].pop()
        self.assertFalse(check_servo(hand)["pass"])
        hand["handL"][0]["rest_span"] = 20
        self.assertIn("plate_deformation", check_servo(hand)["errors"])

    def test_adjust_to_thinner_stem(self):
        from fit import fit
        for side in "LR":
            frame = pose_frame("glass", side)
            frame["object"]["radius"] = 2
            self.assertFalse(validate(frame)["pass"])
            self.assertTrue(validate(fit("glass", frame["object"], side))["pass"])

    def test_impossible_target_is_not_exported(self):
        from fit import fit
        self.hand["object"]["center"] = (0, 300, 0)
        with self.assertRaisesRegex(ValueError, "unreachable"):
            fit("fruit", self.hand["object"])
