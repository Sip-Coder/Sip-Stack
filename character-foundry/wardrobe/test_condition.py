import unittest
import numpy as np

from condition import effective_mask, fixture, graph, verify


class Conditioning(unittest.TestCase):
    def test_protected_pixels(self):
        source, patch, edit, holdout = fixture()
        mask = effective_mask(edit, holdout)
        result = np.where(mask[:, :, None] > 0, patch, source)
        self.assertEqual(verify(source, result, mask), np.count_nonzero(mask))
        result[80, 93] = 0
        with self.assertRaises(ValueError):
            verify(source, result, mask)
        with self.assertRaises(ValueError):
            verify(source, source, mask)

    def test_conditioning_and_composite_share_mask(self):
        g = graph("source.png", "mask.png", checkpoint="local.safetensors")
        self.assertEqual(g["6"]["inputs"]["mask"], g["9"]["inputs"]["mask"])
        self.assertEqual(g["2"]["inputs"]["channel"], "red")
        self.assertEqual(g["7"]["inputs"]["latent_image"], ["6", 2])
        self.assertEqual(g["10"]["inputs"]["images"], ["9", 0])
        self.assertEqual(g["9"]["inputs"]["destination"], ["1", 0])

    def test_bad_mask(self):
        a = np.zeros((64, 32), dtype=np.uint8)
        for b in (a, a+255, a+1, a.T):
            with self.assertRaises(ValueError):
                effective_mask(b, a)


if __name__ == "__main__":
    unittest.main()
