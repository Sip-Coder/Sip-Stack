import unittest

from landmarks import anatomy, clothing, hands, identity, joints, lab, materials


class LandmarkTests(unittest.TestCase):
    def test_skeleton_and_seam(self):
        ref = dict(bones=[dict(ends=["hip", "knee"], length=400)],
                   seams=[["knee", "shin"]], limits={"flex": [0, 130]})
        frame = dict(points={"hip": [0, 0, 0], "knee": [0, 420, 0], "shin": [0, 424, 0]},
                     angles={"flex": 135})
        self.assertEqual(joints(ref, frame)["gap_mm"], 4)
        self.assertAlmostEqual(anatomy(ref, frame)["landmark_error_pct"], 5)
        self.assertEqual(anatomy(ref, frame)["impossible_joints"], 1)
        with self.assertRaises(ValueError):
            joints(dict(ref, seams=[]), frame)

    def test_digit(self):
        ref = dict(parents={"tip": "distal"}, limits={"dip": [0, 75]})
        frame = dict(parents={"tip": "palm"}, angles={"dip": 90})
        self.assertEqual(hands(ref, frame), dict(broken_digits=1, joint_limit_excess_deg=15))

    def test_identity(self):
        face = dict(l=[0, 0], r=[20, 0], nose=[10, -5], mouth=[10, -9], chin=[9, -17])
        ref = dict(views={"front": dict(anchors=["l", "r"], points=face)})
        moving = {k: [20-y*2, x*2-10] for k, (x, y) in face.items()}
        frame = dict(view="front", points=moving)
        self.assertAlmostEqual(identity(ref, frame)["aligned_landmark_error_pct"], 0)
        moving["chin"][0] += 8
        del moving["mouth"]
        self.assertAlmostEqual(identity(ref, frame)["aligned_landmark_error_pct"], 20)
        self.assertEqual(identity(ref, frame)["missing_features"], 1)

    def test_clothing(self):
        ref = dict(capsules=[["a", "b", 10]])
        frame = dict(points={"a": [0, 0, 0], "b": [0, 10, 0]},
                     surface=[[12, 4, 0], [0, 16, 0]])
        self.assertEqual(clothing(ref, frame)["exposed_penetration_mm"], 4)
        frame["surface"] = [[10, 2, 0]]
        self.assertEqual(clothing(ref, frame)["exposed_penetration_mm"], 0)

    def test_swatches(self):
        self.assertAlmostEqual(lab([1, 1, 1])[0], 100, places=4)
        ref = dict(swatches={"a": [0, 0, 0]}, maps=["normal"])
        frame = dict(swatches={"a": dict(rgb=[1, 1, 1], roughness=-1, metalness=.5)}, maps=[])
        data = materials(ref, frame)
        self.assertAlmostEqual(data["reference_delta_e"], 100, places=4)
        self.assertEqual(data["invalid_channels"], 1)
        self.assertEqual(data["missing_maps"], 1)

class TimingTests(unittest.TestCase):
    def test_translation_and_masks(self):
        from smoothness import movement
        take = dict(fps=10, loop=True, points={"heel": [[i/100, 0, 0] for i in range(4)]})
        track = movement(take)["tracks"]["heel"]
        self.assertNotIn("support_drift_mm", track)
        self.assertAlmostEqual(track["speed_m_s"]["peak"], .1)
        self.assertAlmostEqual(track["jerk_m_s3"]["peak"], 0)
        self.assertAlmostEqual(track["wrap_mm"], 30)
        take["contacts"] = {"heel": [True, True, False, True]}
        self.assertAlmostEqual(movement(take)["tracks"]["heel"]["support_drift_mm"], 10)
        take["contacts"]["heel"].pop()
        with self.assertRaises(ValueError):
            movement(take)
