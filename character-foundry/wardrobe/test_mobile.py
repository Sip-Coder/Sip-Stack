import json
import struct
import unittest

import numpy as np

from mobile import pack


class Mobile(unittest.TestCase):
    def setUp(self):
        t = np.array([0, 1, 0, -1, 0], dtype=float)
        frames = np.array([[[0, 0, 0], [1, 0, 0], [0, 1, .05*v]] for v in t])
        self.cache = dict(frames=frames, faces=np.array([[0, 1, 2]]),
                          centers=np.zeros((len(t), 1, 3))+2, radii=[.1], fps=2,
                          uv=np.array([[0., 0.], [1., 0.], [0., 1.]]))

    def test_round_trip(self):
        binary, stats = pack(self.cache, 1)
        self.assertLess(stats["max_error_mm"], .001)
        magic, version, total, size, kind = struct.unpack_from("<4sIII4s", binary)
        self.assertEqual((magic, version, total, kind), (b"glTF", 2, len(binary), b"JSON"))
        doc = json.loads(binary[20:20+size])
        body = binary[28+size:]

        def floats(index):
            accessor = doc["accessors"][index]
            view = doc["bufferViews"][accessor["bufferView"]]
            self.assertEqual(view["byteOffset"] % 4, 0)
            return np.frombuffer(body, "<f4", view["byteLength"]//4, view["byteOffset"])

        primitive = doc["meshes"][0]["primitives"][0]
        base = floats(primitive["attributes"]["POSITION"])
        delta = floats(primitive["targets"][0]["POSITION"])
        anim = doc["animations"][0]["samplers"][0]
        np.testing.assert_allclose(floats(anim["input"]), np.arange(5)/2)
        predicted = base + floats(anim["output"])[:, None]*delta
        np.testing.assert_allclose(predicted.reshape(5, 3, 3), self.cache["frames"], atol=1e-7)

    def test_reject_clipping_and_open_loop(self):
        self.cache["centers"][2] = [.1, .1, 0]
        with self.assertRaisesRegex(ValueError, "fit limits"):
            pack(self.cache, 1)
        self.cache["frames"][0, 0, 0] = .1
        with self.assertRaisesRegex(ValueError, "closed loop"):
            pack(self.cache, 1)


if __name__ == "__main__":
    unittest.main()
