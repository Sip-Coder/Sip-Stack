import unittest

from check_capture import check_grasp


class Contact(unittest.TestCase):
    def test_real_pad_order(self):
        check_grasp("host-bottle", {"digitMarginsMM": [2, 2, .2, .1, .5]})
        for gaps in ([.1, .1, .1, .1, 3], [2, 3, 5, .1, .2], [-3, 0, 0, 0, 0], [0]*4):
            with self.assertRaises(ValueError):
                check_grasp("host-bottle", {"digitMarginsMM": gaps})

    def test_each_apple_pad_is_required(self):
        with self.assertRaisesRegex(ValueError, "floating"):
            check_grasp("pia", {"connectedVertices": 682, "padMarginsMM": [0, 0, 0, 2, 0]})
