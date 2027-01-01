import unittest

import numpy as np

from cervical import chain, check, demo, evaluate, landmarks, rotation
from landmark_sheet import sheet


class AnatomyTests(unittest.TestCase):
    def test_full_motion(self):
        data = demo()
        result = check(data["rest"], data["frames"], data["limits"])
        self.assertEqual(len(result), 241)
        self.assertFalse(any(r["failed"] for r in result))
        self.assertLess(max(r["link_error_mm"] for r in result), 1e-9)
        self.assertEqual(result[0]["change_pct"], result[-1]["change_pct"])
        self.assertGreater(result[75]["change_pct"]["left_scm_sternal"], 0)
        self.assertLess(result[75]["change_pct"]["right_scm_sternal"], 0)
        self.assertAlmostEqual(result[75]["change_pct"]["left_scm_sternal"],
                               result[105]["change_pct"]["right_scm_sternal"])
        self.assertLess(result[195]["change_pct"]["left_trap_upper"], -10)
        self.assertAlmostEqual(result[195]["change_pct"]["right_trap_upper"], 0)
        self.assertAlmostEqual(result[195]["change_pct"]["left_scm_sternal"], 0)

    def test_rigid_motion(self):
        r = rotation(-23, 41, 7)
        def transform(data):
            if isinstance(data, dict):
                return {k: transform(v) for k, v in data.items()}
            return data @ r.T + [3., 1., -2.]
        neutral, pose = landmarks(), landmarks([23, -30, 5], [3, 12])
        a = evaluate(neutral, pose)
        b = evaluate(neutral, transform(pose))
        for key, val in a["change_pct"].items():
            self.assertAlmostEqual(val, b["change_pct"][key])
        np.testing.assert_allclose(a["bend_deg"], b["bend_deg"], atol=1e-8)

    def test_bad_constraints(self):
        posed = landmarks()
        posed["left"]["acromion"][0] += .009
        frames = [dict(t=.2, markers=posed)]
        result = check(landmarks(), frames, {"link_error_mm": .5})
        self.assertEqual(result[0]["failed"], ["link_error_mm"])
        for limits in [{}, {"wrong": 0}, {"bend_deg": -1}]:
            with self.assertRaises(ValueError):
                check(landmarks(), frames, limits)
        with self.assertRaises(ValueError):
            chain([0, 0, 0], [0]*7)

    def test_authored_endpoint(self):
        angles = [30., -67., 24.]
        points, frames = chain(angles, [.02]*7)
        np.testing.assert_allclose(np.linalg.norm(np.diff(points, axis=0), axis=1), .02)
        np.testing.assert_allclose(frames[0], np.eye(3))
        np.testing.assert_allclose(frames[-1], rotation(*angles))

    def test_sheet_escapes_label(self):
        clip = demo()
        clip["frames"] = [dict(clip["frames"][0], label="</script><b>")]
        self.assertNotIn("</script><b>", sheet(clip))
