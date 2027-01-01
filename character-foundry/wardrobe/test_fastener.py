import unittest

import numpy as np

from fastener import cap, locate, pose, quaternions


class Fastener(unittest.TestCase):
    def test_tracking_and_rigidity(self):
        uv = np.array([[0., 0.], [1., 0.], [0., 1.]])
        ids, weights = locate(uv, np.array([[0, 1, 2]]), [.3, .4])
        np.testing.assert_allclose(weights, [.3, .3, .4])
        track = np.array([[[0, 0, 0], [1, 0, 0], [0, 1, 0]],
                          [[0, 0, 1], [0, 1, 1], [-2, 0, 1]]], dtype=float)
        p, r = pose(track, ids, weights)
        np.testing.assert_allclose(p[1], [-.8, .3, 1.])
        np.testing.assert_allclose(r[1].T@r[1], np.eye(3))
        q = quaternions(r)
        np.testing.assert_allclose(abs(q[1]), [0, 0, 2**-.5, 2**-.5], atol=1e-8)
        self.assertGreater(q[0]@q[1], 0)
        points, faces = cap()
        self.assertEqual(len(faces), 240)
        np.testing.assert_allclose(np.linalg.norm(points@r[1].T, axis=1),
                                   np.linalg.norm(points, axis=1))

    def test_refuse_ambiguous_or_missing_seat(self):
        uv = np.array([[0., 0.], [1., 0.], [0., 1.]])
        for indices, marker in [([[0, 1, 2]], [2, 0]), ([[0, 1, 1]], [.3, .1]),
                                ([[0, 1, 2], [0, 1, 2]], [.2, .2])]:
            with self.assertRaises(ValueError):
                locate(uv, np.array(indices), marker)


if __name__ == "__main__":
    unittest.main()
